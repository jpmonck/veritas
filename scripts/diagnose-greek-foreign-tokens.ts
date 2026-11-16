/**
 * Read-only diagnosis of the `foreign-tokens` class in
 * `cached_translations.original_text` for English Greek AIV rows.
 *
 * Re-runs the classification of `scripts/repair-greek-original-text.ts`
 * against the live table, then tries to answer "where did this text come
 * from?" by matching the stored token multiset against every stored Greek
 * verse in `greek_occurrences` (text_base = 'na'):
 *
 *   - full  : stored multiset == the verse's full form multiset
 *   - dedup : stored multiset == one first form per distinct Strong's number
 *             (the shape the pre-2026-10-18 table key produced)
 *   - best  : the verse that contains the largest share of the stored tokens
 *
 * Nothing is written to the database. Output is a JSON report (default
 * /tmp/greek-foreign-tokens-diagnosis.json) plus a console summary and sample.
 *
 * Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/diagnose-greek-foreign-tokens.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { assessOccurrenceCoverage } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates, storedOccurrenceVerses } from '../lib/bible/occurrence-coordinates'
import { verseLanguage } from '../lib/bible/verse-language'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import * as bookHelpers from '../utils/book-helpers'

const CACHE_TABLE = 'cached_translations'
const OCCURRENCE_TABLE = 'greek_occurrences'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 20_000

const GREEK_BOOK_ORDER = [
  'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans',
  '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
  'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
  '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews',
  'James', '1 Peter', '2 Peter', '1 John', '2 John',
  '3 John', 'Jude', 'Revelation',
]

interface CachedRow {
  id: string
  reference: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string
  created_at: string | null
  metadata: Record<string, unknown> | null
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  position: number | null
  form: string | null
  strongs_number: string | null
}

interface VerseEntry {
  key: string
  book: string
  chapter: number
  verse: number
  forms: string[]
  folded: string[]
  dedupFolded: string[]
  counts: Map<string, number>
  distinctStrongs: number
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

/** The stored tokens (with multiplicity) that the derived verse does not hold. */
function missingTokens(stored: ReadonlyArray<string>, derived: ReadonlyArray<string>): string[] {
  const available = countsOf(derived)
  const missing: string[] = []
  for (const token of stored) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) missing.push(token)
    else available.set(token, remaining - 1)
  }
  return missing
}

function arraysEqual(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

function signature(tokens: ReadonlyArray<string>): string {
  return [...tokens].sort().join(' ')
}

async function fetchCachedRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(CACHE_TABLE)
      .select('id,reference,generation_mode,original_text,transliteration,translation,created_at,metadata')
      .eq('ui_language', 'en')
      .eq('source_language', 'greek')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function fetchGreekRows(client: SupabaseClient): Promise<Map<string, OccurrenceRow[]>> {
  const byVerse = new Map<string, OccurrenceRow[]>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(OCCURRENCE_TABLE)
      .select('book,chapter,verse,position,form,strongs_number')
      .eq('text_base', 'na')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${OCCURRENCE_TABLE} ${from}: ${error.message}`)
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
  forms: string[]
  problem: string | null
  detail: string
  coordinates: Array<{ chapter: number; verse: number }>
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
    return { text: '', forms: [], problem: 'unmapped', detail: 'no stored Greek verse', coordinates }
  }
  const forms: string[] = []
  for (const coordinate of coordinates) {
    let rows: OccurrenceRow[] | undefined
    for (const variant of variants) {
      rows = byVerse.get(`${variant}|${coordinate.chapter}|${coordinate.verse}`)
      if (rows) break
    }
    if (!rows || rows.length === 0) {
      return { text: '', forms: [], problem: 'oracle-incomplete', detail: `${coordinate.chapter}:${coordinate.verse}`, coordinates }
    }
    const coverage = assessOccurrenceCoverage({ language: 'greek', positions: rows.map((row) => row.position) })
    if (!coverage.complete) {
      return { text: '', forms: [], problem: 'oracle-incomplete', detail: coverage.reason, coordinates }
    }
    const ordered = rows
      .map((row) => ({ row, position: row.position as number }))
      .sort((left, right) => left.position - right.position)
    for (const entry of ordered) {
      const form = (entry.row.form ?? '').trim()
      if (form.length > 0) forms.push(form)
    }
  }
  return { text: forms.join(' '), forms, problem: null, detail: `${coordinates.length} verse(s)`, coordinates }
}

function classify(
  byVerse: Map<string, OccurrenceRow[]>,
  row: CachedRow,
): { classification: string; derived: Derived; storedFolded: string[]; derivedFolded: string[]; missing: number; extra: number } {
  const storedFolded = folded(row.original_text)
  const empty: Derived = { text: '', forms: [], problem: 'unmapped', detail: '', coordinates: [] }
  if (verseLanguage(row.reference) !== 'greek') {
    return { classification: 'unmapped', derived: empty, storedFolded, derivedFolded: [], missing: 0, extra: 0 }
  }
  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) {
    return { classification: 'unmapped', derived: empty, storedFolded, derivedFolded: [], missing: 0, extra: 0 }
  }
  const book = bookHelpers.normalizeBookName(match[1])
  const chapter = Number(match[2])
  const verse = Number(match[3])
  // A `combined` English verse prints more than one stored verse; one stored
  // string cannot be proven by a single-coordinate oracle, so the prior repair
  // refused it. Mirror that guard so the class counts match exactly.
  if (storedOccurrenceCoordinates(book, chapter, verse, 'greek').combined) {
    return { classification: 'mapped-display', derived: empty, storedFolded, derivedFolded: [], missing: 0, extra: 0 }
  }
  const derived = deriveVerse(byVerse, book, chapter, verse)
  if (derived.problem) {
    return { classification: derived.problem, derived, storedFolded, derivedFolded: [], missing: 0, extra: 0 }
  }
  if (derived.forms.length === 0) {
    return { classification: 'empty', derived, storedFolded, derivedFolded: [], missing: 0, extra: 0 }
  }
  const derivedFolded = splitTokens(derived.text).map((token) => foldOriginalTextToken(token, 'greek'))
  const missing = missingCount(storedFolded, derivedFolded)
  const extra = extraCount(storedFolded, derivedFolded)
  if (storedFolded.length === 0) {
    return { classification: 'empty', derived, storedFolded, derivedFolded, missing, extra }
  }
  if (arraysEqual(storedFolded, derivedFolded)) {
    return {
      classification: (row.original_text ?? '') === derived.text ? 'identical' : 'faithful-variant',
      derived,
      storedFolded,
      derivedFolded,
      missing,
      extra,
    }
  }
  if (missing === 0 && extra === 0) {
    return { classification: 'permutation', derived, storedFolded, derivedFolded, missing, extra }
  }
  if (missing === 0) {
    return {
      classification: storedFolded.length < derivedFolded.length ? 'fragment' : 'longer',
      derived,
      storedFolded,
      derivedFolded,
      missing,
      extra,
    }
  }
  return { classification: 'foreign-tokens', derived, storedFolded, derivedFolded, missing, extra }
}

function buildVerses(byVerse: Map<string, OccurrenceRow[]>): VerseEntry[] {
  const entries: VerseEntry[] = []
  for (const [key, rows] of byVerse) {
    const [book, chapter, verse] = key.split('|')
    const ordered = rows
      .map((row) => ({ row, position: row.position as number }))
      .sort((left, right) => left.position - right.position)
    const forms = splitTokens(ordered.map((entry) => (entry.row.form ?? '').trim()).filter(Boolean).join(' '))
    const dedupForms: string[] = []
    const seen = new Set<string>()
    for (const entry of ordered) {
      const strongs = entry.row.strongs_number
      if (!strongs || seen.has(strongs)) continue
      seen.add(strongs)
      const form = (entry.row.form ?? '').trim()
      if (form.length > 0) dedupForms.push(form)
    }
    const foldedForms = forms.map((token) => foldOriginalTextToken(token, 'greek'))
    const strongs = new Set(ordered.map((entry) => entry.row.strongs_number).filter((value): value is string => Boolean(value)))
    entries.push({
      key,
      book,
      chapter: Number(chapter),
      verse: Number(verse),
      forms,
      folded: foldedForms,
      dedupFolded: dedupForms.map((token) => foldOriginalTextToken(token, 'greek')),
      counts: countsOf(foldedForms),
      distinctStrongs: strongs.size,
    })
  }
  return entries
}

function canonicalBookIndex(book: string): number {
  const index = GREEK_BOOK_ORDER.indexOf(bookHelpers.normalizeBookName(book))
  return index
}

interface Match {
  key: string
  book: string
  chapter: number
  verse: number
  coverage: number
  matched: number
  extra: number
  bookOffset: number | null
  chapterOffset: number
  verseOffset: number
  sameChapterVerse: boolean
}

function bestContainment(
  verses: VerseEntry[],
  storedFolded: string[],
  preferredKeys: ReadonlySet<string>,
): Match | null {
  const storedCounts = countsOf(storedFolded)
  let best: Match | null = null
  for (const verse of verses) {
    let matched = 0
    for (const [token, need] of storedCounts) {
      const have = verse.counts.get(token) ?? 0
      matched += Math.min(need, have)
    }
    if (matched === 0) continue
    const coverage = matched / storedFolded.length
    const extra = verse.folded.length - matched
    const candidate: Match = {
      key: verse.key,
      book: verse.book,
      chapter: verse.chapter,
      verse: verse.verse,
      coverage,
      matched,
      extra,
      bookOffset: null,
      chapterOffset: 0,
      verseOffset: 0,
      sameChapterVerse: false,
    }
    if (
      !best ||
      candidate.coverage > best.coverage ||
      (candidate.coverage === best.coverage && candidate.extra < best.extra) ||
      (candidate.coverage === best.coverage &&
        candidate.extra === best.extra &&
        preferredKeys.has(candidate.key) &&
        !preferredKeys.has(best.key))
    ) {
      best = candidate
    }
  }
  return best
}

function relation(
  ownBook: string,
  ownChapter: number,
  ownVerse: number,
  match: Match,
  mappedKeys: ReadonlySet<string>,
):
  | 'mapped-own-verse'
  | 'raw-unmapped-coordinate'
  | 'same-chapter-verse-other-book'
  | 'same-chapter-other-verse'
  | 'other-book'
  | 'other' {
  const ownIndex = canonicalBookIndex(ownBook)
  const matchIndex = canonicalBookIndex(match.book)
  if (mappedKeys.has(match.key)) return 'mapped-own-verse'
  if (match.key === `${ownBook}|${ownChapter}|${ownVerse}`) return 'raw-unmapped-coordinate'
  if (match.chapter === ownChapter && match.verse === ownVerse && matchIndex !== ownIndex) {
    return 'same-chapter-verse-other-book'
  }
  if (matchIndex === ownIndex && match.chapter === ownChapter) return 'same-chapter-other-verse'
  if (matchIndex !== ownIndex) return 'other-book'
  return 'other'
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const outFlag = argv.find((argument) => argument.startsWith('--out='))
  const out = outFlag ? outFlag.slice('--out='.length) : '/tmp/greek-foreign-tokens-diagnosis.json'
  const sampleLimitFlag = argv.find((argument) => argument.startsWith('--sample='))
  const sampleLimit = sampleLimitFlag ? Number(sampleLimitFlag.slice('--sample='.length)) : 30

  const { url, key } = credentials()
  const client = boundedClient(url, key)
  const [cachedRows, byVerse] = await Promise.all([fetchCachedRows(client), fetchGreekRows(client)])
  const verses = buildVerses(byVerse)
  const fullSig = new Map<string, VerseEntry[]>()
  const dedupSig = new Map<string, VerseEntry[]>()
  for (const verse of verses) {
    const full = signature(verse.folded)
    const dedup = signature(verse.dedupFolded)
    const f = fullSig.get(full)
    if (f) f.push(verse)
    else fullSig.set(full, [verse])
    const d = dedupSig.get(dedup)
    if (d) d.push(verse)
    else dedupSig.set(dedup, [verse])
  }

  const classCounts = new Map<string, number>()
  const rows: unknown[] = []
  const inventoryPath = 'docs/audits/2026-11-15-greek-original-text-inventory.json'
  const inventory = existsSync(inventoryPath)
    ? (JSON.parse(readFileSync(inventoryPath, 'utf8')) as { rows: Array<{ id: string }>; measured_at: string })
    : null
  const cachedIds = new Set(cachedRows.map((row) => row.id))
  const inventoryIds = new Set((inventory?.rows ?? []).map((row) => row.id))
  const notInInventory = [...cachedIds].filter((id) => !inventoryIds.has(id))
  const missingFromInventory = [...inventoryIds].filter((id) => !cachedIds.has(id))
  for (const row of cachedRows) {
    const result = classify(byVerse, row)
    classCounts.set(result.classification, (classCounts.get(result.classification) ?? 0) + 1)
    if (result.classification !== 'foreign-tokens') continue

    const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)!
    const ownBook = bookHelpers.normalizeBookName(match[1])
    const ownChapter = Number(match[2])
    const ownVerse = Number(match[3])
    const ownKey = `${ownBook}|${ownChapter}|${ownVerse}`
    const mappedKeys = new Set(
      storedOccurrenceVerses(ownBook, ownChapter, ownVerse, 'greek').map(
        (coordinate) => `${ownBook}|${coordinate.chapter}|${coordinate.verse}`,
      ),
    )
    const storedFolded = result.storedFolded
    const storedSig = signature(storedFolded)
    const fullMatches = (fullSig.get(storedSig) ?? []).map((verse) => verse.key)
    const dedupMatches = (dedupSig.get(storedSig) ?? []).map((verse) => verse.key)
    const best = bestContainment(verses, storedFolded, mappedKeys)
    const inOwn = missingCount(storedFolded, result.derivedFolded)
    const extraOwn = extraCount(storedFolded, result.derivedFolded)
    const bestVerse = best ? verses.find((verse) => verse.key === best.key) ?? null : null
    rows.push({
      id: row.id,
      reference: row.reference,
      target_book: ownBook,
      generation_mode: row.generation_mode,
      created_at: row.created_at ?? null,
      stored_tokens: storedFolded.length,
      own_derived_tokens: result.derivedFolded.length,
      missing_from_own: inOwn,
      extra_vs_own: extraOwn,
      stored_subset_of_own: inOwn === 0,
      missing_tokens: missingTokens(storedFolded, result.derivedFolded),
      stored: row.original_text,
      own_derived: result.derived.text,
      raw_coordinate: ownKey,
      mapped_coordinates: [...mappedKeys],
      exact_full_matches: fullMatches,
      exact_dedup_matches: dedupMatches,
      best: best
        ? {
            ...best,
            relation: relation(ownBook, ownChapter, ownVerse, best, mappedKeys),
            source_distinct_strongs: bestVerse?.distinctStrongs ?? null,
            source_full_tokens: bestVerse?.folded.length ?? null,
            stored_subset_of_source: best.coverage === 1,
          }
        : null,
      has_source_text_hash: Boolean(row.metadata && 'sourceTextHash' in row.metadata),
      translation: row.translation,
      transliteration: row.transliteration,
    })
  }

  const foreign = rows as Array<{
    id: string
    reference: string
    target_book: string
    created_at: string | null
    stored_tokens: number
    own_derived_tokens: number
    missing_from_own: number
    stored_subset_of_own: boolean
    missing_tokens: string[]
    stored: string | null
    own_derived: string
    exact_full_matches: string[]
    exact_dedup_matches: string[]
    best: (Match & {
      relation: string
      source_distinct_strongs: number | null
      source_full_tokens: number | null
      stored_subset_of_source: boolean
    }) | null
    has_source_text_hash: boolean
  }>

  const relations = new Map<string, number>()
  const sameCV = new Map<string, number>()
  const targetBooks = new Map<string, number>()
  const sourceBooks = new Map<string, number>()
  const patterns = new Map<string, number>()
  const createdMonths = new Map<string, number>()
  let exactFull = 0
  let exactDedup = 0
  let ownVerseBest = 0
  let noMatch = 0
  let storedTokenEqualsDistinctStrongs = 0
  for (const entry of foreign) {
    const rel = entry.best?.relation ?? 'none'
    relations.set(rel, (relations.get(rel) ?? 0) + 1)
    targetBooks.set(entry.target_book, (targetBooks.get(entry.target_book) ?? 0) + 1)
    createdMonths.set((entry.created_at ?? 'null').slice(0, 7), (createdMonths.get((entry.created_at ?? 'null').slice(0, 7)) ?? 0) + 1)
    if (entry.exact_full_matches.length > 0) exactFull += 1
    if (entry.exact_dedup_matches.length > 0) exactDedup += 1
    if (entry.best && entry.best.coverage === 1) {
      if (entry.best.relation === 'mapped-own-verse') ownVerseBest += 1
    }
    if (entry.best?.source_distinct_strongs != null && entry.stored_tokens === entry.best.source_distinct_strongs) {
      storedTokenEqualsDistinctStrongs += 1
    }
    if (!entry.best || entry.best.coverage < 0.6) noMatch += 1
    if (entry.best) {
      sourceBooks.set(entry.best.book, (sourceBooks.get(entry.best.book) ?? 0) + 1)
      const label =
        entry.best.relation === 'same-chapter-verse-other-book'
          ? `same ${entry.best.chapter}:${entry.best.verse} in another book`
          : entry.best.relation === 'mapped-own-verse'
            ? 'mapped own verse'
            : entry.best.relation
      patterns.set(label, (patterns.get(label) ?? 0) + 1)
    }
    if (entry.best && entry.best.relation === 'same-chapter-verse-other-book') {
      sameCV.set(entry.best.book, (sameCV.get(entry.best.book) ?? 0) + 1)
    }
  }

  const payload = {
    measured_at: new Date().toISOString(),
    project_id: 'quxkresmbyfgfzaemadj',
    table: 'public.cached_translations',
    predicate: "ui_language = 'en' and source_language = 'greek'",
    cached_rows: cachedRows.length,
    occurrence_verses: verses.length,
    inventory: inventory
      ? {
          measured_at: inventory.measured_at,
          rows: inventory.rows.length,
          cached_ids_not_in_inventory: notInInventory.length,
          inventory_ids_missing_from_cache: missingFromInventory.length,
          not_in_inventory_refs: notInInventory.slice(0, 20),
        }
      : null,
    classes: Object.fromEntries([...classCounts].sort((left, right) => right[1] - left[1])),
    foreign_tokens: foreign.length,
    summary: {
      exact_full_matches: exactFull,
      exact_dedup_matches: exactDedup,
      best_is_own_verse: ownVerseBest,
      best_coverage_below_0_6: noMatch,
      relations: Object.fromEntries([...relations].sort((left, right) => right[1] - left[1])),
      patterns: Object.fromEntries([...patterns].sort((left, right) => right[1] - left[1])),
      same_chapter_verse_source_book: Object.fromEntries([...sameCV].sort((left, right) => right[1] - left[1])),
      source_book: Object.fromEntries([...sourceBooks].sort((left, right) => right[1] - left[1])),
      target_book: Object.fromEntries([...targetBooks].sort((left, right) => right[1] - left[1])),
      created_month: Object.fromEntries([...createdMonths].sort((left, right) => right[1] - left[1])),
      stored_tokens_equal_source_distinct_strongs: storedTokenEqualsDistinctStrongs,
    },
    rows,
  }
  writeFileSync(out, `${JSON.stringify(payload, null, 2)}\n`)

  console.log(`cached English Greek rows: ${cachedRows.length}`)
  console.log(`stored Greek verses: ${verses.length}`)
  if (inventory) {
    console.log(
      `inventory ${inventory.measured_at} rows ${inventory.rows.length}; cached ids not in inventory ${notInInventory.length}; inventory ids missing from cache ${missingFromInventory.length}`,
    )
    if (notInInventory.length > 0) console.log(`  not in inventory: ${notInInventory.slice(0, 20).join(', ')}`)
    if (missingFromInventory.length > 0) console.log(`  missing from cache: ${missingFromInventory.slice(0, 20).join(', ')}`)
  }
  console.log('classes:')
  for (const [cls, count] of [...classCounts].sort((left, right) => right[1] - left[1])) {
    console.log(`  ${cls.padEnd(18)} ${count}`)
  }
  console.log('')
  console.log(`foreign-tokens: ${foreign.length}`)
  console.log(`  exact full-verse multiset match:  ${exactFull}`)
  console.log(`  exact dedup-verse multiset match: ${exactDedup}`)
  console.log(`  best match coverage >= 1:          ${foreign.filter((entry) => entry.best?.coverage === 1).length}`)
  console.log(`  best coverage < 0.6 (no source):   ${noMatch}`)
  console.log(`  carrying metadata.sourceTextHash:  ${foreign.filter((entry) => entry.has_source_text_hash).length}`)
  console.log(`  stored tokens == source distinct Strong's: ${storedTokenEqualsDistinctStrongs}`)
  console.log('  best-match relations:')
  for (const [rel, count] of [...relations].sort((left, right) => right[1] - left[1])) {
    console.log(`    ${rel.padEnd(34)} ${count}`)
  }
  console.log('  source book:')
  for (const [book, count] of [...sourceBooks].sort((left, right) => right[1] - left[1])) {
    console.log(`    ${book.padEnd(34)} ${count}`)
  }
  console.log('  target book:')
  for (const [book, count] of [...targetBooks].sort((left, right) => right[1] - left[1])) {
    console.log(`    ${book.padEnd(34)} ${count}`)
  }
  console.log('  created month:')
  for (const [month, count] of [...createdMonths].sort((left, right) => left[0].localeCompare(right[0]))) {
    console.log(`    ${month}  ${count}`)
  }
  console.log('  best-match patterns:')
  for (const [pattern, count] of [...patterns].sort((left, right) => right[1] - left[1])) {
    console.log(`    ${pattern.padEnd(38)} ${count}`)
  }
  console.log('')

  for (const entry of foreign.slice(0, sampleLimit)) {
    console.log(`--- ${entry.reference} (${entry.stored_tokens} tokens)`)
    console.log(`  stored:  ${entry.stored ?? ''}`)
    console.log(`  own:     ${entry.own_derived}`)
    console.log(
      `  exactFull=${entry.exact_full_matches.join(',') || '-'} exactDedup=${entry.exact_dedup_matches.join(',') || '-'}`,
    )
    if (entry.best) {
      console.log(
        `  best:    ${entry.best.key} coverage=${entry.best.coverage.toFixed(2)} matched=${entry.best.matched}/${entry.stored_tokens} extra=${entry.best.extra} rel=${entry.best.relation}`,
      )
    }
  }
  console.log('')
  console.log(`report: ${out}`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
