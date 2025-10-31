import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

const HistoricalRequestSchema = z.object({
  passage: z.string().min(1),
  era: z.enum(['early-church', 'medieval', 'reformation', 'modern', 'all']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, era = 'all' } = HistoricalRequestSchema.parse(body);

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
        content: `You are a historical theology specialist. Trace how "${passage}" has been understood across church history.

Organize by historical periods:
- Early Church (100-500 AD)
- Medieval (500-1500 AD)
- Reformation (1500-1700 AD)
- Modern (1700-present)

For each era, provide:
- Key theologians who commented on this passage
- How understanding developed
- Connections to creeds/councils
- Respectful presentation of different perspectives`,
      },
      {
        role: 'user',
        content: `Provide a historical harmony analysis of ${passage}. 
          
          ${era !== 'all' ? `Focus on the ${era} era specifically.` : 'Cover all historical periods.'}
          
          Format as a timeline showing the development of understanding.`,
      },
    ];

    // Call DeepSeek HTTP API directly (avoiding AI SDK v5 requirement)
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
        max_tokens: 3000,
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
    const analysis = dsJson?.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({
      success: true,
      analysis,
      passage,
      era,
    });
  } catch (error) {
    console.error('Historical analysis error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid request',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to perform historical analysis',
      },
      { status: 500 }
    );
  }
}

