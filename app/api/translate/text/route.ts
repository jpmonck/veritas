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
 * SIGNED-IN ONLY
 *
 * This route is a direct spend line on the DeepSeek key: the input is anything a
 * caller sends, so an anonymous caller turns the deployment into a free proxy.
 * The owner's decision is that free-text machine translation is a feature for
 * signed-in readers, and this route is the gate — not the client component. A
 * `curl` without a session gets 401 here, whatever the page happens to render.
 *
 * The gate is deliberately here and NOT on the reference-based view on
 * `/translate`: that view serves public-domain published editions and costs no
 * model tokens, so it stays anonymous. The gate sits where the marginal cost is.
 *
 * COST CONTROLS (all server-side)
 *
 *  - 1,200-character cap, counted in code points (`validateBoxRequest`).
 *  - Per-USER durable quota for a signed-in caller, keyed on the Supabase user
 *    id: 20 requests/minute and 300/day (see `RATE_LIMIT_POLICIES.translateText`
 *    for the reasoning). One account running a script is bounded; a second
 *    account does not inherit the first one's usage.
 *  - Per-IP durable backstop for unauthenticated attempts. An anonymous request
 *    never reaches the provider, but the session lookup is still work, so the
 *    per-IP buckets are consumed before the 401 is returned. A caller past the
 *    backstop gets 429 instead.
 *  - 25-second provider timeout and the warm-cache path (an identical repeat
 *    never reaches DeepSeek).
 */
import { NextRequest, NextResponse } from 'next/server'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { policyIdentity } from '@/lib/rate-limit/identity'
import { consumePolicy } from '@/lib/rate-limit/limiter'
import { rateLimitResponse } from '@/lib/rate-limit/guard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { boxRateLimitClient } from '@/lib/translate-box/rate-limit'
import { resolveTranslateBoxSession } from '@/lib/translate-box/session'
import { logger } from '@/lib/logger'
import {
  BOX_MAX_CHARS,
  BOX_MACHINE_LABEL,
  BOX_UNCHANGED_LABEL,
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

/**
 * A refusal that is not about a translation: no session, or no Supabase. It
 * carries no `machineGenerated` flag because no machine output exists to label.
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

  // The client is passed explicitly: `consumePolicy` forwards `client:
  // undefined`, which defeats `consumeBuckets`' "resolve it yourself" branch and
  // silently uses the per-instance memory limiter. See
  // `lib/translate-box/rate-limit.ts` for the measurement. The same explicit
  // client is used for both branches below.
  const client = boxRateLimitClient()

  // The gate runs before the body is read: an unauthenticated caller learns
  // nothing about validation order and costs no parse or provider work.
  const session = await resolveTranslateBoxSession(await createServerSupabaseClient())
  if (!session.ok) {
    if (session.status !== 401) {
      logger.error(`Translate box unavailable: ${session.error}`)
      return refusal(session.status, session.error, 'unconfigured')
    }

    // Backstop only. Nothing here can reach the provider, so this limiter does
    // not protect spend — it bounds how much session-lookup work one address can
    // ask for.
    const backstop = await consumePolicy(
      policy,
      policyIdentity(policy.name, headers),
      { authenticated: false, client },
    )
    if (!backstop.allowed) {
      return rateLimitResponse(backstop, policy.description)
    }

    logger.info('Translate box refused an unauthenticated request')
    return refusal(401, session.error, 'unauthenticated')
  }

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

  // Per-user quota, consumed in the route so a direct call is limited and the
  // proxy does not double-count it. A cache hit still consumes: the point is to
  // bound how much work one caller can ask the origin to do. The identity is the
  // Supabase user id, never the IP, so two readers behind one address do not
  // share a quota and one account cannot escape its own by changing network.
  const decision = await consumePolicy(
    policy,
    policyIdentity(policy.name, headers, session.userId),
    { authenticated: true, client },
  )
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
      // `translation` is present in both states so an older client does not
      // break, but only `status: "translated"` means it is a translation. On
      // `unchanged` the provider handed the input back and no rendering exists;
      // the label says so rather than asserting one.
      translation: result.text,
      status: result.status,
      unchanged: result.unchanged,
      label: result.unchanged ? BOX_UNCHANGED_LABEL : BOX_MACHINE_LABEL,
      machineGenerated: true,
      provider: result.provider,
      model: result.model,
      cached: result.cached,
      latencyMs: result.latencyMs,
      citationsRemoved: result.citationsRemoved,
      ...(result.lexicon ? { lexicon: result.lexicon } : {}),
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
