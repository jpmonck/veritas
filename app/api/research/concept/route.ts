import { NextRequest, NextResponse } from 'next/server';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const concept: string = body?.concept || '';

    if (!concept.trim()) {
      return NextResponse.json(
        { success: false, error: 'Concept is required' },
        { status: 400 }
      );
    }

    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'DeepSeek API key not configured' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are a theological research assistant specializing in tracing themes and concepts across Scripture. Your task is to find and analyze how a given concept appears throughout the Bible.

For the concept "${concept}", provide:
1. A brief definition of the concept from a theological perspective
2. Key passages where this concept appears (provide at least 10-15 verses with book, chapter, and verse)
3. How the concept develops across Old and New Testaments
4. Central themes and connections
5. Notable parallel passages

Format your response with clear sections. Use markdown for formatting. Include verse references in format "Book Chapter:Verse" (e.g., "Romans 8:28").`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Trace the concept "${concept}" across Scripture. Provide comprehensive analysis with verse references.`,
          },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        {
          success: false,
          error: `DeepSeek API error: ${response.status} ${errText}`,
        },
        { status: 500 }
      );
    }

    const data = await response.json();
    const analysis = data?.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({
      success: true,
      concept,
      analysis,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Concept tracer error:', error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to trace concept',
      },
      { status: 500 }
    );
  }
}

