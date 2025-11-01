import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const CalendarSchema = z.object({
  period: z.enum(['month', 'quarter', 'year']).default('month'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  themes: z.array(z.string()).optional(),
  includeSermonSeries: z.boolean().optional().default(true),
  includeSeasonal: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = CalendarSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const calendar = await engine.generateContentCalendar(data);

    return NextResponse.json({
      success: true,
      calendar,
    });
  } catch (error) {
    console.error('Content calendar generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate content calendar' },
      { status: 500 }
    );
  }
}

