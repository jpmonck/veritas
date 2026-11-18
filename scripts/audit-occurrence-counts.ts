/**
 * Coverage gate for the stored original-language occurrence rows.
 *
 * Run: npm run audit:occurrences
 *
 * WHAT IT ASKS
 *
 * For every verse of `greek_occurrences`, `hebrew_occurrences` and
 * `aramaic_occurrences`: is the positioned `word_index` run contiguous, does it
 * start at 1, and does its length equal the number of words the source text
 * has? A run can be contiguous and still be short — Daniel 2:12 stored 1..12
 * for a 15-word verse and Ezra 4:9 stored 7 of 17 — so the count against the
 * source, not contiguity, is what catches the truncation.
 *
 * WHERE THE ROWS COME FROM
 *
 * The tables need credentials, so by default this gate re-derives the rows the
 * importers write from the corpora already in the repository and audits those.
 * That is not a weaker question: production's short runs were written by a
 * loader, so a derivation that emits a short run must fail before the loader
 * runs. The derivation reuses the importers' own parsers
 * (`scripts/lib/scripture-text.ts`, `scripts/lib/wlc-word-forms.ts`,
 * `scripts/load-stepbible-greek.ts`) and reports exactly which corpus verse
 * would be short, with both counts.
 *
 * `--lexicon` asks a different question: how complete the stored lexicon data
 * is (rows with a Strong's number, a real definition, a positioned word index,
 * and verses whose positions are not a contiguous 1..N run). That measurement
 * has no corpus half; it counts stored rows only, and the run fails loudly
 * when no database is exported instead of estimating. It lives in
 * `scripts/lib/lexicon-completeness.ts`.
 *
 * Export AUDIT_DATABASE_URL / DATABASE_URL / SUPABASE_DB_URL /
 * POSTGRES_URL_NON_POOLING / POSTGRES_URL to audit the tables themselves with
 * the same judging code, or export
 * NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY to audit them through the Supabase REST API. The
 * two paths are interchangeable; Postgres is tried first and REST is used when
 * the connection is rejected (this checkout's pooler password is stale and its
 * private CA is not trusted). Neither credential is read from .env here, and CI
 * exports none: the offline half is what CI enforces. `--offline` (or
 * `--scope=derived`) forces the derivation.
 *
 * `--scope=database` (or `--require-database`) turns the skip into a failure:
 * a scheduled run that was told to read the tables and did not must not exit 0.
 * The plain corpus run still prints `PASS (offline only)` so its log cannot be
 * mistaken for a full pass. The decision lives in
 * `scripts/lib/audit-database-scope.ts`, where it is tested without a database.
 *
 * SOURCES (all local, the same files the importers and the other gates use)
 *   Greek        data/stepbible/TAGNT*.txt        (STEPBible TAGNT, New Testament)
 *   Hebrew       data/hebrew-raw/wlc or /tmp/wlc  (WLC / morphhb)
 *   Aramaic      the same WLC
 * A missing corpus is a failure, never a pass: "0 problems" from a corpus that
 * never loaded is the false green this gate exists to prevent.
 *
 * WHAT IS EXEMPT, AND WHY
 *
 * - Aramaic is judged on the union of `aramaic_occurrences` and
 *   `hebrew_occurrences` (`mergeOccurrenceRows`, Aramaic row wins by
 *   `word_index`). The Aramaic table is a partial derivative of the Hebrew one:
 *   its filter drops words that are not Aramaic-morph or not in
 *   `aramaic_words`, so it is structurally short and is not a defect on its own.
 *   Its standalone shape is printed as an exempt count, never as a failure.
 * - A run that starts after word 1 is exempt only when the source proves the
 *   head belongs to another language (Daniel 2:4 opens in Hebrew and switches
 *   to Aramaic at word 5; Genesis 31:47 is a Hebrew verse quoting an Aramaic
 *   place name) and the run reaches the source's last word. A dropped head, or
 *   a window that stops early, still fails.
 * - A verse with no source entry is counted as unjudged, not failed: the
 *   expected count is unknown, and guessing it is how a gate starts crying
 *   wolf.
 * - Ketiv/qere: WLC's written text is the ketiv. Where the margin reading has a
 *   different word count (30 verses today), the stored stream is still the
 *   ketiv and is complete at that count; the difference is reported, not
 *   failed.
 * - Greek KJV brackets: TAGNT prints the KJV coordinate of a word in square
 *   brackets (235 word lines) and the Majority/Orthodox placement in curly
 *   brackets (115). The loader drops the bracket, so each word is stored at its
 *   primary coordinate; the gate counts it there, which is the coordinate the
 *   table uses.
 *
 * Exits 1 on any unexempt finding, on a missing corpus, or on a database pass
 * that was asked for and could not complete.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { mergeOccurrenceRows } from '../lib/bible/occurrence-coverage'
import { resolveDatabaseScope, resultLabel } from './lib/audit-database-scope'
import {
  criticalTextOmissions,
  describeEditionOmission,
  editionNames,
  isNestleToken,
  splitEditionOmissions,
  type EditionOmission,
  type EditionTokenLike,
} from './lib/edition-versification'
import {
  LEXICON_CORPORA,
  measureLexiconCompleteness,
  percent,
  type CorpusCompleteness,
  type LexiconCompletenessReader,
  type LexiconCorpus,
  type LexiconCorpusName,
  type LexiconEntryRow,
  type LexiconOccurrenceRow,
} from './lib/lexicon-completeness'
import {
  createPgReader,
  createRestReader,
  judgeDatabaseOccurrences,
  REST_PAGE_SIZE,
  restPositionSelect,
  type PgQuery,
  type PositionRow,
  type RestPageFetcher,
} from './lib/occurrence-database'
import {
  auditOccurrenceCounts,
  shapeOccurrenceRows,
  type AuditVerse,
  type OccurrenceAuditReport,
  type OccurrenceFinding,
  type SourceVerse,
} from './lib/occurrence-audit'
import { deriveWlcVerseRows, positionsToRows } from './lib/occurrence-derivation'
import { loadGreekCorpus, WLC_BOOKS } from './lib/scripture-text'
import { loadOrderedVerseReadings, loadOrderedVerseWords } from './lib/wlc-word-forms'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

/** The TAGNT files, named as the loader and the other versification gates name them. */
const GREEK_FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]

/** The loader's book table. A code it does not know silently drops rows. */
const GREEK_BOOKS: Record<string, string> = {
  Mat: 'Matthew', Mrk: 'Mark', Luk: 'Luke', Jhn: 'John', Act: 'Acts', Rom: 'Romans',
  '1Co': '1 Corinthians', '2Co': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians',
  Php: 'Philippians', Col: 'Colossians', '1Th': '1 Thessalonians', '2Th': '2 Thessalonians',
  '1Ti': '1 Timothy', '2Ti': '2 Timothy', Tit: 'Titus', Phm: 'Philemon', Heb: 'Hebrews',
  Jas: 'James', '1Pe': '1 Peter', '2Pe': '2 Peter', '1Jn': '1 John', '2Jn': '2 John',
  '3Jn': '3 John', Jud: 'Jude', Rev: 'Revelation',
}

/** `<Book>.<Chapter>.<Verse>[alternates]#<position>=<form>\t…` */
const WORD_LINE =
  /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)((?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*)#(\d+)=(.+)$/

const failures: string[] = []
const warnings: string[] = []

function fail(message: string): void {
  failures.push(message)
}

function warn(message: string): void {
  warnings.push(message)
}

function keyOf(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

function splitKey(key: string): { book: string; chapter: number; verse: number } {
  const [book, chapter, verse] = key.split('|')
  return { book, chapter: Number(chapter), verse: Number(verse) }
}

function findGreekDir(): string | null {
  const candidates = [process.env.TAGNT_DIR, join(ROOT, 'data/stepbible'), '/tmp/stepbible'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && GREEK_FILES.every((file) => existsSync(join(path, file)))) return path
  }
  return null
}

function findWlcDir(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name.endsWith('.xml'))) return path
  }
  return null
}

function databaseUrl(): string | undefined {
  return (
    // `AUDIT_DATABASE_URL` is the read-only audit URL: it can point at a
    // replica or a role with SELECT only, and it must not be mistaken for the
    // application's write credential.
    process.env.AUDIT_DATABASE_URL ??
    process.env.DATABASE_URL ??
    process.env.SUPABASE_DB_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL
  )
}

interface RestCredentials {
  url: string
  key: string
}

/**
 * The service-role REST credentials.
 *
 * The service-role key is required rather than the anon key: the gate reads
 * every row of the occurrence tables and must see unpositioned legacy rows and
 * unlinked words, which row-level security is free to hide from anon.
 */
function restCredentials(): RestCredentials | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return url && key ? { url, key } : null
}

interface OpenDatabase {
  reader: ReturnType<typeof createPgReader> | ReturnType<typeof createRestReader>
  path: 'pg' | 'rest'
  close: () => Promise<void>
  /** Non-fatal notes, e.g. Postgres was tried and rejected before the fallback. */
  notes: string[]
}

/**
 * Open whichever access path works.
 *
 * Postgres is tried first because one aggregate query per table is cheaper,
 * exact, and runs under the least-privileged credential available
 * (`veritas_audit_ro`, see supabase/migrations/20261025150000_readonly_audit_role.sql).
 * When no Postgres URL is exported, or the connection is rejected, and
 * service-role REST credentials are present, the audit continues over REST so
 * that a local environment problem cannot be reported as "no data". The
 * downgrade is always announced: both the failure and the fact that a
 * privileged credential read the rows are pushed into `notes` and warned.
 *
 * Do not read this fallback as equivalent to the read-only role. It is the
 * same rows, but the credential is administrative; a run that used it must
 * not be presented as a least-privilege audit.
 */
async function openDatabaseReader(): Promise<OpenDatabase | null> {
  const url = databaseUrl()
  const rest = restCredentials()
  const notes: string[] = []

  if (url) {
    let client: import('pg').Client | null = null
    try {
      const { Client } = await import('pg')
      client = new Client({ connectionString: url, connectionTimeoutMillis: 15000 })
      await client.connect()
      const connected = client
      const query: PgQuery = async <T>(sql: string, values?: unknown[]) => {
        const result = await connected.query(sql, values as unknown[] | undefined)
        return { rows: result.rows as T[] }
      }
      return {
        reader: createPgReader(query),
        path: 'pg',
        close: async () => {
          await connected.end()
        },
        notes,
      }
    } catch (error) {
      if (client) await client.end().catch(() => {})
      notes.push(
        `Postgres connection failed (${(error as Error).message.split('\n')[0]}); ` +
          (rest ? 'falling back to the Supabase REST API' : 'no REST credentials were exported'),
      )
    }
  }

  if (!rest) return null

  notes.push(
    'Reading occurrence rows through the Supabase REST API with ' +
      'SUPABASE_SERVICE_ROLE_KEY: administrative credential, not veritas_audit_ro.',
  )

  const { createClient } = await import('@supabase/supabase-js')
  const client = createClient(rest.url, rest.key, { auth: { persistSession: false } })

  const fetchPage: RestPageFetcher = async ({ table, positionColumn, from, to, books }) => {
    // PostgREST returns the selected column under its own name. The reader
    // keys on `word_index` for every table, so Greek's `position` must be
    // aliased; without this every Greek row looks unpositioned.
    const select = restPositionSelect(positionColumn)
    let request = client.from(table).select(select)
    if (books && books.length > 0) request = request.in('book', [...books])
    // A stable total order is load-bearing: without `id` as the final
    // tie-breaker, two rows sharing every ordered column can swap across page
    // boundaries and the fold would count one twice and miss the other.
    request = request
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order(positionColumn, { ascending: true, nullsFirst: true })
      .order('id', { ascending: true })
      .range(from, to)
    const { data, error } = await request
    if (error) throw new Error(`${table} rows ${from}-${to}: ${error.message}`)
    return (data ?? []) as PositionRow[]
  }

  return { reader: createRestReader(fetchPage), path: 'rest', close: async () => {}, notes }
}

// ---------------------------------------------------------------------------
// Lexicon completeness (stored rows only)
// ---------------------------------------------------------------------------

/**
 * The lexicon measurement has no honest offline half: it counts stored
 * occurrence rows and their lexicon joins. These readers therefore only read
 * the database, and the caller fails loudly when there is no access path.
 */
function createPgLexiconReader(query: PgQuery): LexiconCompletenessReader {
  return {
    async occurrenceRows(corpus: LexiconCorpus) {
      const ownStrongs = corpus.occurrenceStrongsColumn
        ? `occ.${corpus.occurrenceStrongsColumn}`
        : 'null'
      const { rows } = await query<Record<string, unknown>>(
        `select occ.book, occ.chapter, occ.verse,
                occ.${corpus.positionColumn} as position,
                occ.${corpus.foreignKeyColumn} as lexicon_id,
                ${ownStrongs} as occurrence_strongs,
                occ.form, occ.morphological_code
           from ${corpus.table} occ
          order by occ.book, occ.chapter, occ.verse, occ.${corpus.positionColumn}, occ.id`,
      )
      return rows.map((row) => ({
        book: String(row.book),
        chapter: Number(row.chapter),
        verse: Number(row.verse),
        position: row.position === null || row.position === undefined ? null : Number(row.position),
        lexiconId: row.lexicon_id === null || row.lexicon_id === undefined ? null : String(row.lexicon_id),
        occurrenceStrongs:
          row.occurrence_strongs === null || row.occurrence_strongs === undefined
            ? null
            : String(row.occurrence_strongs),
        form: row.form === null || row.form === undefined ? null : String(row.form),
        morphologicalCode:
          row.morphological_code === null || row.morphological_code === undefined
            ? null
            : String(row.morphological_code),
      }))
    },
    async lexiconEntries(corpus: LexiconCorpus) {
      const { rows } = await query<Record<string, unknown>>(
        `select id, strongs_number, definition from ${corpus.lexiconTable} order by id`,
      )
      return rows.map(normalizeLexiconEntry)
    },
  }
}

/** One page request the REST lexicon reader makes. */
export interface RestLexiconPageRequest {
  table: string
  columns: string
  /**
   * Keyset cursor: the last `id` of the previous page. Offset paging
   * (`.range()`) is deliberately not used — its cost grows with depth (a
   * 300,000-row offset took 5x a shallow page in the same table), and a slow
   * page is indistinguishable from a hung one.
   */
  afterId: string | null
  limit: number
}

export type RestLexiconPageFetcher = (
  request: RestLexiconPageRequest,
) => Promise<{ data: unknown[] | null; error: { message: string } | null }>

const PAGE_ATTEMPTS = 3
const PAGE_TIMEOUT_MS = 30_000

function isTransientPageError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  return /fetch failed|aborted|timed out|timeout|ECONNRESET|ECONNREFUSED|socket hang up|502|503|504/i.test(
    message,
  )
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Page a table by primary key instead of by offset.
 *
 * A single transient network failure used to abort the whole measurement with
 * an opaque `TypeError: fetch failed` after the run had already spent most of
 * its time — the caller could not tell a dropped socket from a hung process.
 * Each page is now bounded by a timeout and retried; a page that still fails
 * names its table, cursor and attempt count, so the failure is actionable.
 */
export function createRestLexiconReader(
  fetchPage: RestLexiconPageFetcher,
  limit: number | null = null,
): LexiconCompletenessReader {
  async function collect(label: string, table: string, columns: string): Promise<unknown[]> {
    const out: unknown[] = []
    let afterId: string | null = null
    let pages = 0
    for (;;) {
      const remaining = limit === null ? REST_PAGE_SIZE : Math.min(REST_PAGE_SIZE, limit - out.length)
      if (remaining <= 0) break
      let lastError: unknown = null
      let page: unknown[] | null = null
      for (let attempt = 1; attempt <= PAGE_ATTEMPTS; attempt += 1) {
        try {
          const { data, error } = await fetchPage({ table, columns, afterId, limit: remaining })
          if (error) throw new Error(error.message)
          page = data ?? []
          break
        } catch (error) {
          lastError = error
          if (attempt < PAGE_ATTEMPTS && isTransientPageError(error)) {
            await sleep(500 * attempt * attempt)
            continue
          }
          break
        }
      }
      if (page === null) {
        throw new Error(
          `${label}: page ${pages + 1} (table ${table}, after id ${afterId ?? 'start'}, ` +
            `${out.length} rows read so far) failed after ${PAGE_ATTEMPTS} attempt(s): ` +
            `${lastError instanceof Error ? lastError.message : String(lastError)}`,
        )
      }
      out.push(...page)
      pages += 1
      if (pages % 50 === 0) {
        console.log(`  ${label}: ${out.length} row(s) read…`)
      }
      if (page.length < remaining) break
      const lastId = (page[page.length - 1] as { id?: unknown }).id
      if (typeof lastId !== 'string' || lastId.length === 0) {
        throw new Error(
          `${label}: page ${pages} of ${table} has no id to page by; ` +
            'the keyset cursor cannot advance (is `id` selected and not null?)',
        )
      }
      afterId = lastId
    }
    return out
  }

  return {
    async occurrenceRows(corpus: LexiconCorpus) {
      const columns = [
        'id',
        'book',
        'chapter',
        'verse',
        corpus.positionColumn,
        corpus.foreignKeyColumn,
        ...(corpus.occurrenceStrongsColumn ? [corpus.occurrenceStrongsColumn] : []),
        'form',
        'morphological_code',
      ].join(',')
      const rows = await collect(`${corpus.table} rows`, corpus.table, columns)
      return rows.map((value) => normalizeRestOccurrence(corpus, value as Record<string, unknown>))
    },
    async lexiconEntries(corpus: LexiconCorpus) {
      const rows = await collect(
        `${corpus.lexiconTable} entries`,
        corpus.lexiconTable,
        'id,strongs_number,definition',
      )
      return rows.map((value) => normalizeLexiconEntry(value as Record<string, unknown>))
    },
  }
}

function normalizeRestOccurrence(
  corpus: LexiconCorpus,
  row: Record<string, unknown>,
): LexiconOccurrenceRow {
  const position = row[corpus.positionColumn]
  const lexiconId = row[corpus.foreignKeyColumn]
  const strongs = corpus.occurrenceStrongsColumn
    ? row[corpus.occurrenceStrongsColumn]
    : null
  return {
    book: String(row.book),
    chapter: Number(row.chapter),
    verse: Number(row.verse),
    position: position === null || position === undefined ? null : Number(position),
    lexiconId: lexiconId === null || lexiconId === undefined ? null : String(lexiconId),
    occurrenceStrongs: strongs === null || strongs === undefined ? null : String(strongs),
    form: row.form === null || row.form === undefined ? null : String(row.form),
    morphologicalCode:
      row.morphological_code === null || row.morphological_code === undefined
        ? null
        : String(row.morphological_code),
  }
}

function normalizeLexiconEntry(row: Record<string, unknown>): LexiconEntryRow {
  return {
    id: String(row.id),
    strongsNumber:
      row.strongs_number === null || row.strongs_number === undefined
        ? null
        : String(row.strongs_number),
    definition:
      row.definition === null || row.definition === undefined ? null : String(row.definition),
  }
}

interface OpenLexiconDatabase {
  reader: LexiconCompletenessReader
  path: 'pg' | 'rest'
  close: () => Promise<void>
  notes: string[]
}

async function openLexiconReader(limit: number | null): Promise<OpenLexiconDatabase | null> {
  const url = databaseUrl()
  const rest = restCredentials()
  const notes: string[] = []

  if (url) {
    let client: import('pg').Client | null = null
    try {
      const { Client } = await import('pg')
      client = new Client({ connectionString: url, connectionTimeoutMillis: 15000 })
      await client.connect()
      const connected = client
      const query: PgQuery = async <T>(sql: string, values?: unknown[]) => {
        const result = await connected.query(sql, values as unknown[] | undefined)
        return { rows: result.rows as T[] }
      }
      return {
        reader: createPgLexiconReader(query),
        path: 'pg',
        close: async () => {
          await connected.end()
        },
        notes,
      }
    } catch (error) {
      if (client) await client.end().catch(() => {})
      notes.push(
        `Postgres connection failed (${(error as Error).message.split('\n')[0]}); ` +
          (rest ? 'falling back to the Supabase REST API' : 'no REST credentials were exported'),
      )
    }
  }

  if (!rest) return null

  notes.push(
    'Lexicon completeness is being read through the Supabase REST API with ' +
      'SUPABASE_SERVICE_ROLE_KEY: administrative credential, not veritas_audit_ro.',
  )

  const { createClient } = await import('@supabase/supabase-js')
  const client = createClient(rest.url, rest.key, { auth: { persistSession: false } })

  // Keyset paging + a per-page timeout. `.limit()` is used without `.range()`
  // on purpose: mixing the two is how a page silently returns the wrong rows.
  const fetchPage: RestLexiconPageFetcher = async ({ table, columns, afterId, limit }) => {
    let request = client.from(table).select(columns).order('id', { ascending: true }).limit(limit)
    if (afterId !== null) request = request.gt('id', afterId)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), PAGE_TIMEOUT_MS)
    try {
      const { data, error } = await request.abortSignal(controller.signal)
      return { data: (data ?? null) as unknown[] | null, error }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    reader: createRestLexiconReader(fetchPage, limit),
    path: 'rest',
    close: async () => {},
    notes,
  }
}

function printLexiconReport(report: CorpusCompleteness): void {
  console.log('')
  console.log(`${report.table} (${report.language}) lexicon completeness`)
  console.log(`  rows:                              ${report.totalRows}`)
  console.log(
    `  with a Strong's number:            ${report.rowsWithStrongsNumber} ` +
      `(${percent(report.rowsWithStrongsNumber, report.totalRows)})`,
  )
  console.log(
    `  with a real lexicon definition:    ${report.rowsWithDefinition} ` +
      `(${percent(report.rowsWithDefinition, report.totalRows)})` +
      (report.rowsWithAnyDefinition !== report.rowsWithDefinition
        ? `; ${report.rowsWithAnyDefinition} have any non-empty definition`
        : ''),
  )
  console.log(
    `  with a positioned word index:      ${report.rowsWithPosition} ` +
      `(${percent(report.rowsWithPosition, report.totalRows)})`,
  )
  console.log(`  verses:                            ${report.verses}`)
  console.log(
    `  verses NOT a contiguous 1..N run:  ${report.versesNotContiguous} ` +
      `(${percent(report.versesNotContiguous, report.verses)})` +
      (report.versesWithUnpositionedRows > 0
        ? `; ${report.versesWithUnpositionedRows} contain unpositioned rows`
        : ''),
  )
  console.log(`  rows with no lexicon link:         ${report.rowsWithoutLexiconLink}`)
  if (report.rowsWithoutLexiconLink > 0) {
    console.log(`    each component resolves to a row: ${report.rowsMorphemeLinked}`)
    console.log(`    explicit no-lexicon-entry:       ${report.rowsExplicitNoEntry}`)
    console.log(`    one component named, no entry:   ${report.rowsPartiallyLinked}`)
    console.log(`    unresolved (possible import gap):${String(report.rowsUnresolved).padStart(6)}`)
    if (report.rowsUnclassified > 0) {
      console.log(`    unclassified:                    ${report.rowsUnclassified}`)
    }
    console.log(
      '    (a component-resolvable row still has hebrew_word_id NULL; the child table records its morphemes)',
    )
  }
  console.log(
    `  lexicon table:                     ${report.lexiconEntries} entries, ` +
      `${report.lexiconEntriesWithStrongsNumber} with a Strong's number, ` +
      `${report.lexiconEntriesWithDefinition} with a real definition`,
  )
  if (report.nonContiguousExamples.length > 0) {
    console.log(
      `  non-contiguous examples:           ${report.nonContiguousExamples.join(', ')}` +
        (report.versesNotContiguous > report.nonContiguousExamples.length ? ', …' : ''),
    )
  }
}

interface LexiconCliOptions {
  /** Cap rows per table. A capped run is labelled PARTIAL, never MEASURED. */
  limit: number | null
  /** Restrict the measurement to these occurrence tables. */
  tables: LexiconCorpusName[] | null
}

const LEXICON_TABLE_NAMES: readonly LexiconCorpusName[] = [
  'greek_occurrences',
  'hebrew_occurrences',
  'aramaic_occurrences',
]

function parseLexiconCliOptions(args: readonly string[]): LexiconCliOptions {
  let limit: number | null = null
  let tables: LexiconCorpusName[] | null = null

  for (const arg of args) {
    if (arg.startsWith('--lexicon-limit=')) {
      const value = arg.slice('--lexicon-limit='.length)
      limit = Number(value)
      if (!/^\d+$/.test(value) || !Number.isInteger(limit) || limit < 1) {
        throw new Error(`--lexicon-limit must be a positive integer, got ${JSON.stringify(value)}`)
      }
    } else if (arg.startsWith('--lexicon-table=')) {
      const value = arg.slice('--lexicon-table='.length)
      const wanted = value.split(',').map((part) => part.trim()).filter(Boolean)
      const unknown = wanted.filter(
        (name) => !LEXICON_TABLE_NAMES.includes(name as LexiconCorpusName),
      )
      if (unknown.length > 0) {
        throw new Error(
          `--lexicon-table: unknown table(s) ${unknown.join(', ')}; ` +
            `expected ${LEXICON_TABLE_NAMES.join(', ')}`,
        )
      }
      tables = wanted as LexiconCorpusName[]
    }
  }

  return { limit, tables }
}

async function runLexiconCompleteness(
  databaseRequested: boolean,
  options: LexiconCliOptions,
): Promise<void> {
  console.log('lexicon completeness: stored occurrence rows and their lexicon entries')
  if (!databaseRequested) {
    fail(
      'lexicon completeness cannot be measured offline: it counts stored occurrence and lexicon rows, ' +
        'and no corpus in this checkout holds them. Export AUDIT_DATABASE_URL/DATABASE_URL (or the ' +
        'Supabase REST pair) and pass --scope=database; no number was estimated',
    )
    printLexiconFailure()
    return
  }

  let opened: OpenLexiconDatabase | null = null
  try {
    opened = await openLexiconReader(options.limit)
    if (!opened) throw new Error('no usable database access path')
    for (const note of opened.notes) warn(note)

    const corpora = options.tables
      ? LEXICON_CORPORA.filter((corpus) => options.tables?.includes(corpus.table))
      : LEXICON_CORPORA

    const reports: CorpusCompleteness[] = []
    for (const corpus of corpora) {
      console.log(`measuring ${corpus.table}…`)
      reports.push(await measureLexiconCompleteness(opened.reader, corpus))
    }

    for (const report of reports) printLexiconReport(report)

    if (warnings.length > 0) {
      console.log('')
      console.log('warnings:')
      for (const line of warnings) console.log(`  ${line}`)
    }
    console.log('')
    console.log(
      `database: read ${opened.path === 'rest' ? 'through the Supabase REST API (keyset paged at 1000 rows)' : 'through Postgres'}`,
    )
    if (options.limit !== null || options.tables !== null) {
      console.log('')
      console.log(
        'PARTIAL (database): ' +
          (options.tables !== null ? `only ${options.tables.join(', ')} were measured. ` : '') +
          (options.limit !== null
            ? `Each table was capped at ${options.limit} row(s) by id, so every figure above describes ` +
              'that prefix, not the table. '
            : '') +
          'Do not quote these figures as the corpus measurement; drop --lexicon-limit/--lexicon-table for that.',
      )
      return
    }
    printLexiconPass()
  } catch (error) {
    fail(`lexicon completeness check failed (${(error as Error).message.split('\n')[0]})`)
    printLexiconFailure()
  } finally {
    await opened?.close().catch(() => {})
  }
}

function printLexiconFailure(): void {
  console.error('')
  console.error('lexicon completeness: NOT MEASURED')
  if (failures.length > 0) {
    console.error(`FAIL: ${failures.length} lexicon measurement problem(s)`)
    for (const failure of failures) console.error(`  - ${failure}`)
  }
  process.exitCode = 1
}

function printLexiconPass(): void {
  console.log('')
  // Deliberately not `PASS`: this is a measurement, not a coverage gate. The
  // Aramaic table is structurally short, and the Hebrew no-link count is a
  // real gap. A word that says PASS would let either be read as success.
  console.log(
    'MEASURED (database): every figure above was counted from the stored occurrence and lexicon rows; ' +
      'no figure was estimated',
  )
}

// ---------------------------------------------------------------------------
// Offline sources
// ---------------------------------------------------------------------------

interface GreekSource {
  /** One entry per verse TA GNT places, keyed like the table. */
  verses: Map<string, SourceVerse>
  brackets: number
  curly: number
  /**
   * Verses no critical edition prints. Derived from TAGNT's own `nestle` and
   * edition columns, not from a reference list, so an upstream change moves
   * the classification with it.
   */
  omissions: Map<string, EditionOmission>
}

/**
 * The New Testament word count per verse from TAGNT's own word lines.
 *
 * The denominator is the number of *distinct positions* at the verse's primary
 * coordinate. TAGNT prints one headword per position per edition group, so two
 * editions disagreeing at one slot still occupy one position, and the loader
 * writes one row for it. Counting lines instead would overstate the verse.
 */
function readGreekSource(dir: string): GreekSource {
  const positions = new Map<string, Set<number>>()
  const editionTokens: EditionTokenLike[] = []
  let brackets = 0
  let curly = 0

  for (const file of GREEK_FILES) {
    for (const line of readFileSync(join(dir, file), 'utf8').split('\n')) {
      const parts = line.split('\t')
      const head = (parts[0] || '').trim()
      const match = WORD_LINE.exec(head)
      if (!match) {
        // A line shaped like a word line that does not parse is how the loader
        // lost Acts 19:41; never skip it silently.
        if (/#\d+=/.test(head)) fail(`unparsed TAGNT word line: ${head}`)
        continue
      }
      const book = GREEK_BOOKS[match[1]]
      if (!book) {
        fail(`unknown TAGNT book code: ${match[1]}`)
        continue
      }
      if (match[4].includes('[')) brackets += 1
      if (match[4].includes('{')) curly += 1
      const chapter = Number(match[2])
      const verse = Number(match[3])
      const position = Number(match[5])
      const key = keyOf(book, chapter, verse)
      const set = positions.get(key) ?? new Set<number>()
      set.add(position)
      positions.set(key, set)

      // TAGNT's type column and editions column are the source of the
      // per-edition classification. They are read here, from the same lines
      // the coverage denominator comes from, so the two questions cannot see
      // different corpora.
      const editionsCell = parts[5] || ''
      editionTokens.push({
        book,
        chapter,
        verse,
        position,
        nestle: isNestleToken(match[6] || '', editionsCell),
        editions: editionNames(editionsCell),
      })
    }
  }

  const verses = new Map<string, SourceVerse>()
  for (const [key, set] of positions) {
    const list = [...set].sort((left, right) => left - right)
    verses.set(key, { words: list.length, startsAt: list[0] })
  }
  return { verses, brackets, curly, omissions: criticalTextOmissions(editionTokens) }
}

interface WlcVerse {
  book: string
  chapter: number
  verse: number
  source: SourceVerse
  hebrew: number[]
  aramaic: number[]
}

interface WlcSource {
  /** Every written verse in the codex, with the rows each importer would write. */
  verses: WlcVerse[]
  ketivQereDiffer: number
  qereVerses: number
}

/**
 * Per-verse word counts for WLC, plus what each importer would emit.
 *
 * The written text (`ketiv` from `loadOrderedVerseReadings`) is the count.
 * `loadOrderedVerseWords` supplies the morphology that decides which words the
 * Aramaic importer would take. Two independent walks over the same bytes,
 * because they answer two different questions and must not be allowed to drift
 * together: if they disagree the count is ambiguous and the verse is a failure,
 * not a guess.
 */
function readWlcSource(dir: string): WlcSource {
  const verses: WlcVerse[] = []
  let ketivQereDiffer = 0
  let qereVerses = 0

  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml')
    .sort()

  for (const name of files) {
    const code = name.replace(/\.xml$/, '')
    const book = WLC_BOOKS[code]
    if (!book) {
      fail(`unknown WLC book code ${code} (${name}); its rows would be dropped silently`)
      continue
    }
    const xml = readFileSync(join(dir, name), 'utf8')
    const readings = new Map(
      loadOrderedVerseReadings(xml).map((verse) => [verse.osisID, verse] as const),
    )

    for (const verse of loadOrderedVerseWords(xml)) {
      const parts = verse.osisID.split('.')
      const chapter = Number(parts[1])
      const number = Number(parts[2])
      if (parts.length < 3 || !Number.isInteger(chapter) || !Number.isInteger(number)) {
        fail(`unrecognised WLC verse id ${verse.osisID} in ${name}`)
        continue
      }
      const key = keyOf(book, chapter, number)
      const reading = readings.get(verse.osisID)
      if (!reading) {
        fail(`${key}: the reading walk found no verse for ${verse.osisID}`)
        continue
      }
      if (reading.ketiv.length !== verse.words.length) {
        fail(
          `${key}: the written text has ${reading.ketiv.length} words but the morphology walk has ${verse.words.length}`,
        )
        continue
      }
      if (reading.qere) {
        qereVerses += 1
        if (reading.qere.length !== reading.ketiv.length) ketivQereDiffer += 1
      }

      const derived = deriveWlcVerseRows(verse)
      verses.push({
        book,
        chapter,
        verse: number,
        source: {
          // The count comes from the *reading* walk, not from the derivation:
          // two independent parses of the same bytes, so a traversal bug in
          // either one shows up as a mismatch instead of cancelling out.
          words: reading.ketiv.length,
          startsAt: 1,
          // Present only on a verse the Aramaic importer would touch, which is
          // also the population the Aramaic table covers. It is the proof that
          // a late start there is a language switch and not a lost head.
          ...(derived.aramaicPositions.length > 0
            ? { aramaicPositions: derived.aramaicPositions }
            : {}),
        },
        hebrew: derived.hebrew,
        aramaic: derived.aramaic,
      })
    }
  }

  return { verses, ketivQereDiffer, qereVerses }
}

/** The Greek table's derived rows: the loader's own `#position` stream. */
function derivedGreekVerses(source: Map<string, SourceVerse>, files: string[]): AuditVerse[] {
  const corpus = loadGreekCorpus(files)
  const byKey = new Map<string, AuditVerse>()

  for (const [key, verse] of source) {
    const { book, chapter, verse: number } = splitKey(key)
    const text = corpus.verses.get(keyOf(book, chapter, number))
    // A source verse with no emitted tokens is a whole-verse loss, and
    // `shapeOccurrenceRows([])` is what turns it into an `empty` finding.
    const rows = text?.positions ? positionsToRows(text.positions) : []
    byKey.set(key, {
      book,
      chapter,
      verse: number,
      shape: shapeOccurrenceRows(rows),
      source: verse,
    })
  }

  // A verse the loader emitted that the source cannot place is unjudged, not a
  // pass: report it so a book-code change cannot hide part of the table.
  for (const [key, text] of corpus.verses) {
    if (byKey.has(key)) continue
    byKey.set(key, {
      book: text.book,
      chapter: text.chapter,
      verse: text.verse,
      shape: shapeOccurrenceRows(positionsToRows(text.positions ?? [])),
      source: null,
    })
  }

  return [...byKey.values()]
}

interface AramaicDerivation {
  /** The union the reader serves: Aramaic rows, Hebrew rows backfilling holes. */
  union: AuditVerse[]
  /** The Aramaic table on its own, for the exempt structural count. */
  alone: AuditVerse[]
}

function derivedAramaicVerses(verses: WlcVerse[]): AramaicDerivation {
  const union: AuditVerse[] = []
  const alone: AuditVerse[] = []

  for (const verse of verses) {
    if (verse.source.aramaicPositions === undefined) continue
    const aramaic = positionsToRows(verse.aramaic)
    const hebrew = positionsToRows(verse.hebrew)
    const merged = mergeOccurrenceRows(aramaic, hebrew)
    const positions = merged.map((entry) => entry.position)
    const backfilled = merged.filter((entry) => entry.origin === 'backfill').length
    const base = { book: verse.book, chapter: verse.chapter, verse: verse.verse }

    union.push({
      ...base,
      shape: {
        // The union is a merged position set, so its row count is the merged
        // count. Unpositioned primary rows are added back in the database
        // scope, where they exist.
        total: merged.length,
        positioned: merged.length,
        distinct: new Set(positions).size,
        first: positions.length ? Math.min(...positions) : null,
        last: positions.length ? Math.max(...positions) : null,
        backfilled,
      },
      source: verse.source,
    })
    alone.push({ ...base, shape: shapeOccurrenceRows(aramaic), source: verse.source })
  }

  return { union, alone }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function countByKind(findings: ReadonlyArray<OccurrenceFinding>): string {
  if (findings.length === 0) return 'none'
  const counts = new Map<string, number>()
  for (const finding of findings) counts.set(finding.kind, (counts.get(finding.kind) ?? 0) + 1)
  return [...counts].map(([kind, count]) => `${count} ${kind}`).join(', ')
}

function printReport(report: OccurrenceAuditReport, limit = 15): void {
  console.log('')
  console.log(
    `${report.language} (${report.scope}): ${report.verses} verses / ${report.rows} rows, ` +
      `${report.positionedRows} positioned, ${report.complete} complete, ` +
      `${report.unjudged} unjudged, ${report.findings.length} finding(s)`,
  )
  if (report.backfilledRows > 0) {
    console.log(
      `  ${report.backfilledRows} word(s) restored from hebrew_occurrences by the union (Aramaic row wins)`,
    )
  }
  for (const window of report.windows.slice(0, limit)) {
    console.log(
      `  exempt mid-verse window: ${window.book} ${window.chapter}:${window.verse} starts at word ` +
        `${window.first} of ${window.expected} (${window.reason})`,
    )
  }
  for (const finding of report.findings.slice(0, limit)) {
    console.log(
      `  ${finding.kind.toUpperCase()} ${finding.book} ${finding.chapter}:${finding.verse}: ` +
        `stored ${finding.stored}, source ${finding.expected ?? 'unknown'} — ${finding.note}`,
    )
  }
  if (report.findings.length > limit) {
    console.log(`  … and ${report.findings.length - limit} more`)
  }
}

function collectFailures(report: OccurrenceAuditReport): void {
  for (const finding of report.findings) {
    fail(
      `${report.language} ${report.scope}: ${finding.kind} at ${finding.book} ${finding.chapter}:${finding.verse} ` +
        `(stored ${finding.stored}, source ${finding.expected ?? 'unknown'}): ${finding.note}`,
    )
  }
}

function main(): void {
  void run().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}

async function run(): Promise<void> {
  const scope = resolveDatabaseScope({
    args: process.argv.slice(2),
    pgUrl: databaseUrl(),
    restCredentials: restCredentials() !== null,
  })
  for (const problem of scope.problems) fail(problem)
  const databaseRequested = scope.databaseRequested

  // The lexicon measurement is a different question with a different reader.
  // It has no corpus half, so it must not be reported with the occurrence
  // gate's `PASS (offline only)` label.
  if (process.argv.slice(2).includes('--lexicon')) {
    await runLexiconCompleteness(databaseRequested, parseLexiconCliOptions(process.argv.slice(2)))
    return
  }

  const greekDir = findGreekDir()
  const wlcDir = findWlcDir()
  if (!greekDir) {
    fail('TAGNT corpus missing (looked for data/stepbible, /tmp/stepbible and TAGNT_DIR); greek was NOT checked')
  }
  if (!wlcDir) {
    fail('WLC corpus missing (looked for data/hebrew-raw/wlc, /tmp/wlc and WLC_DIR); hebrew and aramaic were NOT checked')
  }

  const source: {
    greek: Map<string, SourceVerse>
    hebrew: Map<string, SourceVerse>
    aramaic: Map<string, SourceVerse>
  } = { greek: new Map(), hebrew: new Map(), aramaic: new Map() }

  const reports: OccurrenceAuditReport[] = []
  const diagnostics: string[] = []
  let databaseState: 'skipped' | 'failed' | 'read' = databaseRequested ? 'failed' : 'skipped'
  let databasePath: 'pg' | 'rest' | null = null
  let greekSource: GreekSource | null = null

  if (greekDir) {
    const greek = readGreekSource(greekDir)
    greekSource = greek
    source.greek = greek.verses
    try {
      reports.push(
        auditOccurrenceCounts(
          derivedGreekVerses(greek.verses, GREEK_FILES.map((file) => join(greekDir, file))),
          { language: 'greek', scope: 'derived' },
        ),
      )
    } catch (error) {
      fail(`greek derivation failed: ${(error as Error).message.split('\n')[0]}`)
    }
    diagnostics.push(
      `greek: ${greek.brackets} TAGNT word line(s) carry a square-bracket KJV coordinate and ` +
        `${greek.curly} a curly-bracket Majority placement; each is counted at its primary coordinate, ` +
        'which is the coordinate the loader stores',
    )
  }

  if (wlcDir) {
    const wlc = readWlcSource(wlcDir)
    for (const verse of wlc.verses) {
      source.hebrew.set(keyOf(verse.book, verse.chapter, verse.verse), verse.source)
    }

    reports.push(
      auditOccurrenceCounts(
        wlc.verses.map((verse) => ({
          book: verse.book,
          chapter: verse.chapter,
          verse: verse.verse,
          shape: shapeOccurrenceRows(positionsToRows(verse.hebrew)),
          source: verse.source,
        })),
        { language: 'hebrew', scope: 'derived' },
      ),
    )

    const aramaic = derivedAramaicVerses(wlc.verses)
    for (const verse of aramaic.union) {
      source.aramaic.set(keyOf(verse.book, verse.chapter, verse.verse), verse.source as SourceVerse)
    }
    reports.push(auditOccurrenceCounts(aramaic.union, { language: 'aramaic', scope: 'derived' }))

    const alone = auditOccurrenceCounts(aramaic.alone, { language: 'aramaic', scope: 'derived' })
    diagnostics.push(
      `aramaic table alone (EXEMPT — judged on the union with hebrew_occurrences): ` +
        `${alone.verses} verses / ${alone.rows} rows, ${countByKind(alone.findings)}; ` +
        `${alone.windows.length} mid-verse start(s)` +
        (alone.windows.length
          ? `: ${alone.windows
              .map((window) => `${window.book} ${window.chapter}:${window.verse} at word ${window.first}/${window.expected}`)
              .join(', ')}`
          : ''),
    )
    const shortAlone = alone.findings.filter((finding) => finding.kind === 'short')
    if (shortAlone.length > 0) {
      diagnostics.push(
        `  contiguous but short in that table (exempt: the Hebrew table supplies the tail): ` +
          `${shortAlone
            .slice(0, 8)
            .map((finding) => `${finding.book} ${finding.chapter}:${finding.verse} ${finding.stored}/${finding.expected}`)
            .join(', ')}${shortAlone.length > 8 ? `, … ${shortAlone.length - 8} more` : ''}`,
      )
    }
    diagnostics.push(
      `ketiv/qere: ${wlc.qereVerses} WLC verse(s) carry a margin reading, ${wlc.ketivQereDiffer} of them with a ` +
        'different word count from the written text; the stored stream is the written text, so a complete ' +
        'ketiv run is accepted (reported, not failed)',
    )
  }

  if (databaseRequested) {
    let opened: OpenDatabase | null = null
    try {
      opened = await openDatabaseReader()
      if (!opened) throw new Error('no usable database access path')
      for (const note of opened.notes) warn(note)
      const result = await judgeDatabaseOccurrences(opened.reader, source)
      reports.push(...result.reports)
      for (const message of result.warnings) warn(message)
      for (const message of result.failures) fail(message)
      databasePath = opened.path
      databaseState = 'read'
    } catch (error) {
      databaseState = 'failed'
      fail(`database occurrence check failed (${(error as Error).message.split('\n')[0]})`)
    } finally {
      await opened?.close().catch(() => {})
    }
  }

  // A verse no critical edition prints is not a missing-data finding. Move
  // only `empty` findings for those verses out of the failure set; a hole or a
  // short run in a TR verse is still a defect the KJV path would serve.
  const editionOmissions: ReadonlyMap<string, EditionOmission> =
    greekSource?.omissions ?? new Map<string, EditionOmission>()
  const omittedFindings: OccurrenceFinding[] = []
  for (const report of reports) {
    if (report.language !== 'greek' || editionOmissions.size === 0) continue
    const split = splitEditionOmissions(report.findings, editionOmissions)
    report.findings = split.kept
    omittedFindings.push(...split.omitted)
  }
  if (editionOmissions.size > 0) {
    diagnostics.push(
      `edition omissions (EXEMPT — ${editionOmissions.size} verse(s) no critical edition prints, ` +
        'derived from TAGNT Nestle/NA attestation, not a reference list); ' +
        (omittedFindings.length === 0
          ? 'all have stored rows, so none was reported as missing data'
          : `${omittedFindings.length} have no stored rows and were reclassified as edition omissions, not missing data`),
    )
    diagnostics.push(
      `  ${[...editionOmissions.values()]
        .slice(0, 20)
        .map((omission) => `${omission.book} ${omission.chapter}:${omission.verse}`)
        .join(', ')}` +
        (editionOmissions.size > 20 ? `, … ${editionOmissions.size - 20} more` : ''),
    )
    for (const finding of omittedFindings.slice(0, 8)) {
      const omission = editionOmissions.get(keyOf(finding.book, finding.chapter, finding.verse))
      diagnostics.push(
        `  ${omission ? describeEditionOmission(omission) : `${finding.book} ${finding.chapter}:${finding.verse}`}` +
          '; the KJV/TR read has no stored rows for it either',
      )
    }
    if (omittedFindings.length > 8) {
      diagnostics.push(`  … and ${omittedFindings.length - 8} more edition omission(s)`)
    }
  }

  console.log('occurrence coverage: stored word runs vs the source text')
  console.log(
    `scope: ${
      databaseState === 'read'
        ? `derived rows AND the database tables (${databasePath === 'rest' ? 'Supabase REST' : 'Postgres'})`
        : databaseState === 'failed'
          ? 'derived rows only (the database pass was attempted and failed; see failures)'
          : 'derived rows from the local corpora (no credentials)'
    }`,
  )
  if (greekDir) console.log(`greek corpus: ${greekDir}`)
  if (wlcDir) console.log(`hebrew/aramaic corpus: ${wlcDir} (${readWlcBookCount(wlcDir)} books)`)
  console.log('')
  console.log('language  scope     verses      rows  positioned  complete  unjudged  findings')
  for (const report of reports) {
    console.log(
      `${report.language.padEnd(9)} ${report.scope.padEnd(9)} ${String(report.verses).padStart(6)} ` +
        `${String(report.rows).padStart(9)} ${String(report.positionedRows).padStart(11)} ` +
        `${String(report.complete).padStart(9)} ${String(report.unjudged).padStart(9)} ` +
        `${String(report.findings.length).padStart(9)}`,
    )
  }

  for (const report of reports) {
    if (report.findings.length > 0) printReport(report)
    collectFailures(report)
  }

  if (diagnostics.length > 0) {
    console.log('')
    console.log('exempt / ambiguous (reported, never a failure):')
    for (const line of diagnostics) console.log(`  ${line}`)
  }
  if (warnings.length > 0) {
    console.log('')
    console.log('warnings:')
    for (const line of warnings) console.log(`  ${line}`)
  }

  console.log('')
  if (databaseState === 'skipped') {
    console.log(
      'database: skipped (the tables themselves were NOT read; export AUDIT_DATABASE_URL, DATABASE_URL, ' +
        'SUPABASE_DB_URL, POSTGRES_URL_NON_POOLING or POSTGRES_URL, or NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL + ' +
        'SUPABASE_SERVICE_ROLE_KEY for the REST path, to audit the stored rows; pass --offline to keep this scope)',
    )
  } else if (databaseState === 'failed') {
    console.log('database: connection or query failed; no stored table was audited (see failures)')
  } else {
    console.log(
      `database: read ${databasePath === 'rest' ? 'through the Supabase REST API (paged at 1000 rows)' : 'through Postgres'} ` +
        'with the same checks as the derived rows',
    )
  }

  if (failures.length > 0) {
    console.error('')
    console.error(`FAIL: ${failures.length} occurrence coverage problem(s)`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exitCode = 1
  } else {
    console.log('')
    // `PASS (offline only)` when the stored tables were not read: a log line
    // that says plain PASS must mean every half of the gate ran.
    console.log(
      `${resultLabel(databaseState)}: every judged verse has a contiguous 1..N run whose length matches the source text` +
        (databaseState === 'read' ? '' : ' (derived rows; the stored tables were not read)'),
    )
  }
}

function readWlcBookCount(dir: string): number {
  return readdirSync(dir).filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml').length
}

main()
