import { NextRequest, NextResponse } from 'next/server'
import { validateFreeTextRequest } from '@/lib/bible/translation-input'
import { translateVerse } from '@/lib/services/translate-view'
import {
  freeTextCacheKey,
  translateWithProvider,
} from '@/lib/services/machine-translation'
import { MACHINE_TRANSLATION_LABEL } from '@/lib/bible/translate-layers'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { policyIdentity } from '@/lib/rate-limit/identity'
import { consumePolicy } from '@/lib/rate-limit/limiter'
import { rateLimitResponse } from '@/lib/rate-limit/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { boxRateLimitClient } from '@/lib/translate-box/rate-limit'
import { resolveTranslateBoxSession } from '@/lib/translate-box/session'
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
 * SIGNED-IN ONLY, like `POST /api/translate/text`. This is a legacy free-text
 * door to the same provider: it accepted arbitrary text with no session and no
 * per-user quota, so an anonymous caller could spend the DeepSeek key from a
 * `curl` whatever the page rendered. The owner's decision is that free-text
 * machine translation is a signed-in feature, and that decision is enforced at
 * every route that can reach the provider — not only the one a component calls.
 *
 * The GET above is deliberately NOT gated: it serves public-domain published
 * editions and costs no model tokens. The gate belongs where the marginal cost
 * is.
 *
 * No client used this route (`components/translate-free-text.tsx` was its only
 * would-be caller and nothing imported it), so the signed-in path below exists
 * for a direct caller and is bounded exactly like the box: the same
 * `translateText` policy, keyed on the user id, with a per-IP backstop for
 * unauthenticated probes. Sharing the bucketed quota means the two doors cannot
 * be used to double one account's spend. The response is always labelled
 * machine-generated.
 */
function refusal(status: number, error: string, code: string): NextResponse {
  return NextResponse.json(
    { success: false, error, code },
    { status, headers: { 'Cache-Control': 'no-store, private', Vary: 'Cookie' } },
  )
}

export async function POST(request: NextRequest) {
  const policy = RATE_LIMIT_POLICIES.translateText
  const headers = request.headers instanceof Headers ? request.headers : new Headers()

  // Passed explicitly on purpose: it keeps this route's quota independent of
  // the shared default and lets tests inject a fake. The `client: undefined`
  // defect that originally required it was fixed 2026-11-17.
  const client = boxRateLimitClient()

  // The gate runs before the body is read, so an unauthenticated caller costs
  // no parse or provider work and learns nothing about validation order.
  const session = await resolveTranslateBoxSession(await createServerSupabaseClient())
  if (!session.ok) {
    if (session.status !== 401) {
      logger.error(`Free-text translation unavailable: ${session.error}`)
      return refusal(session.status, session.error, 'unconfigured')
    }

    // Backstop only: nothing below can reach the provider, so this bounds how
    // much session-lookup work one address can ask for.
    const backstop = await consumePolicy(
      policy,
      policyIdentity(policy.name, headers),
      { authenticated: false, client },
    )
    if (!backstop.allowed) {
      return rateLimitResponse(backstop, policy.description)
    }

    logger.info('Free-text translation refused an unauthenticated request')
    return refusal(401, session.error, 'unauthenticated')
  }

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

  // Per-user quota, keyed on the Supabase user id and never the IP, so one
  // account cannot escape its own usage by changing network.
  const decision = await consumePolicy(
    policy,
    policyIdentity(policy.name, headers, session.userId),
    { authenticated: true, client },
  )
  if (!decision.allowed) {
    return rateLimitResponse(decision, policy.description)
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
