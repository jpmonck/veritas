import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const EmailSeriesSchema = z.object({
  topic: z.string().min(1),
  numberOfEmails: z.number().min(3).max(30).default(7),
  seriesType: z.enum(['devotional', 'welcome', 'teaching', 'seasonal']).default('devotional'),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic, numberOfEmails, seriesType, audience } = EmailSeriesSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const emails = await engine.generateEmailSeries({
      topic,
      numberOfEmails,
      seriesType,
      audience,
    });

    return NextResponse.json({
      success: true,
      series: {
        topic,
        numberOfEmails,
        seriesType,
        audience,
        emails,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Email series generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate email series' },
      { status: 500 }
    );
  }
}

