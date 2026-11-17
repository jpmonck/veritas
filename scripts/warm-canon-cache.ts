/**
 * Warm the AIV cache for every canon verse that has no cached row.
 *
 * The gap (measured 2026-11-17): 1,610 English-referenced Hebrew canon verses
 * and 421 Greek ones had no `cached_translations` row at all, so a reader's
 * first visit to those verses paid a full generation — latency and money — for
 * a passage every later reader then gets for free. This script pays that cost
 * once, deliberately, through the same route the reader hits.
 *
 * What it writes
 * --------------
 * Nothing directly. Every row is produced by `POST /api/translation/ai` with
 * `x-aiv-regenerate` (the in-process handler, the official write path), so
 * `original_text`, transliteration, English, insights, word studies,
 * `promptVersion`, a genuine `sourceTextHash` and a fresh `aiv-12` verification
 * report all come from the one place that knows how to produce them. The
 * INSERT-only rule is enforced here: a reference that already has a row is
 * skipped before any call is made, so no pre-existing prose can move.
 *
 * Coordination
 * ------------
 * Another worker was inserting five Song of Songs rows and possibly
 * regenerating six Luke rows while this ran. Those eleven references are
 * excluded unconditionally (`EXCLUDED_REFERENCES`) and the target list is read
 * fresh from the database at start time, so a row that landed meanwhile is
 * simply not a target.
 *
 * Resume
 * ------
 * Progress is never trusted. On start (and before every call) the script asks
 * the database whether the reference already has a row whose metadata is
 * current — `sourceTextHash` matches its own `original_text`, `promptVersion`
 * is the live prompt, the report is `aiv-12` with `origin: 'generated'`. Such a
 * row is adopted, not regenerated. A row that exists but is *not* current is
 * left alone and reported: it is pre-existing prose this script has no mandate
 * to rewrite.
 *
 * Spend
 * -----
 * `scripts/lib/aiv-usage` journals every provider reply per call, so retries are
 * counted twice (they were billed twice). The ledger is the cap's source of
 * truth and is cumulative across resumes. The cap defaults to $15 and is
 * checked before a row is started and after every call.
 *
 * Modes
 *   --measure   read-only: write the target list + census
 *   --run       generate (paid, capped, locked)
 *   --verify    read-only: re-measure and check the last run's record
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/warm-canon-cache.ts --measure
 *   ... --run [--max-usd=15] [--concurrency=4] [--limit=N]
 *   ... --verify
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { execSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import { englishToGreekVerse, greekToEnglishVerse } from '../lib/bible/greek-versification'
import { englishToHebrewVerse, hebrewToEnglishVerse } from '../lib/bible/hebrew-versification'
import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent, VERIFIER_VERSION } from '../lib/verification'
import { costOf, UsageLedger, type Usage } from './lib/aiv-usage'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGETS_PATH = 'docs/audits/2026-11-17-warm-canon-cache-targets.json'
const RECORD_PATH = 'docs/audits/2026-11-17-warm-canon-cache.json'
const LOCK_PATH = '/tmp/warm-canon-cache.lock'
const JOURNAL_PATH = '/tmp/warm-canon-cache-attempts.jsonl'
const USAGE_PATH = '/tmp/warm-canon-cache-usage.jsonl'

const DEFAULT_CAP_USD = 15
/** Conservative reservation per row, used only for the pre-call budget gate. */
const ROW_RESERVATION_USD = 0.03
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
const MAX_ATTEMPTS = 3
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 240_000
const PAGE = 500
const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at,updated_at'
/** The snapshot columns only: metadata is not prose and can be large. */
const PROSE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies'

/**
 * The concurrent worker's targets. Never generated here even if the fresh
 * read still shows them missing, so the same row is not paid for twice.
 */
const EXCLUDED_REFERENCES = new Set([
  'Song Of Songs 2:17',
  'Song Of Songs 5:14',
  'Song Of Songs 5:15',
  'Song Of Songs 5:16',
  'Song Of Songs 8:14',
  'Luke 8:14',
  'Luke 8:15',
  'Luke 8:16',
  'Luke 8:17',
  'Luke 8:18',
  'Luke 8:19',
])

type Language = 'hebrew' | 'greek'

interface VerseKey {
  book: string
  chapter: number
  verse: number
}

interface Target {
  reference: string
  sourceLanguage: Language
  stored: VerseKey
}

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

interface TargetFile {
  measured_at: string
  exclusions: string[]
  hebrew: { canon: number; cached: number; missing: number; by_book: Record<string, number> }
  greek: { canon: number; cached: number; missing: number; by_book: Record<string, number> }
  blocked_no_critical_text: string[]
  no_oracle: string[]
  targets: Array<{ reference: string; sourceLanguage: Language; stored: string }>
}

interface Census {
  total_rows: number
  hebrew_rows: number
  hebrew_servable: number
  greek_rows: number
  hebrew_canon: number
  greek_canon: number
  hebrew_cached_in_canon: number
  greek_cached_in_canon: number
  hebrew_uncached: number
  greek_uncached: number
  uncached_by_book: Record<string, number>
  blocked_no_critical_text: string[]
  no_oracle: string[]
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function client(): SupabaseClient {
  const { url, key } = credentials()
  return createClient(url, key, { auth: { persistSession: false } })
}

function arg(name: string): string | null {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`))
  if (hit) return hit.slice(name.length + 3)
  return process.argv.includes(`--${name}`) ? '' : null
}

function chunk<T>(items: ReadonlyArray<T>, size: number): T[][] {
  const out: T[][] = []
  for (let index = 0; index < items.length; index += size) out.push(items.slice(index, index + size))
  return out
}

function displayBook(book: string): string {
  return book === 'Song of Songs' ? 'Song Of Songs' : book
}

function referenceOf(book: string, chapter: number, verse: number): string {
  return `${displayBook(book)} ${chapter}:${verse}`
}

function bookOf(reference: string): string {
  return reference.replace(/ \d+:\d+$/, '')
}

function tally(references: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const reference of references) {
    const book = bookOf(reference)
    counts[book] = (counts[book] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort((left, right) => right[1] - left[1]))
}

/** Pages a PostgREST read to completion. */
async function scan<T>(
  supabase: SupabaseClient,
  table: string,
  columns: string,
  filter: (query: any) => any,
): Promise<T[]> {
  const out: T[] = []
  for (let from = 0; ; from += PAGE) {
    const query = filter(supabase.from(table).select(columns))
    const { data, error } = await query.range(from, from + PAGE - 1)
    if (error) throw new Error(`${table} page ${from}: ${error.message}`)
    const rows = (data ?? []) as T[]
    out.push(...rows)
    if (rows.length < PAGE) break
  }
  return out
}

/** One row per canon verse: `word_index = 1` / `position = 1` is the start. */
async function storedVerses(supabase: SupabaseClient, language: Language): Promise<VerseKey[]> {
  if (language === 'hebrew') {
    return scan<VerseKey>(
      supabase,
      'hebrew_occurrences',
      'book,chapter,verse',
      (query) => query.eq('word_index', 1).gt('verse', 0).order('book').order('chapter').order('verse'),
    )
  }
  return scan<VerseKey>(
    supabase,
    'greek_occurrences',
    'book,chapter,verse',
    (query) =>
      query.eq('position', 1).eq('text_base', 'na').gt('verse', 0).order('book').order('chapter').order('verse'),
  )
}

async function cachedReferences(supabase: SupabaseClient): Promise<Record<Language, Set<string>>> {
  const rows = await scan<{ reference: string; source_language: string }>(
    supabase,
    'cached_translations',
    'reference,source_language',
    (query) =>
      query
        .eq('ui_language', 'en')
        .eq('translation_style', 'theological')
        .order('reference')
        .order('source_language'),
  )
  const hebrew = new Set<string>()
  const greek = new Set<string>()
  for (const row of rows) {
    if (row.source_language === 'hebrew') hebrew.add(row.reference)
    else if (row.source_language === 'greek') greek.add(row.reference)
  }
  return { hebrew, greek }
}

/**
 * Every English reference the read path can serve for this corpus: the WEB
 * chapter map, filtered to references whose stored verse exists. A psalm
 * superscription is not an English reference and is skipped by the forward
 * map; Nehemiah 7:68 has no Hebrew verse and is recorded, not targeted.
 */
function englishCanon(
  books: ReadonlyArray<string>,
  stored: ReadonlySet<string>,
  language: Language,
): { canon: string[]; noOracle: string[] } {
  const canon: string[] = []
  const noOracle: string[] = []
  for (const book of books) {
    const englishBook = book === 'Song of Songs' ? 'Song of Solomon' : book
    for (let chapter = 1; ; chapter += 1) {
      const count = expectedVerseCount(englishBook.toLowerCase(), chapter)
      if (count === null) break
      for (let verse = 1; verse <= count; verse += 1) {
        const reference = referenceOf(book, chapter, verse)
        const mapped =
          language === 'hebrew'
            ? englishToHebrewVerse(book, chapter, verse)
            : englishToGreekVerse(book, chapter, verse)
        if (mapped.unresolved) {
          noOracle.push(reference)
          continue
        }
        if (!stored.has(`${book}|${mapped.chapter}:${mapped.verse}`)) {
          noOracle.push(reference)
          continue
        }
        canon.push(reference)
      }
    }
  }
  return { canon, noOracle }
}

async function measure(supabase: SupabaseClient, write: boolean): Promise<{
  census: Census
  targets: Target[]
  targetFile: TargetFile
  hebrewCanonSet: Set<string>
  greekCanonSet: Set<string>
}> {
  const [hebStored, grkStored, cached] = await Promise.all([
    storedVerses(supabase, 'hebrew'),
    storedVerses(supabase, 'greek'),
    cachedReferences(supabase),
  ])
  const hebKeys = new Set(hebStored.map((row) => `${row.book}|${row.chapter}:${row.verse}`))
  const grkKeys = new Set(grkStored.map((row) => `${row.book}|${row.chapter}:${row.verse}`))
  const hebBooks = [...new Set(hebStored.map((row) => row.book))]
  const grkBooks = [...new Set(grkStored.map((row) => row.book))]

  const heb = englishCanon(hebBooks, hebKeys, 'hebrew')
  const grk = englishCanon(grkBooks, grkKeys, 'greek')

  // A reference the critical text omits: the route refuses it by design, so it
  // is recorded rather than billed. Detected by the absent NA coordinate the
  // canon builder already skipped (`noOracle`), which for Greek means TR-only
  // or no rows at all.
  const hebrewMissing = heb.canon.filter((reference) => !cached.hebrew.has(reference)).sort()
  const greekMissing = grk.canon.filter((reference) => !cached.greek.has(reference)).sort()

  const hebCanonSet = new Set(heb.canon)
  const grkCanonSet = new Set(grk.canon)

  const census: Census = {
    total_rows: -1,
    hebrew_rows: -1,
    hebrew_servable: [...cached.hebrew].filter((reference) => hebCanonSet.has(reference)).length,
    greek_rows: -1,
    hebrew_canon: heb.canon.length,
    greek_canon: grk.canon.length,
    hebrew_cached_in_canon: [...cached.hebrew].filter((reference) => hebCanonSet.has(reference)).length,
    greek_cached_in_canon: [...cached.greek].filter((reference) => grkCanonSet.has(reference)).length,
    hebrew_uncached: hebrewMissing.length,
    greek_uncached: greekMissing.length,
    uncached_by_book: tally([...hebrewMissing, ...greekMissing]),
    blocked_no_critical_text: grk.noOracle,
    no_oracle: [...heb.noOracle, ...grk.noOracle],
  }
  const counts = await countsByLanguage(supabase)
  census.total_rows = counts.total
  census.hebrew_rows = counts.hebrew
  census.greek_rows = counts.greek

  // Explicit, chunked reference list: the run iterates this, not a query.
  const targets: Target[] = []
  for (const reference of hebrewMissing) {
    if (EXCLUDED_REFERENCES.has(reference)) continue
    const stored = englishToHebrewVerse(bookOf(reference), ...coordinate(reference))
    targets.push({
      reference,
      sourceLanguage: 'hebrew',
      stored: { book: bookOf(reference), chapter: stored.chapter, verse: stored.verse },
    })
  }
  for (const reference of greekMissing) {
    if (EXCLUDED_REFERENCES.has(reference)) continue
    const stored = englishToGreekVerse(bookOf(reference), ...coordinate(reference))
    targets.push({
      reference,
      sourceLanguage: 'greek',
      stored: { book: bookOf(reference), chapter: stored.chapter, verse: stored.verse },
    })
  }

  const targetFile: TargetFile = {
    measured_at: new Date().toISOString(),
    exclusions: [...EXCLUDED_REFERENCES],
    hebrew: {
      canon: heb.canon.length,
      cached: census.hebrew_cached_in_canon,
      missing: hebrewMissing.length,
      by_book: tally(hebrewMissing),
    },
    greek: {
      canon: grk.canon.length,
      cached: census.greek_cached_in_canon,
      missing: greekMissing.length,
      by_book: tally(greekMissing),
    },
    blocked_no_critical_text: grk.noOracle,
    no_oracle: [...heb.noOracle, ...grk.noOracle],
    targets: targets.map((target) => ({
      reference: target.reference,
      sourceLanguage: target.sourceLanguage,
      stored: `${target.stored.chapter}:${target.stored.verse}`,
    })),
  }

  if (write) {
    writeFileSync(TARGETS_PATH, `${JSON.stringify(targetFile, null, 2)}\n`)
    writeFileSync(
      '/tmp/warm-canon-cache-targets.json',
      `${JSON.stringify(targets.map((target) => target.reference))}\n`,
    )
  }
  return { census, targets, targetFile, hebrewCanonSet: hebCanonSet, greekCanonSet: grkCanonSet }
}

function coordinate(reference: string): [number, number] {
  const match = reference.match(/ (\d+):(\d+)$/)
  if (!match) throw new Error(`bad reference ${reference}`)
  return [Number(match[1]), Number(match[2])]
}

async function countsByLanguage(
  supabase: SupabaseClient,
): Promise<{ total: number; hebrew: number; greek: number }> {
  const total = await count(supabase, () => supabase.from('cached_translations').select('*', { count: 'exact', head: true }))
  const hebrew = await count(supabase, () =>
    supabase
      .from('cached_translations')
      .select('*', { count: 'exact', head: true })
      .eq('source_language', 'hebrew'),
  )
  const greek = await count(supabase, () =>
    supabase
      .from('cached_translations')
      .select('*', { count: 'exact', head: true })
      .eq('source_language', 'greek'),
  )
  return { total, hebrew, greek }
}

async function count(supabase: SupabaseClient, run: () => PromiseLike<{ count: number | null; error: unknown }>): Promise<number> {
  const { count: value, error } = await run()
  if (error) throw new Error(`count: ${String((error as { message?: string }).message ?? error)}`)
  return value ?? -1
}

async function rowsByReferences(
  supabase: SupabaseClient,
  references: ReadonlyArray<string>,
): Promise<CachedRow[]> {
  const out: CachedRow[] = []
  for (const batch of chunk([...references], 50)) {
    const { data, error } = await supabase.from('cached_translations').select(CACHE_COLUMNS).in('reference', batch)
    if (error) throw new Error(`cached_translations by reference: ${error.message}`)
    out.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return out
}

/** True when the stored row is whole: its own source, live prompt, fresh report. */
function isCurrentRow(row: CachedRow): boolean {
  const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
  if (provenance.status !== 'current') return false
  const metadata = (row.metadata ?? {}) as Record<string, unknown>
  if (metadata.promptVersion !== AIV_PROMPT_VERSION) return false
  const report = metadata.verification
  if (!reportIsCurrent(report) || (report as { origin?: string }).origin !== 'generated') return false
  return typeof row.translation === 'string' && row.translation.trim().length > 0
}

function gradeOf(row: CachedRow): string {
  const report = (row.metadata ?? {}).verification as
    | { ledger?: { grade?: unknown }; status?: unknown }
    | undefined
  return typeof report?.ledger?.grade === 'string' ? report.ledger.grade : 'none'
}

// ---------------------------------------------------------------------------
// Spend accounting
// ---------------------------------------------------------------------------

const usageStore = new AsyncLocalStorage<Usage>()
const callContext = new AsyncLocalStorage<{ id: string; attempt: number }>()
let usageLedger: UsageLedger | null = null

/**
 * Read `usage` off every DeepSeek reply without touching the route: the handler
 * calls the global `fetch`. Each reply is journaled immediately, so a killed
 * process has already recorded the calls it was billed for.
 */
function instrumentDeepSeekUsage(): void {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await realFetch(input, init)
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url
    if (!url.includes('api.deepseek.com')) return response
    const sink = usageStore.getStore()
    if (!sink) return response
    try {
      const data = (await response.clone().json()) as {
        usage?: { prompt_tokens?: number; completion_tokens?: number }
      }
      const prompt = data.usage?.prompt_tokens ?? 0
      const completion = data.usage?.completion_tokens ?? 0
      sink.prompt += prompt
      sink.completion += completion
      const context = callContext.getStore()
      if (usageLedger && context && (prompt > 0 || completion > 0)) {
        usageLedger.recordCall({ id: context.id, attempt: context.attempt, usage: { prompt, completion }, ok: response.ok })
      }
    } catch {
      // An error body with no usable counters; the status reports the failure.
    }
    return response
  }
}

function ledgerSpend(): number {
  if (!usageLedger) return 0
  return usageLedger.spend(new Map(), PRICE).usd
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

interface Attempt {
  ok: boolean
  status: number
  error: string
  prompt: number
  completion: number
  row?: CachedRow
}

function requestBody(target: Target, secret: string) {
  const headers = new Headers({
    'content-type': 'application/json',
    // Suppress the route's hot-passage warm-up: this batch must not spawn
    // background generations of its own.
    'x-hot-passage-warm': '1',
    'x-aiv-regenerate': secret,
  })
  return {
    json: async () => ({
      passage: target.reference,
      sourceLanguage: target.sourceLanguage,
      translationStyle: 'theological',
      mode: 'auto',
      context: { uiLanguage: 'en' },
    }),
    nextUrl: { origin: 'http://localhost' },
    headers,
  }
}

/** One route call, then validation of the row it wrote. Never writes SQL. */
async function attemptRow(
  supabase: SupabaseClient,
  post: Post,
  secret: string,
  target: Target,
): Promise<Attempt> {
  const usage: Usage = { prompt: 0, completion: 0 }
  return usageStore.run(usage, async (): Promise<Attempt> => {
    let status = 0
    let payload: { success?: boolean; cached?: boolean; error?: string; message?: string } = {}
    try {
      const response = await post(requestBody(target, secret))
      status = response.status
      payload = (await response.json().catch(() => ({}))) as typeof payload
    } catch (error) {
      return {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : String(error),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (status !== 200 || payload.success !== true) {
      return {
        ok: false,
        status,
        error: `${status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim(),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (payload.cached) {
      return {
        ok: false,
        status,
        error: 'route served the cache; x-aiv-regenerate was not honoured',
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    // The response is not proof: the cache write logs a failure and still
    // answers 200. Read the row back.
    const [row] = await rowsByReferences(supabase, [target.reference])
    if (!row) {
      return { ok: false, status, error: 'row did not appear after generation', prompt: usage.prompt, completion: usage.completion }
    }
    const script = row.original_text ?? ''
    if (target.sourceLanguage === 'hebrew') {
      if (!/[\u0590-\u05ff]/.test(script) || /[\u0370-\u03ff\u1f00-\u1fff]/.test(script)) {
        return { ok: false, status, error: 'stored source text is not Hebrew', prompt: usage.prompt, completion: usage.completion, row }
      }
    } else if (!/[\u0370-\u03ff\u1f00-\u1fff]/.test(script)) {
      return { ok: false, status, error: 'stored source text is not Greek', prompt: usage.prompt, completion: usage.completion, row }
    }
    if (!isCurrentRow(row)) {
      const provenance = aivSourceTextProvenance(row.metadata, row.original_text).status
      return {
        ok: false,
        status,
        error: `row is not current (provenance=${provenance})`,
        prompt: usage.prompt,
        completion: usage.completion,
        row,
      }
    }
    return { ok: true, status, error: '', prompt: usage.prompt, completion: usage.completion, row }
  })
}

function backoffMs(attempt: number): number {
  return 2_000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 1_000)
}

function retryable(status: number): boolean {
  return status === 0 || status === 429 || status >= 500
}

type RowOutcome =
  | { status: 'generated'; reference: string; attempts: number; row: CachedRow }
  | { status: 'failed'; reference: string; attempts: number; error: string }
  | { status: 'skipped'; reference: string; reason: string }

interface RunRecord {
  mode: 'run'
  started_at: string
  finished_at?: string
  git_head: string
  cap_usd: number
  concurrency: number
  exclusions: string[]
  targets_total: number
  targets_by_book: Record<string, number>
  blocked_no_critical_text: number
  generated: number
  failed: number
  skipped_existing_current: number
  skipped_occupied_noncurrent: string[]
  adopted: string[]
  spend_usd: number
  projected_usd: number
  cap_hit: boolean
  counts_before: Census
  counts_after?: Census
  remaining_after?: Record<string, number>
  digests?: {
    before_rows: number
    before_prose_digest: string
    after_rows: number
    after_prose_digest: string
    equal: boolean
    /** Pre-existing rows whose prose this run rewrote. Must be 0. */
    existing_rows_moved: number
    moved_references: string[]
    /** Pre-existing rows a concurrent reader or worker rewrote during the window. */
    external_rows_moved: Array<{
      reference: string
      updated_at: string
      verification_origin: string
      needs_regeneration: boolean
    }>
    existing_rows_deleted: number
    metadata_writes_after_start: string[]
  }
  conformance?: {
    rows: number
    hash_matches_own_text: number
    hash_missing: number
    report_aiv12: number
    prompt_current: number
    origin_generated: number
    needs_regeneration: number
    failures: Array<{ reference: string; problem: string }>
  }
  failures: Array<{ reference: string; attempts: number; error: string }>
  samples: Array<{ reference: string; source: string; english: string; grade: string; status: string }>
  per_book: Record<string, { generated: number; failed: number }>
}

/** SHA-256 over identity + prose, one row. Stable jsonb ordering. */
function proseDigest(row: CachedRow): string {
  return sourceTextHash(
    [
      row.reference,
      row.source_language,
      row.ui_language,
      row.translation_style,
      row.generation_mode,
      row.original_text ?? '',
      row.transliteration ?? '',
      row.translation ?? '',
      JSON.stringify(row.insights ?? null),
      JSON.stringify(row.word_studies ?? null),
    ].join('\u001f'),
  )
}

async function snapshot(supabase: SupabaseClient): Promise<{ rows: number; digest: string; byId: Map<string, string> }> {
  const byId = new Map<string, string>()
  let rows = 0
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(PROSE_COLUMNS)
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`snapshot page ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    for (const row of batch) byId.set(row.id, proseDigest(row))
    rows += batch.length
    if (batch.length < PAGE) break
  }
  const digest = sourceTextHash([...byId.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([id, hash]) => `${id}:${hash}`).join('\n'))
  return { rows, digest, byId }
}

async function run(supabase: SupabaseClient): Promise<void> {
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')
  const cap = Math.min(Number(arg('max-usd') ?? DEFAULT_CAP_USD), DEFAULT_CAP_USD)
  if (!Number.isFinite(cap) || cap <= 0) throw new Error('--max-usd must be a positive number')
  const concurrency = Math.max(1, Math.min(4, Number(arg('concurrency') ?? 4)))
  const limit = arg('limit') === null ? Infinity : Number(arg('limit'))
  const dry = arg('dry') !== null

  // Fresh target read at start time, with the exclusions applied.
  const { census, targets: allTargets, targetFile } = await measure(supabase, true)
  const targets = allTargets.slice(0, limit)
  if (targets.length === 0) {
    console.log('no uncached canon references; nothing to do')
    return
  }
  console.log(
    `targets ${targets.length} (hebrew ${targetFile.hebrew.missing}, greek ${targetFile.greek.missing}); ` +
      `excluded ${[...EXCLUDED_REFERENCES].length}; cap $${cap}`,
  )
  console.log(`by book: ${JSON.stringify(tally(targets.map((target) => target.reference)))}`)

  if (dry) return

  const lock = acquireLock({ path: LOCK_PATH })
  console.log(`run lock acquired (${LOCK_PATH}, pid ${lock.record.pid})`)

  const gitHead = (() => {
    try {
      return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim()
    } catch {
      return 'unknown'
    }
  })()

  const record: RunRecord = {
    mode: 'run',
    started_at: new Date().toISOString(),
    git_head: gitHead,
    cap_usd: cap,
    concurrency,
    exclusions: [...EXCLUDED_REFERENCES],
    targets_total: targets.length,
    targets_by_book: tally(targets.map((target) => target.reference)),
    blocked_no_critical_text: targetFile.blocked_no_critical_text.length,
    generated: 0,
    failed: 0,
    skipped_existing_current: 0,
    skipped_occupied_noncurrent: [],
    adopted: [],
    spend_usd: 0,
    projected_usd: Number((targets.length * 0.0034).toFixed(2)),
    cap_hit: false,
    counts_before: census,
    failures: [],
    samples: [],
    per_book: {},
  }

  // Live-state reconciliation, never a progress marker.
  const existing = await rowsByReferences(supabase, targets.map((target) => target.reference))
  const byReference = new Map(existing.map((row) => [row.reference, row]))
  const pending: Target[] = []
  for (const target of targets) {
    const row = byReference.get(target.reference)
    if (!row) {
      pending.push(target)
      continue
    }
    if (isCurrentRow(row)) {
      record.adopted.push(target.reference)
    } else {
      record.skipped_occupied_noncurrent.push(target.reference)
    }
  }
  // A target is a reference with no row at measure time, so anything adopted
  // here landed between the census and this read: a replay of an interrupted
  // run, or the concurrent worker.
  record.skipped_existing_current = record.adopted.length

  if (pending.length === 0) {
    console.log('every target is already current; nothing to generate')
    record.finished_at = new Date().toISOString()
    writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
    lock.release()
    return
  }

  // Digest every row that exists *now* (before the first call), prose only.
  const before = await snapshot(supabase)
  console.log(`snapshot ${before.rows} rows; digest ${before.digest.slice(0, 16)}…`)

  // Prior attempt journal: an exhausted row is not retried, so a crash cannot
  // turn into a second bill for a verse that already failed three times.
  const priorAttempts = new Map<string, { attempts: number; lastError: string }>()
  if (existsSync(JOURNAL_PATH)) {
    for (const line of readFileSync(JOURNAL_PATH, 'utf8').split('\n')) {
      if (!line.trim()) continue
      try {
        const entry = JSON.parse(line) as { id?: string; attempts?: number; ok?: boolean; error?: string }
        if (typeof entry.id !== 'string') continue
        if (entry.ok) {
          priorAttempts.delete(entry.id)
        } else {
          const previous = priorAttempts.get(entry.id)
          priorAttempts.set(entry.id, {
            attempts: Math.max(previous?.attempts ?? 0, Number(entry.attempts ?? 0)),
            lastError: entry.error ?? 'unknown',
          })
        }
      } catch {
        // Torn final line after a kill: the live-state read is the fallback.
      }
    }
  }

  instrumentDeepSeekUsage()
  usageLedger = new UsageLedger({ path: USAGE_PATH, runId: `${process.pid}-${new Date().toISOString()}` })
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  const outcomes: RowOutcome[] = []
  let stopped = false
  let cursor = 0
  // The ledger is authoritative; this mirror keeps the per-call budget gate
  // O(1) instead of re-parsing the journal for every row.
  let spendUsd = ledgerSpend()

  const journal = (entry: Record<string, unknown>) => {
    appendFileSync(JOURNAL_PATH, `${JSON.stringify(entry)}\n`, 'utf8')
  }

  const generate = async (target: Target): Promise<RowOutcome> => {
    if (stopped) return { status: 'skipped', reference: target.reference, reason: 'cap reached' }
    const prior = priorAttempts.get(target.reference)
    if (prior && prior.attempts >= MAX_ATTEMPTS) {
      return { status: 'failed', reference: target.reference, attempts: prior.attempts, error: `exhausted in an earlier run: ${prior.lastError}` }
    }
    // Re-check the row immediately before spending: a concurrent writer may
    // have inserted it since the target list was built.
    const [current] = await rowsByReferences(supabase, [target.reference])
    if (current) {
      if (isCurrentRow(current)) {
        record.skipped_existing_current += 1
        return { status: 'skipped', reference: target.reference, reason: 'already current (concurrent insert)' }
      }
      record.skipped_occupied_noncurrent.push(target.reference)
      return { status: 'skipped', reference: target.reference, reason: 'occupied by a non-current pre-existing row' }
    }

    let lastError = 'unknown failure'
    for (let attemptNo = 1; attemptNo <= MAX_ATTEMPTS; attemptNo += 1) {
      if (stopped) return { status: 'skipped', reference: target.reference, reason: 'cap reached' }
      if (spendUsd + ROW_RESERVATION_USD > cap) {
        stopped = true
        record.cap_hit = true
        return { status: 'skipped', reference: target.reference, reason: 'cap reached' }
      }
      const started = Date.now()
      let result: Attempt
      // The watchdog guards one attempt; it is not a handle the run may leak.
      // Leaving it referenced held the event loop open for up to ROW_TIMEOUT_MS
      // *after* the last row, so a finished batch looked hung at 0% CPU with
      // its record already written. Clear it as soon as the attempt settles.
      let watchdog: ReturnType<typeof setTimeout> | undefined
      try {
        const work = callContext.run({ id: target.reference, attempt: attemptNo }, () =>
          attemptRow(supabase, POST, secret, target),
        )
        work.catch(() => {})
        result = await Promise.race([
          work,
          new Promise<Attempt>((resolve) => {
            watchdog = setTimeout(
              () => resolve({ ok: false, status: 0, error: `timed out after ${ROW_TIMEOUT_MS}ms`, prompt: 0, completion: 0 }),
              ROW_TIMEOUT_MS,
            )
          }),
        ])
      } catch (error) {
        result = { ok: false, status: 0, error: error instanceof Error ? error.message : String(error), prompt: 0, completion: 0 }
      } finally {
        if (watchdog) clearTimeout(watchdog)
      }
      spendUsd += costOf({ prompt: result.prompt, completion: result.completion }, PRICE)
      if (spendUsd >= cap) {
        stopped = true
        record.cap_hit = true
      }
      journal({
        kind: 'attempt',
        at: new Date().toISOString(),
        id: target.reference,
        reference: target.reference,
        attempt: attemptNo,
        ok: result.ok,
        status: result.status,
        error: result.ok ? null : result.error,
        ms: Date.now() - started,
        prompt: result.prompt,
        completion: result.completion,
      })
      if (result.ok) return { status: 'generated', reference: target.reference, attempts: attemptNo, row: result.row! }
      lastError = result.error
      console.log(`retry ${target.reference} (${attemptNo}/${MAX_ATTEMPTS}): ${result.error}`)
      if (!retryable(result.status) || attemptNo === MAX_ATTEMPTS) break
      await new Promise((resolve) => setTimeout(resolve, backoffMs(attemptNo)))
    }
    return { status: 'failed', reference: target.reference, attempts: MAX_ATTEMPTS, error: lastError }
  }

  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= pending.length || stopped) return
      const target = pending[index]
      let outcome: RowOutcome
      try {
        outcome = await generate(target)
      } catch (error) {
        outcome = {
          status: 'failed',
          reference: target.reference,
          attempts: 0,
          error: error instanceof Error ? error.message : String(error),
        }
      }
      outcomes.push(outcome)
      const book = bookOf(target.reference)
      record.per_book[book] ??= { generated: 0, failed: 0 }
      if (outcome.status === 'generated') {
        record.generated += 1
        record.per_book[book].generated += 1
      } else if (outcome.status === 'failed') {
        record.failed += 1
        record.per_book[book].failed += 1
        record.failures.push({ reference: outcome.reference, attempts: outcome.attempts, error: outcome.error })
        console.log(`FAILED ${outcome.reference}: ${outcome.error}`)
      }
      const done = record.generated + record.failed
      if (done % 10 === 0) {
        // Reconcile the mirror with the journal: a call whose attempt timed out
        // still billed and is on disk, which the mirror cannot see.
        spendUsd = Math.max(spendUsd, ledgerSpend())
        record.spend_usd = Number(spendUsd.toFixed(4))
        console.log(`progress ${done}/${pending.length}; generated ${record.generated}; failed ${record.failed}; spend $${record.spend_usd}`)
        writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: concurrency }, () => worker()))
  } finally {
    record.spend_usd = Number(ledgerSpend().toFixed(4))
    record.finished_at = new Date().toISOString()

    // Post-run proof: re-read every row and compare against the pre-run map.
    const after = await snapshot(supabase)
    const moved: string[] = []
    let deleted = 0
    for (const [id, digest] of before.byId) {
      const observed = after.byId.get(id)
      if (observed === undefined) {
        deleted += 1
        continue
      }
      if (observed !== digest) moved.push(id)
    }
    // Map ids back to references for the report.
    const movedRows =
      moved.length === 0
        ? []
        : await scan<CachedRow>(
            supabase,
            'cached_translations',
            CACHE_COLUMNS,
            (query) => query.in('id', moved),
          )
    // Attribution: a reference this run never asked the route for cannot have
    // been written by this run. The journal is the complete list of calls.
    const calledReferences = new Set(outcomes.map((outcome) => outcome.reference))
    const byThisRun = movedRows.filter((row) => calledReferences.has(row.reference))
    const external = movedRows.filter((row) => !calledReferences.has(row.reference))
    record.digests = {
      before_rows: before.rows,
      before_prose_digest: before.digest,
      after_rows: after.rows,
      after_prose_digest: after.digest,
      equal: before.digest === after.digest,
      existing_rows_moved: byThisRun.length,
      moved_references: byThisRun.map((row) => row.reference),
      external_rows_moved: external.map((row) => ({
        reference: row.reference,
        updated_at: row.updated_at,
        verification_origin: String(
          ((row.metadata ?? {}).verification as { origin?: unknown } | undefined)?.origin ?? 'none',
        ),
        needs_regeneration: (row.metadata ?? {}).needsRegeneration === true,
      })),
      existing_rows_deleted: deleted,
      metadata_writes_after_start: await metadataWritesSince(supabase, record.started_at),
    }

    // Conformance of the rows this run wrote.
    const generatedReferences = outcomes
      .filter((outcome): outcome is Extract<RowOutcome, { status: 'generated' }> => outcome.status === 'generated')
      .map((outcome) => outcome.reference)
    if (generatedReferences.length > 0) {
      const rows = await rowsByReferences(supabase, generatedReferences)
      const problems: Array<{ reference: string; problem: string }> = []
      let hashOk = 0
      let hashMissing = 0
      let reportOk = 0
      let promptOk = 0
      let originOk = 0
      let needsRegeneration = 0
      for (const reference of generatedReferences) {
        const row = rows.find((candidate) => candidate.reference === reference)
        if (!row) {
          problems.push({ reference, problem: 'row disappeared after the run' })
          continue
        }
        const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
        if (provenance.status !== 'current') {
          hashMissing += provenance.status === 'legacy' ? 1 : 0
          problems.push({ reference, problem: `sourceTextHash ${provenance.status}` })
        } else {
          hashOk += 1
        }
        const metadata = (row.metadata ?? {}) as Record<string, unknown>
        if (reportIsCurrent(metadata.verification)) reportOk += 1
        else problems.push({ reference, problem: 'verification report is not current' })
        if (metadata.promptVersion === AIV_PROMPT_VERSION) promptOk += 1
        else problems.push({ reference, problem: `promptVersion ${String(metadata.promptVersion)}` })
        if ((metadata.verification as { origin?: string } | undefined)?.origin === 'generated') originOk += 1
        if (metadata.needsRegeneration === true) needsRegeneration += 1
      }
      record.conformance = {
        rows: generatedReferences.length,
        hash_matches_own_text: hashOk,
        hash_missing: hashMissing,
        report_aiv12: reportOk,
        prompt_current: promptOk,
        origin_generated: originOk,
        needs_regeneration: needsRegeneration,
        failures: problems,
      }

      // Ten samples across ten different books.
      const wanted = new Map<string, CachedRow>()
      for (const row of rows) {
        if (!isCurrentRow(row)) continue
        const book = bookOf(row.reference)
        if (wanted.has(book)) continue
        wanted.set(book, row)
        if (wanted.size >= 10) break
      }
      record.samples = [...wanted.values()].map((row) => {
        const report = (row.metadata ?? {}).verification as { status?: string } | undefined
        return {
          reference: row.reference,
          source: row.original_text ?? '',
          english: row.translation,
          grade: gradeOf(row),
          status: String(report?.status ?? 'unknown'),
        }
      })
    }

    // Final census + remaining gap, read fresh.
    const afterMeasure = await measure(supabase, false)
    record.counts_after = afterMeasure.census
    record.remaining_after = afterMeasure.census.uncached_by_book

    writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
    lock.release()

    console.log(
      `done: generated ${record.generated}, failed ${record.failed}, skipped ${record.skipped_existing_current}, ` +
        `spend $${record.spend_usd.toFixed(4)} (cap $${cap}${record.cap_hit ? ', HIT' : ''})`,
    )
    if (record.digests) {
      console.log(
        `existing rows moved: ${record.digests.existing_rows_moved}; deleted: ${record.digests.existing_rows_deleted}; ` +
          `digest equal: ${record.digests.equal}`,
      )
    }
    console.log(`remaining uncached: ${JSON.stringify(record.remaining_after)}`)
    console.log(`record: ${RECORD_PATH}; targets: ${TARGETS_PATH}`)
  }
}

/** Pre-existing rows touched after the run started (metadata-only writes show here). */
async function metadataWritesSince(supabase: SupabaseClient, startedAt: string): Promise<string[]> {
  const rows = await scan<{ reference: string }>(
    supabase,
    'cached_translations',
    'reference',
    (query) => query.gte('updated_at', startedAt).lt('created_at', startedAt).order('reference'),
  )
  return rows.map((row) => row.reference)
}

async function verify(supabase: SupabaseClient): Promise<void> {
  const record = JSON.parse(readFileSync(RECORD_PATH, 'utf8')) as RunRecord
  const { census, targets } = await measure(supabase, false)
  console.log(`census ${JSON.stringify(census, null, 2)}`)
  console.log(`targets still missing: ${targets.length}`)
  console.log(`recorded generated ${record.generated}, failed ${record.failed}, spend $${record.spend_usd}`)

  const references = record.samples.map((sample) => sample.reference)
  const rows = await rowsByReferences(supabase, references)
  for (const sample of record.samples) {
    const row = rows.find((candidate) => candidate.reference === sample.reference)
    if (!row) {
      console.log(`MISSING ${sample.reference}`)
      continue
    }
    const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
    const report = (row.metadata ?? {}).verification as { status?: string } | undefined
    console.log(
      `${row.reference} provenance=${provenance.status} prompt=${String((row.metadata ?? {}).promptVersion)} ` +
        `grade=${gradeOf(row)} status=${String(report?.status)} english=${row.translation.slice(0, 70)}…`,
    )
  }
  const counts = await countsByLanguage(supabase)
  console.log(`rows now ${JSON.stringify(counts)}`)
}

async function main(): Promise<void> {
  const supabase = client()
  if (arg('measure') !== null) {
    const { census, targetFile } = await measure(supabase, true)
    console.log(JSON.stringify({ census, targetFile: { ...targetFile, targets: targetFile.targets.length } }, null, 2))
    return
  }
  if (arg('run') !== null) return run(supabase)
  if (arg('verify') !== null) return verify(supabase)
  throw new Error('one of --measure, --run or --verify is required')
}

main()
  .then(() => {
    // The per-attempt watchdogs are cleared in `generate`, but the Next route
    // module can still hold handles open. Exit explicitly so a launched batch
    // never lingers as a phantom after its record is on disk.
    process.exit(0)
  })
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
