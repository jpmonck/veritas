import { NextRequest, NextResponse } from 'next/server';
import { DeepSeekExegesisService } from '@/lib/services/deepseek-exegesis';
import { z } from 'zod';

const ExegesisRequestSchema = z.object({
  passage: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage } = ExegesisRequestSchema.parse(body);

    const service = new DeepSeekExegesisService();
    const analysis = await service.performComprehensiveExegesis(passage);

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Exegesis API error:', error);
    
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
        error: 'Failed to perform exegesis',
      },
      { status: 500 }
    );
  }
}

