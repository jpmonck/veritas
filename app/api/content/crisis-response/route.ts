import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const CrisisResponseSchema = z.object({
  situation: z.string().min(1, 'Situation description is required'),
  biblicalPerspective: z.string().min(1, 'Biblical perspective needed'),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { situation, biblicalPerspective, audience } = CrisisResponseSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const response = await engine.generateCrisisResponse({
      situation,
      biblicalPerspective,
      audience,
    });

    return NextResponse.json({
      success: true,
      content: {
        situation,
        biblicalPerspective,
        audience,
        ...response,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Crisis response generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate crisis response' },
      { status: 500 }
    );
  }
}

