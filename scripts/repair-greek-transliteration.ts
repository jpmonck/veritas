/**
 * Measure, back up and (optionally) repair `cached_translations.transliteration`
 * for the English Greek rows whose `original_text` the 2026-11-15 repair
 * (1107e4b) corrected.
 *
 * Why this exists: that repair re-derived `original_text` from
 * `greek_occurrences` and deliberately left `transliteration` byte-identical.
 * The transliteration was derived from the *old*, deduplicated/acronym-sorted
 * text, so it now describes a string the row no longer holds — John 10:23 keeps
 * the eight lemma transliterations of the eight surviving tokens against twelve
 * repaired Greek tokens. The read path cannot heal it: `rederiveOriginalText`
 * returns `match` once the stored text equals the oracle, `changed` is false,
 * and the stale transliteration is served as-is.
 *
 * Derivation: the route builds its transliteration from
 * `greek_words.transliteration` for each occurrence row in stored order
 * (`app/api/translation/ai/route.ts:fetchOriginalText` ->
 * `fetchWordsFromSupabase`). `greek_occurrences` has no transliteration column
 * of its own, so "re-derive from `greek_occurrences.transliteration` ordered by
 * position" means exactly that join, which is what this script reads. The
 * coordinate mapping (`storedOccurrenceVerses`) and the per-verse row order are
 * the same as `scripts/repair-greek-original-text.ts:deriveVerse`; that function
 * is mirrored here because the original script is an audited artefact that
 * executes `main()` on import and must not be changed by this follow-up. Keep
 * the two in sync.
 *
 * Modes (all read-only unless stated):
 *   --report                     classify every English Greek row, write the
 *                                inventory artefact
 *   --snapshot --out=<path>      write the restore artefact for every row the
 *                                repair would write
 *   --stage [--limit=<n>]        bulk-upsert the plan into the transient table
 *     --snapshot=<path>          `_greek_translit_plan`; touches no cached row
 *   --verify --snapshot=<path>   prove the applied state from the backup alone
 *   --checksum [--snapshot=<path>]
 *                                sha256 over `translation` and `original_text`
 *                                for the same population, before vs after
 *
 * The data change is one statement issued through the Supabase MCP
 * `execute_sql` tool after staging:
 *
 *   update public.cached_translations c
 *      set transliteration = s.derived_transliteration
 *     from public._greek_translit_plan s
 *    where c.id = s.id
 *      and c.transliteration is distinct from s.derived_transliteration;
 *
 * `is distinct from` makes a re-run a no-op and the returned count makes every
 * batch checkable. Only `transliteration` is assigned, so `updated_at` does not
 * move — which is why `updated_at` is not a liveness signal for this repair.
 * Liveness is proved by reading the values back.
 */
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { assessOccurrenceCoverage } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates, storedOccurrenceVerses } from '../lib/bible/occurrence-coordinates'
import { verseLanguage } from '../lib/bible/verse-language'
import * as bookHelpers from '../utils/book-helpers'

const CACHE_TABLE = 'cached_translations'
const OCCURRENCE_TABLE = 'greek_occurrences'
const PAGE = 1_000
const STAGE_BATCH = 500
const STAGING_TABLE = '_greek_translit_plan'
/** The repair this follows; its ids are the population this job may write. */
const PRIOR_BACKUP = 'docs/audits/2026-11-15-greek-original-text-backup.json'
const INVENTORY = 'docs/audits/2026-11-16-greek-transliteration-inventory.json'
/** Every REST request must fail fast; a write path may never hang silently. */
const REQUEST_TIMEOUT_MS = 20_000
const STAGE_ATTEMPTS = 3

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
  confidence: number | null
  confidence_breakdown: unknown
  usage_count: number | null
  last_accessed: string | null
  created_at: string | null
  updated_at: string | null
  translation_style: string
  generation_mode: string
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  position: number | null
  form: string | null
  greek_words: { transliteration: string | null } | { transliteration: string | null }[] | null
}

interface PriorRow {
  id: string
  reference: string
  original_text: string | null
  transliteration: string | null
  derived: string
}

type Disagreement =
  /** Stored transliteration is byte-identical to the re-derived one. */
  | 'current'
  /** Was aligned with the old text, is not aligned with the repaired text. */
  | 'repair-count'
  /** Same token count before and after, but the repair reordered the text. */
  | 'repair-content'
  /** Was already misaligned with the old text; the repair happens to align it. */
  | 'preexisting-content'
  /** Was already misaligned with the old text and still is. */
  | 'preexisting-count'
  /** A row this job does not own (outside the 2026-11-15 repair set). */
  | 'out-of-scope'

interface Plan {
  row: CachedRow
  reference: string
  inRepairSet: boolean
  derivedText: string
  derivedTransliteration: string
  derivedTokens: number
  storedTokens: number
  oldTokens: number
  /** sha256 over the row with `transliteration` removed. */
  otherHash: string
  disagreement: Disagreement
  reason: string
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

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/**
 * Hash every column except `transliteration`, so "only transliteration moved"
 * is provable from the backup alone.
 */
function otherColumnsHash(row: CachedRow): string {
  const ordered = {
    id: row.id,
    reference: row.reference,
    source_language: row.source_language,
    ui_language: row.ui_language,
    translation_style: row.translation_style,
    generation_mode: row.generation_mode,
    original_text: row.original_text,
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
  }
  return sha256(JSON.stringify(ordered))
}

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,confidence,confidence_breakdown,metadata,usage_count,last_accessed,created_at,updated_at'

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

interface Derived {
  text: string
  transliteration: string
  forms: number
  problem: 'unmapped' | 'oracle-incomplete' | null
  detail: string
}

/**
 * Rebuild the verse exactly as `fetchOriginalText` does: every stored
 * coordinate the English verse prints, rows ordered by `position`, one form and
 * one lemma transliteration per row. This mirrors
 * `scripts/repair-greek-original-text.ts:deriveVerse`, which produced the
 * `original_text` this transliteration must align with.
 */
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
      const linked = Array.isArray(entry.row.greek_words)
        ? entry.row.greek_words[0]
        : entry.row.greek_words
      const transliteration = (linked?.transliteration ?? '').trim()
      // The route filters empty transliterations out of the join; keep that
      // behaviour so the derived string is the one a fresh generation stores.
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

function planRow(
  byVerse: Map<string, OccurrenceRow[]>,
  row: CachedRow,
  prior: PriorRow | null,
): Plan {
  const base: Plan = {
    row,
    reference: row.reference,
    inRepairSet: prior !== null,
    derivedText: '',
    derivedTransliteration: '',
    derivedTokens: 0,
    storedTokens: splitTokens(row.transliteration).length,
    oldTokens: prior ? splitTokens(prior.original_text).length : 0,
    otherHash: otherColumnsHash(row),
    disagreement: 'out-of-scope',
    reason: 'not in the 2026-11-15 original-text repair set',
  }
  if (verseLanguage(row.reference) !== 'greek') return base
  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return { ...base, reason: 'reference is not a single verse' }
  const book = bookHelpers.normalizeBookName(match[1])
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (storedOccurrenceCoordinates(book, chapter, verse, 'greek').combined) {
    return { ...base, reason: 'the English verse prints more than one stored verse' }
  }
  const derived = deriveVerse(byVerse, book, chapter, verse)
  if (derived.problem) return { ...base, reason: derived.detail }

  const storedTransliteration = (row.transliteration ?? '').trim()
  const storedTokens = base.storedTokens
  const newTokens = splitTokens(row.original_text).length
  const exact = storedTransliteration === derived.transliteration

  if (!prior) {
    return {
      ...base,
      derivedText: derived.text,
      derivedTransliteration: derived.transliteration,
      derivedTokens: derived.forms,
      disagreement: 'out-of-scope',
      reason: exact
        ? 'already matches the oracle'
        : storedTokens === newTokens
          ? 'out of scope; content disagrees while the token count matches'
          : 'out of scope; token count disagrees',
    }
  }

  let disagreement: Disagreement
  let reason: string
  if (exact) {
    disagreement = 'current'
    reason = 'already aligned with the repaired text'
  } else if (prior.derived !== row.original_text) {
    // The row is in the repair set but does not hold the repaired text: the
    // scope cannot be proved, so refuse rather than guess.
    disagreement = 'out-of-scope'
    reason = 'in the repair set but original_text is not the repaired text'
  } else if (storedTokens === base.oldTokens && storedTokens !== newTokens) {
    disagreement = 'repair-count'
    reason = `aligned to the old ${base.oldTokens}-token text, not the repaired ${newTokens}`
  } else if (storedTokens === newTokens && storedTokens === base.oldTokens) {
    disagreement = 'repair-content'
    reason = 'token count unchanged by the repair, but the sequence is the old one'
  } else if (storedTokens === newTokens) {
    disagreement = 'preexisting-content'
    reason = `count now matches (${newTokens}) but was ${base.oldTokens} before the repair`
  } else {
    disagreement = 'preexisting-count'
    reason = `already misaligned before the repair (${storedTokens} vs ${base.oldTokens} tokens)`
  }
  return {
    ...base,
    derivedText: derived.text,
    derivedTransliteration: derived.transliteration,
    derivedTokens: derived.forms,
    disagreement,
    reason,
  }
}

/**
 * Rows this job may write: repaired rows whose transliteration no longer
 * describes the repaired text. `preexisting-count` is included on purpose: the
 * row was already misaligned before the repair, but its `original_text` is now
 * the oracle verse and only the oracle transliteration aligns with it. Leaving
 * it would keep a known misalignment the read path cannot heal.
 */
function writable(plan: Plan): boolean {
  return (
    plan.inRepairSet &&
    plan.disagreement !== 'current' &&
    plan.disagreement !== 'out-of-scope' &&
    plan.derivedTransliteration.length > 0 &&
    plan.derivedTransliteration !== (plan.row.transliteration ?? '').trim()
  )
}

function tally<T>(items: ReadonlyArray<T>, key: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((left, right) => right[1] - left[1])
}

function checksum(rows: ReadonlyArray<CachedRow>, column: 'translation' | 'original_text'): string {
  const hash = createHash('sha256')
  const sorted = [...rows].sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
  for (const row of sorted) {
    hash.update(row.id)
    hash.update('\u0000')
    hash.update(row[column] ?? '')
    hash.update('\u0001')
  }
  return hash.digest('hex')
}

async function main(): Promise<void> {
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
      : flag('checksum') !== null
        ? 'checksum'
        : flag('snapshot') !== null
          ? 'snapshot'
          : 'report'

  const { url, key } = credentials()
  const client = boundedClient(url, key)

  const priorBackup = JSON.parse(readFileSync(PRIOR_BACKUP, 'utf8')) as { rows: PriorRow[] }
  const priorById = new Map(priorBackup.rows.map((row) => [row.id, row]))

  const cachedRows = await fetchCachedRows(client)
  const byVerse = await fetchGreekRows(client)
  const plans = cachedRows.map((row) => planRow(byVerse, row, priorById.get(row.id) ?? null))
  const repairSet = plans.filter((plan) => plan.inRepairSet)
  const outside = plans.filter((plan) => !plan.inRepairSet)
  const target = plans.filter(writable)
  const missingFromPlan = priorBackup.rows.filter(
    (row) => !plans.some((plan) => plan.row.id === row.id),
  )

  console.log(`English Greek cache rows: ${cachedRows.length}`)
  console.log(`pre-repair set (${PRIOR_BACKUP}): ${priorBackup.rows.length}`)
  console.log(`resolved in this pass: ${repairSet.length}`)
  console.log(`pre-repair ids not found in the cache: ${missingFromPlan.length}`)
  console.log('')

  if (mode === 'report') {
    console.log('disagreement classes inside the repair set:')
    for (const [cls, count] of tally(repairSet, (plan) => plan.disagreement)) {
      console.log(`  ${cls.padEnd(22)} ${count}`)
    }
    console.log('')
    console.log('outside the repair set (not writable by this job):')
    for (const [cls, count] of tally(outside, (plan) => plan.disagreement)) {
      console.log(`  ${cls.padEnd(22)} ${count}`)
    }
    console.log('')

    const allCountMismatch = plans.filter((plan) => {
      const stored = splitTokens(plan.row.transliteration).length
      return stored !== splitTokens(plan.row.original_text).length
    })
    const allCountMismatchInRepair = allCountMismatch.filter((plan) => plan.inRepairSet)
    const allContentMismatch = plans.filter(
      (plan) =>
        plan.derivedTransliteration.length > 0 &&
        splitTokens(plan.row.transliteration).length === splitTokens(plan.row.original_text).length &&
        (plan.row.transliteration ?? '').trim() !== plan.derivedTransliteration,
    )
    console.log(`word count differs from original_text: ${allCountMismatch.length}`)
    console.log(`  inside the repair set:                ${allCountMismatchInRepair.length}`)
    console.log(`  outside the repair set:               ${allCountMismatch.length - allCountMismatchInRepair.length}`)
    console.log(`same count but a different sequence/content: ${allContentMismatch.length}`)
    console.log('')
    console.log(`repair-caused (count):      ${repairSet.filter((plan) => plan.disagreement === 'repair-count').length}`)
    console.log(`repair-caused (sequence):   ${repairSet.filter((plan) => plan.disagreement === 'repair-content').length}`)
    console.log(`pre-existing (count):       ${repairSet.filter((plan) => plan.disagreement === 'preexisting-count').length}`)
    console.log(`pre-existing (content):     ${repairSet.filter((plan) => plan.disagreement === 'preexisting-content').length}`)
    console.log(`already aligned:            ${repairSet.filter((plan) => plan.disagreement === 'current').length}`)
    console.log('')
    console.log(`rows this repair would write: ${target.length}`)
    console.log(
      `derived transliteration does not align 1:1 with the repaired text: ` +
        `${repairSet.filter((plan) => plan.derivedTokens !== splitTokens(plan.row.original_text).length).length}`,
    )
    console.log('')

    const sample = target.slice(0, 3)
    for (const plan of sample) {
      console.log(`--- ${plan.reference} (${plan.row.id}) ${plan.disagreement}`)
      console.log(`old translit (${plan.storedTokens}): ${plan.row.transliteration ?? ''}`)
      console.log(`new translit (${plan.derivedTokens}): ${plan.derivedTransliteration}`)
      console.log(`repaired text (${splitTokens(plan.row.original_text).length}): ${plan.row.original_text ?? ''}`)
      console.log('')
    }

    const payload = {
      measured_at: new Date().toISOString().slice(0, 10),
      project_id: 'quxkresmbyfgfzaemadj',
      table: 'public.cached_translations',
      predicate: "ui_language = 'en' and source_language = 'greek'",
      derived_from:
        "public.greek_occurrences where text_base = 'na' ordered by position, joined to greek_words.transliteration (greek_occurrences has no transliteration column)",
      counts: Object.fromEntries(tally(repairSet, (plan) => plan.disagreement)),
      outside_counts: Object.fromEntries(tally(outside, (plan) => plan.disagreement)),
      repair_set: repairSet.length,
      writable: target.length,
      word_count_mismatch: allCountMismatch.length,
      rows: plans.map((plan) => ({
        id: plan.row.id,
        reference: plan.reference,
        in_repair_set: plan.inRepairSet,
        disagreement: plan.disagreement,
        reason: plan.reason,
        old_text_tokens: plan.oldTokens,
        stored_tokens: plan.storedTokens,
        derived_tokens: plan.derivedTokens,
        stored: plan.row.transliteration,
        derived: plan.derivedTransliteration,
      })),
    }
    writeFileSync(INVENTORY, `${JSON.stringify(payload, null, 2)}\n`)
    console.log(`inventory: ${INVENTORY} (${statSync(INVENTORY).size} bytes)`)
    return
  }

  if (mode === 'snapshot') {
    const path = flag('out') || `/tmp/greek-transliteration-preva-${Date.now()}.json`
    const payload = {
      taken_at: new Date().toISOString(),
      project_id: 'quxkresmbyfgfzaemadj',
      table: 'public.cached_translations',
      note:
        'Pre-repair transliteration for every row this repair rewrites, with a hash of every other column so "only transliteration moved" is provable. Restore by writing `transliteration` for these ids.',
      rows: target.map((plan) => ({
        id: plan.row.id,
        reference: plan.reference,
        transliteration: plan.row.transliteration,
        transliteration_tokens: plan.storedTokens,
        original_text_tokens: splitTokens(plan.row.original_text).length,
        old_text_tokens: plan.oldTokens,
        derived_transliteration: plan.derivedTransliteration,
        derived_tokens: plan.derivedTokens,
        disagreement: plan.disagreement,
        other_columns_sha256: plan.otherHash,
      })),
    }
    writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`)
    console.log('')
    console.log(`snapshot: ${path} (${statSync(path).size} bytes, ${target.length} rows)`)
    return
  }

  if (mode === 'checksum') {
    const snapshotPath = flag('snapshot')
    if (snapshotPath) {
      const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as { rows: Array<{ id: string }> }
      const rows = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
      console.log(`translation checksum  (${rows.length} rows): ${checksum(rows, 'translation')}`)
      console.log(`original_text checksum (${rows.length} rows): ${checksum(rows, 'original_text')}`)
      return
    }
    console.log(`translation checksum  (${cachedRows.length} rows): ${checksum(cachedRows, 'translation')}`)
    console.log(`original_text checksum (${cachedRows.length} rows): ${checksum(cachedRows, 'original_text')}`)
    return
  }

  if (mode === 'stage') {
    const limit = flag('limit') ? Number(flag('limit')) : null
    const chosen = limit ? target.slice(0, limit) : target
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--stage requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{ id: string; derived_transliteration: string }>
    }
    const snapshotById = new Map(snapshot.rows.map((row) => [row.id, row]))
    const outside = chosen.filter((plan) => !snapshotById.has(plan.row.id))
    if (outside.length > 0) {
      throw new Error(`${outside.length} planned rows are not in the backup snapshot; refusing`)
    }
    for (const plan of chosen) {
      const expected = snapshotById.get(plan.row.id)?.derived_transliteration
      if (expected !== plan.derivedTransliteration) {
        throw new Error(`derived transliteration drifted for ${plan.reference}; re-take the snapshot`)
      }
    }
    console.log('')
    console.log(`staging ${chosen.length} rows into public.${STAGING_TABLE}`)
    let staged = 0
    for (let index = 0; index < chosen.length; index += STAGE_BATCH) {
      const batch = chosen.slice(index, index + STAGE_BATCH)
      const payload = batch.map((plan) => ({
        id: plan.row.id,
        derived_transliteration: plan.derivedTransliteration,
      }))
      let written = 0
      let lastError: unknown = null
      for (let attempt = 1; attempt <= STAGE_ATTEMPTS && written === 0; attempt += 1) {
        const { data, error } = await client
          .from(STAGING_TABLE)
          .upsert(payload, { onConflict: 'id' })
          .select('id')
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
        throw new Error(
          `staged ${written}/${batch.length} rows for ${index}-${index + batch.length - 1} (${reason}); stopping`,
        )
      }
      staged += written
      console.log(`  staged ${staged}/${chosen.length}`)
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
        transliteration: string | null
        derived_transliteration: string
        other_columns_sha256: string
      }>
    }
    const current = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
    const byId = new Map(current.map((row) => [row.id, row]))
    let applied = 0
    let notApplied = 0
    let otherMoved = 0
    const problems: string[] = []
    for (const row of snapshot.rows) {
      const now = byId.get(row.id)
      if (!now) {
        problems.push(`missing row ${row.id} (${row.reference})`)
        continue
      }
      if ((now.transliteration ?? '').trim() === row.derived_transliteration) applied += 1
      else {
        notApplied += 1
        if (problems.length < 10) problems.push(`not applied ${row.reference}`)
      }
      if (otherColumnsHash(now) !== row.other_columns_sha256) {
        otherMoved += 1
        if (problems.length < 20) problems.push(`another column moved ${row.reference}`)
      }
    }
    console.log('')
    console.log(`verify: ${snapshot.rows.length} backed-up rows`)
    console.log(`  transliteration == derived: ${applied}`)
    console.log(`  transliteration still old:  ${notApplied}`)
    console.log(`  other columns changed:      ${otherMoved}`)
    for (const problem of problems) console.log(`  PROBLEM ${problem}`)
    if (notApplied > 0 || otherMoved > 0 || problems.length > 0) process.exitCode = 1
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
