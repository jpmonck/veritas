/**
 * Audit the Hebrew and Aramaic AIV rows the Greek audit never looked at.
 *
 * READ-ONLY. Every query is a `.select`; this script cannot write, and it does
 * not import anything that can. Nothing is regenerated and no verifier runs, so
 * the cost is zero.
 *
 * What it measures, in the same terms the Greek audit used:
 *   1. `original_text` against the oracle — `hebrew_occurrences` ordered by
 *      `word_index`, which is the exact read `fetchWordsFromSupabase` performs
 *      for the generation path. Hebrew never had the per-Strong's key that
 *      scrambled Greek, so the expected result is different; the point is to
 *      find out, not to assume.
 *   2. the stored verification state (report present, version, grade);
 *   3. `transliteration` against the lexicon transliterations the route joins;
 *   4. the prose defect families found in Greek: JSON envelopes, `[verifier:]`
 *      tags, emptied brackets, dangling `+`, object-shaped insights;
 *   5. a sample of rows per class, printed for the written report.
 *
 * Aramaic is the union of `aramaic_occurrences` and `hebrew_occurrences`,
 * merged by `word_index` and primary-first, exactly as `mergeOccurrenceRows`
 * does for the route.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-hebrew-aiv.ts [--sample=3] [--limit=200]
 */
import { createHash } from 'node:crypto'
import { statSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { assessOccurrenceCoverage, mergeOccurrenceRows } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { VERIFIER_VERSION } from '../lib/verification/index'
import * as bookHelpers from '../utils/book-helpers'
import {
  classifyOriginalText,
  classifyTransliteration,
  readVerificationState,
  scanProseDefects,
  splitTokens,
  type SourceClassification,
} from './lib/hebrew-aiv-audit'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const CACHE_TABLE = 'cached_translations'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 30_000
const INVENTORY_PATH = 'docs/audits/2026-11-16-hebrew-aramaic-aiv-inventory.json'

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
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string | null
  hebrew_word_id?: string | null
  aramaic_word_id?: string | null
}

interface LexiconRow {
  id: string
  transliteration: string | null
  lemma: string | null
  strongs_number: string | null
}

interface RowReport {
  id: string
  reference: string
  source_language: string
  style: string
  mode: string
  source_class: SourceClassification
  stored_tokens: number
  oracle_tokens: number
  missing: number
  extra: number
  detail: string
  transliteration_class: string
  stored_transliteration_words: number
  oracle_transliteration_words: number
  transliteration_detail: string
  verification: ReturnType<typeof readVerificationState>
  defects: string[]
  stored_text: string | null
  derived_text: string
  /**
   * Which other coordinate the stored text actually equals, when it is not the
   * mapped one. `identity` is the pre-versification read (the English reference
   * used as a stored coordinate); the neighbours are the other common slip.
   */
  alternate_match: string | null
  alternate_kind: 'equals' | 'subset' | null
  stored_script: string
  /**
   * True when the stored text is the oracle sequence minus only rows the
   * morpheme backfill added (`hebrew_word_id is null`). That is version drift,
   * not a scrambled source: the cache predates the 5,951 backfilled rows.
   */
  morpheme_elided: boolean
}

function scriptOf(text: string | null): string {
  const value = text ?? ''
  const hebrew = /[\u0590-\u05FF]/.test(value)
  const greek = /[\u0370-\u03FF\u1F00-\u1FFF]/.test(value)
  const latin = /[A-Za-z]/.test(value)
  const found = [hebrew && 'hebrew', greek && 'greek', latin && 'latin'].filter(Boolean)
  if (found.length === 0) return 'none'
  return found.length > 1 ? 'mixed' : (found[0] as string)
}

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

function argvFlag(name: string): string | null {
  const argv = process.argv.slice(2)
  const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
  if (withValue) return withValue.slice(name.length + 3)
  return argv.includes(`--${name}`) ? '' : null
}

async function fetchCachedRows(client: SupabaseClient, limit: number | null): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const request = client
      .from(CACHE_TABLE)
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata',
      )
      .eq('ui_language', 'en')
      .in('source_language', ['hebrew', 'aramaic'])
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    const { data, error } = await request
    if (error) throw new Error(`${CACHE_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (limit !== null && rows.length >= limit) return rows.slice(0, limit)
    if (batch.length < PAGE) break
  }
  return rows
}

async function fetchOccurrences(client: SupabaseClient, table: string, column: string): Promise<OccurrenceRow[]> {
  const rows: OccurrenceRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(table)
      .select(`book,chapter,verse,word_index,form,${column}`)
      .not('word_index', 'is', null)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order('word_index', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${table} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function fetchLexicon(client: SupabaseClient, table: string): Promise<Map<string, LexiconRow>> {
  const byId = new Map<string, LexiconRow>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(table)
      .select('id,transliteration,lemma,strongs_number')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${table} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as LexiconRow[]
    for (const row of batch) byId.set(row.id, row)
    if (batch.length < PAGE) break
  }
  return byId
}

function verseKey(book: string, chapter: number, verse: number): string {
  // Book spelling is not canonical across sources: the oracle stores
  // "Song of Songs", the cache "Song Of Songs". Key case-insensitively so a
  // spelling variant cannot masquerade as a missing oracle.
  return `${book.toLowerCase()}|${chapter}|${verse}`
}

function indexOccurrences(rows: ReadonlyArray<OccurrenceRow>): Map<string, OccurrenceRow[]> {
  const byVerse = new Map<string, OccurrenceRow[]>()
  for (const row of rows) {
    const key = verseKey(row.book, row.chapter, row.verse)
    const list = byVerse.get(key)
    if (list) list.push(row)
    else byVerse.set(key, [row])
  }
  for (const list of byVerse.values()) {
    list.sort((left, right) => (left.word_index ?? 0) - (right.word_index ?? 0))
  }
  return byVerse
}

function lookupVerse(
  byVerse: Map<string, OccurrenceRow[]>,
  book: string,
  chapter: number,
  verse: number,
): OccurrenceRow[] | null {
  for (const variant of bookHelpers.getAllPossibleBookNames(book)) {
    const found = byVerse.get(verseKey(variant, chapter, verse))
    if (found) return found
  }
  return null
}

function tally<T>(items: ReadonlyArray<T>, key: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((left, right) => right[1] - left[1])
}

function percent(part: number, whole: number): string {
  return whole === 0 ? '0.0%' : `${((part / whole) * 100).toFixed(1)}%`
}

function checksum(values: ReadonlyArray<string>): string {
  const hash = createHash('sha256')
  for (const value of values) hash.update(value).update('\u0000')
  return hash.digest('hex')
}

/**
 * Does the stored text equal the oracle minus exactly the rows the morpheme
 * backfill added?
 *
 * `hebrew_occurrence_morphemes` introduced 5,951 host rows with
 * `hebrew_word_id is null` (the preposition + pronominal-suffix words such as
 * `ל֔/וֹ`) after these cache rows were written. A row that omits only those
 * rows is stale, not scrambled — and a row that omits a linked word is a real
 * truncation. The distinction changes both the risk and the remedy.
 */
function elidesOnlyUnlinked(storedText: string | null, rows: ReadonlyArray<OccurrenceRow>): boolean {
  const stored = new Map<string, number>()
  for (const token of splitTokens(storedText)) {
    const folded = token.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}]/gu, '')
    stored.set(folded, (stored.get(folded) ?? 0) + 1)
  }
  const missing: OccurrenceRow[] = []
  for (const row of rows) {
    const folded = (row.form ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}]/gu, '')
    const remaining = stored.get(folded) ?? 0
    if (remaining === 0) missing.push(row)
    else stored.set(folded, remaining - 1)
  }
  return missing.length > 0 && missing.every((row) => row.hebrew_word_id === null)
}

function oracleFormsAt(
  byVerse: Map<string, OccurrenceRow[]>,
  book: string,
  chapter: number,
  verse: number,
): string[] | null {
  if (verse < 1) return null
  const rows = lookupVerse(byVerse, book, chapter, verse)
  if (!rows || rows.length === 0) return null
  const coverage = assessOccurrenceCoverage({
    language: 'hebrew',
    positions: rows.map((occurrence) => occurrence.word_index),
  })
  if (!coverage.complete) return null
  const forms = rows.map((occurrence) => (occurrence.form ?? '').trim()).filter(Boolean)
  return forms.length > 0 ? forms : null
}

/**
 * Attribute a mismatch to a coordinate, not to lost words. The Hebrew cache
 * predates the versification map, and a row generated with the English
 * reference used as a stored coordinate holds the same-numbered Hebrew verse:
 * English Micah 5:1 carried Hebrew 5:1 (English 5:2). Measuring that is the
 * difference between "4,406 damaged rows" and "4,406 rows one verse off".
 */
function findAlternateMatch(
  storedText: string | null,
  book: string,
  chapter: number,
  verse: number,
  mapped: { chapter: number; verse: number },
  byVerse: Map<string, OccurrenceRow[]>,
): { label: string; kind: 'equals' | 'subset' } | null {
  const candidates: Array<{ label: string; chapter: number; verse: number }> = []
  if (mapped.chapter !== chapter || mapped.verse !== verse) {
    candidates.push({ label: 'identity', chapter, verse })
  }
  candidates.push(
    { label: 'mapped-1', chapter: mapped.chapter, verse: mapped.verse - 1 },
    { label: 'mapped+1', chapter: mapped.chapter, verse: mapped.verse + 1 },
  )
  for (const candidate of candidates) {
    const forms = oracleFormsAt(byVerse, book, candidate.chapter, candidate.verse)
    if (!forms) continue
    const verdict = classifyOriginalText(storedText, forms)
    const label = `${candidate.label}:${candidate.chapter}:${candidate.verse}`
    if (verdict.classification === 'identical' || verdict.classification === 'faithful-variant') {
      return { label, kind: 'equals' }
    }
    // A cache row written before the last word was imported is a fragment of
    // the right verse. "Every stored token is in this verse" is still a
    // coordinate-level attribution, not a word-level guess.
    if (verdict.missing === 0 && verdict.storedTokens > 0) return { label, kind: 'subset' }
  }
  return null
}

interface PlannedRow {
  row: CachedRow
  report: RowReport
  oracleTransliteration: string
}

function planRow(
  row: CachedRow,
  hebrewVerses: Map<string, OccurrenceRow[]>,
  aramaicVerses: Map<string, OccurrenceRow[]>,
  hebrewLexicon: Map<string, LexiconRow>,
  aramaicLexicon: Map<string, LexiconRow>,
): PlannedRow {
  const verification = readVerificationState(row.metadata)
  const defects = scanProseDefects(row.translation, row.insights, row.word_studies)
  const base: RowReport = {
    id: row.id,
    reference: row.reference,
    source_language: row.source_language,
    style: row.translation_style,
    mode: row.generation_mode,
    source_class: 'oracle-incomplete',
    stored_tokens: splitTokens(row.original_text).length,
    oracle_tokens: 0,
    missing: 0,
    extra: 0,
    detail: '',
    transliteration_class: 'unavailable',
    stored_transliteration_words: splitTokens(row.transliteration).length,
    oracle_transliteration_words: 0,
    transliteration_detail: '',
    verification,
    defects,
    stored_text: row.original_text,
    derived_text: '',
    alternate_match: null,
    alternate_kind: null,
    stored_script: scriptOf(row.original_text),
    morpheme_elided: false,
  }

  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) {
    return {
      row,
      report: { ...base, detail: 'reference is not a passage coordinate (non-verse cache row)' },
      oracleTransliteration: '',
    }
  }
  const book = bookHelpers.normalizeBookName(match[1])
  const chapter = Number(match[2])
  const verse = Number(match[3])
  const coverageLanguage = row.source_language === 'aramaic' ? 'aramaic' : 'hebrew'
  const mapped = storedOccurrenceCoordinates(book, chapter, verse, 'hebrew')
  if (mapped.unresolved) {
    return { row, report: { ...base, detail: 'English verse has no stored Hebrew verse' }, oracleTransliteration: '' }
  }
  if (mapped.combined) {
    return {
      row,
      report: {
        ...base,
        source_class: 'mapped-display',
        detail: 'English verse prints more than one stored Hebrew verse; one coordinate cannot prove the text',
      },
      oracleTransliteration: '',
    }
  }

  // The route reads one coordinate for Hebrew, not the chapter expansion:
  // combined displays are flagged above, and partial displays serve the whole
  // stored verse, which is what this lookup returns.
  const hebrewRows = lookupVerse(hebrewVerses, book, mapped.chapter, mapped.verse)
  if (!hebrewRows || hebrewRows.length === 0) {
    return {
      row,
      report: { ...base, detail: `no hebrew_occurrences rows for stored ${mapped.chapter}:${mapped.verse}` },
      oracleTransliteration: '',
    }
  }

  let rows: OccurrenceRow[]
  let lexiconOf: (occurrence: OccurrenceRow) => LexiconRow | undefined
  if (row.source_language === 'aramaic') {
    const aramaicRows = lookupVerse(aramaicVerses, book, mapped.chapter, mapped.verse) ?? []
    const merged = mergeOccurrenceRows<OccurrenceRow>(aramaicRows, hebrewRows)
    rows = merged.map((entry) => entry.row)
    lexiconOf = (occurrence) => {
      const mergedEntry = merged.find((entry) => entry.row === occurrence)
      if (mergedEntry?.origin === 'primary') {
        return occurrence.aramaic_word_id ? aramaicLexicon.get(occurrence.aramaic_word_id) : undefined
      }
      return occurrence.hebrew_word_id ? hebrewLexicon.get(occurrence.hebrew_word_id) : undefined
    }
  } else {
    rows = hebrewRows
    lexiconOf = (occurrence) =>
      occurrence.hebrew_word_id ? hebrewLexicon.get(occurrence.hebrew_word_id) : undefined
  }

  const coverage = assessOccurrenceCoverage({
    language: coverageLanguage,
    positions: rows.map((occurrence) => occurrence.word_index),
  })
  const forms = rows.map((occurrence) => (occurrence.form ?? '').trim()).filter(Boolean)
  const derivedText = forms.join(' ')
  const transliterations = rows.map((occurrence) => (lexiconOf(occurrence)?.transliteration ?? '').trim())
  const oracleTransliteration = transliterations.filter(Boolean).join(' ')
  const transliteration = classifyTransliteration(row.transliteration, transliterations)

  if (!coverage.complete) {
    return {
      row,
      report: {
        ...base,
        oracle_tokens: forms.length,
        transliteration_class: transliteration.classification,
        oracle_transliteration_words: transliteration.oracleWords,
        transliteration_detail: transliteration.detail,
        derived_text: derivedText,
        detail: `stored verse ${mapped.chapter}:${mapped.verse} is ${coverage.reason}`,
      },
      oracleTransliteration,
    }
  }

  const verdict = classifyOriginalText(row.original_text, forms, row.source_language === 'aramaic' ? 'aramaic' : 'hebrew')
  const alternate =
    verdict.classification === 'identical' || verdict.classification === 'faithful-variant'
      ? null
      : findAlternateMatch(row.original_text, book, chapter, verse, mapped, hebrewVerses)
  const alternateLabel = alternate ? alternate.label : null
  const alternateKind = alternate ? alternate.kind : null
  const morphemeElided = verdict.classification === 'fragment' && elidesOnlyUnlinked(row.original_text, rows)
  return {
    row,
    report: {
      ...base,
      source_class: verdict.classification,
      stored_tokens: verdict.storedTokens,
      oracle_tokens: verdict.oracleTokens,
      missing: verdict.missing,
      extra: verdict.extra,
      detail: verdict.detail,
      transliteration_class: transliteration.classification,
      oracle_transliteration_words: transliteration.oracleWords,
      transliteration_detail: transliteration.detail,
      derived_text: derivedText,
      alternate_match: alternateLabel,
      alternate_kind: alternateKind,
      morpheme_elided: morphemeElided,
    },
    oracleTransliteration,
  }
}

function printSample(planned: ReadonlyArray<PlannedRow>, perClass: number): void {
  const order: SourceClassification[] = [
    'identical',
    'faithful-variant',
    'permutation',
    'fragment',
    'longer',
    'foreign-tokens',
    'oracle-incomplete',
    'mapped-display',
    'empty',
  ]
  for (const cls of order) {
    const sample = planned.filter((entry) => entry.report.source_class === cls).slice(0, perClass)
    for (const entry of sample) {
      process.stdout.write(`\n--- ${cls}: ${entry.report.reference} (${entry.report.id})\n`)
      process.stdout.write(`stored  (${entry.report.stored_tokens}): ${entry.report.stored_text ?? ''}\n`)
      process.stdout.write(`derived (${entry.report.oracle_tokens}): ${entry.report.derived_text}\n`)
      process.stdout.write(
        `missing=${entry.report.missing} extra=${entry.report.extra} translit=${entry.report.transliteration_class} ` +
          `script=${entry.report.stored_script} alternate=${entry.report.alternate_match ?? 'none'}\n`,
      )
    }
  }
}

async function main(): Promise<void> {
  const sample = Number(argvFlag('sample') || 2)
  const limit = argvFlag('limit') !== null ? Number(argvFlag('limit')) : null
  const { url, key } = credentials()
  const client = boundedClient(url, key)

  process.stdout.write('reading cache and oracle (read-only)...\n')
  const [cached, hebrewOccurrences, aramaicOccurrences, hebrewLexicon, aramaicLexicon] = await Promise.all([
    fetchCachedRows(client, limit),
    fetchOccurrences(client, 'hebrew_occurrences', 'hebrew_word_id'),
    fetchOccurrences(client, 'aramaic_occurrences', 'aramaic_word_id'),
    fetchLexicon(client, 'hebrew_words'),
    fetchLexicon(client, 'aramaic_words'),
  ])

  const hebrewVerses = indexOccurrences(hebrewOccurrences)
  const aramaicVerses = indexOccurrences(aramaicOccurrences)
  const planned = cached.map((row) => planRow(row, hebrewVerses, aramaicVerses, hebrewLexicon, aramaicLexicon))

  const hebrew = planned.filter((entry) => entry.report.source_language === 'hebrew')
  const aramaic = planned.filter((entry) => entry.report.source_language === 'aramaic')
  const isRealVerse = (entry: PlannedRow) => !entry.report.detail.startsWith('reference is not a passage')
  const real = planned.filter(isRealVerse)

  const sourceClasses = tally(planned, (entry) => entry.report.source_class)
  const realSourceClasses = tally(real, (entry) => entry.report.source_class)
  const translitClasses = tally(planned, (entry) => entry.report.transliteration_class)
  const verificationStates = tally(planned, (entry) => {
    const state = entry.report.verification
    return state.hasReport
      ? `report:${state.verifierVersion ?? 'unversioned'}:${state.grade ?? state.status ?? 'ungraded'}`
      : 'no-report'
  })
  const defectCounts = tally(planned.flatMap((entry) => entry.report.defects), (defect) => defect)
  const defectRows = planned.filter((entry) => entry.report.defects.length > 0).length

  const verifiedButContradicted = planned.filter((entry) => {
    const grade = entry.report.verification.grade
    return grade === 'verified' && entry.report.source_class !== 'identical' && entry.report.source_class !== 'faithful-variant'
  })
  const staleReports = planned.filter((entry) => {
    const state = entry.report.verification
    return state.hasReport && state.verifierVersion !== VERIFIER_VERSION
  })

  // A report present but its source text is not the oracle is the same
  // contradiction the Greek badge bug produced, expressed once per row.
  const materiallyWrong = real.filter(
    (entry) => entry.report.source_class === 'fragment' || entry.report.source_class === 'permutation' || entry.report.source_class === 'foreign-tokens' || entry.report.source_class === 'empty',
  )
  const alternateCounts = tally(
    materiallyWrong.filter((entry) => entry.report.alternate_match !== null),
    (entry) => entry.report.alternate_match!.split(':')[0],
  )
  const alternateKinds = tally(
    materiallyWrong.filter((entry) => entry.report.alternate_match !== null),
    (entry) => entry.report.alternate_kind!,
  )
  const morphemeElided = materiallyWrong.filter((entry) => entry.report.morpheme_elided)
  const unattributed = materiallyWrong.filter(
    (entry) => entry.report.alternate_match === null && !entry.report.morpheme_elided && entry.report.stored_script === 'hebrew',
  )
  const scriptCounts = tally(real, (entry) => entry.report.stored_script)

  process.stdout.write(`\nrows: ${planned.length} (hebrew ${hebrew.length}, aramaic ${aramaic.length})\n`)
  process.stdout.write(`non-passage cache rows: ${planned.length - real.length}\n`)
  process.stdout.write('source-text classes (all rows):\n')
  for (const [cls, count] of sourceClasses) process.stdout.write(`  ${cls.padEnd(20)} ${String(count).padStart(6)}  ${percent(count, planned.length)}\n`)
  process.stdout.write('source-text classes (real verse rows):\n')
  for (const [cls, count] of realSourceClasses) process.stdout.write(`  ${cls.padEnd(20)} ${String(count).padStart(6)}  ${percent(count, real.length)}\n`)
  process.stdout.write(`materially wrong (fragment/permutation/foreign/empty): ${materiallyWrong.length}/${real.length} ${percent(materiallyWrong.length, real.length)}\n`)
  process.stdout.write('  attribution of those mismatches:\n')
  if (alternateCounts.length === 0) process.stdout.write('    none matched another coordinate\n')
  process.stdout.write(`    oracle minus only the 5,951 backfilled morpheme rows: ${morphemeElided.length}\n`)
  for (const [label, count] of alternateCounts) process.stdout.write(`    stored tokens belong to ${label}: ${count}\n`)
  process.stdout.write(`    of those, exact/faithful: ${alternateKinds.find(([kind]) => kind === 'equals')?.[1] ?? 0}; subset/fragment: ${alternateKinds.find(([kind]) => kind === 'subset')?.[1] ?? 0}\n`)
  process.stdout.write(`    no alternate coordinate, Hebrew script (unexplained): ${unattributed.length}\n`)
  process.stdout.write('stored original_text script:\n')
  for (const [script, count] of scriptCounts) process.stdout.write(`  ${script.padEnd(10)} ${count}\n`)

  process.stdout.write('\ntransliteration classes:\n')
  for (const [cls, count] of translitClasses) process.stdout.write(`  ${cls.padEnd(20)} ${String(count).padStart(6)}  ${percent(count, planned.length)}\n`)
  const countDeltas = new Map<number, number>()
  for (const entry of planned) {
    if (entry.report.transliteration_class !== 'count') continue
    const delta = entry.report.oracle_transliteration_words - entry.report.stored_transliteration_words
    countDeltas.set(delta, (countDeltas.get(delta) ?? 0) + 1)
  }
  const shortCount = [...countDeltas.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  process.stdout.write(`  count deltas (oracle - stored): ${shortCount.map(([d, c]) => `${d}:${c}`).join(' ')}\n`)

  process.stdout.write('\nverification state:\n')
  for (const [state, count] of verificationStates) process.stdout.write(`  ${state.padEnd(40)} ${String(count).padStart(6)}\n`)
  process.stdout.write(`current verifier: ${VERIFIER_VERSION}; stale reports: ${staleReports.length}\n`)
  process.stdout.write(`badged verified but source contradicts the oracle: ${verifiedButContradicted.length}\n`)

  process.stdout.write('\nprose defect families (rows):\n')
  if (defectCounts.length === 0) process.stdout.write('  none\n')
  for (const [defect, count] of defectCounts) process.stdout.write(`  ${defect.padEnd(20)} ${count}\n`)
  process.stdout.write(`rows with any prose defect: ${defectRows}\n`)

  if (sample > 0) printSample(planned, sample)

  const payload = {
    audited_at: new Date().toISOString(),
    project_id: 'quxkresmbyfgfzaemadj',
    table: 'public.cached_translations',
    predicate: "ui_language = 'en' and source_language in ('hebrew','aramaic')",
    read_only: true,
    oracle:
      'public.hebrew_occurrences rows with word_index not null, ordered by word_index, form joined by space; aramaic rows are the union with public.aramaic_occurrences merged by word_index (primary first)',
    current_verifier: VERIFIER_VERSION,
    totals: {
      rows: planned.length,
      hebrew: hebrew.length,
      aramaic: aramaic.length,
      non_passage_rows: planned.length - real.length,
      materially_wrong: materiallyWrong.length,
      materially_wrong_of_real: percent(materiallyWrong.length, real.length),
      mismatch_attribution: Object.fromEntries(alternateCounts),
      mismatch_attribution_kind: Object.fromEntries(alternateKinds),
      morpheme_elided_rows: morphemeElided.length,
      unexplained_hebrew_script: unattributed.length,
      stored_script: Object.fromEntries(scriptCounts),
    },
    source_classes: Object.fromEntries(sourceClasses),
    source_classes_real_verses: Object.fromEntries(realSourceClasses),
    transliteration_classes: Object.fromEntries(translitClasses),
    verification_states: Object.fromEntries(verificationStates),
    prose_defect_counts: Object.fromEntries(defectCounts),
    prose_defect_rows: defectRows,
    stale_reports: staleReports.map((entry) => entry.report.reference),
    translation_sha256: checksum(planned.map((entry) => entry.row.translation)),
    rows: planned.map((entry) => ({
      id: entry.report.id,
      reference: entry.report.reference,
      source_language: entry.report.source_language,
      style: entry.report.style,
      mode: entry.report.mode,
      source_class: entry.report.source_class,
      stored_tokens: entry.report.stored_tokens,
      oracle_tokens: entry.report.oracle_tokens,
      missing: entry.report.missing,
      extra: entry.report.extra,
      detail: entry.report.detail,
      transliteration_class: entry.report.transliteration_class,
      stored_transliteration_words: entry.report.stored_transliteration_words,
      oracle_transliteration_words: entry.report.oracle_transliteration_words,
      transliteration_detail: entry.report.transliteration_detail,
      verification: entry.report.verification,
      defects: entry.report.defects,
      alternate_match: entry.report.alternate_match,
      alternate_kind: entry.report.alternate_kind,
      morpheme_elided: entry.report.morpheme_elided,
      stored_script: entry.report.stored_script,
      // The full text is kept only for the rows a reader would look at. A
      // 21,776-row dump of identical strings is 30 MB of nothing.
      ...(entry.report.source_class === 'identical' || entry.report.source_class === 'faithful-variant'
        ? {}
        : { stored: entry.report.stored_text, derived: entry.report.derived_text }),
      ...(entry.report.transliteration_class === 'count' || entry.report.transliteration_class === 'content'
        ? { oracle_transliteration: entry.oracleTransliteration }
        : {}),
    })),
  }
  writeFileSync(INVENTORY_PATH, `${JSON.stringify(payload, null, 2)}\n`)
  process.stdout.write(`\ninventory: ${INVENTORY_PATH} (${statSync(INVENTORY_PATH).size} bytes)\n`)
  process.stdout.write(`translation checksum over audited rows: ${payload.translation_sha256}\n`)
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
  process.exitCode = 1
})
