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

/** The cached AIV line for one verse. */
export interface CachedChapterVerse {
  verse: number
  text: string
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
): Pick<CachedChapterTranslations, 'verses' | 'withheld'> {
  const requested = new Set(verses)
  const best = new Map<number, { rank: number; text: string }>()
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

    const rank = sourceLanguageRank(row.source_language, book)
    const current = best.get(verse)
    if (
      !current ||
      rank < current.rank ||
      (rank === current.rank &&
        (text.length > current.text.length ||
          (text.length === current.text.length && text < current.text)))
    ) {
      best.set(verse, { rank, text })
    }
  }

  // A rejected row does not withhold a verse that another row serves.
  for (const verse of best.keys()) withheld.delete(verse)

  return {
    verses: [...best.entries()]
      .sort((left, right) => left[0] - right[0])
      .map(([verse, entry]) => ({ verse, text: entry.text })),
    withheld: [...withheld].sort((left, right) => left - right),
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
): Promise<CachedChapterTranslations> {
  const client = cacheClient()
  if (!client) return { status: 'unconfigured', verses: [], withheld: [] }
  if (verses.length === 0) return { status: 'ok', verses: [], withheld: [] }

  const cacheBook = cacheBookName(book)
  const references = verses.map((verse) => `${cacheBook} ${chapter}:${verse}`)

  const { data, error } = await client
    .from('cached_translations')
    .select('reference, source_language, translation, metadata')
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
    .in('reference', references)
    .returns<CachedRow[]>()

  if (error) {
    // A cache read failure is not a page failure: the page renders the source
    // layer and says the English rendering could not be read.
    console.warn(`AIV cache read failed for ${cacheBook} ${chapter}: ${error.message}`)
    return { status: 'read-failed', verses: [], withheld: [] }
  }

  return { status: 'ok', ...foldCachedRows(data ?? [], book, verses) }
}
