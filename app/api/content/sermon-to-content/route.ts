import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine } from '@/lib/services/content-engine';

const SermonToContentSchema = z.object({
  sermonText: z.string().min(50, 'Sermon text must be at least 50 characters'),
  passage: z.string().min(1, 'Passage reference is required'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sermonText, passage } = SermonToContentSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const content = await engine.sermonToContent(sermonText, passage);

    return NextResponse.json({
      success: true,
      content,
    });
  } catch (error) {
    console.error('Sermon to content error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to convert sermon to content' },
      { status: 500 }
    );
  }
}

