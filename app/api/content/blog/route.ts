import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { TheologicalContentEngine, BlogPostOptions } from '@/lib/services/content-engine';

const BlogRequestSchema = z.object({
  topic: z.string().min(1),
  audience: z.enum(['general', 'scholars', 'youth', 'children', 'pastors', 'students']).optional(),
  length: z.enum(['short', 'medium', 'long', 'comprehensive']).optional(),
  style: z.enum(['academic', 'accessible', 'devotional', 'practical']).optional(),
  format: z.enum(['article', 'list', 'qa', 'narrative']).optional(),
  includeScripture: z.boolean().optional().default(true),
  includeApplication: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const options = BlogRequestSchema.parse(body);

    const engine = new TheologicalContentEngine();
    const blogPost = await engine.generateBlogPost(options as BlogPostOptions);

    return NextResponse.json({
      success: true,
      blogPost: {
        ...options,
        content: blogPost,
        wordCount: blogPost.split(/\s+/).length,
      },
    });
  } catch (error) {
    console.error('Blog generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate blog post' },
      { status: 500 }
    );
  }
}

