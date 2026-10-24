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
import { extractAivClaims, extractCommentaryClaims } from './extract'
import { buildVerificationLedger, parseVerificationLedger, reportWithLedger } from './ledger'
import { createSupabaseOracle, defaultSupabaseClient, selectEvidenceTokens, tokensFromRouteWords } from './oracle'
import { applyCommentaryPolicy, applyPolicy } from './policy'
import { ClaimVerifier } from './verify'
import { parseVerseReference } from '@/lib/utils/verse-parser'

import type {
  AivVerificationOutcome,
  ClassCounts,
  ClaimClass,
  ClaimResult,
  CommentaryVerificationOutcome,
  Language,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  Oracle,
  VerificationGrade,
  VerificationLedger,
  VerificationReport,
  VerseToken,
} from './types'
import { claimClass } from './types'

export const VERIFIER_VERSION = 'aiv-1'
/** Commentary reports are versioned separately: the extractor is different. */
export const COMMENTARY_VERIFIER_VERSION = 'commentary-1'

export {
  tokensFromRouteWords,
  selectEvidenceTokens,
  createSupabaseOracle,
  defaultSupabaseClient,
  buildVerificationLedger,
  parseVerificationLedger,
  reportWithLedger,
}
export {
  ORIGINAL_TEXT_DERIVATION_VERSION,
  foldOriginalTextToken,
  originalTextDerivationIsCurrent,
  originalTextDerivationMarker,
  readOriginalTextDerivation,
  rederiveOriginalText,
} from './original-text'
export type {
  OriginalTextDerivation,
  OriginalTextDerivationVerdict,
  OriginalTextReconciliation,
} from './original-text'
export type {
  Oracle,
  VerseToken,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  VerificationGrade,
  VerificationLedger,
  VerificationReport,
}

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

/** The commentary equivalent, used by the pipeline's cached path. */
export function commentaryReportIsCurrent(report: unknown): report is VerificationReport {
  if (!report || typeof report !== 'object') return false
  const candidate = report as Partial<VerificationReport>
  return candidate.verifierVersion === COMMENTARY_VERIFIER_VERSION && candidate.surface === 'commentary'
}

function reportStatus(
  results: ClaimResult[],
  blocked: boolean,
): VerificationReport['status'] {
  if (blocked) return 'blocked'
  // "Verified" means at least one claim was settled, not that the prose is
  // true. A surface with no citation and no original-language text is
  // unverifiable, and saying so is the point (design §4.1).
  const settled = results.some(
    (result) => result.verdict === 'supported' || result.verdict === 'contradicted',
  )
  return settled ? 'verified' : 'unverifiable'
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
    status: reportStatus(results, !!policy.blocked),
    claimsEvaluated: results.length,
    independent,
    echo,
    byClass,
    stripped: policy.stripped,
    annotations: policy.annotations,
    ...(policy.blocked ? { blocked: policy.blocked } : {}),
    warnings: [...extraction.warnings, ...verifier.warningList],
    ledger: buildVerificationLedger({
      results,
      // The ledger describes what the reader sees, so the sanitized payload is
      // the right source for the prose counts.
      payload: policy.payload,
      oracleRows: input.tokens.length,
      blocked: !!policy.blocked,
      stripped: policy.stripped.length,
    }),
  }

  return { report, payload: policy.payload, results }
}

/**
 * The single verse unnamed quotations are checked against. A verse reference is
 * returned unchanged; a range or chapter range collapses to its first verse.
 */
function studyReference(reference: string): string {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (match) return reference
  const parsed = parseVerseReference(reference)
  return parsed ? `${parsed.book} ${parsed.chapter}:${parsed.verse}` : reference
}

export interface CommentaryVerificationInput {
  payload: NormalizedCommentaryPayload
  /** The verse (or the first verse of the passage) under study. */
  reference: string
  language: Language
  tokens: VerseToken[]
  chapterLastVerse?: number | null
  oracle?: Oracle | null
  origin: 'generated' | 'cache' | 'cache-recheck'
  /** The prompt prints up to 8 lexical highlights (`commentary-pipeline-service.ts:86`). */
  promptLexicalLimit?: number
  /** The passage plus the 10 cross-references the prompt printed. */
  suppliedRefs?: string[]
}

/**
 * Phase 2: the commentary surface. Both commentary routes return the same
 * `CommentaryDraft`, so one function serves the pipeline
 * (`app/api/commentary/generate/route.ts`) and the Mastra workflow
 * (`app/api/commentary/[passage]/route.ts`). The extractor is in
 * `extract.ts`; this function only assembles the report so the two routes and
 * the eval harness run identical code.
 */
export async function verifyCommentary(
  input: CommentaryVerificationInput,
): Promise<CommentaryVerificationOutcome> {
  // A pericope reference ("John 1:1-18") cannot be checked against one verse,
  // and `parseReferenceParts` (`verify.ts:73`) rejects a range. Unnamed
  // quotations in a commentary are checked against the passage's first verse,
  // which is what the generation prompt shows as the study text.
  const study = studyReference(input.reference)
  const extraction = extractCommentaryClaims(input.payload, {
    reference: study,
    language: input.language,
    // Forms alone cannot resolve a lemma the model names instead of the
    // inflected form, so the identity set includes lemmas (same as AIV).
    verseForms: input.tokens.flatMap((token) =>
      token.lemma ? [token.form, token.lemma] : [token.form],
    ),
  })

  const verifier = new ClaimVerifier({
    reference: study,
    language: input.language,
    tokens: input.tokens,
    chapterLastVerse: input.chapterLastVerse ?? null,
    oracle: input.oracle ?? null,
    promptLexicalLimit: input.promptLexicalLimit ?? 8,
    suppliedRefs: input.suppliedRefs ?? [],
  })
  const results = await verifier.verify(extraction.claims)
  const policy = applyCommentaryPolicy(input.payload, results)

  const byClass: Partial<Record<ClaimClass, ClassCounts>> = {}
  let independent = 0
  let echo = 0
  for (const result of results) {
    accumulate(byClass, result)
    if (result.oracle === 'supplied') echo += 1
    else if (result.oracle !== 'none') independent += 1
  }

  const report: VerificationReport = {
    verifierVersion: COMMENTARY_VERIFIER_VERSION,
    surface: 'commentary',
    origin: input.origin,
    reference: input.reference,
    language: input.language,
    status: reportStatus(results, !!policy.blocked),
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
