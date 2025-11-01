import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine, SocialContentOptions } from '@/lib/services/content-engine';

const SocialRequestSchema = z.object({
  platform: z.enum(['instagram', 'twitter', 'facebook', 'linkedin', 'tiktok']),
  contentType: z.enum(['verse', 'quote', 'thread', 'story', 'reel']),
  passage: z.string().optional(),
  topic: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const options = SocialRequestSchema.parse(body);

    if (!options.passage && !options.topic) {
      return NextResponse.json(
        { success: false, error: 'Either passage or topic is required' },
        { status: 400 }
      );
    }

    const engine = new TheologicalContentEngine();
    const content = await engine.generateSocialContent(options as SocialContentOptions);

    return NextResponse.json({
      success: true,
      content: {
        ...options,
        text: content,
      },
    });
  } catch (error) {
    console.error('Social content generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate social content' },
      { status: 500 }
    );
  }
}

