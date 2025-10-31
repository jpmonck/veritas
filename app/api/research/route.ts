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

    // Build messages for DeepSeek chat API
    const messages = [
      {
        role: 'system',
        content:
          'You are a theological research assistant for "Veritas Ex Omnia" — a platform for uncovering foundational truth from interconnected sources. Be scholarly, concise, and respectful of different traditions. Use verse context if provided.',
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

