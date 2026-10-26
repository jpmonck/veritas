import { NextResponse, type NextRequest } from 'next/server';
import type { RateLimitPolicyName } from './policies';
import { RATE_LIMIT_POLICIES, resolvePolicyName } from './policies';
import { policyIdentity } from './identity';
import {
  consumeGlobalBurst,
  consumePolicy,
  type RateLimitDecision,
  type RateLimitRpcClient,
} from './limiter';

export interface GuardOptions {
  /**
   * Resolved by the proxy so it can look up the session only for routes that
   * actually have a durable policy. Omit it to let the guard classify the
   * request itself.
   */
  policyName?: RateLimitPolicyName | null;
  userId?: string | null;
  now?: number;
  /** Test seam: `null` forces the in-memory fallback. */
  client?: RateLimitRpcClient | null;
}

/**
 * A 429 in the shape this app uses (`success: false` + `error`) plus the
 * `Retry-After` header, so both fetch-based clients and generic retry logic can
 * understand it.
 */
export function rateLimitResponse(
  decision: RateLimitDecision,
  subject: string,
): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: 'Too many requests',
      message: `Rate limit exceeded for ${subject}. Try again in ${decision.retryAfterSeconds} seconds.`,
      retryAfterSeconds: decision.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(decision.retryAfterSeconds),
        'Cache-Control': 'no-store',
      },
    },
  );
}

function pathnameOf(request: NextRequest): string {
  return request.nextUrl?.pathname ?? new URL(request.url).pathname;
}

/**
 * Run the rate-limit checks for one request. Returns a 429 response when the
 * caller is over quota and `null` when it may proceed.
 *
 * This is deliberately called from `proxy.ts` (the Next.js 16 name for
 * only place that also covers `app/api/voice/generate/route.ts` — that file is
 * owned by another change and cannot be edited here.
 */
export async function guardApiRequest(
  request: NextRequest,
  options: GuardOptions = {},
): Promise<NextResponse | null> {
  const global = consumeGlobalBurst(request.headers, options.now);
  if (!global.allowed) {
    return rateLimitResponse(global, 'the API');
  }

  const policyName =
    options.policyName === undefined
      ? resolvePolicyName(pathnameOf(request), request.method)
      : options.policyName;

  if (!policyName) return null;

  const policy = RATE_LIMIT_POLICIES[policyName];
  const authenticated = Boolean(options.userId);
  const identity = policyIdentity(policy.name, request.headers, options.userId);

  const decision = await consumePolicy(policy, identity, {
    authenticated,
    now: options.now,
    client: options.client,
  });

  return decision.allowed ? null : rateLimitResponse(decision, policy.description);
}
