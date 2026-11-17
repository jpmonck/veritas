/**
 * Close two provenance gaps left by the 2026-11-16 repair batches.
 *
 * `--song` — five real Song of Songs verses have no cache row at all:
 * `2:17`, `5:14`, `5:15`, `5:16`, `8:14`. English Song of Songs has 117 verses
 * and the cache carries 112; the five are missing because the contaminated
 * 1 Corinthians text they were built from had shorter chapters at those
 * points. They are genuine verses, `hebrew_occurrences` carries complete
 * positional rows for each, and the reader currently hits a hole. This mode
 * generates them through the ordinary AIV route (the same in-process POST with
 * `x-aiv-regenerate` the Song repair used), so `original_text`,
 * transliteration, English, insights, word studies, promptVersion,
 * `sourceTextHash` and a fresh `generated` verification report are all written
 * by the one write path. It is **INSERT-only**: a target that already has a row
 * aborts the run rather than overwriting it.
 *
 * `--luke` — six Luke rows (`8:14`–`8:19`, written 2026-11-16T06:44) carry a
 * `generated` derivation marker and `promptVersion`, but no `sourceTextHash`,
 * so `aivSourceTextProvenance` reads them as `legacy`. A hash cannot be
 * backfilled honestly: it would claim which text the model saw without
 * knowing. This mode regenerates them through the same route, so the stamp is
 * genuine. The old English is recorded first so a meaning change is visible.
 *
 * Both modes are paid and capped; `--verify` is read-only.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/fill-aiv-provenance-gaps.ts --song [--dry] [--max-usd=1]
 *   ... --luke [--dry] [--max-usd=1]
 *   ... --verify
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { englishToHebrewVerse } from '../lib/bible/hebrew-versification'
import { englishVerseRangeViolation } from '../lib/bible/occurrence-coordinates'
import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance } from '../lib/aiv/source-text'
import { reportIsCurrent } from '../lib/verification'
import { accumulateUsage, costOf, UsageLedger, type Usage } from './lib/aiv-usage'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const SONG_REFS = ['Song Of Songs 2:17', 'Song Of Songs 5:14', 'Song Of Songs 5:15', 'Song Of Songs 5:16', 'Song Of Songs 8:14'] as const
const LUKE_REFS = ['Luke 8:14', 'Luke 8:15', 'Luke 8:16', 'Luke 8:17', 'Luke 8:18', 'Luke 8:19'] as const

const RECORD_PATH_SONG = 'docs/audits/2026-11-17-aiv-provenance-gaps-song.json'
const RECORD_PATH_LUKE = 'docs/audits/2026-11-17-aiv-provenance-gaps-luke.json'
const recordPath = (mode: 'song' | 'luke') => (mode === 'song' ? RECORD_PATH_SONG : RECORD_PATH_LUKE)
const LOCK_PATH = '/tmp/aiv-provenance-gaps.lock'
const JOURNAL_PATH = '/tmp/aiv-provenance-gaps-journal.jsonl'
const USAGE_PATH = '/tmp/aiv-provenance-gaps-usage.jsonl'
const ROW_TIMEOUT_MS = 180_000
const MAX_ATTEMPTS = 3
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }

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
}

const ROW_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at'

function arg(name: string): string | null {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`))
  if (hit) return hit.slice(name.length + 3)
  return process.argv.includes(`--${name}`) ? '' : null
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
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

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

function request(body: Record<string, unknown>, secret: string | null) {
  const headers = new Headers({
    'content-type': 'application/json',
    'x-hot-passage-warm': '1',
  })
  if (secret) headers.set('x-aiv-regenerate', secret)
  return { json: async () => body, nextUrl: { origin: 'http://localhost' }, headers }
}

async function fetchRows(supabase: SupabaseClient, refs: readonly string[]): Promise<CachedRow[]> {
  const { data, error } = await supabase.from('cached_translations').select(ROW_COLUMNS).in('reference', refs)
  if (error) throw new Error(`cached_translations: ${error.message}`)
  return (data ?? []) as unknown as CachedRow[]
}

async function countRows(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase.from('cached_translations').select('*', { count: 'exact', head: true })
  if (error) throw new Error(`count: ${error.message}`)
  return count ?? -1
}

interface Outcome {
  ok: boolean
  error?: string
  promptTokens: number
  completionTokens: number
  payload?: { translation?: string; originalText?: string; cached?: boolean; verification?: unknown }
}

interface Target {
  reference: string
  chapter: number
  verse: number
  sourceLanguage: 'hebrew' | 'greek'
  style: 'theological'
  mode: 'auto'
}

function target(reference: string, sourceLanguage: 'hebrew' | 'greek'): Target {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) throw new Error(`bad reference ${reference}`)
  return {
    reference,
    chapter: Number(match[2]),
    verse: Number(match[3]),
    sourceLanguage,
    style: 'theological',
    mode: 'auto',
  }
}

/** The oracle must exist before a byte is spent: no oracle, no generation. */
async function assertOracle(supabase: SupabaseClient, item: Target): Promise<{ chapter: number; verse: number; tokens: number }> {
  if (item.sourceLanguage === 'hebrew') {
    const violation = englishVerseRangeViolation('Song Of Songs', item.chapter, item.verse)
    if (violation) throw new Error(`${item.reference}: out of range (chapter ends at ${violation.maxVerse})`)
    const stored = englishToHebrewVerse('Song of Solomon', item.chapter, item.verse)
    if (stored.unresolved) throw new Error(`${item.reference}: no stored Hebrew verse`)
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select('word_index')
      .eq('book', 'Song of Songs')
      .eq('chapter', stored.chapter)
      .eq('verse', stored.verse)
      .not('word_index', 'is', null)
      .order('word_index', { ascending: true })
    if (error) throw new Error(`${item.reference}: ${error.message}`)
    const positions = (data ?? []).map((row: { word_index: number }) => row.word_index)
    if (positions.length === 0) throw new Error(`${item.reference}: no Hebrew oracle rows at ${stored.chapter}:${stored.verse}`)
    const contiguous = positions.every((value, index) => value === index + 1)
    if (!contiguous) throw new Error(`${item.reference}: oracle positions are not contiguous (${positions.slice(0, 8).join(',')}…)`)
    return { chapter: stored.chapter, verse: stored.verse, tokens: positions.length }
  }
  const { data, error } = await supabase
    .from('greek_occurrences')
    .select('position')
    .eq('book', 'Luke')
    .eq('chapter', item.chapter)
    .eq('verse', item.verse)
    .eq('text_base', 'na')
    .not('position', 'is', null)
    .order('position', { ascending: true })
  if (error) throw new Error(`${item.reference}: ${error.message}`)
  const positions = (data ?? []).map((row: { position: number }) => row.position)
  if (positions.length === 0) throw new Error(`${item.reference}: no Greek oracle rows`)
  const contiguous = positions.every((value, index) => value === index + 1)
  if (!contiguous) throw new Error(`${item.reference}: oracle positions are not contiguous`)
  return { chapter: item.chapter, verse: item.verse, tokens: positions.length }
}

async function generateRow(
  supabase: SupabaseClient,
  post: Post,
  secret: string,
  item: Target,
  previous: CachedRow | null,
): Promise<Outcome> {
  const usage: Usage = { prompt: 0, completion: 0 }
  return usageStore.run(usage, async (): Promise<Outcome> => {
    const response = await post(
      request(
        {
          passage: item.reference,
          sourceLanguage: item.sourceLanguage,
          translationStyle: item.style,
          mode: item.mode,
          context: { uiLanguage: 'en' },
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
      verification?: unknown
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

    // Liveness is the row, not the response: the cache write logs a failure and
    // still answers 200, so read the stored values back.
    const rows = await fetchRows(supabase, [item.reference])
    const after = rows[0]
    if (!after) {
      return { ok: false, error: 'row did not appear after generation', promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    if (item.sourceLanguage === 'hebrew') {
      if (!/[\u0590-\u05ff]/.test(after.original_text ?? '')) {
        return { ok: false, error: 'stored source text is not Hebrew', promptTokens: usage.prompt, completionTokens: usage.completion }
      }
      if (/[\u0370-\u03ff\u1f00-\u1fff]/.test(after.original_text ?? '')) {
        return { ok: false, error: 'stored source text contains Greek', promptTokens: usage.prompt, completionTokens: usage.completion }
      }
    } else if (!/[\u0370-\u03ff\u1f00-\u1fff]/.test(after.original_text ?? '')) {
      return { ok: false, error: 'stored source text is not Greek', promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    const provenance = aivSourceTextProvenance(after.metadata, after.original_text)
    if (provenance.status !== 'current') {
      return { ok: false, error: `sourceTextHash reads ${provenance.status}, not current`, promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    const record = (after.metadata ?? {}) as Record<string, unknown>
    if (record.promptVersion !== AIV_PROMPT_VERSION) {
      return { ok: false, error: `promptVersion ${String(record.promptVersion)} != ${AIV_PROMPT_VERSION}`, promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    const report = record.verification
    if (!reportIsCurrent(report) || (report as { origin?: string }).origin !== 'generated') {
      return { ok: false, error: 'stored verification report is not a fresh generated report', promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    if (!after.translation || after.translation.trim().length === 0) {
      return { ok: false, error: 'stored English is empty', promptTokens: usage.prompt, completionTokens: usage.completion }
    }
    if (previous && (after.original_text ?? '') !== (previous.original_text ?? '')) {
      return {
        ok: false,
        error: `source text moved for a regeneration: ${(previous.original_text ?? '').slice(0, 60)} -> ${(after.original_text ?? '').slice(0, 60)}`,
        promptTokens: usage.prompt,
        completionTokens: usage.completion,
      }
    }
    return {
      ok: true,
      promptTokens: usage.prompt,
      completionTokens: usage.completion,
      payload: {
        translation: after.translation,
        originalText: after.original_text ?? '',
        cached: payload.cached,
        verification: payload.verification,
      },
    }
  })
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

interface RunRecord {
  mode: 'song' | 'luke'
  started_at: string
  finished_at?: string
  count_before: number
  count_after?: number
  spend_usd: number
  targets: Array<{
    reference: string
    id?: string
    created_at?: string
    old_translation?: string | null
    new_translation?: string
    old_source_text?: string | null
    new_source_text?: string
    source_text_hash?: string
    prompt_version?: string
    grade?: string
    verification_status?: string
    inserted?: boolean
    ok: boolean
    error?: string
  }>
}

async function run(mode: 'song' | 'luke', supabase: SupabaseClient): Promise<void> {
  const refs = mode === 'song' ? SONG_REFS : LUKE_REFS
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')
  const maxUsd = Number(arg('max-usd') ?? 1)

  const targets = refs.map((reference) => target(reference, mode === 'song' ? 'hebrew' : 'greek'))
  const existing = await fetchRows(supabase, refs)
  const byReference = new Map(existing.map((row) => [row.reference, row]))
  if (mode === 'song') {
    const present = refs.filter((reference) => byReference.has(reference))
    if (present.length > 0) {
      throw new Error(`refusing: ${present.join(', ')} already have rows; this mode is INSERT-only`)
    }
  } else {
    const missing = refs.filter((reference) => !byReference.has(reference))
    if (missing.length > 0) throw new Error(`refusing: ${missing.join(', ')} have no row to regenerate`)
  }

  for (const item of targets) {
    const oracle = await assertOracle(supabase, item)
    console.log(`oracle ${item.reference}: ${oracle.tokens} tokens at stored ${oracle.chapter}:${oracle.verse}`)
  }

  const countBefore = await countRows(supabase)
  if (mode === 'song' && countBefore !== 29_393) {
    throw new Error(`refusing: expected 29,393 rows before the INSERT-only run, found ${countBefore}`)
  }
  console.log(`mode ${mode}; rows before ${countBefore}; cap $${maxUsd}`)

  const record: RunRecord = { mode, started_at: new Date().toISOString(), count_before: countBefore, spend_usd: 0, targets: [] }

  if (arg('dry') !== null) {
    for (const item of targets) record.targets.push({ reference: item.reference, ok: true })
    writeFileSync(recordPath(mode), `${JSON.stringify(record, null, 2)}\n`)
    return
  }

  const lock = acquireLock({ path: LOCK_PATH })
  console.log(`run lock acquired (${LOCK_PATH}, pid ${lock.record.pid})`)

  instrumentDeepSeekUsage()
  usageLedger = new UsageLedger({ path: USAGE_PATH, runId: `${process.pid}-${new Date().toISOString()}` })
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  const progress = readJournal()
  let spend = 0
  let completed = 0
  let failed = 0

  try {
    for (const item of targets) {
      const previous = byReference.get(item.reference) ?? null
      const key = previous?.id ?? item.reference
      const entry = progress.get(key)
      const attempts = (entry?.attempts ?? 0) + 1
      let outcome: Outcome
      try {
        const work = callContext.run({ id: key, attempt: attempts }, () =>
          generateRow(supabase, POST, secret, item, previous),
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
        id: key,
        status: outcome.ok ? 'done' : 'failed',
        attempts,
        prompt: accumulated.prompt,
        completion: accumulated.completion,
        error: outcome.ok ? null : outcome.error ?? 'unknown failure',
      }
      appendJournal(next)
      progress.set(next.id, next)

      const rows = await fetchRows(supabase, [item.reference])
      const after = rows[0]
      const metadata = (after?.metadata ?? {}) as Record<string, unknown>
      const report = metadata.verification as { ledger?: { grade?: string }; status?: string } | undefined
      record.targets.push({
        reference: item.reference,
        ...(after ? { id: after.id, created_at: after.created_at } : {}),
        ...(previous ? { old_translation: previous.translation, old_source_text: previous.original_text } : {}),
        ...(after
          ? {
              new_translation: after.translation,
              new_source_text: after.original_text ?? '',
              source_text_hash: typeof metadata.sourceTextHash === 'string' ? metadata.sourceTextHash : '',
              prompt_version: typeof metadata.promptVersion === 'string' ? metadata.promptVersion : '',
              grade: report?.ledger?.grade,
              verification_status: report?.status,
            }
          : {}),
        ...(previous ? {} : { inserted: !!after && !byReference.has(item.reference) }),
        ok: outcome.ok,
        ...(outcome.ok ? {} : { error: outcome.error }),
      })

      if (outcome.ok) {
        completed += 1
        console.log(`OK ${item.reference} spend $${spend.toFixed(4)}`)
      } else {
        failed += 1
        console.log(`FAILED ${item.reference}: ${outcome.error}`)
      }
      if (spend > maxUsd) {
        console.log(`spend $${spend.toFixed(2)} crossed the $${maxUsd} cap; stopping`)
        break
      }
    }
  } finally {
    record.finished_at = new Date().toISOString()
    record.spend_usd = Number(spend.toFixed(4))
    record.count_after = await countRows(supabase)
    writeFileSync(recordPath(mode), `${JSON.stringify(record, null, 2)}\n`)
    lock.release()
  }

  console.log(`done ${completed}, failed ${failed}, spend $${spend.toFixed(4)}`)
  console.log(`rows after ${record.count_after}; record ${recordPath(mode)}`)
  if (failed > 0) process.exitCode = 1
}

async function verify(supabase: SupabaseClient): Promise<void> {
  const mode = (arg('verify') || '') as 'song' | 'luke'
  if (mode !== 'song' && mode !== 'luke') throw new Error('--verify=song or --verify=luke is required')
  const record = JSON.parse(readFileSync(recordPath(mode), 'utf8')) as RunRecord
  const refs = record.mode === 'song' ? SONG_REFS : LUKE_REFS
  const rows = await fetchRows(supabase, refs)
  const byReference = new Map(rows.map((row) => [row.reference, row]))
  console.log(`mode ${record.mode}; recorded ${record.targets.length} targets; rows found ${rows.length}`)
  for (const reference of refs) {
    const row = byReference.get(reference)
    if (!row) {
      console.log(`MISSING ${reference}`)
      continue
    }
    const metadata = (row.metadata ?? {}) as Record<string, unknown>
    const provenance = aivSourceTextProvenance(metadata, row.original_text)
    const report = metadata.verification as
      | { ledger?: { grade?: string; checked?: number; matched?: number }; status?: string; origin?: string }
      | undefined
    const recorded = record.targets.find((item) => item.reference === reference)
    console.log(
      [
        reference,
        `id=${row.id}`,
        `provenance=${provenance.status}`,
        `hash=${provenance.status === 'current' ? provenance.hash : '-'}`,
        `prompt=${String(metadata.promptVersion)}`,
        `grade=${report?.ledger?.grade ?? '-'}`,
        `checked=${report?.ledger?.checked ?? '-'}/${report?.ledger?.matched ?? '-'}`,
        `origin=${report?.origin ?? '-'}`,
        `derivation=${metadata.originalTextDerivation ? JSON.stringify(metadata.originalTextDerivation) : '-'}`,
        `englishChanged=${
          recorded && recorded.old_translation != null
            ? String(recorded.old_translation !== row.translation)
            : 'n/a (insert)'
        }`,
      ].join(' '),
    )
    console.log(`  source: ${row.original_text}`)
    console.log(`  english: ${row.translation}`)
  }
  console.log(`rows counted ${await countRows(supabase)}; recorded spend $${record.spend_usd}`)
}

async function main(): Promise<void> {
  const supabase = client()
  if (arg('song') !== null) return run('song', supabase)
  if (arg('luke') !== null) return run('luke', supabase)
  if (arg('verify') !== null) return verify(supabase)
  throw new Error('one of --song, --luke or --verify is required')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
