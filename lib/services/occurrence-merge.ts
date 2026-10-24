import {
  mergeOccurrenceRows,
  type MergedOccurrenceRow,
  type OccurrenceRowLike,
  type OccurrenceRowOrigin,
} from '@/lib/bible/occurrence-coverage'

export type { MergedOccurrenceRow, OccurrenceRowOrigin }

/**
 * The one place a consumer should union an Aramaic verse with its Hebrew
 * companion.
 *
 * `aramaic_occurrences` is a deliberate partial derivative of
 * `hebrew_occurrences`: 200 of its 268 verses are missing at least one
 * positioned word (525 positions in total), because the Aramaic lexicon is a
 * 674-row subset and the importer only wrote rows it could resolve. Both
 * tables share Leningrad/MT `word_index` numbering and agree on the form at
 * every shared position, so the union by position is the whole verse.
 *
 * `mergeOccurrenceRows` has the contract: a positioned Aramaic row wins at a
 * shared position (it carries the Aramaic lexicon link), the Hebrew row fills
 * only positions the Aramaic table lacks, rows without a position are dropped
 * (the legacy unpositioned rows duplicate a positioned word), and each result
 * records its origin so a display can keep the backfill visible instead of
 * pretending it came from `aramaic_occurrences`.
 */
export function mergeAramaicVerseRows<Row extends OccurrenceRowLike>(
  aramaic: ReadonlyArray<Row>,
  hebrew: ReadonlyArray<Row>,
): MergedOccurrenceRow<Row>[] {
  return mergeOccurrenceRows(aramaic, hebrew)
}

export interface VerseAddress {
  book: string
  chapter: number
  verse: number
}

export interface CorrelatedVerseRow<Row> extends MergedOccurrenceRow<Row> {
  /** The verse the row belongs to, not the table it came from. */
  verseLanguage: 'aramaic' | 'hebrew'
}

function usablePosition(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null
}

function verseKey(row: VerseAddress): string {
  return `${row.book}|${row.chapter}|${row.verse}`
}

/**
 * Union a multi-verse result set (an occurrence search, not a single-verse
 * read). `word_index` restarts in every verse, so rows are grouped by
 * book/chapter/verse before they are merged.
 *
 * A group with no Aramaic rows is a Hebrew verse; its Hebrew rows are primary
 * and are passed through untouched. Only an Aramaic verse gets the union, so
 * a query that spans both testaments never relabels Hebrew verses as
 * backfilled.
 */
export function mergeAramaicCorpusRows<Row extends OccurrenceRowLike & VerseAddress>(
  aramaic: ReadonlyArray<Row>,
  hebrew: ReadonlyArray<Row>,
): CorrelatedVerseRow<Row>[] {
  const groups = new Map<string, { aramaic: Row[]; hebrew: Row[] }>()
  const groupOf = (row: Row) => {
    const key = verseKey(row)
    let group = groups.get(key)
    if (!group) {
      group = { aramaic: [], hebrew: [] }
      groups.set(key, group)
    }
    return group
  }

  for (const row of aramaic) groupOf(row).aramaic.push(row)
  for (const row of hebrew) groupOf(row).hebrew.push(row)

  const merged: CorrelatedVerseRow<Row>[] = []
  for (const group of groups.values()) {
    if (group.aramaic.length === 0) {
      for (const row of group.hebrew) {
        const position = usablePosition(row.word_index)
        if (position === null) continue
        merged.push({ row, position, origin: 'primary', verseLanguage: 'hebrew' })
      }
      continue
    }
    for (const row of mergeAramaicVerseRows(group.aramaic, group.hebrew)) {
      merged.push({ ...row, verseLanguage: 'aramaic' })
    }
  }

  return merged
}
