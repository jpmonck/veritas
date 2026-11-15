/**
 * The AIV payload contract, as far as verification is allowed to depend on it.
 *
 * Multilingual design §5.2 separates two cases that look alike and must never
 * be conflated:
 *
 *  - `claims: []` — the model declined to make a checkable assertion. The
 *    payload is `unverifiable`, and it may be cached with that status.
 *  - no `claims` key at all, on a payload that says it is v2 — the model
 *    ignored the contract, and its prose is exactly the untracked material the
 *    contract exists to prevent. This is a **contract failure**: fail closed,
 *    never cache.
 *
 * The legacy prose shape (`{translation, insights, wordStudies}`) stays valid
 * for `en` only (§3), so the 29,355 stored English rows are not mass-downgraded
 * when the verifier version turns over. A payload that declares a non-English
 * `outputLanguage` without a claims array is a contract failure for the same
 * reason: nothing about it is checkable, and treating it as merely
 * `unverifiable` would let an English payload wear a French key again.
 */
import type { NormalizedAivPayload } from './types'

/**
 * Distinct from a verifier fault. A contract failure is a property of the
 * model's payload, so the AIV route must not fail open on it: it returns a
 * retryable error and caches nothing (`interpretAiResponse` sets the same bar
 * for a missing translation).
 */
export class AivPayloadContractError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AivPayloadContractError'
  }
}

export const AIV_CLAIM_SCHEMA = 'aiv-claim-v2'
/** The legacy prose contract. Valid for `en` only. */
export const AIV_PROSE_SCHEMA = 'aiv-prose-v1'

export type AivClaimsContract =
  /** The legacy prose payload; claims are extracted from prose as before. */
  | { kind: 'legacy' }
  /** A structured claims array is present. An empty array is legal. */
  | { kind: 'claims'; claims: unknown[] }

function ownString(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Read the payload's contract declaration, or throw when it is broken.
 *
 * Throws only for a broken declaration, never for a payload that is merely
 * empty: an empty translation is a content problem the verifier reports.
 */
export function readAivClaimsContract(payload: NormalizedAivPayload): AivClaimsContract {
  const record = payload as unknown as Record<string, unknown>
  const hasClaims = Object.prototype.hasOwnProperty.call(record, 'claims')
  const schema = ownString(record, 'schema')
  const outputLanguage = ownString(record, 'outputLanguage')

  if (schema && schema !== AIV_CLAIM_SCHEMA && schema !== AIV_PROSE_SCHEMA) {
    // §3.1: an unknown schema value is a contract failure, not an ignorable
    // field — otherwise a future schema would be verified as if it were v1.
    throw new AivPayloadContractError(`unknown AIV payload schema "${schema}"`)
  }

  const declaresProseV1 = schema === AIV_PROSE_SCHEMA
  const declaresClaimV2 = schema === AIV_CLAIM_SCHEMA
  const nonEnglish = outputLanguage.length > 0 && outputLanguage !== 'en'

  if (!hasClaims) {
    if (declaresClaimV2) {
      throw new AivPayloadContractError(
        'payload declares schema aiv-claim-v2 but carries no claims array',
      )
    }
    if (declaresProseV1 && nonEnglish) {
      throw new AivPayloadContractError(
        `payload declares aiv-prose-v1 for outputLanguage "${outputLanguage}"; the prose contract is valid for en only`,
      )
    }
    if (nonEnglish) {
      throw new AivPayloadContractError(
        `payload declares outputLanguage "${outputLanguage}" but carries no claims array; the prose contract is valid for en only`,
      )
    }
    return { kind: 'legacy' }
  }

  if (!Array.isArray(record.claims)) {
    throw new AivPayloadContractError('payload claims must be an array')
  }
  return { kind: 'claims', claims: record.claims }
}
