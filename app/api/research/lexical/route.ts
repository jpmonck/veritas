import { NextRequest, NextResponse } from 'next/server';
import { BibleDataService } from '@/lib/services/bible-data-service';
import { LexicalWordSchema } from '@/lib/schemas/theological';
import { z } from 'zod';

const LexicalRequestSchema = z.object({
  word: z.string().min(1),
  verse: z.string().optional().default(''), // Allow empty verse - will try to use context
  position: z.number().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input
    const { word, verse, position } = LexicalRequestSchema.parse(body);

    // If verse is empty, we can't look up lexical data
    if (!verse || verse.trim().length === 0) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Verse reference is required for lexical lookup',
        },
        { status: 400 }
      );
    }

    const bibleService = new BibleDataService();
    const lexicalData = await bibleService.getLexicalData(word, verse, position ?? undefined);

    if (!lexicalData) {
      // Return 200 with empty data instead of 404 - allows frontend to handle gracefully
      return NextResponse.json(
        { 
          success: false,
          error: `No lexical data found for "${word}" in ${verse}. This may be due to unavailable original language data. Try a different word or verse.`,
          lexicalData: null,
        },
        { status: 200 }
      );
    }

    // Validate response
    const validated = LexicalWordSchema.parse(lexicalData);

    return NextResponse.json({
      success: true,
      lexicalData: validated,
    });
  } catch (error) {
    console.error('Lexical analysis error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid request',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to analyze word',
      },
      { status: 500 }
    );
  }
}
