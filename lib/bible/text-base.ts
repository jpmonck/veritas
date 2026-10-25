/**
 * Which textual tradition a Greek row belongs to.
 *
 * `greek_occurrences` was built from STEPBible TAGNT, whose word stream is a
 * union of the critical (Nestle-Aland) editions and the traditional editions
 * (Scrivener 1894 TR, Byzantine), with the Nestle reading preferred whenever
 * two editions print a different word at the same position. A verse that no
 * critical edition prints therefore has no rows at all, and the reader saw
 * English with silently absent Greek (the sixteen KJV-only verses).
 *
 * `text_base` records the verse-level answer:
 *
 *   - `na` means the verse is in the critical text. Its token stream is the
 *     NA-preferred TAGNT amalgam, so an individual position may still be
 *     attested only by TR/Byz. The loader keeps those positions instead of
 *     leaving a hole in the verse (`scripts/load-stepbible-greek.ts`), so `na`
 *     describes the tradition that carries the verse, not every token's
 *     edition list.
 *   - `tr` means no critical edition prints the verse. Every token is supplied
 *     from the Textus Receptus (Scrivener 1894, TAGNT's `TR` edition).
 *
 * Anything that reads Greek must say which base it wants. The default request
 * is `na`, and a verse with only `tr` rows then serves nothing: it is not
 * silently relabelled as critical text. A KJV/traditional read opts in with
 * `na-or-tr`, which still prefers the critical text wherever it exists.
 */

export type TextBase = 'na' | 'tr'

/**
 * What a caller is willing to read.
 *
 * `na` is strict: critical-text rows only, and nothing for a TR-only verse.
 * `na-or-tr` keeps the existing NA-first reading and falls back to TR for a
 * verse the critical text omits. It is never the default.
 */
export type TextBaseRequest = 'na' | 'na-or-tr'

export const TEXT_BASE_LABEL: Readonly<Record<TextBase, string>> = {
  na: 'critical text (NA27/28)',
  tr: 'Textus Receptus (Scrivener 1894)',
}

function isTextBase(value: unknown): value is TextBase {
  return value === 'na' || value === 'tr'
}

/**
 * Normalise the bases a verse actually has. A missing/NULL `text_base` is a
 * pre-migration row: the column is `not null default 'na'`, so the only way to
 * see one is a query that ran before the migration, and treating it as `na`
 * matches what that row was always served as. Unknown values are dropped
 * rather than guessed, so a future base cannot leak into an NA read.
 */
export function availableTextBases(values: readonly unknown[]): TextBase[] {
  const set = new Set<TextBase>()
  for (const value of values) {
    if (value == null) {
      set.add('na')
      continue
    }
    if (isTextBase(value)) set.add(value)
  }
  return ['na', 'tr'].filter((base): base is TextBase => set.has(base as TextBase))
}

/**
 * The single serving decision. `null` means "this request may not read this
 * verse": rows exist, but none in the requested tradition.
 */
export function selectTextBase(
  available: readonly TextBase[],
  request: TextBaseRequest = 'na',
): TextBase | null {
  if (request === 'na') return available.includes('na') ? 'na' : null
  if (available.includes('na')) return 'na'
  return available.includes('tr') ? 'tr' : null
}

/**
 * What a request for this translation may read.
 *
 * The KJV is the one TR-based edition the repo serves, so it opts in to
 * `na-or-tr` (critical text first, Textus Receptus only where the critical
 * text omits the verse). Every other code, including an absent or unknown one,
 * stays strict `na`: a modern edition must never be served TR text.
 */
export function textBaseRequestForTranslation(translation: unknown): TextBaseRequest {
  const code = typeof translation === 'string' ? translation.trim().toUpperCase() : ''
  return code === 'KJV' ? 'na-or-tr' : 'na'
}

/**
 * Read a stored `text_base`. A NULL is a pre-migration row, which the column
 * default made `na`; an unrecognised value is `null` (unknown), never guessed.
 */
export function asTextBase(value: unknown): TextBase | null {
  if (value == null) return 'na'
  return isTextBase(value) ? value : null
}

/** The parts of a PostgREST error this module inspects. */
export interface TextBaseColumnError {
  code?: string
  message?: string
}

/**
 * True when a query failed *because* `greek_occurrences.text_base` does not
 * exist yet — the migration has not been applied. Callers use this to retry
 * without the column and treat the rows as pre-migration `na`, rather than
 * confusing an un-migrated database with a genuine query failure.
 *
 * PostgREST reports an unknown select column as Postgres `42703`
 * ("column greek_occurrences.text_base does not exist"), and a column missing
 * from its schema cache as `PGRST204`. Both messages name `text_base`; a
 * relation-level failure (`42P01`) does not, so it stays a real error.
 */
export function isMissingTextBaseColumn(
  error: TextBaseColumnError | null | undefined,
): boolean {
  if (!error) return false
  const message = (error.message ?? '').toLowerCase()
  if (!message.includes('text_base')) return false
  if (error.code === '42703' || error.code === 'PGRST204') return true
  return /column\b[^\n]*\btext_base\b[^\n]*\bdoes not exist\b/.test(message)
}

/**
 * Thrown when a Greek verse has rows, but only outside the requested
 * tradition. Callers turn this into a 404 with a provenance explanation
 * instead of serving the wrong text or inventing a translation.
 */
export class NoCriticalTextGreekError extends Error {
  readonly reference: string
  readonly available: readonly TextBase[]

  constructor(reference: string, available: readonly TextBase[]) {
    super(`${reference} is not in the critical text; its Greek is Textus Receptus only`)
    this.name = 'NoCriticalTextGreekError'
    this.reference = reference
    this.available = available
  }
}

/** Reader-facing name for a TR-only verse's Greek. */
export const TEXTUS_RECEPTUS_BADGE = 'Textus Receptus'

// Reader-facing copy. Kept here (not in a component) so the serving layer and
// the reader cannot describe the same provenance in two different ways.
export const TEXTUS_RECEPTUS_NOTICE =
  'This verse is not in the critical text (NA27/28). The Greek shown is the Textus Receptus (Scrivener 1894).'

/**
 * Why a verse's Greek is not what the requested edition reads. `null` when the
 * served text is the requested tradition.
 */
export function textBaseNotice(base: TextBase | null): string | null {
  return base === 'tr' ? TEXTUS_RECEPTUS_NOTICE : null
}

/**
 * Copy for a request that was refused: the verse exists only outside the
 * requested tradition, so nothing is served rather than something mislabelled.
 */
export function blockedTextBaseNotice(
  reference: string,
  available: readonly TextBase[],
  requested: TextBaseRequest,
): string | null {
  if (!available.includes('tr') || available.includes('na')) return null
  if (requested !== 'na') return null
  return (
    `${reference} is not in the critical text (NA27/28); its Greek is Textus Receptus only. ` +
    'A critical-text read therefore serves no Greek for this verse.'
  )
}
