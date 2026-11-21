/**
 * A read-only view of the AIV translation cache.
 *
 * Every canon verse already has a cached AIV rendering, so the chapter pages
 * can show an English translation without calling a model. This module is the
 * whole read path for that: it selects from `cached_translations` and does
 * nothing else. It deliberately does not import the translation route or any
 * generation service — the cheapest way to prove a read cannot spend money is
 * for the spending code to be absent from its import graph.
 *
 * The row shape is the writer's, not ours: the same reference can have one row
 * per `source_language` (Daniel 4:12 carries `aramaic`, `hebrew` and `auto`),
 * so rows are folded to one text per verse with a deterministic preference
 * rather than whichever row the database happened to return first.
 *
 * Rows the repository has quarantined (`metadata.unservable === true`) are
 * skipped. They hold another book's text under a reference English scripture
 * does not have (Song of Songs 1:18-31 and its kin); serving one would put a
 * wrong passage under a right label.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isPlaceholderVerseText } from '@/lib/bible/verse-text'
import type { BibleBook } from '@/lib/constants/books'
import { cacheBookName } from '@/lib/bible/passage-route'
import { localeForCacheKey } from '@/lib/i18n'

/**
 * The four grades a stored verification ledger can carry.
 *
 * Kept as a closed union here, rather than importing the ledger module into the
 * cache read, so the chapter page can carry the grade without carrying the
 * whole ledger payload. Anything else stored in the column is treated as no
 * report: an unrecognised grade must never be promoted to a claim.
 */
export type CachedVerificationGrade =
  | 'verified'
  | 'partially_verified'
  | 'unverified'
  | 'contradicted'

const VERIFICATION_GRADES: ReadonlySet<string> = new Set<CachedVerificationGrade>([
  'verified',
  'partially_verified',
  'unverified',
  'contradicted',
])

/**
 * The cached AIV line for one verse.
 *
 * `insights`, `wordStudies` and `verification` are populated only when the
 * caller asks for the reader's render fields (`includeRender`). The chapter
 * page reads the text alone and keeps its payload small; the reader's batch
 * read asks for the rest so a chapter is still one request instead of one per
 * verse.
 */
export interface CachedChapterVerse {
  verse: number
  text: string
  insights?: string[]
  wordStudies?: unknown[]
  /** The stored `metadata.verification.ledger`, when the row carries one. */
  verification?: Record<string, unknown> | null
  /**
   * The ledger's grade, narrowed to the four values this build understands.
   * Absent means the row carries no usable report, which the page states as
   * "no report" rather than as a clean or a failed check.
   */
  verificationGrade?: CachedVerificationGrade
}

/** Whether the cache could be read at all, as distinct from a missing row. */
export type CachedChapterStatus = 'ok' | 'unconfigured' | 'read-failed'

export interface CachedChapterTranslations {
  status: CachedChapterStatus
  verses: CachedChapterVerse[]
  /**
   * Requested verses whose only stored rows failed the serving check (a
   * quarantined row or a placeholder). A verse with a served row is never in
   * this list, even when another row for it was rejected.
   */
  withheld: number[]
}

export interface CachedRow {
  reference: string
  source_language: string | null
  translation: string | null
  metadata: Record<string, unknown> | null
  /** Selected only for the reader's render fields. */
  insights?: unknown
  word_studies?: unknown
  generation_mode?: string | null
}

/**
 * Which cache dimensions to read.
 *
 * Defaults are the chapter page's existing read ("en", "auto"), so every
 * current caller is unchanged. The reader's batch route asks for its own UI
 * language and AIV mode, and for the render fields.
 */
export interface CachedChapterReadOptions {
  /** The UI language the AIV text was generated in (mapped to a cache key). */
  uiLanguage?: string
  /** AIV generation mode. `auto` is the only mode the chapter pages read. */
  generationMode?: string
  /** Also return the stored insights, word studies and verification ledger. */
  includeRender?: boolean
}

let cachedClient: SupabaseClient | null | undefined

/**
 * A client for a `select`-only read.
 *
 * The service key is used when present because `cached_translations` is not a
 * public table. No policy check is bypassed for a write: this module contains
 * no write, so the client's permission is never exercised beyond `select`.
 */
function cacheClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    cachedClient = null
    return cachedClient
  }
  cachedClient = createClient(url, key, { auth: { persistSession: false } })
  return cachedClient
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

/** A quarantined row is not scripture at this reference, whatever it holds. */
export function isQuarantinedRow(metadata: unknown): boolean {
  return asRecord(metadata).unservable === true
}

/**
 * Which duplicate to keep when one reference has several source languages.
 *
 * The book's own corpus language wins (`greek` for the New Testament), then the
 * other original language (Daniel and Ezra mix Hebrew and Aramaic), then the
 * writer's `auto` stamp. The order is fixed so the same chapter always renders
 * the same row; it never picks by array order, which PostgREST does not
 * promise.
 */
export function sourceLanguageRank(
  sourceLanguage: string | null | undefined,
  book: Pick<BibleBook, 'testament'>,
): number {
  const language = (sourceLanguage ?? '').trim().toLowerCase()
  const own = book.testament === 'new' ? 'greek' : 'hebrew'
  const other = book.testament === 'new' ? 'hebrew' : 'aramaic'
  if (language === own) return 0
  if (language === other) return 1
  if (language === 'auto') return 2
  if (language === 'greek') return 3
  if (language === 'hebrew') return 4
  if (language === 'aramaic') return 5
  return 6
}

interface SelectedRow {
  rank: number
  text: string
  row: CachedRow
}

/**
 * The one row that will serve each requested verse.
 *
 * A requested generation mode outranks `auto` because AIV's lexicon mode falls
 * back to auto when it cannot resolve a verse, so an exact-mode row is the one
 * the reader asked for. Everything else (quarantine, placeholder rejection,
 * source-language preference, deterministic ties) is shared by both folds.
 */
function selectCachedRows(
  rows: readonly CachedRow[],
  book: Pick<BibleBook, 'testament'>,
  verses: readonly number[],
  generationMode: string,
): { best: Map<number, SelectedRow>; withheld: number[] } {
  const requested = new Set(verses)
  const best = new Map<number, SelectedRow>()
  const withheld = new Set<number>()

  for (const row of rows) {
    const match = /:(\d+)$/.exec(row.reference ?? '')
    if (!match) continue
    const verse = Number(match[1])
    if (!Number.isInteger(verse) || !requested.has(verse)) continue

    if (isQuarantinedRow(row.metadata)) {
      withheld.add(verse)
      continue
    }
    const text = typeof row.translation === 'string' ? row.translation.trim() : ''
    if (!text || isPlaceholderVerseText(text)) {
      withheld.add(verse)
      continue
    }

    // A row with no recorded mode (older rows, tests) is treated as the
    // requested mode rather than downgraded to a second-class duplicate.
    const exactMode = !row.generation_mode || row.generation_mode === generationMode
    const rank = sourceLanguageRank(row.source_language, book) + (exactMode ? 0 : 100)
    const current = best.get(verse)
    if (
      !current ||
      rank < current.rank ||
      (rank === current.rank &&
        (text.length > current.text.length ||
          (text.length === current.text.length && text < current.text)))
    ) {
      best.set(verse, { rank, text, row })
    }
  }

  // A rejected row does not withhold a verse that another row serves.
  for (const verse of best.keys()) withheld.delete(verse)

  return { best, withheld: [...withheld].sort((left, right) => left - right) }
}

function storedInsights(row: CachedRow): string[] | undefined {
  if (!Array.isArray(row.insights)) return undefined
  const insights = row.insights.filter((entry): entry is string => typeof entry === 'string')
  return insights.length > 0 ? insights : undefined
}

function storedWordStudies(row: CachedRow): unknown[] | undefined {
  return Array.isArray(row.word_studies) && row.word_studies.length > 0
    ? row.word_studies
    : undefined
}

function storedVerification(row: CachedRow): Record<string, unknown> | null {
  const ledger = asRecord(asRecord(row.metadata).verification).ledger
  const record = asRecord(ledger)
  return Object.keys(record).length > 0 ? record : null
}

/**
 * The stored ledger's grade, or null when there is no usable report.
 *
 * The chapter page needs one word per verse, not the ledger body: the grade is
 * what says whether the prose was checked, partly checked, contradicted, or
 * never checked at all. A value outside the four known grades is discarded
 * rather than rendered — a stored typo must not become a stronger claim than
 * the row can support.
 */
function storedVerificationGrade(row: CachedRow): CachedVerificationGrade | null {
  const grade = asRecord(storedVerification(row)).grade
  return typeof grade === 'string' && VERIFICATION_GRADES.has(grade)
    ? (grade as CachedVerificationGrade)
    : null
}

/**
 * Fold the cache's rows to one rendering per requested verse.
 *
 * Pure and exported so the selection rules can be tested without a database:
 * quarantine, placeholder rejection, duplicate ranking and the requested-verse
 * filter are the whole honesty contract of the English layer.
 *
 * Among rows of equal rank, the longer text wins (a complete rendering beats a
 * clipped duplicate). Length ties fall back to lexicographic order, so the page
 * cannot flip between two equal-length candidates when PostgREST returns them
 * in a different order.
 */
export function foldCachedRows(
  rows: readonly CachedRow[],
  book: Pick<BibleBook, 'testament'>,
  verses: readonly number[],
  generationMode = 'auto',
): Pick<CachedChapterTranslations, 'verses' | 'withheld'> {
  const { best, withheld } = selectCachedRows(rows, book, verses, generationMode)
  return {
    verses: [...best.entries()]
      .sort((left, right) => left[0] - right[0])
      .map(([verse, entry]) => {
        const verificationGrade = storedVerificationGrade(entry.row)
        return {
          verse,
          text: entry.text,
          ...(verificationGrade ? { verificationGrade } : {}),
        }
      }),
    withheld,
  }
}

/**
 * The same fold, plus the reader-facing fields the per-verse route used to
 * return. This is what lets `/word/read` show a whole AIV chapter from one
 * cached read instead of one request per verse.
 *
 * Every field is optional in the result: a row without stored insights or a
 * verification ledger simply carries no key, exactly as the per-verse route
 * omitted them. The reader never has to invent a value.
 */
export function foldCachedRenderRows(
  rows: readonly CachedRow[],
  book: Pick<BibleBook, 'testament'>,
  verses: readonly number[],
  generationMode = 'auto',
): Pick<CachedChapterTranslations, 'verses' | 'withheld'> {
  const { best, withheld } = selectCachedRows(rows, book, verses, generationMode)
  return {
    verses: [...best.entries()]
      .sort((left, right) => left[0] - right[0])
      .map(([verse, entry]) => {
        const insights = storedInsights(entry.row)
        const wordStudies = storedWordStudies(entry.row)
        const verification = storedVerification(entry.row)
        return {
          verse,
          text: entry.text,
          ...(insights ? { insights } : {}),
          ...(wordStudies ? { wordStudies } : {}),
          ...(verification ? { verification } : {}),
        }
      }),
    withheld,
  }
}

/**
 * The cached AIV text for the given verses of one chapter.
 *
 * `verses` is the page's display range (English numbering), so a chapter the
 * cache also holds under a superseded numbering (Malachi 3:19-24, Romans
 * 14:24-26) never reads a row that belongs to another chapter's page. Missing
 * verses are absent from the map, never blank strings: the page can then say
 * there is no rendering instead of printing an empty paragraph.
 *
 * A failed read is reported as `read-failed` rather than as an empty cache: the
 * page must not tell a reader no rendering is stored when the truth is that
 * the store could not be read.
 */
export async function loadCachedChapterTranslations(
  book: Pick<BibleBook, 'name' | 'testament'>,
  chapter: number,
  verses: readonly number[],
  options: CachedChapterReadOptions = {},
): Promise<CachedChapterTranslations> {
  const client = cacheClient()
  if (!client) return { status: 'unconfigured', verses: [], withheld: [] }
  if (verses.length === 0) return { status: 'ok', verses: [], withheld: [] }

  const cacheBook = cacheBookName(book)
  const references = verses.map((verse) => `${cacheBook} ${chapter}:${verse}`)
  const uiLanguage = localeForCacheKey(options.uiLanguage)
  const generationMode = options.generationMode || 'auto'
  // AIV's lexicon mode falls back to auto when it cannot resolve a verse, so
  // reading both dimensions and preferring the requested one mirrors that
  // fallback without a second round trip.
  const generationModes = generationMode === 'auto' ? ['auto'] : [generationMode, 'auto']

  const columns = options.includeRender
    ? 'reference, source_language, translation, metadata, insights, word_studies, generation_mode'
    : 'reference, source_language, translation, metadata'

  const { data, error } = await client
    .from('cached_translations')
    .select(columns)
    .eq('ui_language', uiLanguage)
    .eq('translation_style', 'theological')
    .in('generation_mode', generationModes)
    .in('reference', references)
    .returns<CachedRow[]>()

  if (error) {
    // A cache read failure is not a page failure: the page renders the source
    // layer and says the English rendering could not be read.
    console.warn(`AIV cache read failed for ${cacheBook} ${chapter}: ${error.message}`)
    return { status: 'read-failed', verses: [], withheld: [] }
  }

  const fold = options.includeRender ? foldCachedRenderRows : foldCachedRows
  return {
    status: 'ok',
    ...fold(data ?? [], book, verses, generationMode),
  }
}
