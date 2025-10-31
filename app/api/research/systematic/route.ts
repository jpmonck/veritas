import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

const SystematicRequestSchema = z.object({
  passage: z.string().min(1),
  focus: z.enum(['themes', 'categories', 'doctrinal', 'all']).default('all'),
  category: z.string().optional(),
  theme: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, focus, category, theme } = SystematicRequestSchema.parse(body);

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
        content: `You are a systematic theology specialist. Analyze "${passage}" within the framework of systematic theology.

Systematic Categories:
- Theology Proper (God)
- Christology (Christ)
- Pneumatology (Holy Spirit)
- Anthropology (Humanity)
- Hamartiology (Sin)
- Soteriology (Salvation)
- Ecclesiology (Church)
- Eschatology (End Times)

Show how this passage connects to:
1. Systematic categories
2. Thematic threads across Scripture
3. Doctrinal relationships
4. Canon-wide patterns`,
      },
      {
        role: 'user',
        content: `Perform systematic theological analysis of ${passage}.
          
          ${focus !== 'all' ? `Focus on: ${focus}` : 'Provide comprehensive analysis.'}
          ${category ? `\nTarget Category: ${category}` : ''}
          ${theme ? `\nTarget Theme: ${theme}` : ''}
          
          Identify themes, categories, and connections across the biblical canon.`,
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
      focus,
    });
  } catch (error) {
    console.error('Systematic analysis error:', error);
    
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
        error: 'Failed to perform systematic analysis',
      },
      { status: 500 }
    );
  }
}

