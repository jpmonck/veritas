/**
 * Audit (and, with an explicit flag, purge) cached AIV rows whose
 * `original_text` was built at the pre-fix versification coordinate.
 *
 * Run:
 *   node --env-file=.env node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-old-versification-cache.ts --report
 *
 * Background: before `lib/bible/hebrew-versification.ts` and
 * `lib/bible/greek-versification.ts` were corrected, a citation such as English
 * Psalm 13:6 resolved to the neighbouring stored verse. The row was cached with
 * the *wrong* verse's `original_text`; the read path re-verifies the
 * translation but never re-derives the source, so the row is served forever.
 *
 * A row is a member of that population only when all three hold:
 *
 *   1. its folded `original_text` exactly equals the folded token sequence of
 *      the verse at the reference's own (unmapped) coordinate;
 *   2. it does not equal the token sequence of the mapped stored verse under the
 *      current maps;
 *   3. the reference actually moves to a different coordinate.
 *
 * Everything ambiguous is left alone and reported: an incomplete occurrence
 * run, a `combined`/`partial` mapped display, two coordinates with the same
 * text, a token with no comparable letters, or a text that matches neither
 * verse. Deleting a row we cannot prove wrong would be worse than keeping it.
 *
 * The procedure is staged so the destructive step has a restore path:
 *
 *   --report            classify the whole table, print nothing is written
 *   --dry-run           print the ids that would be deleted
 *   --snapshot          write the qualifying rows to the dated .json.gz
 *   --verify-snapshot=<path>
 *                       compare today's qualifying id set with a snapshot in
 *                       both directions; exit non-zero on any difference
 *   --apply --snapshot=<path>
 *                       verify the snapshot covers today's qualifying set, then
 *                       delete in id batches and re-classify
 *
 * USED IN PRODUCTION, 2026-10-25. `--apply` deleted 1,476 rows (Hebrew 1,437,
 * Aramaic 39) from `cached_translations`, taking the table from 30,935 to
 * 29,459. The restore path is
 * `/tmp/cached-translations-old-versification-20261025-1218.json.gz`
 * (1,476 rows, 1,435,138 bytes). That run's qualifying set matched the snapshot
 * exactly in both directions, every batch returned its full count, and the
 * re-classification afterwards returned 0. The snapshot is deliberately not
 * regenerated: its whole value is being the pre-delete state.
 *
 * DML goes through the service-role REST key. The first mutation is a
 * zero-effect DELETE of a nil UUID; a permission failure there stops the run
 * before any real row is touched. Rows are never deleted by predicate: the id
 * list comes from the snapshot and every batch's returned count is checked.
 */
import { readFileSync, statSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { mergeOccurrenceRows } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { verseLanguage, type StudyLanguage } from '../lib/bible/verse-language'
import * as bookHelpers from '../utils/book-helpers'

type PositionColumn = 'position' | 'word_index'

interface CachedRow {
  id: string
  reference: string
  source_language: string
  original_text: string | null
}

interface OccurrenceRow {
  id?: number | string
  book?: string
  chapter?: number
  verse?: number
  form?: string | null
  position?: number | null
  word_index?: number | null
}

interface ExpectedVerse {
  /** Folded forms in stored order, or null when the run is not provable. */
  folded: string[] | null
  /** Raw forms, for a human-readable example. */
  forms: string[]
  reason: 'complete' | 'empty' | 'unpositioned' | 'not-first' | 'gap' | 'duplicate'
}

type Verdict =
  | 'qualifies'
  | 'not-moved'
  | 'matches-mapped-only'
  | 'matches-both'
  | 'matches-neither'
  | 'unparsable-reference'
  | 'mapped-unresolved'
  | 'ambiguous-mapped-display'
  | 'no-verse-at-reference'
  | 'no-verse-at-mapped'
  | 'incomplete-verse-at-reference'
  | 'incomplete-verse-at-mapped'
  | 'identical-expected-text'
  | 'empty-or-non-comparable-text'

interface Classification {
  row: CachedRow
  verdict: Verdict
  language: StudyLanguage | null
  book: string | null
  chapter: number | null
  verse: number | null
  mappedChapter: number | null
  mappedVerse: number | null
  atTokens: number
  mappedTokens: number
  storedTokens: number
  /** How the stored length compares with the mapped verse (the audit's "short" set). */
  lengthRelation: 'shorter' | 'equal' | 'longer' | null
  /** True when the stored tokens are the mapped verse's multiset in any order. */
  mappedMultisetMatch: boolean
  /** Loose containment, for reconciliation with the earlier audit's classes. */
  atSubset: boolean
  atInOrderSubset: boolean
  mappedSubset: boolean
}

const PAGE = 1_000
const DELETE_BATCH = 100
const CACHE_TABLE = 'cached_translations'
const NIL_UUID = '00000000-0000-0000-0000-000000000000'

const TABLE_FOR: Record<StudyLanguage, string> = {
  greek: 'greek_occurrences',
  hebrew: 'hebrew_occurrences',
  aramaic: 'aramaic_occurrences',
}

const POSITION_COLUMN: Record<StudyLanguage, PositionColumn> = {
  greek: 'position',
  hebrew: 'word_index',
  aramaic: 'word_index',
}

const SELECT_FOR: Record<StudyLanguage, string> = {
  greek: 'id,book,chapter,verse,form,position',
  hebrew: 'id,book,chapter,verse,form,word_index',
  aramaic: 'id,book,chapter,verse,form,word_index',
}

function credentials(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  }
  return { url, key }
}

function splitTokens(text: string | null | undefined): string[] {
  const value = (text ?? '').trim()
  return value.length === 0 ? [] : value.split(/\s+/).filter(Boolean)
}

function arraysEqual(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false
  }
  return true
}

/** Fold a whole text, preserving token boundaries. */
function foldedTokens(text: string | null | undefined, language: StudyLanguage): string[] {
  return splitTokens(text).map((token) => foldOriginalTextToken(token, language))
}

function isParsable(folded: ReadonlyArray<string>): boolean {
  return folded.every((token) => token.length > 0)
}

/** Same tokens with the same counts, in any order. */
function isMultisetMatch(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  if (left.length !== right.length) return false
  const counts = new Map<string, number>()
  for (const token of right) counts.set(token, (counts.get(token) ?? 0) + 1)
  for (const token of left) {
    const remaining = counts.get(token) ?? 0
    if (remaining === 0) return false
    counts.set(token, remaining - 1)
  }
  return true
}

/** Every token in `needle` appears in `haystack`, counts included. */
function isMultisetSubset(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  const counts = new Map<string, number>()
  for (const token of haystack) counts.set(token, (counts.get(token) ?? 0) + 1)
  for (const token of needle) {
    const remaining = counts.get(token) ?? 0
    if (remaining === 0) return false
    counts.set(token, remaining - 1)
  }
  return true
}

/** `needle` appears inside `haystack` without reordering. */
function isSubsequence(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  let cursor = 0
  for (const token of needle) {
    const found = haystack.indexOf(token, cursor)
    if (found === -1) return false
    cursor = found + 1
  }
  return true
}

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

/**
 * Turn a chapter's rows into one expected verse per `(book, chapter, verse)`.
 *
 * Only a contiguous 1..N run proves the whole sequence. Rows without a usable
 * position are dropped (the oracle does the same), and a run with a hole is
 * reported rather than filled. For Aramaic the caller passes the union of the
 * two tables, because `aramaic_occurrences` alone is 525 positions short.
 */
function expectedVerses(
  rows: ReadonlyArray<OccurrenceRow>,
  language: StudyLanguage,
): Map<string, ExpectedVerse> {
  const positionColumn = POSITION_COLUMN[language]
  const grouped = new Map<string, OccurrenceRow[]>()
  for (const row of rows) {
    if (typeof row.book !== 'string' || typeof row.chapter !== 'number' || typeof row.verse !== 'number') {
      continue
    }
    const key = verseKey(row.book, row.chapter, row.verse)
    const list = grouped.get(key)
    if (list) list.push(row)
    else grouped.set(key, [row])
  }

  const out = new Map<string, ExpectedVerse>()
  for (const [key, verseRows] of grouped) {
    const positions: number[] = []
    const ordered: OccurrenceRow[] = []
    let unpositioned = 0
    for (const row of verseRows) {
      const value = row[positionColumn]
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
        unpositioned += 1
        continue
      }
      positions.push(value)
      ordered.push(row)
    }
    const sorted = ordered
      .map((row) => ({ row, position: row[positionColumn] as number }))
      .sort((left, right) => left.position - right.position)
    const forms = sorted.map((entry) => (entry.row.form ?? '').trim())
    const folded = forms.map((form) => foldOriginalTextToken(form, language))

    const unique = new Set(positions)
    let reason: ExpectedVerse['reason'] = 'complete'
    if (forms.length === 0) reason = 'empty'
    else if (forms.length !== positions.length) reason = 'unpositioned'
    else if (unique.size !== positions.length) reason = 'duplicate'
    else if (!unique.has(1)) reason = 'not-first'
    else if (Math.max(...positions) !== positions.length) reason = 'gap'
    else if (!isParsable(folded)) reason = 'unpositioned'
    else if (unpositioned > 0) reason = 'unpositioned'

    out.set(key, {
      folded: reason === 'complete' ? folded : null,
      forms,
      reason,
    })
  }
  return out
}

class ChapterCache {
  private readonly promises = new Map<string, Promise<OccurrenceRow[]>>()

  constructor(private readonly client: SupabaseClient) {}

  /** Every positioned row in one stored chapter, ordered by position. */
  rows(language: StudyLanguage, book: string, chapter: number): Promise<OccurrenceRow[]> {
    const key = `${language}|${book}|${chapter}`
    const existing = this.promises.get(key)
    if (existing) return existing
    const promise = this.load(language, book, chapter)
    this.promises.set(key, promise)
    return promise
  }

  private async load(language: StudyLanguage, book: string, chapter: number): Promise<OccurrenceRow[]> {
    const table = TABLE_FOR[language]
    const positionColumn = POSITION_COLUMN[language]
    const select = SELECT_FOR[language]
    const variants = bookHelpers.getAllPossibleBookNames(book)
    const rows: OccurrenceRow[] = []
    for (let from = 0; ; from += PAGE) {
      let query = this.client
        .from(table)
        .select(select)
        .in('book', variants)
        .eq('chapter', chapter)
      if (language !== 'greek') query = query.not('word_index', 'is', null)
      const { data, error } = await query
        .order('id', { ascending: true })
        .range(from, from + PAGE - 1)
      if (error) throw new Error(`${table} ${book} ${chapter} rows ${from}: ${error.message}`)
      const batch = (data ?? []) as unknown as OccurrenceRow[]
      rows.push(...batch)
      if (batch.length < PAGE) break
    }
    // A stable numeric order; the per-verse builder sorts again by position.
    rows.sort(
      (left, right) =>
        (left.verse ?? 0) - (right.verse ?? 0) ||
        (left[positionColumn] ?? 0) - (right[positionColumn] ?? 0),
    )
    return rows
  }
}

async function fetchAllCachedRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(CACHE_TABLE)
      .select('id,reference,source_language,original_text')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function tableCount(client: SupabaseClient): Promise<number> {
  const { count, error } = await client.from(CACHE_TABLE).select('id', { count: 'exact', head: true })
  if (error) throw new Error(`cached_translations count: ${error.message}`)
  return count ?? 0
}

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
  if (!Number.isInteger(chapter) || !Number.isInteger(verse)) return null
  return { book: match[1], chapter, verse }
}

const MAX_CONCURRENT = 6

async function mapWithConcurrency<T, R>(
  items: ReadonlyArray<T>,
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let cursor = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await worker(items[index])
    }
  })
  await Promise.all(runners)
  return results
}

interface Plan {
  language: StudyLanguage
  book: string
  chapter: number
  verse: number
  mappedChapter: number
  mappedVerse: number
  mappedDisplay: 'exact' | 'combined' | 'partial' | 'unresolved'
}

async function classify(
  rows: ReadonlyArray<CachedRow>,
  client: SupabaseClient,
): Promise<{ classifications: Classification[]; chaptersFetched: number; chapterRows: number }> {
  const cache = new ChapterCache(client)
  const plans = new Map<string, Plan | { verdict: Verdict }>()
  const chapters = new Set<string>()

  const request = (language: StudyLanguage, book: string, chapter: number) => {
    if (language === 'aramaic') {
      chapters.add(`aramaic|${book}|${chapter}`)
      chapters.add(`hebrew|${book}|${chapter}`)
    } else {
      chapters.add(`${language}|${book}|${chapter}`)
    }
  }

  for (const row of rows) {
    const parsed = parseReference(row.reference)
    if (!parsed) {
      plans.set(row.id, { verdict: 'unparsable-reference' })
      continue
    }
    const language = verseLanguage(row.reference)
    const book = bookHelpers.normalizeBookName(parsed.book)
    const mapped = storedOccurrenceCoordinates(book, parsed.chapter, parsed.verse, language)
    if ('unresolved' in mapped && mapped.unresolved) {
      plans.set(row.id, { verdict: 'mapped-unresolved' })
      continue
    }
    if (mapped.chapter === parsed.chapter && mapped.verse === parsed.verse) {
      // A combined/partial display can return the same first coordinate; it is
      // still not a versification move for this signature.
      plans.set(row.id, { verdict: 'not-moved' })
      continue
    }
    const display = mapped.combined ? 'combined' : mapped.partial ? 'partial' : 'exact'
    plans.set(row.id, {
      language,
      book,
      chapter: parsed.chapter,
      verse: parsed.verse,
      mappedChapter: mapped.chapter,
      mappedVerse: mapped.verse,
      mappedDisplay: display,
    })
    request(language, book, parsed.chapter)
    request(language, book, mapped.chapter)
  }

  const chapterList = [...chapters].map((key) => {
    const [language, book, chapterText] = key.split('|')
    return { language: language as StudyLanguage, book, chapter: Number(chapterText) }
  })
  let chapterRows = 0
  const verseMaps = new Map<string, Map<string, ExpectedVerse>>()

  await mapWithConcurrency(chapterList, MAX_CONCURRENT, async ({ language, book, chapter }) => {
    if (language === 'aramaic') {
      const [aramaic, hebrew] = await Promise.all([
        cache.rows('aramaic', book, chapter),
        cache.rows('hebrew', book, chapter),
      ])
      chapterRows += aramaic.length + hebrew.length
      // The union is per verse. Merging a whole chapter by `word_index` would
      // collapse every verse into one 1..N run, which is exactly the silent
      // loss this audit must not make.
      const union: OccurrenceRow[] = []
      const verses = new Set<number>()
      for (const row of aramaic) if (typeof row.verse === 'number') verses.add(row.verse)
      for (const row of hebrew) if (typeof row.verse === 'number') verses.add(row.verse)
      for (const verse of [...verses].sort((left, right) => left - right)) {
        const primary = aramaic.filter((row) => row.verse === verse)
        const companion = hebrew.filter((row) => row.verse === verse)
        for (const entry of mergeOccurrenceRows<OccurrenceRow>(primary, companion)) {
          union.push(entry.row)
        }
      }
      verseMaps.set(`aramaic|${book}|${chapter}`, expectedVerses(union, 'aramaic'))
      return
    }
    const verseRows = await cache.rows(language, book, chapter)
    chapterRows += verseRows.length
    verseMaps.set(`${language}|${book}|${chapter}`, expectedVerses(verseRows, language))
  })

  const expected = (language: StudyLanguage, book: string, chapter: number, verse: number) => {
    const map = verseMaps.get(`${language}|${book}|${chapter}`)
    return map?.get(verseKey(book, chapter, verse)) ?? null
  }

  const classifications: Classification[] = rows.map((row) => {
    const plan = plans.get(row.id)
    const base: Classification = {
      row,
      verdict: 'matches-neither',
      language: null,
      book: null,
      chapter: null,
      verse: null,
      mappedChapter: null,
      mappedVerse: null,
      atTokens: 0,
      mappedTokens: 0,
      storedTokens: splitTokens(row.original_text).length,
      lengthRelation: null,
      mappedMultisetMatch: false,
      atSubset: false,
      atInOrderSubset: false,
      mappedSubset: false,
    }
    if (!plan || 'verdict' in plan) {
      return { ...base, verdict: (plan as { verdict: Verdict } | undefined)?.verdict ?? 'matches-neither' }
    }

    const language = plan.language
    base.language = language
    base.book = plan.book
    base.chapter = plan.chapter
    base.verse = plan.verse
    base.mappedChapter = plan.mappedChapter
    base.mappedVerse = plan.mappedVerse

    const stored = foldedTokens(row.original_text, language)
    if (stored.length === 0 || !isParsable(stored)) {
      return { ...base, verdict: 'empty-or-non-comparable-text' }
    }

    if (plan.mappedDisplay !== 'exact') {
      return { ...base, verdict: 'ambiguous-mapped-display' }
    }

    const at = expected(language, plan.book, plan.chapter, plan.verse)
    const mapped = expected(language, plan.book, plan.mappedChapter, plan.mappedVerse)
    if (!at || at.reason === 'empty') return { ...base, verdict: 'no-verse-at-reference' }
    if (!mapped || mapped.reason === 'empty') return { ...base, verdict: 'no-verse-at-mapped' }
    if (!at.folded) return { ...base, verdict: 'incomplete-verse-at-reference' }
    if (!mapped.folded) return { ...base, verdict: 'incomplete-verse-at-mapped' }

    base.atTokens = at.folded.length
    base.mappedTokens = mapped.folded.length
    base.lengthRelation =
      stored.length < mapped.folded.length
        ? 'shorter'
        : stored.length > mapped.folded.length
          ? 'longer'
          : 'equal'
    base.mappedMultisetMatch = isMultisetMatch(stored, mapped.folded)
    base.atSubset = isMultisetSubset(stored, at.folded)
    base.atInOrderSubset = isSubsequence(stored, at.folded)
    base.mappedSubset = isMultisetSubset(stored, mapped.folded)

    if (arraysEqual(at.folded, mapped.folded)) {
      return { ...base, verdict: 'identical-expected-text' }
    }
    const matchesAt = arraysEqual(stored, at.folded)
    const matchesMapped = arraysEqual(stored, mapped.folded)
    if (matchesAt && matchesMapped) return { ...base, verdict: 'matches-both' }
    if (matchesAt && base.mappedMultisetMatch) return { ...base, verdict: 'matches-both' }
    if (matchesAt) return { ...base, verdict: 'qualifies' }
    if (matchesMapped) return { ...base, verdict: 'matches-mapped-only' }
    return { ...base, verdict: 'matches-neither' }
  })

  return { classifications, chaptersFetched: chapterList.length, chapterRows }
}

function qualifying(classifications: ReadonlyArray<Classification>): Classification[] {
  return classifications.filter((entry) => entry.verdict === 'qualifies')
}

function countBy<T>(items: ReadonlyArray<T>, key: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return new Map([...counts.entries()].sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])))
}

function printDiagnostics(classifications: ReadonlyArray<Classification>): void {
  const qualifies = qualifying(classifications)
  console.log('')
  console.log('diagnostics')
  console.log(
    'qualifying length vs mapped verse: ' +
      [...countBy(qualifies, (entry) => entry.lengthRelation ?? 'unknown')]
        .map(([key, value]) => `${key}=${value}`)
        .join(' '),
  )
  console.log(
    'qualifying stored-is-mapped-multiset: ' +
      qualifies.filter((entry) => entry.mappedMultisetMatch).length,
  )
  const comparable = classifications.filter((entry) => entry.lengthRelation !== null)
  const looseAt = comparable.filter((entry) => entry.atSubset && !entry.mappedSubset)
  console.log(`moved rows with both verses provable: ${comparable.length}`)
  console.log(
    `  stored is a multiset subset of at-reference and not mapped: ${looseAt.length}` +
      ` (short ${looseAt.filter((entry) => entry.lengthRelation === 'shorter').length},` +
      ` in-order ${looseAt.filter((entry) => entry.atInOrderSubset).length})`,
  )
  console.log(
    `  exact at-reference and not mapped (the strict signature): ${qualifies.length}` +
      ` (short ${qualifies.filter((entry) => entry.lengthRelation === 'shorter').length})`,
  )
  const moved = classifications.filter(
    (entry) => entry.language === 'aramaic' || entry.language === 'greek',
  )
  console.log(`Aramaic/Greek rows whose reference moves: ${moved.length}`)
  for (const [verdict, count] of countBy(moved, (entry) => entry.verdict)) {
    console.log(`  ${verdict.padEnd(34)} ${count}`)
  }
  const sampleVerdicts: Verdict[] = [
    'matches-neither',
    'no-verse-at-reference',
    'no-verse-at-mapped',
    'incomplete-verse-at-reference',
    'ambiguous-mapped-display',
    'identical-expected-text',
  ]
  for (const verdict of sampleVerdicts) {
    const examples = classifications.filter((entry) => entry.verdict === verdict).slice(0, 3)
    for (const entry of examples) {
      console.log(
        `  ${verdict}: ${entry.row.reference} (${entry.language}) ` +
          `stored ${entry.storedTokens}, at ${entry.atTokens}, mapped ${entry.mappedTokens}`,
      )
    }
  }
}

function printReport(
  cachedCount: number,
  classifications: ReadonlyArray<Classification>,
  chaptersFetched: number,
  chapterRows: number,
): void {
  const qualifies = qualifying(classifications)
  console.log(`cached_translations rows: ${cachedCount}`)
  console.log(`stored chapters read for comparison: ${chaptersFetched} (${chapterRows} occurrence rows)`)
  console.log(`qualifying rows: ${qualifies.length}`)
  console.log('')

  console.log('verdicts:')
  for (const [verdict, count] of countBy(classifications, (entry) => entry.verdict)) {
    console.log(`  ${verdict.padEnd(34)} ${count}`)
  }
  console.log('')

  console.log('qualifying by language:')
  for (const [language, count] of countBy(qualifies, (entry) => entry.language ?? 'unknown')) {
    console.log(`  ${language.padEnd(10)} ${count}`)
  }
  console.log('')

  console.log('qualifying by book:')
  for (const [book, count] of countBy(qualifies, (entry) => entry.book ?? 'unknown')) {
    console.log(`  ${book.padEnd(18)} ${count}`)
  }
  console.log('')

  console.log('examples:')
  for (const entry of qualifies.slice(0, 5)) {
    const mapped = `${entry.mappedChapter}:${entry.mappedVerse}`
    console.log(
      `  ${entry.row.reference} -> stored ${mapped} (${entry.language}, ${entry.atTokens} tokens)` +
        ` id=${entry.row.id}`,
    )
  }
}

interface SnapshotRow extends Record<string, unknown> {
  id: string
  reference: string
}

async function fetchFullRows(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<SnapshotRow[]> {
  const rows: SnapshotRow[] = []
  for (let index = 0; index < ids.length; index += DELETE_BATCH) {
    const batch = ids.slice(index, index + DELETE_BATCH)
    const { data, error } = await client.from(CACHE_TABLE).select('*').in('id', batch)
    if (error) throw new Error(`snapshot rows ${index}-${index + batch.length - 1}: ${error.message}`)
    rows.push(...((data ?? []) as SnapshotRow[]))
  }
  if (rows.length !== ids.length) {
    throw new Error(`snapshot read returned ${rows.length} rows for ${ids.length} ids`)
  }
  return rows
}

function snapshotPath(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}`
  return `/tmp/cached-translations-old-versification-${stamp}.json.gz`
}

function writeSnapshot(path: string, rows: ReadonlyArray<SnapshotRow>): void {
  writeFileSync(path, gzipSync(Buffer.from(`${JSON.stringify(rows, null, 2)}\n`, 'utf8')))
}

function readSnapshot(path: string): SnapshotRow[] {
  const rows = JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) as SnapshotRow[]
  if (!Array.isArray(rows)) throw new Error(`${path} is not a JSON array`)
  const ids = new Set(rows.map((row) => row.id))
  if (ids.size !== rows.length) throw new Error(`${path} has duplicate ids`)
  return rows
}

function verifySnapshot(path: string, expectedIds: ReadonlySet<string>): SnapshotRow[] {
  const rows = readSnapshot(path)
  if (rows.length !== expectedIds.size) {
    throw new Error(`${path} has ${rows.length} rows but ${expectedIds.size} qualify now`)
  }
  const ids = new Set(rows.map((row) => row.id))
  for (const id of expectedIds) {
    if (!ids.has(id)) throw new Error(`${path} is missing qualifying id ${id}`)
  }
  return rows
}

async function probeDeletePermission(client: SupabaseClient): Promise<void> {
  const { data, error } = await client.from(CACHE_TABLE).delete().eq('id', NIL_UUID).select('id')
  if (error) throw new Error(`service-role delete is not usable: ${error.message}`)
  if ((data?.length ?? 0) !== 0) throw new Error('nil-UUID probe unexpectedly deleted a row')
}

async function deleteByIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<number> {
  let deleted = 0
  for (let index = 0; index < ids.length; index += DELETE_BATCH) {
    const batch = ids.slice(index, index + DELETE_BATCH)
    const { data, error } = await client.from(CACHE_TABLE).delete().in('id', batch).select('id')
    if (error) throw new Error(`delete batch ${index}-${index + batch.length - 1}: ${error.message}`)
    const returned = data?.length ?? 0
    if (returned !== batch.length) {
      throw new Error(`delete batch ${index} returned ${returned} rows for ${batch.length} ids; stopping`)
    }
    deleted += returned
    console.log(`  deleted ${deleted}/${ids.length}`)
  }
  return deleted
}

export interface SnapshotComparison {
  path: string
  snapshotRows: number
  qualifyingRows: number
  /** Qualifying ids absent from the snapshot. */
  missingFromSnapshot: string[]
  /** Snapshot ids that no longer qualify. */
  staleInSnapshot: string[]
}

/**
 * Compare the snapshot's id set with today's qualifying set, in both
 * directions. `verifySnapshot` only proves containment and cardinality; this
 * also names any id that moved, so a report can say exactly what changed.
 */
export function compareSnapshotIds(
  path: string,
  snapshotRows: ReadonlyArray<{ id: string }>,
  qualifyingIds: ReadonlySet<string>,
): SnapshotComparison {
  const snapshotIds = new Set(snapshotRows.map((row) => row.id))
  const missingFromSnapshot = [...qualifyingIds].filter((id) => !snapshotIds.has(id))
  const staleInSnapshot = [...snapshotIds].filter((id) => !qualifyingIds.has(id))
  return {
    path,
    snapshotRows: snapshotRows.length,
    qualifyingRows: qualifyingIds.size,
    missingFromSnapshot,
    staleInSnapshot,
  }
}

function printSnapshotComparison(comparison: SnapshotComparison): void {
  console.log('')
  console.log(`snapshot: ${comparison.path}`)
  console.log(`snapshot rows: ${comparison.snapshotRows}`)
  console.log(`qualifying rows now: ${comparison.qualifyingRows}`)
  console.log(
    `counts ${comparison.snapshotRows === comparison.qualifyingRows ? 'match' : 'DIFFER'}; ` +
      `ids absent from snapshot: ${comparison.missingFromSnapshot.length}; ` +
      `snapshot ids no longer qualifying: ${comparison.staleInSnapshot.length}`,
  )
  for (const id of comparison.missingFromSnapshot.slice(0, 10)) console.log(`  missing: ${id}`)
  for (const id of comparison.staleInSnapshot.slice(0, 10)) console.log(`  stale:   ${id}`)
}

async function countPresentIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<number> {
  let present = 0
  for (let index = 0; index < ids.length; index += DELETE_BATCH) {
    const batch = ids.slice(index, index + DELETE_BATCH)
    const { data, error } = await client.from(CACHE_TABLE).select('id').in('id', batch)
    if (error) throw new Error(`post-delete id check ${index}: ${error.message}`)
    present += data?.length ?? 0
  }
  return present
}

async function countReferenceRows(client: SupabaseClient, references: ReadonlyArray<string>): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  for (const reference of references) {
    const { count, error } = await client
      .from(CACHE_TABLE)
      .select('id', { count: 'exact', head: true })
      .eq('reference', reference)
    if (error) throw new Error(`reference check ${reference}: ${error.message}`)
    counts.set(reference, count ?? 0)
  }
  return counts
}

function readFlag(argv: ReadonlyArray<string>, name: string): string | null {
  const prefix = `--${name}=`
  const value = argv.find((argument) => argument.startsWith(prefix))
  return value ? value.slice(prefix.length) : null
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const has = (name: string) => argv.some((argument) => argument === `--${name}` || argument.startsWith(`--${name}=`))
  const mode = has('apply')
    ? 'apply'
    : has('snapshot')
      ? 'snapshot'
      : has('verify-snapshot')
        ? 'verify-snapshot'
        : has('dry-run')
          ? 'dry-run'
          : 'report'

  const { url, key } = credentials()
  const client = createClient(url, key, { auth: { persistSession: false } })

  const cachedRows = await fetchAllCachedRows(client)
  const totalBefore = await tableCount(client)
  if (cachedRows.length !== totalBefore) {
    throw new Error(`paged ${cachedRows.length} cached rows but the table reports ${totalBefore}`)
  }

  const { classifications, chaptersFetched, chapterRows } = await classify(cachedRows, client)
  printReport(totalBefore, classifications, chaptersFetched, chapterRows)
  if (argv.includes('--diagnose')) printDiagnostics(classifications)

  const qualifies = qualifying(classifications).slice().sort((left, right) => {
    const byReference = left.row.reference.localeCompare(right.row.reference)
    return byReference !== 0 ? byReference : left.row.id.localeCompare(right.row.id)
  })

  if (mode === 'report') return

  if (mode === 'dry-run') {
    await probeDeletePermission(client)
    console.log('')
    console.log(`dry run: would delete ${qualifies.length} rows (nothing written)`)
    for (const entry of qualifies) {
      console.log(
        `  ${entry.row.id}  ${entry.row.reference}  ${entry.language}  ` +
          `${entry.chapter}:${entry.verse} -> ${entry.mappedChapter}:${entry.mappedVerse}`,
      )
    }
    return
  }

  if (mode === 'verify-snapshot') {
    const path = readFlag(argv, 'verify-snapshot') ?? readFlag(argv, 'snapshot')
    if (!path) throw new Error('--verify-snapshot requires --verify-snapshot=<path>')
    const snapshotRows = readSnapshot(path)
    const comparison = compareSnapshotIds(path, snapshotRows, new Set(qualifies.map((entry) => entry.row.id)))
    printSnapshotComparison(comparison)
    const exact =
      comparison.missingFromSnapshot.length === 0 &&
      comparison.staleInSnapshot.length === 0 &&
      comparison.snapshotRows === comparison.qualifyingRows
    if (!exact) throw new Error('the qualifying set no longer matches the snapshot exactly; refusing to proceed')
    console.log('qualifying id set matches the snapshot exactly')
    return
  }

  if (mode === 'snapshot') {
    const path = readFlag(argv, 'out') ?? snapshotPath()
    const rows = await fetchFullRows(
      client,
      qualifies.map((entry) => entry.row.id),
    )
    writeSnapshot(path, rows)
    const verified = verifySnapshot(path, new Set(qualifies.map((entry) => entry.row.id)))
    console.log('')
    console.log(`snapshot: ${path}`)
    console.log(`snapshot rows: ${verified.length} (parse verified, ids match the qualifying set)`)
    console.log(`snapshot bytes: ${statSync(path).size}`)
    return
  }

  // apply
  const path = readFlag(argv, 'snapshot')
  if (!path) throw new Error('--apply requires --snapshot=<path>')
  const expectedIds = new Set(qualifies.map((entry) => entry.row.id))
  const snapshotRows = readSnapshot(path)
  printSnapshotComparison(compareSnapshotIds(path, snapshotRows, expectedIds))
  verifySnapshot(path, expectedIds)
  console.log('qualifying id set matches the snapshot exactly; proceeding')

  await probeDeletePermission(client)
  console.log('service-role delete verified with a nil-UUID probe; deleting by id only')

  const deletedIds = snapshotRows.map((row) => row.id)
  const deleted = await deleteByIds(client, deletedIds)

  console.log('')
  console.log('post-delete checks')
  const stillPresent = await countPresentIds(client, deletedIds)
  console.log(`deleted ids still present: ${stillPresent}`)
  if (stillPresent !== 0) throw new Error(`${stillPresent} deleted ids are still present`)

  const spotReferences = ['Psalms 89:38', 'Psalms 63:11', 'Deuteronomy 13:17', 'Numbers 30:7']
  const referenceCounts = await countReferenceRows(client, spotReferences)
  for (const [reference, count] of referenceCounts) {
    console.log(`  ${reference}: ${count} row(s) remaining`)
  }

  const afterRows = await fetchAllCachedRows(client)
  const totalAfter = await tableCount(client)
  const after = await classify(afterRows, client)
  const remaining = qualifying(after.classifications).length

  console.log('')
  console.log(`deleted rows: ${deleted}`)
  console.log(`table count: ${totalBefore} -> ${totalAfter} (delta ${totalBefore - totalAfter})`)
  console.log(`qualifying rows after: ${remaining}`)
  if (totalBefore - totalAfter !== deleted) {
    throw new Error(`table delta ${totalBefore - totalAfter} does not equal deleted ${deleted}`)
  }
  if (deleted !== deletedIds.length) {
    throw new Error(`deleted ${deleted} rows for ${deletedIds.length} snapshot ids`)
  }
  if (remaining !== 0) {
    throw new Error(`classification still reports ${remaining} qualifying rows`)
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
