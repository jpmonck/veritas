/**
 * Remediate the Hebrew AIV source elisions measured by
 * `docs/audits/2026-11-17-hebrew-morpheme-source-assessment.md` (+ `.json`).
 *
 * The audit classified 4,409 Hebrew/English cache rows whose stored
 * `original_text` is an in-order fragment of the occurrence oracle, missing
 * only clitic tokens the 2026-11 morpheme backfill added:
 *
 *   class (b)  3,927  the English already renders every missing clitic
 *   class (c)    482  at least one missing clitic is not rendered
 *
 * Phase 1 — class (c) regeneration (paid, ~$0.00227/row)
 *   Every row goes through the production route handler
 *   (`app/api/translation/ai`) in-process, with `x-aiv-regenerate` carrying
 *   `AIV_REGENERATE_SECRET`. That is the same path the Song of Songs repair
 *   used: same occurrence read, prompt, verifier and cache writer, so the row
 *   comes back with a correct `original_text`, `transliteration`,
 *   `translation`, `insights`, `word_studies`, `promptVersion` and a
 *   `sourceTextHash` that matches the source it was regenerated from.
 *
 * Phase 2 — class (b) source restamp (free)
 *   `original_text` is re-derived from the oracle with the *same* pure function
 *   the cache-hit path uses (`rederiveOriginalText`), and a current
 *   `originalTextDerivation` marker records that the source was re-derived
 *   after the English was written. No `sourceTextHash` is written: the English
 *   was generated from the shorter source, and stamping a fresh hash would make
 *   the row read `current` — the one dishonest write available here.
 *
 * Idempotence
 *   No volatile "done" marker decides anything. A class (c) row is complete iff
 *   its live `sourceTextHash` already matches its live `original_text` *and*
 *   its marker verdict is `generated` (only generation writes that verdict). A
 *   class (b) row is complete iff its live marker is current with verdict
 *   `restored`/`reordered` and it carries no hash. Re-running therefore re-bills
 *   nothing that finished and retries only what failed.
 *
 * Concurrency safety
 *   `cached_translations.metadata` is shared with another writer (verification
 *   grades/annotations). Every write here is a compare-and-swap: the UPDATE
 *   carries `id`, `original_text` and `metadata` equality filters against the
 *   values the derivation read, so a concurrent metadata write makes the UPDATE
 *   match zero rows and this script re-reads and re-merges instead of clobbering
 *   it. Metadata is written as `{...read, marker}` — never `{marker}` alone.
 *   Regeneration goes through the route's own upsert, which is the generation
 *   contract; it is followed by a check that no foreign key was lost.
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/remediate-hebrew-clitics.ts --plan
 *   ... --snapshot
 *   ... --regenerate --sample=3
 *   ... --regenerate --max-usd=3
 *   ... --restamp
 *   ... --verify
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { transliterate as generalTransliterate } from 'transliteration'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { verseLanguage, type StudyLanguage } from '../lib/bible/verse-language'
import {
  ORIGINAL_TEXT_DERIVATION_VERSION,
  foldOriginalTextToken,
  originalTextDerivationIsCurrent,
  rederiveOriginalText,
  type OriginalTextDerivation,
} from '../lib/verification/original-text'
import { createSupabaseOracle } from '../lib/verification/oracle'
import type { Oracle } from '../lib/verification/types'
import * as bookHelpers from '../utils/book-helpers'

import { UsageLedger, costOf, type Usage } from './lib/aiv-usage'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const AUDIT_PATH = 'docs/audits/2026-11-17-hebrew-morpheme-source-assessment.json'
const RECORD_PATH = 'docs/audits/2026-11-17-hebrew-clitic-remediation.json'
const BEFORE_PATH = '/tmp/hebrew-clitic-before.json'
const ATTEMPT_JOURNAL = '/tmp/hebrew-clitic-attempts.jsonl'
const USAGE_JOURNAL = '/tmp/hebrew-clitic-usage.jsonl'
/** Single-writer guard. A second invocation must not double-spend. */
const LOCK_PATH = '/tmp/hebrew-clitic-remediation.lock'

const PAGE = 500
const REQUEST_TIMEOUT_MS = 30_000
const ROW_TIMEOUT_MS = 180_000
const MAX_ATTEMPTS = 3
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
/** Audit measurement, used only for the pre-flight projection. */
const AUDIT_USD_PER_ROW = 0.00227

/** Generation-owned metadata keys: the route's upsert sets exactly these. */
const GENERATION_OWNED_KEYS = new Set([
  'fallback',
  'model',
  'promptVersion',
  'promptFingerprint',
  'sourceTextHash',
  'verification',
  'originalTextDerivation',
])

/**
 * Metadata keys that a regeneration legitimately supersedes: restoring them
 * would describe the *new* prose with the *old* prose's provenance. Reported,
 * never restored. `envelope_salvage` marked prose salvaged from a raw JSON
 * envelope; `uiLanguage` duplicates the `ui_language` column nothing reads.
 */
const KNOWN_OBSOLETE_KEYS = new Set(['envelope_salvage', 'uiLanguage'])

type Classification = 'b' | 'c'

interface AuditUnit {
  kind: string
  surface: string
  person?: string
  preposition?: string
  rendered: boolean
  evidence?: string
}

interface AuditRow {
  id: string
  reference: string
  classification: Classification
  stored_tokens: number
  oracle_tokens: number
  missing_units: AuditUnit[]
  missing_raw: string[]
  live_positions_complete: boolean
  has_source_text_hash: boolean
  has_verification: boolean
  has_derivation_marker: boolean
}

interface AuditFile {
  totals: Record<string, unknown>
  costs: Record<string, number>
  skipped: Array<{ id: string; reference: string; reason: string }>
  rows: {
    affected: AuditRow[]
    excluded: Array<{ id: string; reference: string; reason: string }>
  }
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
  confidence: number | null
  confidence_breakdown: unknown
  metadata: Record<string, unknown> | null
  usage_count: number | null
  last_accessed: string | null
  created_at: string
  updated_at: string
}

const ROW_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,confidence,confidence_breakdown,metadata,usage_count,last_accessed,created_at,updated_at'

function arg(name: string): string | null {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`))
  if (hit) return hit.slice(name.length + 3)
  return process.argv.includes(`--${name}`) ? '' : null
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

function audit(): AuditFile {
  return JSON.parse(readFileSync(AUDIT_PATH, 'utf8')) as AuditFile
}

async function fetchRowsByIds(supabase: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await supabase.from('cached_translations').select(ROW_COLUMNS).in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

/* ------------------------------------------------------------------ *
 * Column digests
 *
 * `stable` covers every column this remediation must not move on a row it does
 * not own: identity, prose, trust fields and creation time. `volatile` covers
 * the two columns reader traffic updates (`usage_count`, `last_accessed`);
 * `source` covers the two columns the remediation owns. `meta` covers metadata
 * on its own because a different writer owns keys inside it.
 * ------------------------------------------------------------------ */

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  const record = value as Record<string, unknown>
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(',')}}`
}

function digest(value: unknown): string {
  return createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex')
}

function stableDigest(row: CachedRow): string {
  return digest({
    reference: row.reference,
    source_language: row.source_language,
    ui_language: row.ui_language,
    translation_style: row.translation_style,
    generation_mode: row.generation_mode,
    translation: row.translation,
    insights: row.insights,
    word_studies: row.word_studies,
    confidence: row.confidence,
    confidence_breakdown: row.confidence_breakdown,
    created_at: row.created_at,
  })
}

function sourceDigest(row: CachedRow): string {
  return digest({ original_text: row.original_text ?? '', transliteration: row.transliteration ?? '' })
}

function metadataDigest(row: CachedRow): string {
  return digest(row.metadata ?? {})
}

const VOLATILE_COLUMNS = ['usage_count', 'last_accessed'] as const

/* ------------------------------------------------------------------ *
 * Target selection
 * ------------------------------------------------------------------ */

interface Targets {
  /** Class (c) rows this run will regenerate. */
  classC: AuditRow[]
  /** Class (c) rows whose only unrendered units are tokenisation artifacts. */
  classCZeroGap: AuditRow[]
  classB: AuditRow[]
  skipped: Array<{ id: string; reference: string; reason: string }>
  excluded: Array<{ id: string; reference: string; reason: string }>
}

function isArtifactUnit(unit: AuditUnit): boolean {
  // The audit's three artifact classes: split-token finals stored as bare
  // "prepositions", the bare-preposition artifact and the interrogative
  // particle (rendered by the English question mark).
  return unit.kind !== 'preposition_suffix'
}

function targets(): Targets {
  const report = audit()
  const affected = report.rows.affected
  const classC = affected.filter((row) => row.classification === 'c')
  const classCZeroGap = classC.filter((row) => row.missing_units.every(isArtifactUnit))
  return {
    classC: classC.filter((row) => !classCZeroGap.includes(row)),
    classCZeroGap,
    classB: affected.filter((row) => row.classification === 'b'),
    skipped: report.skipped,
    excluded: report.rows.excluded,
  }
}

function referenceParts(reference: string): { book: string; chapter: number; verse: number } | null {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  return { book: match[1], chapter: parseInt(match[2], 10), verse: parseInt(match[3], 10) }
}

function hyphenate(language: StudyLanguage): (text: string) => string {
  if (language === 'greek') return greekTransliterate
  if (language === 'hebrew') return hebrewTransliterate
  return (text: string) => {
    try {
      return hebrewTransliterate(text)
    } catch {
      return generalTransliterate(text)
    }
  }
}

interface Derivation {
  ok: boolean
  reason?: string
  language?: StudyLanguage
  originalText?: string
  transliteration?: string
  marker?: OriginalTextDerivation
  changed?: boolean
  detail?: string
  combined?: boolean
}

/**
 * Re-derive a stored source from the oracle with the exact function and
 * language the cache-hit path uses (`verseLanguage(reference)`), so the marker
 * written here is the one the route would have written.
 */
async function derive(supabase: SupabaseClient, oracle: Oracle | null, row: CachedRow): Promise<Derivation> {
  const parts = referenceParts(row.reference)
  if (!parts) return { ok: false, reason: 'reference is not a chapter:verse coordinate' }
  if (!oracle) return { ok: false, reason: 'verification oracle is unavailable' }
  const language = verseLanguage(row.reference)
  if (language === 'greek') return { ok: false, reason: 'verse resolves to Greek; out of scope' }
  let evidence
  try {
    evidence = await oracle.verse(parts.book, parts.chapter, parts.verse, language)
  } catch (error) {
    return { ok: false, reason: `oracle read failed: ${error instanceof Error ? error.message : String(error)}` }
  }
  if (!evidence || evidence.tokens.length === 0) return { ok: false, reason: 'no oracle rows for this verse' }
  const outcome = rederiveOriginalText({
    storedText: row.original_text,
    storedTransliteration: row.transliteration,
    evidence,
    language,
    transliterate: hyphenate(language),
  })
  return {
    ok: outcome.marker.verdict === 'restored' || outcome.marker.verdict === 'reordered',
    reason:
      outcome.marker.verdict === 'unverifiable' || outcome.marker.verdict === 'unavailable'
        ? outcome.detail
        : undefined,
    language,
    originalText: outcome.originalText,
    transliteration: outcome.transliteration,
    marker: outcome.marker,
    changed: outcome.changed,
    detail: outcome.detail,
    combined: evidence.combined === true,
  }
}

/* ------------------------------------------------------------------ *
 * Plan (read-only)
 * ------------------------------------------------------------------ */

async function plan(): Promise<void> {
  const supabase = client()
  const set = targets()
  const ids = [...set.classC, ...set.classB].map((row) => row.id)
  const rows = await fetchRowsByIds(supabase, ids)
  const byId = new Map(rows.map((row) => [row.id, row]))
  const missing = [...set.classC, ...set.classB].filter((row) => !byId.has(row.id))

  const provenance = new Map<string, number>()
  let withHash = 0
  let withVerification = 0
  let withMarker = 0
  for (const row of rows) {
    const status = aivSourceTextProvenance(row.metadata, row.original_text).status
    provenance.set(status, (provenance.get(status) ?? 0) + 1)
    if (row.metadata && typeof row.metadata === 'object') {
      if ('sourceTextHash' in row.metadata) withHash += 1
      if ('verification' in row.metadata) withVerification += 1
      if ('originalTextDerivation' in row.metadata) withMarker += 1
    }
  }

  const notCanonical = set.classC
    .map((row) => ({ row, canonical: canonicalizeReference(row.reference) }))
    .filter((entry) => entry.canonical !== entry.row.reference)

  const artifactOnly = set.classCZeroGap.map((row) => ({
    reference: row.reference,
    units: row.missing_units.map((unit) => `${unit.kind}:${unit.surface}`),
  }))

  const projected =
    set.classC.length * AUDIT_USD_PER_ROW

  console.log(`audit: ${AUDIT_PATH}`)
  console.log(`class c targets:            ${set.classC.length}`)
  console.log(`class c zero-semantic-gap:  ${set.classCZeroGap.length} (skipped, recorded below)`)
  console.log(`class b restamp targets:    ${set.classB.length}`)
  console.log(`skipped (no oracle/combined/unparseable): ${set.skipped.length}`)
  console.log(`excluded (lexical difference):            ${set.excluded.length}`)
  console.log('')
  console.log(`live rows found: ${rows.length}/${ids.length} (missing ${missing.length})`)
  console.log(`provenance: ${JSON.stringify(Object.fromEntries([...provenance].sort()))}`)
  console.log(`with sourceTextHash ${withHash}; with verification ${withVerification}; with marker ${withMarker}`)
  console.log(`class c references that are not canonical (would upsert a different key): ${notCanonical.length}`)
  for (const entry of notCanonical.slice(0, 10)) {
    console.log(`  ${entry.row.reference} -> ${entry.canonical}`)
  }
  console.log('')
  console.log(`zero-semantic-gap rows (only tokenisation artifacts missing):`)
  for (const entry of artifactOnly) console.log(`  ${entry.reference}: ${entry.units.join(' ')}`)
  console.log('')
  console.log(`projected class c spend: $${projected.toFixed(4)} at the audit rate $${AUDIT_USD_PER_ROW}/row (cap $3.00)`)
  const zeroGapSaving = set.classCZeroGap.length * AUDIT_USD_PER_ROW
  console.log(`spend avoided by skipping artifacts: $${zeroGapSaving.toFixed(4)}`)

  // How many class (b) rows would the derivation actually move?
  const oracle = createSupabaseOracle()
  const verdicts = new Map<string, number>()
  const reasons: Array<{ reference: string; reason: string }> = []
  for (const row of set.classB.slice(0, Number(arg('probe') ?? 40))) {
    const live = byId.get(row.id)
    if (!live) continue
    const derived = await derive(supabase, oracle, live)
    const verdict = derived.ok ? 'moves' : `skip:${derived.reason ?? 'unknown'}`
    verdicts.set(verdict, (verdicts.get(verdict) ?? 0) + 1)
    if (!derived.ok) reasons.push({ reference: row.reference, reason: derived.reason ?? 'unknown' })
  }
  console.log('')
  console.log(`class b derivation probe (${Number(arg('probe') ?? 40)} rows): ${JSON.stringify(Object.fromEntries(verdicts))}`)
  for (const entry of reasons.slice(0, 10)) console.log(`  ${entry.reference}: ${entry.reason}`)
}

function canonicalizeReference(passage: string): string {
  const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
  if (!match) return passage.trim()
  return `${bookHelpers.normalizeBookName(match[1])} ${parseInt(match[2], 10)}:${parseInt(match[3], 10)}`
}

/* ------------------------------------------------------------------ *
 * Snapshot (read-only)
 * ------------------------------------------------------------------ */

interface BeforeRow {
  s: string
  m: string
  o: string
  v: Record<string, unknown>
}

interface BeforeFile {
  at: string
  total: number
  rows: Record<string, BeforeRow>
  examples: Array<{
    id: string
    reference: string
    combo: string
    missing: string[]
    original_text: string | null
    transliteration: string | null
    translation: string
  }>
}

async function snapshot(): Promise<void> {
  const supabase = client()
  const rows: Record<string, BeforeRow> = {}
  let total = 0
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(ROW_COLUMNS)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`snapshot page ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    for (const row of batch) {
      rows[row.id] = {
        s: stableDigest(row),
        m: metadataDigest(row),
        o: sourceDigest(row),
        v: Object.fromEntries(VOLATILE_COLUMNS.map((key) => [key, row[key] ?? null])),
      }
    }
    total += batch.length
    if (batch.length < PAGE) break
  }

  const set = targets()
  const classCIds = new Set(set.classC.map((row) => row.id))
  const targetRows = await fetchRowsByIds(supabase, [...classCIds])
  const auditById = new Map(set.classC.map((row) => [row.id, row]))
  const examples: BeforeFile['examples'] = targetRows
    .sort((left, right) => (left.id < right.id ? -1 : 1))
    .map((row) => {
      const entry = auditById.get(row.id)!
      const combo = [
        ...new Set(
          entry.missing_units
            .filter((unit) => unit.kind === 'preposition_suffix')
            .map((unit) => `${unit.preposition}+${unit.person}`),
        ),
      ].join(',')
      return {
        id: row.id,
        reference: row.reference,
        combo,
        missing: entry.missing_raw,
        original_text: row.original_text,
        transliteration: row.transliteration,
        translation: row.translation,
      }
    })

  writeFileSync(
    BEFORE_PATH,
    `${JSON.stringify({ at: new Date().toISOString(), total, rows, examples }, null, 0)}\n`,
  )
  console.log(`snapshot: ${total} rows, ${examples.length} class-c examples -> ${BEFORE_PATH}`)
}

/* ------------------------------------------------------------------ *
 * Phase 1: class (c) regeneration
 * ------------------------------------------------------------------ */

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

interface Attempt {
  id: string
  attempts: number
  ok: boolean
  prompt: number
  completion: number
  error: string | null
  at: string
}

function readAttempts(): Map<string, Attempt> {
  const map = new Map<string, Attempt>()
  if (!existsSync(ATTEMPT_JOURNAL)) return map
  for (const line of readFileSync(ATTEMPT_JOURNAL, 'utf8').split('\n')) {
    if (!line.trim()) continue
    try {
      const entry = JSON.parse(line) as Attempt
      const previous = map.get(entry.id)
      map.set(entry.id, {
        ...entry,
        attempts: (previous?.attempts ?? 0) + entry.attempts,
        prompt: (previous?.prompt ?? 0) + entry.prompt,
        completion: (previous?.completion ?? 0) + entry.completion,
        ok: entry.ok,
      })
    } catch {
      // A torn final line is ignored.
    }
  }
  return map
}

function journal(entry: Attempt): void {
  appendFileSync(ATTEMPT_JOURNAL, `${JSON.stringify(entry)}\n`, 'utf8')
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * `Promise.race` against a timer, with the timer cleared when the race settles.
 * A bare `setTimeout` in a race keeps the event loop alive for its whole
 * duration after the row finished, which makes a completed run look like a hang
 * (and holds the run lock's process alive).
 */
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

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

function foldedTokens(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => foldOriginalTextToken(token, 'hebrew'))
}

interface Regenerated {
  ok: boolean
  error?: string
  detail?: Record<string, unknown>
  prompt: number
  completion: number
}

/** Complete means the row's own hash already describes its own source. */
function classCDone(row: CachedRow): boolean {
  const marker = (row.metadata ?? {}).originalTextDerivation as OriginalTextDerivation | undefined
  if (!marker || !originalTextDerivationIsCurrent(row.metadata) || marker.verdict !== 'generated') return false
  return aivSourceTextProvenance(row.metadata, row.original_text).status === 'current'
}

async function regenerateRow(
  supabase: SupabaseClient,
  post: Post,
  secret: string,
  row: CachedRow,
  entry: AuditRow,
  attempt: number,
): Promise<Regenerated> {
  const usage: Usage = { prompt: 0, completion: 0 }
  const before = { ...(row.metadata ?? {}) }
  const response = await usageStore.run(usage, async () => {
    const reply = await post(
      request(
        {
          passage: row.reference,
          sourceLanguage: 'hebrew',
          translationStyle: row.translation_style,
          mode: row.generation_mode,
          context: { uiLanguage: row.ui_language },
        },
        secret,
      ),
    )
    const payload = (await reply.json().catch(() => ({}))) as {
      success?: boolean
      cached?: boolean
      error?: string
      message?: string
    }
    if (reply.status !== 200 || payload.success !== true) {
      return `${reply.status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim()
    }
    if (payload.cached) return 'route served the cache; the regeneration header was not honoured'
    return null
  })
  if (response) return { ok: false, error: response, prompt: usage.prompt, completion: usage.completion }

  const [after] = await fetchRowsByIds(supabase, [row.id])
  if (!after) return { ok: false, error: 'row disappeared after regeneration', prompt: usage.prompt, completion: usage.completion }

  const identityStable =
    after.reference === row.reference &&
    after.source_language === row.source_language &&
    after.ui_language === row.ui_language &&
    after.translation_style === row.translation_style &&
    after.generation_mode === row.generation_mode
  if (!identityStable) {
    return { ok: false, error: 'cache identity changed', prompt: usage.prompt, completion: usage.completion }
  }
  if (!/[\u0590-\u05ff]/.test(after.original_text ?? '') || /[\u0370-\u03ff\u1f00-\u1fff]/.test(after.original_text ?? '')) {
    return { ok: false, error: 'regenerated source is not Hebrew', prompt: usage.prompt, completion: usage.completion }
  }
  if ((after.original_text ?? '') === (row.original_text ?? '')) {
    return { ok: false, error: 'source text did not move; nothing was regenerated', prompt: usage.prompt, completion: usage.completion }
  }
  const provenance = aivSourceTextProvenance(after.metadata, after.original_text)
  if (provenance.status !== 'current') {
    return { ok: false, error: `sourceTextHash reads ${provenance.status}, not current`, prompt: usage.prompt, completion: usage.completion }
  }
  const marker = (after.metadata ?? {}).originalTextDerivation as OriginalTextDerivation | undefined
  if (!marker || marker.verdict !== 'generated' || marker.version !== ORIGINAL_TEXT_DERIVATION_VERSION) {
    return { ok: false, error: 'derivation marker is not a fresh generated marker', prompt: usage.prompt, completion: usage.completion }
  }
  const report = (after.metadata ?? {}).verification as { origin?: string } | undefined
  if (!report || report.origin !== 'generated') {
    return { ok: false, error: 'stored verification report is not a generated report', prompt: usage.prompt, completion: usage.completion }
  }
  const promptVersion = (after.metadata ?? {}).promptVersion
  if (promptVersion !== AIV_PROMPT_VERSION) {
    return { ok: false, error: `promptVersion ${String(promptVersion)} != ${AIV_PROMPT_VERSION}`, prompt: usage.prompt, completion: usage.completion }
  }
  if (!after.translation || after.translation.trim().length === 0) {
    return { ok: false, error: 'regenerated translation is empty', prompt: usage.prompt, completion: usage.completion }
  }

  // Every unit the audit called unrendered must now be in the source.
  const folded = foldedTokens(after.original_text ?? '').join('')
  const absent = entry.missing_raw.filter(
    (unit) => !folded.includes(foldOriginalTextToken(unit, 'hebrew')),
  )
  if (absent.length > 0) {
    return {
      ok: false,
      error: `missing unit(s) still absent from the regenerated source: ${absent.join(' ')}`,
      prompt: usage.prompt,
      completion: usage.completion,
    }
  }

  // A foreign metadata key that the route's upsert dropped. Two keys are known
  // obsolete and deliberately not restored, because restoring them would state
  // something false about the new prose:
  //  - `envelope_salvage` described prose salvaged from a raw JSON envelope;
  //    this regeneration replaced that prose, so the marker no longer applies.
  //  - `metadata.uiLanguage` duplicates the `ui_language` column, which is what
  //    every reader and query uses; nothing reads the metadata copy.
  // Any *other* lost key is restorable and is restored after the loop, so a
  // concurrent verification write cannot be dropped silently.
  const dropped = Object.keys(before).filter(
    (key) => !GENERATION_OWNED_KEYS.has(key) && !(key in (after.metadata ?? {})),
  )
  const obsolete = dropped.filter((key) => KNOWN_OBSOLETE_KEYS.has(key))
  const lost = dropped
    .filter((key) => !KNOWN_OBSOLETE_KEYS.has(key))
    .map((key) => ({ key, value: before[key] }))

  return {
    ok: true,
    prompt: usage.prompt,
    completion: usage.completion,
    detail: {
      originalTextChanged: true,
      translationChanged: after.translation !== row.translation,
      sourceTextHash: sourceTextHash(after.original_text ?? ''),
      restoredKeys: lost.map((entry) => entry.key),
      obsoleteKeysDropped: obsolete,
      lostValues: lost,
      tokensBefore: (row.original_text ?? '').trim().split(/\s+/).filter(Boolean).length,
      tokensAfter: (after.original_text ?? '').trim().split(/\s+/).filter(Boolean).length,
      attempt,
    },
  }
}

/**
 * Restore non-generation metadata keys the route's upsert dropped, under the
 * same compare-and-swap used by the restamp: the UPDATE only lands while
 * `metadata` is exactly what was read.
 */
async function restoreKeys(
  supabase: SupabaseClient,
  id: string,
  values: Array<{ key: string; value: unknown }>,
): Promise<boolean> {
  if (values.length === 0) return true
  const [current] = await fetchRowsByIds(supabase, [id])
  if (!current) return false
  const before = { ...(current.metadata ?? {}) }
  const metadata = { ...before }
  for (const entry of values) metadata[entry.key] = entry.value
  const { data, error } = await supabase
    .from('cached_translations')
    .update({ metadata } as never)
    .eq('id', id)
    .eq('metadata', canonicalJson(before) as never)
    .select('id')
  if (error) return false
  return Array.isArray(data) && data.length === 1
}

async function regenerate(): Promise<void> {
  const set = targets()
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')

  const supabase = client()
  const rows = await fetchRowsByIds(supabase, set.classC.map((row) => row.id))
  const byId = new Map(rows.map((row) => [row.id, row]))

  instrumentDeepSeekUsage()
  usageLedger = new UsageLedger({
    path: arg('ledger') ?? USAGE_JOURNAL,
    runId: `${process.pid}-${new Date().toISOString()}`,
  })
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }

  const maxUsd = Number(arg('max-usd') ?? 3)
  const sample = arg('sample') !== null ? Number(arg('sample')) : null
  const limit = arg('limit') !== null ? Number(arg('limit')) : null
  const concurrency = Math.max(1, Number(arg('concurrency') ?? 3))

  const attempts = readAttempts()
  const pending: AuditRow[] = []
  let alreadyDone = 0
  let exhausted = 0
  for (const entry of set.classC) {
    const row = byId.get(entry.id)
    if (!row) continue
    if (classCDone(row)) {
      alreadyDone += 1
      continue
    }
    const previous = attempts.get(entry.id)
    if (previous && !previous.ok && previous.attempts >= MAX_ATTEMPTS) {
      exhausted += 1
      continue
    }
    pending.push(entry)
  }

  let spendReport = usageLedger.spend(new Map(), PRICE)
  console.log(`class c targets ${set.classC.length}: already regenerated ${alreadyDone}, retry-exhausted ${exhausted}, pending ${pending.length}`)
  console.log(`journaled spend before this run: $${spendReport.usd.toFixed(4)} over ${spendReport.callsRecorded} billed call(s)`)
  console.log(`projection for ${pending.length} pending at $${AUDIT_USD_PER_ROW}/row: $${(pending.length * AUDIT_USD_PER_ROW).toFixed(4)} (cap $${maxUsd})`)
  if (pending.length === 0) {
    console.log('nothing to regenerate')
    return
  }

  const lock = acquireLock({ path: LOCK_PATH })
  const release = () => {
    try {
      lock.release()
    } catch {
      // The exit path must not mask the real failure.
    }
  }
  process.on('exit', release)
  process.on('SIGINT', () => process.exit(130))
  process.on('SIGTERM', () => process.exit(143))
  console.log(`run lock acquired (${LOCK_PATH}, pid ${lock.record.pid})`)

  const planned = (sample && sample > 0 ? pending.slice(0, sample) : pending).slice(
    0,
    limit ?? Number.POSITIVE_INFINITY,
  )
  if (sample && sample > 0) console.log(`\nSAMPLE RUN: ${planned.length} row(s), paid, then stop`)

  const failures: Array<{ id: string; reference: string; error: string }> = []
  const reportedLostKeys: Array<{ id: string; reference: string; keys: string[]; restored: boolean }> = []
  const obsoleteDrops: Array<{ id: string; reference: string; keys: string[] }> = []
  let completed = 0
  let failed = 0
  let spend = spendReport.usd
  let cursor = 0

  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= planned.length) return
      if (spend > maxUsd) return
      const entry = planned[index]
      const row = byId.get(entry.id)
      if (!row) continue
      const previous = attempts.get(entry.id)
      const attempt = (previous?.attempts ?? 0) + 1

      let outcome: Regenerated | null = null
      for (let tryIndex = attempt; tryIndex <= MAX_ATTEMPTS; tryIndex += 1) {
        let result: Regenerated
        try {
          const work = callContext.run({ id: row.id, attempt: tryIndex }, () =>
            regenerateRow(supabase, POST, secret, row, entry, tryIndex),
          )
          work.catch(() => {})
          result = await withTimeout(work, ROW_TIMEOUT_MS, () => ({
            ok: false,
            error: `timed out after ${ROW_TIMEOUT_MS}ms`,
            prompt: 0,
            completion: 0,
          }))
        } catch (error) {
          result = {
            ok: false,
            error: error instanceof Error ? error.message : String(error),
            prompt: 0,
            completion: 0,
          }
        }
        journal({
          id: row.id,
          attempts: 1,
          ok: result.ok,
          prompt: result.prompt,
          completion: result.completion,
          error: result.ok ? null : result.error ?? 'unknown failure',
          at: new Date().toISOString(),
        })
        spend += costOf({ prompt: result.prompt, completion: result.completion }, PRICE)
        if (result.ok) {
          outcome = result
          break
        }
        outcome = result
        if (tryIndex < MAX_ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 2_000 * tryIndex))
      }

      if (outcome?.ok) {
        completed += 1
        const lost = (outcome.detail?.lostValues as Array<{ key: string; value: unknown }> | undefined) ?? []
        const obsolete = (outcome.detail?.obsoleteKeysDropped as string[] | undefined) ?? []
        if (lost.length > 0) {
          // A key this script does not own was not generation-owned and is not
          // a known-superseded marker: put it back.
          const restored = await restoreKeys(supabase, row.id, lost)
          reportedLostKeys.push({
            id: row.id,
            reference: row.reference,
            keys: lost.map((entry) => entry.key),
            restored,
          })
        }
        if (obsolete.length > 0) {
          obsoleteDrops.push({ id: row.id, reference: row.reference, keys: obsolete })
        }
      } else {
        failed += 1
        failures.push({ id: row.id, reference: row.reference, error: outcome?.error ?? 'unknown failure' })
        console.log(`FAILED ${row.reference}: ${outcome?.error ?? 'unknown'}`)
      }
      if ((completed + failed) % 10 === 0) {
        console.log(`progress ${completed + failed}/${planned.length}: done ${completed}, failed ${failed}, spend $${spend.toFixed(4)}`)
      }
      if (spend > maxUsd) console.log(`spend $${spend.toFixed(4)} crossed the $${maxUsd} cap; stopping`)
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, planned.length) }, () => worker()))

  spendReport = usageLedger.spend(new Map(), PRICE)
  console.log('')
  console.log(`this run: regenerated ${completed}, failed ${failed}`)
  console.log(`spend (journal, whole run history): $${spendReport.usd.toFixed(4)} over ${spendReport.callsRecorded} billed call(s)`)
  if (completed > 0) {
    const perRow = spendReport.usd / Math.max(1, completed)
    console.log(`measured $${perRow.toFixed(5)}/row this run (audit rate $${AUDIT_USD_PER_ROW})`)
  }
  for (const entry of reportedLostKeys) {
    console.log(
      `WARNING ${entry.reference}: regeneration dropped foreign metadata key(s) ${entry.keys.join(', ')}; ` +
        `${entry.restored ? 'restored under a compare-and-swap' : 'RESTORE FAILED'}`,
    )
  }
  for (const entry of obsoleteDrops) {
    console.log(
      `NOTE ${entry.reference}: dropped superseded provenance key(s) ${entry.keys.join(', ')} ` +
        '(they described prose the regeneration replaced; not restored)',
    )
  }

  writeFileSync(
    RECORD_PATH.replace(/\.json$/, '-regenerate.json'),
    `${JSON.stringify(
      {
        at: new Date().toISOString(),
        class_c_targets: set.classC.length,
        already_regenerated: alreadyDone,
        retry_exhausted: exhausted,
        planned: planned.length,
        regenerated_this_run: completed,
        failed_this_run: failed,
        spend_usd_ledger_total: Number(spendReport.usd.toFixed(4)),
        billed_calls: spendReport.callsRecorded,
        failures,
        lost_foreign_keys: reportedLostKeys,
        superseded_keys_dropped: obsoleteDrops,
      },
      null,
      2,
    )}\n`,
  )
  release()
}

/* ------------------------------------------------------------------ *
 * Phase 2: class (b) restamp (free)
 * ------------------------------------------------------------------ */

interface RestampRecord {
  id: string
  reference: string
  storedTokens: number
  oracleTokens: number
  verdict: string
  translationChanged: boolean
  hashStamped: false
}

/**
 * Write the re-derived source and its marker under a compare-and-swap:
 * the UPDATE only lands when `original_text` and `metadata` are still exactly
 * what the derivation read. A concurrent metadata write makes it match zero
 * rows and the row is re-read, re-merged and retried — never clobbered.
 */
async function restampRow(
  supabase: SupabaseClient,
  row: CachedRow,
  derived: Derivation,
): Promise<{ ok: boolean; error?: string; record?: RestampRecord }> {
  if (!derived.ok || !derived.marker || !derived.originalText) {
    return { ok: false, error: derived.reason ?? 'derivation did not move the source' }
  }
  if (derived.marker.verdict !== 'restored' && derived.marker.verdict !== 'reordered') {
    return { ok: false, error: `verdict ${derived.marker.verdict} is not restorable` }
  }
  if (derived.originalText === (row.original_text ?? '')) {
    return { ok: false, error: 'derived source is identical to the stored source' }
  }

  let current = row
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const before = { ...(current.metadata ?? {}) }
    if ('sourceTextHash' in before) {
      return { ok: false, error: 'row carries a sourceTextHash; refusing to restamp it' }
    }
    const marker = {
      ...derived.marker,
      // Describes *this* write, not a model generation: the English predates
      // the source it now sits beside and was not regenerated from it.
      reason:
        'source re-derived from the occurrence oracle after the English was written; ' +
        'the added clitic was already rendered by the English, so no regeneration was billed ' +
        '(docs/audits/2026-11-17-hebrew-morpheme-source-assessment.md class b)',
    } as OriginalTextDerivation
    const metadata = { ...before, originalTextDerivation: marker }
    const { data, error } = await supabase
      .from('cached_translations')
      // Cast: the CAS filter below is a jsonb equality PostgREST supports but
      // the generated types do not model.
      .update({
        original_text: derived.originalText,
        transliteration: derived.transliteration ?? current.transliteration,
        metadata,
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', current.id)
      .eq('original_text', current.original_text ?? '')
      .eq('metadata', canonicalJson(before) as never)
      .select('id')
    if (error) return { ok: false, error: `update failed: ${error.message}` }
    if (Array.isArray(data) && data.length === 1) {
      return {
        ok: true,
        record: {
          id: current.id,
          reference: current.reference,
          storedTokens: derived.marker.storedTokens,
          oracleTokens: derived.marker.oracleTokens,
          verdict: derived.marker.verdict,
          translationChanged: false,
          hashStamped: false,
        },
      }
    }
    // A concurrent writer moved the row: re-read and re-merge on the fresh
    // value instead of overwriting it.
    const [fresh] = await fetchRowsByIds(supabase, [current.id])
    if (!fresh) return { ok: false, error: 'row disappeared during a restamp retry' }
    current = fresh
    if ((current.original_text ?? '') !== (row.original_text ?? '')) {
      return { ok: false, error: 'source text changed concurrently; left alone' }
    }
  }
  return { ok: false, error: 'compare-and-swap lost three times; left alone' }
}

async function restamp(): Promise<void> {
  const set = targets()
  const supabase = client()
  const oracle = createSupabaseOracle()
  const rows = await fetchRowsByIds(supabase, set.classB.map((row) => row.id))
  const byId = new Map(rows.map((row) => [row.id, row]))

  const dry = arg('dry') !== null
  const limit = arg('limit') !== null ? Number(arg('limit')) : null

  const restamped: RestampRecord[] = []
  const skipped: Array<{ id: string; reference: string; reason: string }> = []
  const alreadyComplete: string[] = []

  const lock = dry ? null : acquireLock({ path: LOCK_PATH })
  if (lock) process.on('exit', () => { try { lock.release() } catch { /* ignore */ } })

  let cursor = 0
  const queue = set.classB.slice(0, limit ?? Number.POSITIVE_INFINITY)
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= queue.length) return
      const entry = queue[index]
      const row = byId.get(entry.id)
      if (!row) {
        skipped.push({ id: entry.id, reference: entry.reference, reason: 'row not found' })
        continue
      }
      if (!row.original_text || row.original_text.trim().length === 0) {
        skipped.push({ id: row.id, reference: row.reference, reason: 'row has no stored source text' })
        continue
      }
      if (originalTextDerivationIsCurrent(row.metadata)) {
        alreadyComplete.push(row.reference)
        continue
      }
      if (aivSourceTextProvenance(row.metadata, row.original_text).status !== 'legacy') {
        skipped.push({ id: row.id, reference: row.reference, reason: 'row already carries a sourceTextHash' })
        continue
      }
      const derived = await derive(supabase, oracle, row)
      if (!derived.ok) {
        skipped.push({ id: row.id, reference: row.reference, reason: derived.reason ?? 'no move' })
        continue
      }
      if (dry) {
        restamped.push({
          id: row.id,
          reference: row.reference,
          storedTokens: derived.marker!.storedTokens,
          oracleTokens: derived.marker!.oracleTokens,
          verdict: derived.marker!.verdict,
          translationChanged: false,
          hashStamped: false,
        })
        continue
      }
      const result = await restampRow(supabase, row, derived)
      if (result.ok && result.record) restamped.push(result.record)
      else skipped.push({ id: row.id, reference: row.reference, reason: result.error ?? 'unknown' })
    }
  }

  await Promise.all([worker(), worker(), worker(), worker()])

  console.log(`class b targets: ${set.classB.length}`)
  console.log(`restamped:       ${restamped.length}${dry ? ' (dry run)' : ''}`)
  console.log(`already complete:${alreadyComplete.length}`)
  console.log(`skipped:         ${skipped.length}`)
  const byReason: Record<string, number> = {}
  for (const entry of skipped) byReason[entry.reason] = (byReason[entry.reason] ?? 0) + 1
  for (const [reason, count] of Object.entries(byReason).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${count} × ${reason}`)
  }

  if (!dry) {
    // Prove the invariant this phase exists to protect.
    const after = await fetchRowsByIds(supabase, restamped.map((row) => row.id))
    const hashed = after.filter((row) => 'sourceTextHash' in (row.metadata ?? {}))
    const moved = after.filter((row) => {
      const marker = (row.metadata ?? {}).originalTextDerivation as OriginalTextDerivation | undefined
      return !!marker && marker.version === ORIGINAL_TEXT_DERIVATION_VERSION
    })
    console.log(`post-check: ${moved.length}/${after.length} carry a current marker; ${hashed.length} carry a hash (must be 0)`)
  }

  writeFileSync(
    RECORD_PATH.replace(/\.json$/, '-restamp.json'),
    `${JSON.stringify(
      {
        at: new Date().toISOString(),
        dry,
        class_b_targets: set.classB.length,
        restamped: restamped.length,
        already_complete: alreadyComplete.length,
        skipped,
        rows: restamped,
      },
      null,
      2,
    )}\n`,
  )
}

/* ------------------------------------------------------------------ *
 * Verify
 * ------------------------------------------------------------------ */

interface AfterReport {
  total_moved_stable: number
  moved_stable_non_target: Array<{ id: string; previous_stable: boolean }>
  metadata_moved: number
  metadata_moved_non_target: string[]
  source_moved: number
  source_moved_non_target: string[]
  volatile_only: string[]
}

async function verify(): Promise<void> {
  const set = targets()
  const before = JSON.parse(readFileSync(BEFORE_PATH, 'utf8')) as BeforeFile
  const supabase = client()
  const oracle = createSupabaseOracle()

  const targetC = new Set(set.classC.map((row) => row.id))
  const targetB = new Set(set.classB.map((row) => row.id))
  const excludedIds = new Set(set.excluded.map((row) => row.id))
  const skippedIds = new Set(set.skipped.map((row) => row.id))
  const beforeHash = new Map(Object.entries(before.rows))

  const report: AfterReport = {
    total_moved_stable: 0,
    moved_stable_non_target: [],
    metadata_moved: 0,
    metadata_moved_non_target: [],
    source_moved: 0,
    source_moved_non_target: [],
    volatile_only: [],
  }
  const current = new Map<string, CachedRow>()
  let total = 0
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(ROW_COLUMNS)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`verify page ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    for (const row of batch) {
      current.set(row.id, row)
      total += 1
      const previous = beforeHash.get(row.id)
      if (!previous) continue
      const stableMoved = stableDigest(row) !== previous.s
      const metaMoved = metadataDigest(row) !== previous.m
      const sourceMoved = sourceDigest(row) !== previous.o
      const isTarget = targetC.has(row.id) || targetB.has(row.id)
      if (stableMoved) {
        report.total_moved_stable += 1
        if (!isTarget) report.moved_stable_non_target.push({ id: row.id, previous_stable: false })
      }
      if (metaMoved) {
        report.metadata_moved += 1
        if (!isTarget) report.metadata_moved_non_target.push(row.reference)
      }
      if (sourceMoved) {
        report.source_moved += 1
        if (!isTarget) report.source_moved_non_target.push(row.reference)
      }
      if (!stableMoved && !metaMoved && !sourceMoved) {
        const volatile = VOLATILE_COLUMNS.some((key) => (row[key] ?? null) !== previous.v[key])
        if (volatile) report.volatile_only.push(row.reference)
      }
    }
    if (batch.length < PAGE) break
  }

  const counts = await Promise.all([
    supabase.from('cached_translations').select('*', { count: 'exact', head: true }),
    supabase
      .from('cached_translations')
      .select('*', { count: 'exact', head: true })
      .eq('ui_language', 'en')
      .eq('source_language', 'greek'),
    supabase
      .from('cached_translations')
      .select('*', { count: 'exact', head: true })
      .eq('source_language', 'hebrew')
      .eq('ui_language', 'en'),
  ])

  console.log('=== counts ===')
  console.log(`before snapshot: ${before.total} rows; after: ${total} rows`)
  console.log(`total ${counts[0].count} / en-greek ${counts[1].count} / hebrew-en ${counts[2].count}`)
  console.log('')
  console.log('=== no non-target row changed ===')
  console.log(`rows whose identity+prose+trust digest moved: ${report.total_moved_stable} (non-target: ${report.moved_stable_non_target.length})`)
  for (const entry of report.moved_stable_non_target.slice(0, 20)) console.log(`  ${entry.id}`)
  console.log(`rows whose metadata digest moved: ${report.metadata_moved} (non-target: ${report.metadata_moved_non_target.length})`)
  for (const reference of report.metadata_moved_non_target.slice(0, 20)) console.log(`  ${reference}`)
  console.log(`rows whose source digest moved: ${report.source_moved} (non-target: ${report.source_moved_non_target.length})`)
  for (const reference of report.source_moved_non_target.slice(0, 20)) console.log(`  ${reference}`)
  console.log(`rows where only usage_count/last_accessed moved (reader traffic): ${report.volatile_only.length}`)
  console.log('')

  console.log('=== class c ===')
  const classCRows = [...targetC].map((id) => current.get(id)).filter((row): row is CachedRow => !!row)
  const generated = classCRows.filter((row) => classCDone(row))
  const classCStillLegacy = classCRows.filter((row) => aivSourceTextProvenance(row.metadata, row.original_text).status !== 'current')
  const classCMovedSource = classCRows.filter((row) => beforeHash.get(row.id)?.o !== sourceDigest(row))
  console.log(`targets ${classCRows.length}; source moved ${classCMovedSource.length}; current hash+generated marker ${generated.length}`)
  if (classCStillLegacy.length > 0) {
    console.log(`NOT regenerated (${classCStillLegacy.length}):`)
    for (const row of classCStillLegacy) console.log(`  ${row.reference}`)
  }
  console.log('')

  console.log('=== class b ===')
  const classBRows = [...targetB].map((id) => current.get(id)).filter((row): row is CachedRow => !!row)
  const restored = classBRows.filter((row) => {
    const marker = (row.metadata ?? {}).originalTextDerivation as OriginalTextDerivation | undefined
    return !!marker && marker.version === ORIGINAL_TEXT_DERIVATION_VERSION && marker.verdict !== 'generated'
  })
  const hashedB = classBRows.filter((row) => 'sourceTextHash' in (row.metadata ?? {}))
  console.log(`targets ${classBRows.length}; restamped markers ${restored.length}; with a sourceTextHash ${hashedB.length} (must be 0)`)
  const noMarker = classBRows.filter((row) => !originalTextDerivationIsCurrent(row.metadata))
  if (noMarker.length > 0) {
    console.log(`without a current marker (${noMarker.length}):`)
    for (const row of noMarker.slice(0, 20)) console.log(`  ${row.reference}`)
  }
  console.log('')

  console.log('=== reader impact: what the silent rewrite still has to act on ===')
  let excludedRewritten: Array<{ id: string; reference: string; verdict: string }> = []
  const excludedRows = await fetchRowsByIds(supabase, [...excludedIds])
  for (const row of excludedRows) {
    if (originalTextDerivationIsCurrent(row.metadata)) continue
    const derived = await derive(supabase, oracle, row)
    if (derived.changed) {
      excludedRewritten.push({ id: row.id, reference: row.reference, verdict: derived.marker?.verdict ?? '?' })
    }
  }
  const affectedNoMarker = [...classCRows, ...classBRows].filter(
    (row) => !originalTextDerivationIsCurrent(row.metadata),
  )
  console.log(`affected rows still without a current marker: ${affectedNoMarker.length}`)
  console.log(`excluded (lexical) rows the route would still rewrite: ${excludedRewritten.length}`)
  for (const entry of excludedRewritten) console.log(`  ${entry.reference} (${entry.verdict})`)
  console.log(`total population the rewrite still acts on: ${affectedNoMarker.length + excludedRewritten.length}`)
  console.log(`skipped rows (${skippedIds.size}) stay unverifiable/unavailable: no rewrite`)
  console.log('')

  console.log('=== before/after examples ===')
  const combos = ['ל+Sp3ms', 'ל+Sp3mp', 'ב+Sp3ms', 'ל+Sp1cs', 'ב+Sp3fs', 'ל+Sp2mp', 'ב+Sp3mp', 'ל+Sp3fs']
  const examples = before.examples.filter((entry) => {
    const row = current.get(entry.id)
    return !!row && classCDone(row)
  })
  const picked: BeforeFile['examples'] = []
  for (const combo of combos) {
    const hit = examples.find(
      (entry) =>
        entry.combo.split(',').includes(combo) && !picked.some((chosen) => chosen.id === entry.id),
    )
    if (hit) picked.push(hit)
  }
  for (const entry of picked) {
    const after = current.get(entry.id)!
    console.log('')
    console.log(`--- ${entry.reference} [${entry.combo}] missing ${entry.missing.join(' ')}`)
    console.log(`before source: ${entry.original_text}`)
    console.log(`after  source: ${after.original_text}`)
    console.log(`before translit: ${entry.transliteration}`)
    console.log(`after  translit: ${after.transliteration}`)
    console.log(`before English: ${entry.translation}`)
    console.log(`after  English: ${after.translation}`)
  }

  writeFileSync(
    RECORD_PATH,
    `${JSON.stringify(
      {
        at: new Date().toISOString(),
        counts: {
          before_snapshot: before.total,
          after: total,
          total: counts[0].count,
          en_greek: counts[1].count,
          hebrew_en: counts[2].count,
        },
        class_c: {
          targets: classCRows.length,
          source_moved: classCMovedSource.length,
          current_hash_and_generated_marker: generated.length,
          not_regenerated: classCStillLegacy.map((row) => row.reference),
        },
        class_b: {
          targets: classBRows.length,
          restamped_markers: restored.length,
          with_source_text_hash: hashedB.length,
          without_current_marker: noMarker.map((row) => row.reference),
        },
        no_non_target_change: {
          stable_moved: report.total_moved_stable,
          stable_moved_non_target: report.moved_stable_non_target,
          metadata_moved: report.metadata_moved,
          metadata_moved_non_target: report.metadata_moved_non_target,
          source_moved: report.source_moved,
          source_moved_non_target: report.source_moved_non_target,
          volatile_only: report.volatile_only,
        },
        reader_impact: {
          affected_without_marker: affectedNoMarker.map((row) => row.reference),
          excluded_rewritten: excludedRewritten,
        },
      },
      null,
      2,
    )}\n`,
  )
  console.log('')
  console.log(`record: ${RECORD_PATH}`)
}

/* ------------------------------------------------------------------ */

async function main(): Promise<void> {
  if (arg('plan') !== null) return plan()
  if (arg('snapshot') !== null) return snapshot()
  if (arg('regenerate') !== null) return regenerate()
  if (arg('restamp') !== null) return restamp()
  if (arg('verify') !== null) return verify()
  throw new Error('one of --plan, --snapshot, --regenerate, --restamp or --verify is required')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
