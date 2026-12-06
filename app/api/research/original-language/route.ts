import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { textBaseRequestForTranslation } from '@/lib/bible/text-base'
import { emptyOriginalLanguageNotice } from '@/lib/services/original-language-notice'

const RequestSchema = z.object({
  reference: z.string().min(1),
  language: z.enum(['greek', 'hebrew', 'aramaic']).optional(),
  /**
   * Optional reader edition. Only the KJV opts in to Textus Receptus Greek for
   * a verse the critical text omits; every other value is strict NA.
   */
  translation: z.string().min(1).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { reference, language, translation } = RequestSchema.parse(body)

    const service = new BibleDataService()
    const reading = await service.readOriginalLanguage(reference, {
      textBase: textBaseRequestForTranslation(translation),
    })

    let words = reading.words
    if (language) {
      words = words.filter(w => w.originalLanguage === language)
    }

    return NextResponse.json({
      success: true,
      reference,
      language,
      words,
      // Provenance travels with the words. `blocked` means the verse exists
      // only outside the requested tradition, so `words` is empty on purpose.
      // A text-base notice explains that emptiness; when there is none, an
      // empty language slice still says so rather than rendering as nothing.
      textBase: {
        requested: reading.requested,
        available: reading.availableBases,
        served: reading.servedBase,
        blocked: reading.blocked,
        notice:
          reading.notice ??
          (words.length === 0 ? emptyOriginalLanguageNotice(reference, language) : null),
      },
    })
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
