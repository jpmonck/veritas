/**
 * The write phase of an AIV re-grade, split out so the dry flag is testable.
 *
 * A re-grade re-verifies a *stored* payload and writes back only
 * `metadata.verification` (plus `updated_at`). It is not a generation and must
 * never be mistaken for one:
 *
 *  - the report it writes carries `origin: 'cache-recheck'`;
 *  - no prose column is written (`original_text`, `transliteration`,
 *    `translation`, `insights`, `word_studies` stay byte-identical);
 *  - no `sourceTextHash` or `promptVersion` is stamped, because no model saw
 *    anything and the English was not rebuilt;
 *  - `needsRegeneration` is not cleared, because a row whose source was
 *    repaired still carries stale English.
 *
 * `runRegradePhase` therefore has two duties: with `dry`, it must not call the
 * persister at all; and with a degradation in the computed outcomes, it must
 * not write anything either — a verifier change that lowers a badge is a stop
 * condition, not something to persist and report later.
 *
 * `allowDegradations` is the operator's explicit decision that the stop finding
 * has been adjudicated row by row (the 2026-11-17 `aiv-14` bump: 22 rows, each
 * re-read against the verse). It never turns the stop condition off by
 * accident: the default is still to stop, the flag is named in the audit
 * record, and the same rows are still listed as `degraded` so the write that
 * proceeds is auditable. It exists because the alternative — deleting the rail
 * or hand-writing 22 reports with ad-hoc SQL — is less honest and less tested.
 */

/** The four ledger grades, plus `none` for a row with no stored report. */
export type RowGrade = 'verified' | 'partially_verified' | 'unverified' | 'contradicted' | 'none'

const RANK: Record<RowGrade, number> = {
  verified: 3,
  partially_verified: 2,
  unverified: 1,
  contradicted: 0,
  none: -1,
}

/** The grade a stored report carries; `ledger.grade` when present, else status. */
export function gradeOf(report: unknown): RowGrade {
  if (!report || typeof report !== 'object') return 'none'
  const record = report as { status?: unknown; ledger?: { grade?: unknown } }
  const grade = record.ledger?.grade
  if (grade === 'verified' || grade === 'partially_verified' || grade === 'unverified' || grade === 'contradicted') {
    return grade
  }
  const status = record.status
  if (status === 'verified') return 'verified'
  if (status === 'partial') return 'partially_verified'
  if (status === 'unverifiable') return 'unverified'
  if (status === 'contradicted') return 'contradicted'
  return 'none'
}

export function compareGrades(before: RowGrade, after: RowGrade): 'improved' | 'degraded' | 'unchanged' {
  if (RANK[after] > RANK[before]) return 'improved'
  if (RANK[after] < RANK[before]) return 'degraded'
  return 'unchanged'
}

/**
 * A degradation is a row that held a pass (fully or partially) and would lose
 * it. The mission's stop condition; strictly narrower than `compareGrades`.
 */
export function isDegradation(before: RowGrade, after: RowGrade): boolean {
  if (before !== 'verified' && before !== 'partially_verified') return false
  return compareGrades(before, after) === 'degraded'
}

/**
 * A row with no contradiction that would acquire one. Not a badge loss, but a
 * change the operator should see: a re-check may only add a contradiction it
 * can justify from the payload.
 */
export function isNewContradiction(before: RowGrade, after: RowGrade): boolean {
  return before !== 'contradicted' && after === 'contradicted'
}

/** JSON with object keys sorted, so a read-back compare is order-insensitive. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null'
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`).join(',')}}`
}

export interface RegradeOutcome {
  id: string
  reference: string
  /** The report currently stored on the row. */
  stored: unknown
  /** The report this pass computed. */
  fresh: Record<string, unknown>
  before: RowGrade
  after: RowGrade
}

export interface RegradePersister {
  /** Write `metadata.verification` in the database, merging every other key. */
  persist(id: string, report: Record<string, unknown>): Promise<void>
}

export interface RegradeWritePlan {
  action: 'dry' | 'stopped' | 'written'
  /** Outcomes whose fresh report differs from the stored one. */
  changed: ReadonlyArray<RegradeOutcome>
  /** Ids actually handed to the persister (empty unless `action: 'written'`). */
  written: ReadonlyArray<string>
  degraded: ReadonlyArray<RegradeOutcome>
  newContradictions: ReadonlyArray<RegradeOutcome>
}

/** True when the fresh report differs from the stored one in any key. */
export function reportChanged(outcome: RegradeOutcome): boolean {
  return stableStringify(outcome.stored ?? null) !== stableStringify(outcome.fresh ?? null)
}

/**
 * Decide and (unless dry or stopped) perform the writes.
 *
 * `persist` must merge in the database (`metadata || {verification}`); this
 * module never builds a metadata object, so it cannot drop a key it did not
 * read.
 */
export async function runRegradePhase(input: {
  dry: boolean
  outcomes: ReadonlyArray<RegradeOutcome>
  persist: RegradePersister
  concurrency?: number
  /**
   * Write even when a row loses a badge. Only an operator who has adjudicated
   * every degraded row may set this; the plan still reports them.
   */
  allowDegradations?: boolean
}): Promise<RegradeWritePlan> {
  const changed = input.outcomes.filter(reportChanged)
  const degraded = input.outcomes.filter((outcome) => isDegradation(outcome.before, outcome.after))
  const newContradictions = input.outcomes.filter((outcome) =>
    isNewContradiction(outcome.before, outcome.after),
  )

  if (input.dry) {
    return { action: 'dry', changed, written: [], degraded, newContradictions }
  }
  if (degraded.length > 0 && !input.allowDegradations) {
    return { action: 'stopped', changed, written: [], degraded, newContradictions }
  }

  const written: string[] = []
  const concurrency = Math.max(1, input.concurrency ?? 4)
  let cursor = 0
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= changed.length) return
      const outcome = changed[index]
      await input.persist.persist(outcome.id, outcome.fresh)
      written.push(outcome.id)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, changed.length) }, () => worker()))
  return { action: 'written', changed, written, degraded, newContradictions }
}
