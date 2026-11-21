/**
 * Close the AIV verification-coverage gap.
 *
 * The 2026-11-21 audits left 21,345 `cached_translations` rows with no stored
 * ledger. Verification is a deterministic check against the occurrence index,
 * so covering them costs zero model calls. This script measures a stratified
 * sample first (`--mode=sample` / `--mode=dry`), and only writes after the
 * operator has seen the distribution (`--mode=run`).
 *
 * It is not a new grading path. It imports the same `verifyAivTranslation`,
 * the same `createSupabaseOracle`, and the same
 * `public.regrade_cached_translation` RPC the settled `aiv-12-regrade.ts`
 * path uses. What it adds is batching with a resumable JSON state file, a
 * contradiction tripwire, and a streaming prose digest so a 21k-row metadata
 * write can prove it moved no prose.
 *
 * Usage
 *   tsx scripts/aiv-20-coverage.ts --mode=sample --n=1000 --out=/tmp/aiv-20-sample.json
 *   tsx scripts/aiv-20-coverage.ts --mode=dry --ids-file=/tmp/aiv-20-sample-ids.json --out=/tmp/aiv-20-dry.json
 *   tsx scripts/aiv-20-coverage.ts --mode=run --state=/tmp/aiv-20-state.json \
 *     --json=docs/audits/2026-11-22-aiv-20-coverage.json --batch-size=200 --max-batches=5
 *
 * Write mode never writes prose: `regrade_cached_translation` computes
 * `metadata || {verification}` and `updated_at` under the row lock, and no
 * prose column appears in its statement.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { BIBLE_BOOKS } from '../lib/constants/books'
import { verseLanguage, type StudyLanguage } from '../lib/bible/verse-language'
import {
  VERIFIER_VERSION,
  createSupabaseOracle,
  reportIsCurrent,
  verifyAivTranslation,
} from '../lib/verification'
import { gradeOf, stableStringify, type RowGrade } from './lib/aiv-regrade'
import {
  combineDigests,
  metadataDigest,
  proseDigest,
  type ProseColumns,
} from './lib/cached-prose-digest'

function loadEnvFile(): void {
  const text = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

loadEnvFile()

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing from .env.local')

/** Zero-spend rail: any provider request fails the run instead of billing it. */
const MODEL_HOSTS =
  /api\.deepseek\.com|api\.openai\.com|anthropic\.com|api\.mistral\.ai|generativelanguage\.googleapis\.com/
const realFetch = globalThis.fetch
let modelRequests = 0
globalThis.fetch = ((input: any, init?: any) => {
  const target = typeof input === 'string' ? input : input?.url ?? String(input)
  if (MODEL_HOSTS.test(target)) {
    modelRequests += 1
    throw new Error(`refused a model request to ${target}; re-grading may not generate`)
  }
  return realFetch(input, init)
}) as typeof fetch

const PAGE = 500
const ID_PAGE = 100

const COLUMNS =
  'id,reference,original_text,transliteration,translation,insights,word_studies,metadata,source_language,ui_language,translation_style,generation_mode'

interface StoredRow extends ProseColumns {
  metadata: Record<string, unknown> | null
}

interface UncoveredRow {
  id: string
  reference: string
  source_language: string
}

/* ------------------------------------------------------------------ *
 * Book strata
 *
 * The six named in the brief do not cover the historical books or Acts, so
 * `history` is a seventh stratum rather than forcing Joshua next to Isaiah.
 * Daniel is `apocalyptic` and Lamentations is `wisdom` (Ketuvim), which is
 * stated in the report so the grouping is auditable.
 * ------------------------------------------------------------------ */
const BOOK_TYPE_GROUPS: ReadonlyArray<[string, ReadonlyArray<string>]> = [
  [
    'torah', ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy']],
    [
      'history',
      [
        'Joshua',
        'Judges',
        'Ruth',
        '1 Samuel',
        '2 Samuel',
        '1 Kings',
        '2 Kings',
        '1 Chronicles',
        '2 Chronicles',
        'Ezra',
        'Nehemiah',
        'Esther',
        'Acts',
      ],
    ],
    [
      'wisdom',
      ['Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Songs', 'Song Of Songs', 'Lamentations'],
    ],
    [
      'prophets',
      [
        'Isaiah',
        'Jeremiah',
        'Ezekiel',
        'Hosea',
        'Joel',
        'Amos',
        'Obadiah',
        'Jonah',
        'Micah',
        'Nahum',
        'Habakkuk',
        'Zephaniah',
        'Haggai',
        'Zechariah',
        'Malachi',
      ],
    ],
    ['gospels', ['Matthew', 'Mark', 'Luke', 'John']],
    [
      'epistles',
      [
        'Romans',
        '1 Corinthians',
        '2 Corinthians',
        'Galatians',
        'Ephesians',
        'Philippians',
        'Colossians',
        '1 Thessalonians',
        '2 Thessalonians',
        '1 Timothy',
        '2 Timothy',
        'Titus',
        'Philemon',
        'Hebrews',
        'James',
        '1 Peter',
        '2 Peter',
        '1 John',
        '2 John',
        '3 John',
        'Jude',
      ],
    ],
    ['apocalyptic', ['Daniel', 'Revelation']],
]

const BOOK_TYPE: ReadonlyMap<string, string> = new Map(
  BOOK_TYPE_GROUPS.flatMap(([type, books]) => books.map((book) => [book, type] as const)),
)

const TESTAMENT: ReadonlyMap<string, 'old' | 'new'> = new Map(
  BIBLE_BOOKS.map((book) => [book.name, book.testament]),
)

interface ParsedReference {
  book: string
  chapter: number
  verse: number
}

function parseReference(reference: string): ParsedReference | null {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isFinite(chapter) || !Number.isFinite(verse)) return null
  return { book: match[1], chapter, verse }
}

function stratumOf(reference: string): {
  language: StudyLanguage
  testament: 'old' | 'new'
  bookType: string
} | null {
  const parsed = parseReference(reference)
  if (!parsed) return null
  const language = verseLanguage(reference)
  const testament = TESTAMENT.get(parsed.book) ?? (language === 'greek' ? 'new' : 'old')
  const bookType = BOOK_TYPE.get(parsed.book) ?? 'unknown'
  return { language, testament, bookType }
}

function stratumKey(reference: string): string | null {
  const stratum = stratumOf(reference)
  return stratum ? `${stratum.language}|${stratum.testament}|${stratum.bookType}` : null
}

/* ------------------------------------------------------------------ *
 * Tiny helpers
 * ------------------------------------------------------------------ */

function tally(values: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]))
}

function sumCounts(target: Record<string, number>, add: Record<string, number>): void {
  for (const [key, value] of Object.entries(add)) target[key] = (target[key] ?? 0) + value
}

function reportOf(metadata: unknown): Record<string, any> | null {
  if (!metadata || typeof metadata !== 'object') return null
  const report = (metadata as { verification?: unknown }).verification
  return report && typeof report === 'object' ? (report as Record<string, any>) : null
}

function hasLedger(metadata: unknown): boolean {
  const report = reportOf(metadata)
  return Boolean(report && report.ledger && typeof report.ledger === 'object')
}

function proseOf(row: StoredRow): string {
  return stableStringify({
    original_text: row.original_text ?? '',
    transliteration: row.transliteration ?? '',
    translation: row.translation ?? '',
    insights: row.insights ?? null,
    word_studies: row.word_studies ?? null,
  })
}

async function mapWithConcurrency<T, R>(
  items: ReadonlyArray<T>,
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= items.length) return
      results[index] = await fn(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, () => worker()))
  return results
}

/** Deterministic sample ordering: SHA-256 of `seed:id`, compared as hex. */
function seededKey(seed: string, id: string): string {
  return createHash('sha256').update(`${seed}:${id}`).digest('hex')
}

/* ------------------------------------------------------------------ *
 * Reads
 * ------------------------------------------------------------------ */

async function fetchUncovered(client: any): Promise<UncoveredRow[]> {
  const rows: UncoveredRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select('id,reference,source_language')
      .is('metadata->verification->ledger', null)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`uncovered page ${from}: ${error.message}`)
    rows.push(...((data ?? []) as UncoveredRow[]))
    if (!data || data.length < PAGE) break
  }
  return rows
}

async function fetchByIds(client: any, ids: ReadonlyArray<string>): Promise<StoredRow[]> {
  const rows: StoredRow[] = []
  for (let index = 0; index < ids.length; index += ID_PAGE) {
    const batch = ids.slice(index, index + ID_PAGE)
    const { data, error } = await client.from('cached_translations').select(COLUMNS).in('id', batch)
    if (error) throw new Error(`id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as StoredRow[]))
  }
  return rows
}

/** Streaming whole-table digest: identity+prose and metadata, without holding prose. */
async function streamDigest(client: any): Promise<{
  rows: number
  prose: string
  metadata: string
  proseById: Record<string, string>
  metadataById: Record<string, string>
}> {
  const proseById = new Map<string, string>()
  const metadataById = new Map<string, string>()
  let rows = 0
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(COLUMNS)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`snapshot page ${from}: ${error.message}`)
    const page = (data ?? []) as StoredRow[]
    for (const row of page) {
      proseById.set(row.id, proseDigest(row))
      metadataById.set(row.id, metadataDigest(row.metadata))
    }
    rows += page.length
    if (page.length < PAGE) break
  }
  return {
    rows,
    prose: combineDigests(proseById),
    metadata: combineDigests(metadataById),
    proseById: Object.fromEntries(proseById),
    metadataById: Object.fromEntries(metadataById),
  }
}

/* ------------------------------------------------------------------ *
 * Sample mode
 * ------------------------------------------------------------------ */

interface SampleOutput {
  seed: string
  verifier: string
  population: { uncovered: number; parseable: number; unparseable: number }
  target: number
  strata: Array<{ key: string; population: number; sampled: number }>
  unparseable_ids: string[]
  ids: string[]
  sample: Array<{ id: string; reference: string; stratum: string }>
}

function allocate(sizes: ReadonlyMap<string, number>, target: number, minEach: number): Map<string, number> {
  const population = [...sizes.values()].reduce((sum, value) => sum + value, 0)
  const allocation = new Map<string, number>()
  let assigned = 0
  for (const [key, size] of sizes) {
    const base = Math.max(minEach, Math.floor((target * size) / population))
    const value = Math.min(size, base)
    allocation.set(key, value)
    assigned += value
  }
  // Trim when the floors pushed the total over the target.
  while (assigned > target) {
    const candidates = [...allocation.entries()]
      .filter(([key, value]) => value > Math.min(minEach, sizes.get(key)!))
      .sort((a, b) => b[1] - a[1])
    if (candidates.length === 0) break
    const [key, value] = candidates[0]
    allocation.set(key, value - 1)
    assigned -= 1
  }
  // Add remainder to the largest fractional shares that still have room.
  const remainders = [...sizes.entries()]
    .map(([key, size]) => {
      const exact = (target * size) / population
      return { key, fraction: exact - Math.floor(exact), size }
    })
    .sort((a, b) => b.fraction - a.fraction)
  let cursor = 0
  while (assigned < target) {
    let placed = false
    for (let step = 0; step < remainders.length; step += 1) {
      const { key, size } = remainders[(cursor + step) % remainders.length]
      const current = allocation.get(key) ?? 0
      if (current < size) {
        allocation.set(key, current + 1)
        assigned += 1
        placed = true
        if (assigned >= target) break
      }
    }
    if (!placed) break
    cursor = (cursor + 1) % remainders.length
  }
  return allocation
}

async function sampleMode(client: any, target: number, seed: string): Promise<SampleOutput> {
  const uncovered = await fetchUncovered(client)
  const parseable: UncoveredRow[] = []
  const unparseable: string[] = []
  for (const row of uncovered) {
    if (parseReference(row.reference)) parseable.push(row)
    else unparseable.push(row.id)
  }
  const byStratum = new Map<string, UncoveredRow[]>()
  for (const row of parseable) {
    const key = stratumKey(row.reference)!
    const list = byStratum.get(key) ?? []
    list.push(row)
    byStratum.set(key, list)
  }
  const sizes = new Map([...byStratum.entries()].map(([key, list]) => [key, list.length]))
  const allocation = allocate(sizes, target, 5)
  const ids: string[] = []
  const sample: SampleOutput['sample'] = []
  for (const [key, list] of [...byStratum.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const take = allocation.get(key) ?? 0
    const chosen = [...list]
      .sort((a, b) => seededKey(seed, a.id).localeCompare(seededKey(seed, b.id)))
      .slice(0, take)
    for (const row of chosen) {
      ids.push(row.id)
      sample.push({ id: row.id, reference: row.reference, stratum: key })
    }
  }
  return {
    seed,
    verifier: VERIFIER_VERSION,
    population: { uncovered: uncovered.length, parseable: parseable.length, unparseable: unparseable.length },
    target,
    strata: [...byStratum.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, list]) => ({ key, population: list.length, sampled: allocation.get(key) ?? 0 })),
    unparseable_ids: unparseable,
    ids,
    sample,
  }
}

/* ------------------------------------------------------------------ *
 * Compute one row
 * ------------------------------------------------------------------ */

interface ComputedRow {
  row: StoredRow
  report: Record<string, unknown>
  before: RowGrade
  after: RowGrade
}

async function computeRow(client: any, oracle: any, row: StoredRow): Promise<ComputedRow> {
  const language = verseLanguage(row.reference)
  const parsed = parseReference(row.reference)
  if (!parsed) throw new Error(`unparsable reference ${row.reference}`)
  const evidence = await oracle.verse(parsed.book, parsed.chapter, parsed.verse, language)
  if (!evidence) throw new Error(`${row.reference}: the oracle returned no rows`)
  const chapterLastVerse = await oracle.chapterLastVerse(parsed.book, parsed.chapter, language)
  const stored = reportOf(row.metadata)
  const outcome = await verifyAivTranslation({
    payload: {
      translation: row.translation ?? '',
      ...(Array.isArray(row.insights) ? { insights: row.insights as string[] } : {}),
      ...(Array.isArray(row.word_studies) ? { wordStudies: row.word_studies as any[] } : {}),
    },
    reference: row.reference,
    language,
    tokens: evidence.tokens,
    chapterLastVerse,
    oracle,
    origin: 'cache-recheck',
    ...(row.original_text ? { suppliedText: row.original_text } : {}),
    ...(stored
      ? {
          prior: {
            ...(Array.isArray(stored.stripped) ? { stripped: stored.stripped } : {}),
            ...(Array.isArray(stored.annotations) ? { annotations: stored.annotations } : {}),
            ...(typeof stored.verifierVersion === 'string'
              ? { verifierVersion: stored.verifierVersion }
              : {}),
          },
        }
      : {}),
  })
  const report = outcome.report as unknown as Record<string, unknown>
  return { row, report, before: gradeOf(stored), after: gradeOf(report) }
}

/* ------------------------------------------------------------------ *
 * Dry mode
 * ------------------------------------------------------------------ */

interface DryOutput {
  mode: 'dry'
  verifier: string
  ids_requested: number
  rows_found: number
  computed: number
  failures: Array<{ id: string; reference: string; error: string }>
  before: Record<string, number>
  after: Record<string, number>
  by_stratum: Record<string, { computed: number; grades: Record<string, number> }>
  rows: Array<{
    id: string
    reference: string
    language: string
    testament: string
    book_type: string
    before: string
    after: string
    contradicted_notes?: Array<{ field: string; class: string; note: string }>
  }>
  model_requests_attempted: number
}

function loadIds(path: string): string[] {
  const parsed = JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8')) as
    | Array<string | { id: string }>
    | { ids: Array<string | { id: string }> }
  const raw = Array.isArray(parsed) ? parsed : parsed.ids
  if (!Array.isArray(raw)) throw new Error(`${path}: expected an array or an object with an ids array`)
  return raw.map((entry) => (typeof entry === 'string' ? entry : entry.id))
}

async function dryMode(client: any, oracle: any, ids: string[], concurrency: number): Promise<DryOutput> {
  const rows = await fetchByIds(client, ids)
  const found = new Map(rows.map((row) => [row.id, row]))
  const failures: DryOutput['failures'] = []
  const computed: ComputedRow[] = []
  await mapWithConcurrency(ids, concurrency, async (id) => {
    const row = found.get(id)
    if (!row) {
      failures.push({ id, reference: '(missing)', error: 'row not found' })
      return
    }
    try {
      computed.push(await computeRow(client, oracle, row))
    } catch (error) {
      failures.push({
        id,
        reference: row.reference,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  })
  computed.sort((a, b) => a.row.reference.localeCompare(b.row.reference))
  const byStratum: DryOutput['by_stratum'] = {}
  for (const entry of computed) {
    const key = stratumKey(entry.row.reference) ?? 'unknown'
    const bucket = byStratum[key] ?? { computed: 0, grades: {} }
    bucket.computed += 1
    bucket.grades[entry.after] = (bucket.grades[entry.after] ?? 0) + 1
    byStratum[key] = bucket
  }
  return {
    mode: 'dry',
    verifier: VERIFIER_VERSION,
    ids_requested: ids.length,
    rows_found: rows.length,
    computed: computed.length,
    failures,
    before: tally(computed.map((entry) => entry.before)),
    after: tally(computed.map((entry) => entry.after)),
    by_stratum: byStratum,
    rows: computed.map((entry) => {
      const stratum = stratumOf(entry.row.reference)
      const annotations = Array.isArray(entry.report.annotations)
        ? (entry.report.annotations as Array<Record<string, unknown>>)
        : []
      return {
        id: entry.row.id,
        reference: entry.row.reference,
        language: stratum?.language ?? 'unknown',
        testament: stratum?.testament ?? 'unknown',
        book_type: stratum?.bookType ?? 'unknown',
        before: entry.before,
        after: entry.after,
        ...(entry.after === 'contradicted'
          ? {
              contradicted_notes: annotations
                .filter((annotation) => annotation.historical !== true)
                .map((annotation) => ({
                  field: String(annotation.field ?? ''),
                  class: String(annotation.class ?? ''),
                  note: String(annotation.note ?? ''),
                })),
            }
          : {}),
      }
    }),
    model_requests_attempted: modelRequests,
  }
}

/* ------------------------------------------------------------------ *
 * Run mode
 * ------------------------------------------------------------------ */

interface BatchRecord {
  index: number
  ids: string[]
  computed: number
  written: number
  written_ids: string[]
  already_current: number
  failures: Array<{ id: string; reference: string; error: string }>
  grades: Record<string, number>
  completed_at: string
}

interface RunState {
  mode: 'run'
  verifier: string
  started_at: string
  updated_at: string
  population: { uncovered: number; parseable: number; unparseable: number }
  ids: string[]
  unparseable_ids: string[]
  batch_size: number
  batches: BatchRecord[]
  completed_batches: number[]
  totals: {
    computed: number
    written: number
    already_current: number
    failed: number
    grades: Record<string, number>
  }
  stopped: { reason: string; at_batch: number; cumulative: Record<string, number> } | null
  before_digest_path: string
  before: { rows: number; prose: string; metadata: string } | null
}

function emptyTotals(): RunState['totals'] {
  return { computed: 0, written: 0, already_current: 0, failed: 0, grades: {} }
}

function newState(
  population: RunState['population'],
  ids: string[],
  unparseableIds: string[],
  batchSize: number,
  beforeDigestPath: string,
): RunState {
  return {
    mode: 'run',
    verifier: VERIFIER_VERSION,
    started_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    population,
    ids,
    unparseable_ids: unparseableIds,
    batch_size: batchSize,
    batches: [],
    completed_batches: [],
    totals: emptyTotals(),
    stopped: null,
    before_digest_path: beforeDigestPath,
    before: null,
  }
}

function gradeCounts(entries: ReadonlyArray<ComputedRow>): Record<string, number> {
  return tally(entries.map((entry) => entry.after))
}

function contradictionRate(grades: Record<string, number>): number {
  const total = Object.values(grades).reduce((sum, value) => sum + value, 0)
  return total === 0 ? 0 : (grades.contradicted ?? 0) / total
}

async function runMode(
  client: any,
  oracle: any,
  options: {
    statePath: string
    jsonPath: string | null
    batchSize: number
    maxBatches: number
    concurrency: number
    sampleRate: number
    maxContradictedRate: number
    expectedProse: string | null
    expectedRows: number | null
  },
): Promise<void> {
  let state: RunState
  const beforePath = resolve('/tmp/aiv-20-before-digests.json')
  if (existsSync(options.statePath)) {
    state = JSON.parse(readFileSync(options.statePath, 'utf8')) as RunState
    if (state.verifier !== VERIFIER_VERSION) {
      throw new Error(`state file is ${state.verifier}, current verifier is ${VERIFIER_VERSION}`)
    }
    console.log(`resuming state: ${state.completed_batches.length}/${Math.ceil(state.ids.length / state.batch_size)} batches complete`)
  } else {
    const uncovered = await fetchUncovered(client)
    const ids: string[] = []
    const unparseable: string[] = []
    for (const row of uncovered) {
      if (parseReference(row.reference)) ids.push(row.id)
      else unparseable.push(row.id)
    }
    console.log(`initialising: ${uncovered.length} uncovered, ${ids.length} parseable, ${unparseable.length} unparseable`)
    console.log('taking the before snapshot (whole table)')
    const before = await streamDigest(client)
    if (options.expectedRows !== null && before.rows !== options.expectedRows) {
      throw new Error(`before snapshot has ${before.rows} rows, expected ${options.expectedRows}; refusing to write`)
    }
    if (options.expectedProse && before.prose !== options.expectedProse) {
      throw new Error(
        `before prose digest ${before.prose} does not match the baseline ${options.expectedProse}; refusing to write`,
      )
    }
    writeFileSync(
      beforePath,
      `${JSON.stringify({ rows: before.rows, prose: before.prose, metadata: before.metadata, proseById: before.proseById, metadataById: before.metadataById })}\n`,
    )
    state = newState(
      { uncovered: uncovered.length, parseable: ids.length, unparseable: unparseable.length },
      ids,
      unparseable,
      options.batchSize,
      beforePath,
    )
    state.before = { rows: before.rows, prose: before.prose, metadata: before.metadata }
    writeFileSync(options.statePath, `${JSON.stringify(state, null, 2)}\n`)
    console.log(`before: rows ${before.rows}, prose ${before.prose}`)
  }

  const totalBatches = Math.ceil(state.ids.length / state.batch_size)
  const completed = new Set(state.completed_batches)
  let ran = 0
  for (let index = 0; index < totalBatches; index += 1) {
    if (completed.has(index)) continue
    if (ran >= options.maxBatches) break
    if (state.stopped) break
    ran += 1
    const batchIds = state.ids.slice(index * state.batch_size, (index + 1) * state.batch_size)
    console.log(`\nbatch ${index + 1}/${totalBatches}: ${batchIds.length} ids`)
    const batchStart = Date.now()
    const rows = await fetchByIds(client, batchIds)
    const byId = new Map(rows.map((row) => [row.id, row]))
    const missing = batchIds.filter((id) => !byId.has(id))
    if (missing.length > 0) {
      console.log(`  ${missing.length} id(s) no longer exist; recording as failures`)
    }

    const current: StoredRow[] = []
    const computedRows: ComputedRow[] = []
    const failures: BatchRecord['failures'] = missing.map((id) => ({
      id,
      reference: '(missing)',
      error: 'row not found',
    }))
    await mapWithConcurrency(batchIds, options.concurrency, async (id) => {
      const row = byId.get(id)
      if (!row) return
      const stored = reportOf(row.metadata)
      if (reportIsCurrent(stored) && hasLedger(row.metadata)) {
        current.push(row)
        return
      }
      try {
        computedRows.push(await computeRow(client, oracle, row))
      } catch (error) {
        failures.push({
          id,
          reference: row.reference,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    })

    // Validate prose for the writable set in ONE read before writing anything.
    // A concurrent writer that changed the payload makes the computed report
    // stale; that batch stops rather than stamping it.
    let writable = computedRows
    if (writable.length > 0) {
      const fresh = await fetchByIds(client, writable.map((entry) => entry.row.id))
      const freshById = new Map(fresh.map((row) => [row.id, row]))
      const moved = writable.filter((entry) => {
        const now = freshById.get(entry.row.id)
        return !now || proseOf(now) !== proseOf(entry.row)
      })
      if (moved.length > 0) {
        const names = moved.slice(0, 5).map((entry) => entry.row.reference).join(', ')
        throw new Error(
          `${moved.length} row(s) changed prose between compute and write (${names}); refusing to stamp stale reports`,
        )
      }
    }

    const written: string[] = []
    await mapWithConcurrency(writable, 4, async (entry) => {
      const { data, error } = await client.rpc('regrade_cached_translation', {
        p_id: entry.row.id,
        p_report: entry.report,
      })
      if (error) throw new Error(`${entry.row.reference}: write failed: ${error.message}`)
      if (Number(data) !== 1) throw new Error(`${entry.row.reference}: row was not updated`)
      written.push(entry.row.id)
    })

    const grades = gradeCounts(computedRows)
    const record: BatchRecord = {
      index,
      ids: batchIds,
      computed: computedRows.length,
      written: written.length,
      written_ids: [...written].sort(),
      already_current: current.length,
      failures,
      grades,
      completed_at: new Date().toISOString(),
    }
    state.batches.push(record)
    state.completed_batches.push(index)
    state.totals.computed += computedRows.length
    state.totals.written += written.length
    state.totals.already_current += current.length
    state.totals.failed += failures.length
    sumCounts(state.totals.grades, grades)
    state.updated_at = new Date().toISOString()
    writeFileSync(options.statePath, `${JSON.stringify(state, null, 2)}\n`)

    const seconds = ((Date.now() - batchStart) / 1000).toFixed(1)
    console.log(
      `  computed ${computedRows.length}, written ${written.length}, already current ${current.length}, failed ${failures.length} (${seconds}s)`,
    )
    console.log(`  batch grades: ${JSON.stringify(grades)}`)
    console.log(`  running grades: ${JSON.stringify(state.totals.grades)}`)

    const cumulativeRate = contradictionRate(state.totals.grades)
    const computedTotal = state.totals.computed
    if (computedTotal >= 500 && cumulativeRate > options.maxContradictedRate) {
      state.stopped = {
        reason:
          `cumulative contradicted rate ${(cumulativeRate * 100).toFixed(2)}% exceeds ` +
          `the ${(options.maxContradictedRate * 100).toFixed(1)}% tripwire ` +
          `(sample rate ${(options.sampleRate * 100).toFixed(2)}%)`,
        at_batch: index,
        cumulative: { ...state.totals.grades },
      }
      writeFileSync(options.statePath, `${JSON.stringify(state, null, 2)}\n`)
      console.log(`STOPPED: ${state.stopped.reason}`)
      break
    }
    if (
      computedTotal >= 500 &&
      cumulativeRate > Math.max(options.sampleRate * 2, options.sampleRate + 0.02)
    ) {
      console.log(
        `  WARNING: cumulative rate ${(cumulativeRate * 100).toFixed(2)}% is far above the sample ` +
          `${(options.sampleRate * 100).toFixed(2)}%; the rate tripwire is ${(options.maxContradictedRate * 100).toFixed(1)}%`,
      )
    }
  }

  const allComplete = state.completed_batches.length >= totalBatches
  if (!allComplete) {
    console.log(`\nprogress: ${state.completed_batches.length}/${totalBatches} batches complete; rerun to continue`)
    if (options.jsonPath) writeFileSync(options.jsonPath, `${JSON.stringify({ ...state, complete: false }, null, 2)}\n`)
    console.log(`record: ${options.jsonPath ?? '(not written)'}`)
    return
  }

  console.log('\nall batches complete; taking the after snapshot (whole table)')
  const beforeFile = JSON.parse(readFileSync(state.before_digest_path, 'utf8')) as {
    rows: number
    prose: string
    metadata: string
    proseById: Record<string, string>
    metadataById: Record<string, string>
  }
  const after = await streamDigest(client)
  const proseMoved: string[] = []
  const metadataMoved: string[] = []
  for (const [id, hash] of Object.entries(beforeFile.proseById)) {
    const next = after.proseById[id]
    if (next === undefined) continue
    if (next !== hash) proseMoved.push(id)
  }
  for (const [id, hash] of Object.entries(beforeFile.metadataById)) {
    const next = after.metadataById[id]
    if (next === undefined) continue
    if (next !== hash) metadataMoved.push(id)
  }
  // Only rows actually written should move metadata; a batch can contain a row
  // recorded `already_current`, which must not move.
  const writtenIds = new Set(state.batches.flatMap((batch) => batch.written_ids ?? []))
  const movedOutside = metadataMoved.filter((id) => !writtenIds.has(id))
  const summary = {
    ...state,
    complete: true,
    finished_at: new Date().toISOString(),
    after: { rows: after.rows, prose: after.prose, metadata: after.metadata },
    proof: {
      rows_before: beforeFile.rows,
      rows_after: after.rows,
      prose_before: beforeFile.prose,
      prose_after: after.prose,
      prose_equal: beforeFile.prose === after.prose,
      metadata_before: beforeFile.metadata,
      metadata_after: after.metadata,
      metadata_equal: beforeFile.metadata === after.metadata,
      prose_moved: proseMoved,
      metadata_moved: metadataMoved,
      metadata_moved_outside_written_batches: movedOutside,
    },
    model_requests_attempted: modelRequests,
  }
  if (options.jsonPath) writeFileSync(options.jsonPath, `${JSON.stringify(summary, null, 2)}\n`)
  console.log(`rows before/after: ${beforeFile.rows}/${after.rows}`)
  console.log(`prose before: ${beforeFile.prose}`)
  console.log(`prose after:  ${after.prose}`)
  console.log(`prose moved rows: ${proseMoved.length}`)
  console.log(`metadata moved rows: ${metadataMoved.length}`)
  console.log(`metadata moved outside written batches: ${movedOutside.length}`)
  console.log(`model requests attempted: ${modelRequests}`)
  console.log(`record: ${options.jsonPath ?? '(not written)'}`)
}

/* ------------------------------------------------------------------ *
 * CLI
 * ------------------------------------------------------------------ */

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }

  const mode = flag('mode') || 'sample'
  const client = createClient(url!, serviceKey!, { auth: { persistSession: false } })
  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')

  if (mode === 'sample') {
    const n = Number(flag('n') || 1000)
    const seed = flag('seed') || 'aiv-20-2026-11-22'
    const out = flag('out') || '/tmp/aiv-20-sample.json'
    const result = await sampleMode(client, n, seed)
    writeFileSync(resolve(process.cwd(), out), `${JSON.stringify(result, null, 2)}\n`)
    console.log(`population: ${JSON.stringify(result.population)}`)
    for (const stratum of result.strata) {
      console.log(`  ${stratum.key.padEnd(34)} ${String(stratum.population).padStart(6)} -> ${stratum.sampled}`)
    }
    console.log(`sample: ${result.ids.length} ids -> ${out}`)
    return
  }

  if (mode === 'dry') {
    const idsFlag = flag('ids-file')
    if (!idsFlag) throw new Error('--mode=dry requires --ids-file')
    const ids = loadIds(idsFlag)
    const out = flag('out') || '/tmp/aiv-20-dry.json'
    const concurrency = Math.max(1, Number(flag('concurrency') || 8))
    console.log(`dry: ${ids.length} ids, verifier ${VERIFIER_VERSION}`)
    const result = await dryMode(client, oracle, ids, concurrency)
    writeFileSync(resolve(process.cwd(), out), `${JSON.stringify(result, null, 2)}\n`)
    console.log(`computed: ${result.computed}; failures: ${result.failures.length}`)
    console.log(`before: ${JSON.stringify(result.before)}`)
    console.log(`after:  ${JSON.stringify(result.after)}`)
    for (const [key, bucket] of Object.entries(result.by_stratum).sort()) {
      console.log(`  ${key.padEnd(34)} ${JSON.stringify(bucket.grades)}`)
    }
    console.log(`model requests attempted: ${result.model_requests_attempted}`)
    console.log(`record: ${out}`)
    return
  }

  if (mode === 'run') {
    const stateFlag = flag('state')
    if (!stateFlag) throw new Error('--mode=run requires --state')
    const jsonFlag = flag('json')
    if (!jsonFlag) throw new Error('--mode=run requires --json=<audit record>')
    await runMode(client, oracle, {
      statePath: resolve(process.cwd(), stateFlag),
      jsonPath: resolve(process.cwd(), jsonFlag),
      batchSize: Math.max(1, Number(flag('batch-size') || 200)),
      maxBatches: flag('max-batches') ? Number(flag('max-batches')) : Infinity,
      concurrency: Math.max(1, Number(flag('concurrency') || 8)),
      sampleRate: Number(flag('sample-rate') || 0),
      maxContradictedRate: Number(flag('max-contradicted-rate') || 0.05),
      expectedProse: flag('expected-prose') || null,
      expectedRows: flag('expected-rows') ? Number(flag('expected-rows')) : null,
    })
    return
  }

  throw new Error(`unknown --mode=${mode}`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error))
  process.exit(1)
})
