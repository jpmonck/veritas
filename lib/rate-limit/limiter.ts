import { createClient } from '@supabase/supabase-js';
import type { RateLimitPolicy } from './policies';
import { GLOBAL_BURST } from './policies';
import { anonymousGlobalIdentity, ipIdentity } from './identity';

/**
 * Durable fixed-window limiter.
 *
 * The primary store is the `api_rate_limits` table, consumed through the
 * `consume_api_rate_limit` RPC. That upsert is atomic, so the quota is shared
 * by every serverless instance and survives a cold start.
 *
 * If Supabase is not configured, the RPC is missing, or the database call
 * fails, this module falls back to an in-process Map so the route still fails
 * closed after a burst. THE FALLBACK IS NOT A REAL LIMITER: it is per-instance,
 * it resets on every cold start, and N warm instances allow N times the limit.
 * It exists only so a database outage does not turn every guarded route into an
 * unbounded one. The honest durable quota is the RPC path.
 */

export interface RateLimitRpcClient {
  rpc(
    fn: string,
    args: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: unknown }> | { data: unknown; error: unknown };
}

export interface BucketSpec {
  key: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
  degraded: boolean;
}

interface MemoryBucket {
  windowStart: number;
  count: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();
const MAX_MEMORY_BUCKETS = 5_000;
let warnedAboutFallback = false;

let cachedClient: RateLimitRpcClient | null | undefined;

function serviceClient(): RateLimitRpcClient | null {
  if (cachedClient !== undefined) return cachedClient;

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    cachedClient = null;
    return cachedClient;
  }

  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as RateLimitRpcClient;

  return cachedClient;
}

function warnFallback(error?: unknown): void {
  if (warnedAboutFallback) return;
  warnedAboutFallback = true;
  const detail = error instanceof Error ? ` (${error.message})` : '';
  console.warn(
    `[rate-limit] Durable limiter unavailable${detail}; using a per-instance in-memory fallback. ` +
      'Apply supabase/migrations/20261026130000_api_rate_limits.sql and configure the service-role key.',
  );
}

function pruneMemory(now: number): void {
  if (memoryBuckets.size <= MAX_MEMORY_BUCKETS) return;

  for (const [key, bucket] of memoryBuckets) {
    // Every memory bucket here is minute/day-sized; one hour is a safe bound.
    if (bucket.windowStart + 60 * 60 * 1000 <= now) memoryBuckets.delete(key);
  }

  if (memoryBuckets.size > MAX_MEMORY_BUCKETS) {
    const excess = memoryBuckets.size - MAX_MEMORY_BUCKETS;
    let removed = 0;
    for (const key of memoryBuckets.keys()) {
      memoryBuckets.delete(key);
      if (++removed >= excess) break;
    }
  }
}

/**
 * In-memory fixed-window counter. Exported so the fallback's exact semantics are
 * testable without a database.
 */
export function consumeMemoryBucket(
  key: string,
  limit: number,
  windowSeconds: number,
  now = Date.now(),
): RateLimitDecision {
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const existing = memoryBuckets.get(key);
  const count = existing && existing.windowStart === windowStart ? existing.count + 1 : 1;

  memoryBuckets.set(key, { windowStart, count });
  pruneMemory(now);

  const resetAt = new Date(windowStart + windowMs);
  const allowed = count <= limit;

  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - count),
    resetAt,
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((resetAt.getTime() - now) / 1000)),
    degraded: true,
  };
}

function parseDurableRow(
  data: unknown,
  spec: BucketSpec,
  now: number,
): RateLimitDecision {
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== 'object') {
    throw new Error('consume_api_rate_limit returned no row');
  }

  const record = row as Record<string, unknown>;
  const allowed = record.allowed === true || record.allowed === 'true';
  const remaining = Number(record.remaining);
  const resetAt = new Date(String(record.reset_at));

  if (!Number.isFinite(remaining) || Number.isNaN(resetAt.getTime())) {
    throw new Error('consume_api_rate_limit returned an unreadable row');
  }

  return {
    allowed,
    limit: spec.limit,
    remaining: Math.max(0, remaining),
    resetAt,
    retryAfterSeconds: allowed
      ? 0
      : Math.max(1, Math.ceil((resetAt.getTime() - now) / 1000)),
    degraded: false,
  };
}

function combine(
  decisions: RateLimitDecision[],
  now: number,
  degraded: boolean,
): RateLimitDecision {
  const allowed = decisions.every((decision) => decision.allowed);
  const limit = Math.min(...decisions.map((decision) => decision.limit));
  const remaining = Math.min(...decisions.map((decision) => decision.remaining));

  // Report the reset of the bucket(s) that actually denied the request. Taking
  // the maximum over every bucket would tell a caller blocked by a one-minute
  // burst to wait until tomorrow because the (not exhausted) day window happens
  // to reset then.
  const denying = decisions.filter((decision) => !decision.allowed);
  const resetAt = new Date(
    denying.length > 0
      ? Math.max(...denying.map((decision) => decision.resetAt.getTime()))
      : Math.max(...decisions.map((decision) => decision.resetAt.getTime())),
  );

  return {
    allowed,
    limit,
    remaining,
    resetAt,
    retryAfterSeconds: allowed
      ? 0
      : Math.max(1, Math.ceil((resetAt.getTime() - now) / 1000)),
    degraded,
  };
}

/**
 * Consume every bucket for one request. If any durable call fails, all buckets
 * are re-evaluated in memory so a half-applied set cannot let the request
 * through. (A durable bucket that already incremented is simply wasted.)
 */
export async function consumeBuckets(
  specs: BucketSpec[],
  options: { now?: number; client?: RateLimitRpcClient | null } = {},
): Promise<RateLimitDecision> {
  const now = options.now ?? Date.now();
  const client = 'client' in options ? options.client : serviceClient();

  if (!client) {
    warnFallback();
    return combine(
      specs.map((spec) => consumeMemoryBucket(spec.key, spec.limit, spec.windowSeconds, now)),
      now,
      true,
    );
  }

  try {
    const decisions = await Promise.all(
      specs.map(async (spec) => {
        const { data, error } = await client.rpc('consume_api_rate_limit', {
          p_bucket_key: spec.key,
          p_limit: spec.limit,
          p_window_seconds: spec.windowSeconds,
        });

        if (error) throw error instanceof Error ? error : new Error(String(error));
        return parseDurableRow(data, spec, now);
      }),
    );

    return combine(decisions, now, false);
  } catch (error) {
    warnFallback(error);
    return combine(
      specs.map((spec) => consumeMemoryBucket(spec.key, spec.limit, spec.windowSeconds, now)),
      now,
      true,
    );
  }
}

/**
 * Consume the per-identity minute/day buckets for a policy, plus the shared
 * anonymous daily ceiling when the caller is not signed in.
 *
 * `identity` must already include the policy name (see
 * `policyIdentity()` in `identity.ts`).
 */
export async function consumePolicy(
  policy: RateLimitPolicy,
  identity: string,
  options: {
    authenticated: boolean;
    now?: number;
    client?: RateLimitRpcClient | null;
  },
): Promise<RateLimitDecision> {
  const rule = options.authenticated ? policy.authenticated : policy.anonymous;

  const specs: BucketSpec[] = [
    { key: `${identity}:minute`, limit: rule.perMinute, windowSeconds: 60 },
    { key: `${identity}:day`, limit: rule.perDay, windowSeconds: 86_400 },
  ];

  if (!options.authenticated && rule.globalAnonymousPerDay) {
    specs.push({
      key: `${anonymousGlobalIdentity(policy.name)}:day`,
      limit: rule.globalAnonymousPerDay,
      windowSeconds: 86_400,
    });
  }

  return consumeBuckets(specs, { now: options.now, client: options.client });
}

/** The cheap, in-memory-only brake applied to every `/api/*` request. */
export function consumeGlobalBurst(
  headers: Headers,
  now = Date.now(),
): RateLimitDecision {
  const key = `global:${ipIdentity(headers)}:minute`;
  return consumeMemoryBucket(key, GLOBAL_BURST.perMinute, 60, now);
}

/** Test hook: the process-wide fallback map is intentionally not resettable in production. */
export function __resetRateLimitMemoryForTests(): void {
  memoryBuckets.clear();
  warnedAboutFallback = false;
  cachedClient = undefined;
}
