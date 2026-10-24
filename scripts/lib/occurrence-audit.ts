/**
 * Coverage audit for the stored original-language occurrence rows.
 *
 * The runtime guard (`lib/bible/occurrence-coverage.ts`) catches a short read
 * when a request happens. This module is the same question asked about the
 * whole table: for every verse, is the positioned `word_index` run a contiguous
 * 1..N sequence, and does N equal the number of words the source text has?
 *
 * Why the count matters and contiguity alone does not: a run that starts at 1
 * and ends early is contiguous. Daniel 2:12 stored twelve positions 1..12 with
 * no hole while the verse has fifteen words, and Ezra 4:9 stored seven of
 * seventeen. Nothing in the row sequence can distinguish that from a short
 * verse, which is why the source text is the second witness.
 *
 * This file is deliberately pure: no filesystem, no database, no corpus
 * loaders. `scripts/audit-occurrence-counts.ts` builds the inputs from the
 * local corpora (offline) or from the tables themselves (when a connection
 * string is exported), and both halves are judged by the same code here.
 *
 * Exemptions, and why they are not defects:
 *
 * - A run may start after word 1 only when the source proves the head is not
 *   part of this language: Daniel 2:4 opens in Hebrew and switches to Aramaic
 *   at word 5, and Genesis 31:47 is a Hebrew verse with an Aramaic place name.
 *   The run must also reach the source's last word; a window that stops early
 *   is a lost tail, not a window. Pass `aramaicPositions` and the proof is
 *   derived from the source's own morphology codes, so a dropped *Aramaic*
 *   head still fails.
 * - A run may start after word 1 when the corpus itself starts there
 *   (`startsAt`). No Greek or Hebrew verse in the current corpora does; the
 *   option exists so a genuine edition window can be exempted by evidence
 *   rather than by a hard-coded verse list.
 * - A verse with no source entry is counted as unjudged, never as a failure.
 *   The count is unknown, and inventing one is how a gate starts crying wolf.
 *
 * Aramaic is judged on the union of `aramaic_occurrences` and
 * `hebrew_occurrences` because the Aramaic table is a partial derivative of the
 * Hebrew one: its rows are the Hebrew rows at the same `word_index`, and it
 * omits words the Aramaic filter cannot place. Callers must merge with
 * `mergeOccurrenceRows` before shaping the run. The Aramaic table on its own is
 * reported separately as an exempt structural count.
 */

export type OccurrenceLanguage = 'greek' | 'hebrew' | 'aramaic'

/** Where the audited rows came from; reported, never used in a decision. */
export type OccurrenceAuditScope = 'derived' | 'database'

/**
 * The source verse a stored run is measured against.
 *
 * `words` is the importer's own tokenisation, not a linguistic word count:
 * Hebrew and Aramaic count one token per `<w>` element (the unit the importer
 * writes one row for), and Greek counts one token per distinct TAGNT
 * `#position` at the primary coordinate (the unit the loader writes).
 */
export interface SourceVerse {
  words: number
  /** Lowest position the source itself holds. Defaults to 1. */
  startsAt?: number
  /**
   * Aramaic only: positions whose source word carries Aramaic morphology
   * (`morph` beginning with `A`). Used to prove a late start is a language
   * switch rather than a lost head.
   */
  aramaicPositions?: ReadonlyArray<number>
}

/**
 * The measurable shape of one verse's rows.
 *
 * Everything the checks need is here, so a database aggregate
 * (`count(*)`, `count(word_index)`, `count(distinct word_index)`, min, max)
 * and a freshly derived row list produce the same input without either side
 * fabricating positions.
 */
export interface VerseShape {
  /** All rows the verse has, positioned or not. */
  total: number
  /** Rows whose `word_index` is a usable position. */
  positioned: number
  /** Distinct usable positions. */
  distinct: number
  first: number | null
  last: number | null
  /** Aramaic union only: rows restored from the companion table. */
  backfilled?: number
}

export interface AuditVerse {
  book: string
  chapter: number
  verse: number
  shape: VerseShape
  /** Null when the corpus cannot place the verse; the count is then unknown. */
  source: SourceVerse | null
}

export type OccurrenceFindingKind =
  | 'empty'
  | 'unpositioned'
  | 'duplicate'
  | 'gap'
  | 'not-first'
  | 'short'
  | 'long'

export interface OccurrenceFinding {
  kind: OccurrenceFindingKind
  book: string
  chapter: number
  verse: number
  /** Positioned rows. */
  stored: number
  /** Source token count, or null when it could not be established. */
  expected: number | null
  first: number | null
  last: number | null
  distinct: number
  note: string
}

/** A run that legitimately starts after word 1. */
export interface MidVerseWindow {
  book: string
  chapter: number
  verse: number
  first: number
  expected: number
  reason: 'source-window' | 'language-switch'
}

export interface OccurrenceAuditReport {
  language: OccurrenceLanguage
  scope: OccurrenceAuditScope
  verses: number
  rows: number
  positionedRows: number
  backfilledRows: number
  /** Verses whose run is contiguous, correctly placed and the right length. */
  complete: number
  /** Verses with no source entry: the count could not be judged. */
  unjudged: number
  findings: OccurrenceFinding[]
  windows: MidVerseWindow[]
}

function usablePosition(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1
}

/**
 * The shape of a row list, counted the way the runtime guard counts it.
 *
 * A row with a null, zero, negative or fractional `word_index` is not
 * positioned. Treating its array index as a position would fabricate the very
 * sequence under test, which is why `positioned` is counted separately and any
 * shortfall is a failure rather than a silent skip.
 */
export function shapeOccurrenceRows(
  rows: ReadonlyArray<{ word_index?: number | null }>,
): VerseShape {
  const positions: number[] = []
  for (const row of rows) {
    if (usablePosition(row.word_index)) positions.push(row.word_index)
  }
  const distinct = new Set(positions)
  return {
    total: rows.length,
    positioned: positions.length,
    distinct: distinct.size,
    first: distinct.size > 0 ? Math.min(...positions) : null,
    last: distinct.size > 0 ? Math.max(...positions) : null,
  }
}

/**
 * A shape from SQL aggregates. Kept here rather than in the CLI so the
 * aggregate path cannot drift from the row path: both end up in this type.
 */
export function shapeFromAggregate(aggregate: VerseShape): VerseShape {
  return {
    total: aggregate.total,
    positioned: aggregate.positioned,
    distinct: aggregate.distinct,
    first: aggregate.first,
    last: aggregate.last,
    ...(aggregate.backfilled === undefined ? {} : { backfilled: aggregate.backfilled }),
  }
}

/**
 * Why a run that starts after word 1 is legitimate, or null when it is a loss.
 *
 * `last === words` is load-bearing: a window is a window only if it reaches the
 * last word. A run 6..12 of twelve words is missing word 5, and calling that a
 * language switch would hide exactly the dropped-head bug this gate exists for.
 */
function windowReason(
  first: number,
  last: number,
  source: SourceVerse,
): MidVerseWindow['reason'] | null {
  if (last !== source.words) return null
  if ((source.startsAt ?? 1) === first) return 'source-window'
  const aramaic = source.aramaicPositions
  if (aramaic && aramaic.length > 0 && aramaic[0] === first) return 'language-switch'
  return null
}

function finding(
  verse: AuditVerse,
  kind: OccurrenceFindingKind,
  stored: number,
  expected: number | null,
  note: string,
): OccurrenceFinding {
  return {
    kind,
    book: verse.book,
    chapter: verse.chapter,
    verse: verse.verse,
    stored,
    expected,
    first: verse.shape.first,
    last: verse.shape.last,
    distinct: verse.shape.distinct,
    note,
  }
}

interface Verdict {
  finding: OccurrenceFinding | null
  window: MidVerseWindow | null
}

/**
 * Judge one verse.
 *
 * One finding per verse, most structural first: a run with a hole is reported
 * as a hole rather than also as short, so the message names the one thing to
 * fix. The order is empty, unpositioned, duplicate, gap, not-first, short,
 * long.
 */
function classify(verse: AuditVerse): Verdict {
  const shape = verse.shape
  const source = verse.source
  const expected = source ? source.words : null
  const result = (problem: OccurrenceFinding | null): Verdict => ({ finding: problem, window: null })

  if (shape.total === 0) {
    // A source verse with words and no rows at all is a whole-verse loss. A
    // verse with no source entry never reaches this function.
    return result(finding(verse, 'empty', 0, expected, 'no rows stored for a verse the source has'))
  }

  if (shape.positioned !== shape.total) {
    return result(
      finding(
        verse,
        'unpositioned',
        shape.positioned,
        expected,
        `${shape.total - shape.positioned} of ${shape.total} rows have no usable word_index`,
      ),
    )
  }

  if (shape.distinct !== shape.positioned) {
    return result(
      finding(
        verse,
        'duplicate',
        shape.positioned,
        expected,
        `${shape.positioned} rows carry only ${shape.distinct} distinct positions`,
      ),
    )
  }

  const first = shape.first
  const last = shape.last
  if (first === null || last === null) {
    return result(finding(verse, 'empty', 0, expected, 'no positioned rows'))
  }

  if (shape.distinct !== last - first + 1) {
    return result(
      finding(
        verse,
        'gap',
        shape.positioned,
        expected,
        `covers ${first}..${last} with ${shape.distinct} positions, so ${last - first + 1 - shape.distinct} are missing`,
      ),
    )
  }

  if (first !== 1) {
    const reason = source ? windowReason(first, last, source) : null
    if (!reason || !source) {
      return result(
        finding(
          verse,
          'not-first',
          shape.positioned,
          expected,
          `starts at ${first}, not 1, and does not reach the source's last word, so the head is missing`,
        ),
      )
    }
    // A window that reaches the last word and is contiguous is exactly the
    // suffix the source has, so the whole-verse count does not apply to it.
    const suffix = source.words - (first - 1)
    return {
      window: {
        book: verse.book,
        chapter: verse.chapter,
        verse: verse.verse,
        first,
        expected: source.words,
        reason,
      },
      finding:
        shape.positioned === suffix
          ? null
          : finding(verse, 'short', shape.positioned, suffix, 'window is shorter than its own source suffix'),
    }
  }

  if (expected === null) return result(null)

  if (shape.positioned < expected) {
    return result(
      finding(
        verse,
        'short',
        shape.positioned,
        expected,
        `contiguous 1..${last} but the source has ${expected} words (${expected - shape.positioned} short; the tail is missing)`,
      ),
    )
  }

  if (shape.positioned > expected) {
    return result(
      finding(
        verse,
        'long',
        shape.positioned,
        expected,
        `${shape.positioned - expected} more positioned rows than the source has words`,
      ),
    )
  }

  return result(null)
}

/**
 * Judge every verse of one language.
 *
 * `verses` is the whole population the caller could see: every source verse
 * offline, or every verse present in the table when reading the database. A
 * source verse with zero rows is a failure in the derived scope, where the
 * population is the source itself; in the database scope an absent verse is
 * simply not in the input, so the reported `verses` count is the input itself
 * and an empty input is the caller's problem to report.
 */
export function auditOccurrenceCounts(
  verses: ReadonlyArray<AuditVerse>,
  options: { language: OccurrenceLanguage; scope: OccurrenceAuditScope },
): OccurrenceAuditReport {
  const report: OccurrenceAuditReport = {
    language: options.language,
    scope: options.scope,
    verses: 0,
    rows: 0,
    positionedRows: 0,
    backfilledRows: 0,
    complete: 0,
    unjudged: 0,
    findings: [],
    windows: [],
  }

  for (const verse of verses) {
    report.verses += 1
    report.rows += verse.shape.total
    report.positionedRows += verse.shape.positioned
    report.backfilledRows += verse.shape.backfilled ?? 0

    if (!verse.source || verse.source.words <= 0) {
      report.unjudged += 1
      continue
    }

    const verdict = classify(verse)
    if (verdict.window) report.windows.push(verdict.window)
    if (verdict.finding) report.findings.push(verdict.finding)
    else report.complete += 1
  }

  return report
}
