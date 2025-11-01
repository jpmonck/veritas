import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const WeeklyBundleSchema = z.object({
  theme: z.string().min(1),
  passage: z.string().optional(),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { theme, passage, audience } = WeeklyBundleSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const bundle = await engine.generateWeeklyContentBundle({
      theme,
      passage,
      audience,
    });

    return NextResponse.json({
      success: true,
      bundle: {
        theme,
        passage,
        audience,
        ...bundle,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Weekly bundle generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate weekly bundle' },
      { status: 500 }
    );
  }
}

