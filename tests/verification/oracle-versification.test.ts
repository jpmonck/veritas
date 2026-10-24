/**
 * Coordinate translation at the oracle boundary.
 *
 * `hebrew_occurrences`/`aramaic_occurrences` are keyed by Leningrad/MT
 * numbering, while every caller (the reader's passage, the generation prompt,
 * citation extraction) speaks English numbering. Before the oracle mapped,
 * English Joel 2:28 and Malachi 4:1 returned zero rows, the route logged a
 * warning, and the AIV payload was served unverified. These tests pin the
 * mapping in both directions, the unmapped fallback, and the cache key.
 *
 * The client is a recording fake, so the suite stays offline (`tests/setup.ts`
 * disables fetch) and the assertions can see the exact coordinates the oracle
 * queried rather than only the rows it happened to return.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

import { SupabaseClaimOracle } from '@/lib/verification/oracle'
import type { Language } from '@/lib/verification/types'

type Table = 'greek_occurrences' | 'hebrew_occurrences' | 'aramaic_occurrences'

interface StoredRow {
  book: string
  chapter: number
  verse: number
  word_index?: number
  position?: number
  form: string
  greek_words?: Record<string, unknown>
  hebrew_words?: Record<string, unknown>
  aramaic_words?: Record<string, unknown>
}

interface RecordedQuery {
  table: Table
  book: string
  chapter: number
  verse?: number
  kind: 'verse' | 'chapter-last'
}

interface QueryResult {
  data: unknown[] | null
  error: { message: string } | null
}

/**
 * The subset of the PostgREST builder the oracle uses, resolved as a thenable
 * so `await` behaves like it does against Supabase. Filters are recorded, not
 * interpreted by name, which keeps the fake honest if the oracle adds one.
 */
class FakeQuery implements PromiseLike<QueryResult> {
  private readonly filters = new Map<string, unknown>()
  private orderBy = 'position'
  private ascending = true
  private limitCount: number | null = null
  private recordedOnce = false

  constructor(
    private readonly table: Table,
    private readonly rows: StoredRow[],
    private readonly recorded: RecordedQuery[],
  ) {}

  select(_columns: string): this {
    return this
  }

  eq(column: string, value: unknown): this {
    this.filters.set(column, value)
    return this
  }

  not(_column: string, _operator: string, _value: unknown): this {
    return this
  }

  order(column: string, options?: { ascending?: boolean }): this {
    this.orderBy = column
    this.ascending = options?.ascending ?? true
    return this
  }

  limit(count: number): this {
    this.limitCount = count
    return this
  }

  private resolve(): QueryResult {
    const book = this.filters.get('book') as string
    const chapter = this.filters.get('chapter') as number
    const verse = this.filters.get('verse') as number | undefined
    if (!this.recordedOnce) {
      this.recordedOnce = true
      this.recorded.push({
        table: this.table,
        book,
        chapter,
        ...(typeof verse === 'number' ? { verse } : {}),
        kind: typeof verse === 'number' ? 'verse' : 'chapter-last',
      })
    }
    const matches = this.rows.filter((row) =>
      [...this.filters].every(
        ([column, value]) => (row as unknown as Record<string, unknown>)[column] === value,
      ),
    )
    const sorted = [...matches].sort((left, right) => {
      const a = Number((left as unknown as Record<string, unknown>)[this.orderBy] ?? 0)
      const b = Number((right as unknown as Record<string, unknown>)[this.orderBy] ?? 0)
      return this.ascending ? a - b : b - a
    })
    const data = this.limitCount === null ? sorted : sorted.slice(0, this.limitCount)
    return { data, error: null }
  }

  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.resolve()).then(onfulfilled, onrejected)
  }
}

function createFakeSupabase(tables: Partial<Record<Table, StoredRow[]>>) {
  const recorded: RecordedQuery[] = []
  const client = {
    from(table: Table) {
      return {
        select(_columns: string) {
          return new FakeQuery(table, tables[table] ?? [], recorded)
        },
      }
    },
  }
  return { client: client as unknown as SupabaseClient, recorded }
}

function row(book: string, chapter: number, verse: number, form: string, language: Language): StoredRow {
  const lexicon =
    language === 'greek'
      ? { greek_words: { lemma: form, strongs_number: 'G1' } }
      : language === 'hebrew'
        ? { hebrew_words: { lemma: form, strongs_number: 'H1' } }
        : { aramaic_words: { lemma: form, strongs_number: 'A1' } }
  return { book, chapter, verse, word_index: 1, position: 1, form, ...lexicon }
}

/** The four Hebrew chapters the English book of Joel spans (English 1-3). */
const JOEL_HEBREW = [
  row('Joel', 2, 1, 'joel-2-1', 'hebrew'),
  row('Joel', 2, 27, 'joel-2-27', 'hebrew'),
  row('Joel', 3, 1, 'joel-3-1', 'hebrew'),
  row('Joel', 3, 5, 'joel-3-5', 'hebrew'),
  row('Joel', 4, 1, 'joel-4-1', 'hebrew'),
  row('Joel', 4, 21, 'joel-4-21', 'hebrew'),
]

const MALACHI_HEBREW = [
  row('Malachi', 3, 1, 'malachi-3-1', 'hebrew'),
  row('Malachi', 3, 18, 'malachi-3-18', 'hebrew'),
  row('Malachi', 3, 19, 'malachi-3-19', 'hebrew'),
  row('Malachi', 3, 24, 'malachi-3-24', 'hebrew'),
]

describe('SupabaseClaimOracle versification', () => {
  it('maps English Joel 2:28 to Hebrew Joel 3:1', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: JOEL_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Joel', 2, 28, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Joel', chapter: 3, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['joel-3-1'])
    // The evidence and its logs speak the reader's numbering, not the stored one.
    expect(evidence?.reference).toBe('Joel 2:28')
    expect(evidence?.chapter).toBe(2)
    expect(evidence?.verse).toBe(28)
  })

  it('leaves a Hebrew-numbered Joel 4:1 on chapter 4', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: JOEL_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Joel', 4, 1, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Joel', chapter: 4, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('Joel 4:1')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['joel-4-1'])
  })

  it('maps English Malachi 4:1 to Hebrew Malachi 3:19', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: MALACHI_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Malachi', 4, 1, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Malachi', chapter: 3, verse: 19, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('Malachi 4:1')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['malachi-3-19'])
  })

  it('maps English Genesis 31:55 to Hebrew 32:1 and keeps the English reference', async () => {
    const { client, recorded } = createFakeSupabase({
      hebrew_occurrences: [row('Genesis', 32, 1, 'genesis-32-1', 'hebrew')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Genesis', 31, 55, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Genesis', chapter: 32, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('Genesis 31:55')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['genesis-32-1'])
  })

  it('does not fall back to a neighbour for the unresolved Nehemiah 7:68', async () => {
    // English prints a verse the Hebrew chapter lacks. The map passes 7:68
    // through unchanged, the lookup returns nothing, and the claim stays
    // unverified. The Hebrew 7:68 row is English 7:69 and must not be served.
    const { client, recorded } = createFakeSupabase({
      hebrew_occurrences: [row('Nehemiah', 7, 68, 'nehemiah-7-68', 'hebrew')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Nehemiah', 7, 68, 'hebrew')

    // The row exists under the Hebrew key 7:68 (English 7:69), but the map
    // marks the English coordinate unresolved, so no query is issued at all.
    expect(evidence).toBeNull()
    expect(recorded).toEqual([])
  })

  it('includes the moved verse when reporting the English chapter length', async () => {
    const genesis = [
      row('Genesis', 31, 1, 'genesis-31-1', 'hebrew'),
      row('Genesis', 31, 54, 'genesis-31-54', 'hebrew'),
      row('Genesis', 32, 1, 'genesis-32-1', 'hebrew'),
    ]
    const { client } = createFakeSupabase({ hebrew_occurrences: genesis })
    const oracle = new SupabaseClaimOracle(client)

    // English 31 has 55 verses: Hebrew 31:1-54 plus Hebrew 32:1 as verse 55.
    expect(await oracle.chapterLastVerse('Genesis', 31, 'hebrew')).toBe(55)
  })

  it('reports Nehemiah 7 as ending at 73 across the verse gap', async () => {
    const nehemiah = [
      row('Nehemiah', 7, 67, 'nehemiah-7-67', 'hebrew'),
      row('Nehemiah', 7, 68, 'nehemiah-7-68', 'hebrew'),
      row('Nehemiah', 7, 72, 'nehemiah-7-72', 'hebrew'),
      row('Nehemiah', 8, 1, 'nehemiah-8-1', 'hebrew'),
    ]
    const { client } = createFakeSupabase({ hebrew_occurrences: nehemiah })
    const oracle = new SupabaseClaimOracle(client)

    // Hebrew 7:68-72 display as English 7:69-73; display 68 has no Hebrew row.
    expect(await oracle.chapterLastVerse('Nehemiah', 7, 'hebrew')).toBe(73)
  })

  it('never maps Greek, whose tables already follow English numbering', async () => {
    const { client, recorded } = createFakeSupabase({
      greek_occurrences: [row('John', 3, 16, 'john-3-16', 'greek')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('John', 3, 16, 'greek')

    expect(recorded).toEqual([
      { table: 'greek_occurrences', book: 'John', chapter: 3, verse: 16, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('John 3:16')
  })

  it('falls back to the unmapped coordinate when the mapped lookup is empty', async () => {
    // A caller that already passed Hebrew numbering: Malachi 4:1 does not
    // exist in the Leningrad table, so only the unmapped row can answer.
    const { client, recorded } = createFakeSupabase({
      hebrew_occurrences: [row('Malachi', 4, 1, 'malachi-4-1', 'hebrew')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Malachi', 4, 1, 'hebrew')

    const coordinates = recorded.map((query) => `${query.chapter}:${query.verse}`)
    // Mapped first, then unmapped. Repeated book spellings are expected: the
    // mapped coordinate is tried for every variant before the fallback.
    expect([...new Set(coordinates)]).toEqual(['3:19', '4:1'])
    expect(coordinates[coordinates.length - 1]).toBe('4:1')
    expect(evidence?.reference).toBe('Malachi 4:1')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['malachi-4-1'])
  })

  it('does not apply the fallback when the mapping did not move the verse', async () => {
    const { client, recorded } = createFakeSupabase({
      hebrew_occurrences: [row('Joel', 2, 10, 'joel-2-10', 'hebrew')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Joel', 2, 10, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Joel', chapter: 2, verse: 10, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('Joel 2:10')
  })

  it('keeps English Joel 2:28 and Hebrew-style Joel 3:1 in separate cache entries', async () => {
    const { client } = createFakeSupabase({ hebrew_occurrences: JOEL_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const english = await oracle.verse('Joel', 2, 28, 'hebrew')
    const hebrew = await oracle.verse('Joel', 3, 1, 'hebrew')

    // Joel 2:28 -> Hebrew 3:1; Joel 3:1 -> Hebrew 4:1. A cache keyed by the
    // stored coordinate would return the first result (and its reference) for
    // the second call.
    expect(english?.reference).toBe('Joel 2:28')
    expect(english?.tokens.map((token) => token.form)).toEqual(['joel-3-1'])
    expect(hebrew?.reference).toBe('Joel 3:1')
    expect(hebrew?.tokens.map((token) => token.form)).toEqual(['joel-4-1'])
  })

  it('reports English Joel 2 as ending at verse 32, across both Hebrew chapters', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: JOEL_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const last = await oracle.chapterLastVerse('Joel', 2, 'hebrew')

    // Hebrew Joel 2:1-27 stays, Hebrew Joel 3:1-5 is displayed as 2:28-32.
    expect(last).toBe(32)
    expect(recorded.map((query) => query.chapter)).toEqual([2, 3])
    expect(recorded.every((query) => query.kind === 'chapter-last')).toBe(true)
  })

  it('reports English Malachi 4 as ending at verse 6', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: MALACHI_HEBREW })
    const oracle = new SupabaseClaimOracle(client)

    const last = await oracle.chapterLastVerse('Malachi', 4, 'hebrew')

    expect(last).toBe(6)
    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Malachi', chapter: 3, kind: 'chapter-last' },
    ])
  })

  it('leaves Greek chapter lengths on the queried chapter', async () => {
    const { client, recorded } = createFakeSupabase({
      greek_occurrences: [
        row('John', 3, 16, 'john-3-16', 'greek'),
        row('John', 3, 36, 'john-3-36', 'greek'),
      ],
    })
    const oracle = new SupabaseClaimOracle(client)

    const last = await oracle.chapterLastVerse('John', 3, 'greek')

    expect(last).toBe(36)
    expect(recorded).toEqual([
      { table: 'greek_occurrences', book: 'John', chapter: 3, kind: 'chapter-last' },
    ])
  })
})

/** A stored psalm chapter, MT-numbered: the superscription is verse 1. */
function psalmRows(chapter: number, verses: number): StoredRow[] {
  return Array.from({ length: verses }, (_, index) =>
    row('Psalms', chapter, index + 1, `psalm-${chapter}-${index + 1}`, 'hebrew'),
  )
}

describe('SupabaseClaimOracle psalm versification', () => {
  it('maps English Psalm 3:8 to the stored Hebrew Psalm 3:9', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: psalmRows(3, 9) })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Psalms', 3, 8, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 3, verse: 9, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['psalm-3-9'])
    // The evidence keeps the caller's English reference, not the stored one.
    expect(evidence?.reference).toBe('Psalms 3:8')
    expect(evidence?.chapter).toBe(3)
    expect(evidence?.verse).toBe(8)
  })

  it('leaves an untitled psalm on the same verse', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: psalmRows(1, 6) })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Psalms', 1, 1, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 1, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['psalm-1-1'])
  })

  it('reads English Psalm 13:5 from the split Hebrew 13:6', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: psalmRows(13, 6) })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Psalms', 13, 5, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 13, verse: 6, kind: 'verse' },
    ])
    expect(evidence?.reference).toBe('Psalms 13:5')
  })

  it('reports English Psalm 3 as ending at verse 8, not the stored verse 9', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: psalmRows(3, 9) })
    const oracle = new SupabaseClaimOracle(client)

    const last = await oracle.chapterLastVerse('Psalms', 3, 'hebrew')

    expect(last).toBe(8)
    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 3, kind: 'chapter-last' },
    ])
  })

  it('reports English Psalm 51 as ending at verse 19, not the stored verse 21', async () => {
    const { client } = createFakeSupabase({ hebrew_occurrences: psalmRows(51, 21) })
    const oracle = new SupabaseClaimOracle(client)

    expect(await oracle.chapterLastVerse('Psalms', 51, 'hebrew')).toBe(19)
  })

  it('reports English Psalm 13 as ending at verse 6 despite the split verse', async () => {
    const { client, recorded } = createFakeSupabase({ hebrew_occurrences: psalmRows(13, 6) })
    const oracle = new SupabaseClaimOracle(client)

    const last = await oracle.chapterLastVerse('Psalms', 13, 'hebrew')

    expect(last).toBe(6)
    // Two sources read the same Hebrew chapter: verses 2-6, then the split 6.
    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 13, kind: 'chapter-last' },
      { table: 'hebrew_occurrences', book: 'Psalms', chapter: 13, kind: 'chapter-last' },
    ])
  })
})

/** The Aramaic Daniel verses around the two split boundaries. */
const DANIEL_ARAMAIC = [
  row('Daniel', 3, 31, 'daniel-3-31', 'aramaic'),
  row('Daniel', 3, 33, 'daniel-3-33', 'aramaic'),
  row('Daniel', 4, 1, 'daniel-4-1', 'aramaic'),
  row('Daniel', 4, 34, 'daniel-4-34', 'aramaic'),
  row('Daniel', 5, 30, 'daniel-5-30', 'aramaic'),
  row('Daniel', 6, 1, 'daniel-6-1', 'aramaic'),
  row('Daniel', 6, 2, 'daniel-6-2', 'aramaic'),
  row('Daniel', 6, 29, 'daniel-6-29', 'aramaic'),
]

describe('SupabaseClaimOracle Daniel versification', () => {
  it('maps English Daniel 4:4 to the stored Aramaic 4:1', async () => {
    const { client, recorded } = createFakeSupabase({ aramaic_occurrences: DANIEL_ARAMAIC })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Daniel', 4, 4, 'aramaic')

    expect(recorded).toEqual([
      { table: 'aramaic_occurrences', book: 'Daniel', chapter: 4, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['daniel-4-1'])
    expect(evidence?.reference).toBe('Daniel 4:4')
    expect(evidence?.chapter).toBe(4)
    expect(evidence?.verse).toBe(4)
  })

  it('maps English Daniel 4:1 to the stored Aramaic 3:31', async () => {
    const { client, recorded } = createFakeSupabase({ aramaic_occurrences: DANIEL_ARAMAIC })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Daniel', 4, 1, 'aramaic')

    expect(recorded).toEqual([
      { table: 'aramaic_occurrences', book: 'Daniel', chapter: 3, verse: 31, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['daniel-3-31'])
    expect(evidence?.reference).toBe('Daniel 4:1')
  })

  it('maps English Daniel 5:31 and 6:1 across the Hebrew 6 boundary', async () => {
    const { client } = createFakeSupabase({ aramaic_occurrences: DANIEL_ARAMAIC })
    const oracle = new SupabaseClaimOracle(client)

    const endOfFive = await oracle.verse('Daniel', 5, 31, 'aramaic')
    const startOfSix = await oracle.verse('Daniel', 6, 1, 'aramaic')

    // Both are Aramaic and both live in Hebrew chapter 6, one verse apart.
    expect(endOfFive?.tokens.map((token) => token.form)).toEqual(['daniel-6-1'])
    expect(endOfFive?.reference).toBe('Daniel 5:31')
    expect(startOfSix?.tokens.map((token) => token.form)).toEqual(['daniel-6-2'])
    expect(startOfSix?.reference).toBe('Daniel 6:1')
  })

  it('uses the same map for the Hebrew table', async () => {
    // The helpers take a book name, not a language: Daniel 4:4 is the same
    // shift whether the occurrence row is filed as Hebrew or Aramaic.
    const { client, recorded } = createFakeSupabase({
      hebrew_occurrences: [row('Daniel', 4, 1, 'daniel-hebrew-4-1', 'hebrew')],
    })
    const oracle = new SupabaseClaimOracle(client)

    const evidence = await oracle.verse('Daniel', 4, 4, 'hebrew')

    expect(recorded).toEqual([
      { table: 'hebrew_occurrences', book: 'Daniel', chapter: 4, verse: 1, kind: 'verse' },
    ])
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['daniel-hebrew-4-1'])
  })

  it('reports English Daniel 4 and 5 with their English lengths', async () => {
    const { client, recorded } = createFakeSupabase({ aramaic_occurrences: DANIEL_ARAMAIC })
    const oracle = new SupabaseClaimOracle(client)

    expect(await oracle.chapterLastVerse('Daniel', 4, 'aramaic')).toBe(37)
    expect(await oracle.chapterLastVerse('Daniel', 5, 'aramaic')).toBe(31)
    expect(await oracle.chapterLastVerse('Daniel', 6, 'aramaic')).toBe(28)

    // English 4 spans Hebrew 3 and 4; English 5 spans Hebrew 5 and 6:1;
    // English 6 is the tail of Hebrew 6.
    expect(recorded.map((query) => query.chapter)).toEqual([3, 4, 5, 6, 6])
    expect(recorded.every((query) => query.kind === 'chapter-last')).toBe(true)
  })
})
