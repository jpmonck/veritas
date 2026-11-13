/**
 * Rate-limit policy for the word-based cross-reference route.
 *
 * `lib/rate-limit/policies.ts` is the shared table, but this route is added by
 * a change that may not edit that file. The policy is therefore declared here
 * and wired into `proxy.ts` explicitly. It goes through the same
 * `consumePolicy` path as every other durable quota, so it uses
 * `api_rate_limits` / `consume_api_rate_limit`; nothing is bypassed.
 *
 * WHY IT NEEDS A DURABLE QUOTA AT ALL
 *
 * The route reads public corpus data and needs no account. A single lookup is
 * cheap (a lexicon read plus one covered occurrence window), but the fan-out is
 * the cheap attack: the corpus has 5,699 Greek and 8,724 Hebrew lexicon rows,
 * and walking them is a way to make the database do thousands of index scans
 * from one client. The limit is a cost control, not an authorization boundary.
 *
 * The numbers:
 *   - anonymous 20/min, 150/day, 3,000/day shared across all anonymous callers
 *   - signed in 60/min, 1,000/day
 *
 * Twenty a minute is more than a reader following cross-references by hand can
 * use; 150 a day per IP still allows a research session while making a full
 * lexicon crawl take days rather than minutes. The shared anonymous ceiling is
 * what stops an IP pool from multiplying the per-IP quota, exactly as the other
 * policies do.
 */
import type { RateLimitPolicy } from '@/lib/rate-limit/policies'

export const LEXICAL_CROSS_REFERENCE_PATH = '/api/research/lexical-cross-references'

export const LEXICAL_CROSS_REFERENCE_POLICY: RateLimitPolicy = {
  name: 'lexical-cross-references',
  description: 'Word-based cross-reference lookups',
  anonymous: { perMinute: 20, perDay: 150, globalAnonymousPerDay: 3_000 },
  authenticated: { perMinute: 60, perDay: 1_000 },
}

/**
 * HEAD is included deliberately: Next derives it from GET, so it runs the same
 * queries even though the body is discarded.
 */
export function isLexicalCrossReferenceRequest(pathname: string, method: string): boolean {
  const verb = method.toUpperCase()
  if (verb !== 'GET' && verb !== 'HEAD') return false
  return pathname === LEXICAL_CROSS_REFERENCE_PATH
}
