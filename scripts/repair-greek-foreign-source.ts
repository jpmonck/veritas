/**
 * Repair `cached_translations.original_text` and `transliteration` for the
 * English Greek rows that the 2026-11-15 source repair (1107e4b) deliberately
 * left alone because their stored text is not their own verse.
 *
 * This job owns exactly two columns: `original_text` and `transliteration`.
 * Every other column (translation, insights, word_studies, metadata, trust
 * fields) is hashed before and after and must not move.
 *
 * The population is the live re-classification, not a hard-coded id list: a row
 * is written only when its stored text is classified `foreign-tokens` by the
 * same rules `scripts/repair-greek-original-text.ts` used, and only when
 * `greek_occurrences` (text_base = 'na') proves a complete 1..N position run
 * for its coordinate. `sourceTextHash`-carrying rows are excluded by
 * construction: the four classes that survive the 2026-11-15 repair are the
 * only rows without that stamp in the English Greek population.
 *
 * Mechanism:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-greek-foreign-source.ts --snapshot \
 *       --out=docs/audits/2026-11-16-greek-foreign-source-backup.json
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-greek-foreign-source.ts --stage \
 *       --snapshot=docs/audits/2026-11-16-greek-foreign-source-backup.json
 *   -- then one statement through Supabase MCP execute_sql:
 *     update public.cached_translations c
 *        set original_text = p.derived_text,
 *            transliteration = p.derived_transliteration
 *       from public._greek_foreign_source_plan p
 *      where c.id = p.id
 *        and (c.original_text is distinct from p.derived_text
 *             or c.transliteration is distinct from p.derived_transliteration);
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-greek-foreign-source.ts --verify \
 *       --snapshot=docs/audits/2026-11-16-greek-foreign-source-backup.json
 *
 * The staging write is a bulk upsert of (id, derived_text,
 * derived_transliteration) only, into a transient table, so a partial run
 * cannot corrupt a cached row. The single `update ... from` is guarded by
 * `is distinct from`, so a second run updates 0 rows.
 */
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { assessOccurrenceCoverage } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates, storedOccurrenceVerses } from '../lib/bible/occurrence-coordinates'
import { verseLanguage } from '../lib/bible/verse-language'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import * as bookHelpers from '../utils/book-helpers'

const CACHE_TABLE = 'cached_translations'
const OCCURRENCE_TABLE = 'greek_occurrences'
const PAGE = 1_000
const STAGE_BATCH = 500
const STAGING_TABLE = '_greek_foreign_source_plan'
const REQUEST_TIMEOUT_MS = 20_000
const STAGE_ATTEMPTS = 3

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,confidence,confidence_breakdown,metadata,usage_count,last_accessed,created_at,updated_at'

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
  created_at: string | null
  updated_at: string | null
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  position: number | null
  form: string | null
  greek_words: { transliteration: string | null } | { transliteration: string | null }[] | null
}

interface Derived {
  text: string
  transliteration: string
  forms: number
  problem: 'unmapped' | 'oracle-incomplete' | null
  detail: string
}

interface Plan {
  row: CachedRow
  reference: string
  classification: string
  storedTokens: number
  derivedText: string
  derivedTransliteration: string
  derivedTokens: number
  otherHash: string
  hasSourceTextHash: boolean
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function boundedClient(url: string, key: string) {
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

function splitTokens(text: string | null | undefined): string[] {
  const value = (text ?? '').trim()
  return value.length === 0 ? [] : value.split(/\s+/).filter(Boolean)
}

function folded(text: string | null | undefined): string[] {
  return splitTokens(text).map((token) => foldOriginalTextToken(token, 'greek'))
}

function countsOf(items: ReadonlyArray<string>): Map<string, number> {
  const map = new Map<string, number>()
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1)
  return map
}

function missingCount(stored: ReadonlyArray<string>, derived: ReadonlyArray<string>): number {
  const available = countsOf(derived)
  let missing = 0
  for (const token of stored) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) missing += 1
    else available.set(token, remaining - 1)
  }
  return missing
}

function extraCount(stored: ReadonlyArray<string>, derived: ReadonlyArray<string>): number {
  return missingCount(derived, stored)
}

function arraysEqual(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/** Hash every column this job must not write. */
function otherColumnsHash(row: CachedRow): string {
  return sha256(
    JSON.stringify({
      id: row.id,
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
      metadata: row.metadata,
      usage_count: row.usage_count,
      last_accessed: row.last_accessed,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }),
  )
}

async function fetchCachedRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(CACHE_TABLE)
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

async function fetchRowsByIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client.from(CACHE_TABLE).select(CACHE_COLUMNS).in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

async function fetchGreekRows(client: SupabaseClient): Promise<Map<string, OccurrenceRow[]>> {
  const byVerse = new Map<string, OccurrenceRow[]>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(OCCURRENCE_TABLE)
      .select('book,chapter,verse,position,form,greek_words(transliteration)')
      .eq('text_base', 'na')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${OCCURRENCE_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    for (const row of batch) {
      const key = `${row.book}|${row.chapter}|${row.verse}`
      const list = byVerse.get(key)
      if (list) list.push(row)
      else byVerse.set(key, [row])
    }
    if (batch.length < PAGE) break
  }
  return byVerse
}

function deriveVerse(
  byVerse: Map<string, OccurrenceRow[]>,
  book: string,
  chapter: number,
  verse: number,
): Derived {
  const variants = bookHelpers.getAllPossibleBookNames(book)
  const coordinates = storedOccurrenceVerses(book, chapter, verse, 'greek')
  if (coordinates.length === 0) {
    return { text: '', transliteration: '', forms: 0, problem: 'unmapped', detail: 'no stored Greek verse' }
  }
  const forms: string[] = []
  const transliterations: string[] = []
  for (const coordinate of coordinates) {
    let rows: OccurrenceRow[] | undefined
    for (const variant of variants) {
      rows = byVerse.get(`${variant}|${coordinate.chapter}|${coordinate.verse}`)
      if (rows) break
    }
    if (!rows || rows.length === 0) {
      return {
        text: '',
        transliteration: '',
        forms: 0,
        problem: 'oracle-incomplete',
        detail: `no rows for stored ${coordinate.chapter}:${coordinate.verse}`,
      }
    }
    const coverage = assessOccurrenceCoverage({
      language: 'greek',
      positions: rows.map((row) => row.position),
    })
    if (!coverage.complete) {
      return {
        text: '',
        transliteration: '',
        forms: 0,
        problem: 'oracle-incomplete',
        detail: `stored ${coordinate.chapter}:${coordinate.verse} is ${coverage.reason}`,
      }
    }
    const ordered = rows
      .map((row) => ({ row, position: row.position as number }))
      .sort((left, right) => left.position - right.position)
    for (const entry of ordered) {
      const form = (entry.row.form ?? '').trim()
      if (form.length > 0) forms.push(form)
      const linked = Array.isArray(entry.row.greek_words) ? entry.row.greek_words[0] : entry.row.greek_words
      const transliteration = (linked?.transliteration ?? '').trim()
      if (transliteration.length > 0) transliterations.push(transliteration)
    }
  }
  return {
    text: forms.join(' '),
    transliteration: transliterations.join(' '),
    forms: forms.length,
    problem: null,
    detail: `${coordinates.length} stored verse(s)`,
  }
}

function classify(byVerse: Map<string, OccurrenceRow[]>, row: CachedRow): string {
  if (verseLanguage(row.reference) !== 'greek') return 'unmapped'
  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return 'unmapped'
  const book = bookHelpers.normalizeBookName(match[1])
  const chapter = Number(match[2])
  const verse = Number(match[3])
  const mapped = storedOccurrenceCoordinates(book, chapter, verse, 'greek')
  if (mapped.combined) return 'mapped-display'
  const derived = deriveVerse(byVerse, book, chapter, verse)
  if (derived.problem) return derived.problem
  if (derived.forms === 0) return 'empty'
  const storedFolded = folded(row.original_text)
  const derivedFolded = splitTokens(derived.text).map((token) => foldOriginalTextToken(token, 'greek'))
  if (storedFolded.length === 0) return 'empty'
  if (arraysEqual(storedFolded, derivedFolded)) {
    return (row.original_text ?? '') === derived.text ? 'identical' : 'faithful-variant'
  }
  const missing = missingCount(storedFolded, derivedFolded)
  const extra = extraCount(storedFolded, derivedFolded)
  if (missing === 0 && extra === 0) return 'permutation'
  if (missing === 0) return storedFolded.length < derivedFolded.length ? 'fragment' : 'longer'
  return 'foreign-tokens'
}

function planRow(byVerse: Map<string, OccurrenceRow[]>, row: CachedRow): Plan | null {
  const classification = classify(byVerse, row)
  if (classification !== 'foreign-tokens') return null
  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)!
  const book = bookHelpers.normalizeBookName(match[1])
  const derived = deriveVerse(byVerse, book, Number(match[2]), Number(match[3]))
  if (derived.problem || derived.text.length === 0 || derived.transliteration.length === 0) {
    throw new Error(`refusing ${row.reference}: derived ${derived.problem ?? 'text'} is empty`)
  }
  return {
    row,
    reference: row.reference,
    classification,
    storedTokens: splitTokens(row.original_text).length,
    derivedText: derived.text,
    derivedTransliteration: derived.transliteration,
    derivedTokens: derived.forms,
    otherHash: otherColumnsHash(row),
    hasSourceTextHash: Boolean(row.metadata && 'sourceTextHash' in row.metadata),
  }
}

function main(): Promise<void> {
  return run()
}

async function run(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const mode = flag('verify') !== null
    ? 'verify'
    : flag('stage') !== null
      ? 'stage'
      : flag('snapshot') !== null
        ? 'snapshot'
        : 'report'

  const { url, key } = credentials()
  const client = boundedClient(url, key)
  const [cachedRows, byVerse] = await Promise.all([fetchCachedRows(client), fetchGreekRows(client)])
  const plans = cachedRows.map((row) => planRow(byVerse, row)).filter((plan): plan is Plan => plan !== null)
  const target = plans.filter((plan) => !plan.hasSourceTextHash)

  if (mode === 'report') {
    console.log(`English Greek rows: ${cachedRows.length}`)
    console.log(`foreign-tokens: ${plans.length}`)
    console.log(`with metadata.sourceTextHash (excluded): ${plans.length - target.length}`)
    console.log(`target: ${target.length}`)
    for (const plan of target.slice(0, 5)) {
      console.log('')
      console.log(`--- ${plan.reference}`)
      console.log(`stored (${plan.storedTokens}): ${plan.row.original_text ?? ''}`)
      console.log(`derived (${plan.derivedTokens}): ${plan.derivedText}`)
      console.log(`translit: ${plan.derivedTransliteration}`)
    }
    return
  }

  if (mode === 'snapshot') {
    const path = flag('out') || `/tmp/greek-foreign-source-${Date.now()}.json`
    const payload = {
      taken_at: new Date().toISOString(),
      project_id: 'quxkresmbyfgfzaemadj',
      table: 'public.cached_translations',
      population: "live re-classification: ui_language='en' and source_language='greek' and class='foreign-tokens'",
      note:
        'Pre-repair original_text and transliteration for every row this repair rewrites, with a hash of every other column so "only the two owned columns moved" is provable. Restore with a per-id UPDATE of original_text and transliteration.',
      rows: target.map((plan) => ({
        id: plan.row.id,
        reference: plan.reference,
        original_text: plan.row.original_text,
        transliteration: plan.row.transliteration,
        derived_text: plan.derivedText,
        derived_transliteration: plan.derivedTransliteration,
        stored_tokens: plan.storedTokens,
        derived_tokens: plan.derivedTokens,
        other_columns_sha256: plan.otherHash,
      })),
    }
    writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`)
    console.log(`snapshot: ${path} (${statSync(path).size} bytes, ${target.length} rows)`)
    return
  }

  if (mode === 'stage') {
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--stage requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{ id: string; derived_text: string; derived_transliteration: string }>
    }
    const snapshotById = new Map(snapshot.rows.map((row) => [row.id, row]))
    if (snapshot.rows.length !== target.length) {
      throw new Error(`snapshot has ${snapshot.rows.length} rows but the live target has ${target.length}`)
    }
    for (const plan of target) {
      const saved = snapshotById.get(plan.row.id)
      if (!saved) throw new Error(`${plan.reference} is not in the snapshot`)
      if (saved.derived_text !== plan.derivedText || saved.derived_transliteration !== plan.derivedTransliteration) {
        throw new Error(`derived values drifted for ${plan.reference}; re-take the snapshot`)
      }
    }
    console.log(`staging ${target.length} rows into public.${STAGING_TABLE}`)
    let staged = 0
    for (let index = 0; index < target.length; index += STAGE_BATCH) {
      const batch = target.slice(index, index + STAGE_BATCH)
      const payload = batch.map((plan) => ({
        id: plan.row.id,
        derived_text: plan.derivedText,
        derived_transliteration: plan.derivedTransliteration,
      }))
      let written = 0
      let lastError: unknown = null
      for (let attempt = 1; attempt <= STAGE_ATTEMPTS && written === 0; attempt += 1) {
        const { data, error } = await client.from(STAGING_TABLE).upsert(payload, { onConflict: 'id' }).select('id')
        if (!error) {
          written = data?.length ?? 0
          break
        }
        lastError = error
        console.log(`  attempt ${attempt} rows ${index}-${index + batch.length - 1}: ${error.message}`)
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt))
      }
      if (written !== batch.length) {
        const reason = lastError instanceof Error ? lastError.message : 'row count mismatch'
        throw new Error(`staged ${written}/${batch.length} rows at ${index} (${reason}); stopping`)
      }
      staged += written
      console.log(`  staged ${staged}/${target.length}`)
    }
    console.log(`staging complete: ${staged} rows in public.${STAGING_TABLE}`)
    return
  }

  if (mode === 'verify') {
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--verify requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{
        id: string
        reference: string
        original_text: string | null
        transliteration: string | null
        derived_text: string
        derived_transliteration: string
        other_columns_sha256: string
      }>
    }
    const current = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
    const byId = new Map(current.map((row) => [row.id, row]))
    let textApplied = 0
    let translitApplied = 0
    let otherMoved = 0
    let stillOld = 0
    const problems: string[] = []
    for (const saved of snapshot.rows) {
      const now = byId.get(saved.id)
      if (!now) {
        problems.push(`missing row ${saved.id} (${saved.reference})`)
        continue
      }
      if (now.original_text === saved.derived_text) textApplied += 1
      else {
        stillOld += 1
        if (problems.length < 15) problems.push(`original_text not applied ${saved.reference}`)
      }
      if ((now.transliteration ?? '').trim() === saved.derived_transliteration) translitApplied += 1
      else if (problems.length < 15) problems.push(`transliteration not applied ${saved.reference}`)
      if (otherColumnsHash(now) !== saved.other_columns_sha256) {
        otherMoved += 1
        if (problems.length < 30) problems.push(`another column moved ${saved.reference}`)
      }
    }
    console.log(`verify: ${snapshot.rows.length} backed-up rows`)
    console.log(`  original_text == derived:       ${textApplied}`)
    console.log(`  transliteration == derived:     ${translitApplied}`)
    console.log(`  original_text still old:        ${stillOld}`)
    console.log(`  other columns changed:          ${otherMoved}`)
    for (const problem of problems) console.log(`  PROBLEM ${problem}`)
    if (textApplied !== snapshot.rows.length || translitApplied !== snapshot.rows.length || otherMoved > 0) {
      process.exitCode = 1
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
