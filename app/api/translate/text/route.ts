/**
 * POST /api/translate/text — the plain translate box.
 *
 * Body: `{ text, sourceLanguage, targetLanguage }`.
 *
 * This is a DIFFERENT contract from `POST /api/translate` (the reference-based
 * surface's free-text endpoint), and the difference is deliberate:
 *
 *  - ancient-language free text (Hebrew, Aramaic, Greek, Latin) is ALLOWED as a
 *    source here. The earlier refusal existed because machine output must never
 *    impersonate Scripture. A plainly-labelled translation box does not claim to
 *    be Scripture, so translating a Hebrew clause is just translation;
 *  - the output is therefore fenced the other way: no verse citation may appear
 *    in it, no edition is named, and every response is marked machine-generated;
 *  - the target may only be a modern user language. Translating INTO Hebrew,
 *    Aramaic, Greek or Latin is out of scope and is refused explicitly rather
 *    than silently mapped to something else.
 *
 * Cost controls live here and in `lib/services/translate-box.ts`: 1,200-character
 * server-side cap, the durable `translateText` quota, a 25-second provider
 * timeout, and the warm-cache path (an identical repeat never reaches DeepSeek).
 */
import { NextRequest, NextResponse } from 'next/server'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { policyIdentity } from '@/lib/rate-limit/identity'
import { consumePolicy } from '@/lib/rate-limit/limiter'
import { rateLimitResponse } from '@/lib/rate-limit/guard'
import { boxRateLimitClient } from '@/lib/translate-box/rate-limit'
import { logger } from '@/lib/logger'
import {
  BOX_MAX_CHARS,
  BOX_MACHINE_LABEL,
  translateBoxText,
  validateBoxRequest,
} from '@/lib/services/translate-box'

export const dynamic = 'force-dynamic'
// The provider call is bounded at 25 s; 30 s leaves room for the cache write.
export const maxDuration = 30

function failure(
  status: number,
  error: string,
  code: string,
  extra: Record<string, unknown> = {},
): NextResponse {
  return NextResponse.json(
    { success: false, error, code, machineGenerated: true, ...extra },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: NextRequest) {
  let body: unknown = null
  try {
    body = await request.json()
  } catch {
    return failure(400, 'Send a JSON body.', 'bad-json')
  }

  const input = (body ?? {}) as Record<string, unknown>
  const validation = validateBoxRequest({
    text: input.text,
    sourceLanguage: input.sourceLanguage,
    targetLanguage: input.targetLanguage,
  })

  if (!validation.ok) {
    logger.warn(`Translate box rejected a request (${validation.code})`)
    return failure(validation.status, validation.message, validation.code, {
      limit: BOX_MAX_CHARS,
      ...validation.extra,
    })
  }

  // Durable quota, consumed in the route so a direct call is limited and the
  // proxy does not double-count it. A cache hit still consumes: the point is to
  // bound how much work one caller can ask the origin to do.
  //
  // The client is passed explicitly: `consumePolicy` forwards `client:
  // undefined`, which defeats `consumeBuckets`' "resolve it yourself" branch and
  // silently uses the per-instance memory limiter. See
  // `lib/translate-box/rate-limit.ts` for the measurement.
  const policy = RATE_LIMIT_POLICIES.translateText
  const headers = request.headers instanceof Headers ? request.headers : new Headers()
  const decision = await consumePolicy(policy, policyIdentity(policy.name, headers), {
    authenticated: false,
    client: boxRateLimitClient(),
  })
  if (!decision.allowed) {
    return rateLimitResponse(decision, policy.description)
  }

  const result = await translateBoxText({
    text: validation.text,
    sourceLanguage: validation.sourceLanguage,
    targetLanguage: validation.targetLanguage,
  })

  if (!result.ok) {
    logger.warn(`Translate box unavailable (${result.code})`)
    return failure(result.status, result.message, result.code)
  }

  return NextResponse.json(
    {
      success: true,
      translation: result.text,
      label: BOX_MACHINE_LABEL,
      machineGenerated: true,
      provider: result.provider,
      model: result.model,
      cached: result.cached,
      latencyMs: result.latencyMs,
      citationsRemoved: result.citationsRemoved,
      source: {
        requested: validation.sourceLanguage,
        detected: {
          family: result.detected.family,
          script: result.detected.script,
          candidates: result.detected.candidates,
          ambiguous: result.detected.ambiguous,
          // A citation is never returned, so nothing here can be pasted into a
          // reference field as if it came from a verse.
        },
      },
      target: validation.targetLanguage,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
