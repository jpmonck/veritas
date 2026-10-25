/**
 * Bounds and failure behaviour of the oracle's read-through caches.
 *
 * Every cached-translation read now asks the oracle for one verse per row, so
 * an unbounded `verseCache` grows towards the 30,808 distinct verses in the
 * occurrence tables (~220 MB at ~7 KB each). These tests pin the three rules
 * the bounded cache relies on:
 *
 *  1. an LRU cap, not FIFO: a recently used verse survives a new insert;
 *  2. an in-flight promise is never evicted, so concurrent callers for one
 *     verse coalesce into one query;
 *  3. a rejected load is dropped, so a transient database error does not
 *     poison that verse for the life of the process.
 *
 * The cache limits are injectable, which keeps the tests at three or four
 * entries instead of a thousand. The client is a controllable fake so the
 * suite stays offline (`tests/setup.ts` disables fetch).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

import { SupabaseClaimOracle } from '@/lib/verification/oracle'

type Table = 'greek_occurrences' | 'hebrew_occurrences' | 'aramaic_occurrences'

interface StoredRow {
  book: string
  chapter: number
  verse: number
  position?: number
  word_index?: number | null
  form: string
  text_base?: 'na' | 'tr'
  greek_words?: Record<string, unknown>
}

interface QueryResult {
  data: unknown[] | null
  error: { message: string } | null
}

interface RecordedQuery {
  table: Table
  book: string
  chapter: number
  verse?: number
}

/**
 * The slice of the PostgREST builder the oracle uses. `run` resolves as a
 * thenable, waits on a shared gate while one is installed (to hold loads in
 * flight), and consumes a queued failure before reading rows.
 */
class FakeQuery implements PromiseLike<QueryResult> {
  private readonly filters = new Map<string, unknown>()
  private readonly notNullColumns = new Set<string>()
  private orderBy = 'position'
  private ascending = true
  private limitCount: number | null = null
  private recordedOnce = false

  constructor(
    private readonly table: Table,
    private readonly rows: StoredRow[],
    private readonly recorded: RecordedQuery[],
    private readonly nextFailure: () => string | undefined,
    private readonly currentGate: () => Promise<void> | null,
  ) {}

  select(): this {
    return this
  }

  eq(column: string, value: unknown): this {
    this.filters.set(column, value)
    return this
  }

  not(column: string, operator: string, value: unknown): this {
    if (operator === 'is' && value === null) this.notNullColumns.add(column)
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

  private async run(): Promise<QueryResult> {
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
      })
    }
    const gate = this.currentGate()
    if (gate) await gate
    const failure = this.nextFailure()
    if (failure) return { data: null, error: { message: failure } }
    const matches = this.rows.filter(
      (row) =>
        [...this.filters].every(
          ([column, value]) => (row as unknown as Record<string, unknown>)[column] === value,
        ) &&
        [...this.notNullColumns].every(
          (column) => (row as unknown as Record<string, unknown>)[column] != null,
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
    return this.run().then(onfulfilled, onrejected)
  }
}

function createFakeClient(tables: Partial<Record<Table, StoredRow[]>> = {}) {
  const recorded: RecordedQuery[] = []
  const failures: string[] = []
  let gate: Promise<void> | null = null

  const client = {
    from(table: Table) {
      return {
        select: () =>
          new FakeQuery(
            table,
            tables[table] ?? [],
            recorded,
            () => failures.shift(),
            () => gate,
          ),
      }
    },
  }

  return {
    client: client as unknown as SupabaseClient,
    recorded,
    failNext(message: string): void {
      failures.push(message)
    },
    /** Hold every query that starts from now until the returned function runs. */
    hold(): () => void {
      let release!: () => void
      gate = new Promise<void>((resolve) => {
        release = resolve
      })
      return () => {
        gate = null
        release()
      }
    },
    verseQueries(): RecordedQuery[] {
      return recorded.filter((query) => typeof query.verse === 'number')
    },
    chapterQueries(): RecordedQuery[] {
      return recorded.filter((query) => typeof query.verse !== 'number')
    },
  }
}

function greekRow(book: string, chapter: number, verse: number, position: number): StoredRow {
  const form = `${book.toLowerCase()}-${chapter}-${verse}-${position}`
  return {
    book,
    chapter,
    verse,
    position,
    form,
    text_base: 'na',
    greek_words: { lemma: form, strongs_number: `G${position}` },
  }
}

describe('SupabaseClaimOracle verse cache bounds', () => {
  it('evicts the least recently used settled verse, not the oldest inserted', async () => {
    const fake = createFakeClient({
      greek_occurrences: [
        greekRow('John', 1, 1, 1),
        greekRow('John', 1, 2, 1),
        greekRow('John', 1, 3, 1),
      ],
    })
    const oracle = new SupabaseClaimOracle(fake.client, { verse: 2 })

    await oracle.verse('John', 1, 1, 'greek')
    await oracle.verse('John', 1, 2, 'greek')
    // Touch verse 1 so verse 2 becomes the least recently used entry; a FIFO
    // cache would evict verse 1 here instead.
    await oracle.verse('John', 1, 1, 'greek')
    await oracle.verse('John', 1, 3, 'greek')

    // Verse 1 is still cached; verse 2 was evicted and is read again.
    await oracle.verse('John', 1, 1, 'greek')
    await oracle.verse('John', 1, 2, 'greek')

    expect(fake.verseQueries().map((query) => query.verse)).toEqual([1, 2, 3, 2])
  })

  it('never evicts an in-flight promise, so concurrent callers share one query', async () => {
    const fake = createFakeClient({
      greek_occurrences: [
        greekRow('John', 1, 1, 1),
        greekRow('John', 1, 2, 1),
        greekRow('John', 1, 3, 1),
      ],
    })
    const oracle = new SupabaseClaimOracle(fake.client, { verse: 2 })
    const release = fake.hold()

    const first = oracle.verse('John', 1, 1, 'greek')
    const second = oracle.verse('John', 1, 2, 'greek')
    const third = oracle.verse('John', 1, 3, 'greek')
    // Three unsettled entries against a limit of two. Evicting any of them
    // would make this fourth call issue a second query for verse 1.
    const repeat = oracle.verse('John', 1, 1, 'greek')

    // `await` on the fake thenable starts each query on a microtask; give the
    // three loads a turn to reach the held query before reading the log.
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(fake.verseQueries()).toHaveLength(3)

    release()
    const results = await Promise.all([first, second, third, repeat])

    expect(results.map((evidence) => evidence?.tokens[0]?.form)).toEqual([
      'john-1-1-1',
      'john-1-2-1',
      'john-1-3-1',
      'john-1-1-1',
    ])
    expect(fake.verseQueries().map((query) => query.verse)).toEqual([1, 2, 3])
  })

  it('drops a rejected verse load so the next call retries', async () => {
    const fake = createFakeClient({ greek_occurrences: [greekRow('John', 1, 1, 1)] })
    const oracle = new SupabaseClaimOracle(fake.client)
    fake.failNext('connection reset')

    await expect(oracle.verse('John', 1, 1, 'greek')).rejects.toThrow(/greek_occurrences: connection reset/)
    const evidence = await oracle.verse('John', 1, 1, 'greek')

    expect(evidence?.tokens.map((token) => token.form)).toEqual(['john-1-1-1'])
    expect(fake.verseQueries()).toHaveLength(2)
  })
})

describe('SupabaseClaimOracle chapter cache bounds', () => {
  it('applies the same LRU bound to chapter lookups', async () => {
    const fake = createFakeClient({
      greek_occurrences: [greekRow('John', 1, 5, 1), greekRow('John', 2, 3, 1)],
    })
    const oracle = new SupabaseClaimOracle(fake.client, { chapter: 1 })

    expect(await oracle.chapterLastVerse('John', 1, 'greek')).toBe(5)
    expect(await oracle.chapterLastVerse('John', 2, 'greek')).toBe(3)
    // Chapter 1 was the only entry and the new insert evicted it.
    expect(await oracle.chapterLastVerse('John', 1, 'greek')).toBe(5)

    expect(fake.chapterQueries().map((query) => query.chapter)).toEqual([1, 2, 1])
  })

  it('drops a rejected chapter load so the next call retries', async () => {
    const fake = createFakeClient({ greek_occurrences: [greekRow('John', 1, 3, 1)] })
    const oracle = new SupabaseClaimOracle(fake.client)
    fake.failNext('connection reset')

    await expect(oracle.chapterLastVerse('John', 1, 'greek')).rejects.toThrow(/connection reset/)
    expect(await oracle.chapterLastVerse('John', 1, 'greek')).toBe(3)

    expect(fake.chapterQueries()).toHaveLength(2)
  })
})
