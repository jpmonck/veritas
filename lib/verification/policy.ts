/**
 * Severity policy (docs/runtime-ai-verification.md §3.4).
 *
 * | claim                          | verdict        | action            |
 * |--------------------------------|----------------|-------------------|
 * | citation out of range          | contradicted   | annotate          |
 * | book name not in canon         | contradicted   | annotate          |
 * | quote not in the cited verse   | contradicted   | annotate the quote|
 * | form/Strong's/lemma absent     | contradicted   | annotate          |
 * | Strong's/lemma wrong, one value| contradicted   | annotate + value  |
 * | transliteration differs        | contradicted   | annotate          |
 * | morphology differs             | contradicted   | annotate          |
 * | gloss/sense                    | unverifiable   | keep              |
 * | translation is not prose       | contradicted   | block the response|
 *
 * Why nothing is edited
 * ---------------------
 * Until `aiv-5` a contradicted claim was deleted from the payload. The policy
 * was sound when the contradiction was real, but it made every verifier bug a
 * destructive one: `07d70b1` removed 1,474 spans from 1,188 stored rows, and a
 * single mis-bound cross-reference turned "ἐνεργής (from ἐν + ἔργον, 'in-work')"
 * into "(from +, 'in-work')". The text the model wrote is the record; a
 * verifier may say it is contradicted, but it may not rewrite it.
 *
 * `aiv-6` therefore annotates. Every contradicted claim becomes an
 * `AnnotationRecord` naming the field, the claim and the oracle's evidence, and
 * the payload is returned byte-identical. The old destructive helpers
 * (`stripEmptiedBrackets`, span edits, replacements, the appended
 * `[verifier: …]` note) existed only to tidy what a strip left behind and are
 * gone; the one write path left is `block`, which refuses the response instead
 * of editing it.
 */
import { claimClass } from './types'
import type {
  AnnotationRecord,
  ClaimResult,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  StrippedRecord,
} from './types'

export interface PolicyOutcome {
  payload: NormalizedAivPayload
  /**
   * Always empty: `aiv-6` never removes text. Kept in the shape because the
   * report and the ledger read it, and because a future policy that reintroduced
   * a removal would have to say so here.
   */
  stripped: StrippedRecord[]
  annotations: AnnotationRecord[]
  blocked?: { claimId: string; reason: string; evidence: string }
}

/**
 * Turn one contradicted claim into its annotation. The evidence sentence is
 * kept verbatim: it is the only description of *why* the claim is contradicted,
 * and the reader is shown it.
 */
function contradictionRecord(result: ClaimResult): AnnotationRecord {
  const replacement = result.replacement
    ? `; the source index reads ${result.replacement}, and the prose is left unchanged`
    : ''
  return {
    claimId: result.claim.id,
    field: result.claim.field,
    class: claimClass(result.claim),
    note: `${result.evidence}${replacement}`,
    check: result.check,
  }
}

export function applyPolicy(source: NormalizedAivPayload, results: ClaimResult[]): PolicyOutcome {
  const annotations: AnnotationRecord[] = []
  let blocked: PolicyOutcome['blocked']

  for (const result of results) {
    const { claim, action, verdict } = result
    if (action === 'block') {
      // Blocking is a response-level veto, not an edit: the payload never
      // reaches the reader, so there is nothing to annotate in it.
      blocked ??= { claimId: claim.id, reason: verdict, evidence: result.evidence }
      continue
    }
    if (verdict !== 'contradicted') continue
    annotations.push(contradictionRecord(result))
  }

  return {
    payload: source,
    stripped: [],
    annotations,
    ...(blocked ? { blocked } : {}),
  }
}

/* -------------------------------------------------------------------------- */
/* Commentary surface (phase 2)                                               */
/* -------------------------------------------------------------------------- */

/**
 * Severity for the commentary surface. Same rule as phase 1: a contradicted
 * discrete fact is annotated in place and the prose is returned untouched. The
 * old commentary policy removed character spans from pastoral prose and
 * citations from the list; that was the same destructive mechanism under
 * another name, so it is gone too.
 *
 * | claim                                   | verdict      | action   |
 * |-----------------------------------------|--------------|----------|
 * | citation out of range / book absent     | contradicted | annotate |
 * | quote not in the cited/under-study verse| contradicted | annotate |
 * | form/Strong's absent or wrong           | contradicted | annotate |
 * | transliteration / morphology            | contradicted | annotate |
 * | sense / theological judgement           | unverifiable | keep     |
 */
export interface CommentaryPolicyOutcome {
  payload: NormalizedCommentaryPayload
  stripped: StrippedRecord[]
  annotations: AnnotationRecord[]
  blocked?: { claimId: string; reason: string; evidence: string }
}

export function applyCommentaryPolicy(
  source: NormalizedCommentaryPayload,
  results: ClaimResult[],
): CommentaryPolicyOutcome {
  const annotations: AnnotationRecord[] = []
  let blocked: CommentaryPolicyOutcome['blocked']

  for (const result of results) {
    const { claim, action, verdict } = result
    if (action === 'block') {
      blocked ??= { claimId: claim.id, reason: verdict, evidence: result.evidence }
      continue
    }
    if (verdict !== 'contradicted') continue
    annotations.push(contradictionRecord(result))
  }

  return {
    payload: source,
    stripped: [],
    annotations,
    ...(blocked ? { blocked } : {}),
  }
}
