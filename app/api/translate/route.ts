import { NextRequest, NextResponse } from 'next/server'
import { validateFreeTextRequest } from '@/lib/bible/translation-input'
import { translateVerse } from '@/lib/services/translate-view'
import {
  freeTextCacheKey,
  translateWithProvider,
} from '@/lib/services/machine-translation'
import { MACHINE_TRANSLATION_LABEL } from '@/lib/bible/translate-layers'
import { logger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

/**
 * GET /api/translate?reference=John%201:1&target=zh-Hant&source=auto|latin
 *
 * The layered translate payload for one verse:
 *
 *   1. stored source tokens (segmentation + Strong's numbers);
 *   2. an attested gloss per token, or "no lexicon entry recorded";
 *   3. the published edition in the target language;
 *   4. a LABELLED machine rendering, only when 3 does not exist.
 *
 * The source language is detected from the stored data. A caller cannot declare
 * one: `source` only chooses between the original-language corpus (`auto`) and
 * the Clementine Vulgate (`latin`), and the response says which was used.
 *
 * The orchestration lives in `lib/services/translate-view.ts` so the `/translate`
 * page renders the same payload server-side without an HTTP round-trip.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const result = await translateVerse({
    reference: params.get('reference') ?? '',
    target: params.get('target') ?? 'en',
    source: params.get('source') ?? 'auto',
  })

  if (!result.ok) {
    const body: Record<string, unknown> = { success: false, error: result.error }
    if (result.status === 400) {
      body.targets = ['en', 'zh-Hant', 'zh-Hans', 'fr', 'es']
    }
    return NextResponse.json(body, { status: result.status })
  }

  return NextResponse.json(
    { success: true, ...result.payload },
    {
      headers: {
        // A published verse is shared content; a machine rendering is ours to
        // serve from the database cache, not the CDN.
        'Cache-Control': result.payload.diagnostics.publishedServed
          ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
          : 'no-store',
      },
    },
  )
}

/**
 * POST /api/translate
 *
 * Free text, MODERN languages only. Body:
 * `{ text, sourceLanguage, targetLanguage }`.
 *
 * This exists so the feature is useful beyond verse references. It is fenced by
 * `validateFreeTextRequest`: an ancient declared language, or text actually
 * written in a scriptural script, is refused. The response is always labelled
 * machine-generated.
 */
export async function POST(request: NextRequest) {
  let body: unknown = null
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Send a JSON body.' }, { status: 400 })
  }
  const input = (body ?? {}) as Record<string, unknown>
  const validation = validateFreeTextRequest({
    text: input.text,
    sourceLanguage: input.sourceLanguage,
    targetLanguage: input.targetLanguage,
  })
  if (!validation.ok) {
    return NextResponse.json(
      { success: false, error: validation.reason },
      { status: validation.status },
    )
  }

  const result = await translateWithProvider({
    cacheKey: freeTextCacheKey(validation.text, validation.sourceLanguage),
    sourceLanguage: validation.sourceLanguage,
    target: validation.targetLanguage,
    sourceText: validation.text,
    generationMode: 'machine-text',
  })

  if (!result.ok) {
    logger.warn(`Free-text translation unavailable: ${result.reason}`)
    return NextResponse.json(
      {
        success: false,
        error: result.message,
        reason: result.reason,
        // A missing key is a configuration state, not a bug: 503 with the
        // reason lets the UI explain it without pretending text exists.
        machineGenerated: true,
      },
      { status: 503 },
    )
  }

  return NextResponse.json({
    success: true,
    translation: result.text,
    label: MACHINE_TRANSLATION_LABEL,
    machineGenerated: true,
    provider: result.provider,
    model: result.model,
    cached: result.cached,
    latencyMs: result.latencyMs,
  })
}
