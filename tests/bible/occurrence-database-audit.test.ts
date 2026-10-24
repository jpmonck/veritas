/**
 * The database half of the occurrence gate.
 *
 * These tests exist because the real connection was never available while the
 * database path was written. The cases pin the two things an untested SQL/REST
 * path gets wrong: the column that holds the position (Greek is `position`, not
 * `word_index`) and the 1000-row PostgREST cap. The judging cases pin that the
 * stored path applies the same rules as the offline path, including the
 * Aramaic union the read path serves.
 */
import { describe, expect, it } from 'vitest'

import type { SourceVerse } from '@/scripts/lib/occurrence-audit'
import {
  createPgReader,
  createRestReader,
  judgeDatabaseOccurrences,
  POSITION_COLUMN,
  REST_PAGE_SIZE,
  restPositionSelect,
  type AggregateRow,
  type OccurrenceTableReader,
  type PositionRow,
  type RestPageRequest,
} from '@/scripts/lib/occurrence-database'

function sources(overrides: {
  greek?: Record<string, SourceVerse>
  hebrew?: Record<string, SourceVerse>
  aramaic?: Record<string, SourceVerse>
} = {}) {
  return {
    greek: new Map(Object.entries(overrides.greek ?? {})),
    hebrew: new Map(Object.entries(overrides.hebrew ?? {})),
    aramaic: new Map(Object.entries(overrides.aramaic ?? {})),
  }
}

function aggregate(
  book: string,
  chapter: number,
  verse: number,
  positions: ReadonlyArray<number | null>,
): AggregateRow {
  const usable = positions.filter((value): value is number => typeof value === 'number' && value >= 1)
  const distinct = new Set(usable)
  return {
    book,
    chapter,
    verse,
    total: positions.length,
    positioned: usable.length,
    distinct_positions: distinct.size,
    first_position: distinct.size ? Math.min(...usable) : null,
    last_position: distinct.size ? Math.max(...usable) : null,
  }
}

function row(
  book: string,
  chapter: number,
  verse: number,
  wordIndex: number | null,
): PositionRow {
  return { book, chapter, verse, word_index: wordIndex }
}

function fakeReader(input: {
  greek?: AggregateRow[]
  hebrew?: AggregateRow[]
  aramaicRows?: PositionRow[]
  hebrewRows?: PositionRow[]
  onHebrewBooks?: (books?: readonly string[]) => void
}): OccurrenceTableReader {
  return {
    async aggregateVerses(table) {
      return (table === 'greek_occurrences' ? input.greek : input.hebrew) ?? []
    },
    async occurrenceRows(table, books) {
      if (table === 'aramaic_occurrences') return input.aramaicRows ?? []
      input.onHebrewBooks?.(books)
      return input.hebrewRows ?? []
    },
  }
}

describe('the stored Greek table uses `position`, not `word_index`', () => {
  it('builds the aggregate on the per-table position column', async () => {
    expect(POSITION_COLUMN.greek_occurrences).toBe('position')
    expect(POSITION_COLUMN.hebrew_occurrences).toBe('word_index')
    expect(POSITION_COLUMN.aramaic_occurrences).toBe('word_index')

    const statements: string[] = []
    const reader = createPgReader(async <T>(sql: string) => {
      statements.push(sql)
      return { rows: [] as T[] }
    })

    await reader.aggregateVerses('greek_occurrences')
    await reader.aggregateVerses('hebrew_occurrences')

    // The historical bug: `greek_occurrences` has no `word_index` column, so a
    // copied Hebrew query fails with 42703 before any verse is judged.
    expect(statements[0]).toContain('count(position)')
    expect(statements[0]).toContain('count(distinct position)')
    expect(statements[0]).not.toContain('word_index')
    expect(statements[1]).toContain('count(word_index)')
  })

  it('aliases Greek `position` to `word_index` in the REST select', () => {
    expect(restPositionSelect('position')).toBe('book,chapter,verse,word_index:position')
    expect(restPositionSelect('word_index')).toBe('book,chapter,verse,word_index')
  })

  it('filters the Hebrew companion by the books the Aramaic side mentions', async () => {
    const calls: Array<{ sql: string; values?: unknown[] }> = []
    const reader = createPgReader(async <T>(sql: string, values?: unknown[]) => {
      calls.push({ sql, values })
      return { rows: [] as T[] }
    })

    await reader.occurrenceRows('hebrew_occurrences', ['Daniel', 'Ezra'])
    await reader.occurrenceRows('aramaic_occurrences')

    expect(calls[0].sql).toContain('book = any($1::text[])')
    expect(calls[0].values).toEqual([['Daniel', 'Ezra']])
    expect(calls[1].sql).not.toContain('book = any')
  })
})

describe('the REST path pages past the Supabase row cap', () => {
  it('requests the next page after a full 1000-row page and stops on a short one', async () => {
    const requests: RestPageRequest[] = []
    const pages: PositionRow[][] = [
      Array.from({ length: REST_PAGE_SIZE }, (_, index) => row('John', 1, 1, index + 1)),
      [row('John', 1, 2, 1), row('John', 1, 2, 2)],
    ]
    const reader = createRestReader(async (request) => {
      requests.push(request)
      return pages[requests.length - 1] ?? []
    })

    const aggregates = await reader.aggregateVerses('greek_occurrences')

    expect(requests).toHaveLength(2)
    expect(requests[0]).toMatchObject({ table: 'greek_occurrences', positionColumn: 'position', from: 0, to: 999 })
    expect(requests[1]).toMatchObject({ from: 1000, to: 1999 })
    expect(aggregates).toHaveLength(2)
    expect(aggregates[0]).toMatchObject({
      book: 'John',
      chapter: 1,
      verse: 1,
      total: 1000,
      positioned: 1000,
      distinct_positions: 1000,
      first_position: 1,
      last_position: 1000,
    })
    expect(aggregates[1]).toMatchObject({ verse: 2, total: 2, positioned: 2 })
  })

  it('terminates when the table length is an exact multiple of the page size', async () => {
    let calls = 0
    const reader = createRestReader(async () => {
      calls += 1
      return calls === 1
        ? Array.from({ length: REST_PAGE_SIZE }, (_, index) => row('John', 1, 1, index + 1))
        : []
    })

    const aggregates = await reader.aggregateVerses('greek_occurrences')

    expect(calls).toBe(2)
    expect(aggregates).toHaveLength(1)
    expect(aggregates[0].positioned).toBe(REST_PAGE_SIZE)
  })

  it('counts duplicate positions as positioned but not distinct', async () => {
    const reader = createRestReader(async () => [
      row('John', 1, 1, 1),
      row('John', 1, 1, 1),
      row('John', 1, 1, null),
    ])

    const [aggregateRow] = await reader.aggregateVerses('hebrew_occurrences')

    expect(aggregateRow).toMatchObject({
      total: 3,
      positioned: 2,
      distinct_positions: 1,
      first_position: 1,
      last_position: 1,
    })
  })
})

describe('the database judge applies the offline rules', () => {
  it('reports a source verse with no stored rows as empty instead of omitting it', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({ greek: [], hebrew: [] }),
      sources({ greek: { 'Matthew|1|1': { words: 5 } } }),
    )

    const greek = result.reports.find((report) => report.language === 'greek')!
    expect(greek.findings).toHaveLength(1)
    expect(greek.findings[0]).toMatchObject({ kind: 'empty', book: 'Matthew', chapter: 1, verse: 1, expected: 5 })
    expect(result.failures).toContain('database table greek_occurrences returned no verses; greek was NOT checked')
  })

  it('fails a short Greek run against the source count', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1, 2, 3])],
        hebrew: [aggregate('Genesis', 1, 1, [1, 2, 3])],
      }),
      sources({
        greek: { 'John|1|1': { words: 5 } },
        hebrew: { 'Genesis|1|1': { words: 3 } },
      }),
    )

    const greek = result.reports.find((report) => report.language === 'greek')!
    expect(greek.findings[0]).toMatchObject({ kind: 'short', stored: 3, expected: 5 })
  })

  it('reports an unpositioned row rather than inventing a position', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1, 2, null])],
        hebrew: [aggregate('Genesis', 1, 1, [1, 2, 3])],
      }),
      sources({
        greek: { 'John|1|1': { words: 3 } },
        hebrew: { 'Genesis|1|1': { words: 3 } },
      }),
    )

    const greek = result.reports.find((report) => report.language === 'greek')!
    expect(greek.findings[0]).toMatchObject({ kind: 'unpositioned', stored: 2, expected: 3 })
  })
})

describe('the database Aramaic union', () => {
  it('judges the union with hebrew_occurrences and counts the backfill', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1])],
        hebrew: [aggregate('Genesis', 1, 1, [1])],
        aramaicRows: [
          row('Daniel', 2, 12, 1),
          row('Daniel', 2, 12, 2),
          row('Daniel', 2, 12, 4),
        ],
        hebrewRows: [1, 2, 3, 4, 5].map((position) => row('Daniel', 2, 12, position)),
      }),
      sources({
        greek: { 'John|1|1': { words: 1 } },
        hebrew: { 'Genesis|1|1': { words: 1 } },
        aramaic: { 'Daniel|2|12': { words: 5, aramaicPositions: [1, 2, 4] } },
      }),
    )

    const aramaic = result.reports.find((report) => report.language === 'aramaic')!
    expect(aramaic.findings).toEqual([])
    expect(aramaic.complete).toBe(1)
    expect(aramaic.backfilledRows).toBe(2)
    expect(aramaic.rows).toBe(5)
  })

  it('judges a source Aramaic verse that has no Aramaic rows at all from the Hebrew table', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1])],
        hebrew: [aggregate('Genesis', 1, 1, [1])],
        aramaicRows: [row('Daniel', 2, 12, 1)],
        hebrewRows: [
          ...Array.from({ length: 9 }, (_, index) => row('Genesis', 31, 47, index + 1)),
          row('Daniel', 2, 12, 1),
        ],
      }),
      sources({
        greek: { 'John|1|1': { words: 1 } },
        hebrew: { 'Genesis|1|1': { words: 1 } },
        aramaic: {
          'Genesis|31|47': { words: 9, aramaicPositions: [6, 7] },
          'Daniel|2|12': { words: 1, aramaicPositions: [1] },
        },
      }),
    )

    const aramaic = result.reports.find((report) => report.language === 'aramaic')!
    expect(aramaic.verses).toBe(2)
    expect(aramaic.complete).toBe(2)
    expect(aramaic.findings).toEqual([])
    // Genesis 31:47 is restored word-for-word from the Hebrew table; the
    // Daniel verse is already primary.
    expect(aramaic.backfilledRows).toBe(9)
  })

  it('fails an unpositioned legacy Aramaic row instead of dropping it in the merge', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1])],
        hebrew: [aggregate('Genesis', 1, 1, [1])],
        aramaicRows: [
          row('Daniel', 2, 4, 1),
          row('Daniel', 2, 4, 2),
          row('Daniel', 2, 4, null),
        ],
        hebrewRows: [1, 2, 3].map((position) => row('Daniel', 2, 4, position)),
      }),
      sources({
        greek: { 'John|1|1': { words: 1 } },
        hebrew: { 'Genesis|1|1': { words: 1 } },
        aramaic: { 'Daniel|2|4': { words: 3, aramaicPositions: [1, 2, 3] } },
      }),
    )

    const aramaic = result.reports.find((report) => report.language === 'aramaic')!
    expect(aramaic.findings[0]).toMatchObject({ kind: 'unpositioned', stored: 3, expected: 3 })
  })

  it('reports duplicate positions the union merge would otherwise collapse', async () => {
    const result = await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1])],
        hebrew: [aggregate('Genesis', 1, 1, [1])],
        aramaicRows: [
          row('Daniel', 2, 4, 1),
          row('Daniel', 2, 4, 1),
          row('Daniel', 2, 4, 2),
          row('Daniel', 2, 4, 3),
        ],
        hebrewRows: [1, 2, 3].map((position) => row('Daniel', 2, 4, position)),
      }),
      sources({
        greek: { 'John|1|1': { words: 1 } },
        hebrew: { 'Genesis|1|1': { words: 1 } },
        aramaic: { 'Daniel|2|4': { words: 3, aramaicPositions: [1, 2, 3] } },
      }),
    )

    const aramaic = result.reports.find((report) => report.language === 'aramaic')!
    expect(aramaic.findings[0]).toMatchObject({ kind: 'duplicate', stored: 4, distinct: 3 })
  })

  it('asks the companion for the books the source mentions, not only the table', async () => {
    let requestedBooks: readonly string[] | undefined
    await judgeDatabaseOccurrences(
      fakeReader({
        greek: [aggregate('John', 1, 1, [1])],
        hebrew: [aggregate('Genesis', 1, 1, [1])],
        aramaicRows: [row('Daniel', 2, 12, 1)],
        hebrewRows: [],
        onHebrewBooks: (books) => {
          requestedBooks = books
        },
      }),
      sources({
        greek: { 'John|1|1': { words: 1 } },
        hebrew: { 'Genesis|1|1': { words: 1 } },
        aramaic: {
          'Genesis|31|47': { words: 1, aramaicPositions: [1] },
          'Daniel|2|12': { words: 1, aramaicPositions: [1] },
        },
      }),
    )

    expect(new Set(requestedBooks)).toEqual(new Set(['Daniel', 'Genesis']))
  })
})
