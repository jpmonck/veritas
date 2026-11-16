/**
 * Repair the 177 `Song Of Songs` rows that hold 1 Corinthians text.
 *
 * The set and its classification are fixed by
 * `docs/audits/2026-11-16-song-of-songs-diagnosis.json` (produced by
 * `scripts/audit-song-of-songs.ts`):
 *
 *   112 rows are real English Song of Songs verses and have a complete Hebrew
 *       oracle. Their `original_text`/`transliteration` are re-derived from
 *       `hebrew_occurrences` through the measured versification, then the
 *       English is regenerated through the normal AIV route so provenance,
 *       verification and caching all apply.
 *    65 rows are phantom references (1:18-31, 3:12-23, 4:17-21, 6:14-20,
 *       7:14-40): English Song of Songs has no such verses. They are kept as
 *       evidence and marked `metadata.unservable = true`, which the read path
 *       treats as a cache miss; generation then refuses the reference as out of
 *       range.
 *
 * Modes
 *   --stage       read-only derivation + bulk upsert into `_aiv_song_stage`
 *   --regenerate  in-process AIV route calls for the 112 (paid, capped)
 *   --quarantine  mark the 65 phantom rows `metadata.unservable = true`
 *   --refresh-reports  re-verify stale stored reports on the cache-hit path
 *   --verify      read back and compare against the pre-repair snapshot
 *
 * The single `update ... from` that moves the staged source text into
 * `cached_translations` is deliberately SQL, run once (twice to prove 0 rows):
 *
 *   update public.cached_translations c
 *      set original_text = s.original_text,
 *          transliteration = s.transliteration,
 *          updated_at = now()
 *     from public._aiv_song_stage s
 *    where c.id = s.id
 *      and (c.original_text is distinct from s.original_text
 *        or c.transliteration is distinct from s.transliteration);
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-song-of-songs.ts --stage
 *   ... --regenerate [--max-usd=2] [--sample=3]
 *   ... --quarantine [--dry]
 *   ... --verify
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { englishToHebrewVerse } from '../lib/bible/hebrew-versification'
import { englishVerseRangeViolation } from '../lib/bible/occurrence-coordinates'
import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance } from '../lib/aiv/source-text'
import { reportIsCurrent } from '../lib/verification'
import { accumulateUsage, costOf, UsageLedger, type Usage } from './lib/aiv-usage'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const DIAGNOSIS_PATH = 'docs/audits/2026-11-16-song-of-songs-diagnosis.json'
const SNAPSHOT_PATH = 'docs/audits/2026-11-16-song-of-songs-before.json'
const STAGE_PATH = 'docs/audits/2026-11-16-song-of-songs-stage.json'
const RECORD_PATH = 'docs/audits/2026-11-16-song-of-songs-repair.json'
const QUARANTINE_PATH = 'docs/audits/2026-11-16-song-of-songs-quarantine.json'
const STAGE_TABLE = '_aiv_song_stage'
const JOURNAL_PATH = '/tmp/song-of-songs-regen.jsonl'
const USAGE_PATH = '/tmp/song-of-songs-usage.jsonl'
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 180_000
const MAX_ATTEMPTS = 3
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
const PAGE = 1_000

interface DiagnosisRow {
  id: string
  reference: string
  chapter: number
  verse: number
  stored_hebrew: string
  has_oracle: boolean
  category: 'repairable' | 'phantom'
}

interface Diagnosis {
  total: number
  repairable: number
  phantom: number
  rows: DiagnosisRow[]
}

interface ProtectedSnapshotRow {
  id: string
  protected_digest: string
}

interface Snapshot {
  table_protected_digest: string
  rows: ProtectedSnapshotRow[]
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
  confidence: number | string | null
  confidence_breakdown: unknown
  metadata: Record<string, unknown> | null
  usage_count: number | null
  last_accessed: string | null
  created_at: string
  updated_at: string
}

interface StageRow {
  id: string
  reference: string
  original_text: string
  transliteration: string
  stored_chapter: number
  stored_verse: number
  token_count: number
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function client(): SupabaseClient {
  const { url, key } = credentials()
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        try {
          return await fetch(input, { ...init, signal: controller.signal })
        } finally {
          clearTimeout(timer)
        }
      },
    },
  })
}

function arg(name: string): string | null {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`))
  if (hit) return hit.slice(name.length + 3)
  return process.argv.includes(`--${name}`) ? '' : null
}

function diagnosis(): Diagnosis {
  return JSON.parse(readFileSync(DIAGNOSIS_PATH, 'utf8')) as Diagnosis
}

const ROW_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,confidence,confidence_breakdown,metadata,usage_count,last_accessed,created_at,updated_at'

async function fetchRowsByIds(supabase: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await supabase
      .from('cached_translations')
      .select(ROW_COLUMNS)
      .in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

/**
 * Derive the source text exactly as the route will: `hebrew_occurrences`
 * ordered by `word_index` (the only populated order; `position` is null on the
 * imported rows), `form` for the text and the linked `hebrew_words`
 * transliteration. The measured map moves English 6:13 to stored 7:1 and
 * English 7:1-13 to stored 7:2-14.
 */
async function stage(supabase: SupabaseClient): Promise<void> {
  const report = diagnosis()
  const repairable = report.rows.filter((row) => row.category === 'repairable')
  const byId = new Map(repairable.map((row) => [row.id, row]))

  const storedCoordinates = new Map<string, { chapter: number; verse: number }>()
  const chapters = new Set<number>()
  for (const row of repairable) {
    const stored = englishToHebrewVerse('Song of Solomon', row.chapter, row.verse)
    storedCoordinates.set(row.id, { chapter: stored.chapter, verse: stored.verse })
    chapters.add(stored.chapter)
  }

  const occurrences: Array<{
    chapter: number
    verse: number
    word_index: number
    form: string | null
    hebrew_words: { transliteration: string | null } | null
  }> = []
  for (const chapter of [...chapters].sort((a, b) => a - b)) {
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from('hebrew_occurrences')
        .select('chapter,verse,word_index,form,hebrew_words(transliteration)')
        .eq('book', 'Song of Songs')
        .eq('chapter', chapter)
        .not('word_index', 'is', null)
        .order('word_index', { ascending: true })
        .range(from, from + PAGE - 1)
      if (error) throw new Error(`hebrew_occurrences ${chapter}: ${error.message}`)
      const batch = (data ?? []) as unknown as typeof occurrences
      occurrences.push(...batch)
      if (batch.length < PAGE) break
    }
  }

  const grouped = new Map<string, typeof occurrences>()
  for (const row of occurrences) {
    const key = `${row.chapter}:${row.verse}`
    const list = grouped.get(key) ?? []
    list.push(row)
    grouped.set(key, list)
  }
  for (const list of grouped.values()) {
    list.sort((left, right) => left.word_index - right.word_index)
  }

  const staged: StageRow[] = []
  for (const row of repairable) {
    const stored = storedCoordinates.get(row.id)!
    const list = grouped.get(`${stored.chapter}:${stored.verse}`) ?? []
    const words = list
      .map((item) => (item.form ?? '').trim())
      .filter((word) => word.length > 0)
    const transliteration = list
      .map((item) => (item.hebrew_words?.transliteration ?? '').trim())
      .filter((word) => word.length > 0)
    if (words.length === 0) throw new Error(`${row.reference}: no Hebrew oracle rows at ${stored.chapter}:${stored.verse}`)
    staged.push({
      id: row.id,
      reference: row.reference,
      original_text: words.join(' '),
      transliteration: transliteration.join(' '),
      stored_chapter: stored.chapter,
      stored_verse: stored.verse,
      token_count: words.length,
    })
  }

  // Verify each staged text is Hebrew, never Greek, before it goes near a row.
  const greek = staged.filter((row) => /[\u0370-\u03ff\u1f00-\u1fff]/.test(row.original_text))
  if (greek.length > 0) {
    throw new Error(`${greek.length} staged rows still contain Greek script, e.g. ${greek[0].reference}`)
  }
  const hebrew = staged.filter((row) => /[\u0590-\u05ff]/.test(row.original_text))
  if (hebrew.length !== staged.length) {
    throw new Error(`only ${hebrew.length}/${staged.length} staged rows contain Hebrew script`)
  }

  for (let index = 0; index < staged.length; index += 50) {
    if (arg('dry') !== null) break
    const batch = staged.slice(index, index + 50)
    const { error } = await supabase
      .from(STAGE_TABLE)
      .upsert(batch, { onConflict: 'id' })
    if (error) throw new Error(`stage upsert ${index}: ${error.message}`)
  }

  writeFileSync(
    STAGE_PATH,
    `${JSON.stringify(
      {
        generated_at: new Date().toISOString(),
        table: STAGE_TABLE,
        rows: staged,
      },
      null,
      2,
    )}\n`,
  )
  const tokens = staged.reduce((total, row) => total + row.token_count, 0)
  console.log(`staged ${staged.length} rows (${tokens} Hebrew tokens) into public.${STAGE_TABLE}`)
  console.log(`stage record: ${STAGE_PATH}`)
}

interface Outcome {
  ok: boolean
  error?: string
  promptTokens: number
  completionTokens: number
}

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
        usageLedger.recordCall({
          id: context.id,
          attempt: context.attempt,
          usage: { prompt, completion },
          ok: response.ok,
        })
      }
    } catch {
      // An error body without usage carries no counters; the status reports it.
    }
    return response
  }
}

function request(body: Record<string, unknown>, secret: string) {
  return {
    json: async () => body,
    nextUrl: { origin: 'http://localhost' },
    headers: new Headers({
      'content-type': 'application/json',
      'x-hot-passage-warm': '1',
      'x-aiv-regenerate': secret,
    }),
  }
}

async function regenerateRow(
  supabase: SupabaseClient,
  post: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>,
  secret: string,
  row: CachedRow,
): Promise<Outcome> {
  const usage: Usage = { prompt: 0, completion: 0 }
  const responseOutcome = await usageStore.run(usage, async (): Promise<Outcome> => {
    const response = await post(
      request(
        {
          passage: row.reference,
          // The verse's own language. The old caller passed the request's
          // label; for this book the label was wrong, so the row is rebuilt as
          // the Hebrew verse it is.
          sourceLanguage: 'hebrew',
          translationStyle: row.translation_style,
          mode: row.generation_mode,
          context: { uiLanguage: row.ui_language },
        },
        secret,
      ),
    )
    const payload = (await response.json().catch(() => ({}))) as {
      success?: boolean
      cached?: boolean
      error?: string
      message?: string
      translation?: string
      originalText?: string
    }
    if (response.status !== 200 || payload?.success !== true) {
      return {
        ok: false,
        error: `${response.status} ${payload?.error ?? ''} ${payload?.message ?? ''}`.trim(),
        promptTokens: usage.prompt,
        completionTokens: usage.completion,
      }
    }
    if (payload.cached) {
      return {
        ok: false,
        error: 'route served the cache; the regeneration header was not honoured',
        promptTokens: usage.prompt,
        completionTokens: usage.completion,
      }
    }
    return { ok: true, promptTokens: usage.prompt, completionTokens: usage.completion }
  })

  if (!responseOutcome.ok) return responseOutcome

  // Liveness is the row, not the response: `saveCachedTranslation` logs a write
  // failure and still answers 200, so read the values back.
  const [after] = await fetchRowsByIds(supabase, [row.id])
  if (!after) return { ...responseOutcome, ok: false, error: 'row disappeared after regeneration' }
  if ((after.original_text ?? '') !== (row.original_text ?? '')) {
    return {
      ...responseOutcome,
      ok: false,
      error: `original_text moved: ${(after.original_text ?? '').slice(0, 60)}`,
    }
  }
  if (!/[\u0590-\u05ff]/.test(after.original_text ?? '')) {
    return { ...responseOutcome, ok: false, error: 'regenerated source text is not Hebrew' }
  }
  if (/[\u0370-\u03ff\u1f00-\u1fff]/.test(after.original_text ?? '')) {
    return { ...responseOutcome, ok: false, error: 'regenerated source text still contains Greek' }
  }
  const provenance = aivSourceTextProvenance(after.metadata, after.original_text)
  if (provenance.status !== 'current') {
    return { ...responseOutcome, ok: false, error: `sourceTextHash reads ${provenance.status}, not current` }
  }
  const record = (after.metadata ?? {}) as Record<string, unknown>
  if (record.promptVersion !== AIV_PROMPT_VERSION) {
    return {
      ...responseOutcome,
      ok: false,
      error: `promptVersion ${String(record.promptVersion)} != ${AIV_PROMPT_VERSION}`,
    }
  }
  const report = record.verification
  if (!reportIsCurrent(report) || (report as { origin?: string }).origin !== 'generated') {
    return { ...responseOutcome, ok: false, error: 'stored verification report is not a fresh generated report' }
  }
  return responseOutcome
}

type Progress = { id: string; status: 'done' | 'failed'; attempts: number; prompt: number; completion: number; error: string | null }

function readJournal(): Map<string, Progress> {
  const map = new Map<string, Progress>()
  try {
    const text = readFileSync(JOURNAL_PATH, 'utf8')
    for (const line of text.split('\n')) {
      if (!line.trim()) continue
      try {
        const entry = JSON.parse(line) as Progress
        map.set(entry.id, entry)
      } catch {
        // A torn final line is ignored; the row is retried.
      }
    }
  } catch {
    // No journal yet.
  }
  return map
}

function appendJournal(entry: Progress): void {
  writeFileSync(JOURNAL_PATH, `${JSON.stringify(entry)}\n`, { flag: 'a' })
}

async function regenerate(supabase: SupabaseClient): Promise<void> {
  const report = diagnosis()
  const repairable = report.rows.filter((row) => row.category === 'repairable')
  const ids = repairable.map((row) => row.id)
  const rows = await fetchRowsByIds(supabase, ids)
  const rowById = new Map(rows.map((row) => [row.id, row]))
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')

  instrumentDeepSeekUsage()
  usageLedger = new UsageLedger({
    path: arg('ledger') ?? USAGE_PATH,
    runId: `${process.pid}-${new Date().toISOString()}`,
  })
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as {
    POST: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>
  }

  const maxUsd = Number(arg('max-usd') ?? 2)
  const sample = arg('sample') !== null ? Number(arg('sample')) : null
  const progress = readJournal()
  const pending = ids.filter((id) => {
    const entry = progress.get(id)
    if (!entry) return true
    return entry.status === 'failed' && entry.attempts < MAX_ATTEMPTS
  })
  const done = ids.filter((id) => progress.get(id)?.status === 'done')
  console.log(`targets ${ids.length}, done ${done.length}, pending ${pending.length}, cap $${maxUsd}`)

  const measured = [...progress.values()].filter((entry) => entry.prompt + entry.completion > 0)
  const measuredUsd = measured.reduce((total, entry) => total + costOf({ prompt: entry.prompt, completion: entry.completion }, PRICE), 0)
  if (measured.length > 0) {
    const perRow = measuredUsd / measured.length
    console.log(
      `measured $${measuredUsd.toFixed(4)} over ${measured.length} rows ($${perRow.toFixed(5)}/row); ` +
        `projection for ${pending.length} pending: $${(perRow * pending.length).toFixed(2)}`,
    )
  } else {
    console.log('no measured rows yet; run --regenerate --sample=3 first for a projection')
  }

  const planned = (sample && sample > 0 ? pending.slice(0, sample) : pending)
  let spend = measuredUsd
  let completed = 0
  let failed = 0
  const failures: Array<{ id: string; reference: string; error: string }> = []

  for (const [index, id] of planned.entries()) {
    const row = rowById.get(id)
    if (!row) continue
    const entry = progress.get(id)
    const attempts = (entry?.attempts ?? 0) + 1
    let outcome: Outcome
    try {
      const work = callContext.run({ id, attempt: attempts }, () =>
        regenerateRow(supabase, POST, secret, row),
      )
      work.catch(() => {})
      outcome = await Promise.race([
        work,
        new Promise<Outcome>((resolve) =>
          setTimeout(
            () => resolve({ ok: false, error: `timed out after ${ROW_TIMEOUT_MS}ms`, promptTokens: 0, completionTokens: 0 }),
            ROW_TIMEOUT_MS,
          ),
        ),
      ])
    } catch (error) {
      outcome = {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
        promptTokens: 0,
        completionTokens: 0,
      }
    }
    spend += costOf({ prompt: outcome.promptTokens, completion: outcome.completionTokens }, PRICE)
    const accumulated = accumulateUsage(
      { prompt_tokens: entry?.prompt ?? null, completion_tokens: entry?.completion ?? null },
      { prompt: outcome.promptTokens, completion: outcome.completionTokens },
    )
    const next: Progress = {
      id,
      status: outcome.ok ? 'done' : 'failed',
      attempts,
      prompt: accumulated.prompt,
      completion: accumulated.completion,
      error: outcome.ok ? null : outcome.error ?? 'unknown failure',
    }
    appendJournal(next)
    progress.set(id, next)
    if (outcome.ok) {
      completed += 1
    } else {
      failed += 1
      failures.push({ id, reference: row.reference, error: next.error ?? '' })
      console.log(`FAILED ${row.reference}: ${next.error}`)
    }
    if ((index + 1) % 10 === 0) {
      console.log(`progress ${index + 1}/${planned.length}: done ${completed}, failed ${failed}, spend $${spend.toFixed(4)}`)
    }
    if (spend > maxUsd) {
      console.log(`spend $${spend.toFixed(2)} crossed the $${maxUsd} cap; stopping`)
      break
    }
  }

  writeFileSync(
    RECORD_PATH,
    `${JSON.stringify(
      {
        finished_at: new Date().toISOString(),
        targets: ids.length,
        done: ids.filter((id) => progress.get(id)?.status === 'done').length,
        failed: ids.filter((id) => progress.get(id)?.status === 'failed').length,
        completed_this_run: completed,
        failed_this_run: failed,
        spend_usd: Number(spend.toFixed(4)),
        failures,
      },
      null,
      2,
    )}\n`,
  )
  console.log(`this run: done ${completed}, failed ${failed}, spend $${spend.toFixed(4)}`)
  console.log(`record: ${RECORD_PATH}`)
}

/** Same digest as `scripts/audit-song-of-songs.ts`: the columns this repair does not own. */
const PROTECTED_COLUMNS = [
  'id',
  'reference',
  'source_language',
  'ui_language',
  'translation_style',
  'generation_mode',
  'insights',
  'word_studies',
  'confidence',
  'confidence_breakdown',
  'created_at',
  'usage_count',
  'last_accessed',
] as const

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  const record = value as Record<string, unknown>
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(',')}}`
}

function protectedDigest(row: CachedRow): string {
  const slice: Record<string, unknown> = {}
  for (const column of PROTECTED_COLUMNS) slice[column] = (row as unknown as Record<string, unknown>)[column]
  return createHash('sha256').update(canonicalJson(slice), 'utf8').digest('hex')
}

async function verify(supabase: SupabaseClient): Promise<void> {
  const report = diagnosis()
  const snapshot = JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8')) as Snapshot
  const before = new Map(snapshot.rows.map((row) => [row.id, row.protected_digest]))
  const ids = report.rows.map((row) => row.id)
  const rows = await fetchRowsByIds(supabase, ids)
  console.log(`rows reread: ${rows.length}/${ids.length}, missing ids: ${ids.length - rows.length}`)

  const moved = rows.filter((row) => before.get(row.id) !== protectedDigest(row))
  console.log(`rows whose protected columns changed: ${moved.length}${moved.length ? ` (${moved.map((row) => row.reference).join(', ')})` : ''}`)

  const greek = rows.filter((row) => /[\u0370-\u03ff\u1f00-\u1fff]/.test(row.original_text ?? ''))
  console.log(`Greek-script source texts left in the set: ${greek.length}`)

  const repairable = report.rows.filter((row) => row.category === 'repairable')
  const phantom = report.rows.filter((row) => row.category === 'phantom')
  const repairableById = new Map(rows.map((row) => [row.id, row]))
  const unstamped = repairable.filter((row) => {
    const current = repairableById.get(row.id)
    if (!current) return true
    if (aivSourceTextProvenance(current.metadata, current.original_text).status !== 'current') return true
    return !/[\u0590-\u05ff]/.test(current.original_text ?? '')
  })
  const quarantined = phantom.filter((row) => {
    const current = repairableById.get(row.id)
    return current?.metadata?.unservable !== true
  })
  console.log(`repairable rows with current Hebrew source+hash: ${repairable.length - unstamped.length}/${repairable.length}`)
  console.log(`phantom rows quarantined: ${phantom.length - quarantined.length}/${phantom.length}`)

  const totals = await Promise.all([
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }),
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }).eq('ui_language', 'en'),
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }).eq('ui_language', 'en').eq('source_language', 'greek'),
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }).eq('source_language', 'hebrew'),
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }).eq('source_language', 'aramaic'),
  ])
  console.log(`counts total/en/en-greek/hebrew/aramaic: ${totals.map((item) => item.count).join(' / ')}`)

  const hashed = await supabase
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .filter('metadata->>sourceTextHash', 'neq', '')
  console.log(`rows with a sourceTextHash: ${hashed.count}`)
}

/**
 * Quarantine the 65 phantom rows: references English Song of Songs does not
 * have, holding 1 Corinthians prose. They are kept (the row is the evidence of
 * what happened) and marked `metadata.unservable = true`, which the AIV route
 * reads as a cache miss. Generation then refuses the reference as out of range
 * (404), so the reader never receives foreign scripture under a Song of Songs
 * label and falls back to a published edition.
 *
 * The category in the diagnosis is not taken on trust: every row must fail the
 * canon check in `englishVerseRangeViolation` before it is quarantined, and a
 * row the canon says exists aborts the run. Idempotent — a second run writes
 * nothing.
 */
async function quarantine(supabase: SupabaseClient): Promise<void> {
  const report = diagnosis()
  const phantom = report.rows.filter((row) => row.category === 'phantom')

  const verdicts = phantom.map((row) => {
    const violation = englishVerseRangeViolation('Song Of Songs', row.chapter, row.verse)
    if (!violation) {
      throw new Error(`${row.reference} is a real verse; refusing to quarantine it`)
    }
    return { row, maxVerse: violation.maxVerse }
  })

  const rows = await fetchRowsByIds(
    supabase,
    verdicts.map(({ row }) => row.id),
  )
  const byId = new Map(rows.map((row) => [row.id, row]))

  const applied: Array<{ id: string; reference: string; maxVerse: number; stored_translation: string }> = []
  let already = 0
  for (const [index, { row, maxVerse }] of verdicts.entries()) {
    const current = byId.get(row.id)
    if (!current) throw new Error(`${row.reference}: row ${row.id} not found`)
    const metadata =
      current.metadata && typeof current.metadata === 'object'
        ? (current.metadata as Record<string, unknown>)
        : {}
    if (metadata.unservable === true) {
      already += 1
      continue
    }
    const nextMetadata = {
      ...metadata,
      unservable: true,
      // Why it is unservable, in terms the next reader can check: the English
      // chapter's measured last verse, and the prose that was found under it.
      unservableReason: `English Song of Songs ${row.chapter} has ${maxVerse} verses; ${row.reference} does not exist`,
      unservableEvidence: current.translation.slice(0, 200),
      quarantinedAt: new Date().toISOString(),
    }
    if (arg('dry') !== null) {
      applied.push({ id: row.id, reference: row.reference, maxVerse, stored_translation: current.translation })
      continue
    }
    const { error } = await supabase
      .from('cached_translations')
      .update({ metadata: nextMetadata, updated_at: new Date().toISOString() })
      .eq('id', row.id)
    if (error) throw new Error(`${row.reference}: quarantine update failed: ${error.message}`)
    applied.push({ id: row.id, reference: row.reference, maxVerse, stored_translation: current.translation })
    if ((index + 1) % 10 === 0) console.log(`quarantined ${index + 1}/${verdicts.length}`)
  }

  writeFileSync(
    QUARANTINE_PATH,
    `${JSON.stringify(
      {
        finished_at: new Date().toISOString(),
        phantom_total: phantom.length,
        already_quarantined: already,
        quarantined_this_run: applied.length,
        rows: verdicts.map(({ row, maxVerse }) => ({
          id: row.id,
          reference: row.reference,
          english_chapter_max_verse: maxVerse,
        })),
      },
      null,
      2,
    )}\n`,
  )
  console.log(
    `phantom rows ${phantom.length}: already quarantined ${already}, quarantined now ${applied.length}`,
  )
  console.log(`quarantine record: ${QUARANTINE_PATH}`)
}

/**
 * Bring stale stored verification reports up to the current verifier version
 * **without a model call**.
 *
 * The three rows regenerated in the first `--sample=3` run carry `aiv-10`
 * reports. The sibling worker's verifier change landed between that run and the
 * full one, so `reportIsCurrent` now reads false for them while the other 109
 * carry `aiv-11`. A cache-hit request re-verifies the stored payload against
 * stored oracle data (`origin: 'cache-recheck'`) and persists the new report —
 * the same path a reader's first visit takes, and the one `lib/verification`
 * documents for exactly this case. Asserting `cached: true` proves no
 * generation was billed, and the source text and prose must not move.
 */
async function refreshReports(supabase: SupabaseClient): Promise<void> {
  const report = diagnosis()
  const ids = report.rows.filter((row) => row.category === 'repairable').map((row) => row.id)
  const rows = await fetchRowsByIds(supabase, ids)
  const stale = rows.filter((row) => !reportIsCurrent(row.metadata?.verification))
  console.log(`rows with a stale verification report: ${stale.length}/${rows.length}`)
  if (stale.length === 0) return

  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as {
    POST: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>
  }

  const failures: Array<{ reference: string; error: string }> = []
  let refreshed = 0
  for (const row of stale) {
    const response = await POST({
      json: async () => ({
        passage: row.reference,
        sourceLanguage: 'hebrew',
        translationStyle: row.translation_style,
        mode: row.generation_mode,
        context: { uiLanguage: row.ui_language },
      }),
      nextUrl: { origin: 'http://localhost' },
      // No `x-aiv-regenerate`: this must be the cache-hit path.
      headers: new Headers({ 'content-type': 'application/json' }),
    })
    const payload = (await response.json().catch(() => ({}))) as {
      cached?: boolean
      error?: string
      message?: string
    }
    if (response.status !== 200 || payload.cached !== true) {
      failures.push({
        reference: row.reference,
        error: `${response.status} ${payload.error ?? ''} ${payload.message ?? ''} (cached=${String(payload.cached)})`.trim(),
      })
      continue
    }
    const [after] = await fetchRowsByIds(supabase, [row.id])
    if (!after) {
      failures.push({ reference: row.reference, error: 'row disappeared' })
      continue
    }
    if ((after.original_text ?? '') !== (row.original_text ?? '') || after.translation !== row.translation) {
      failures.push({ reference: row.reference, error: 'cache-hit re-verification moved the text' })
      continue
    }
    if (!reportIsCurrent(after.metadata?.verification)) {
      failures.push({ reference: row.reference, error: 'report is still stale after the re-check' })
      continue
    }
    refreshed += 1
    console.log(`refreshed ${row.reference}`)
  }
  console.log(`refreshed ${refreshed}/${stale.length}; failures ${failures.length}`)
  for (const failure of failures) console.log(`FAILED ${failure.reference}: ${failure.error}`)
}

async function main(): Promise<void> {
  const supabase = client()
  if (arg('stage') !== null) return stage(supabase)
  if (arg('regenerate') !== null) return regenerate(supabase)
  if (arg('quarantine') !== null) return quarantine(supabase)
  if (arg('refresh-reports') !== null) return refreshReports(supabase)
  if (arg('verify') !== null) return verify(supabase)
  throw new Error('one of --stage, --regenerate, --quarantine, --refresh-reports or --verify is required')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
