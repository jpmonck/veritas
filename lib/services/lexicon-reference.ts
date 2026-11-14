/**
 * Reference lexicon entries and computed corpus statistics for one Strong's
 * number.
 *
 * Two different kinds of claim live here and they must never be blended:
 *
 * - `references` are ATTESTED text imported from a published lexicon, one
 *   group per source, each carrying the source's own entry reference, its
 *   attribution and its licence. Nothing in this module rewrites them.
 * - `corpus` is ARITHMETIC over `lexicon_corpus_tokens`, our own stored tokens.
 *   Every number below is returned by `public.lexicon_corpus_summary`, which
 *   aggregates the view; the UI must label it as computed and must not present
 *   it as a lexicon's statement.
 *
 * Both loaders fail soft. A missing table or a failed count must not turn a
 * working lexicon page into an error: the page shows the honest empty state
 * instead.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { BIBLE_EDITIONS, type BibleEdition } from '@/lib/bible/versions'
import { normalizeStrongsId } from './strongs'

export const LEXICON_CORPUS_VIEW = 'lexicon_corpus_tokens'

export interface LexiconReferenceSource {
  id: string
  title: string
  shortTitle: string
  author: string | null
  year: number | null
  licence: string
  licenceUrl: string
  attribution: string
  sourceUrl: string
  notes: string | null
  covers: string[]
}

export interface LexiconReferenceEntry {
  entryRef: string | null
  headword: string | null
  transliteration: string | null
  morphology: string | null
  gloss: string | null
  /** Plain text in the source's own lines and numbering. Never generated. */
  bodyText: string
}

export interface LexiconReferenceGroup {
  source: LexiconReferenceSource
  entries: LexiconReferenceEntry[]
}

export interface LexiconPlace {
  book: string
  chapter: number
  verse: number
  passage: string
  /** Set when this place exists only in the Textus Receptus stream. */
  textBase: 'na' | 'tr' | null
}

export interface LexiconBookCount {
  book: string
  count: number
}

export interface LexiconFormCount {
  form: string
  count: number
}

export interface LexiconCorpusStats {
  totalTokens: number
  totalVerses: number
  languages: { hebrew: number; aramaic: number; greek: number }
  criticalTokens: number
  trOnlyTokens: number
  books: LexiconBookCount[]
  forms: LexiconFormCount[]
  first: LexiconPlace | null
  /** Canonical first books, for the compact "top books" bar. */
  topBooks: LexiconBookCount[]
  /** Editions Veritas actually serves, from BIBLE_EDITIONS. */
  editions: {
    code: string
    name: string
    served: boolean
    servedFrom?: string
    notice?: string
  }[]
  /** The query behind every number above, for the audit disclosure. */
  audit: string
}

function client(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

/** Reference entries are keyed in the Hebrew numbering space for Aramaic too. */
export function referenceKey(strongs: string): string {
  const normalized = normalizeStrongsId(strongs)
  return normalized.replace(/^A(?=\d)/, 'H')
}

function bookOrder(book: string): number {
  const index = BIBLE_BOOKS.findIndex((candidate) => candidate.name === book)
  return index === -1 ? BIBLE_BOOKS.length : index
}

function placeOf(row: Record<string, unknown>): LexiconPlace | null {
  const book = asText(row.book)
  const chapter = asNumber(row.chapter)
  const verse = asNumber(row.verse)
  if (!book || !chapter || !verse) return null
  const textBase = row.textBase === 'tr' ? 'tr' : row.textBase === 'na' ? 'na' : null
  return { book, chapter, verse, passage: `${book} ${chapter}:${verse}`, textBase }
}

/**
 * Every imported work, with the number of entries currently stored for it. Used
 * by `/credits`, so the attribution shown there is the same row the lexicon page
 * reads rather than a second hand-maintained copy.
 */
export async function getLexiconSources(): Promise<
  (LexiconReferenceSource & { entryCount: number })[]
> {
  const supabase = client()
  if (!supabase) return []
  try {
    const { data, error } = await supabase
      .from('lexicon_sources')
      .select('id, title, short_title, author, year, licence, licence_url, attribution, source_url, notes, covers')
      .order('id', { ascending: true })
      .limit(20)
    if (error || !data) return []

    const sources = (data as Record<string, unknown>[]).map((row) => ({
      id: asText(row.id),
      title: asText(row.title),
      shortTitle: asText(row.short_title),
      author: asText(row.author) || null,
      year: asNumber(row.year) || null,
      licence: asText(row.licence),
      licenceUrl: asText(row.licence_url),
      attribution: asText(row.attribution),
      sourceUrl: asText(row.source_url),
      notes: asText(row.notes) || null,
      covers: Array.isArray(row.covers) ? (row.covers as string[]) : [],
    }))

    return await Promise.all(
      sources.map(async (source) => {
        const { count } = await supabase
          .from('lexicon_reference_entries')
          .select('id', { count: 'exact', head: true })
          .eq('source_id', source.id)
        return { ...source, entryCount: count ?? 0 }
      }),
    )
  } catch {
    return []
  }
}

/**
 * Presentation order only, and stable by construction.
 *
 * Full works come before the abridgements and compendia that derive from them,
 * so a reader meets BDB before TBESH's abridgement of it and meets Strong's
 * 1890 compendium last. A source this list does not name still renders — it is
 * placed after the known ones and ordered by id — so a new import cannot be
 * silently hidden from the page.
 */
const REFERENCE_SOURCE_ORDER = ['bdb', 'tbesh', 'gesenius', 'tbesg', 'strongs-h']

export function referenceSourceOrder(id: string): number {
  const index = REFERENCE_SOURCE_ORDER.indexOf(id)
  return index === -1 ? REFERENCE_SOURCE_ORDER.length : index
}

/**
 * Load every imported reference entry for a Strong's number, grouped by source
 * in `REFERENCE_SOURCE_ORDER`. Returns `[]` when nothing has been imported for
 * the number — which is a normal state, not an error.
 */
export async function getLexiconReferenceGroups(strongs: string): Promise<LexiconReferenceGroup[]> {
  const supabase = client()
  if (!supabase) return []
  const key = referenceKey(strongs)

  try {
    const [{ data: rows, error: entryError }, { data: sources, error: sourceError }] =
      await Promise.all([
        supabase
          .from('lexicon_reference_entries')
          .select('source_id, entry_ref, headword, transliteration, morphology, gloss, body_text, source_order')
          .eq('strongs_number', key)
          .order('source_order', { ascending: true })
          .limit(100),
        supabase
          .from('lexicon_sources')
          .select('id, title, short_title, author, year, licence, licence_url, attribution, source_url, notes, covers')
          .order('id', { ascending: true })
          .limit(20),
      ])
    if (entryError || sourceError || !rows || !sources) return []

    const sourceById = new Map<string, LexiconReferenceSource>()
    for (const row of sources as Record<string, unknown>[]) {
      sourceById.set(asText(row.id), {
        id: asText(row.id),
        title: asText(row.title),
        shortTitle: asText(row.short_title),
        author: asText(row.author) || null,
        year: asNumber(row.year) || null,
        licence: asText(row.licence),
        licenceUrl: asText(row.licence_url),
        attribution: asText(row.attribution),
        sourceUrl: asText(row.source_url),
        notes: asText(row.notes) || null,
        covers: Array.isArray(row.covers) ? (row.covers as string[]) : [],
      })
    }

    const groups = new Map<string, LexiconReferenceGroup>()
    for (const row of rows as unknown as Record<string, unknown>[]) {
      const sourceId = asText(row.source_id)
      const source = sourceById.get(sourceId)
      if (!source) continue
      const group = groups.get(sourceId) ?? { source, entries: [] }
      group.entries.push({
        entryRef: asText(row.entry_ref) || null,
        headword: asText(row.headword) || null,
        transliteration: asText(row.transliteration) || null,
        morphology: asText(row.morphology) || null,
        gloss: asText(row.gloss) || null,
        bodyText: asText(row.body_text),
      })
      groups.set(sourceId, group)
    }
    return [...groups.values()]
      .filter((group) => group.entries.length > 0)
      .sort(
        (left, right) =>
          referenceSourceOrder(left.source.id) - referenceSourceOrder(right.source.id) ||
          left.source.id.localeCompare(right.source.id),
      )
  } catch {
    return []
  }
}

/**
 * Map the RPC answer to the page shape. Pure, so the ordering and empty-state
 * rules are testable without a database.
 *
 * `summary` is the jsonb returned by `lexicon_corpus_summary`. A missing or
 * malformed answer yields `null` (could not compute); a well-formed answer with
 * `totalTokens: 0` yields zeros (computed, and the answer is zero).
 */
export function corpusStatsFromSummary(strongs: string, summary: unknown): LexiconCorpusStats | null {
  if (!summary || typeof summary !== 'object') return null
  const data = summary as Record<string, unknown>
  const languages = (data.languages ?? {}) as Record<string, unknown>
  const rawBooks = Array.isArray(data.books) ? (data.books as Record<string, unknown>[]) : []
  const books = rawBooks
    .map((row) => ({ book: asText(row.book), count: asNumber(row.count) }))
    .filter((row) => row.book && row.count > 0)
  const earliest = Array.isArray(data.earliest)
    ? (data.earliest as Record<string, unknown>[])
    : []
  const first = earliest
    .map(placeOf)
    .filter((place): place is LexiconPlace => place !== null)
    .sort(
      (left, right) =>
        bookOrder(left.book) - bookOrder(right.book) ||
        left.chapter - right.chapter ||
        left.verse - right.verse,
    )[0] ?? null

  const editionList: readonly BibleEdition[] = BIBLE_EDITIONS
  const editions = editionList
    // The model-generated edition is not a published edition and has no place
    // in a section about the translations a reader can consult.
    .filter((edition) => !edition.unavailable && !edition.aiGenerated && edition.language === 'en').map((edition) => ({
    code: edition.code,
    name: edition.name,
    served: edition.served,
    ...(edition.servedFrom ? { servedFrom: edition.servedFrom } : {}),
    ...(edition.disclosure ? { notice: edition.disclosure } : {}),
  }))

  return {
    totalTokens: asNumber(data.totalTokens),
    totalVerses: asNumber(data.totalVerses),
    languages: {
      hebrew: asNumber(languages.hebrew),
      aramaic: asNumber(languages.aramaic),
      greek: asNumber(languages.greek),
    },
    criticalTokens: asNumber(data.criticalTokens),
    trOnlyTokens: asNumber(data.trOnlyTokens),
    books,
    forms: Array.isArray(data.forms)
      ? (data.forms as Record<string, unknown>[])
          .map((row) => ({ form: asText(row.form), count: asNumber(row.count) }))
          .filter((row) => row.form && row.count > 0)
      : [],
    first,
    topBooks: books.slice(0, 6),
    editions,
    audit: auditSql(referenceKey(strongs)),
  }
}

/**
 * Read the computed corpus summary. `null` means "the count could not be
 * computed"; an object with `totalTokens: 0` means "computed, and the answer is
 * zero". The two states are different and the page says so.
 */
export async function getLexiconCorpusStats(strongs: string): Promise<LexiconCorpusStats | null> {
  const supabase = client()
  if (!supabase) return null
  const key = referenceKey(strongs)

  try {
    const { data, error } = await supabase.rpc('lexicon_corpus_summary', { p_strongs: key })
    if (error) return null
    return corpusStatsFromSummary(strongs, data)
  } catch {
    return null
  }
}

/**
 * The exact statement behind the numbers, shown in the page's audit disclosure.
 * It is a copy of the view definition's source tables, not a re-statement of
 * the result, so a reader can run it and compare.
 */
export function auditSql(strongs: string): string {
  return `-- token census (the view behind every number)
select language, book, chapter, verse, form
from public.lexicon_corpus_tokens
where strongs_number = '${strongs}';

-- totals, language split, books, forms, first place
select public.lexicon_corpus_summary('${strongs}');`
}
