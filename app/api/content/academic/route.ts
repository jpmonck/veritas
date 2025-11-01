import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const AcademicSchema = z.object({
  type: z.enum(['abstract', 'proposal', 'commentary', 'paper']),
  topic: z.string().min(1),
  passage: z.string().optional(),
  context: z.string().optional(),
  requirements: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = AcademicSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const content = await engine.generateAcademicContent(data);

    return NextResponse.json({
      success: true,
      content,
    });
  } catch (error) {
    console.error('Academic content generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate academic content' },
      { status: 500 }
    );
  }
}

