/**
 * The translate box's public contract constants.
 *
 * Kept in a dependency-free module so the client component can state the same
 * limits the server enforces without importing the provider, Supabase or
 * `node:crypto`.
 */

/** Hard input ceiling, counted in code points. Enforced by the server. */
export const BOX_MAX_CHARS = 1_200

/**
 * A hung provider must not hold a serverless invocation open. 25 s is above the
 * p95 of a 1,200-character DeepSeek completion and below the route's 30 s
 * `maxDuration`, so the handler can still answer with a timeout message.
 */
export const BOX_TIMEOUT_MS = 25_000

/** The sentence every machine translation carries. Never an edition name. */
export const BOX_MACHINE_LABEL =
  'Machine-generated translation. Not a published edition.'

/**
 * The label for a reply the provider sent back unchanged.
 *
 * It exists because the two states are different claims. When the output equals
 * the input there is no rendering to label, and reusing `BOX_MACHINE_LABEL`
 * would assert one. The label says what happened instead: nothing.
 */
export const BOX_UNCHANGED_LABEL =
  'Returned unchanged by the provider. Not a translation.'
