import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BibleDataService } from '@/lib/services/bible-data-service'

const RequestSchema = z.object({
  reference: z.string().min(1),
  language: z.enum(['greek', 'hebrew', 'aramaic']).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { reference, language } = RequestSchema.parse(body)

    const service = new BibleDataService()
    let words = await service.getOriginalLanguageData(reference)
    if (language) {
      words = words.filter(w => w.originalLanguage === language)
    }

    return NextResponse.json({ success: true, reference, language, words })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to get original language data' },
      { status: 500 }
    )
  }
}


