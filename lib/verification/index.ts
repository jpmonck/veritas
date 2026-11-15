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
import { buildLedgerFromResults, buildVerificationLedger, parseVerificationLedger, reportWithLedger } from './ledger'
import { createSupabaseOracle, defaultSupabaseClient, selectEvidenceTokens, tokensFromRouteWords } from './oracle'
import { applyCommentaryPolicy, applyPolicy } from './policy'
import { ClaimVerifier, claimForRemovedRecord } from './verify'
import { AivPayloadContractError, readAivClaimsContract } from './contract'
import { parseVerseReference } from '@/lib/utils/verse-parser'

import type {
  AivVerificationOutcome,
  AnnotationRecord,
  ClassCounts,
  ClaimClass,
  ClaimResult,
  CommentaryVerificationOutcome,
  Language,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  Oracle,
  StrippedRecord,
  VerificationGrade,
  VerificationLedger,
  VerificationReport,
  VerseToken,
} from './types'
import { claimClass } from './types'

/**
 * `aiv-2`: the report may no longer outrank its ledger, and a payload with no
 * source-scope claim is `unverifiable`. Stored `aiv-1` reports no longer mean
 * what they said (all 64 read `verified`, including 8 their own ledger graded
 * `contradicted`), so they are stale by construction. Staleness is resolved by
 * `verifyAivPayload`'s re-check against the stored payload and stored oracle
 * data — never by calling the model.
 *
 * `aiv-3`: the audit of 8 contradicted / 16 partial payloads found that 6 of 9
 * contradicted claims were verifier defects, all surface-form literalism — a
 * discontinuous citation read as a lexical identity, a word named inside a
 * contrast read as an assertion of presence, a conventional headword read as a
 * false lemma, a span-less quotation the policy could not remove. Stored
 * `aiv-2` reports are stale for the same reason as above and resolve the same
 * cheap way: a re-check of the stored payload against stored oracle data.
 *
 * `aiv-4`: the verifier could not tell a word the *prompt* printed from a word
 * the model invented. John 1:34's stored `original_text` carries the SBLGNT
 * variant `⸀ἐκλεκτὸς` while the occurrence rows carry `υἱὸς`, so the two word
 * studies the model wrote about ἐκλεκτός were stripped as false for repeating
 * their own input. The claim-scoped rule in `verify.ts`
 * (`echoesSuppliedText`) consults the supplied source text and downgrades that
 * case to `unresolved`; nothing else changes verdict. Every stored report is
 * stale again, and every one of them resolves through `origin:
 * 'cache-recheck'` — a re-check of the stored payload against stored oracle
 * data, with zero model calls. That is the cost guard: 29,372 English rows must
 * not each buy a generation to answer a rule change.
 */
export const VERIFIER_VERSION = 'aiv-4'
/**
 * Commentary reports are versioned separately: the extractor is different.
 * Bumped for the same reason as AIV: the report now needs a ledger, and a
 * stored `commentary-1` status predates that rule.
 */
export const COMMENTARY_VERIFIER_VERSION = 'commentary-2'

/**
 * The claim classes that assert a fact about the source text, i.e. the ones a
 * `verified` badge may stand on (multilingual design §5).
 *
 * `display` is not source-scope: it says the payload is prose in the target
 * script, not that the prose is right — and it is emitted for *any* non-empty
 * translation, so no payload can earn a badge by being non-empty. `sense` has no
 * oracle at all and is never verifiable.
 */
export const SOURCE_SCOPE: ReadonlySet<ClaimClass> = new Set<ClaimClass>([
  'citation-existence',
  'quote-occurrence',
  'lexical-form',
  'lexical-strongs',
  'lexical-lemma',
  'lexical-transliteration',
  'morphology',
])

export {
  tokensFromRouteWords,
  selectEvidenceTokens,
  createSupabaseOracle,
  defaultSupabaseClient,
  buildVerificationLedger,
  parseVerificationLedger,
  reportWithLedger,
}
export { AivPayloadContractError, readAivClaimsContract, AIV_CLAIM_SCHEMA, AIV_PROSE_SCHEMA } from './contract'
export {
  ORIGINAL_TEXT_DERIVATION_VERSION,
  foldOriginalTextToken,
  originalTextDerivationIsCurrent,
  originalTextDerivationMarker,
  readOriginalTextDerivation,
  rederiveOriginalText,
} from './original-text'
export { APPARATUS_MARKERS, hasApparatusMarker, stripApparatusMarkers } from './apparatus'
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
  /**
   * The source text the prompt was shown for the verse under study — the same
   * string `cached_translations.original_text` holds. Used only to withhold a
   * contradiction when the model repeated a word the prompt printed that the
   * occurrence index does not carry (`verify.ts:echoesSuppliedText`). Omitted
   * or empty means the pre-`aiv-4` behaviour exactly.
   */
  suppliedText?: string | null
  /**
   * Records from the stored report for this same payload, when the report is
   * stale and the payload has already been sanitized.
   *
   * Re-checking a sanitized payload can otherwise find nothing wrong with it
   * and upgrade the row to `verified`, losing both the contradiction and the
   * record of what was removed. The stores were written together with the
   * payload in one UPDATE, so they describe exactly this text; carrying them
   * forward keeps the audit trail and keeps the grade `contradicted`.
   */
  prior?: {
    stripped?: unknown
    annotations?: unknown
  }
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
  ledger: VerificationLedger,
): VerificationReport['status'] {
  if (blocked) return 'blocked'
  // A badge needs a fact about the source. `display` is settled for any
  // non-empty prose payload, so accepting it here made `unverifiable`
  // unreachable and every report read `verified` (multilingual §1.4).
  const sourceSettled = results.some(
    (result) =>
      SOURCE_SCOPE.has(claimClass(result.claim)) &&
      (result.verdict === 'supported' || result.verdict === 'contradicted'),
  )
  // Zero source-scope claims is not a pass, however clean the prose looks.
  if (!sourceSettled || ledger.checked === 0) return 'unverifiable'
  // One source of truth: the report may not outrank its own ledger. A
  // `partially_verified` or `contradicted` payload is never spelled `verified`.
  switch (ledger.grade) {
    case 'verified':
      return 'verified'
    case 'partially_verified':
      return 'partial'
    case 'contradicted':
      return 'contradicted'
    default:
      return 'unverifiable'
  }
}

function countSourceClaims(results: ClaimResult[]): number {
  return results.filter((result) => SOURCE_SCOPE.has(claimClass(result.claim))).length
}

/** Stored metadata is untyped at this boundary; only an array is trusted. */
function arrayOf<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

export async function verifyAivTranslation(input: AivVerificationInput): Promise<AivVerificationOutcome> {
  // The contract is read before anything else: a payload that ignored it is a
  // failure, not a payload the verifier should grade (multilingual §5.2).
  const contract = readAivClaimsContract(input.payload)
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
    ...(input.suppliedText ? { suppliedText: input.suppliedText } : {}),
  })
  const results = await verifier.verify(extraction.claims)
  const policy = applyPolicy(input.payload, results)

  // A stale re-check of an already-sanitized payload must not forget what was
  // removed from it, or the row would lose both its contradiction and its
  // history. `prior` is only supplied by the AIV cached path, for the report
  // written alongside this payload.
  //
  // A record is provenance, not a verdict: it says "this text was removed",
  // and the payload no longer contains the claim that justified the removal.
  // Carrying it forward unbounded would let a defect in an older ruleset hold a
  // badge forever — `aiv-2` removed `οὐ...ἀλλά` as a lexical identity and
  // `ὁράω` as a false lemma, both of which `aiv-3` settles differently. So each
  // record is re-adjudicated by rebuilding the claim it describes and asking
  // the current rules the same question. A record the current rules would still
  // contradict is carried as a removal; one they would not is retired into an
  // annotation, because the removal already happened and the text must not be
  // silently restored.
  const carriedStripped = arrayOf<StrippedRecord>(input.prior?.stripped)
  const carriedAnnotations = arrayOf<AnnotationRecord>(input.prior?.annotations)
  const retained: StrippedRecord[] = []
  const retired: AnnotationRecord[] = []
  for (const record of carriedStripped) {
    const claim = claimForRemovedRecord(record, {
      reference: input.reference,
      language: input.language,
    })
    if (!claim) {
      retained.push(record)
      continue
    }
    const [recheck] = await verifier.verify([claim])
    if (!recheck || recheck.verdict === 'contradicted') {
      retained.push(record)
      continue
    }
    retired.push({
      claimId: record.claimId,
      field: record.field,
      class: record.class,
      note:
        `an earlier verifier removed ${JSON.stringify(record.removed)} here; re-checking it under ` +
        `${VERIFIER_VERSION} returns ${recheck.verdict} (${recheck.evidence}), so it no longer holds a ` +
        'contradiction — the removal already happened and the text is not restored',
    })
  }
  const stripped = [...retained, ...policy.stripped]
  const annotations = [...carriedAnnotations, ...policy.annotations, ...retired]

  const byClass: Partial<Record<ClaimClass, ClassCounts>> = {}
  let independent = 0
  let echo = 0
  for (const result of results) {
    accumulate(byClass, result)
    if (result.oracle === 'supplied') echo += 1
    else if (result.oracle !== 'none') independent += 1
  }

  // The ledger describes what the reader sees, so the sanitized payload is the
  // right source for the prose counts. It is built BEFORE the status: the
  // status may not outrank a ledger that does not exist yet (multilingual §5.1).
  const ledger = buildVerificationLedger({
    results,
    payload: policy.payload,
    oracleRows: input.tokens.length,
    blocked: !!policy.blocked,
    stripped: stripped.length,
    retired: retired.length,
  })

  const warnings = [...extraction.warnings, ...verifier.warningList]
  if (contract.kind === 'claims' && contract.claims.length > 0) {
    // The structured-claim extractor is the next job (multilingual §3). Until
    // it lands, a non-empty array is recorded rather than silently trusted: the
    // payload still grades on the prose it actually wrote.
    warnings.push(
      `payload carries ${contract.claims.length} structured claim(s) this verifier does not read yet; claims were extracted from prose instead`,
    )
  }

  const report: VerificationReport = {
    verifierVersion: VERIFIER_VERSION,
    surface: 'aiv',
    origin: input.origin,
    reference: input.reference,
    language: input.language,
    status: reportStatus(results, !!policy.blocked, ledger),
    claimsEvaluated: results.length,
    sourceClaimsEvaluated: countSourceClaims(results),
    independent,
    echo,
    byClass,
    stripped,
    annotations,
    ...(policy.blocked ? { blocked: policy.blocked } : {}),
    warnings,
    ledger,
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

  // Commentary builds a ledger for the same reason AIV does: `status` reads it,
  // so a commentary result cannot be attributed to a badge without one. Its
  // prose is counted here rather than in `unverifiableCounts` because the two
  // payloads have different shapes; nothing on this surface is displayed with
  // the ledger yet, so the counts are informational and the grade is not.
  const ledger = buildLedgerFromResults({
    results,
    unverifiable: commentaryUnverifiable(input.payload),
    oracleRows: input.tokens.length,
    blocked: !!policy.blocked,
    stripped: policy.stripped.length,
  })

  const report: VerificationReport = {
    verifierVersion: COMMENTARY_VERIFIER_VERSION,
    surface: 'commentary',
    origin: input.origin,
    reference: input.reference,
    language: input.language,
    status: reportStatus(results, !!policy.blocked, ledger),
    claimsEvaluated: results.length,
    sourceClaimsEvaluated: countSourceClaims(results),
    independent,
    echo,
    byClass,
    stripped: policy.stripped,
    annotations: policy.annotations,
    ...(policy.blocked ? { blocked: policy.blocked } : {}),
    warnings: [...extraction.warnings, ...verifier.warningList],
    ledger,
  }

  return { report, payload: policy.payload, results }
}

/**
 * The commentary payload's prose, counted the way the AIV ledger counts
 * `translation`/`insights`: as material no oracle checked. `rendering` is the
 * pastoral commentary; every note, application sentence and risk is an insight.
 */
function commentaryUnverifiable(
  payload: NormalizedCommentaryPayload,
): VerificationLedger['unverifiable'] {
  const nonEmpty = (value: unknown): boolean =>
    typeof value === 'string' && value.trim().length > 0
  const rendering = nonEmpty(payload.pastoralCommentary) ? 1 : 0
  let insights = 0
  const notes = payload.scholarlyNotes
  if (notes && typeof notes === 'object') {
    for (const section of ['lexical', 'discourse', 'theological', 'historical'] as const) {
      const items = Array.isArray(notes[section]) ? notes[section] : []
      insights += items.filter(nonEmpty).length
    }
  }
  for (const citation of Array.isArray(payload.citations) ? payload.citations : []) {
    if (citation && typeof citation === 'object' && nonEmpty(citation.note)) insights += 1
  }
  for (const application of Array.isArray(payload.applications) ? payload.applications : []) {
    if (!application || typeof application !== 'object') continue
    if (nonEmpty(application.focus)) insights += 1
    if (nonEmpty(application.guidance)) insights += 1
  }
  insights += (Array.isArray(payload.risks) ? payload.risks : []).filter(nonEmpty).length
  return { rendering, insights, senses: 0, total: rendering + insights }
}
