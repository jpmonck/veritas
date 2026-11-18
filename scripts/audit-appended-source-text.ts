/**
 * Read-only audit: does any cached row's stored source carry material its own
 * verse does not have?
 *
 * The defect this exists to find (2026-11-18): `cached_translations` served
 * Genesis 1:1 as
 *
 *   "In the beginning, God created the heavens and the earth—the LORD God."
 *
 * The stored `original_text` was the seven oracle tokens plus
 * `אֱלֹהִים אֱלֹהִים`; the transliteration carried `YHWH`; the fourth word study
 * was `יְהֹוָה`; and `metadata.originalTextDerivation` already recorded
 * `unverifiable, storedTokens 9, oracleTokens 7`. The row was served anyway.
 *
 * Direction matters. A stored text *shorter* than the oracle is the benign
 * direction — an omission, a coarser segmentation, or a shorter edition (the
 * whole `reordered` bucket, John 1:1–1:25, looks like this). **The
 * contamination signature is stored material the oracle does not have**, which
 * is why this audit does not count tokens: it asks whether the stored token
 * sequence is a subsequence of the oracle sequence, and when it is not,
 * separates "longer written" from "same length, different text".
 *
 * The four outcomes that matter:
 *
 *   duplicated   stored is longer and every surplus token is a word the oracle
 *                already returned — the verse's own words written twice. No
 *                oracle omission can produce that, so it is provably wrong.
 *                Genesis 1:1 is this case (אֱלֹהִים twice).
 *   foreign      stored is longer and at least one surplus token is not in the
 *                oracle at all — another verse's or another lemma's material
 *                appended (the Song of Songs / H7462 shape).
 *   substituted  same length, different tokens: not an append, not an omission.
 *   interleaved  shorter, but not a subsequence: an omission plus an addition.
 *
 * Only `duplicated` and `foreign` are counted as appended source material.
 * `duplicated` is further gated on a complete oracle run (positions 1..N, no
 * holes), because an oracle that lost rows cannot prove a surplus is extra.
 *
 * Two further facts are recorded for every flagged row rather than guessed at:
 *
 *   - whether the English carries the appended material. The script cannot
 *     prove that from the source text alone, so it reports the English and the
 *     surplus tokens' lexicon evidence (`englishSignal`), and the operator
 *     adjudicates every row by reading it. A bad `original_text` under clean
 *     English is a provenance defect; a bad English is false Scripture.
 *   - whether every `word_studies` entry names a word the verse contains. A
 *     study for `יְהֹוָה` on Genesis 1:1 is the same contamination reaching a
 *     second reader-visible field.
 *
 * Also written: the prose digest (`scripts/lib/cached-prose-digest.ts`) before
 * any repair and the row count, so a later repair can prove it moved nothing
 * but the fields it owns.
 *
 * No writes. Every read goes through `readOnlyClient`, which removes the write
 * verbs from the object this process can reach. Run:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-appended-source-text.ts [--json=docs/audits/x.json] [--limit=200]
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { combineDigests, snapshotRows, type DigestRow } from './lib/cached-prose-digest'
import { storedOccurrenceCoordinates, storedOccurrenceVerses } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { getAllPossibleBookNames, normalizeBookName } from '../utils/book-helpers'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const OUTPUT_PATH = 'docs/audits/2026-11-18-appended-source-text.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 60_000

type Language = 'greek' | 'hebrew' | 'aramaic'

const ORACLE_TABLE: Record<Language, string> = {
  greek: 'greek_occurrences',
  hebrew: 'hebrew_occurrences',
  aramaic: 'aramaic_occurrences',
}
const LEXICON_TABLE: Record<Language, string> = {
  greek: 'greek_words',
  hebrew: 'hebrew_words',
  aramaic: 'aramaic_words',
}

interface CachedRow extends DigestRow {
  created_at: string
  updated_at: string
}

interface LightRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string | null
  created_at: string
  updated_at: string
  derivation: { verdict?: unknown; storedTokens?: unknown; oracleTokens?: unknown } | null
  /** Provenance stamps written by the current generation path. */
  promptVersion: string | null
  hasSourceTextHash: boolean
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  position?: number | null
  form: string | null
  strongs_number?: string | null
  /** Hebrew and Aramaic rows carry the lexicon link by id, not by number. */
  hebrew_word_id?: string | null
}

interface OracleToken {
  form: string
  folded: string
  strongs: string | null
}

interface OracleVerse {
  tokens: OracleToken[]
  /** `word_index` / `position` is a contiguous 1..N run. */
  complete: boolean
}

interface LexiconEntry {
  lemma: string
  transliteration: string
  definition: string
}

type Verdict =
  | 'match'
  /** Same letters, different word split: a segmentation variant, not material. */
  | 'segmentation'
  | 'omitted'
  | 'duplicated'
  | 'foreign'
  | 'substituted'
  | 'interleaved'
  /** A distinct sequence with no near neighbour: neither this verse nor one beside it. */
  | 'unmatched'
  /** The stored text is another verse's, byte for byte (or near): not this row's verse. */
  | 'stored-elsewhere'
  | 'empty-stored'
  | 'no-oracle'
  | 'oracle-incomplete'
  | 'not-comparable'
  | 'unmapped'
  | 'unparsable-reference'
  | 'not-original-language'

interface EnglishSignal {
  /** A surplus token's transliteration appears in the English (letters only). */
  transliterationInEnglish: string[]
  /** A surplus token's first lexicon gloss word appears in the English. */
  glossInEnglish: string[]
  /** Divine-name vocabulary in the English. */
  divineNamesInEnglish: string[]
}

interface FlaggedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  verdict: Verdict
  storedTokens: number
  oracleTokens: number
  created_at: string
  updated_at: string
  storedText: string
  oracleText: string
  transliteration: string | null
  translation: string | null
  surplus: Array<{ form: string; strongs: string | null; lemma: string; transliteration: string; definition: string }>
  missing: string[]
  firstDivergence: number
  oracleComplete: boolean
  derivation: LightRow['derivation']
  /** Provenance: null when no generation path stamped the row. */
  promptVersion: string | null
  hasSourceTextHash: boolean
  /** LCS(stored, own oracle) / stored length. */
  ownCoverage: number
  /**
   * Set when the stored text is another verse's: the oracle coordinate whose
   * sequence it matches, and whether that coordinate is adjacent (the shape of
   * an off-by-one reference) or a different passage entirely (the shape of the
   * Song of Songs contamination).
   */
  storedElsewhere: { coordinate: string; adjacent: boolean; coverage: number } | null
  englishSignal: EnglishSignal
  /** Word studies whose `word` is not among the verse's oracle forms. */
  wordStudiesNotInVerse: Array<{ word: string; definition: string | null }>
  /** Every metadata key on the row, so a repair can prove it preserved them. */
  metadataKeys: string[]
}

interface Audit {
  generatedAt: string
  rows: number
  proseDigest: string
  metadataDigest: string
  buckets: Record<string, number>
  appended: { duplicated: number; foreign: number; unprovableOracleHole: number; total: number }
  elsewhere: { total: number; adjacent: number; nonAdjacent: number }
  /** Sequences neither this verse nor a neighbour explains, and small edit classes. */
  unmatched: number
  substituted: number
  interleaved: number
  /** Same letters, different word split: not material. */
  segmentation: number
  provenance: {
    /** Rows with no `promptVersion`: written by a path older than the stamp. */
    withoutPromptVersion: number
    withoutSourceTextHash: number
    /** Flagged rows that carry neither stamp. */
    flaggedWithoutPromptVersion: number
    flaggedWithoutSourceTextHash: number
  }
  flagged: FlaggedRow[]
  unparsableReferences: string[]
  wordStudiesNotInVerse: number
  notes: string[]
}

function client() {
  return readOnlyClient(
    createClient(
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      {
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
      },
    ),
  )
}

function splitTokens(text: string | null | undefined): string[] {
  if (!text) return []
  return text.trim().length === 0 ? [] : text.trim().split(/\s+/).filter(Boolean)
}

function isSubsequence(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  let cursor = 0
  for (const token of needle) {
    const found = haystack.indexOf(token, cursor)
    if (found === -1) return false
    cursor = found + 1
  }
  return true
}

/** Multiset difference `left - right`, in the order the tokens appear in `left`. */
function surplusOf(left: ReadonlyArray<string>, right: ReadonlyArray<string>): string[] {
  const counts = new Map<string, number>()
  for (const token of right) counts.set(token, (counts.get(token) ?? 0) + 1)
  const extra: string[] = []
  for (const token of left) {
    const remaining = counts.get(token) ?? 0
    if (remaining > 0) counts.set(token, remaining - 1)
    else extra.push(token)
  }
  return extra
}

function firstDivergence(left: ReadonlyArray<string>, right: ReadonlyArray<string>): number {
  const limit = Math.min(left.length, right.length)
  for (let index = 0; index < limit; index += 1) {
    if (left[index] !== right[index]) return index
  }
  return limit
}

/**
 * Longest common subsequence length, for the "is this the neighbouring verse?"
 * test. Verses are at most 60 tokens, so the quadratic table is trivial, and
 * the answer is an in-order measure rather than a bag of words — a verse with
 * the right vocabulary in the wrong order is not the neighbouring verse.
 */
function lcsLength(left: ReadonlyArray<string>, right: ReadonlyArray<string>): number {
  if (left.length === 0 || right.length === 0) return 0
  let previous = new Array<number>(right.length + 1).fill(0)
  for (let i = 1; i <= left.length; i += 1) {
    const current = new Array<number>(right.length + 1).fill(0)
    for (let j = 1; j <= right.length; j += 1) {
      current[j] =
        left[i - 1] === right[j - 1]
          ? previous[j - 1] + 1
          : Math.max(previous[j], current[j - 1])
    }
    previous = current
  }
  return previous[right.length]
}

const sequenceKey = (tokens: ReadonlyArray<string>) => tokens.join('\u001f')

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}\u001f${chapter}\u001f${verse}`
}

function parseReference(reference: string): { book: string; chapter: number; verse: number } | null {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  const chapter = Number.parseInt(match[2], 10)
  const verse = Number.parseInt(match[3], 10)
  if (!Number.isFinite(chapter) || !Number.isFinite(verse)) return null
  return { book: match[1], chapter, verse }
}

function originalLanguage(value: string): Language | null {
  return value === 'greek' || value === 'hebrew' || value === 'aramaic' ? value : null
}

/**
 * The occurrence tables store canonical spellings (`Song of Songs`), while a
 * cached reference may print `Song Of Songs`. `getAllPossibleBookNames` is the
 * repo's alias table, so the stored spelling is whatever alias the book set
 * actually contains rather than a second hand-written map.
 */
function storedBookName(book: string, books: ReadonlySet<string>): string | null {
  for (const variant of getAllPossibleBookNames(book)) {
    if (books.has(variant)) return variant
  }
  const normalized = normalizeBookName(book)
  return books.has(normalized) ? normalized : null
}

async function pageRows<T>(
  supabase: ReturnType<typeof client>,
  table: string,
  select: string,
  apply: (query: any) => any,
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await apply(supabase.from(table).select(select)).range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as unknown as T[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

/** Read the cache in pages, hashing prose as it goes; heavy JSON is not retained. */
async function readCachedRows(
  supabase: ReturnType<typeof client>,
): Promise<{ rows: LightRow[]; prose: Map<string, string>; metadata: Map<string, string>; metadataByRow: Map<string, string> }> {
  const rows: LightRow[] = []
  const prose = new Map<string, string>()
  const metadata = new Map<string, string>()
  const metadataByRow = new Map<string, string>()

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,' +
          'original_text,transliteration,translation,insights,word_studies,metadata,created_at,updated_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as Array<CachedRow & { metadata: unknown }>
    const snapshot = snapshotRows(batch)
    for (const [id, hashes] of snapshot.byId) {
      prose.set(id, hashes.prose)
      metadata.set(id, hashes.metadata)
    }
    for (const row of batch) {
      const meta =
        row.metadata && typeof row.metadata === 'object' ? (row.metadata as Record<string, unknown>) : {}
      const marker = meta.originalTextDerivation ?? null
      rows.push({
        id: row.id,
        reference: row.reference,
        source_language: row.source_language,
        ui_language: row.ui_language,
        translation_style: row.translation_style,
        generation_mode: row.generation_mode,
        original_text: row.original_text,
        transliteration: row.transliteration,
        translation: row.translation,
        created_at: row.created_at,
        updated_at: row.updated_at,
        derivation:
          marker && typeof marker === 'object'
            ? (marker as { verdict?: unknown; storedTokens?: unknown; oracleTokens?: unknown })
            : null,
        promptVersion: typeof meta.promptVersion === 'string' ? meta.promptVersion : null,
        hasSourceTextHash: meta.sourceTextHash !== undefined && meta.sourceTextHash !== null,
      })
      metadataByRow.set(row.id, JSON.stringify(row.metadata ?? null))
    }
    if (batch.length < PAGE) break
  }

  return { rows, prose, metadata, metadataByRow }
}

/**
 * Oracle index for one language, keyed by stored coordinate.
 *
 * The table is read in `id` pages with only the columns the comparison needs;
 * the per-verse form array is retained and the raw rows are discarded per page.
 * Hebrew and Greek are read whole rather than filtered by a book list: every
 * one of their books is cached, and a 300-value alias `in()` list made each
 * page plan over the whole table (measured 2026-11-18: one page per second
 * instead of a PK-ordered scan). Aramaic is narrowed to its three books and is
 * the union the route itself reads: `aramaic_occurrences` first, the Hebrew
 * backfill only where the Aramaic table has no row at that position.
 */
async function loadOracle(
  supabase: ReturnType<typeof client>,
  language: Language,
  books: ReadonlySet<string>,
  hebrewStrongs: ReadonlyMap<string, string>,
): Promise<{ index: Map<string, OracleVerse>; books: Set<string> }> {
  const table = ORACLE_TABLE[language]
  // `hebrew_occurrences` has no `strongs_number`; a word's number comes from the
  // lexicon row its `hebrew_word_id` points at. Greek and Aramaic carry the
  // number directly.
  const select =
    language === 'greek'
      ? 'id,book,chapter,verse,position,form,strongs_number,text_base'
      : language === 'aramaic'
        ? 'id,book,chapter,verse,word_index,form,strongs_number'
        : 'id,book,chapter,verse,word_index,position,form,hebrew_word_id'
  const hebrewSelect = 'id,book,chapter,verse,word_index,position,form,hebrew_word_id'

  const rows: OccurrenceRow[] = []
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from(table).select(select).order('id', { ascending: true })
    if (language === 'greek') {
      // The verifier and the generation path both translate the critical text;
      // TR rows would make a legitimate stored text look foreign.
      query = query.or('text_base.eq.na,text_base.is.null')
    } else {
      // Legacy unpositioned rows are duplicates of a real word, exactly as the
      // route filters them.
      query = query.not('word_index', 'is', null)
    }
    if (language === 'aramaic') query = query.in('book', [...books])
    const { data, error } = await query.range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }

  const byVerse = new Map<string, OccurrenceRow[]>()
  for (const row of rows) {
    const key = verseKey(row.book, row.chapter, row.verse)
    const bucket = byVerse.get(key) ?? []
    bucket.push(row)
    byVerse.set(key, bucket)
  }

  if (language === 'aramaic') {
    const backfill = await pageRows<OccurrenceRow>(supabase, 'hebrew_occurrences', hebrewSelect, (query) =>
      query.in('book', [...books]).not('word_index', 'is', null).order('id', { ascending: true }),
    )
    for (const row of backfill) {
      const key = verseKey(row.book, row.chapter, row.verse)
      const bucket = byVerse.get(key) ?? []
      const position = row.word_index
      if (position !== null && bucket.some((item) => item.word_index === position)) continue
      bucket.push(row)
      byVerse.set(key, bucket)
    }
  }

  const index = new Map<string, OracleVerse>()
  for (const [key, bucket] of byVerse) {
    const ordered = [...bucket].sort((left, right) => {
      const leftPosition = left.word_index ?? left.position ?? 0
      const rightPosition = right.word_index ?? right.position ?? 0
      return leftPosition - rightPosition
    })
    const positions = ordered.map((row) => row.word_index ?? row.position)
    const numeric = positions.filter((value): value is number => typeof value === 'number')
    const complete =
      numeric.length === ordered.length &&
      new Set(numeric).size === numeric.length &&
      numeric.includes(1) &&
      Math.max(...numeric) === numeric.length
    const tokens = ordered.map((row) => ({
      form: (row.form ?? '').trim(),
      folded: foldOriginalTextToken(row.form ?? '', language),
      strongs:
        row.strongs_number?.trim() ||
        (row.hebrew_word_id ? hebrewStrongs.get(row.hebrew_word_id) ?? null : null),
    }))
    index.set(key, { tokens, complete })
  }
  return { index, books: new Set(rows.map((row) => row.book)) }
}

async function loadLexicons(
  supabase: ReturnType<typeof client>,
): Promise<Record<Language, Map<string, LexiconEntry>>> {
  const out: Record<Language, Map<string, LexiconEntry>> = {
    greek: new Map(),
    hebrew: new Map(),
    aramaic: new Map(),
  }
  for (const language of ['greek', 'hebrew', 'aramaic'] as const) {
    const rows = await pageRows<{ strongs_number: string | null; lemma: string | null; transliteration: string | null; definition: string | null }>(
      supabase,
      LEXICON_TABLE[language],
      'strongs_number,lemma,transliteration,definition',
      (query) => query.order('strongs_number', { ascending: true }),
    )
    for (const row of rows) {
      if (!row.strongs_number) continue
      out[language].set(row.strongs_number, {
        lemma: row.lemma ?? '',
        transliteration: row.transliteration ?? '',
        definition: row.definition ?? '',
      })
    }
  }
  return out
}

async function loadHebrewStrongs(supabase: ReturnType<typeof client>): Promise<Map<string, string>> {
  const rows = await pageRows<{ id: string; strongs_number: string | null }>(
    supabase,
    'hebrew_words',
    'id,strongs_number',
    (query) => query.order('id', { ascending: true }),
  )
  const map = new Map<string, string>()
  for (const row of rows) {
    if (row.strongs_number) map.set(row.id, row.strongs_number)
  }
  return map
}

const DIVINE_NAMES = [
  'lord',
  'yahweh',
  'jehovah',
  'adonai',
  'christ',
  'jesus',
  'messiah',
  'yhwh',
]

/** Words too common to say anything about the source; used only for the advisory signal. */
const STOPWORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'a', 'an', 'that', 'he', 'she', 'it', 'they', 'his', 'her',
  'their', 'for', 'with', 'as', 'is', 'was', 'were', 'are', 'be', 'been', 'by', 'on', 'at',
  'from', 'which', 'who', 'whom', 'this', 'these', 'those', 'but', 'or', 'not', 'all', 'so',
  'then', 'when', 'there', 'now', 'will', 'shall', 'you', 'your', 'we', 'our', 'us', 'i',
  'my', 'me', 'him', 'them', 'its', 'had', 'has', 'have', 'did', 'does', 'do', 'if', 'into',
  'out', 'up', 'down', 'over', 'upon', 'also', 'even', 'after', 'before', 'because', 'than',
  'thee', 'thou', 'thy', 'ye', 'hath', 'unto', 'did', 'made', 'make', 'makes', 'one',
])

function englishWords(text: string | null): string[] {
  if (!text) return []
  return text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['-]+|['-]+$/g, ''))
    .filter((word) => word.length > 2 && !STOPWORDS.has(word))
}

function englishSignal(
  translation: string | null,
  surplus: FlaggedRow['surplus'],
): EnglishSignal {
  const words = new Set(englishWords(translation))
  const transliterationInEnglish: string[] = []
  const glossInEnglish: string[] = []
  for (const token of surplus) {
    const transliteration = token.transliteration.toLowerCase().replace(/[^a-z]/g, '')
    if (transliteration.length > 2 && words.has(transliteration)) transliterationInEnglish.push(token.transliteration)
    const gloss = token.definition.toLowerCase().split(/[,;:(]/)[0].trim()
    const glossWords = gloss.split(/\s+/).filter((word) => word.length > 2 && !STOPWORDS.has(word))
    if (glossWords.some((word) => words.has(word))) glossInEnglish.push(gloss)
  }
  const lower = (translation ?? '').toLowerCase()
  const divineNamesInEnglish = DIVINE_NAMES.filter((name) => new RegExp(`\\b${name}\\b`).test(lower))
  return { transliterationInEnglish, glossInEnglish, divineNamesInEnglish }
}

function metadataKeysOf(json: string): string[] {
  try {
    const parsed = JSON.parse(json) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return []
    return Object.keys(parsed as Record<string, unknown>).sort()
  } catch {
    return []
  }
}

function readLimit(): number | null {
  const arg = process.argv.slice(2).find((value) => value.startsWith('--limit='))
  if (!arg) return null
  const parsed = Number.parseInt(arg.slice('--limit='.length), 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

function readJsonPath(): string {
  const arg = process.argv.slice(2).find((value) => value.startsWith('--json='))
  return arg ? arg.slice('--json='.length) : OUTPUT_PATH
}

async function main(): Promise<void> {
  const started = Date.now()
  const supabase = client()
  const limit = readLimit()
  const jsonPath = readJsonPath()

  const cached = await readCachedRows(supabase)
  const rows = limit ? cached.rows.slice(0, limit) : cached.rows
  console.error(
    `read ${cached.rows.length} cached rows (${rows.length} audited) in ${Date.now() - started}ms`,
  )

  const buckets: Record<string, number> = {}
  const unparsableReferences: string[] = []
  const bump = (bucket: string) => {
    buckets[bucket] = (buckets[bucket] ?? 0) + 1
  }

  /** The stored coordinate(s) each row will be compared against. */
  const targets = new Map<
    string,
    { language: Language; book: string; coordinates: Array<{ chapter: number; verse: number }> }
  >()
  for (const row of rows) {
    const language = originalLanguage(row.source_language)
    if (!language) {
      bump('not-original-language')
      continue
    }
    const parsed = parseReference(row.reference)
    if (!parsed) {
      bump('unparsable-reference')
      unparsableReferences.push(row.reference)
      continue
    }
    const canonical = normalizeBookName(parsed.book)
    const mapped = storedOccurrenceCoordinates(canonical, parsed.chapter, parsed.verse, language)
    if (mapped.unresolved) {
      bump('unmapped')
      continue
    }
    if (mapped.partial) {
      // The stored verse prints as more than one English verse, so the oracle
      // contains text this row's English verse does not show. Its surplus could
      // be the neighbouring half and is not provably extra; not judged.
      bump('not-comparable')
      continue
    }
    const coordinates = mapped.combined
      ? storedOccurrenceVerses(canonical, parsed.chapter, parsed.verse, language)
      : [{ chapter: mapped.chapter, verse: mapped.verse }]
    if (coordinates.length === 0) {
      bump('unmapped')
      continue
    }
    targets.set(row.id, { language, book: parsed.book, coordinates })
  }

  const wantedBooks: Record<Language, Set<string>> = { greek: new Set(), hebrew: new Set(), aramaic: new Set() }
  for (const target of targets.values()) {
    for (const variant of getAllPossibleBookNames(target.book)) wantedBooks[target.language].add(variant)
  }

  const lexicons = await loadLexicons(supabase)
  const hebrewStrongs = await loadHebrewStrongs(supabase)

  // The alias set is passed to the oracle read as-is: only the spelling the
  // table actually stores matches, so there is no separate "which book is it"
  // query (that query has to read every occurrence row to answer, 305k rows of
  // `book` to learn 39 names).
  const oracleIndex: Record<Language, Map<string, OracleVerse>> = {
    greek: new Map(),
    hebrew: new Map(),
    aramaic: new Map(),
  }
  const oracleBooks: Record<Language, Set<string>> = { greek: new Set(), hebrew: new Set(), aramaic: new Set() }
  for (const language of ['hebrew', 'greek', 'aramaic'] as const) {
    if (wantedBooks[language].size === 0) continue
    const loaded = await loadOracle(supabase, language, wantedBooks[language], hebrewStrongs)
    oracleIndex[language] = loaded.index
    oracleBooks[language] = loaded.books
    console.error(`indexed ${loaded.index.size} ${language} oracle verses in ${Date.now() - started}ms`)
  }

  const flagged: FlaggedRow[] = []
  let wordStudiesNotInVerse = 0

  /**
   * The oracle's own text, inverted: a stored sequence that equals a verse
   * somewhere else is that verse's row, not this one's with material appended.
   * Built once per language; also the canon order used to find neighbours.
   */
  const exactBySequence: Record<Language, Map<string, string[]>> = {
    greek: new Map(),
    hebrew: new Map(),
    aramaic: new Map(),
  }
  const neighbourOrder: Record<Language, string[]> = { greek: [], hebrew: [], aramaic: [] }
  const neighbourPosition: Record<Language, Map<string, number>> = {
    greek: new Map(),
    hebrew: new Map(),
    aramaic: new Map(),
  }
  for (const language of ['hebrew', 'greek', 'aramaic'] as const) {
    const keys = [...oracleIndex[language].keys()]
    keys.sort((left, right) => {
      const [leftBook, leftChapter, leftVerse] = left.split('\u001f')
      const [rightBook, rightChapter, rightVerse] = right.split('\u001f')
      if (leftBook !== rightBook) return leftBook < rightBook ? -1 : 1
      if (leftChapter !== rightChapter) return Number(leftChapter) - Number(rightChapter)
      return Number(leftVerse) - Number(rightVerse)
    })
    neighbourOrder[language] = keys
    keys.forEach((key, position) => neighbourPosition[language].set(key, position))
    for (const key of keys) {
      const tokens = oracleIndex[language].get(key)?.tokens ?? []
      const signature = sequenceKey(tokens.map((token) => token.folded))
      const bucket = exactBySequence[language].get(signature) ?? []
      bucket.push(key)
      exactBySequence[language].set(signature, bucket)
    }
  }

  const labelOf = (key: string) => {
    const [book, chapter, verse] = key.split('\u001f')
    return `${book} ${chapter}:${verse}`
  }

  /** Up to two verses either side in canon order, crossing chapter boundaries. */
  function neighbours(language: Language, key: string): string[] {
    const position = neighbourPosition[language].get(key)
    if (position === undefined) return []
    const order = neighbourOrder[language]
    const out: string[] = []
    for (let offset = -2; offset <= 2; offset += 1) {
      if (offset === 0) continue
      const candidate = order[position + offset]
      if (candidate) out.push(candidate)
    }
    return out
  }

  for (const row of rows) {
    const target = targets.get(row.id)
    if (!target) continue
    const { language } = target
    const book = storedBookName(target.book, oracleBooks[language] ?? new Set())
    if (!book) {
      bump('unmapped')
      continue
    }
    const keys = target.coordinates.map((coordinate) => verseKey(book, coordinate.chapter, coordinate.verse))
    const parts = keys.map((candidate) => oracleIndex[language].get(candidate))
    const storedTokens = splitTokens(row.original_text)
    if (parts.some((part) => !part || part.tokens.length === 0)) {
      bump('no-oracle')
      continue
    }
    const oracle: OracleVerse = {
      tokens: parts.flatMap((part) => part!.tokens),
      complete: parts.every((part) => part!.complete),
    }
    const key = keys[0]
    if (storedTokens.length === 0) {
      bump('empty-stored')
      continue
    }
    const oracleForms = oracle.tokens.map((token) => token.form)
    const oracleFolded = oracle.tokens.map((token) => token.folded)
    const storedFolded = storedTokens.map((token) => foldOriginalTextToken(token, language))
    if (storedFolded.some((token) => token.length === 0) || oracleFolded.some((token) => token.length === 0)) {
      bump('not-comparable')
      continue
    }

    let verdict: Verdict
    let storedElsewhere: FlaggedRow['storedElsewhere'] = null
    // How much of the stored sequence this verse's own oracle accounts for.
    // Low coverage plus a near-neighbour match is a reference shift, not an
    // append; high coverage means this verse with material added or altered.
    const ownCoverage = lcsLength(storedFolded, oracleFolded) / storedFolded.length
    if (storedFolded.join(' ') === oracleFolded.join(' ')) {
      verdict = 'match'
    } else if (storedFolded.join('') === oracleFolded.join('')) {
      // Same letters in the same order; only the word split differs (one oracle
      // form printed as two stored tokens, or the reverse). No material added.
      verdict = 'segmentation'
    } else if (isSubsequence(storedFolded, oracleFolded)) {
      verdict = 'omitted'
    } else {
      // Not this verse's sequence. Before calling it an append, ask whether it
      // is another verse's sequence: an exact match anywhere in the oracle, or
      // a near-match among the two verses either side (an off-by-one reference
      // carries a slightly older orthography, so equality is too strict there).
      const exact = (exactBySequence[language].get(sequenceKey(storedFolded)) ?? []).filter(
        (candidate) => candidate !== key,
      )
      if (exact.length > 0) {
        const adjacent = neighbours(language, key).some((candidate) => exact.includes(candidate))
        verdict = 'stored-elsewhere'
        storedElsewhere = { coordinate: labelOf(exact[0]), adjacent, coverage: 1 }
      } else {
        let best: { key: string; coverage: number } | null = null
        for (const candidate of neighbours(language, key)) {
          const tokens = oracleIndex[language].get(candidate)?.tokens ?? []
          const folded = tokens.map((token) => token.folded)
          const coverage = folded.length === 0 ? 0 : lcsLength(storedFolded, folded) / storedFolded.length
          if (!best || coverage > best.coverage) best = { key: candidate, coverage }
        }
        if (best && best.coverage >= 0.9 && best.coverage > ownCoverage + 0.05) {
          verdict = 'stored-elsewhere'
          storedElsewhere = {
            coordinate: labelOf(best.key),
            adjacent: true,
            coverage: Number(best.coverage.toFixed(3)),
          }
        } else if (ownCoverage < 0.6) {
          // Neither this verse nor its neighbours explain the sequence. Calling
          // the difference "extra material" would be a guess.
          verdict = 'unmatched'
        } else if (storedFolded.length > oracleFolded.length) {
          const surplus = surplusOf(storedFolded, oracleFolded)
          const fromOwnVerse = surplus.every((token) => oracleFolded.includes(token))
          verdict = fromOwnVerse ? 'duplicated' : 'foreign'
        } else if (storedFolded.length === oracleFolded.length) {
          verdict = 'substituted'
        } else {
          verdict = 'interleaved'
        }
      }
    }
    bump(verdict)

    if (
      verdict !== 'duplicated' &&
      verdict !== 'foreign' &&
      verdict !== 'substituted' &&
      verdict !== 'interleaved' &&
      verdict !== 'stored-elsewhere' &&
      verdict !== 'unmatched'
    ) {
      continue
    }

    const surplusFolded = surplusOf(storedFolded, oracleFolded)
    const missing = surplusOf(oracleFolded, storedFolded)
    const surplus = surplusFolded.map((folded) => {
      const position = storedFolded.indexOf(folded)
      const form = storedTokens[position] ?? folded
      const match = oracle.tokens.find((token) => token.folded === folded)
      const strongs = match?.strongs ?? null
      const entry = strongs ? lexicons[language].get(strongs) : undefined
      return {
        form,
        strongs,
        lemma: entry?.lemma ?? '',
        transliteration: entry?.transliteration ?? '',
        definition: entry?.definition ?? '',
      }
    })

    flagged.push({
      id: row.id,
      reference: row.reference,
      source_language: row.source_language,
      ui_language: row.ui_language,
      translation_style: row.translation_style,
      verdict,
      storedTokens: storedTokens.length,
      oracleTokens: oracle.tokens.length,
      created_at: row.created_at,
      updated_at: row.updated_at,
      storedText: row.original_text ?? '',
      oracleText: oracleForms.join(' '),
      transliteration: row.transliteration,
      translation: row.translation,
      surplus,
      missing,
      firstDivergence: firstDivergence(storedFolded, oracleFolded),
      oracleComplete: oracle.complete,
      derivation: row.derivation,
      promptVersion: row.promptVersion,
      hasSourceTextHash: row.hasSourceTextHash,
      ownCoverage: Number(ownCoverage.toFixed(3)),
      storedElsewhere,
      englishSignal: englishSignal(row.translation, surplus),
      wordStudiesNotInVerse: [],
      metadataKeys: metadataKeysOf(cached.metadataByRow.get(row.id) ?? 'null'),
    })
  }

  // Reader-visible secondary field: a word study for a word the verse lacks.
  // Read the heavy columns only for the rows that need them.
  const flaggedIds = flagged.map((row) => row.id)
  const wordStudiesById = new Map<string, unknown>()
  for (let offset = 0; offset < flaggedIds.length; offset += 200) {
    const batch = flaggedIds.slice(offset, offset + 200)
    const { data, error } = await supabase
      .from('cached_translations')
      .select('id,word_studies')
      .in('id', batch)
    if (error) throw new Error(`cached_translations word_studies: ${error.message}`)
    for (const item of (data ?? []) as Array<{ id: string; word_studies: unknown }>) {
      wordStudiesById.set(item.id, item.word_studies)
    }
  }

  for (const row of flagged) {
    const target = targets.get(row.id)
    if (!target) continue
    const book = storedBookName(target.book, oracleBooks[target.language] ?? new Set())
    const oracle = book
      ? oracleIndex[target.language].get(
          verseKey(book, target.coordinates[0].chapter, target.coordinates[0].verse),
        )
      : null
    if (!oracle) continue
    const verseForms = new Set(oracle.tokens.map((token) => token.folded))
    const studies = wordStudiesById.get(row.id)
    if (!Array.isArray(studies)) continue
    for (const study of studies) {
      if (!study || typeof study !== 'object') continue
      const word = (study as { word?: unknown }).word
      if (typeof word !== 'string' || word.trim().length === 0) continue
      const folded = foldOriginalTextToken(word, target.language)
      if (folded.length === 0 || verseForms.has(folded)) continue
      row.wordStudiesNotInVerse.push({
        word,
        definition: typeof (study as { definition?: unknown }).definition === 'string'
          ? ((study as { definition: string }).definition)
          : null,
      })
      wordStudiesNotInVerse += 1
    }
  }

  const appendedRows = flagged.filter((row) => row.verdict === 'duplicated' || row.verdict === 'foreign')
  const unprovable = appendedRows.filter((row) => !row.oracleComplete)
  const elsewhere = flagged.filter((row) => row.verdict === 'stored-elsewhere')

  const audit: Audit = {
    generatedAt: new Date().toISOString(),
    rows: cached.rows.length,
    proseDigest: combineDigests(cached.prose),
    metadataDigest: combineDigests(cached.metadata),
    buckets,
    appended: {
      duplicated: appendedRows.filter((row) => row.verdict === 'duplicated').length,
      foreign: appendedRows.filter((row) => row.verdict === 'foreign').length,
      unprovableOracleHole: unprovable.length,
      total: appendedRows.length,
    },
    elsewhere: {
      total: elsewhere.length,
      adjacent: elsewhere.filter((row) => row.storedElsewhere?.adjacent).length,
      nonAdjacent: elsewhere.filter((row) => !row.storedElsewhere?.adjacent).length,
    },
    unmatched: buckets.unmatched ?? 0,
    substituted: buckets.substituted ?? 0,
    interleaved: buckets.interleaved ?? 0,
    segmentation: buckets.segmentation ?? 0,
    provenance: {
      withoutPromptVersion: cached.rows.filter((row) => row.promptVersion === null).length,
      withoutSourceTextHash: cached.rows.filter((row) => !row.hasSourceTextHash).length,
      flaggedWithoutPromptVersion: flagged.filter((row) => row.promptVersion === null).length,
      flaggedWithoutSourceTextHash: flagged.filter((row) => !row.hasSourceTextHash).length,
    },
    flagged,
    unparsableReferences,
    wordStudiesNotInVerse,
    notes: [
      'stored shorter than the oracle is the benign direction (omission/segmentation) and is not flagged',
      'duplicated/foreign require the stored sequence not to be a subsequence of the oracle and not to be another verse\'s sequence',
      'stored-elsewhere means the row holds a different verse\'s text; it is a reference defect, not an append, and is not repaired here',
      'oracleComplete=false means the stored surplus cannot be proved extra; those rows are listed but not repairable from this evidence',
      'englishSignal is advisory only; every flagged row was adjudicated by reading its English',
    ],
  }

  mkdirSync(dirname(jsonPath), { recursive: true })
  writeFileSync(jsonPath, `${JSON.stringify(audit, null, 2)}\n`)

  console.log(`rows                ${audit.rows}`)
  console.log(`prose digest        ${audit.proseDigest}`)
  console.log(`metadata digest     ${audit.metadataDigest}`)
  console.log(`appended total      ${audit.appended.total} (duplicated ${audit.appended.duplicated}, foreign ${audit.appended.foreign})`)
  console.log(`unprovable (hole)   ${audit.appended.unprovableOracleHole}`)
  console.log(`stored elsewhere    ${audit.elsewhere.total} (adjacent ${audit.elsewhere.adjacent}, non-adjacent ${audit.elsewhere.nonAdjacent})`)
  console.log(`unmatched           ${audit.unmatched}`)
  console.log(`substituted         ${audit.substituted}`)
  console.log(`interleaved         ${audit.interleaved}`)
  console.log(`segmentation        ${audit.segmentation}`)
  console.log(
    `no promptVersion    ${audit.provenance.withoutPromptVersion} rows (flagged ${audit.provenance.flaggedWithoutPromptVersion})`,
  )
  console.log(
    `no sourceTextHash   ${audit.provenance.withoutSourceTextHash} rows (flagged ${audit.provenance.flaggedWithoutSourceTextHash})`,
  )
  for (const [bucket, count] of Object.entries(buckets).sort((left, right) => right[1] - left[1])) {
    console.log(`  ${bucket.padEnd(22)} ${count}`)
  }
  for (const row of flagged) {
    const english = row.englishSignal.divineNamesInEnglish.length
      ? `divine-name-in-English=${row.englishSignal.divineNamesInEnglish.join(',')}`
      : 'no-divine-name-signal'
    const elsewhere = row.storedElsewhere
      ? ` -> ${row.storedElsewhere.coordinate}${row.storedElsewhere.adjacent ? ' (adjacent)' : ' (non-adjacent)'}`
      : ''
    console.log(
      `${row.verdict.padEnd(16)} ${row.reference.padEnd(26)} ${row.storedTokens}/${row.oracleTokens} ` +
        `${row.source_language}/${row.ui_language}/${row.translation_style} ${english}${elsewhere}`,
    )
  }
  console.log(`word studies not in verse: ${wordStudiesNotInVerse}`)
  console.log(`wrote ${jsonPath}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
