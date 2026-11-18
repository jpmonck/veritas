/**
 * Pre-warm the 193 references the neighbouring-verse repair left empty.
 *
 * Why this exists
 * ---------------
 * Commit `4a0952b` repaired 292 mistranslated-but-correct rows by key
 * operations. Deleting a duplicate leaves the reference it *should* have
 * answered with no `cached_translations` row at all: the deleted row carried
 * the neighbour's verse, so this reference's own verse was never cached. That
 * is a cache miss, not corruption — the route generates on first read — but it
 * means a reader pays the generation latency on that first visit. The user has
 * prioritised eliminating cold-cache latency, so these 193 slots are warmed
 * deliberately at ≈$0.42 (193 × $0.0022).
 *
 * What it writes
 * --------------
 * Nothing directly. Every row is produced by `POST /api/translation/ai` — the
 * in-process handler, the one write path that knows how to produce source,
 * transliteration, prose, provenance and a verification report. Because these
 * are empty slots there is no `x-aiv-regenerate`: an ordinary miss generates
 * and stores under the key the reader asks for. `x-hot-passage-warm: 1`
 * suppresses the hot-passage seeder so this batch cannot spawn background work.
 *
 * The request names `sourceLanguage: "hebrew"` explicitly. The reader sends
 * `hebrew` for the whole Old Testament (and every Daniel/Ezra cache row carries
 * `hebrew` even where the text is Aramaic), so `"auto"` would look up a
 * different key, miss, and pay for a row of the wrong shape. That mistake cost
 * money overnight; this script never uses `auto`.
 *
 * Safety
 * ------
 * - INSERT-only in effect: a reference that already has any row is skipped and
 *   reported before a call is made.
 * - One attempt is wrapped in a `Promise.race` watchdog; the timer is cleared
 *   in `finally` so the batch cannot hang on an orphaned handle, and `main`
 *   exits explicitly.
 * - Per-reference outcomes are written to the committed state file after every
 *   row, so a crash resumes instead of re-paying. Live state is re-read before
 *   each call regardless.
 * - Spend is journaled per provider reply (`scripts/lib/aiv-usage`), capped at
 *   $0.60.
 *
 * Modes
 *   --measure        read-only: write/refresh the target list
 *   --run            generate (paid, capped, locked)
 *   --verify         read-only: oracle + English verification of every warmed row
 *   --canonical-gap  read-only: enumerate canonical references with no row
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/warm-empty-references.ts --measure
 *   ... --run [--max-usd=0.6] [--concurrency=4] [--limit=N]
 *   ... --verify
 *   ... --canonical-gap
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { execSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import { englishToGreekVerse } from '../lib/bible/greek-versification'
import { englishToHebrewVerse } from '../lib/bible/hebrew-versification'
import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent } from '../lib/verification'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { SupabaseClaimOracle } from '../lib/verification/oracle'
import { costOf, UsageLedger, type Usage } from './lib/aiv-usage'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const VERIFICATION = 'docs/audits/2026-11-18-neighbouring-verse-verification.json'
const STATE_PATH = 'docs/audits/2026-11-18-empty-reference-prewarm.json'
const LOCK_PATH = '/tmp/warm-empty-references.lock'
const JOURNAL_PATH = '/tmp/warm-empty-references-attempts.jsonl'
const USAGE_PATH = '/tmp/warm-empty-references-usage.jsonl'

const DEFAULT_CAP_USD = 0.6
/** Conservative reservation per row, used only for the pre-call budget gate. */
const ROW_RESERVATION_USD = 0.02
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
const MAX_ATTEMPTS = 3
const ROW_TIMEOUT_MS = 240_000
const PAGE = 500

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at,updated_at'
const PROSE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies'

type Language = 'hebrew' | 'greek'

interface VerseKey {
  book: string
  chapter: number
  verse: number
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

interface TargetEntry {
  reference: string
  source_language: 'hebrew' | 'greek'
  stored: string | null
  status: 'pending' | 'generated' | 'failed' | 'skipped'
  attempts: number
  error?: string
  row_id?: string
  spend_usd?: number
  at?: string
}

interface RunRecord {
  started_at: string
  finished_at?: string
  git_head: string
  cap_usd: number
  concurrency: number
  targets_total: number
  generated: number
  failed: number
  skipped: number
  spend_usd: number
  spend_usd_run?: number
  cap_hit: boolean
  counts_before: number
  counts_after?: number
  digests_before?: { rows: number; prose_digest: string }
  digests_after?: { rows: number; prose_digest: string }
  added_ids?: string[]
  added_references?: string[]
  existing_rows_moved?: string[]
  unexpected_added?: string[]
}

interface State {
  schema: 1
  measured_at: string
  source: string
  targets: TargetEntry[]
  runs: RunRecord[]
  spend_usd_total: number
  failures: Array<{ reference: string; attempts: number; error: string }>
  verification?: {
    verified_at: string
    checked: number
    passed: number
    failures: Array<{ reference: string; why: string }>
    warnings: Array<{ reference: string; why: string }>
    rows: Array<Record<string, unknown>>
  }
  canonical_gap?: {
    measured_at: string
    canonical_references: number
    references_without_row: string[]
    of_which_targets: string[]
    other_missing: string[]
    no_oracle: string[]
  }
  /** The first non-empty gap measurement, kept after the gap is filled. */
  canonical_gap_before?: {
    measured_at: string
    references_without_row: string[]
    of_which_targets: string[]
    other_missing: string[]
  }
}

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

function arg(name: string): string | null {
  const prefix = `--${name}`
  const found = process.argv.find((value) => value === prefix || value.startsWith(`${prefix}=`))
  if (!found) return null
  if (found === prefix) return 'true'
  return found.slice(prefix.length + 1)
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
}

function gitHead(): string {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

function chunk<T>(items: ReadonlyArray<T>, size: number): T[][] {
  const out: T[][] = []
  for (let index = 0; index < items.length; index += size) out.push(items.slice(index, index + size))
  return out
}

function bookOf(reference: string): string {
  return reference.replace(/ \d+:\d+$/, '')
}

function coordinate(reference: string): [number, number] {
  const match = reference.match(/ (\d+):(\d+)$/)
  if (!match) throw new Error(`bad reference ${reference}`)
  return [Number(match[1]), Number(match[2])]
}

function displayBook(book: string): string {
  return book === 'Song of Songs' ? 'Song Of Songs' : book
}

function referenceOf(book: string, chapter: number, verse: number): string {
  return `${displayBook(book)} ${chapter}:${verse}`
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T
}

// ---------------------------------------------------------------------------
// Target list
// ---------------------------------------------------------------------------

/** The 193 references the neighbouring-verse verifier found with no row. */
function auditedEmptyReferences(): string[] {
  const verification = readJson<{ empty: Array<{ reference: string }> }>(VERIFICATION)
  const seen = new Set<string>()
  const references: string[] = []
  for (const entry of verification.empty) {
    if (seen.has(entry.reference)) continue
    seen.add(entry.reference)
    references.push(entry.reference)
  }
  return references.sort()
}

/** Stored coordinate the reader's English reference maps to, for the audit. */
function storedCoordinateOf(reference: string, language: 'hebrew' | 'greek'): string | null {
  const book = bookOf(reference)
  const [chapter, verse] = coordinate(reference)
  const mapped =
    language === 'hebrew'
      ? englishToHebrewVerse(book, chapter, verse)
      : englishToGreekVerse(book, chapter, verse)
  if (mapped.unresolved) return null
  return `${mapped.chapter}:${mapped.verse}`
}

function emptyState(): State {
  const references = auditedEmptyReferences()
  return {
    schema: 1,
    measured_at: new Date().toISOString(),
    source: VERIFICATION,
    targets: references.map((reference) => ({
      reference,
      source_language: 'hebrew',
      stored: storedCoordinateOf(reference, 'hebrew'),
      status: 'pending',
      attempts: 0,
    })),
    runs: [],
    spend_usd_total: 0,
    failures: [],
  }
}

/** Preserve prior outcomes; a replay only re-measures, never re-pays. */
function loadState(): State {
  const fresh = emptyState()
  if (!existsSync(STATE_PATH)) return fresh
  let prior: State
  try {
    prior = readJson<State>(STATE_PATH)
  } catch {
    return fresh
  }
  const byReference = new Map(prior.targets.map((entry) => [entry.reference, entry]))
  const freshReferences = new Set(fresh.targets.map((entry) => entry.reference))
  const merged = fresh.targets.map((entry) => byReference.get(entry.reference) ?? entry)
  // Targets adopted in an earlier run (the part-2 residual) are not in the
  // audit's 193 and must survive a reload, or their outcomes are lost.
  for (const entry of prior.targets) {
    if (!freshReferences.has(entry.reference)) merged.push(entry)
  }
  merged.sort((left, right) => (left.reference < right.reference ? -1 : 1))
  fresh.targets = merged
  fresh.runs = prior.runs ?? []
  fresh.spend_usd_total = prior.spend_usd_total ?? 0
  fresh.failures = prior.failures ?? []
  fresh.verification = prior.verification
  fresh.canonical_gap = prior.canonical_gap
  fresh.canonical_gap_before = prior.canonical_gap_before
  return fresh
}

function writeState(state: State): void {
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`)
}

function isReaderRow(row: CachedRow, language: 'hebrew' | 'greek'): boolean {
  return (
    row.source_language === language &&
    row.ui_language === 'en' &&
    row.translation_style === 'theological' &&
    row.generation_mode === 'auto'
  )
}

function isCurrentRow(row: CachedRow): boolean {
  const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
  if (provenance.status !== 'current') return false
  const metadata = (row.metadata ?? {}) as Record<string, unknown>
  if (metadata.promptVersion !== AIV_PROMPT_VERSION) return false
  const report = metadata.verification
  if (!reportIsCurrent(report) || (report as { origin?: string }).origin !== 'generated') return false
  return typeof row.translation === 'string' && row.translation.trim().length > 0
}

// ---------------------------------------------------------------------------
// Database reads
// ---------------------------------------------------------------------------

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

async function allReferences(supabase: SupabaseClient): Promise<string[]> {
  const rows = await scan<{ reference: string }>(supabase, 'cached_translations', 'reference', (query) =>
    query.order('reference'),
  )
  return rows.map((row) => row.reference)
}

async function countRows(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('cached_translations')
    .select('*', { count: 'exact', head: true })
  if (error) throw new Error(`count: ${error.message}`)
  return count ?? -1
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

/**
 * Every English reference the read path can serve for this corpus: the WEB
 * chapter map, filtered to references whose stored verse exists. This is the
 * same builder `warm-canon-cache.ts --measure` uses; a psalm superscription is
 * not an English reference and is skipped by the forward map, so it cannot be a
 * canonical target.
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

async function canonicalSets(
  supabase: SupabaseClient,
): Promise<{ hebrew: Set<string>; greek: Set<string>; noOracle: string[] }> {
  const [hebStored, grkStored] = await Promise.all([
    storedVerses(supabase, 'hebrew'),
    storedVerses(supabase, 'greek'),
  ])
  const hebKeys = new Set(hebStored.map((row) => `${row.book}|${row.chapter}:${row.verse}`))
  const grkKeys = new Set(grkStored.map((row) => `${row.book}|${row.chapter}:${row.verse}`))
  const heb = englishCanon([...new Set(hebStored.map((row) => row.book))], hebKeys, 'hebrew')
  const grk = englishCanon([...new Set(grkStored.map((row) => row.book))], grkKeys, 'greek')
  return {
    hebrew: new Set(heb.canon),
    greek: new Set(grk.canon),
    noOracle: [...heb.noOracle, ...grk.noOracle],
  }
}

// ---------------------------------------------------------------------------
// Spend accounting — same instrument as warm-canon-cache.ts
// ---------------------------------------------------------------------------

const usageStore = new AsyncLocalStorage<Usage>()
const callContext = new AsyncLocalStorage<{ id: string; attempt: number }>()
let usageLedger: UsageLedger | null = null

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

/** Journal-only spend, usable in read-only modes without instrumenting fetch. */
function journalSpendUsd(): number {
  if (!existsSync(USAGE_PATH)) return 0
  return new UsageLedger({ path: USAGE_PATH, runId: 'read-only' }).spend(new Map(), PRICE).usd
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

interface Attempt {
  ok: boolean
  cached: boolean
  status: number
  error: string
  prompt: number
  completion: number
  row?: CachedRow
}

function requestBody(entry: TargetEntry) {
  const headers = new Headers({
    'content-type': 'application/json',
    // The batch must not spawn the hot-passage seeder's background work.
    'x-hot-passage-warm': '1',
  })
  return {
    json: async () => ({
      passage: entry.reference,
      // Named explicitly. `auto` would look up a different key and miss.
      sourceLanguage: entry.source_language,
      translationStyle: 'theological',
      mode: 'auto',
      context: { uiLanguage: 'en' },
    }),
    nextUrl: { origin: 'http://localhost' },
    headers,
  }
}

async function attemptRow(
  supabase: SupabaseClient,
  post: Post,
  entry: TargetEntry,
): Promise<Attempt> {
  const usage: Usage = { prompt: 0, completion: 0 }
  return usageStore.run(usage, async (): Promise<Attempt> => {
    let status = 0
    let payload: { success?: boolean; cached?: boolean; error?: string; message?: string } = {}
    try {
      const response = await post(requestBody(entry))
      status = response.status
      payload = (await response.json().catch(() => ({}))) as typeof payload
    } catch (error) {
      return {
        ok: false,
        cached: false,
        status: 0,
        error: error instanceof Error ? error.message : String(error),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (status !== 200 || payload.success !== true) {
      return {
        ok: false,
        cached: false,
        status,
        error: `${status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim(),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (payload.cached) {
      // A row appeared between the pre-call read and the route's lookup. Not a
      // failure: this reference is no longer cold and nothing was spent.
      return { ok: true, cached: true, status, error: '', prompt: usage.prompt, completion: usage.completion }
    }
    // The response is not proof: the cache write logs a failure and still
    // answers 200. Read the row back.
    const rows = await rowsByReferences(supabase, [entry.reference])
    const row = rows.find((candidate) => isReaderRow(candidate, entry.source_language))
    if (!row) {
      return {
        ok: false,
        cached: false,
        status,
        error: 'row did not appear after generation',
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    const script = row.original_text ?? ''
    const scriptOk =
      entry.source_language === 'hebrew'
        ? /[\u0590-\u05ff]/.test(script) && !/[\u0370-\u03ff\u1f00-\u1fff]/.test(script)
        : /[\u0370-\u03ff\u1f00-\u1fff]/.test(script)
    if (!scriptOk) {
      return {
        ok: false,
        cached: false,
        status,
        error: `stored source text is not ${entry.source_language}`,
        prompt: usage.prompt,
        completion: usage.completion,
        row,
      }
    }
    if (!isCurrentRow(row)) {
      const provenance = aivSourceTextProvenance(row.metadata, row.original_text).status
      return {
        ok: false,
        cached: false,
        status,
        error: `row is not current (provenance=${provenance})`,
        prompt: usage.prompt,
        completion: usage.completion,
        row,
      }
    }
    return {
      ok: true,
      cached: false,
      status,
      error: '',
      prompt: usage.prompt,
      completion: usage.completion,
      row,
    }
  })
}

function backoffMs(attempt: number): number {
  return 2_000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 1_000)
}

function retryable(status: number): boolean {
  return status === 0 || status === 429 || status >= 500
}

// ---------------------------------------------------------------------------
// Snapshot / digest
// ---------------------------------------------------------------------------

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
  const digest = sourceTextHash(
    [...byId.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([id, hash]) => `${id}:${hash}`)
      .join('\n'),
  )
  return { rows, digest, byId }
}

// ---------------------------------------------------------------------------
// --run
// ---------------------------------------------------------------------------

async function run(supabase: SupabaseClient, state: State): Promise<void> {
  const cap = Math.min(Number(arg('max-usd') ?? DEFAULT_CAP_USD), DEFAULT_CAP_USD)
  if (!Number.isFinite(cap) || cap <= 0) throw new Error('--max-usd must be a positive number')
  const concurrency = Math.max(1, Math.min(4, Number(arg('concurrency') ?? 4)))
  const limit = arg('limit') === null || arg('limit') === 'true' ? Infinity : Number(arg('limit'))

  // Canonical check: never spend on a reference the read path cannot serve.
  const canonical = await canonicalSets(supabase)
  const isCanonical = (entry: TargetEntry): boolean =>
    entry.source_language === 'hebrew'
      ? canonical.hebrew.has(entry.reference)
      : canonical.greek.has(entry.reference)

  // Part 2's residual: the repair's assignment-class operations vacated labels
  // the 293-row plan never covered. They are the same cold-read class as the
  // audited 193, so `--include-gaps` adopts them as targets before the run.
  if (arg('include-gaps') !== null) {
    const served = new Set(await allReferences(supabase))
    const known = new Set(state.targets.map((entry) => entry.reference))
    const missingCanon = [...canonical.hebrew, ...canonical.greek].filter((reference) => !served.has(reference))
    // A reference adopted by an earlier run is now served, so it is no longer
    // in `missingCanon`; the recorded gap list brings it back into the state
    // file so its row stays verified and accounted for.
    const candidates = new Set([...missingCanon, ...(state.canonical_gap?.other_missing ?? [])])
    let adopted = 0
    for (const reference of [...candidates].sort()) {
      if (known.has(reference)) continue
      const language: 'hebrew' | 'greek' = canonical.hebrew.has(reference) ? 'hebrew' : 'greek'
      state.targets.push({
        reference,
        source_language: language,
        stored: storedCoordinateOf(reference, language),
        status: 'pending',
        attempts: 0,
      })
      known.add(reference)
      adopted += 1
    }
    if (adopted > 0) {
      state.targets.sort((left, right) => (left.reference < right.reference ? -1 : 1))
      console.log(`adopted ${adopted} additional canonical references with no row`)
      writeState(state)
    }
  }

  const notCanonical = state.targets.filter((entry) => !isCanonical(entry))
  if (notCanonical.length > 0) {
    console.log(`refusing: ${notCanonical.length} targets are not canonical references`)
    console.log(JSON.stringify(notCanonical.map((entry) => entry.reference)))
    return
  }

  // Live reconciliation: a reference that already has a row is not cold.
  const existing = await rowsByReferences(supabase, state.targets.map((entry) => entry.reference))
  const atReference = new Map<string, CachedRow[]>()
  for (const row of existing) {
    const bucket = atReference.get(row.reference) ?? []
    bucket.push(row)
    atReference.set(row.reference, bucket)
  }

  const pending: TargetEntry[] = []
  for (const entry of state.targets) {
    const rows = atReference.get(entry.reference) ?? []
    const readerRow = rows.find((row) => isReaderRow(row, entry.source_language))
    if (readerRow) {
      if (isCurrentRow(readerRow)) {
        entry.status = 'generated'
        entry.row_id = readerRow.id
        entry.error = undefined
        entry.at = new Date().toISOString()
      } else {
        entry.status = 'skipped'
        entry.error = 'occupied by a non-current pre-existing row'
      }
      continue
    }
    if (rows.length > 0) {
      entry.status = 'skipped'
      entry.error = `occupied under another key (${rows.map((row) => `${row.source_language}/${row.ui_language}/${row.translation_style}/${row.generation_mode}`).join(', ')})`
      continue
    }
    if (entry.status === 'failed' && entry.attempts >= MAX_ATTEMPTS) continue
    entry.status = 'pending'
    entry.error = undefined
    pending.push(entry)
  }
  writeState(state)

  const targets = pending.slice(0, limit)
  if (targets.length === 0) {
    console.log('every target already has a row; nothing to generate')
    return
  }

  const lock = acquireLock({ path: LOCK_PATH })
  console.log(`run lock acquired (${LOCK_PATH}, pid ${lock.record.pid})`)

  const record: RunRecord = {
    started_at: new Date().toISOString(),
    git_head: gitHead(),
    cap_usd: cap,
    concurrency,
    targets_total: targets.length,
    generated: 0,
    failed: 0,
    skipped: 0,
    spend_usd: 0,
    cap_hit: false,
    counts_before: await countRows(supabase),
  }
  state.runs.push(record)

  const before = await snapshot(supabase)
  record.digests_before = { rows: before.rows, prose_digest: before.digest }
  console.log(`snapshot ${before.rows} rows; digest ${before.digest.slice(0, 16)}…`)

  const priorAttempts = new Map<string, { attempts: number; lastError: string }>()
  if (existsSync(JOURNAL_PATH)) {
    for (const line of readFileSync(JOURNAL_PATH, 'utf8').split('\n')) {
      if (!line.trim()) continue
      try {
        const entry = JSON.parse(line) as { id?: string; attempts?: number; ok?: boolean; error?: string }
        if (typeof entry.id !== 'string') continue
        if (entry.ok) priorAttempts.delete(entry.id)
        else {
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
  const spendAtStart = ledgerSpend()
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  let stopped = false
  let cursor = 0
  let spendUsd = spendAtStart

  const journal = (entry: Record<string, unknown>) => {
    appendFileSync(JOURNAL_PATH, `${JSON.stringify(entry)}\n`, 'utf8')
  }

  const generate = async (entry: TargetEntry): Promise<void> => {
    if (stopped) {
      entry.status = 'skipped'
      entry.error = 'cap reached'
      return
    }
    const prior = priorAttempts.get(entry.reference)
    if (prior && prior.attempts >= MAX_ATTEMPTS) {
      entry.status = 'failed'
      entry.attempts = prior.attempts
      entry.error = `exhausted in an earlier run: ${prior.lastError}`
      return
    }
    // Re-check immediately before spending: a concurrent reader may have
    // generated the row since the census.
    const current = (await rowsByReferences(supabase, [entry.reference])).find((row) =>
      isReaderRow(row, entry.source_language),
    )
    if (current) {
      entry.status = 'generated'
      entry.row_id = current.id
      entry.error = undefined
      entry.at = new Date().toISOString()
      return
    }

    let lastError = 'unknown failure'
    for (let attemptNo = 1; attemptNo <= MAX_ATTEMPTS; attemptNo += 1) {
      if (stopped) {
        entry.status = 'skipped'
        entry.error = 'cap reached'
        return
      }
      if (spendUsd + ROW_RESERVATION_USD > cap) {
        stopped = true
        record.cap_hit = true
        entry.status = 'skipped'
        entry.error = 'cap reached'
        return
      }
      const started = Date.now()
      let result: Attempt
      // The watchdog guards one attempt; it is not a handle the run may leak.
      // An uncleared timer keeps the event loop open after the last row and
      // hangs the batch at 0% CPU with its record already written.
      let watchdog: ReturnType<typeof setTimeout> | undefined
      try {
        const work = callContext.run({ id: entry.reference, attempt: attemptNo }, () =>
          attemptRow(supabase, POST, entry),
        )
        work.catch(() => {})
        result = await Promise.race([
          work,
          new Promise<Attempt>((resolve) => {
            watchdog = setTimeout(
              () =>
                resolve({
                  ok: false,
                  cached: false,
                  status: 0,
                  error: `timed out after ${ROW_TIMEOUT_MS}ms`,
                  prompt: 0,
                  completion: 0,
                }),
              ROW_TIMEOUT_MS,
            )
          }),
        ])
      } catch (error) {
        result = {
          ok: false,
          cached: false,
          status: 0,
          error: error instanceof Error ? error.message : String(error),
          prompt: 0,
          completion: 0,
        }
      } finally {
        if (watchdog) clearTimeout(watchdog)
      }
      const rowSpend = costOf({ prompt: result.prompt, completion: result.completion }, PRICE)
      spendUsd += rowSpend
      if (spendUsd >= cap) {
        stopped = true
        record.cap_hit = true
      }
      journal({
        kind: 'attempt',
        at: new Date().toISOString(),
        id: entry.reference,
        reference: entry.reference,
        attempt: attemptNo,
        ok: result.ok,
        status: result.status,
        error: result.ok ? null : result.error,
        ms: Date.now() - started,
        prompt: result.prompt,
        completion: result.completion,
      })
      entry.attempts = attemptNo
      entry.spend_usd = Number(((entry.spend_usd ?? 0) + rowSpend).toFixed(6))
      entry.at = new Date().toISOString()
      if (result.ok) {
        entry.status = 'generated'
        entry.row_id = result.row?.id
        entry.error = result.cached ? 'route served a concurrent row' : undefined
        return
      }
      lastError = result.error
      console.log(`retry ${entry.reference} (${attemptNo}/${MAX_ATTEMPTS}): ${result.error}`)
      entry.error = lastError
      if (!retryable(result.status) || attemptNo === MAX_ATTEMPTS) break
      await new Promise((resolve) => setTimeout(resolve, backoffMs(attemptNo)))
    }
    entry.status = 'failed'
    entry.error = lastError
  }

  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= targets.length || stopped) return
      const entry = targets[index]
      try {
        await generate(entry)
      } catch (error) {
        entry.status = 'failed'
        entry.error = error instanceof Error ? error.message : String(error)
      }
      if (entry.status === 'generated') record.generated += 1
      else if (entry.status === 'failed') {
        record.failed += 1
        state.failures.push({ reference: entry.reference, attempts: entry.attempts, error: entry.error ?? 'unknown' })
        console.log(`FAILED ${entry.reference}: ${entry.error}`)
      } else record.skipped += 1
      const done = record.generated + record.failed + record.skipped
      if (done % 5 === 0) {
        spendUsd = Math.max(spendUsd, ledgerSpend())
        record.spend_usd = Number(spendUsd.toFixed(4))
        console.log(
          `progress ${done}/${targets.length}; generated ${record.generated}; failed ${record.failed}; spend $${record.spend_usd}`,
        )
        writeState(state)
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: concurrency }, () => worker()))
  } finally {
    // The append-only usage journal is the authority for what was billed; the
    // in-memory mirror is only the pre-call cap gate and can drift by a
    // fraction of a cent. Record the journal number.
    record.spend_usd = Number(ledgerSpend().toFixed(4))
    record.spend_usd_run = Number((record.spend_usd - spendAtStart).toFixed(4))
    record.finished_at = new Date().toISOString()

    const after = await snapshot(supabase)
    record.counts_after = await countRows(supabase)
    record.digests_after = { rows: after.rows, prose_digest: after.digest }

    const addedIds: string[] = []
    for (const id of after.byId.keys()) if (!before.byId.has(id)) addedIds.push(id)
    const moved: string[] = []
    for (const [id, digest] of before.byId) {
      const observed = after.byId.get(id)
      if (observed !== undefined && observed !== digest) moved.push(id)
    }
    record.added_ids = addedIds
    record.existing_rows_moved = moved
    // Resolve the added ids to their references with a direct read.
    const addedReferences: string[] = []
    if (addedIds.length > 0) {
      for (const batch of chunk(addedIds, 50)) {
        const { data, error } = await supabase.from('cached_translations').select(CACHE_COLUMNS).in('id', batch)
        if (error) throw new Error(`added rows: ${error.message}`)
        for (const row of (data ?? []) as unknown as CachedRow[]) addedReferences.push(row.reference)
      }
    }
    record.added_references = addedReferences.sort()
    const targetSet = new Set(state.targets.map((entry) => entry.reference))
    record.unexpected_added = addedReferences.filter((reference) => !targetSet.has(reference))

    // The append-only usage journal is the cap's source of truth and is
    // cumulative across resumes; summing it onto the previous total would
    // count earlier calls twice.
    state.spend_usd_total = Number(Math.max(state.spend_usd_total, ledgerSpend()).toFixed(4))

    writeState(state)
    lock.release()

    console.log(
      `done: generated ${record.generated}, failed ${record.failed}, skipped ${record.skipped}, ` +
        `spend $${record.spend_usd_run!.toFixed(4)} (cumulative $${record.spend_usd.toFixed(4)}; ` +
        `cap $${cap}${record.cap_hit ? ', HIT' : ''})`,
    )
    console.log(`rows ${record.counts_before} → ${record.counts_after}; added ${addedIds.length}; moved ${moved.length}`)
    console.log(`digest ${record.digests_before!.prose_digest} → ${after.digest}`)
    if (record.unexpected_added && record.unexpected_added.length > 0) {
      console.log(`UNEXPECTED ADDITIONS: ${JSON.stringify(record.unexpected_added)}`)
    }
  }
}

// ---------------------------------------------------------------------------
// --verify (read-only)
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'a', 'an', 'that', 'he', 'she', 'it', 'they', 'his', 'her',
  'their', 'for', 'with', 'as', 'is', 'was', 'were', 'are', 'be', 'been', 'by', 'on', 'at',
  'from', 'which', 'who', 'whom', 'this', 'these', 'those', 'but', 'or', 'not', 'all', 'so',
  'then', 'when', 'there', 'now', 'will', 'shall', 'you', 'your', 'we', 'our', 'us', 'i',
  'my', 'me', 'him', 'them', 'its', 'had', 'has', 'have', 'did', 'does', 'do', 'if', 'into',
  'out', 'up', 'down', 'over', 'upon', 'also', 'even', 'after', 'before', 'because', 'than',
  'thee', 'thou', 'thy', 'ye', 'hath', 'unto', 'may', 'let', 'one', 'what', 'like', 'more',
  'such', 'own', 'nor', 'cannot', 'can', 'could', 'would', 'should', 'whoever', 'whatever',
])

function folded(text: string | null | undefined, language: 'hebrew' | 'greek' = 'hebrew'): string[] {
  return (text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => foldOriginalTextToken(token, language))
}

function isSubsequence(left: string[], right: string[]): boolean {
  let index = 0
  for (const token of right) {
    if (token === left[index]) index += 1
    if (index === left.length) return true
  }
  return left.length === 0
}

function wordsOf(text: string | null | undefined): Set<string> {
  if (!text) return new Set()
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2),
  )
}

function glossWords(definition: string): string[] {
  return definition
    .toLowerCase()
    .split(/[,;:.()\[\]/]/)
    .flatMap((chunk) => chunk.split(/\s+/))
    .map((word) => word.replace(/^[^a-z]+|[^a-z]+$/g, ''))
    .filter((word) => word.length > 3 && !STOPWORDS.has(word))
}

function glossCoverage(tokens: ReadonlyArray<{ definition?: string | null }>, prose: Set<string>): number {
  const content = tokens.filter((token) => (token.definition ?? '').length > 0)
  if (content.length === 0) return 0
  let hits = 0
  for (const token of content) {
    const hit = glossWords(token.definition as string).find(
      (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
    )
    if (hit) hits += 1
  }
  return Number((hits / content.length).toFixed(3))
}

function glossVocabulary(tokens: ReadonlyArray<{ definition?: string | null }>): string[] {
  const words = new Set<string>()
  for (const token of tokens) for (const word of glossWords(token.definition ?? '')) words.add(word)
  return [...words]
}

function glossHits(words: ReadonlyArray<string>, prose: Set<string>): number {
  return words.filter(
    (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
  ).length
}

function hitsOf(words: ReadonlyArray<string>, prose: Set<string>): string[] {
  return words.filter(
    (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
  )
}

/**
 * An over-run test that only fires on words *unique* to a neighbour.
 *
 * Same discriminative rule as `verify-neighbouring-verse-rows.ts`: two distinct
 * hits at a higher rate than the verse's own unique vocabulary. One accidental
 * cognate is not evidence. It is applied to both adjacent verses here, because
 * these slots were vacated by a neighbour-key defect and a generation could
 * over-run in either direction.
 */
function distinctiveOverrun(input: {
  ownTokens: ReadonlyArray<{ definition?: string | null; form?: string | null }>
  neighbourTokens: ReadonlyArray<{ definition?: string | null; form?: string | null }> | null
  prose: Set<string>
}): {
  sameAsOwn: boolean
  own: number
  ownWords: number
  neighbour: number
  neighbourWords: number
  hits: string[]
} {
  const ownForms = input.ownTokens.map((token) => token.form ?? '').join(' ')
  const neighbourForms = (input.neighbourTokens ?? []).map((token) => token.form ?? '').join(' ')
  const sameAsOwn = ownForms.length > 0 && ownForms === neighbourForms
  if (!input.neighbourTokens || sameAsOwn) {
    return { sameAsOwn, own: 0, ownWords: 0, neighbour: 0, neighbourWords: 0, hits: [] }
  }
  const ownVocabulary = glossVocabulary(input.ownTokens)
  const neighbourVocabulary = glossVocabulary(input.neighbourTokens)
  const ownOnly = ownVocabulary.filter((word) => !neighbourVocabulary.includes(word))
  const neighbourOnly = neighbourVocabulary.filter((word) => !ownVocabulary.includes(word))
  return {
    sameAsOwn,
    own: glossHits(ownOnly, input.prose),
    ownWords: ownOnly.length,
    neighbour: glossHits(neighbourOnly, input.prose),
    neighbourWords: neighbourOnly.length,
    hits: hitsOf(neighbourOnly, input.prose),
  }
}

async function verify(supabase: SupabaseClient, state: State): Promise<void> {
  const targets = state.targets.filter((entry) => entry.status === 'generated')
  const rows = await rowsByReferences(supabase, targets.map((entry) => entry.reference))
  const atReference = new Map<string, CachedRow[]>()
  for (const row of rows) {
    const bucket = atReference.get(row.reference) ?? []
    bucket.push(row)
    atReference.set(row.reference, bucket)
  }

  const oracle = new SupabaseClaimOracle(supabase, { verse: 512 })
  const checked: Array<Record<string, unknown>> = []
  const failures: Array<{ reference: string; why: string }> = []
  const warnings: Array<{ reference: string; why: string }> = []

  for (const entry of targets) {
    const reference = entry.reference
    const match = /^(.+) (\d+):(\d+)$/.exec(reference)
    if (!match) {
      failures.push({ reference, why: 'unparsable reference' })
      continue
    }
    const book = match[1]
    const chapter = Number(match[2])
    const verse = Number(match[3])
    const readerRows = (atReference.get(reference) ?? []).filter((row) =>
      isReaderRow(row, entry.source_language),
    )
    if (readerRows.length !== 1) {
      failures.push({ reference, why: `${readerRows.length} reader-key rows answer this reference` })
      continue
    }
    const row = readerRows[0]
    const language = entry.source_language

    const evidence = await oracle.verse(book, chapter, verse, language)
    const previous = await oracle.verse(book, chapter, verse - 1, language)
    const next = await oracle.verse(book, chapter, verse + 1, language)
    const wanted = evidence ? evidence.tokens.map((token) => foldOriginalTextToken(token.form, language)) : []
    const storedTokens = folded(row.original_text, language)

    let source: string
    if (!evidence || wanted.length === 0) source = 'no-oracle'
    else if (storedTokens.join(' ') === wanted.join(' ')) source = 'exact'
    else if (isSubsequence(storedTokens, wanted)) source = 'short'
    else if (isSubsequence(wanted, storedTokens)) source = 'long'
    else source = 'mismatch'
    // The requirement: every stored token must appear in the oracle, in order.
    const subsequenceOfOracle = source === 'exact' || source === 'short'
    if (!subsequenceOfOracle) failures.push({ reference, why: `source ${source}` })

    const prose = wordsOf(row.translation)
    const gloss = evidence ? glossCoverage(evidence.tokens, prose) : 0
    const nextDistinct = evidence
      ? distinctiveOverrun({ ownTokens: evidence.tokens, neighbourTokens: next?.tokens ?? null, prose })
      : { sameAsOwn: false, own: 0, ownWords: 0, neighbour: 0, neighbourWords: 0, hits: [] }
    const previousDistinct = evidence
      ? distinctiveOverrun({ ownTokens: evidence.tokens, neighbourTokens: previous?.tokens ?? null, prose })
      : { sameAsOwn: false, own: 0, ownWords: 0, neighbour: 0, neighbourWords: 0, hits: [] }
    const overrunNext =
      nextDistinct.neighbourWords > 0 &&
      nextDistinct.neighbour >= 2 &&
      nextDistinct.neighbour / nextDistinct.neighbourWords >
        nextDistinct.own / Math.max(nextDistinct.ownWords, 1)
    const overrunPrevious =
      previousDistinct.neighbourWords > 0 &&
      previousDistinct.neighbour >= 2 &&
      previousDistinct.neighbour / previousDistinct.neighbourWords >
        previousDistinct.own / Math.max(previousDistinct.ownWords, 1)
    if (overrunNext) {
      failures.push({
        reference,
        why:
          `English renders ${nextDistinct.neighbour}/${nextDistinct.neighbourWords} words unique to the next verse ` +
          `(${nextDistinct.hits.join(', ')}) vs ${nextDistinct.own}/${nextDistinct.ownWords} of its own`,
      })
    }
    if (overrunPrevious) {
      failures.push({
        reference,
        why:
          `English renders ${previousDistinct.neighbour}/${previousDistinct.neighbourWords} words unique to the previous verse ` +
          `(${previousDistinct.hits.join(', ')}) vs ${previousDistinct.own}/${previousDistinct.ownWords} of its own`,
      })
    }
    if (gloss < 0.34) {
      warnings.push({ reference, why: `English glosses only ${gloss} of its own verse` })
    }

    const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
    if (provenance.status !== 'current') failures.push({ reference, why: `sourceTextHash ${provenance.status}` })
    const metadata = (row.metadata ?? {}) as Record<string, unknown>
    if (metadata.promptVersion !== AIV_PROMPT_VERSION) {
      failures.push({ reference, why: `promptVersion ${String(metadata.promptVersion)}` })
    }
    if (!reportIsCurrent(metadata.verification)) {
      failures.push({ reference, why: 'verification report is not current' })
    }
    if ((metadata.verification as { origin?: string } | undefined)?.origin !== 'generated') {
      failures.push({ reference, why: 'verification origin is not generated' })
    }
    if (metadata.needsRegeneration === true) failures.push({ reference, why: 'flagged needsRegeneration' })

    checked.push({
      reference,
      id: row.id,
      source,
      subsequence_of_oracle: subsequenceOfOracle,
      stored_tokens: storedTokens.length,
      oracle_tokens: wanted.length,
      gloss,
      overrun_next: overrunNext,
      overrun_previous: overrunPrevious,
      next_distinctive: `${nextDistinct.neighbour}/${nextDistinct.neighbourWords}`,
      previous_distinctive: `${previousDistinct.neighbour}/${previousDistinct.neighbourWords}`,
      next_distinctive_hits: nextDistinct.hits,
      previous_distinctive_hits: previousDistinct.hits,
      provenance: provenance.status,
      prompt_version: String(metadata.promptVersion),
      translation: row.translation,
    })
  }

  state.verification = {
    verified_at: new Date().toISOString(),
    checked: checked.length,
    passed: failures.length === 0 ? checked.length : checked.length - new Set(failures.map((f) => f.reference)).size,
    failures,
    warnings,
    rows: checked,
  }
  state.spend_usd_total = Number(Math.max(state.spend_usd_total, journalSpendUsd()).toFixed(4))
  writeState(state)

  console.log(`verified ${checked.length} warmed rows`)
  console.log(`failures ${failures.length}; warnings ${warnings.length}`)
  for (const failure of failures) console.log(`FAIL ${failure.reference}: ${failure.why}`)
  for (const warning of warnings) console.log(`WARN ${warning.reference}: ${warning.why}`)
}

// ---------------------------------------------------------------------------
// --canonical-gap (read-only)
// ---------------------------------------------------------------------------

async function canonicalGap(supabase: SupabaseClient, state: State): Promise<void> {
  const canonical = await canonicalSets(supabase)
  const references = await allReferences(supabase)
  const served = new Set(references)
  const missing: string[] = []
  for (const reference of [...canonical.hebrew, ...canonical.greek].sort()) {
    if (!served.has(reference)) missing.push(reference)
  }
  const targetSet = new Set(state.targets.map((entry) => entry.reference))
  const ofWhichTargets = missing.filter((reference) => targetSet.has(reference))
  const other = missing.filter((reference) => !targetSet.has(reference))

  if (missing.length > 0 && !state.canonical_gap_before) {
    state.canonical_gap_before = {
      measured_at: new Date().toISOString(),
      references_without_row: missing,
      of_which_targets: ofWhichTargets,
      other_missing: other,
    }
  }

  state.canonical_gap = {
    measured_at: new Date().toISOString(),
    canonical_references: canonical.hebrew.size + canonical.greek.size,
    references_without_row: missing,
    of_which_targets: ofWhichTargets,
    other_missing: other,
    no_oracle: canonical.noOracle,
  }
  writeState(state)

  console.log(`canonical references: ${state.canonical_gap.canonical_references}`)
  console.log(`with no row at any style/language/mode: ${missing.length}`)
  console.log(`  of which warm targets: ${ofWhichTargets.length}`)
  console.log(`  other (pre-existing gap): ${other.length}`)
  if (other.length > 0) console.log(JSON.stringify(other))
  console.log(`no-oracle references (not canonical): ${canonical.noOracle.length}`)
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const supabase = client()
  const state = loadState()

  if (arg('measure') !== null) {
    writeState(state)
    const books: Record<string, number> = {}
    for (const entry of state.targets) {
      const book = bookOf(entry.reference)
      books[book] = (books[book] ?? 0) + 1
    }
    console.log(`targets ${state.targets.length}`)
    console.log(`by book ${JSON.stringify(Object.fromEntries(Object.entries(books).sort((a, b) => b[1] - a[1])))}`)
    const unresolved = state.targets.filter((entry) => entry.stored === null)
    console.log(`unmapped stored coordinates: ${unresolved.length}`)
    if (unresolved.length > 0) console.log(JSON.stringify(unresolved.map((entry) => entry.reference)))
    return
  }
  if (arg('run') !== null) return run(supabase, state)
  if (arg('verify') !== null) return verify(supabase, state)
  if (arg('canonical-gap') !== null) return canonicalGap(supabase, state)
  throw new Error('one of --measure, --run, --verify or --canonical-gap is required')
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
