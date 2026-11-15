/**
 * The durable rate-limit client for the translate box.
 *
 * WHY THIS FILE EXISTS AT ALL
 *
 * `consumePolicy` in `lib/rate-limit/limiter.ts` forwards its options as
 * `{ now, client }` to `consumeBuckets`, which only resolves the service-role
 * client itself when the `client` KEY IS ABSENT (`'client' in options`). Because
 * `consumePolicy` always passes the key — `undefined` when the caller did not
 * supply one — every `consumePolicy` caller silently falls back to the
 * per-instance in-memory limiter. Measured 2026-11-15 on this deployment:
 *
 *   consumePolicy(policy, identity, { authenticated: false })
 *     -> { degraded: true }  (memory only, no api_rate_limits row)
 *   consumePolicy(policy, identity, { authenticated: false, client })
 *     -> { degraded: false } (durable RPC, api_rate_limits row written)
 *
 * That is a pre-existing defect in a shared module, and fixing it there would
 * turn on the durable quota for every route in the app at once — not a change
 * this feature should make on its way past. Instead the box passes an explicit
 * client, so its own quota is the real, shared, cross-instance one while every
 * other route keeps the behaviour it had a moment ago.
 *
 * With no service key the client is null and `consumePolicy` falls back to the
 * documented in-memory limiter; the endpoint still fails closed after a burst.
 */
import { createClient } from '@supabase/supabase-js'
import type { RateLimitRpcClient } from '@/lib/rate-limit/limiter'

let cached: RateLimitRpcClient | null | undefined

export function boxRateLimitClient(): RateLimitRpcClient | null {
  if (cached !== undefined) return cached

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    cached = null
    return cached
  }

  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as RateLimitRpcClient

  return cached
}

/** Test hook: the memoised client would otherwise leak between test files. */
export function __resetBoxRateLimitClient(): void {
  cached = undefined
}
