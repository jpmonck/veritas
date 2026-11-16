/**
 * Regenerate exactly three English AIV rows whose prose is a rendering of a
 * foreign verse, not of their own Greek.
 *
 * Targets (ids resolved by reference, never hard-coded):
 *   Ephesians 1:13  - English is 1 Corinthians 1:13
 *   Matthew 26:15   - English is Acts 26:15
 *   Luke 17:1       - English is Acts 17:1
 *
 * The first row was the one failure of the 515-row cross-verse batch
 * (`docs/audits/2026-11-16-crossverse-regeneration.json`): three consecutive
 * 502s. The other two were excluded by that batch's classifier as "greeting
 * fragments ... needs editorial review"; that exclusion is overruled here
 * because the whole sentence, not a fragment, belongs to another verse.
 *
 * Path
 * ----
 * Every regeneration goes through the existing route handler
 * (`app/api/translation/ai`), invoked in-process exactly as the reader invokes
 * it: same occurrence read, same prompt, same verifier, same cache writer. The
 * only difference is the `x-aiv-regenerate` header, honoured only with
 * `AIV_REGENERATE_SECRET`. There is no second generation path and no direct
 * DeepSeek call. The route stamps `metadata.sourceTextHash`,
 * `metadata.promptVersion` and the verification report itself on write.
 *
 * Guards
 * ------
 * - Concurrent-writer guard: `max(updated_at)` on `cached_translations` must be
 *   unchanged for `--stable-seconds` (default 180) before the first call, and
 *   must equal the expected value before every later call. A foreign write
 *   pauses the run until the table is stable again.
 * - Source guard: the row's `original_text` and `transliteration` are compared
 *   byte-for-byte before and after. Any change is reported as SOURCE MOVED and
 *   the run stops; this script never asks for a source edit.
 * - Write guard: success means the row read back carries a current
 *   `sourceTextHash`, the current `promptVersion`, a current `generated`
 *   verification report, a changed translation, and unchanged source fields.
 *
 * Spend
 * -----
 * The route calls the global `fetch`, so a thin wrapper journals every DeepSeek
 * reply that carries `usage` to an append-only file. Spend is the journal sum,
 * priced with the same 2025 `deepseek-chat` list prices the batch scripts use.
 *
 * Usage
 * -----
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regenerate-three-foreign-prose.ts --plan
 *   ... --run [--stable-seconds=180] [--max-usd=1]
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { appendFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent, VERIFIER_VERSION } from '../lib/verification'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGETS = ['Ephesians 1:13', 'Matthew 26:15', 'Luke 17:1'] as const
const CALL_JOURNAL = 'docs/audits/2026-11-16-three-foreign-prose-calls.jsonl'
const RECORD_PATH = 'docs/audits/2026-11-16-three-foreign-prose-regeneration.json'
const MAX_ATTEMPTS = 3
const ROW_TIMEOUT_MS = 180_000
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
  updated_at: string | null
}

interface Usage {
  prompt: number
  completion: number
}

interface UsageSink extends Usage {
  id: string
  attempt: number
}

const callStore = new AsyncLocalStorage<UsageSink>()
const RUN_ID = `${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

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
    // The cache read-back is still the source of truth.
  }
}

function costOf(usage: Usage): number {
  return (usage.prompt / 1_000_000) * PRICE_INPUT_PER_M + (usage.completion / 1_000_000) * PRICE_OUTPUT_PER_M
}

function gradeOf(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object') return 'none'
  const verification = (metadata as { verification?: unknown }).verification
  if (!verification || typeof verification !== 'object') return 'none'
  const ledger = (verification as { ledger?: { grade?: unknown } }).ledger
  return typeof ledger?.grade === 'string' ? ledger.grade : 'none'
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function boundedClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, { auth: { persistSession: false } })
}

/** The newest `updated_at` in the cache: the concurrent-writer signal. */
async function maxUpdatedAt(client: SupabaseClient): Promise<string | null> {
  const { data, error } = await client
    .from('cached_translations')
    .select('updated_at')
    .order('updated_at', { ascending: false, nullsFirst: false })
    .limit(1)
  if (error) throw new Error(`max(updated_at) read failed: ${error.message}`)
  const row = (data ?? [])[0] as { updated_at?: string | null } | undefined
  return row?.updated_at ?? null
}

/**
 * Require `max(updated_at)` to hold one value for `spanMs`. Returns the value
 * and every sample, so the run record proves the wait happened.
 */
async function waitForStableCache(
  client: SupabaseClient,
  spanMs: number,
  pollMs: number,
  expected?: string | null,
): Promise<{ max: string | null; samples: Array<{ at: string; max: string | null }>; waited_ms: number }> {
  const started = Date.now()
  const samples: Array<{ at: string; max: string | null }> = []
  let candidate = expected ?? (await maxUpdatedAt(client))
  let stableSince = Date.now()
  samples.push({ at: new Date().toISOString(), max: candidate })
  while (Date.now() - stableSince < spanMs) {
    await sleep(pollMs)
    const current = await maxUpdatedAt(client)
    samples.push({ at: new Date().toISOString(), max: current })
    if (current !== candidate) {
      console.log(`cache moved: ${candidate} -> ${current}; stability timer restarts`)
      candidate = current
      stableSince = Date.now()
    }
  }
  return { max: candidate, samples, waited_ms: Date.now() - started }
}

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
      // A non-JSON error body has no usage counters.
    }
    return response
  }
}

async function fetchRow(client: SupabaseClient, reference: string): Promise<CachedRow> {
  const { data, error } = await client
    .from('cached_translations')
    .select(
      'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,usage_count,updated_at',
    )
    .eq('reference', reference)
    .eq('source_language', 'greek')
    .eq('ui_language', 'en')
    .limit(5)
  if (error) throw new Error(`cached_translations read for ${reference}: ${error.message}`)
  const rows = (data ?? []) as unknown as CachedRow[]
  if (rows.length !== 1) {
    throw new Error(
      `${reference}: expected exactly one cached row (greek/en), found ${rows.length} ` +
        `(${rows.map((row) => `${row.translation_style}/${row.generation_mode}`).join(', ')})`,
    )
  }
  return rows[0]
}

function request(body: Record<string, unknown>, secret: string) {
  return {
    json: async () => body,
    nextUrl: { origin: 'http://localhost:3611' },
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

function isCurrent(row: CachedRow): boolean {
  if (aivSourceTextProvenance(row.metadata, row.original_text).status !== 'current') return false
  if (row.metadata?.promptVersion !== AIV_PROMPT_VERSION) return false
  const report = row.metadata?.verification
  return reportIsCurrent(report) && (report as { origin?: string }).origin === 'generated'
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

interface RowResult {
  reference: string
  id: string
  ok: boolean
  attempts: number
  before: {
    translation: string
    translation_sha256: string
    original_text_sha256: string
    transliteration_sha256: string
    grade: string
    source_provenance: string
    prompt_version: string | null
  }
  after: {
    translation: string
    translation_sha256: string
    original_text_sha256: string
    transliteration_sha256: string
    grade: string
    source_provenance: string
    prompt_version: string | null
    source_text_hash: string | null
    verifier_version: string | null
    report_origin: string | null
    ledger: unknown
  } | null
  original_text_unchanged: boolean | null
  transliteration_unchanged: boolean | null
  usage: Usage
  error?: string
}

async function regenerateRow(
  client: SupabaseClient,
  post: Post,
  secret: string,
  row: CachedRow,
  before: CachedRow,
  guard: () => Promise<void>,
): Promise<RowResult> {
  const total: Usage = { prompt: 0, completion: 0 }
  let lastError = ''
  let attempts = 0
  let succeeded = false

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    attempts = attempt
    await guard()
    let outcome: CallOutcome
    try {
      const work = callRoute(post, secret, row, attempt)
      work.catch(() => {})
      outcome = await withTimeout(
        work,
        ROW_TIMEOUT_MS,
        (): CallOutcome => ({
          ok: false,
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
    console.warn(`${row.reference} attempt ${attempt}: ${lastError}`)
    if (!outcome.retryable || attempt === MAX_ATTEMPTS) break
    const delay = backoffDelay(attempt, 500, 8_000)
    await sleep(delay)
  }

  const beforeResult = {
    translation: before.translation,
    translation_sha256: sha256(before.translation),
    original_text_sha256: sha256(before.original_text ?? ''),
    transliteration_sha256: sha256(before.transliteration ?? ''),
    grade: gradeOf(before.metadata),
    source_provenance: aivSourceTextProvenance(before.metadata, before.original_text).status,
    prompt_version:
      typeof before.metadata?.promptVersion === 'string' ? before.metadata.promptVersion : null,
  }

  if (!succeeded) {
    return {
      reference: row.reference,
      id: row.id,
      ok: false,
      attempts,
      before: beforeResult,
      after: null,
      original_text_unchanged: null,
      transliteration_unchanged: null,
      usage: total,
      error: lastError,
    }
  }

  // Liveness is the row, not the response: `saveCachedTranslation` logs a write
  // failure and still answers 200, so read the values back.
  const after = await fetchRow(client, row.reference)
  const report = after.metadata?.verification as { origin?: string; verifierVersion?: string } | undefined
  const originalUnchanged = (after.original_text ?? '') === (before.original_text ?? '')
  const transliterationUnchanged =
    (after.transliteration ?? '') === (before.transliteration ?? '')

  let error: string | undefined
  if (!originalUnchanged) error = `SOURCE MOVED: original_text changed to ${(after.original_text ?? '').slice(0, 80)}`
  else if (!transliterationUnchanged)
    error = `SOURCE MOVED: transliteration changed to ${(after.transliteration ?? '').slice(0, 80)}`
  else if (!isCurrent(after)) error = 'write did not land: sourceTextHash/promptVersion/verification not current'
  else if (after.translation === before.translation) error = 'translation unchanged after regeneration'

  return {
    reference: row.reference,
    id: row.id,
    ok: !error,
    attempts,
    before: beforeResult,
    after: {
      translation: after.translation,
      translation_sha256: sha256(after.translation),
      original_text_sha256: sha256(after.original_text ?? ''),
      transliteration_sha256: sha256(after.transliteration ?? ''),
      grade: gradeOf(after.metadata),
      source_provenance: aivSourceTextProvenance(after.metadata, after.original_text).status,
      prompt_version:
        typeof after.metadata?.promptVersion === 'string' ? after.metadata.promptVersion : null,
      source_text_hash:
        typeof after.metadata?.sourceTextHash === 'string' ? after.metadata.sourceTextHash : null,
      verifier_version: typeof report?.verifierVersion === 'string' ? report.verifierVersion : null,
      report_origin: typeof report?.origin === 'string' ? report.origin : null,
      ledger: (report as { ledger?: unknown } | undefined)?.ledger ?? null,
    },
    original_text_unchanged: originalUnchanged,
    transliteration_unchanged: transliterationUnchanged,
    usage: total,
    ...(error ? { error } : {}),
  }
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const stableSeconds = flag('stable-seconds') !== null ? Number(flag('stable-seconds')) : 180
  const maxUsd = Number(flag('max-usd') || 1)
  const secret = process.env.AIV_REGENERATE_SECRET
  const { url, key } = credentials()
  const client = boundedClient(url, key)

  console.log(`run ${RUN_ID}; prompt ${AIV_PROMPT_VERSION}; verifier ${VERIFIER_VERSION}`)
  const rows: CachedRow[] = []
  for (const reference of TARGETS) rows.push(await fetchRow(client, reference))

  const baseline = await maxUpdatedAt(client)
  for (const row of rows) {
    console.log(
      `${row.reference} id=${row.id} style=${row.translation_style} mode=${row.generation_mode} ` +
        `grade=${gradeOf(row.metadata)} provenance=${aivSourceTextProvenance(row.metadata, row.original_text).status} ` +
        `sourceHash=${typeof row.metadata?.sourceTextHash === 'string' ? 'yes' : 'none'}`,
    )
    console.log(`  original_text: ${row.original_text}`)
    console.log(`  translation:   ${row.translation}`)
  }

  if (flag('plan') !== null) {
    const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }
    console.log(`route imported in-process: ${typeof POST === 'function' ? 'ok' : 'MISSING POST'}`)
    console.log(`baseline max(updated_at): ${baseline}`)
    return
  }
  if (flag('run') === null) throw new Error('pass --run to spend, or --plan to inspect')
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')

  // Concurrent-worker guard: no write until the cache has been quiet for the
  // full window. Every later call re-checks against the value our own write
  // left behind, so a foreign write between rows pauses the run again.
  let expectedMax = baseline
  console.log(`waiting for ${stableSeconds}s of cache stability (baseline ${baseline})`)
  const stability = await waitForStableCache(client, stableSeconds * 1000, Math.min(30_000, Math.max(5_000, (stableSeconds * 1000) / 4)), expectedMax)
  expectedMax = stability.max
  console.log(`stable at ${expectedMax} after ${(stability.waited_ms / 1000).toFixed(0)}s of polling`)

  let pausedTotal = 0
  const guard = async (): Promise<void> => {
    const current = await maxUpdatedAt(client)
    if (current === expectedMax) return
    console.warn(`cache moved to ${current} (expected ${expectedMax}); waiting for stability again`)
    const again = await waitForStableCache(client, stableSeconds * 1000, Math.min(30_000, Math.max(5_000, (stableSeconds * 1000) / 4)), current)
    pausedTotal += again.waited_ms
    expectedMax = again.max
  }

  instrumentDeepSeekUsage()
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  const results: RowResult[] = []
  let spent = 0
  for (const row of rows) {
    if (spent >= maxUsd) {
      results.push({
        reference: row.reference,
        id: row.id,
        ok: false,
        attempts: 0,
        before: {
          translation: row.translation,
          translation_sha256: sha256(row.translation),
          original_text_sha256: sha256(row.original_text ?? ''),
          transliteration_sha256: sha256(row.transliteration ?? ''),
          grade: gradeOf(row.metadata),
          source_provenance: aivSourceTextProvenance(row.metadata, row.original_text).status,
          prompt_version:
            typeof row.metadata?.promptVersion === 'string' ? row.metadata.promptVersion : null,
        },
        after: null,
        original_text_unchanged: null,
        transliteration_unchanged: null,
        usage: { prompt: 0, completion: 0 },
        error: 'spend cap reached before this row',
      })
      continue
    }
    const result = await regenerateRow(client, POST, secret, row, row, guard)
    spent += costOf(result.usage)
    results.push(result)
    // Our own successful write moved max(updated_at); adopt it as the new
    // expected value so the next guard does not mistake us for a foreign writer.
    if (result.ok) expectedMax = await maxUpdatedAt(client)
    console.log(
      `${result.ok ? 'OK  ' : 'FAIL'} ${row.reference}: attempts ${result.attempts}, ` +
        `grade ${result.before.grade} -> ${result.after?.grade ?? 'n/a'}, ` +
        `spend $${spent.toFixed(5)}${result.error ? ` — ${result.error}` : ''}`,
    )
  }

  const totalUsage = results.reduce(
    (total, result) => ({
      prompt: total.prompt + result.usage.prompt,
      completion: total.completion + result.usage.completion,
    }),
    { prompt: 0, completion: 0 },
  )

  const record = {
    generated_at: new Date().toISOString(),
    run_id: RUN_ID,
    head: process.env.GIT_HEAD ?? null,
    prompt_version: AIV_PROMPT_VERSION,
    verifier_version: VERIFIER_VERSION,
    targets: TARGETS,
    stability_guard: {
      required_seconds: stableSeconds,
      baseline_max_updated_at: baseline,
      first_stable_max_updated_at: stability.max,
      first_wait_ms: stability.waited_ms,
      samples: stability.samples,
      paused_ms_later: pausedTotal,
    },
    results,
    success: results.filter((result) => result.ok).map((result) => result.reference),
    failed: results.filter((result) => !result.ok).map((result) => ({
      reference: result.reference,
      attempts: result.attempts,
      error: result.error ?? 'unknown',
    })),
    spend: {
      prompt_tokens: totalUsage.prompt,
      completion_tokens: totalUsage.completion,
      usd: costOf(totalUsage),
      price_per_million: { input: PRICE_INPUT_PER_M, output: PRICE_OUTPUT_PER_M },
    },
  }
  writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
  console.log('')
  console.log(`success: ${record.success.length}/${results.length} (${record.success.join(', ')})`)
  for (const failure of record.failed) console.log(`  FAILED ${failure.reference}: ${failure.error}`)
  console.log(
    `spend: ${totalUsage.prompt} prompt + ${totalUsage.completion} completion = $${costOf(totalUsage).toFixed(5)}`,
  )
  console.log(`record: ${RECORD_PATH}`)
  if (record.failed.length > 0) process.exitCode = 0
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
