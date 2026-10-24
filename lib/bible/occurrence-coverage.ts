/**
 * Coverage check for a verse's stored occurrence rows.
 *
 * A translation route that reads `greek_occurrences`, `hebrew_occurrences` or
 * `aramaic_occurrences` gets whatever rows the import left behind. The rows
 * are numbered within the verse, so the sequence itself can prove a loss:
 *
 * - a run must start at 1;
 * - positions must be unique;
 * - they must be contiguous, with no hole (1, 2, 4 is missing 3).
 *
 * A run that is contiguous but ends early is not provable from positions
 * alone: 1, 2 may be a two-word verse or the first two words of ten. For Greek
 * the rows carry `context_window`, which is the whole verse text rather than a
 * sliding window. Its shortest variant gives a lower bound on the number of
 * tokens in the verse, so a run shorter than that lower bound is a truncation.
 * The check uses the shortest window on purpose: longer variant readings add a
 * word, and taking the longest would flag genuine verses such as Mark 16:8 and
 * John 8:11. Hebrew and Aramaic carry prefix windows or a differently
 * tokenised `verse_text`, so they get the position checks only.
 *
 * This module deliberately does not guess a minimum word count. John 11:35 has
 * three Greek tokens, and a length threshold would reject it while still
 * accepting the first two words of a ten-word verse. If coverage cannot be
 * established, callers must not present the result as the whole verse.
 *
 * Aramaic is the one corpus where one table is not the whole verse.
 * `aramaic_occurrences` is a partial derivative of `hebrew_occurrences`: it
 * omits 525 of the 4,830 words in the Aramaic verses, and its rows are exactly
 * the Hebrew rows at the same `word_index` (verified: zero form mismatches
 * across all 268 verses). Assessing its positions alone therefore reports a
 * hole or a run that does not start at 1 even when the verse is fully present
 * in `hebrew_occurrences`. Callers must assess the Aramaic verse on the union
 * of the two tables and keep the origin of each word; `mergeOccurrenceRows`
 * does that. The union is only legitimate because both tables tokenise these
 * verses identically, so an index is the same word in both.
 */

export type OccurrenceCoverageReason =
  | 'complete'
  | 'empty'
  | 'unpositioned'
  | 'not-first'
  | 'gap'
  | 'duplicate'
  | 'truncated'

export interface OccurrenceCoverage {
  complete: boolean
  /** Rows that carry a usable position. */
  stored: number
  /** Highest stored position, or null when no row is positioned. */
  lastPosition: number | null
  /**
   * Smallest whole-verse token count the rows carry, when the source provides
   * one (Greek only). Null when the source has no full-verse text.
   */
  sourceTokenFloor: number | null
  reason: OccurrenceCoverageReason
  /**
   * Rows counted in `stored` that came from the companion table rather than
   * this verse's own table (Aramaic only). Zero for every other language.
   */
  backfilled: number
}

export interface OccurrenceCoverageInput {
  language: 'greek' | 'hebrew' | 'aramaic'
  /**
   * Stored positions. For Aramaic these are the merged positions from
   * `mergeOccurrenceRows`, not the `aramaic_occurrences` rows alone.
   */
  positions: ReadonlyArray<number | null | undefined>
  /**
   * Full-verse context strings carried by the rows. Only pass these for a
   * source where the string is the whole verse (Greek). Hebrew windows are
   * prefixes and Aramaic `verse_text` tokenises differently.
   */
  contextWindows?: ReadonlyArray<string | null | undefined>
  /** How many of `positions` were restored from the companion table. */
  backfilled?: number
}

/** An occurrence row addressable by its position in the verse. */
export interface OccurrenceRowLike {
  word_index?: number | null
}

export type OccurrenceRowOrigin = 'primary' | 'backfill'

export interface MergedOccurrenceRow<Row> {
  row: Row
  /** The `word_index` the row carries; usable positions only. */
  position: number
  /** `primary` is the language's own table, `backfill` the companion table. */
  origin: OccurrenceRowOrigin
}

function usablePosition(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null
}

function tokenCount(text: string): number {
  // Paragraph marks and apparatus brackets attach to words; they do not add
  // tokens. Splitting on whitespace matches how the stored forms are counted.
  return text
    .replace(/¶/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
}

/**
 * Union two occurrence tables for one verse, keyed by `word_index`.
 *
 * `primary` wins wherever both have the position, because its rows carry the
 * language's own lexicon links (Aramaic rows point at `aramaic_words`). The
 * companion only fills positions the primary does not have, and each returned
 * row records which table it came from so the caller can label it.
 *
 * Rows without a usable position are dropped instead of being ordered by
 * array index. The unpositioned Aramaic rows are legacy rows from a coarser
 * tokenisation that overlaps words the positioned rows already contain; using
 * their array index would both fabricate a sequence and duplicate text.
 */
export function mergeOccurrenceRows<Row extends OccurrenceRowLike>(
  primary: ReadonlyArray<Row>,
  companion: ReadonlyArray<Row>,
): MergedOccurrenceRow<Row>[] {
  const merged = new Map<number, MergedOccurrenceRow<Row>>()

  for (const row of companion) {
    const position = usablePosition(row.word_index)
    if (position === null || merged.has(position)) continue
    merged.set(position, { row, position, origin: 'backfill' })
  }

  for (const row of primary) {
    const position = usablePosition(row.word_index)
    if (position === null) continue
    merged.set(position, { row, position, origin: 'primary' })
  }

  return [...merged.values()].sort((left, right) => left.position - right.position)
}

export function assessOccurrenceCoverage(input: OccurrenceCoverageInput): OccurrenceCoverage {
  const positions = input.positions
  const backfilled = input.backfilled ?? 0
  const usable = positions.filter(
    (value): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1,
  )

  const sourceTokenFloor = (() => {
    if (input.language !== 'greek' || !input.contextWindows) return null
    const counts = input.contextWindows
      .filter((text): text is string => typeof text === 'string' && text.trim().length > 0)
      .map(tokenCount)
      .filter((count) => count > 0)
    return counts.length > 0 ? Math.min(...counts) : null
  })()

  if (positions.length === 0) {
    return { complete: false, stored: 0, lastPosition: null, sourceTokenFloor, reason: 'empty', backfilled }
  }

  if (usable.length !== positions.length) {
    // A row whose position is null cannot be placed in the verse. Treating its
    // array index as a position would fabricate the very sequence we are
    // checking, so coverage is unknowable.
    return {
      complete: false,
      stored: usable.length,
      lastPosition: usable.length > 0 ? Math.max(...usable) : null,
      sourceTokenFloor,
      reason: 'unpositioned',
      backfilled,
    }
  }

  const distinct = new Set(usable)
  const lastPosition = Math.max(...usable)

  if (distinct.size !== usable.length) {
    return { complete: false, stored: usable.length, lastPosition, sourceTokenFloor, reason: 'duplicate', backfilled }
  }

  if (!distinct.has(1)) {
    return { complete: false, stored: usable.length, lastPosition, sourceTokenFloor, reason: 'not-first', backfilled }
  }

  if (distinct.size !== lastPosition) {
    return { complete: false, stored: usable.length, lastPosition, sourceTokenFloor, reason: 'gap', backfilled }
  }

  if (sourceTokenFloor !== null && sourceTokenFloor > usable.length) {
    return { complete: false, stored: usable.length, lastPosition, sourceTokenFloor, reason: 'truncated', backfilled }
  }

  return { complete: true, stored: usable.length, lastPosition, sourceTokenFloor, reason: 'complete', backfilled }
}
