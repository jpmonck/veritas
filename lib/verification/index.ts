/**
 * Phase 1 of docs/runtime-ai-verification.md: the AIV translation surface.
 *
 * `verifyAivTranslation` is pure apart from the optional oracle lookups it is
 * handed, so the eval harness can replay recorded fixtures offline with the
 * same code path the route uses.
 *
 * It runs before display on both paths:
 *  - fresh generation: verify → sanitize → save cache → respond;
 *  - cache hit: serve the stored report when the verifier version matches,
 *    otherwise re-verify the stored payload, write the sanitized payload and
 *    the report back, then respond. `cached_translations` is served before any
 *    check in the old code (`route.ts:141-171`), and seven hot passages are
 *    pre-warmed, so a verifier that only saw fresh generations would miss what
 *    readers actually see (design §1.2).
 */
import { extractAivClaims } from './extract'
import { createSupabaseOracle, defaultSupabaseClient, tokensFromRouteWords } from './oracle'
import { applyPolicy } from './policy'
import { ClaimVerifier } from './verify'

import type {
  AivVerificationOutcome,
  ClassCounts,
  ClaimClass,
  ClaimResult,
  Language,
  NormalizedAivPayload,
  Oracle,
  VerificationReport,
  VerseToken,
} from './types'
import { claimClass } from './types'

export const VERIFIER_VERSION = 'aiv-1'

export { tokensFromRouteWords, createSupabaseOracle, defaultSupabaseClient }
export type { Oracle, VerseToken, NormalizedAivPayload, VerificationReport }

export interface AivVerificationInput {
  payload: NormalizedAivPayload
  reference: string
  language: Language
  tokens: VerseToken[]
  chapterLastVerse?: number | null
  oracle?: Oracle | null
  origin: 'generated' | 'cache' | 'cache-recheck'
  /** The AIV prompt prints the first 12 lexical rows (`route.ts:602-604`). */
  promptLexicalLimit?: number
}

const EMPTY_COUNTS = (): ClassCounts => ({
  checked: 0,
  supported: 0,
  contradicted: 0,
  unresolved: 0,
  unverifiable: 0,
  independent: 0,
  echo: 0,
})

function accumulate(
  byClass: Partial<Record<ClaimClass, ClassCounts>>,
  result: ClaimResult,
): void {
  const cls = claimClass(result.claim)
  const counts = byClass[cls] ?? EMPTY_COUNTS()
  counts.checked += 1
  counts[result.verdict] += 1
  if (result.oracle === 'supplied') counts.echo += 1
  else if (result.oracle !== 'none') counts.independent += 1
  byClass[cls] = counts
}

/** True when a stored report can be trusted for this payload. */
export function reportIsCurrent(report: unknown): report is VerificationReport {
  if (!report || typeof report !== 'object') return false
  const candidate = report as Partial<VerificationReport>
  return candidate.verifierVersion === VERIFIER_VERSION && candidate.surface === 'aiv'
}

export async function verifyAivTranslation(input: AivVerificationInput): Promise<AivVerificationOutcome> {
  const extraction = extractAivClaims(input.payload, {
    reference: input.reference,
    language: input.language,
    // Forms alone cannot resolve a lemma the model names instead of the
    // inflected form ("εἰμί" for ἦν), so the identity set includes lemmas.
    verseForms: input.tokens.flatMap((token) =>
      token.lemma ? [token.form, token.lemma] : [token.form],
    ),
    promptLexicalLimit: input.promptLexicalLimit ?? 12,
  })

  const verifier = new ClaimVerifier({
    reference: input.reference,
    language: input.language,
    tokens: input.tokens,
    chapterLastVerse: input.chapterLastVerse ?? null,
    oracle: input.oracle ?? null,
    promptLexicalLimit: input.promptLexicalLimit ?? 12,
  })
  const results = await verifier.verify(extraction.claims)
  const policy = applyPolicy(input.payload, results)

  const byClass: Partial<Record<ClaimClass, ClassCounts>> = {}
  let independent = 0
  let echo = 0
  for (const result of results) {
    accumulate(byClass, result)
    if (result.oracle === 'supplied') echo += 1
    else if (result.oracle !== 'none') independent += 1
  }

  const report: VerificationReport = {
    verifierVersion: VERIFIER_VERSION,
    surface: 'aiv',
    origin: input.origin,
    reference: input.reference,
    language: input.language,
    claimsEvaluated: results.length,
    independent,
    echo,
    byClass,
    stripped: policy.stripped,
    annotations: policy.annotations,
    ...(policy.blocked ? { blocked: policy.blocked } : {}),
    warnings: [...extraction.warnings, ...verifier.warningList],
  }

  return { report, payload: policy.payload, results }
}
