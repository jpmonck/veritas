import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine, PodcastOptions } from '@/lib/services/content-engine';

const PodcastRequestSchema = z.object({
  topic: z.string().min(1),
  duration: z.enum(['5', '15', '30', '60']).optional().default('30'),
  format: z.enum(['solo', 'interview', 'conversation']).optional().default('solo'),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
  includeShowNotes: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const options = PodcastRequestSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const { script, showNotes } = await engine.generatePodcastScript(options as PodcastOptions);

    return NextResponse.json({
      success: true,
      podcast: {
        ...options,
        script,
        showNotes,
      },
    });
  } catch (error) {
    console.error('Podcast generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate podcast script' },
      { status: 500 }
    );
  }
}

