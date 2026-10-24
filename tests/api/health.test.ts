import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The health endpoint's book list is its claim about corpus coverage. It used
 * to read 2,000 unordered rows per table, which reported a single book per
 * language. These tests pin the replacement: walk the books, never present a
 * partial list as complete, and serve the expensive part from a TTL cache so a
 * 30-second uptime poll cannot turn one GET into ~68 queries plus two full
 * counts.
 *
 * Every test loads a fresh copy of the route module (`vi.resetModules`), which
 * is also how the module-level cache is reset between tests. Time is faked for
 * `Date` only: the route reads `Date.now()` for the TTL, but faking timers
 * wholesale would also stall the promise-based fake client.
 */

interface Corpus {
  greek: string[]
  hebrew: string[]
  greekTotal: number
  hebrewTotal: number
  failBooks: boolean
  failCounts: boolean
}

const corpus = vi.hoisted<Corpus>(() => ({
  greek: [],
  hebrew: [],
  greekTotal: 0,
  hebrewTotal: 0,
  failBooks: false,
  failCounts: false,
}))

/** One increment per round trip, so the cost of a call is directly assertable. */
const queries = vi.hoisted(() => ({ count: 0, books: 0 }))

vi.mock('@supabase/supabase-js', () => {
  type Table = 'greek_occurrences' | 'hebrew_occurrences'

  const makeTable = (table: Table) => {
    let headOnly = false
    let cursor: string | null = null
    let executed = false
    const books = () => (table === 'greek_occurrences' ? corpus.greek : corpus.hebrew)
    const total = () => (table === 'greek_occurrences' ? corpus.greekTotal : corpus.hebrewTotal)

    const resolve = () => {
      if (headOnly) {
        return corpus.failCounts
          ? { count: null, error: { message: 'count unavailable' }, data: null }
          : { count: total(), error: null, data: null }
      }
      if (corpus.failBooks) {
        return { count: null, error: { message: 'books unavailable' }, data: null }
      }
      const remaining = books().filter((book) => cursor === null || book > cursor)
      const data = remaining.length > 0 ? [{ book: remaining[0] }] : []
      return { count: null, error: null, data }
    }

    const builder = {
      select(_columns: string, options?: { count?: string; head?: boolean }) {
        if (options?.head) headOnly = true
        return builder
      },
      gt(_column: string, value: string) {
        cursor = value
        return builder
      },
      order(_column: string, _options?: { ascending?: boolean }) {
        return builder
      },
      limit(_count: number) {
        return builder
      },
      then<TResult1 = unknown, TResult2 = never>(
        onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
      ): Promise<TResult1 | TResult2> {
        if (!executed) {
          executed = true
          if (headOnly) queries.count += 1
          else queries.books += 1
        }
        return Promise.resolve(resolve()).then(onfulfilled, onrejected)
      },
    }

    return builder
  }

  return {
    createClient: () => ({
      from: (table: Table) => makeTable(table),
    }),
  }
})

type HealthRoute = typeof import('@/app/api/health/route')

/** A fresh module means a fresh cache and a fresh in-flight promise. */
async function loadRoute(): Promise<HealthRoute> {
  vi.resetModules()
  return import('@/app/api/health/route')
}

const GREEK_BOOKS = [
  '1 Corinthians',
  '1 John',
  '1 Peter',
  '1 Thessalonians',
  '1 Timothy',
  '2 Corinthians',
  '2 John',
  '2 Peter',
  '2 Thessalonians',
  '2 Timothy',
  '3 John',
  'Acts',
  'Colossians',
  'Ephesians',
  'Galatians',
  'Hebrews',
  'James',
  'Jude',
  'Luke',
  'Mark',
  'Matthew',
  'Philemon',
  'Philippians',
  'Revelation',
  'Romans',
  'Titus',
  'John',
].sort()

const HEBREW_BOOKS = [
  '1 Chronicles',
  '1 Kings',
  '1 Samuel',
  '2 Chronicles',
  '2 Kings',
  '2 Samuel',
  'Amos',
  'Daniel',
  'Deuteronomy',
  'Ecclesiastes',
  'Esther',
  'Exodus',
  'Ezekiel',
  'Ezra',
  'Genesis',
  'Habakkuk',
  'Haggai',
  'Hosea',
  'Isaiah',
  'Jeremiah',
  'Job',
  'Joel',
  'Jonah',
  'Joshua',
  'Judges',
  'Lamentations',
  'Leviticus',
  'Malachi',
  'Micah',
  'Nahum',
  'Nehemiah',
  'Numbers',
  'Obadiah',
  'Proverbs',
  'Psalms',
  'Ruth',
  'Song of Solomon',
  'Zechariah',
  'Zephaniah',
].sort()

/**
 * One walk per table costs one query per book plus one terminating empty query
 * that proves the walk reached the end.
 */
const BOOK_QUERIES_PER_WALK = GREEK_BOOKS.length + HEBREW_BOOKS.length + 2
const START = new Date('2026-10-24T00:00:00.000Z')
const TTL_MS = 5 * 60 * 1000

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: START })
  corpus.greek = [...GREEK_BOOKS]
  corpus.hebrew = [...HEBREW_BOOKS]
  corpus.greekTotal = 137_779
  corpus.hebrewTotal = 305_466
  corpus.failBooks = false
  corpus.failCounts = false
  queries.count = 0
  queries.books = 0
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GET /api/health coverage', () => {
  it('lists every distinct book and reports the exact totals', async () => {
    const { GET } = await loadRoute()

    const body = await (await GET()).json()

    expect(body.status).toBe('healthy')
    expect(body.greek_occurrences.total).toBe(137_779)
    expect(body.hebrew_occurrences.total).toBe(305_466)
    expect(body.greek_occurrences.available_books).toEqual(GREEK_BOOKS)
    expect(body.hebrew_occurrences.available_books).toEqual(HEBREW_BOOKS)
    expect(body.greek_occurrences.available_books_truncated).toBe(false)
    expect(body.hebrew_occurrences.available_books_truncated).toBe(false)
    expect(body.greek_occurrences.ready).toBe(true)
    expect(body.hebrew_occurrences.ready).toBe(true)
    expect(queries.books).toBe(BOOK_QUERIES_PER_WALK)
    expect(queries.count).toBe(2)
  })

  it('marks the list truncated when the book walk hits its cap', async () => {
    corpus.greek = Array.from({ length: 120 }, (_, index) => `Test ${String(index).padStart(3, '0')}`)
    const { GET } = await loadRoute()

    const body = await (await GET()).json()

    expect(body.greek_occurrences.available_books_truncated).toBe(true)
    expect(body.greek_occurrences.available_books.length).toBe(100)
  })

  it('marks the list truncated when a book query fails mid-walk', async () => {
    corpus.failBooks = true
    const { GET } = await loadRoute()

    const body = await (await GET()).json()

    expect(body.greek_occurrences.available_books).toEqual([])
    expect(body.greek_occurrences.available_books_truncated).toBe(true)
    expect(body.hebrew_occurrences.available_books_truncated).toBe(true)
    expect(body.greek_occurrences.ready).toBe(false)
  })

  it('does not cache a failed walk, so the next caller retries it', async () => {
    corpus.failBooks = true
    const { GET } = await loadRoute()

    const failed = await (await GET()).json()
    expect(failed.greek_occurrences.available_books_truncated).toBe(true)

    corpus.failBooks = false
    const retried = await (await GET()).json()

    expect(retried.greek_occurrences.available_books).toEqual(GREEK_BOOKS)
    expect(retried.greek_occurrences.available_books_truncated).toBe(false)
    expect(queries.books).toBeGreaterThan(2)
  })

  it('does not cache a failed count as a healthy answer', async () => {
    corpus.failCounts = true
    const { GET } = await loadRoute()

    const failed = await (await GET()).json()
    expect(failed.greek_occurrences.ready).toBe(false)
    expect(failed.hebrew_occurrences.ready).toBe(false)

    corpus.failCounts = false
    const retried = await (await GET()).json()

    expect(retried.greek_occurrences.ready).toBe(true)
    expect(retried.greek_occurrences.total).toBe(137_779)
  })

  it('serves a second call inside the TTL without touching the database', async () => {
    const { GET } = await loadRoute()
    await GET()

    const firstCost = { ...queries }
    vi.setSystemTime(new Date(START.getTime() + 30_000))
    const body = await (await GET()).json()

    expect(queries).toEqual(firstCost)
    expect(body.greek_occurrences.available_books).toEqual(GREEK_BOOKS)
    expect(body.hebrew_occurrences.total).toBe(305_466)
  })

  it('refreshes the coverage after the TTL expires', async () => {
    const { GET } = await loadRoute()
    await GET()

    // An ingest that lands after the first snapshot has to become visible once
    // the TTL elapses; otherwise coverage would be frozen for the process's
    // lifetime.
    corpus.greek = [...GREEK_BOOKS, 'Zzz'].sort()
    vi.setSystemTime(new Date(START.getTime() + TTL_MS + 1_000))

    const body = await (await GET()).json()

    expect(body.greek_occurrences.available_books).toContain('Zzz')
    // The second walk sees one more Greek book, so it costs one more query.
    expect(queries.books).toBeGreaterThan(BOOK_QUERIES_PER_WALK)
    expect(queries.count).toBe(4)
  })

  it('advances timestamp while the coverage payload stays cached', async () => {
    const { GET } = await loadRoute()
    const first = await (await GET()).json()

    vi.setSystemTime(new Date(START.getTime() + 10_000))
    const second = await (await GET()).json()

    expect(second.timestamp).not.toBe(first.timestamp)
    expect(queries.books).toBe(BOOK_QUERIES_PER_WALK)
    expect(queries.count).toBe(2)
  })

  it('collapses concurrent misses into one walk', async () => {
    const { GET } = await loadRoute()

    const [a, b] = await Promise.all([GET(), GET()])
    await a.json()
    await b.json()

    expect(queries.books).toBe(BOOK_QUERIES_PER_WALK)
    expect(queries.count).toBe(2)
  })
})
