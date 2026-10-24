import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for the health endpoint.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * Upper bound on the book walk. Both corpora together contain far fewer books;
 * the cap only exists so a data or schema anomaly cannot turn the health check
 * into an unbounded loop. Reaching it marks the list partial.
 */
const BOOK_LIST_CAP = 100

/**
 * How long a coverage snapshot is trusted. Corpus coverage changes only when an
 * ingest runs, so minutes-old numbers are still true; a shorter TTL would only
 * move the cost back onto the database without making the answer better.
 */
const COVERAGE_TTL_MS = 5 * 60 * 1000

/**
 * WHY THIS CACHE EXISTS — do not delete it as a premature optimisation.
 *
 * This route is an unauthenticated GET, and uptime monitors poll it every 30-60
 * seconds. Covering the corpus honestly costs one indexed query per book
 * (~27 Greek + ~39 Hebrew) plus two exact COUNT scans over ~141k and ~305k
 * rows. Uncached, a single cheap GET amplifies into ~68 round trips and two
 * full counts, repeatable without limit by anyone who can reach the URL: a
 * denial-of-service shape, and a bill on a metered database. The data behind it
 * is ingest-time data, so it is cached for `COVERAGE_TTL_MS` and the cost is
 * paid at most once per TTL per process.
 *
 * The snapshot is deliberately one object: `truncated` describes the list it
 * ships with, so caching them separately could pair a full list with a stale
 * flag or vice versa. Only a fully successful snapshot is stored; a failed walk
 * or count is served once and left uncached so the next caller retries.
 */
let cachedCoverage: CachedCoverage | null = null
/** Collapses a burst of concurrent misses into one walk instead of one walk each. */
let inFlightCoverage: Promise<CoverageRefresh> | null = null

interface BookList {
  books: string[]
  truncated: boolean
  /** The walk stopped on a query error, so this list is a transient failure. */
  failed: boolean
}

interface CorpusCoverage {
  ready: boolean
  total: number
  books: string[]
  truncated: boolean
}

interface CachedCoverage {
  greek: CorpusCoverage
  hebrew: CorpusCoverage
  expiresAt: number
}

interface CoverageRefresh {
  greek: CorpusCoverage
  hebrew: CorpusCoverage
  /** False when any part of the snapshot came from an error; never cached. */
  cacheable: boolean
}

/**
 * The slice of the Supabase query builder this walk uses. Annotating it breaks
 * the PostgREST builder's self-referential generics at this call site, so the
 * cursor chain stays checkable without reaching for `any`.
 */
interface BookBatchQuery {
  gt(column: string, value: string): BookBatchQuery
  order(column: string, options: { ascending: boolean }): BookBatchQuery
  limit(count: number): PromiseLike<{ data: Array<{ book?: unknown }> | null; error: unknown }>
}

/**
 * PostgREST cannot `SELECT DISTINCT`, and there is no RPC or view over the
 * occurrence tables, so a fixed-size sample under-reports coverage: 2,000
 * unordered rows can all come from one book, which is how this endpoint came to
 * claim a single Greek and a single Hebrew book while production holds 27 and
 * 39. Walk the `(book, chapter, verse)` index instead — each query asks for the
 * first row ordered by `book` after the previous book, so it is one round trip
 * per book and never reads a book twice. The final empty query is what proves
 * the walk reached the end. An error mid-walk leaves the list partial, which is
 * why the flag exists.
 */
async function listAvailableBooks(
  table: 'greek_occurrences' | 'hebrew_occurrences',
): Promise<BookList> {
  const books: string[] = []
  let cursor: string | null = null

  while (books.length < BOOK_LIST_CAP) {
    const first: BookBatchQuery = supabase.from(table).select('book')
    const filtered = cursor === null ? first : first.gt('book', cursor)
    const { data, error } = await filtered.order('book', { ascending: true }).limit(1)

    if (error) {
      // Partial *and* a failure: the caller reports `truncated: true` and does
      // not cache it, or a broken walk would be served as coverage for a TTL.
      return { books, truncated: true, failed: true }
    }

    // Explicit `unknown` breaks the inference cycle the walk creates between
    // `cursor` and `data` across loop iterations.
    const next: unknown = data?.[0]?.book
    if (typeof next !== 'string' || next.length === 0) break

    books.push(next)
    cursor = next
  }

  // Hitting the cap also means "not the whole corpus", but it is a stable
  // answer about anomalous data rather than a transient failure, so it may be
  // cached as long as it carries `truncated: true`.
  return { books, truncated: books.length >= BOOK_LIST_CAP, failed: false }
}

/**
 * The two exact counts are full scans, but they are paid once per TTL rather
 * than once per request. Keeping them exact matters: `total` is a coverage
 * claim, and a planner estimate (`count: 'planned'`) would be a number that
 * looks exact while being merely approximate. If a scan ever becomes a real
 * cost, that is the trade to revisit — with the estimate labelled as such.
 */
async function refreshCoverage(): Promise<CoverageRefresh> {
  try {
    const [
      { count: greekCount, error: greekCountError },
      { count: hebrewCount, error: hebrewCountError },
    ] = await Promise.all([
      supabase.from('greek_occurrences').select('id', { count: 'exact', head: true }),
      supabase.from('hebrew_occurrences').select('id', { count: 'exact', head: true }),
    ])

    // The two walks are independent, so they run concurrently; each is still
    // sequential internally because each query seeds the next cursor.
    const [greekBooks, hebrewBooks] = await Promise.all([
      listAvailableBooks('greek_occurrences'),
      listAvailableBooks('hebrew_occurrences'),
    ])

    return {
      greek: {
        ready: !greekCountError && !greekBooks.failed,
        total: greekCount ?? 0,
        books: greekBooks.books,
        truncated: greekBooks.truncated,
      },
      hebrew: {
        ready: !hebrewCountError && !hebrewBooks.failed,
        total: hebrewCount ?? 0,
        books: hebrewBooks.books,
        truncated: hebrewBooks.truncated,
      },
      cacheable:
        !greekCountError && !hebrewCountError && !greekBooks.failed && !hebrewBooks.failed,
    }
  } catch (error) {
    // A health endpoint must answer, not throw. Fail closed: no books, and the
    // truncation flag says the list is not complete.
    console.error('Health coverage lookup failed:', error)
    const unready: CorpusCoverage = { ready: false, total: 0, books: [], truncated: true }
    return { greek: unready, hebrew: unready, cacheable: false }
  }
}

async function getCoverage(): Promise<CoverageRefresh> {
  if (cachedCoverage && Date.now() < cachedCoverage.expiresAt) {
    return {
      greek: cachedCoverage.greek,
      hebrew: cachedCoverage.hebrew,
      cacheable: true,
    }
  }

  if (inFlightCoverage) return inFlightCoverage

  const refresh = refreshCoverage()
    .then((result) => {
      if (result.cacheable) {
        cachedCoverage = {
          greek: result.greek,
          hebrew: result.hebrew,
          // TTL starts when the data is read, not when the request arrived.
          expiresAt: Date.now() + COVERAGE_TTL_MS,
        }
      }
      return result
    })
    .finally(() => {
      inFlightCoverage = null
    })

  inFlightCoverage = refresh
  return refresh
}

export async function GET() {
  // `status` and `timestamp` are deliberately outside the cache: a liveness
  // probe must see the moment of this response, not the moment the coverage
  // snapshot was built. Only the expensive corpus facts are reused.
  const coverage = await getCoverage()
  const timestamp = new Date().toISOString()

  const response = {
    status: 'healthy',
    timestamp,
    greek_occurrences: {
      ready: coverage.greek.ready,
      total: coverage.greek.total,
      available_books: coverage.greek.books,
      // A partial list is never presented as complete: consumers must check
      // this flag before treating `available_books` as the corpus coverage.
      available_books_truncated: coverage.greek.truncated,
    },
    hebrew_occurrences: {
      ready: coverage.hebrew.ready,
      total: coverage.hebrew.total,
      available_books: coverage.hebrew.books,
      available_books_truncated: coverage.hebrew.truncated,
    },
  }

  return NextResponse.json(response)
}
