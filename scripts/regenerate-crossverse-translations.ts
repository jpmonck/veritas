/**
 * Regenerate the 515 English AIV rows whose prose was generated from the wrong
 * (foreign) Greek before commit 228ccc9 repaired `original_text`.
 *
 * Scope
 * -----
 * The ids in `docs/audits/2026-11-16-crossverse-translation-targets.json`
 * (`ids`, 515). That file is the classifier's output and is re-derived from the
 * live table by `scripts/aiv-crossverse-targets.ts`, not hand-listed here.
 * Never written: the 379 own-verse reorder rows, the 3 synoptic parallels, the
 * 2 greeting fragments, the 16 rows whose prose already came from the repaired
 * text, and every Hebrew/Aramaic row.
 *
 * Path
 * ----
 * Every regeneration goes through the existing route handler
 * (`app/api/translation/ai`), invoked in-process exactly as the reader invokes
 * it: same occurrence read, same prompt, same verifier, same cache writer. The
 * only difference is the `x-aiv-regenerate` header, honoured only with
 * `AIV_REGENERATE_SECRET`. There is no second generation path and no direct
 * DeepSeek call. The route stamps `metadata.sourceTextHash` and
 * `metadata.promptVersion` itself on every write.
 *
 * Resumability
 * ------------
 * `public._aiv_xverse_target` holds the 515 ids; `public._aiv_xverse_progress`
 * holds a `pending` seed row per id with the before-hashes, then `done`/`failed`
 * as rows complete. Bookkeeping writes retry with exponential backoff and full
 * jitter and never abort a batch that has already spent money; one that cannot
 * reach the database is appended to a local journal.
 *
 * Resume reconciles against the **cache**, not the marker:
 *   - a `done` marker counts only when the row currently carries a matching
 *     `sourceTextHash`, the current `promptVersion`, and a current generated
 *     verification report, and its prose differs from the recorded before-hash;
 *   - a row with no `done` marker but those properties is adopted, not billed;
 *   - a `done` marker over a row that no longer matches is re-queued.
 *
 * Spend
 * -----
 * `docs/audits/2026-11-16-crossverse-regen-calls.jsonl` is an append-only
 * journal with one `call` line per provider reply that carried `usage` and one
 * `result` line per route attempt. Spend is the journal sum plus any progress
 * tokens the journal is missing, so a lost bookkeeping write cannot lose the
 * billed amount. A row is only ever written by a call whose route reply was
 * success, and the before-hash guard rejects a second write; `result` lines
 * prove at most one success per row.
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regenerate-crossverse-translations.ts --seed
 *   ... --plan                        # no spend: counts, resume state, grades
 *   ... --run [--batch=50] [--concurrency=3] [--max-usd=8] [--budget-seconds=3600]
 *   ... --run --limit=3               # controlled first batch
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import {
  appendFileSync,
  closeSync,
  existsSync,
  openSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
  writeSync,
} from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent, VERIFIER_VERSION } from '../lib/verification'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGET_ARTIFACT = 'docs/audits/2026-11-16-crossverse-translation-targets.json'
const BACKUP = 'docs/audits/2026-11-16-greek-foreign-source-backup.json'
const TARGET_TABLE = '_aiv_xverse_target'
const PROGRESS_TABLE = '_aiv_xverse_progress'
const CALL_JOURNAL = 'docs/audits/2026-11-16-crossverse-regen-calls.jsonl'
const PROGRESS_JOURNAL = '/tmp/aiv-xverse-progress.jsonl'
const RECORD_PATH = 'docs/audits/2026-11-16-crossverse-regeneration.json'
/** Single-writer guard: two concurrent runs would double-spend and race writes. */
const LOCK_PATH = '/tmp/aiv-xverse.lock'
const LOCK_STALE_MS = 10 * 60 * 1000
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 180_000
const MAX_ATTEMPTS = 3
const MAX_CALL_RETRIES = 3
/** 2025 `deepseek-chat` list prices, as recorded in docs/runtime-ai-verification.md. */
const PRICE_INPUT_PER_M = 0.27
const PRICE_OUTPUT_PER_M = 1.1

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
  usage_count: number | null
}

interface ProgressRow {
  id: string
  status: 'pending' | 'done' | 'failed'
  attempts: number
  before_translation_sha256: string
  before_original_text_sha256: string
  before_transliteration_sha256: string
  grade_before: string | null
  grade_after: string | null
  prompt_tokens: number
  completion_tokens: number
  source_text_hash: string | null
  prompt_version: string | null
  verifier_version: string | null
  error: string | null
}

interface Usage {
  prompt: number
  completion: number
}

interface UsageSink extends Usage {
  id: string
  attempt: number
}

interface LockRecord {
  pid: number
  token: string
  started_at: string
}

const callStore = new AsyncLocalStorage<UsageSink>()
const RUN_ID = `${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function boundedClient(url: string, key: string): SupabaseClient {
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

function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex')
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Exponential backoff with full jitter: `random() * min(max, base * 2^n)`. */
function backoffDelay(attempt: number, base = 250, max = 8_000, random = Math.random): number {
  return Math.floor(random() * Math.min(max, base * 2 ** Math.max(0, attempt - 1)))
}

function journal(record: Record<string, unknown>): void {
  try {
    appendFileSync(CALL_JOURNAL, `${JSON.stringify(record)}\n`, 'utf8')
  } catch {
    // The cache read-back is still the source of truth on resume.
  }
}

/**
 * Capture `usage` from DeepSeek replies without touching the route: the handler
 * calls the global `fetch`, so a thin wrapper clones the response and reads the
 * counters. Every reply carrying usage is journaled immediately, so a failed
 * attempt is counted as well as a successful one.
 */
function instrumentDeepSeekUsage(): void {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await realFetch(input, init)
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url
    if (!url.includes('api.deepseek.com')) return response
    const sink = callStore.getStore()
    if (!sink) return response
    try {
      const data = (await response.clone().json()) as {
        usage?: { prompt_tokens?: number; completion_tokens?: number }
      }
      const prompt = data.usage?.prompt_tokens ?? 0
      const completion = data.usage?.completion_tokens ?? 0
      sink.prompt += prompt
      sink.completion += completion
      journal({
        kind: 'call',
        run_id: RUN_ID,
        at: new Date().toISOString(),
        id: sink.id,
        attempt: sink.attempt,
        prompt,
        completion,
        provider_status: response.status,
      })
    } catch {
      // A non-JSON error body has no usage counters; the row's failure is
      // reported from the status, not from here.
    }
    return response
  }
}

function gradeOf(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object') return 'none'
  const verification = (metadata as { verification?: unknown }).verification
  if (!verification || typeof verification !== 'object') return 'none'
  const ledger = (verification as { ledger?: { grade?: unknown } }).ledger
  return typeof ledger?.grade === 'string' ? ledger.grade : 'none'
}

function tally(items: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((left, right) => right[1] - left[1]))
}

function costOf(usage: Usage): number {
  return (
    (usage.prompt / 1_000_000) * PRICE_INPUT_PER_M +
    (usage.completion / 1_000_000) * PRICE_OUTPUT_PER_M
  )
}

/**
 * Exclusive lock. Creation is `open(..., 'wx')`, atomic on POSIX. The record
 * carries pid and a random token and is written before anyone else reads it. A
 * lock is reclaimed only when its pid is dead *and* it is older than the grace
 * period; an unreadable record is treated as held until that age.
 */
function acquireRunLock(): void {
  const token = `${RUN_ID}-${Math.random().toString(36).slice(2)}`
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const fd = openSync(LOCK_PATH, 'wx')
      try {
        writeSync(
          fd,
          JSON.stringify({ pid: process.pid, token, started_at: new Date().toISOString() }),
        )
      } finally {
        closeSync(fd)
      }
      const release = (): void => {
        try {
          const record = JSON.parse(readFileSync(LOCK_PATH, 'utf8')) as { token?: string }
          if (record.token !== token) return
          unlinkSync(LOCK_PATH)
        } catch {
          // already gone or reclaimed
        }
      }
      process.on('exit', release)
      process.on('SIGINT', () => process.exit(130))
      process.on('SIGTERM', () => process.exit(143))
      return
    } catch {
      let record: LockRecord | null = null
      try {
        record = JSON.parse(readFileSync(LOCK_PATH, 'utf8')) as LockRecord
      } catch {
        record = null
      }
      const age = record?.started_at
        ? Date.now() - Date.parse(record.started_at)
        : Number.POSITIVE_INFINITY
      let alive = false
      if (record?.pid) {
        try {
          process.kill(record.pid, 0)
          alive = true
        } catch {
          alive = false
        }
      }
      if (alive && age < LOCK_STALE_MS) {
        throw new Error(
          `${LOCK_PATH} is held by running pid ${record?.pid}; refusing a second writer`,
        )
      }
      if (!record && existsSync(LOCK_PATH)) {
        const mtimeAge = Date.now() - statSync(LOCK_PATH).mtimeMs
        if (mtimeAge < LOCK_STALE_MS) {
          throw new Error(`${LOCK_PATH} exists with an unreadable record; refusing a second writer`)
        }
      }
      try {
        unlinkSync(LOCK_PATH)
      } catch {
        // racing another reclaimer; the retry resolves it
      }
    }
  }
  throw new Error(`could not acquire ${LOCK_PATH}`)
}

/** Persist one progress row, retrying transient failures; never throws. */
async function persistProgress(
  client: SupabaseClient,
  row: ProgressRow,
): Promise<'table' | 'journal'> {
  let lastError: Error | null = null
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      const { error } = await client
        .from(PROGRESS_TABLE)
        .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'id' })
      if (error) throw new Error(error.message)
      return 'table'
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      if (attempt === 6) break
      const delay = backoffDelay(attempt)
      console.warn(
        `progress write for ${row.id} failed (${lastError.message}); retrying in ${delay}ms`,
      )
      await sleep(delay)
    }
  }
  try {
    appendFileSync(
      PROGRESS_JOURNAL,
      `${JSON.stringify({ ...row, updated_at: new Date().toISOString() })}\n`,
      'utf8',
    )
  } catch {
    // The cache read-back is still the source of truth on resume.
  }
  console.warn(`progress write for ${row.id} fell back to the local journal: ${lastError?.message}`)
  return 'journal'
}

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,usage_count'

async function fetchRowsByIds(
  client: SupabaseClient,
  ids: ReadonlyArray<string>,
): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client
      .from('cached_translations')
      .select(CACHE_COLUMNS)
      .in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

async function readTargetIds(client: SupabaseClient): Promise<string[]> {
  const ids: string[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(TARGET_TABLE)
      .select('id')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${TARGET_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as Array<{ id: string }>
    ids.push(...batch.map((row) => row.id))
    if (batch.length < PAGE) break
  }
  return ids
}

async function readProgress(client: SupabaseClient): Promise<Map<string, ProgressRow>> {
  const byId = new Map<string, ProgressRow>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(PROGRESS_TABLE)
      .select(
        'id,status,attempts,before_translation_sha256,before_original_text_sha256,before_transliteration_sha256,grade_before,grade_after,prompt_tokens,completion_tokens,source_text_hash,prompt_version,verifier_version,error',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${PROGRESS_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as ProgressRow[]
    for (const row of batch) byId.set(row.id, row)
    if (batch.length < PAGE) break
  }
  // A write that never reached the table still holds the newest state.
  if (existsSync(PROGRESS_JOURNAL)) {
    for (const line of readFileSync(PROGRESS_JOURNAL, 'utf8').split('\n')) {
      if (!line.trim()) continue
      try {
        const entry = JSON.parse(line) as ProgressRow
        if (entry?.id) byId.set(entry.id, entry)
      } catch {
        // truncated by a kill
      }
    }
  }
  return byId
}

interface JournalRecords {
  calls: Array<{ id: string; prompt: number; completion: number }>
  successes: Map<string, number>
}

function readJournal(): JournalRecords {
  const calls: JournalRecords['calls'] = []
  const successes = new Map<string, number>()
  if (!existsSync(CALL_JOURNAL)) return { calls, successes }
  for (const line of readFileSync(CALL_JOURNAL, 'utf8').split('\n')) {
    if (!line.trim()) continue
    try {
      const record = JSON.parse(line) as {
        kind?: string
        id?: string
        prompt?: number
        completion?: number
        ok?: boolean
      }
      if (typeof record.id !== 'string') continue
      if (record.kind === 'call') {
        calls.push({
          id: record.id,
          prompt: Number(record.prompt ?? 0),
          completion: Number(record.completion ?? 0),
        })
      } else if (record.kind === 'result' && record.ok === true) {
        successes.set(record.id, (successes.get(record.id) ?? 0) + 1)
      }
    } catch {
      // truncated last line after a kill
    }
  }
  return { calls, successes }
}

/** Spend = journal calls + any progress tokens the journal is missing. */
function reconcileSpend(progress: ReadonlyMap<string, ProgressRow>): {
  usage: Usage
  calls: number
  unjournaled: Usage
} {
  const { calls } = readJournal()
  const usage: Usage = { prompt: 0, completion: 0 }
  const journalPerRow = new Map<string, Usage>()
  for (const call of calls) {
    usage.prompt += call.prompt
    usage.completion += call.completion
    const entry = journalPerRow.get(call.id) ?? { prompt: 0, completion: 0 }
    entry.prompt += call.prompt
    entry.completion += call.completion
    journalPerRow.set(call.id, entry)
  }
  const unjournaled: Usage = { prompt: 0, completion: 0 }
  for (const [id, row] of progress) {
    const journaled = journalPerRow.get(id) ?? { prompt: 0, completion: 0 }
    unjournaled.prompt += Math.max(0, row.prompt_tokens - journaled.prompt)
    unjournaled.completion += Math.max(0, row.completion_tokens - journaled.completion)
  }
  usage.prompt += unjournaled.prompt
  usage.completion += unjournaled.completion
  return { usage, calls: calls.length, unjournaled }
}

function isCurrent(row: CachedRow): boolean {
  const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
  if (provenance.status !== 'current') return false
  const metadata = row.metadata as Record<string, unknown> | null
  if (metadata?.promptVersion !== AIV_PROMPT_VERSION) return false
  const report = metadata?.verification
  return reportIsCurrent(report) && (report as { origin?: string }).origin === 'generated'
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

interface CallOutcome {
  ok: boolean
  retryable: boolean
  error?: string
  usage: Usage
}

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

/** One provider attempt. The route owns the only write path. */
async function callRoute(
  post: Post,
  secret: string,
  row: CachedRow,
  attempt: number,
): Promise<CallOutcome> {
  const sink: UsageSink = { id: row.id, attempt, prompt: 0, completion: 0 }
  const outcome = await callStore.run(sink, async (): Promise<CallOutcome> => {
    const response = await post(
      request(
        {
          passage: row.reference,
          sourceLanguage: 'greek',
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
    }
    if (response.status !== 200 || payload?.success !== true) {
      const text = `${payload?.error ?? ''} ${payload?.message ?? ''}`
      return {
        ok: false,
        retryable:
          [429, 500, 502, 503, 504].includes(response.status) ||
          /unparse|usable translation|contract|try again/i.test(text),
        error: `${response.status} ${text}`.trim(),
        usage: { prompt: 0, completion: 0 },
      }
    }
    if (payload.cached) {
      return {
        ok: false,
        retryable: false,
        error: 'route served the cache; the regeneration header was not honoured',
        usage: { prompt: 0, completion: 0 },
      }
    }
    return { ok: true, retryable: false, usage: { prompt: 0, completion: 0 } }
  })
  // Usage is accumulated on the shared sink by the fetch wrapper.
  const usage = { prompt: sink.prompt, completion: sink.completion }
  journal({
    kind: 'result',
    run_id: RUN_ID,
    at: new Date().toISOString(),
    id: row.id,
    attempt,
    ok: outcome.ok,
    prompt: usage.prompt,
    completion: usage.completion,
    error: outcome.error ?? null,
  })
  return { ...outcome, usage }
}

async function withTimeout<T>(promise: Promise<T>, ms: number, onTimeout: () => T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(onTimeout()), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

interface RowOutcome {
  ok: boolean
  error?: string
  usage: Usage
  gradeAfter?: string
  sourceTextHash?: string
}

/** Regenerate one row, retrying only provider-level failures, then validate. */
async function regenerateRow(
  client: SupabaseClient,
  post: Post,
  secret: string,
  row: CachedRow,
  spendCapUsd: number,
  spendSoFar: () => number,
): Promise<RowOutcome> {
  const total: Usage = { prompt: 0, completion: 0 }
  let lastError = ''
  let succeeded = false
  for (let attempt = 1; attempt <= MAX_CALL_RETRIES; attempt += 1) {
    let outcome: CallOutcome
    try {
      const work = callRoute(post, secret, row, attempt)
      // A row that loses the timeout race may still reject later; an unhandled
      // rejection would take the whole batch down.
      work.catch(() => {})
      outcome = await withTimeout(
        work,
        ROW_TIMEOUT_MS,
        (): CallOutcome => ({
          ok: false,
          // A timed-out request may still land. Retrying could double-spend and
          // overwrite; leave it for resume's cache reconciliation instead.
          retryable: false,
          error: `timed out after ${ROW_TIMEOUT_MS}ms; left for cache reconciliation`,
          usage: { prompt: 0, completion: 0 },
        }),
      )
    } catch (error) {
      outcome = {
        ok: false,
        retryable: true,
        error: error instanceof Error ? error.message : String(error),
        usage: { prompt: 0, completion: 0 },
      }
    }
    total.prompt += outcome.usage.prompt
    total.completion += outcome.usage.completion
    if (outcome.ok) {
      succeeded = true
      lastError = ''
      break
    }
    lastError = outcome.error ?? 'unknown failure'
    if (!outcome.retryable || attempt === MAX_CALL_RETRIES) break
    if (spendSoFar() + costOf(total) > spendCapUsd) {
      lastError = `spend cap reached during retries (${lastError})`
      break
    }
    const delay = backoffDelay(attempt, 500, 8_000)
    console.warn(`${row.reference}: ${lastError}; retrying in ${delay}ms`)
    await sleep(delay)
  }

  if (!succeeded) return { ok: false, error: lastError, usage: total }

  // Liveness is the row, not the response: `saveCachedTranslation` logs a write
  // failure and still answers 200, so read the values back.
  const [after] = await fetchRowsByIds(client, [row.id])
  if (!after) {
    return { ok: false, error: 'row disappeared after regeneration', usage: total }
  }
  if ((after.original_text ?? '') !== (row.original_text ?? '')) {
    return {
      ok: false,
      error: `SOURCE MOVED: original_text is now ${(after.original_text ?? '').slice(0, 80)}`,
      usage: total,
    }
  }
  if ((after.transliteration ?? '') !== (row.transliteration ?? '')) {
    return {
      ok: false,
      error: `SOURCE MOVED: transliteration is now ${(after.transliteration ?? '').slice(0, 80)}`,
      usage: total,
    }
  }
  if (!isCurrent(after)) {
    return {
      ok: false,
      error: 'write did not land: sourceTextHash/promptVersion/verification not current',
      usage: total,
    }
  }
  if (after.translation === row.translation) {
    return { ok: false, error: 'translation unchanged after regeneration', usage: total }
  }
  return {
    ok: true,
    usage: total,
    gradeAfter: gradeOf(after.metadata),
    sourceTextHash: sourceTextHash(after.original_text ?? ''),
  }
}

/** Seed the target table and one `pending` progress row per id, with before-hashes. */
async function seed(
  client: SupabaseClient,
  ids: ReadonlyArray<string>,
  rowsById: ReadonlyMap<string, CachedRow>,
): Promise<void> {
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { error } = await client
      .from(TARGET_TABLE)
      .upsert(
        batch.map((id) => ({ id, reference: rowsById.get(id)?.reference ?? '' })),
        { onConflict: 'id' },
      )
    if (error) throw new Error(`target seed ${index}: ${error.message}`)
  }
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { error } = await client.from(PROGRESS_TABLE).upsert(
      batch.map((id) => {
        const row = rowsById.get(id)!
        return {
          id,
          status: 'pending',
          attempts: 0,
          before_translation_sha256: sha256(row.translation),
          before_original_text_sha256: sha256(row.original_text ?? ''),
          before_transliteration_sha256: sha256(row.transliteration ?? ''),
          grade_before: gradeOf(row.metadata),
          prompt_tokens: 0,
          completion_tokens: 0,
        }
      }),
      { onConflict: 'id' },
    )
    if (error) throw new Error(`progress seed ${index}: ${error.message}`)
  }
  console.log(`seeded ${ids.length} target and progress rows`)
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const batchSize = Math.max(1, Number(flag('batch') || 50))
  const concurrency = Math.max(1, Number(flag('concurrency') || 3))
  const maxUsd = Number(flag('max-usd') || 8)
  const budgetSeconds = flag('budget-seconds') !== null ? Number(flag('budget-seconds')) : 3600
  const limit = flag('limit') !== null ? Number(flag('limit')) : null
  const refsFlag = flag('refs')
  const onlyRefs = refsFlag ? new Set(refsFlag.split('|').map((value) => value.trim())) : null
  const secret = process.env.AIV_REGENERATE_SECRET
  const { url, key } = credentials()
  const client = boundedClient(url, key)

  const artifact = JSON.parse(readFileSync(TARGET_ARTIFACT, 'utf8')) as {
    ids: string[]
    counts: { final_targets: number }
  }
  if (artifact.ids.length !== 515 || artifact.counts.final_targets !== 515) {
    throw new Error(`target artifact carries ${artifact.ids.length} ids, expected 515`)
  }
  const artifactIds = new Set(artifact.ids)
  const backup = JSON.parse(readFileSync(BACKUP, 'utf8')) as {
    rows: Array<{ id: string; original_text: string; transliteration: string }>
  }
  const backupById = new Map(backup.rows.map((row) => [row.id, row]))

  if (flag('seed') !== null) {
    const rows = await fetchRowsByIds(client, artifact.ids)
    const rowsById = new Map(rows.map((row) => [row.id, row]))
    if (rowsById.size !== artifact.ids.length) {
      throw new Error(`fetched ${rowsById.size} of ${artifact.ids.length} target rows`)
    }
    for (const id of artifact.ids) {
      const original = backupById.get(id)
      if (!original) throw new Error(`target ${id} is not in the source backup`)
    }
    await seed(client, artifact.ids, rowsById)
    return
  }

  const targetIds = await readTargetIds(client)
  if (targetIds.length === 0) throw new Error(`public.${TARGET_TABLE} is empty; run --seed first`)
  for (const id of targetIds) {
    if (!artifactIds.has(id)) throw new Error(`staging table carries a non-target id ${id}`)
  }
  const progress = await readProgress(client)
  const targetRows = await fetchRowsByIds(client, targetIds)
  if (targetRows.length !== targetIds.length) {
    throw new Error(`fetched ${targetRows.length} of ${targetIds.length} target rows`)
  }
  targetRows.sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
  const rowById = new Map(targetRows.map((row) => [row.id, row]))

  // Reconcile against the cache, not the marker.
  const done: string[] = []
  const adopted: string[] = []
  const staleDone: string[] = []
  const pending: string[] = []
  const exhausted: string[] = []
  for (const id of targetIds) {
    const row = rowById.get(id)!
    const entry = progress.get(id)
    const current = isCurrent(row)
    const changed = entry ? sha256(row.translation) !== entry.before_translation_sha256 : false
    if (entry?.status === 'done') {
      if (current && changed) done.push(id)
      else {
        staleDone.push(id)
        pending.push(id)
      }
      continue
    }
    if (current && changed) {
      adopted.push(id)
      done.push(id)
      continue
    }
    if (entry?.status === 'failed' && entry.attempts >= MAX_ATTEMPTS) {
      exhausted.push(id)
      continue
    }
    pending.push(id)
  }

  const spend = reconcileSpend(progress)
  const spendUsd = costOf(spend.usage)
  const gradeBefore = tally(targetRows.map((row) => gradeOf(row.metadata)))
  const promptBefore = tally(
    targetRows.map((row) => {
      const version = (row.metadata as Record<string, unknown> | null)?.promptVersion
      return typeof version === 'string' ? version : 'legacy'
    }),
  )
  const provenanceBefore = tally(
    targetRows.map((row) => aivSourceTextProvenance(row.metadata, row.original_text).status),
  )
  const reportBefore = tally(
    targetRows.map((row) => (isCurrent(row) ? 'current' : 'missing-or-stale')),
  )

  console.log(`targets:   ${targetIds.length}`)
  console.log(`done:      ${done.length} (adopted from cache: ${adopted.length})`)
  console.log(`stale:     ${staleDone.length} (done marker, cache no longer matches)`)
  console.log(`pending:   ${pending.length}`)
  console.log(`exhausted: ${exhausted.length}`)
  console.log('')
  console.log('grade before:        ', JSON.stringify(gradeBefore))
  console.log('promptVersion before:', JSON.stringify(promptBefore))
  console.log('source provenance before:', JSON.stringify(provenanceBefore))
  console.log('verification report before:', JSON.stringify(reportBefore))
  console.log(
    `spend so far: ${spend.usage.prompt} prompt + ${spend.usage.completion} completion tokens = $${spendUsd.toFixed(4)} ` +
      `(${spend.calls} journaled calls; unjournaled progress ${spend.unjournaled.prompt + spend.unjournaled.completion} tokens)`,
  )
  if (done.length > 0) {
    const perRow = spendUsd / done.length
    console.log(`measured cost for the ${done.length} completed rows: $${perRow.toFixed(5)}/row`)
    console.log(
      `projection for ${pending.length} pending: $${(perRow * pending.length).toFixed(2)}; ` +
        `total $${(spendUsd + perRow * pending.length).toFixed(2)} (cap $${maxUsd})`,
    )
  }

  if (flag('plan') !== null) {
    writeFileSync(
      RECORD_PATH,
      `${JSON.stringify(
        {
          planned_at: new Date().toISOString(),
          targets: targetIds.length,
          done: done.length,
          adopted: adopted.length,
          stale: staleDone.length,
          pending: pending.length,
          exhausted: exhausted.length,
          grade_before: gradeBefore,
          prompt_version_before: promptBefore,
          source_provenance_before: provenanceBefore,
          verification_report_before: reportBefore,
          spend_so_far_usd: spendUsd,
          journaled_calls: spend.calls,
          price_per_million: { input: PRICE_INPUT_PER_M, output: PRICE_OUTPUT_PER_M },
        },
        null,
        2,
      )}\n`,
    )
    console.log(`plan record: ${RECORD_PATH}`)
    return
  }

  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')
  if (spendUsd >= maxUsd) throw new Error(`already spent $${spendUsd.toFixed(2)} of the $${maxUsd} cap`)
  acquireRunLock()
  console.log(`run lock acquired (pid ${process.pid})`)

  instrumentDeepSeekUsage()
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  const planned = (onlyRefs
    ? pending.filter((id) => onlyRefs.has(rowById.get(id)?.reference ?? ''))
    : limit !== null && limit > 0
      ? pending.slice(0, limit)
      : pending)
  if (limit !== null) console.log(`limited to ${planned.length} rows this run`)
  if (onlyRefs) console.log(`restricted to ${planned.length} named rows: ${[...onlyRefs].join(', ')}`)

  let spentThisRun = 0
  const failures: Array<{ id: string; reference: string; error: string }> = []
  let completed = 0
  const startedAt = Date.now()
  const totalBatches = Math.ceil(planned.length / batchSize)

  for (let batchIndex = 0; batchIndex < planned.length; batchIndex += batchSize) {
    if (Date.now() - startedAt > budgetSeconds * 1000) {
      console.log(`time budget of ${budgetSeconds}s reached; stopping cleanly`)
      break
    }
    if (spendUsd + spentThisRun > maxUsd) {
      console.log(`spend cap $${maxUsd} reached; stopping`)
      break
    }
    const batch = planned.slice(batchIndex, batchIndex + batchSize)
    const batchNumber = Math.floor(batchIndex / batchSize) + 1
    let batchFailures = 0
    let cursor = 0

    const worker = async (): Promise<void> => {
      for (;;) {
        const index = cursor
        cursor += 1
        if (index >= batch.length) return
        if (spendUsd + spentThisRun > maxUsd) return
        if (Date.now() - startedAt > budgetSeconds * 1000) return
        const id = batch[index]
        const row = rowById.get(id)
        if (!row) continue
        const previous = progress.get(id)
        const outcome = await regenerateRow(
          client,
          POST,
          secret,
          row,
          maxUsd,
          () => spendUsd + spentThisRun,
        )
        spentThisRun += costOf(outcome.usage)
        const next: ProgressRow = {
          id,
          status: outcome.ok ? 'done' : 'failed',
          attempts: (previous?.attempts ?? 0) + 1,
          before_translation_sha256: previous?.before_translation_sha256 ?? sha256(row.translation),
          before_original_text_sha256:
            previous?.before_original_text_sha256 ?? sha256(row.original_text ?? ''),
          before_transliteration_sha256:
            previous?.before_transliteration_sha256 ?? sha256(row.transliteration ?? ''),
          grade_before: previous?.grade_before ?? gradeOf(row.metadata),
          grade_after: outcome.gradeAfter ?? null,
          prompt_tokens: (previous?.prompt_tokens ?? 0) + outcome.usage.prompt,
          completion_tokens: (previous?.completion_tokens ?? 0) + outcome.usage.completion,
          source_text_hash: outcome.sourceTextHash ?? null,
          prompt_version: outcome.ok ? AIV_PROMPT_VERSION : null,
          verifier_version: outcome.ok ? VERIFIER_VERSION : null,
          error: outcome.ok ? null : (outcome.error ?? 'unknown failure'),
        }
        await persistProgress(client, next)
        progress.set(id, next)
        if (outcome.ok) completed += 1
        else {
          batchFailures += 1
          failures.push({ id, reference: row.reference, error: next.error ?? '' })
          console.warn(`FAILED ${row.reference} (${id}): ${next.error}`)
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, batch.length) }, () => worker()))
    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(0)
    console.log(
      `batch ${batchNumber}/${totalBatches}: ok ${batch.length - batchFailures}/${batch.length}, failed ${batchFailures}, ` +
        `cumulative ok ${completed}, run spend $${spentThisRun.toFixed(4)}, ` +
        `total spend $${(spendUsd + spentThisRun).toFixed(4)}, ${elapsed}s`,
    )
    if (batchFailures > batch.length / 2) {
      console.log('more than half the batch failed; backing off 60s')
      await sleep(60_000)
    }
  }

  const finalProgress = await readProgress(client)
  const finalRows = await fetchRowsByIds(client, targetIds)
  const finalCurrent = finalRows.filter((row) => isCurrent(row))
  const finalGrades = tally(finalRows.map((row) => gradeOf(row.metadata)))
  const totalSpend = reconcileSpend(finalProgress)
  const totalUsd = costOf(totalSpend.usage)
  const { successes } = readJournal()
  const doubleWritten = finalRows.filter(
    (row) => (successes.get(row.id) ?? 0) > 1,
  )
  const finalDone = finalRows.filter((row) => finalProgress.get(row.id)?.status === 'done')
  const finalFailed = finalRows.filter((row) => finalProgress.get(row.id)?.status === 'failed')

  const record = {
    generated_at: new Date().toISOString(),
    run_id: RUN_ID,
    targets: targetIds.length,
    done: finalDone.length,
    failed: finalFailed.length,
    current: finalCurrent.length,
    regenerated_this_run: completed,
    adopted: adopted.length,
    stale_done: staleDone.length,
    exhausted: exhausted.length,
    failures,
    grade_before: gradeBefore,
    grade_after: finalGrades,
    prompt_version_before: promptBefore,
    source_provenance_after: tally(
      finalRows.map((row) => aivSourceTextProvenance(row.metadata, row.original_text).status),
    ),
    verification_report_after: tally(
      finalRows.map((row) => (isCurrent(row) ? 'current' : 'missing-or-stale')),
    ),
    spend: {
      prompt_tokens: totalSpend.usage.prompt,
      completion_tokens: totalSpend.usage.completion,
      usd: totalUsd,
      journaled_calls: totalSpend.calls,
      unjournaled_tokens: totalSpend.unjournaled,
      price_per_million: { input: PRICE_INPUT_PER_M, output: PRICE_OUTPUT_PER_M },
      rows_with_more_than_one_success: doubleWritten.map((row) => row.reference),
    },
    unresolved: failures.map((failure) => `${failure.reference} (${failure.id}): ${failure.error}`),
  }
  writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)

  console.log('')
  console.log(`regenerated this run: ${completed}, failed: ${failures.length}`)
  console.log(`rows current: ${finalCurrent.length}/${targetIds.length}`)
  console.log(`done: ${finalDone.length}, failed markers: ${finalFailed.length}`)
  console.log('grade after:', JSON.stringify(finalGrades))
  console.log(
    `spend: ${totalSpend.usage.prompt} prompt + ${totalSpend.usage.completion} completion tokens = $${totalUsd.toFixed(4)} ` +
      `over ${totalSpend.calls} journaled calls`,
  )
  console.log(`rows with more than one successful generation: ${doubleWritten.length}`)
  for (const failure of failures.slice(0, 30)) {
    console.log(`  FAILED ${failure.reference} (${failure.id}): ${failure.error}`)
  }
  if (failures.length > 30) console.log(`  ... ${failures.length - 30} more failures`)
  console.log(`record: ${RECORD_PATH}`)
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
