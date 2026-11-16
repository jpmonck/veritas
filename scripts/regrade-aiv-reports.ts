/**
 * Re-grade the stored AIV reports under the current verifier, through the
 * reader's own cache path.
 *
 * Why this exists
 * ---------------
 * A verifier fix bumps `VERIFIER_VERSION`, and every stored report becomes
 * stale. The reader resolves that with a `cache-recheck`: the stored payload is
 * verified against stored oracle data and the fresh report is written back —
 * zero provider calls, and no prose is touched. Walking 1,184 rows through that
 * path is exactly what a first reader of each row would do; this script just
 * does it in one pass so the repair's audit can report one distribution.
 *
 * `aiv-7` is the fix that needs it: the repair regenerated prose under `aiv-6`,
 * and the class audit found a word-formation frame read as a presence claim.
 * Re-verifying is free; regenerating would cost ~$1.37, so the two must not be
 * confused. This script therefore proves its own zero-spend claim: every
 * `fetch` is inspected, and any request to a model host fails the run.
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regrade-aiv-reports.ts [--batch=50] [--concurrency=4]
 *   ... --only-contradicted   # skip rows already verified/partial
 */
import { closeSync, openSync, readFileSync, unlinkSync, writeFileSync, writeSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { VERIFIER_VERSION, reportIsCurrent } from '../lib/verification'
import { sourceTextHash } from '../lib/aiv/source-text'
process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGET_TABLE = '_aiv_damaged_regen_target'
const RECORD_PATH = 'docs/audits/2026-11-16-aiv-regrade.json'
const LOCK_PATH = '/tmp/aiv-regrade.lock'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 120_000

interface Row {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  metadata: Record<string, unknown> | null
}

const ROW_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,metadata'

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

/** Zero-spend rail: a model request fails the run instead of billing it. */
function forbidModelCalls(): { calls: () => number } {
  const realFetch = globalThis.fetch
  let modelCalls = 0
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url
    if (/api\.deepseek\.com|api\.openai\.com|anthropic\.com/.test(url)) {
      modelCalls += 1
      throw new Error(`refusing a model request to ${url}; re-grading may not generate`)
    }
    return realFetch(input, init)
  }
  return { calls: () => modelCalls }
}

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
        if (alive) throw new Error(`${LOCK_PATH} is held by running pid ${holder}; refusing a second writer`)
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

function reportOf(metadata: unknown): { version?: string; status?: string; grade?: string } {
  if (!metadata || typeof metadata !== 'object') return {}
  const verification = (metadata as { verification?: Record<string, unknown> }).verification
  if (!verification || typeof verification !== 'object') return {}
  const ledger = verification.ledger as { grade?: unknown } | undefined
  return {
    ...(typeof verification.verifierVersion === 'string' ? { version: verification.verifierVersion } : {}),
    ...(typeof verification.status === 'string' ? { status: verification.status } : {}),
    ...(typeof ledger?.grade === 'string' ? { grade: ledger.grade } : {}),
  }
}

function tally(items: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((left, right) => right[1] - left[1]))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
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

async function fetchRows(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<Row[]> {
  const rows: Row[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client.from('cached_translations').select(ROW_COLUMNS).in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as Row[]))
  }
  return rows
}

async function readTargetIds(client: SupabaseClient): Promise<string[]> {
  const ids: string[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client.from(TARGET_TABLE).select('id').order('id').range(from, from + PAGE - 1)
    if (error) throw new Error(`${TARGET_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as Array<{ id: string }>
    ids.push(...batch.map((row) => row.id))
    if (batch.length < PAGE) break
  }
  return ids
}

/** One request object, shaped exactly like the reader's `NextRequest` use. */
function request(body: Record<string, unknown>) {
  return {
    json: async () => body,
    nextUrl: { origin: 'http://localhost' },
    headers: new Headers({
      'content-type': 'application/json',
      'x-hot-passage-warm': '1',
    }),
  }
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const batchSize = Math.max(1, Number(flag('batch') || 50))
  const concurrency = Math.max(1, Number(flag('concurrency') || 4))
  const onlyContradicted = flag('only-contradicted') !== null

  const { url, key } = credentials()
  const client = boundedClient(url, key)

  const meter = forbidModelCalls()
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as {
    POST: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>
  }

  const targetIds = await readTargetIds(client)
  if (targetIds.length === 0) throw new Error(`public.${TARGET_TABLE} is empty`)

  const beforeRows = await fetchRows(client, targetIds)
  const beforeById = new Map(beforeRows.map((row) => [row.id, row]))
  const beforeStatus = tally(beforeRows.map((row) => reportOf(row.metadata).status ?? 'none'))
  const beforeGrade = tally(beforeRows.map((row) => reportOf(row.metadata).grade ?? 'none'))
  const beforeVersion = tally(beforeRows.map((row) => reportOf(row.metadata).version ?? 'none'))

  const stale = beforeRows.filter((row) => {
    const report = reportOf(row.metadata)
    if (report.version === VERIFIER_VERSION) return false
    if (!onlyContradicted) return true
    return report.status === 'contradicted' || report.status === 'partial'
  })

  console.log(`verifier: ${VERIFIER_VERSION}`)
  console.log(`targets:  ${targetIds.length}, stale reports to re-grade: ${stale.length}`)
  console.log('before status:', JSON.stringify(beforeStatus))
  console.log('before grade: ', JSON.stringify(beforeGrade))
  console.log('before version:', JSON.stringify(beforeVersion))
  if (stale.length === 0) {
    console.log('nothing to re-grade')
    return
  }

  acquireRunLock()
  console.log(`run lock acquired (pid ${process.pid})`)

  const startedAt = Date.now()
  let graded = 0
  let unchanged = 0
  const failures: Array<{ id: string; reference: string; error: string }> = []
  const textMoved: Array<{ id: string; reference: string; field: string }> = []

  /** The batch in flight. Workers share one cursor, bounded by the batch. */
  let current: Row[] = []
  let cursor = 0
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= current.length) return
      const row = current[index]
      const work = (async () => {
        const response = await POST(
          request({
            passage: row.reference,
            sourceLanguage: 'greek',
            translationStyle: row.translation_style,
            mode: row.generation_mode,
            context: { uiLanguage: row.ui_language },
          }),
        )
        const payload = (await response.json().catch(() => ({}))) as {
          success?: boolean
          cached?: boolean
          error?: string
          message?: string
        }
        if (response.status !== 200 || payload.success !== true) {
          throw new Error(`${response.status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim())
        }
        if (!payload.cached) {
          throw new Error('route served a generation, not the cached row; refusing to spend')
        }
      })()
      work.catch(() => {})
      try {
        await withTimeout(work, ROW_TIMEOUT_MS, () => {
          throw new Error(`timed out after ${ROW_TIMEOUT_MS}ms`)
        })
      } catch (error) {
        failures.push({
          id: row.id,
          reference: row.reference,
          error: error instanceof Error ? error.message : String(error),
        })
        continue
      }

      const [after] = await fetchRows(client, [row.id])
      if (!after) {
        failures.push({ id: row.id, reference: row.reference, error: 'row disappeared' })
        continue
      }
      if ((after.original_text ?? '') !== (row.original_text ?? '')) {
        textMoved.push({ id: row.id, reference: row.reference, field: 'original_text' })
      }
      if ((after.transliteration ?? '') !== (row.transliteration ?? '')) {
        textMoved.push({ id: row.id, reference: row.reference, field: 'transliteration' })
      }
      const report = reportOf(after.metadata)
      if (reportIsCurrent(after.metadata?.verification)) graded += 1
      else if (report.version === VERIFIER_VERSION) graded += 1
      else unchanged += 1

      if (textMoved.length > 0 && textMoved.length <= 3) {
        console.log(`  TEXT MOVED ${row.reference}: ${textMoved[textMoved.length - 1].field}`)
      }
    }
  }

  for (let index = 0; index < stale.length; index += batchSize) {
    if (meter.calls() > 0) throw new Error(`${meter.calls()} model request(s) attempted; aborting`)
    const batch = stale.slice(index, index + batchSize)
    current = batch
    cursor = 0
    const before = graded
    await Promise.all(Array.from({ length: Math.min(concurrency, batch.length) }, () => worker()))
    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(0)
    console.log(
      `batch ${Math.floor(index / batchSize) + 1}/${Math.ceil(stale.length / batchSize)}: ` +
        `re-graded ${graded - before}/${batch.length}, cumulative ${graded}, ` +
        `failures ${failures.length}, ${elapsed}s`,
    )
    if (failures.length > batch.length) {
      console.log('more than half the batch failed; backing off 30s')
      await sleep(30_000)
    }
  }

  const afterRows = await fetchRows(client, targetIds)
  const afterStatus = tally(afterRows.map((row) => reportOf(row.metadata).status ?? 'none'))
  const afterGrade = tally(afterRows.map((row) => reportOf(row.metadata).grade ?? 'none'))
  const afterVersion = tally(afterRows.map((row) => reportOf(row.metadata).version ?? 'none'))
  const textSig = (rows: Row[]) =>
    rows
      .slice()
      .sort((left, right) => (left.id < right.id ? -1 : 1))
      .map((row) => `${row.id}:${sourceTextHash(row.original_text ?? '')}:${(row.transliteration ?? '').length}`)
      .join(',')

  console.log('')
  console.log(`re-graded: ${graded}, failed: ${failures.length}`)
  console.log('after status:', JSON.stringify(afterStatus))
  console.log('after grade: ', JSON.stringify(afterGrade))
  console.log('after version:', JSON.stringify(afterVersion))
  console.log(`model requests attempted: ${meter.calls()}`)
  console.log(`rows whose original_text/transliteration moved: ${textMoved.length}`)
  console.log(`text signature stable: ${textSig(beforeRows) === textSig(afterRows)}`)

  const record = {
    generated_at: new Date().toISOString(),
    verifier: VERIFIER_VERSION,
    targets: targetIds.length,
    stale_regraded: graded,
    failures,
    before: { status: beforeStatus, grade: beforeGrade, version: beforeVersion },
    after: { status: afterStatus, grade: afterGrade, version: afterVersion },
    model_requests_attempted: meter.calls(),
    text_moved: textMoved,
    text_signature_stable: textSig(beforeRows) === textSig(afterRows),
  }
  writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)
  console.log(`record: ${RECORD_PATH}`)
  if (textMoved.length > 0) process.exitCode = 1
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
