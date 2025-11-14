import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { z } from 'zod'
import { TranslationQualityService } from '@/lib/services/translation-quality-service'

const EvaluateSchema = z.object({
  reference: z.string().min(3),
  sourceLanguage: z.enum(['greek', 'hebrew', 'aramaic']).default('greek'),
  uiLanguage: z.string().min(2).max(10).default('en'),
  translationStyle: z.string().min(2).max(50).default('theological'),
  generationMode: z.enum(['auto', 'lexicon']).default('auto'),
  translation: z.string().optional(),
  originalText: z.string().optional(),
  transliteration: z.string().optional(),
  insights: z.array(z.string()).optional(),
  wordStudies: z.array(z.any()).optional(),
  lexicalData: z.array(z.any()).optional(),
  force: z.boolean().optional(),
})

const qualityService = (() => {
  try {
    return new TranslationQualityService()
  } catch (error) {
    console.error('Failed to initialize TranslationQualityService:', error)
    return null
  }
})()

export async function POST(request: NextRequest) {
  if (!qualityService) {
    return NextResponse.json(
      { success: false, error: 'Quality service unavailable. Check server logs.' },
      { status: 500 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body.' },
      { status: 400 },
    )
  }

  const parsed = EvaluateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid request payload.',
        details: parsed.error.flatten(),
      },
      { status: 400 },
    )
  }

  const {
    reference,
    sourceLanguage,
    uiLanguage,
    translationStyle,
    generationMode,
    translation,
    originalText,
    transliteration,
    insights,
    wordStudies,
    lexicalData,
    force,
  } = parsed.data

  try {
    let translationText = translation

    const cachedRow = await qualityService.fetchCachedTranslation(
      reference,
      sourceLanguage,
      uiLanguage,
      translationStyle,
      generationMode,
    )

    if (!translationText && cachedRow?.translation) {
      translationText = cachedRow.translation
    }

    if (!translationText) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Translation text not found. Provide translation content or ensure it is cached before evaluation.',
        },
        { status: 404 },
      )
    }

    const translationHash = createHash('sha256').update(translationText).digest('hex')

    if (!force) {
      const existing = await qualityService.getExistingReport({
        reference,
        sourceLanguage,
        uiLanguage,
        translationStyle,
        generationMode,
        translationHash,
        cachedTranslationId: cachedRow?.id ?? null,
      })

      if (existing) {
        return NextResponse.json({
          success: true,
          cached: true,
          report: existing,
        })
      }
    }

    const report = await qualityService.evaluateAndPersist({
      reference,
      sourceLanguage,
      uiLanguage,
      translationStyle,
      generationMode,
      translationText,
      originalText: originalText ?? cachedRow?.original_text ?? undefined,
      transliteration: transliteration ?? cachedRow?.transliteration ?? undefined,
      insights: insights ?? (cachedRow?.insights as string[]) ?? undefined,
      wordStudies: wordStudies ?? (cachedRow?.word_studies as any[]) ?? undefined,
      cachedTranslationId: cachedRow?.id ?? null,
      lexicalData: (lexicalData as any[]) ?? undefined,
      force: Boolean(force),
    })

    return NextResponse.json({
      success: true,
      cached: false,
      report,
    })
  } catch (error) {
    console.error('Translation quality evaluation error:', error)
    const message = error instanceof Error ? error.message : 'Failed to evaluate translation.'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    )
  }
}

