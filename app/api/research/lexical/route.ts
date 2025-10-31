import { NextRequest, NextResponse } from 'next/server';
import { BibleDataService } from '@/lib/services/bible-data-service';
import { LexicalWordSchema } from '@/lib/schemas/theological';
import { z } from 'zod';

const LexicalRequestSchema = z.object({
  word: z.string().min(1),
  verse: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input
    const { word, verse } = LexicalRequestSchema.parse(body);

    const bibleService = new BibleDataService();
    const lexicalData = await bibleService.getLexicalData(word, verse);

    if (!lexicalData) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Lexical data not found for this word',
        },
        { status: 404 }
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

