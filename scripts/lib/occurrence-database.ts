/**
 * Database half of the occurrence coverage gate.
 *
 * The offline half (`occurrence-audit.ts` + `occurrence-derivation.ts`) proves
 * what a loader *would* write. This module judges what is actually stored. It is
 * separated from the CLI so the judging logic can be tested against a fake
 * reader: the connection has historically been unavailable, and untested code
 * is where the defects this gate exists for survive.
 *
 * TWO ACCESS PATHS, ONE JUDGE
 *
 * - `createPgReader` talks to Postgres through a `query` function. The SQL is
 *   built here, and the position column is per table: `greek_occurrences` stores
 *   positions in `position` (it has no `word_index` column), while
 *   `hebrew_occurrences` and `aramaic_occurrences` store them in `word_index`.
 *   A gate that queried `word_index` on the Greek table would fail with 42703
 *   before judging a single verse.
 * - `createRestReader` talks to Supabase/PostgREST through a page fetcher. A
 *   page is at most `REST_PAGE_SIZE` rows because Supabase caps every response
 *   at 1000 rows; paging stops only on a short page, so a table whose row count
 *   is an exact multiple of the page size still terminates.
 *
 * The database connection in this checkout is rejected (the pooler password is
 * stale, and its private CA is not trusted without `sslmode=no-verify`), but
 * the service-role REST key works. The CLI tries Postgres first and falls back
 * to REST, so a working access path is not discarded just because the other one
 * is broken.
 *
 * WHAT IS JUDGED
 *
 * The reports are produced by `auditOccurrenceCounts`, the same function the
 * offline half uses, so the finding kinds and the source-count rule cannot
 * drift. A source verse with no rows in the table is included as an `empty`
 * shape rather than omitted: omitting it is a false pass for a whole-verse
 * loss. A table that returns no rows at all is a failure, never a pass.
 */
import { mergeOccurrenceRows } from '../../lib/bible/occurrence-coverage'
import {
  auditOccurrenceCounts,
  shapeFromAggregate,
  type AuditVerse,
  type OccurrenceAuditReport,
  type SourceVerse,
  type VerseShape,
} from './occurrence-audit'

export type OccurrenceTable = 'greek_occurrences' | 'hebrew_occurrences' | 'aramaic_occurrences'

/**
 * The column that holds the 1-based word position in each table.
 *
 * Greek is the trap: `greek_occurrences` has `position` and no `word_index`, so
 * copying the Hebrew query is a hard SQL error. The route reads `position` for
 * Greek for the same reason.
 */
export const POSITION_COLUMN: Record<OccurrenceTable, 'position' | 'word_index'> = {
  greek_occurrences: 'position',
  hebrew_occurrences: 'word_index',
  aramaic_occurrences: 'word_index',
}

/**
 * The REST select that gives every table a `word_index` field.
 *
 * PostgREST returns a column under its own name, so Greek's `position` has to
 * be aliased or every Greek row reaches the fold as unpositioned. Keeping the
 * select here rather than inline in the CLI makes the alias testable without a
 * live Supabase client.
 */
export function restPositionSelect(
  positionColumn: 'position' | 'word_index',
): 'book,chapter,verse,word_index' | 'book,chapter,verse,word_index:position' {
  return positionColumn === 'word_index'
    ? 'book,chapter,verse,word_index'
    : 'book,chapter,verse,word_index:position'
}

/** One row of the per-verse SQL aggregate. */
export interface AggregateRow {
  book: string
  chapter: number
  verse: number
  total: number
  positioned: number
  distinct_positions: number
  first_position: number | null
  last_position: number | null
}

/** The only columns the row path needs. */
export interface PositionRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
}

export interface OccurrenceSources {
  greek: Map<string, SourceVerse>
  hebrew: Map<string, SourceVerse>
  aramaic: Map<string, SourceVerse>
}

/**
 * The two questions the judge asks of a database.
 *
 * `aggregateVerses` returns one row per verse, with the counts already reduced
 * in SQL (or in the REST reader's fold). `occurrenceRows` returns the individual
 * positions for the tables that have to be merged.
 */
export interface OccurrenceTableReader {
  aggregateVerses(table: 'greek_occurrences' | 'hebrew_occurrences'): Promise<AggregateRow[]>
  occurrenceRows(
    table: 'aramaic_occurrences' | 'hebrew_occurrences',
    books?: readonly string[],
  ): Promise<PositionRow[]>
}

export interface DatabaseAuditResult {
  reports: OccurrenceAuditReport[]
  /** Problems that make the database pass a failure (empty table, query error). */
  failures: string[]
  /** Non-fatal notes, e.g. a source verse with no rows is reported as a finding. */
  warnings: string[]
}

export type PgQuery = <T>(sql: string, values?: unknown[]) => Promise<{ rows: T[] }>

function aggregateSql(table: 'greek_occurrences' | 'hebrew_occurrences'): string {
  const column = POSITION_COLUMN[table]
  return `
        select book, chapter, verse,
               count(*)::int as total,
               count(${column})::int as positioned,
               count(distinct ${column})::int as distinct_positions,
               min(${column})::int as first_position,
               max(${column})::int as last_position
          from ${table}
         group by book, chapter, verse
         order by book, chapter, verse`
}

function rowSql(table: 'aramaic_occurrences' | 'hebrew_occurrences', filtered: boolean): string {
  const column = POSITION_COLUMN[table]
  return `select book, chapter, verse, ${column} as word_index
            from ${table}
           ${filtered ? 'where book = any($1::text[])' : ''}
           order by book, chapter, verse, ${column}, id`
}

/** A Postgres-backed reader. The caller owns the connection. */
export function createPgReader(query: PgQuery): OccurrenceTableReader {
  return {
    async aggregateVerses(table) {
      const { rows } = await query<AggregateRow>(aggregateSql(table))
      return rows.map(normalizeAggregate)
    },
    async occurrenceRows(table, books) {
      const filtered = table === 'hebrew_occurrences' && !!books && books.length > 0
      const { rows } = await query<PositionRow>(rowSql(table, filtered), filtered ? [books] : undefined)
      return rows.map(normalizePositionRow)
    },
  }
}

/** Supabase's PostgREST response cap; a request for more still returns at most this. */
export const REST_PAGE_SIZE = 1000

export interface RestPageRequest {
  table: OccurrenceTable
  /** Read from `POSITION_COLUMN` so the caller cannot select the wrong column. */
  positionColumn: 'position' | 'word_index'
  from: number
  to: number
  books?: readonly string[]
}

export type RestPageFetcher = (request: RestPageRequest) => Promise<PositionRow[]>

/**
 * A Supabase/PostgREST-backed reader.
 *
 * The page fetcher is injected rather than importing `@supabase/supabase-js`
 * here: the paging contract is what needs proving, and a fake fetcher can
 * return a 1000-row page followed by a short one without a network.
 */
export function createRestReader(fetchPage: RestPageFetcher): OccurrenceTableReader {
  async function collect(
    table: OccurrenceTable,
    books?: readonly string[],
  ): Promise<PositionRow[]> {
    const rows: PositionRow[] = []
    let from = 0
    for (;;) {
      const page = await fetchPage({
        table,
        positionColumn: POSITION_COLUMN[table],
        from,
        to: from + REST_PAGE_SIZE - 1,
        ...(books && books.length > 0 ? { books } : {}),
      })
      if (page.length > REST_PAGE_SIZE) {
        throw new Error(
          `${table}: page ${from}-${from + REST_PAGE_SIZE - 1} returned ${page.length} rows, ` +
            `more than the ${REST_PAGE_SIZE}-row page size`,
        )
      }
      rows.push(...page.map(normalizePositionRow))
      // A short page is the end. A zero-row page also ends, so an empty table
      // is reported by the caller instead of looping forever.
      if (page.length < REST_PAGE_SIZE) break
      from += REST_PAGE_SIZE
    }
    return rows
  }

  return {
    async aggregateVerses(table) {
      const rows = await collect(table)
      const byVerse = new Map<string, {
        book: string
        chapter: number
        verse: number
        total: number
        positioned: number
        positions: Set<number>
      }>()
      for (const row of rows) {
        const key = keyOf(row.book, row.chapter, row.verse)
        let entry = byVerse.get(key)
        if (!entry) {
          entry = { book: row.book, chapter: row.chapter, verse: row.verse, total: 0, positioned: 0, positions: new Set() }
          byVerse.set(key, entry)
        }
        entry.total += 1
        if (usablePosition(row.word_index)) {
          entry.positioned += 1
          entry.positions.add(row.word_index)
        }
      }
      return [...byVerse.values()]
        .sort((left, right) => left.book.localeCompare(right.book) || left.chapter - right.chapter || left.verse - right.verse)
        .map((entry) => {
          const positions = [...entry.positions]
          return {
            book: entry.book,
            chapter: entry.chapter,
            verse: entry.verse,
            total: entry.total,
            positioned: entry.positioned,
            distinct_positions: entry.positions.size,
            first_position: positions.length ? Math.min(...positions) : null,
            last_position: positions.length ? Math.max(...positions) : null,
          }
        })
    },
    async occurrenceRows(table, books) {
      return collect(table, books)
    },
  }
}

/** Judge the stored tables with the same rules as the derived rows. */
export async function judgeDatabaseOccurrences(
  reader: OccurrenceTableReader,
  sources: OccurrenceSources,
): Promise<DatabaseAuditResult> {
  const reports: OccurrenceAuditReport[] = []
  const failures: string[] = []
  const warnings: string[] = []

  for (const [table, language] of [
    ['greek_occurrences', 'greek'],
    ['hebrew_occurrences', 'hebrew'],
  ] as const) {
    const aggregates = await reader.aggregateVerses(table)
    const source = language === 'greek' ? sources.greek : sources.hebrew
    if (aggregates.length === 0) {
      failures.push(`database table ${table} returned no verses; ${language} was NOT checked`)
    }

    const byKey = new Map<string, AggregateRow>()
    for (const row of aggregates) byKey.set(keyOf(row.book, row.chapter, row.verse), row)

    const verses: AuditVerse[] = aggregates.map((row) => ({
      book: row.book,
      chapter: row.chapter,
      verse: row.verse,
      shape: shapeOfAggregate(row),
      source: source.get(keyOf(row.book, row.chapter, row.verse)) ?? null,
    }))

    // A source verse with no rows is a whole-verse loss. Omitting it from the
    // input would make the table look complete, which is the false green this
    // gate exists to prevent. Include it as an empty shape and let the shared
    // classifier report `empty`.
    const missing = [...source.keys()].filter((key) => !byKey.has(key))
    for (const key of missing) {
      const { book, chapter, verse } = splitKey(key)
      verses.push({
        book,
        chapter,
        verse,
        shape: emptyShape(),
        source: source.get(key) ?? null,
      })
    }
    if (missing.length > 0) {
      warnings.push(
        `${table}: ${missing.length} source verse(s) have no rows at all (first: ${missing
          .slice(0, 5)
          .join(', ')}); each is reported as an empty verse, not a pass`,
      )
    }

    reports.push(auditOccurrenceCounts(verses, { language, scope: 'database' }))
  }

  reports.push(await judgeDatabaseAramaic(reader, sources.aramaic, failures, warnings))
  return { reports, failures, warnings }
}

async function judgeDatabaseAramaic(
  reader: OccurrenceTableReader,
  source: Map<string, SourceVerse>,
  failures: string[],
  warnings: string[],
): Promise<OccurrenceAuditReport> {
  const aramaic = await reader.occurrenceRows('aramaic_occurrences')
  if (aramaic.length === 0) {
    failures.push('database table aramaic_occurrences returned no rows; aramaic was NOT checked')
  }

  // Query the companion for every book either side mentions. The source side
  // matters: a verse with zero Aramaic rows must still be judged against the
  // Hebrew rows the reader would serve.
  const books = new Set<string>()
  for (const row of aramaic) books.add(row.book)
  for (const key of source.keys()) books.add(splitKey(key).book)

  const hebrew = books.size
    ? await reader.occurrenceRows('hebrew_occurrences', [...books])
    : []

  const aramaicByVerse = groupRows(aramaic)
  const hebrewByVerse = groupRows(hebrew)

  const keys = new Set<string>([...aramaicByVerse.keys(), ...source.keys()])
  const verses: AuditVerse[] = []
  for (const key of keys) {
    const { book, chapter, verse } = splitKey(key)
    const rows = aramaicByVerse.get(key) ?? []
    const primary = rows.filter((row) => usablePosition(row.word_index))
    const companion = hebrewByVerse.get(key) ?? []

    // The merge drops unpositioned and duplicate rows by construction (a map
    // keyed by position), so count what it hid and put it back into the shape.
    // Otherwise the very rows this check exists for would disappear silently.
    const duplicateExtra = primary.length - new Set(primary.map((row) => row.word_index)).size
    const unpositioned = rows.length - primary.length
    const merged = mergeOccurrenceRows(primary, companion)
    const positions = merged.map((entry) => entry.position)

    verses.push({
      book,
      chapter,
      verse,
      shape: {
        total: merged.length + unpositioned + duplicateExtra,
        positioned: merged.length + duplicateExtra,
        distinct: merged.length,
        first: positions.length ? Math.min(...positions) : null,
        last: positions.length ? Math.max(...positions) : null,
        backfilled: merged.filter((entry) => entry.origin === 'backfill').length,
      },
      source: source.get(key) ?? null,
    })
  }

  if (verses.length === 0) {
    warnings.push('aramaic: the source and the table both held no Aramaic verse; nothing to judge')
  }

  return auditOccurrenceCounts(verses, { language: 'aramaic', scope: 'database' })
}

function shapeOfAggregate(row: AggregateRow): VerseShape {
  return shapeFromAggregate({
    total: Number(row.total),
    positioned: Number(row.positioned),
    distinct: Number(row.distinct_positions),
    first: row.first_position === null ? null : Number(row.first_position),
    last: row.last_position === null ? null : Number(row.last_position),
  })
}

function emptyShape(): VerseShape {
  return { total: 0, positioned: 0, distinct: 0, first: null, last: null }
}

function normalizeAggregate(row: AggregateRow): AggregateRow {
  return {
    book: row.book,
    chapter: Number(row.chapter),
    verse: Number(row.verse),
    total: Number(row.total),
    positioned: Number(row.positioned),
    distinct_positions: Number(row.distinct_positions),
    first_position: row.first_position === null ? null : Number(row.first_position),
    last_position: row.last_position === null ? null : Number(row.last_position),
  }
}

function normalizePositionRow(row: PositionRow): PositionRow {
  return {
    book: row.book,
    chapter: Number(row.chapter),
    verse: Number(row.verse),
    word_index: row.word_index === null ? null : Number(row.word_index),
  }
}

function groupRows(rows: ReadonlyArray<PositionRow>): Map<string, PositionRow[]> {
  const byVerse = new Map<string, PositionRow[]>()
  for (const row of rows) {
    const key = keyOf(row.book, row.chapter, row.verse)
    byVerse.set(key, [...(byVerse.get(key) ?? []), row])
  }
  return byVerse
}

function usablePosition(value: number | null): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1
}

function keyOf(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

function splitKey(key: string): { book: string; chapter: number; verse: number } {
  const [book, chapter, verse] = key.split('|')
  return { book, chapter: Number(chapter), verse: Number(verse) }
}
