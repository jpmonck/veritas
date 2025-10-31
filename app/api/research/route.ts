import { NextRequest, NextResponse } from 'next/server';
import { orchestratorAgent } from '@/lib/agents/orchestrator';
import { SearchQuerySchema } from '@/lib/schemas/theological';
// Using direct DeepSeek HTTP API to avoid AI SDK v5 requirement
import { BibleDataService } from '@/lib/services/bible-data-service';
import { extractVerseFromQuery } from '@/lib/utils/verse-parser';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

const bibleService = new BibleDataService();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input
    const validatedQuery = SearchQuerySchema.parse({
      query: body.query,
      filters: body.filters,
    });

    // Check if query contains a verse reference
    const verseRef = extractVerseFromQuery(validatedQuery.query);
    
    // If a verse is found, fetch it first and include in context
    let verseContext = null;
    if (verseRef) {
      try {
        const verse = await bibleService.getVerse(verseRef.formatted);
        verseContext = verse;
      } catch (error) {
        console.warn('Could not fetch verse:', error);
        // Try to still create a basic verse context even if fetch fails
        verseContext = {
          reference: verseRef.formatted,
          text: '', // Will be empty but structure is maintained
          version: 'ESV',
          language: 'translation' as const,
        };
      }
    }

    // Ensure DeepSeek API key is present
    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: 'DeepSeek API key not configured. Set DEEPSEEK_API_KEY in .env.local',
        },
        { status: 500 }
      );
    }

    // Improve query understanding - detect if it's a concept/theological question vs just a verse
    const queryLower = validatedQuery.query.toLowerCase().trim();
    const isConceptQuery = !verseRef && (
      // Question patterns
      queryLower.includes('what is') ||
      queryLower.includes('what are') ||
      queryLower.includes('explain') ||
      queryLower.includes('tell me about') ||
      queryLower.includes('meaning of') ||
      queryLower.includes('what does') ||
      queryLower.includes('how does') ||
      queryLower.includes('why is') ||
      queryLower.includes('define') ||
      queryLower.includes('definition') ||
      // Single concept words (theological terms)
      /^(grace|salvation|covenant|faith|love|redemption|holiness|justice|mercy|repentance|forgiveness|worship|prayer|sin|righteousness|sanctification|glorification|election|predestination|atonement|justification|reconciliation|adoption|regeneration|conversion|testament|law|gospel|kingdom|church|baptism|communion|eucharist|trinity|incarnation|resurrection|ascension|pentecost|eschatology|heaven|hell|judgment|millennium|rapture|tribulation|antichrist|armageddon|logos|christ|messiah|savior|prophet|priest|king|lord|god|father|son|spirit|holy|blessing|curse|sinner|saint|disciple|apostle|gospel|doctrine|theology|eschatology)$/i.test(queryLower) ||
      // Multiple words (phrases)
      /\b(second coming|kingdom of god|kingdom of heaven|new covenant|old testament|new testament|holy spirit|jesus christ|christ jesus|son of god|son of man|word of god|body of christ|blood of christ|resurrection of christ|second coming of christ|day of the lord|day of judgment|last day|last days|end times)\b/i.test(queryLower)
    );

    // Build messages for DeepSeek chat API
    const systemPrompt = isConceptQuery
      ? 'You are a theological research assistant for "Veritas Ex Omnia" — a platform for uncovering foundational truth from interconnected sources. The user is asking about a theological concept or theme. Provide a comprehensive explanation that traces how this concept appears across Scripture, its biblical foundations, and key passages that illustrate it. Be scholarly, concise, and respectful of different traditions.'
      : 'You are a theological research assistant for "Veritas Ex Omnia" — a platform for uncovering foundational truth from interconnected sources. Be scholarly, concise, and respectful of different traditions. Use verse context if provided.';

    const messages = [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: verseContext
          ? `${validatedQuery.query}\n\nVerse Context (${verseContext.reference} - ${verseContext.version}):\n${verseContext.text}`
          : validatedQuery.query,
      },
    ];

    // Call DeepSeek HTTP API directly
    const dsResponse = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        temperature: 0.3,
      }),
    });

    if (!dsResponse.ok) {
      const errText = await dsResponse.text();
      return NextResponse.json(
        {
          success: false,
          error: `DeepSeek API error: ${dsResponse.status} ${errText}`,
        },
        { status: 500 }
      );
    }

    const dsJson = (await dsResponse.json()) as any;
    const answer = dsJson?.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({
      success: true,
      response: answer,
      query: validatedQuery.query,
      verseReference: verseRef,
      verse: verseContext,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Research API error:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid request',
          details: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? `Failed to process research query: ${error.message}`
            : 'Failed to process research query',
      },
      { status: 500 }
    );
  }
}

