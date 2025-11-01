import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine, EmailOptions } from '@/lib/services/content-engine';

const EmailRequestSchema = z.object({
  topic: z.string().min(1),
  type: z.enum(['newsletter', 'devotional', 'announcement', 'follow-up']).optional(),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
  length: z.enum(['short', 'medium', 'long']).optional(),
  personalization: z.record(z.string()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const options = EmailRequestSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const email = await engine.generateEmail(options as EmailOptions);

    return NextResponse.json({
      success: true,
      email: {
        ...options,
        content: email,
      },
    });
  } catch (error) {
    console.error('Email generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate email' },
      { status: 500 }
    );
  }
}

