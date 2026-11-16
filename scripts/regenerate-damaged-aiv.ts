/**
 * Job 4: regenerate the AIV rows whose stored prose was damaged by the
 * destructive verifier policy.
 *
 * Scope
 * -----
 * Every row in `cached_translations` whose `metadata.verification.stripped`
 * array is non-empty carries text a pre-`aiv-6` verifier deleted. Measured
 * table-wide on 2026-11-16: 1,192 rows (all English Greek). Eight are the
 * `aiv-2` John 1 rows that sit outside the 6,522-row repair set — i.e. among
 * the 1,057 excluded Greek rows — and are NOT regenerated. The 1,184 targets
 * are `docs/audits/2026-11-16-damaged-aiv-targets.json`: the intersection of
 * the damaged set with the 6,522-row repair set. The 916 `foreign-tokens` rows
 * are therefore excluded by construction: their source is still wrong
 * (cross-verse contamination — Mark 12:31 carries 1 Corinthians 12:31
 * vocabulary), and regenerating them would translate corrupt text and destroy
 * the evidence that it is corrupt. Hebrew/Aramaic rows never appear: no damaged
 * row is Hebrew or Aramaic.
 *
 * Path
 * ----
 * Every regeneration goes through the existing route handler
 * (`app/api/translation/ai`), invoked in-process exactly as the reader invokes
 * it: same occurrence read, same prompt, same verifier, same cache writer. There
 * is no second generation path and no direct DeepSeek call. The only difference
 * is the `x-aiv-regenerate` header, which the route honours solely when it
 * carries `AIV_REGENERATE_SECRET`, so the cached row is rebuilt instead of
 * served. Prompt and output language are untouched. `aiv-6` no longer deletes,
 * so the rebuilt prose is whole.
 *
 * Resumability
 * ------------
 * `public._aiv_damaged_regen_progress` holds one row per target id: `done` is
 * the resume marker, `failed` records the error and is retried on a later run
 * (up to MAX_ATTEMPTS). A crash therefore loses at most the row in flight; the
 * next run continues from the table, not from memory. `/tmp/aiv-damaged-regen.lock`
 * refuses a second writer, so a duplicated invocation cannot double-bill.
 *
 * Cost
 * ----
 * DeepSeek usage is read off each chat-completions response (the route does not
 * return it), via AsyncLocalStorage so concurrent rows cannot mix totals. Prices
 * are the documented list prices. The run refuses to start when the projection
 * from measured rows exceeds `--max-usd` (default 3, the owner's hard cap), and
 * stops if actual spend crosses it.
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regenerate-damaged-aiv.ts --seed
 *   ... --plan                    # no spend: counts, resume state, grades
 *   ... --sample=10               # paid sample + projection, then stops
 *   ... --run [--batch=100] [--concurrency=3] [--max-usd=3]
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { closeSync, openSync, readFileSync, unlinkSync, writeFileSync, writeSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent } from '../lib/verification'
process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGET_LIST = 'docs/audits/2026-11-16-damaged-aiv-targets.json'
const REPAIR_SET_BACKUP = 'docs/audits/2026-11-15-greek-original-text-backup.json'
const TARGET_TABLE = '_aiv_damaged_regen_target'
const PROGRESS_TABLE = '_aiv_damaged_regen_progress'
const RECORD_PATH = 'docs/audits/2026-11-16-damaged-aiv-regeneration.json'
/** Single-writer guard: two concurrent runs would double-spend and race writes. */
const LOCK_PATH = '/tmp/aiv-damaged-regen.lock'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 180_000
const MAX_ATTEMPTS = 3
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
  metadata: Record<string, unknown> | null
  usage_count: number | null
}

interface ProgressRow {
  id: string
  status: 'done' | 'failed'
  attempts: number
  grade_before: string | null
  grade_after: string | null
  prompt_tokens: number | null
  completion_tokens: number | null
  source_text_hash: string | null
  error: string | null
}

interface Usage {
  prompt: number
  completion: number
}

const usageStore = new AsyncLocalStorage<Usage>()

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

/**
 * Capture `usage` from DeepSeek replies without touching the route: the handler
 * calls the global `fetch`, so a thin wrapper can clone the response and read
 * the counters. Everything else is passed through untouched.
 */
function instrumentDeepSeekUsage(): void {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await realFetch(input, init)
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : (input as Request).url
    if (!url.includes('api.deepseek.com')) return response
    const sink = usageStore.getStore()
    if (!sink) return response
    try {
      const data = (await response.clone().json()) as {
        usage?: { prompt_tokens?: number; completion_tokens?: number }
      }
      sink.prompt += data.usage?.prompt_tokens ?? 0
      sink.completion += data.usage?.completion_tokens ?? 0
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

function promptSourceOf(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object') return 'none'
  const record = metadata as Record<string, unknown>
  return typeof record.promptVersion === 'string' ? record.promptVersion : 'legacy'
}

function costOf(promptTokens: number, completionTokens: number): number {
  return (promptTokens / 1_000_000) * PRICE_INPUT_PER_M + (completionTokens / 1_000_000) * PRICE_OUTPUT_PER_M
}

function tally(items: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((left, right) => right[1] - left[1]))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * `Promise.race` against a timer, with the timer cleared when the race settles.
 * A bare `sleep()` in a race keeps the event loop alive for its whole duration
 * after the row finished, which made a completed run look like a hang.
 */
/**
 * Exclusive lock file so two runs started by mistake cannot both write: two
 * writers would double-spend and race the same rows. A stale file left by a
 * killed run is reclaimed once its pid is gone.
 */
function acquireRunLock(): void {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const fd = openSync(LOCK_PATH, 'wx')
      writeSync(fd, String(process.pid))
      closeSync(fd)
      process.on('exit', () => {
        try {
          if (readFileSync(LOCK_PATH, 'utf8') === String(process.pid)) unlinkSync(LOCK_PATH)
        } catch {
          // already gone
        }
      })
      process.on('SIGINT', () => process.exit(130))
      process.on('SIGTERM', () => process.exit(143))
      return
    } catch {
      let holder = 0
      try {
        holder = Number(readFileSync(LOCK_PATH, 'utf8').trim())
      } catch {
        holder = 0
      }
      if (holder > 0 && holder !== process.pid) {
        let alive = true
        try {
          process.kill(holder, 0)
        } catch {
          alive = false
        }
        if (alive) {
          throw new Error(`${LOCK_PATH} is held by running pid ${holder}; refusing a second writer`)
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

async function withTimeout<T>(promise: Promise<T>, ms: number, onTimeout: () => T): Promise<T> {  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(onTimeout()), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,metadata,usage_count'

async function fetchRowsByIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client.from('cached_translations').select(CACHE_COLUMNS).in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

async function fetchAllRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(CACHE_COLUMNS)
      .eq('ui_language', 'en')
      .eq('source_language', 'greek')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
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
      .select('id,status,attempts,grade_before,grade_after,prompt_tokens,completion_tokens,source_text_hash,error')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${PROGRESS_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as ProgressRow[]
    for (const row of batch) byId.set(row.id, row)
    if (batch.length < PAGE) break
  }
  return byId
}

async function writeProgress(client: SupabaseClient, row: ProgressRow): Promise<void> {
  const { error } = await client
    .from(PROGRESS_TABLE)
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw new Error(`progress write for ${row.id}: ${error.message}`)
}

async function seedTargets(client: SupabaseClient): Promise<number> {
  const plan = JSON.parse(readFileSync(TARGET_LIST, 'utf8')) as { ids: string[] }
  const repairSet = JSON.parse(readFileSync(REPAIR_SET_BACKUP, 'utf8')) as { rows: Array<{ id: string }> }
  const allowed = new Set(repairSet.rows.map((row) => row.id))
  const forbidden = plan.ids.filter((id) => !allowed.has(id))
  if (forbidden.length > 0) {
    // The 1,057 excluded Greek rows live outside the repair set. A target that
    // is not in it (the 916 foreign-tokens rows and their neighbours) must
    // never be regenerated, so refuse the whole seed instead of filtering.
    throw new Error(`${forbidden.length} target id(s) are outside the 6,522 repair set; refusing to seed`)
  }
  if (plan.ids.length === 0) throw new Error(`${TARGET_LIST} carries no ids`)
  const ids = plan.ids
  for (let index = 0; index < ids.length; index += 500) {
    const batch = ids.slice(index, index + 500)
    const { error } = await client
      .from(TARGET_TABLE)
      .upsert(batch.map((id) => ({ id })), { onConflict: 'id' })
    if (error) throw new Error(`target seed ${index}: ${error.message}`)
  }
  return ids.length
}

/** One request object, shaped exactly like the reader's `NextRequest` use. */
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

interface Outcome {
  ok: boolean
  error?: string
  gradeAfter?: string
  promptTokens: number
  completionTokens: number
}

async function regenerateRow(
  client: SupabaseClient,
  post: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>,
  secret: string,
  row: CachedRow,
): Promise<Outcome> {
  const usage: Usage = { prompt: 0, completion: 0 }
  const result = await usageStore.run(usage, async () => {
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
      return {
        ok: false,
        error: `${response.status} ${payload?.error ?? ''} ${payload?.message ?? ''}`.trim(),
      }
    }
    if (payload.cached) {
      return { ok: false, error: 'route served the cache; the regeneration header was not honoured' }
    }
    return { ok: true }
  })

  if (!result.ok) {
    return {
      ok: false,
      error: result.error,
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }

  // Liveness is the row, not the response: `saveCachedTranslation` logs a write
  // failure and still answers 200, so read the values back.
  const [after] = await fetchRowsByIds(client, [row.id])
  if (!after) {
    return { ...result, ok: false, error: 'row disappeared after regeneration', promptTokens: usage.prompt, completionTokens: usage.completion }
  }
  if ((after.original_text ?? '') !== (row.original_text ?? '')) {
    return {
      ...result,
      ok: false,
      error: `original_text moved: ${(after.original_text ?? '').slice(0, 60)}`,
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }
  if ((after.transliteration ?? '') !== (row.transliteration ?? '')) {
    return {
      ...result,
      ok: false,
      error: 'transliteration moved',
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }
  const provenance = aivSourceTextProvenance(after.metadata, after.original_text)
  if (provenance.status !== 'current') {
    return {
      ...result,
      ok: false,
      error: `sourceTextHash reads ${provenance.status}, not current`,
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }
  const report = (after.metadata as { verification?: unknown } | null)?.verification
  if (!reportIsCurrent(report) || (report as { origin?: string }).origin !== 'generated') {
    return {
      ...result,
      ok: false,
      error: 'stored verification report is not a fresh generated report',
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }
  const promptVersion = (after.metadata as Record<string, unknown>).promptVersion
  if (promptVersion !== AIV_PROMPT_VERSION) {
    return {
      ...result,
      ok: false,
      error: `promptVersion ${String(promptVersion)} != ${AIV_PROMPT_VERSION}`,
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
    }
  }
  return {
    ok: true,
    gradeAfter: gradeOf(after.metadata),
    promptTokens: usage.prompt,
    completionTokens: usage.completion,
  }
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const batchSize = Math.max(1, Number(flag('batch') || 100))
  const concurrency = Math.max(1, Number(flag('concurrency') || 3))
  const maxUsd = Number(flag('max-usd') || 3)
  /** Stop cleanly after this many seconds; progress is persisted per row. */
  const budgetSeconds = flag('budget-seconds') !== null ? Number(flag('budget-seconds')) : null
  const sample = flag('sample') !== null ? Number(flag('sample')) : null
  const limit = flag('limit') !== null ? Number(flag('limit')) : null
  const secret = process.env.AIV_REGENERATE_SECRET
  const { url, key } = credentials()
  const client = boundedClient(url, key)

  if (flag('seed') !== null) {
    const seeded = await seedTargets(client)
    console.log(`seeded ${seeded} target ids into public.${TARGET_TABLE}`)
    return
  }

  instrumentDeepSeekUsage()
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as {
    POST: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>
  }

  const targetIds = await readTargetIds(client)
  if (targetIds.length === 0) throw new Error(`public.${TARGET_TABLE} is empty; run --seed first`)
  const progress = await readProgress(client)
  const targetRows = await fetchRowsByIds(client, targetIds)
  targetRows.sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))

  // Population guard. The source and the UI locale are the two properties that
  // would make a row something other than a damaged English Greek AIV row; a
  // mismatch means the seed is wrong, so stop before spending a token.
  const wrongPopulation = targetRows.filter(
    (row) => row.source_language !== 'greek' || row.ui_language !== 'en',
  )
  if (wrongPopulation.length > 0) {
    throw new Error(
      `${wrongPopulation.length} target row(s) are not English Greek (e.g. ${wrongPopulation[0].reference} ${wrongPopulation[0].source_language}/${wrongPopulation[0].ui_language})`,
    )
  }
  // A row that no longer carries a removal record has already been rebuilt (or
  // never was damaged). Never regenerate it a second time on the strength of a
  // stale target list; the prose is whole and another pass would only bill.
  const alreadyWhole = new Set(
    targetRows
      .filter((row) => {
        const verification = (row.metadata as { verification?: { stripped?: unknown } } | null)?.verification
        return !Array.isArray(verification?.stripped) || verification.stripped.length === 0
      })
      .map((row) => row.id),
  )
  if (alreadyWhole.size > 0) {
    console.log(`skipping ${alreadyWhole.size} target row(s) with no removal record left (already whole)`)
  }

  const done = targetIds.filter((id) => progress.get(id)?.status === 'done')
  const failed = targetIds.filter((id) => progress.get(id)?.status === 'failed')
  const pending = targetIds.filter((id) => {
    if (alreadyWhole.has(id)) return false
    const entry = progress.get(id)
    if (!entry) return true
    return entry.status === 'failed' && entry.attempts < MAX_ATTEMPTS
  })
  const doneUsage = [...progress.values()].reduce(
    (total, row) => ({
      prompt: total.prompt + (row.prompt_tokens ?? 0),
      completion: total.completion + (row.completion_tokens ?? 0),
    }),
    { prompt: 0, completion: 0 },
  )
  const spentMeasured = costOf(doneUsage.prompt, doneUsage.completion)
  const measuredRows = [...progress.values()].filter(
    (row) => (row.prompt_tokens ?? 0) > 0 || (row.completion_tokens ?? 0) > 0,
  ).length

  const gradeBefore = tally(targetRows.map((row) => gradeOf(row.metadata)))
  const promptBefore = tally(targetRows.map((row) => promptSourceOf(row.metadata)))
  const provenanceBefore = tally(
    targetRows.map((row) => aivSourceTextProvenance(row.metadata, row.original_text).status),
  )

  console.log(`targets: ${targetIds.length}`)
  console.log(`done:    ${done.length}`)
  console.log(`failed:  ${failed.length}`)
  console.log(`pending: ${pending.length}`)
  console.log('')
  console.log('grade before:', JSON.stringify(gradeBefore))
  console.log('promptVersion before:', JSON.stringify(promptBefore))
  console.log('source provenance before:', JSON.stringify(provenanceBefore))
  console.log(
    `measured spend so far: ${doneUsage.prompt} prompt + ${doneUsage.completion} completion tokens = $${spentMeasured.toFixed(4)} over ${measuredRows} rows`,
  )
  if (measuredRows > 0) {
    const perRow = spentMeasured / measuredRows
    console.log(`projection for ${pending.length} pending rows: $${(perRow * pending.length).toFixed(2)} (measured $${perRow.toFixed(5)}/row)`)
  } else {
    console.log('projection: unknown until the sample has run')
  }

  if (flag('plan') !== null) {
    const record = {
      planned_at: new Date().toISOString(),
      targets: targetIds.length,
      done: done.length,
      failed: failed.length,
      pending: pending.length,
      grade_before: gradeBefore,
      prompt_version_before: promptBefore,
      source_provenance_before: provenanceBefore,
      spend_so_far_usd: spentMeasured,
      measured_rows: measuredRows,
    }
    writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
    console.log(`plan record: ${RECORD_PATH}`)
    return
  }

  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')
  acquireRunLock()
  console.log(`run lock acquired (pid ${process.pid})`)

  const planned = (sample !== null && sample > 0 ? pending.slice(0, sample) : pending).slice(
    0,
    limit ?? Number.POSITIVE_INFINITY,
  )
  if (sample !== null && sample > 0) {
    console.log('')
    console.log(`sampling ${planned.length} rows to measure tokens (paid); the run stops after this sample`)
  }

  // Refuse before the first call of a full run when the projection is over cap.
  if (sample === null && measuredRows > 0) {
    const perRow = spentMeasured / measuredRows
    const projected = spentMeasured + perRow * planned.length
    console.log(`projected total: $${projected.toFixed(2)} for ${planned.length} rows (cap $${maxUsd})`)
    if (projected > maxUsd) {
      console.log('projection exceeds the cap; stopping before spending')
      process.exitCode = 1
      return
    }
  }

  const rowById = new Map(targetRows.map((row) => [row.id, row]))
  let spend = spentMeasured
  let completedThisRun = 0
  let failedThisRun = 0
  const failures: Array<{ id: string; reference: string; error: string }> = []
  const startedAt = Date.now()

  const totalBatches = Math.ceil(planned.length / batchSize)
  for (let batchIndex = 0; batchIndex < planned.length; batchIndex += batchSize) {
    if (budgetSeconds !== null && Date.now() - startedAt > budgetSeconds * 1000) {
      console.log(`time budget of ${budgetSeconds}s reached; stopping cleanly with ${pending.length - completedThisRun} rows still pending`)
      break
    }
    const batch = planned.slice(batchIndex, batchIndex + batchSize)
    const batchNumber = Math.floor(batchIndex / batchSize) + 1
    const beforeSpend = spend
    let cursor = 0
    let batchFailed = 0

    const worker = async (): Promise<void> => {
      for (;;) {
        const index = cursor
        cursor += 1
        if (index >= batch.length) return
        const id = batch[index]
        const row = rowById.get(id)
        if (!row) continue
        const entry = progress.get(id)
        const attempts = (entry?.attempts ?? 0) + 1
        let outcome: Outcome
        try {
          const work = regenerateRow(client, POST, secret, row)
          // A row that loses the timeout race may still reject later; an
          // unhandled rejection would take the whole batch down.
          work.catch(() => {})
          outcome = await withTimeout(
            work,
            ROW_TIMEOUT_MS,
            (): Outcome => ({
              ok: false,
              error: `timed out after ${ROW_TIMEOUT_MS}ms`,
              promptTokens: 0,
              completionTokens: 0,
            }),
          )
        } catch (error) {
          outcome = {
            ok: false,
            error: error instanceof Error ? error.message : String(error),
            promptTokens: 0,
            completionTokens: 0,
          }
        }
        spend += costOf(outcome.promptTokens, outcome.completionTokens)
        const next: ProgressRow = {
          id,
          status: outcome.ok ? 'done' : 'failed',
          attempts,
          grade_before: gradeOf(row.metadata),
          grade_after: outcome.gradeAfter ?? null,
          prompt_tokens: outcome.promptTokens,
          completion_tokens: outcome.completionTokens,
          source_text_hash: outcome.ok ? sourceTextHash(row.original_text ?? '') : null,
          error: outcome.ok ? null : outcome.error ?? 'unknown failure',
        }
        await writeProgress(client, next)
        progress.set(id, next)
        if (outcome.ok) {
          completedThisRun += 1
        } else {
          batchFailed += 1
          failedThisRun += 1
          failures.push({ id, reference: row.reference, error: next.error ?? '' })
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, batch.length) }, () => worker()))

    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(0)
    console.log(
      `batch ${batchNumber}/${totalBatches}: done ${batch.length - batchFailed}/${batch.length}, ` +
        `failed ${batchFailed}, cumulative done ${completedThisRun}, ` +
        `batch spend $${(spend - beforeSpend).toFixed(4)}, total $${spend.toFixed(4)}, ${elapsed}s`,
    )

    if (spend > maxUsd) {
      console.log(`spend $${spend.toFixed(2)} crossed the $${maxUsd} cap; stopping`)
      break
    }
    // Provider pressure shows up as a pile of failures; cool down instead of
    // hammering, and leave the rows un-regenerated for a later run.
    if (batchFailed > batch.length / 2) {
      console.log('more than half the batch failed; backing off 60s')
      await sleep(60_000)
    }
  }

  const finalProgress = await readProgress(client)
  const finalRows = await fetchRowsByIds(client, targetIds)
  const finalDone = finalRows.filter((row) => finalProgress.get(row.id)?.status === 'done')
  const finalFailed = finalRows.filter((row) => finalProgress.get(row.id)?.status === 'failed')
  const gradeAfter = tally(finalDone.map((row) => gradeOf(row.metadata)))
  const gradeAfterAll = tally(finalRows.map((row) => gradeOf(row.metadata)))
  const provenCurrent = finalDone.filter(
    (row) => aivSourceTextProvenance(row.metadata, row.original_text).status === 'current',
  ).length
  const totalUsage = [...finalProgress.values()].reduce(
    (total, row) => ({
      prompt: total.prompt + (row.prompt_tokens ?? 0),
      completion: total.completion + (row.completion_tokens ?? 0),
    }),
    { prompt: 0, completion: 0 },
  )

  console.log('')
  console.log(`regenerated this run: ${completedThisRun}, failed this run: ${failedThisRun}`)
  console.log(`targets done: ${finalDone.length}/${targetIds.length}, failed: ${finalFailed.length}`)
  console.log(`done rows whose sourceTextHash is current: ${provenCurrent}/${finalDone.length}`)
  console.log('grade after (done rows):', JSON.stringify(gradeAfter))
  console.log('grade after (all target rows):', JSON.stringify(gradeAfterAll))
  console.log(
    `spend: ${totalUsage.prompt} prompt + ${totalUsage.completion} completion tokens = $${costOf(totalUsage.prompt, totalUsage.completion).toFixed(4)}`,
  )
  const measured = [...finalProgress.values()].filter(
    (row) => (row.prompt_tokens ?? 0) > 0 || (row.completion_tokens ?? 0) > 0,
  )
  if (measured.length > 0) {
    const perRow = costOf(totalUsage.prompt, totalUsage.completion) / measured.length
    const remaining = targetIds.length - finalDone.length
    console.log(
      `projection from ${measured.length} measured rows: $${perRow.toFixed(5)}/row, ` +
        `$${(perRow * remaining).toFixed(2)} for the ${remaining} still pending, ` +
        `$${(costOf(totalUsage.prompt, totalUsage.completion) + perRow * remaining).toFixed(2)} total`,
    )
  }
  for (const failure of failures.slice(0, 20)) {
    console.log(`  FAILED ${failure.reference} (${failure.id}): ${failure.error}`)
  }
  if (failures.length > 20) console.log(`  ... ${failures.length - 20} more failures`)

  const record = {
    generated_at: new Date().toISOString(),
    targets: targetIds.length,
    done: finalDone.length,
    failed: finalFailed.length,
    regenerated_this_run: completedThisRun,
    grade_before: gradeBefore,
    grade_after: gradeAfterAll,
    source_provenance_before: provenanceBefore,
    source_provenance_after: tally(
      finalRows.map((row) => aivSourceTextProvenance(row.metadata, row.original_text).status),
    ),
    prompt_version_before: promptBefore,
    prompt_version_after: tally(finalRows.map((row) => promptSourceOf(row.metadata))),
    usage: totalUsage,
    cost_usd: costOf(totalUsage.prompt, totalUsage.completion),
    failures,
  }
  writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
  console.log(`record: ${RECORD_PATH}`)
}

/**
 * The Supabase client's keep-alive sockets outlive the work, so a plain
 * `main()` that returns leaves the process alive forever after it is done. Exit
 * explicitly so a finished run is visibly finished.
 */
main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
