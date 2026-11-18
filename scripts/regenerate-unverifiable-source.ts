/**
 * Regenerate the cached AIV rows whose stored source text is provably wrong and
 * whose English was written from that wrong source.
 *
 * Why this exists
 * ---------------
 * `metadata.originalTextDerivation.verdict = 'unverifiable'` was a terminal
 * state: the read path logged "could not decide" and left the row serving. On
 * 2026-11-18 a census of `cached_translations` found five such rows. Three had
 * since been repaired and only carried a stale marker (their stored text now
 * matches the oracle byte-for-byte, accents aside). Two are genuinely wrong:
 *
 *   Genesis 1:1       stored 9 tokens, oracle 7 — `אֱלֹהִים אֱלֹהִים` appended,
 *                     transliteration naming YHWH, and English ending
 *                     "—the LORD God", which is Genesis 2:4, not 1:1.
 *   Deuteronomy 6:4   stored 6 tokens, oracle 6 — `שְׁמַ֖` and `אֶחָֽ` lost their
 *                     final letters. The English ("Hear, O Israel: The LORD our
 *                     God, the LORD is one") is right; the source beside it is
 *                     damaged.
 *
 * Repairing `original_text` alone would leave Genesis 1:1's English asserting
 * content the verse does not have, so both rows are rebuilt from the source.
 *
 * Path
 * ----
 * The route handler (`app/api/translation/ai`) invoked in-process, exactly as a
 * reader invokes it: same occurrence read, same prompt, same verifier, same
 * cache writer. The only difference is the `x-aiv-regenerate` header, honoured
 * only with `AIV_REGENERATE_SECRET`. There is no second generation path. The
 * route stamps a genuine `sourceTextHash`, the live `promptVersion` and a fresh
 * verification report, and clears `needsRegeneration`.
 *
 * Guards
 * ------
 * - Pre-state: a target must still be an unrepaired legacy row — no
 *   `sourceTextHash`, no `needsRegeneration`, and a derivation marker whose
 *   verdict is `unverifiable`. A row someone else already fixed is skipped.
 * - Read-back: success is the row, not the response — `saveCachedTranslation`
 *   logs a write failure and still answers 200.
 * - Write: source provenance `current`, prompt version live, report current and
 *   `origin: 'generated'`, `needsRegeneration` cleared, and every metadata key
 *   present before the call still present after it.
 * - Spend: `--max-usd` (default 0.10) is checked before each call and the run
 *   stops when measured spend reaches it.
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regenerate-unverifiable-source.ts --plan
 *   ... --run [--max-usd=0.10]
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance } from '../lib/aiv/source-text'
import { reportIsCurrent, VERIFIER_VERSION } from '../lib/verification'
import { diffSnapshots, snapshotRows, type DigestRow } from './lib/cached-prose-digest'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TARGETS: ReadonlyArray<{ reference: string; sourceLanguage: string }> = [
  { reference: 'Genesis 1:1', sourceLanguage: 'hebrew' },
  { reference: 'Deuteronomy 6:4', sourceLanguage: 'hebrew' },
]
const CALL_JOURNAL = '/tmp/aiv-unverifiable-calls.jsonl'
const RECORD_PATH = 'docs/audits/2026-11-18-unverifiable-source-regeneration.json'
const LOCK_PATH = '/tmp/aiv-unverifiable.lock'
const ROW_TIMEOUT_MS = 180_000
/** 2025 `deepseek-chat` list prices, as recorded in docs/runtime-ai-verification.md. */
const PRICE_INPUT_PER_M = 0.27
const PRICE_OUTPUT_PER_M = 1.1

const COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,usage_count,updated_at'

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string | null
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

function costOf(usage: Usage): number {
  return (usage.prompt / 1_000_000) * PRICE_INPUT_PER_M + (usage.completion / 1_000_000) * PRICE_OUTPUT_PER_M
}

function tokensOf(text: string | null): string[] {
  const trimmed = (text ?? '').trim()
  return trimmed.length === 0 ? [] : trimmed.split(/\s+/).filter(Boolean)
}

function gradeOf(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object') return 'none'
  const verification = (metadata as { verification?: unknown }).verification
  if (!verification || typeof verification !== 'object') return 'none'
  const ledger = (verification as { ledger?: { grade?: unknown } }).ledger
  return typeof ledger?.grade === 'string' ? ledger.grade : 'none'
}

function journal(record: Record<string, unknown>): void {
  try {
    appendFileSync(CALL_JOURNAL, `${JSON.stringify(record)}\n`, 'utf8')
  } catch {
    // The cache read-back is still the source of truth.
  }
}

function credentialClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
}

/** Capture the provider's `usage` without touching the route. */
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

async function allRows(client: SupabaseClient): Promise<DigestRow[]> {
  const rows: DigestRow[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await client
      .from('cached_translations')
      .select(COLUMNS)
      .order('id', { ascending: true })
      .range(from, from + 999)
    if (error) throw new Error(`cached_translations ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as DigestRow[]
    rows.push(...batch)
    if (batch.length < 1000) break
  }
  return rows
}

async function fetchRow(client: SupabaseClient, reference: string, sourceLanguage: string): Promise<CachedRow> {
  const { data, error } = await client
    .from('cached_translations')
    .select(COLUMNS)
    .eq('reference', reference)
    .eq('source_language', sourceLanguage)
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
    .limit(5)
  if (error) throw new Error(`cached_translations read for ${reference}: ${error.message}`)
  const rows = (data ?? []) as unknown as CachedRow[]
  if (rows.length !== 1) {
    throw new Error(
      `${reference} (${sourceLanguage}): expected exactly one en/theological/auto row, found ${rows.length}`,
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

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

interface CallOutcome {
  ok: boolean
  retryable: boolean
  error?: string
  usage: Usage
}

/** One provider attempt. The route owns the only write path. */
async function callRoute(post: Post, secret: string, row: CachedRow): Promise<CallOutcome> {
  const sink: UsageSink = { id: row.id, attempt: 1, prompt: 0, completion: 0 }
  const outcome = await callStore.run(sink, async (): Promise<CallOutcome> => {
    const response = await post(
      request(
        {
          passage: row.reference,
          sourceLanguage: row.source_language,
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

/** The row must still be the unrepaired legacy state that was adjudicated. */
function isUnrepairedLegacyRow(row: CachedRow): string | null {
  const metadata = (row.metadata ?? {}) as Record<string, unknown>
  if ('sourceTextHash' in metadata) return 'row already carries a sourceTextHash'
  if (metadata.needsRegeneration === true) return 'row already flagged for regeneration'
  const marker = metadata.originalTextDerivation as { verdict?: string } | undefined
  if (marker?.verdict !== 'unverifiable') {
    return `derivation verdict is ${marker?.verdict ?? 'absent'}, not unverifiable`
  }
  return null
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
  before: {
    original_text: string | null
    tokens: number
    translation: string | null
    grade: string
    marker: unknown
    keys: string[]
  }
  after: {
    original_text: string | null
    tokens: number
    transliteration: string | null
    translation: string | null
    translation_changed?: boolean
    grade: string
    source_text_hash: string | null
    source_provenance: string
    prompt_version: string | null
    verifier_version: string | null
    report_origin: string | null
    needs_regeneration: unknown
    marker: unknown
  } | null
  missing_metadata_keys: string[]
  usage: Usage
  cost_usd: number
  error?: string
}

/**
 * The row-specific expectations that make "correct English" checkable rather
 * than a judgement call in the report.
 */
function targetChecks(reference: string, after: CachedRow): string[] {
  const problems: string[] = []
  const english = after.translation ?? ''
  const source = after.original_text ?? ''
  const transliteration = after.transliteration ?? ''
  const tokens = tokensOf(source)
  if (reference === 'Genesis 1:1') {
    if (tokens.length !== 7) problems.push(`source has ${tokens.length} tokens, expected 7`)
    // The tetragrammaton is a contiguous sequence, not any of its letters.
    if (source.includes('\u05d9\u05d4\u05d5\u05d4') || /\bYHWH\b/i.test(transliteration)) {
      problems.push('source still names YHWH')
    }
    if (/\bLORD\b/i.test(english)) problems.push('English still asserts "the LORD"')
    if (!/in the beginning/i.test(english)) problems.push('English lost "In the beginning"')
  }
  if (reference === 'Deuteronomy 6:4') {
    if (!source.includes('\u05e9\u05c1\u05b0\u05de\u05b7\u0596\u05e2')) problems.push('source lost the final ע of שְׁמַ֖ע')
    if (!source.includes('\u05d0\u05b6\u05d7\u05b8\u05bd\u05d3')) problems.push('source lost the final ד of אֶחָֽד')
  }
  return problems
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const maxUsd = Number(flag('max-usd') || 0.1)
  const secret = process.env.AIV_REGENERATE_SECRET
  const client = credentialClient()

  console.log(`run ${RUN_ID}; prompt ${AIV_PROMPT_VERSION}; verifier ${VERIFIER_VERSION}`)

  const before = await allRows(client)
  const snapshotBefore = snapshotRows(before)
  console.log(`rows before:    ${snapshotBefore.rows}`)
  console.log(`prose before:   ${snapshotBefore.prose}`)

  const rows: CachedRow[] = []
  for (const target of TARGETS) rows.push(await fetchRow(client, target.reference, target.sourceLanguage))
  for (const row of rows) {
    const marker = (row.metadata?.originalTextDerivation ?? null) as { verdict?: string; storedTokens?: number; oracleTokens?: number } | null
    console.log(
      `${row.reference} id=${row.id} lang=${row.source_language} grade=${gradeOf(row.metadata)} ` +
        `marker=${marker?.verdict ?? 'none'}(${marker?.storedTokens ?? '?'}/${marker?.oracleTokens ?? '?'}) ` +
        `tokens=${tokensOf(row.original_text).length} hash=${'sourceTextHash' in (row.metadata ?? {}) ? 'yes' : 'none'}`,
    )
    console.log(`  source: ${row.original_text}`)
    console.log(`  english: ${row.translation}`)
    const blocker = isUnrepairedLegacyRow(row)
    if (blocker && flag('verify') === null) throw new Error(`${row.reference}: ${blocker}`)
  }

  if (flag('plan') !== null) {
    const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }
    console.log(`route imported in-process: ${typeof POST === 'function' ? 'ok' : 'MISSING POST'}`)
    console.log('plan only; nothing called, nothing written')
    return
  }

  if (flag('verify') !== null) {
    // No-spend re-adjudication of a completed run: every claim is read from the
    // live row and compared with the before-state the run recorded, so a
    // corrected check can be applied without paying for the rows again.
    const previous = JSON.parse(readFileSync(RECORD_PATH, 'utf8')) as {
      rows: Array<{ reference: string; id: string; before: RowResult['before']; usage: Usage; cost_usd: number }>
      digests: { prose_before: string; prose_after: string; rows_before: number }
    }
    const verified: RowResult[] = []
    for (const target of TARGETS) {
      const before = previous.rows.find((row) => row.reference === target.reference)
      if (!before) throw new Error(`${target.reference}: no before-state in ${RECORD_PATH}`)
      const after = await fetchRow(client, target.reference, target.sourceLanguage)
      const metadata = (after.metadata ?? {}) as Record<string, unknown>
      const report = metadata.verification as { origin?: string; verifierVersion?: string } | undefined
      const missing = before.before.keys.filter((key) => !(key in metadata))
      const problems = targetChecks(target.reference, after)
      if (!isCurrent(after)) problems.push('row is not current: sourceTextHash/promptVersion/verification')
      if (metadata.needsRegeneration === true) problems.push('needsRegeneration is still set')
      if (missing.length > 0) problems.push(`metadata keys lost: ${missing.join(', ')}`)
      const translationChanged = after.translation !== before.before.translation
      if (target.reference === 'Genesis 1:1' && !translationChanged) {
        problems.push('English unchanged although it asserted foreign content')
      }
      verified.push({
        reference: target.reference,
        id: after.id,
        ok: problems.length === 0,
        before: before.before,
        after: {
          original_text: after.original_text,
          tokens: tokensOf(after.original_text).length,
          transliteration: after.transliteration,
          translation: after.translation,
          translation_changed: translationChanged,
          grade: gradeOf(after.metadata),
          source_text_hash: typeof metadata.sourceTextHash === 'string' ? metadata.sourceTextHash : null,
          source_provenance: aivSourceTextProvenance(metadata, after.original_text).status,
          prompt_version: typeof metadata.promptVersion === 'string' ? metadata.promptVersion : null,
          verifier_version: typeof report?.verifierVersion === 'string' ? report.verifierVersion : null,
          report_origin: typeof report?.origin === 'string' ? report.origin : null,
          needs_regeneration: metadata.needsRegeneration ?? null,
          marker: metadata.originalTextDerivation ?? null,
        },
        missing_metadata_keys: missing,
        // The spend belongs to the original call; a verify pass bills nothing
        // and must not erase what the run actually cost.
        usage: before.usage,
        cost_usd: before.cost_usd,
        ...(problems.length > 0 ? { error: problems.join('; ') } : {}),
      })
      console.log(`${target.reference}: ${problems.length === 0 ? 'verified' : `PROBLEMS ${problems.join('; ')}`}`)
      console.log(`  source:  ${after.original_text}`)
      console.log(`  english: ${after.translation}`)
    }

    const after = await allRows(client)
    const snapshotAfter = snapshotRows(after)
    const diff = diffSnapshots(snapshotBefore, snapshotAfter)
    // Nothing has been written since the run, so the table must still hash to
    // the digest that run recorded — the proof that only its two targets moved.
    const stable = snapshotAfter.prose === previous.digests.prose_after
    console.log(`prose now:      ${snapshotAfter.prose}`)
    console.log(`stable since run: ${stable ? 'yes' : 'no'}`)
    writeFileSync(
      RECORD_PATH,
      `${JSON.stringify({ ...previous, verified_at: new Date().toISOString(), rows: verified }, null, 2)}\n`,
      'utf8',
    )
    console.log(`record rewritten: ${RECORD_PATH}`)
    process.exit(verified.some((row) => !row.ok) || !stable ? 1 : 0)
  }

  if (flag('run') === null) throw new Error('pass --run to spend, or --plan to inspect')
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')

  // Single-writer guard: a duplicated invocation would double-bill.
  const lock = acquireLock({ path: LOCK_PATH })
  try {
    instrumentDeepSeekUsage()
    const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

    const results: RowResult[] = []
    let spent = 0
    for (const row of rows) {
      if (spent >= maxUsd) throw new Error(`measured spend ${spent.toFixed(4)} reached --max-usd=${maxUsd}`)
      // Re-read immediately before the call: a reader-triggered write since the
      // plan must not be overwritten blind.
      const current = await fetchRow(client, row.reference, row.source_language)
      if ((current.original_text ?? '') !== (row.original_text ?? '') ||
          JSON.stringify(current.metadata) !== JSON.stringify(row.metadata)) {
        throw new Error(`${row.reference}: the row moved between plan and call; re-run --plan`)
      }
      const keys = Object.keys(current.metadata ?? {}).sort()

      const outcome = await withTimeout(
        callRoute(POST, secret, current),
        ROW_TIMEOUT_MS,
        () => ({ ok: false, retryable: false, error: 'row timeout', usage: { prompt: 0, completion: 0 } }),
      )
      spent += costOf(outcome.usage)
      console.log(`${row.reference}: ${outcome.ok ? 'regenerated' : `FAILED ${outcome.error}`} ` +
        `(${outcome.usage.prompt}/${outcome.usage.completion} tokens, $${costOf(outcome.usage).toFixed(5)})`)
      if (!outcome.ok) {
        results.push({
          reference: row.reference,
          id: row.id,
          ok: false,
          before: {
            original_text: current.original_text,
            tokens: tokensOf(current.original_text).length,
            translation: current.translation,
            grade: gradeOf(current.metadata),
            marker: (current.metadata ?? {}).originalTextDerivation ?? null,
            keys,
          },
          after: null,
          missing_metadata_keys: [],
          usage: outcome.usage,
          cost_usd: costOf(outcome.usage),
          error: outcome.error,
        })
        continue
      }

      const after = await fetchRow(client, row.reference, row.source_language)
      const metadata = (after.metadata ?? {}) as Record<string, unknown>
      const report = metadata.verification as { origin?: string; verifierVersion?: string } | undefined
      const missing = keys.filter((key) => !(key in metadata))
      const problems = targetChecks(row.reference, after)
      if (!isCurrent(after)) problems.push('write did not land: sourceTextHash/promptVersion/verification not current')
      if (metadata.needsRegeneration === true) problems.push('needsRegeneration was not cleared')
      if (missing.length > 0) problems.push(`metadata keys lost: ${missing.join(', ')}`)
      // Genesis 1:1's English was the defect, so it must change. Deuteronomy
      // 6:4's English was already correct; only its source was damaged, and the
      // model legitimately returns the same sentence for the repaired source.
      const translationChanged = after.translation !== current.translation
      if (row.reference === 'Genesis 1:1' && !translationChanged) {
        problems.push('English unchanged although it asserted foreign content')
      }

      results.push({
        reference: row.reference,
        id: row.id,
        ok: problems.length === 0,
        before: {
          original_text: current.original_text,
          tokens: tokensOf(current.original_text).length,
          translation: current.translation,
          grade: gradeOf(current.metadata),
          marker: (current.metadata ?? {}).originalTextDerivation ?? null,
          keys,
        },
        after: {
          original_text: after.original_text,
          tokens: tokensOf(after.original_text).length,
          transliteration: after.transliteration,
          translation: after.translation,
          translation_changed: translationChanged,
          grade: gradeOf(after.metadata),
          source_text_hash: typeof metadata.sourceTextHash === 'string' ? metadata.sourceTextHash : null,
          source_provenance: aivSourceTextProvenance(metadata, after.original_text).status,
          prompt_version: typeof metadata.promptVersion === 'string' ? metadata.promptVersion : null,
          verifier_version: typeof report?.verifierVersion === 'string' ? report.verifierVersion : null,
          report_origin: typeof report?.origin === 'string' ? report.origin : null,
          needs_regeneration: metadata.needsRegeneration ?? null,
          marker: metadata.originalTextDerivation ?? null,
        },
        missing_metadata_keys: missing,
        usage: outcome.usage,
        cost_usd: costOf(outcome.usage),
        ...(problems.length > 0 ? { error: problems.join('; ') } : {}),
      })
      console.log(`  after source:  ${after.original_text}`)
      console.log(`  after english: ${after.translation}`)
      if (problems.length > 0) console.log(`  PROBLEMS: ${problems.join('; ')}`)
    }

    const after = await allRows(client)
    const snapshotAfter = snapshotRows(after)
    const diff = diffSnapshots(snapshotBefore, snapshotAfter)
    console.log(`prose after:    ${snapshotAfter.prose} (${snapshotAfter.prose === snapshotBefore.prose ? 'unchanged' : 'MOVED'})`)
    console.log(`rows after:     ${snapshotAfter.rows}`)
    console.log(`prose moved:    ${JSON.stringify(diff.proseMoved)}`)
    console.log(`metadata moved: ${diff.metadataMoved.length} rows`)
    console.log(`total spend:    $${spent.toFixed(5)}`)

    const record = {
      run_id: RUN_ID,
      at: new Date().toISOString(),
      mode: 'regenerate' as const,
      targets: TARGETS.map((target) => `${target.reference} (${target.sourceLanguage})`),
      prompt_version: AIV_PROMPT_VERSION,
      verifier_version: VERIFIER_VERSION,
      spend_usd: Number(spent.toFixed(5)),
      max_usd: maxUsd,
      digests: {
        prose_before: snapshotBefore.prose,
        prose_after: snapshotAfter.prose,
        rows_before: snapshotBefore.rows,
        rows_after: snapshotAfter.rows,
      },
      blast_radius: {
        row_delta: diff.rowDelta,
        created: diff.created,
        deleted: diff.deleted,
        prose_moved: diff.proseMoved,
        metadata_moved: diff.metadataMoved,
      },
      rows: results,
    }
    writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`, 'utf8')
    console.log(`record: ${RECORD_PATH}`)
    if (results.some((result) => !result.ok)) process.exitCode = 1
  } finally {
    lock.release()
  }
  // The in-process route import leaves warm-state timers on the loop; the run is
  // complete once the record is written, so exit rather than wait them out.
  process.exit(process.exitCode ?? 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
