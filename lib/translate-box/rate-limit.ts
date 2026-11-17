/**
 * The durable rate-limit client for the translate box.
 *
 * WHY THIS FILE EXISTS AT ALL
 *
 * `consumePolicy` in `lib/rate-limit/limiter.ts` used to forward its options as
 * `{ now, client }` to `consumeBuckets`, which resolved the service-role client
 * itself only when the `client` KEY WAS ABSENT (`'client' in options`). Because
 * `consumePolicy` always passes the key — `undefined` when the caller did not
 * supply one — every `consumePolicy` caller silently fell back to the
 * per-instance in-memory limiter. Measured 2026-11-15 on this deployment:
 *
 *   consumePolicy(policy, identity, { authenticated: false })
 *     -> { degraded: true }  (memory only, no api_rate_limits row)
 *   consumePolicy(policy, identity, { authenticated: false, client })
 *     -> { degraded: false } (durable RPC, api_rate_limits row written)
 *
 * That shared defect was fixed on 2026-11-17 (`consumeBuckets` now resolves the
 * client for `undefined` and only an explicit `null` forces the fallback), so
 * the box no longer needs its own client to be durable. It keeps passing one
 * deliberately: the box's quota then does not depend on the shared default, and
 * tests can inject a fake without touching the memoised module client.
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
