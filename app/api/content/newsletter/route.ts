import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const NewsletterSchema = z.object({
  month: z.string().min(1),
  year: z.number().int().min(2020).max(2100),
  sermonSeries: z.string().optional(),
  events: z.array(z.string()).optional(),
  themes: z.array(z.string()).optional(),
  includeDevotional: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = NewsletterSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const newsletter = await engine.generateNewsletter(data);

    return NextResponse.json({
      success: true,
      newsletter,
    });
  } catch (error) {
    console.error('Newsletter generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate newsletter' },
      { status: 500 }
    );
  }
}

