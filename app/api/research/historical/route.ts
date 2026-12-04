import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyTimelineAnalysis } from '@/lib/services/historical-quote-verification';

// The model call is the long part of this route; the quotation check is a
// bounded 6 s tail inside this ceiling, not a second request.
export const maxDuration = 60;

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

CRITICAL: You must format your response as structured JSON for parsing:

{
  "timeline": [
    {
      "era": "Early Church",
      "period": "100-500 AD",
      "year": 325,
      "events": ["Event 1", "Event 2"],
      "theologians": ["Theologian 1", "Theologian 2"],
      "quotes": [
        {
          "author": "Author Name",
          "text": "Quote text here...",
          "work": "Work Title"
        }
      ]
    }
  ]
}

Organize by historical periods:
- Early Church (100-500 AD): Patristic era, Church Fathers, councils (Nicaea, Chalcedon)
- Medieval (500-1500 AD): Scholasticism, monastic tradition, Thomas Aquinas, Anselm
- Reformation (1500-1700 AD): Luther, Calvin, reformers, confessions
- Modern (1700-present): Contemporary theology, biblical scholarship, Barth, Bonhoeffer

For each era, provide:
- Key theologians who commented on this passage (specific names)
- How understanding developed (specific developments)
- Connections to creeds/councils (if applicable)
- Respectful presentation of different perspectives`,
      },
      {
        role: 'user',
        content: `Provide a historical harmony analysis of ${passage}. 
          
          ${era !== 'all' ? `Focus on the ${era} era specifically.` : 'Cover all historical periods.'}
          
          IMPORTANT: Format your response as valid JSON with the structure shown above. Include specific theologians, events, and quotes where relevant.`,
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
    const raw = dsJson?.choices?.[0]?.message?.content ?? '';

    // A quotation is shown only when the stored corpus holds it and the writer
    // named owns it. Unverified quotations are removed from the timeline
    // rather than labelled, because this panel has no storage and no badge in
    // which a caveat could live. A corpus read error drops the quotation, not
    // the timeline: the verifier is bounded and never throws.
    const { analysis } = await verifyTimelineAnalysis(raw);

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
