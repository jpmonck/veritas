/**
 * Database read for the `VerseUnit` contract (Phase 1).
 *
 * The source corpus is read once per request, never once per verse. Hebrew and
 * Aramaic share `hebrew_occurrences`: it holds all 305,507 OT tokens, is 100%
 * positioned, and has zero per-verse gaps (measured 2026-11-14). That matters
 * because it is also the only complete census of the two mixed verses:
 * Daniel 2:4 has all 12 rows there (4 `H…` + 8 `A…`), and Genesis 31:47's two
 * Aramaic tokens exist only in this table — `aramaic_occurrence_union` omits
 * that verse, and at Daniel 2:4 it returns 4 backfilled Hebrew rows. Reading the
 * union would therefore mis-count both. Language is decided from the
 * morphology prefix (`lib/bible/token-language.ts`), never from the row's table
 * or from a verse-level book map.
 *
 * Greek keeps its own table and its textual-tradition rules: rows are grouped
 * per verse, `availableTextBases`/`selectTextBase` decide what may be served,
 * and a verse that exists only outside the requested tradition is returned
 * empty with `blocked: true` rather than silently relabelled.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS, type BibleBook } from '@/lib/constants/books'
import { normalizeBookName } from '@/utils/book-helpers'
import {
  canonicalBookKey,
} from '@/lib/bible/verse-text'
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { englishChapterSources } from '@/lib/bible/hebrew-versification'
import { greekChapterSources } from '@/lib/bible/greek-versification'
import {
  storedOccurrenceCoordinates,
  storedOccurrenceVerses,
} from '@/lib/bible/occurrence-coordinates'
import {
  asTextBase,
  availableTextBases,
  blockedTextBaseNotice,
  isMissingTextBaseColumn,
  selectTextBase,
  textBaseNotice,
  textBaseRequestForTranslation,
  type TextBase,
  type TextBaseRequest,
} from '@/lib/bible/text-base'
import { STUDY_VERSIONS } from '@/lib/bible/versions'
import { fetchMorphemesForOccurrences } from '@/lib/services/hebrew-morphemes'
import {
  composeMorphemeGloss,
  fullGloss,
  headGlossIsFragment,
  loadReferenceGlosses,
  morphemesCarryGloss,
  shortGloss,
  withMorphemeGloss,
} from '@/lib/services/chapter-lexicon'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'
import {
  buildTranslationLine,
  buildVerseUnit,
  emptyVerseUnit,
  type SourceTextBase,
  type StoredVerseCoordinate,
  type VerseUnit,
  type VerseUnitMapping,
  type VerseUnitTokenRow,
} from '@/lib/bible/verse-unit'

const MAX_CHAPTER_VERSES = 200
const bibleService = new BibleDataService()

/** One occurrence row, after the lexicon join, before the builder sees it. */
interface CorpusRow extends Omit<VerseUnitTokenRow, 'index'> {
  index: number | null
  storedChapter: number
  storedVerse: number
  /** The occurrence id, used to batch-read fused-form components. */
  occurrenceId: string
  needsMorphemes: boolean
}
const corpusClients = new Map<string, SupabaseClient>()
const clientsWithoutTextBase = new WeakSet<SupabaseClient>()

function corpus(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('The source corpus database is not configured.')
  }
  const cached = corpusClients.get(url)
  if (cached) return cached
  const client = createClient(url, key, { auth: { persistSession: false } })
  corpusClients.set(url, client)
  return client
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asIndex(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null
}

function linked(value: unknown): Record<string, unknown> | null {
  const record = Array.isArray(value) ? value[0] : value
  return record && typeof record === 'object' ? (record as Record<string, unknown>) : null
}

/** The canon's display name for a user-supplied book, or `null`. */
export function resolveBookRecord(book: string): BibleBook | null {
  const normalized = normalizeBookName(book)
  const direct = BIBLE_BOOKS.find(
    (item) => item.name.toLowerCase() === normalized.toLowerCase(),
  )
  if (direct) return direct
  if (normalized === 'Song of Solomon') {
    return BIBLE_BOOKS.find((item) => item.name === 'Song of Songs') ?? null
  }
  return null
}

export interface ResolvedVerseReference {
  book: BibleBook
  chapter: number
  verse: number
}

/**
 * A malformed reference is `null`; the route turns that into a 400. A book the
 * canon does not know is also `null` (the route may call it unknown, not
 * malformed, by checking `resolveBookRecord` separately).
 */
export function resolveVerseReference(reference: string): ResolvedVerseReference | null {
  const match = reference.trim().match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  const book = resolveBookRecord(match[1] ?? '')
  if (!book) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null
  if (!Number.isInteger(verse) || verse < 1 || verse > MAX_CHAPTER_VERSES) return null
  return { book, chapter, verse }
}

/** Validate a chapter request. Returns `null` for an unknown book or bad chapter. */
export function resolveChapterReference(
  bookInput: string,
  chapter: number,
): { book: BibleBook; chapter: number } | null {
  const book = resolveBookRecord(bookInput)
  if (!book) return null
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null
  return { book, chapter }
}

const VERSION_BY_UPPER = new Map(
  STUDY_VERSIONS.map((version) => [version.toUpperCase(), version as string]),
)

/** The study version's canonical spelling, `ESV` by default, `null` if unknown. */
export function canonicalStudyVersion(value: string | null | undefined): string | null {
  const candidate = (value ?? '').trim()
  if (!candidate) return 'ESV'
  return VERSION_BY_UPPER.get(candidate.toUpperCase()) ?? null
}

function canonicalBookForMapping(book: BibleBook): string {
  return normalizeBookName(book.name)
}

function countKey(book: BibleBook): string {
  const key = canonicalBookKey(book.name)
  // The count map spells the book the repository's traditional way.
  return key === 'song of songs' ? 'song of solomon' : key
}

function verseRange(book: BibleBook, chapter: number, version: string): number {
  const expected = expectedVerseCount(countKey(book), chapter, version)
  return expected !== null ? Math.min(expected, MAX_CHAPTER_VERSES) : MAX_CHAPTER_VERSES
}

async function loadHebrewRows(
  client: SupabaseClient,
  book: string,
  chapter: number,
  options: { withMorphemes: boolean; verses?: number[] },
): Promise<CorpusRow[]> {
  const rows: CorpusRow[] = []
  for (let from = 0; from < MAX_CHAPTER_VERSES * 400; from += 1000) {
    let request = client
      .from('hebrew_occurrences')
      .select(
        'id, verse, word_index, form, morphological_code, context_window, hebrew_word_id, hebrew_words(lemma, transliteration, strongs_number, definition)',
      )
      .eq('book', book)
      .eq('chapter', chapter)
      .not('word_index', 'is', null)
    if (options.verses && options.verses.length > 0) {
      request = request.in('verse', options.verses)
    }
    const { data, error } = await request
      .order('verse', { ascending: true })
      .order('word_index', { ascending: true })
      .range(from, from + 999)
      .returns<Record<string, unknown>[]>()
    if (error) {
      throw new Error(`Hebrew source read failed for ${book} ${chapter}: ${error.message}`)
    }
    const batch = (data ?? []) as Record<string, unknown>[]
    if (batch.length === 0) break

    for (const item of batch) {
      const form = asText(item.form)
      if (!form) continue
      const lexicon = linked(item.hebrew_words)
      const occurrenceId = asText(item.id)
      rows.push({
        storedChapter: chapter,
        storedVerse: Number(item.verse) || 0,
        index: asIndex(item.word_index),
        form,
        morph: asText(item.morphological_code),
        strongs: asText(lexicon?.strongs_number),
        lemma: asText(lexicon?.lemma),
        transliteration: asText(lexicon?.transliteration),
        gloss: asText(lexicon?.definition),
        fullGloss: fullGloss(asText(lexicon?.definition)),
        contextWindow: asText(item.context_window),
        textBase: null,
        occurrenceId,
        // An unlinked row is a bound chain the source splits; a linked row can
        // still carry a split where the form contains `/` (`בְּ/רֵאשִׁית`).
        // A single unbroken linked form has no children, so it is not queried.
        needsMorphemes:
          options.withMorphemes &&
          occurrenceId.length > 0 &&
          (form.includes('/') || item.hebrew_word_id === null),
      })
    }
    if (batch.length < 1000) break
  }

  if (rows.some((row) => row.needsMorphemes)) {
    const morphemes = await fetchMorphemesForOccurrences(
      client,
      rows.filter((row) => row.needsMorphemes).map((row) => row.occurrenceId),
    )
    for (const row of rows) {
      const reading = morphemes.get(row.occurrenceId)
      if (reading && reading.length > 0) row.morphemes = withMorphemeGloss(reading)
      // A bound chain has no head gloss of its own, so its meaning is the
      // composition of the parts the source named (`to/for me`, or `to/for —`
      // where one part has no entry). Composed here rather than left blank:
      // the detail's token is what the hover card reads when it is opened
      // without the chapter payload, and an empty gloss there is the "no gloss
      // for this word" the reader reported. Never composed when no part carries
      // a gloss, since a line of dashes is a stated absence, not a meaning.
      if (!row.gloss && row.morphemes && morphemesCarryGloss(row.morphemes)) {
        row.gloss = composeMorphemeGloss(row.morphemes)
        row.fullGloss = row.gloss
      }
    }
  }

  return rows.filter((row) => row.storedVerse > 0)
}

async function loadGreekRows(
  client: SupabaseClient,
  book: string,
  chapter: number,
  verses?: number[],
): Promise<CorpusRow[]> {
  const rows: CorpusRow[] = []
  let includeBase = !clientsWithoutTextBase.has(client)

  for (let from = 0; from < MAX_CHAPTER_VERSES * 400; from += 1000) {
    const run = () => {
      let request = client
        .from('greek_occurrences')
        .select(
          `verse, position, form, morphological_code, context_window${includeBase ? ', text_base' : ''}, greek_words(lemma, transliteration, strongs_number, definition)`,
        )
        .eq('book', book)
        .eq('chapter', chapter)
      if (verses && verses.length > 0) {
        request = request.in('verse', verses)
      }
      return request
        .order('verse', { ascending: true })
        .order('position', { ascending: true })
        .range(from, from + 999)
        .returns<Record<string, unknown>[]>()
    }

    let response = await run()
    if (response.error && includeBase && isMissingTextBaseColumn(response.error)) {
      clientsWithoutTextBase.add(client)
      includeBase = false
      response = await run()
    }
    if (response.error) {
      throw new Error(`Greek source read failed for ${book} ${chapter}: ${response.error.message}`)
    }
    const batch = (response.data ?? []) as Record<string, unknown>[]
    if (batch.length === 0) break

    for (const item of batch) {
      const form = asText(item.form)
      if (!form) continue
      const lexicon = linked(item.greek_words)
      rows.push({
        storedChapter: chapter,
        storedVerse: Number(item.verse) || 0,
        index: asIndex(item.position),
        form,
        morph: asText(item.morphological_code),
        strongs: asText(lexicon?.strongs_number),
        lemma: asText(lexicon?.lemma),
        transliteration: asText(lexicon?.transliteration),
        gloss: asText(lexicon?.definition),
        fullGloss: fullGloss(asText(lexicon?.definition)),
        contextWindow: asText(item.context_window),
        textBase: asTextBase(item.text_base),
        occurrenceId: '',
        needsMorphemes: false,
      })
    }
    if (batch.length < 1000) break
  }

  // The same rule the chapter lexicon applies: when the stored definition's head
  // is a fragment, the curated reference work answers for the Strong's number.
  // Nothing is looked up for a record whose head is intact, so an ordinary
  // chapter issues no extra query.
  const fragments = rows.filter((row) => headGlossIsFragment(shortGloss(row.gloss ?? '')))
  if (fragments.length > 0) {
    const references = await loadReferenceGlosses(
      client,
      fragments.map((row) => row.strongs ?? ''),
    )
    for (const row of fragments) {
      const reading = references.get((row.strongs ?? '').trim().toUpperCase())
      if (!reading) continue
      row.gloss = reading
      // The card's uncut copy must be the same reading, not the fragment the
      // reference work just replaced.
      row.fullGloss = reading
      row.glossSource = 'tbesg'
    }
  }

  return rows.filter((row) => row.storedVerse > 0)
}

function coordKey(chapter: number, verse: number): string {
  return `${chapter}:${verse}`
}

/**
 * Concatenate the rows of every stored coordinate in canon order, reindexing so
 * a combined reference has one ascending sequence. Without this, two stored
 * verses would both start at position 1 and the coverage check would report a
 * duplicate rather than a complete unit.
 */
function combineCoordinates(
  coordinates: readonly StoredVerseCoordinate[],
  rowsByCoordinate: Map<string, CorpusRow[]>,
): CorpusRow[] {
  const combined: CorpusRow[] = []
  let offset = 0
  for (const coordinate of coordinates) {
    const rows = rowsByCoordinate.get(coordKey(coordinate.chapter, coordinate.verse)) ?? []
    const highest = rows.reduce((max, row) => Math.max(max, row.index ?? 0), 0)
    for (const row of rows) {
      combined.push({
        ...row,
        index: row.index === null ? null : offset + row.index,
      })
    }
    offset += highest
  }
  return combined
}

function mappingFor(
  mapping: ReturnType<typeof storedOccurrenceCoordinates>,
  stored: readonly StoredVerseCoordinate[],
): VerseUnitMapping | undefined {
  if (mapping.unresolved) return { unresolved: true }
  const result: VerseUnitMapping = {}
  if (mapping.combined || stored.length > 1) result.combined = true
  if (mapping.partial) result.partial = true
  return Object.keys(result).length > 0 ? result : undefined
}

/**
 * Apply the Greek textual-tradition gate to one verse's rows.
 *
 * `available` is read before filtering, so a TR-only verse requested as NA is
 * returned as `blocked` with its provenance rather than as an empty verse with
 * no explanation. Hebrew/Aramaic rows have no base and pass through untouched.
 */
function applyTextBase(
  reference: string,
  corpusName: 'greek' | 'hebrew',
  rows: CorpusRow[],
  requested: TextBaseRequest,
): {
  rows: CorpusRow[]
  textBase?: SourceTextBase
} {
  if (corpusName !== 'greek') return { rows }
  const available = availableTextBases(rows.map((row) => row.textBase))
  const served = rows.length === 0 ? null : selectTextBase(available, requested)
  const blocked = rows.length > 0 && available.length > 0 && served === null
  const notice =
    blockedTextBaseNotice(reference, available, requested) ??
    (served ? textBaseNotice(served) : null)
  return {
    rows:
      served === null
        ? []
        : rows.filter((row) => (row.textBase ?? 'na') === served),
    textBase: {
      requested,
      available,
      served,
      blocked,
      notice,
    },
  }
}

async function readTranslation(
  reference: string,
  version: string,
): Promise<ReturnType<typeof buildTranslationLine>[]> {
  try {
    const verse = await bibleService.getVerse(reference, version)
    if (!isUsableVerse(verse)) return []
    return [
      buildTranslationLine({
        requestedCode: version,
        servedVersion: verse.version,
        text: verse.text,
        scope: 'verse',
      }),
    ]
  } catch {
    // Source text is the deliverable; a provider failure must not fail it.
    return []
  }
}

function buildSingleUnit(
  book: BibleBook,
  chapter: number,
  verse: number,
  version: string,
  rows: CorpusRow[],
  stored: readonly StoredVerseCoordinate[],
  mapping: VerseUnitMapping | undefined,
  translations: ReturnType<typeof buildTranslationLine>[],
): VerseUnit {
  const reference = `${book.name} ${chapter}:${verse}`
  const requested = textBaseRequestForTranslation(version)
  const corpusName = book.testament === 'new' ? 'greek' : 'hebrew'
  const gated = applyTextBase(reference, corpusName, rows, requested)
  // The detail scope publishes the whole head sense, not the raw stored
  // definition: that value also carries the lexicon's apparatus ("| KJV: … |
  // Derivation: …"), and it is what a saved word study records as the gloss.
  // `fullGloss` is the one field/clause/bracket-safe reading without the
  // chapter's six-word budget, so both published fields carry it. A curated
  // reference gloss (`glossSource`) is already a clean sense and is kept as
  // stored — re-cutting it would drop the second label in "Feast|Festival".
  const detailRows = gated.rows.map((row) => {
    const gloss = row.gloss && !row.glossSource ? fullGloss(row.gloss) : row.gloss
    return { ...row, gloss, fullGloss: gloss }
  })

  return buildVerseUnit({
    reference,
    chapter,
    verse,
    corpus: corpusName,
    rows: detailRows,
    stored,
    ...(mapping ? { mapping } : {}),
    ...(gated.textBase ? { textBase: gated.textBase } : {}),
    translations,
    // Single-verse scope keeps the whole head sense, lemma and pronunciation;
    // the chapter scope drops those to stay small.
    includeLemma: true,
    includeTransliteration: true,
    includeMorphCode: true,
    includeMorphemes: true,
  })
}

/**
 * One verse, full detail. The reference must already be resolved, so the route
 * can answer 400 before any database work.
 */
export async function getVerseUnit(
  reference: ResolvedVerseReference,
  version: string,
): Promise<VerseUnit> {
  const { book, chapter, verse } = reference
  const client = corpus()
  const corpusName = book.testament === 'new' ? 'greek' : 'hebrew'
  const canonical = canonicalBookForMapping(book)
  const mapped = storedOccurrenceCoordinates(
    canonical,
    chapter,
    verse,
    corpusName === 'greek' ? 'greek' : 'hebrew',
  )
  const coordinates = storedOccurrenceVerses(
    canonical,
    chapter,
    verse,
    corpusName === 'greek' ? 'greek' : 'hebrew',
  )
  const stored: StoredVerseCoordinate[] = coordinates.map((coordinate) => ({
    chapter: coordinate.chapter,
    verse: coordinate.verse,
  }))
  const mapping = mappingFor(mapped, stored)

  const rowsByCoordinate = new Map<string, CorpusRow[]>()
  for (const coordinate of coordinates) {
    const rows =
      corpusName === 'greek'
        ? await loadGreekRows(client, book.name, coordinate.chapter, [coordinate.verse])
        : await loadHebrewRows(client, book.name, coordinate.chapter, {
            withMorphemes: true,
            verses: [coordinate.verse],
          })
    rowsByCoordinate.set(coordKey(coordinate.chapter, coordinate.verse), rows)
  }

  const rows = combineCoordinates(coordinates, rowsByCoordinate)
  const translations = await readTranslation(
    `${book.name} ${chapter}:${verse}`,
    version,
  )

  if (stored.length === 0) {
    // Nehemiah 7:68 and its measured kin: the English verse has no stored
    // verse, so there is nothing to query and no running line to imply.
    const requested = textBaseRequestForTranslation(version)
    const textBase =
      corpusName === 'greek'
        ? {
            requested,
            available: [] as TextBase[],
            served: null,
            blocked: false,
            notice: null,
          }
        : null
    return emptyVerseUnit({
      reference: `${book.name} ${chapter}:${verse}`,
      corpus: corpusName,
      stored: [],
      ...(mapping ? { mapping } : {}),
      ...(textBase ? { textBase } : {}),
      translations,
    })
  }

  return buildSingleUnit(
    book,
    chapter,
    verse,
    version,
    rows,
    stored,
    mapping,
    translations,
  )
}

interface DisplayRows {
  displayVerse: number
  rows: CorpusRow[]
}

/**
 * One chapter, truncated glosses, no translation payload.
 *
 * The reader already has the English chapter from `/api/bible/verse`; repeating
 * it here would double the bytes and the provider calls for text the page
 * already holds. `version` still matters: it decides the Greek tradition
 * (`KJV` may read TR) and the expected verse count.
 */
export async function getChapterUnits(
  reference: { book: BibleBook; chapter: number },
  version: string,
): Promise<{ book: string; chapter: number; units: VerseUnit[] }> {
  const { book, chapter } = reference
  const client = corpus()
  const corpusName = book.testament === 'new' ? 'greek' : 'hebrew'
  const canonical = canonicalBookForMapping(book)
  const requested = textBaseRequestForTranslation(version)
  const displayMax = verseRange(book, chapter, version)

  const sources =
    corpusName === 'greek'
      ? greekChapterSources(book.name, chapter)
      : englishChapterSources(book.name, chapter)

  const rowsByChapter = new Map<number, CorpusRow[]>()
  for (const source of sources) {
    if (rowsByChapter.has(source.chapter)) continue
    const rows =
      corpusName === 'greek'
        ? await loadGreekRows(client, book.name, source.chapter)
        : await loadHebrewRows(client, book.name, source.chapter, { withMorphemes: false })
    rowsByChapter.set(source.chapter, rows)
  }

  const grouped = new Map<number, DisplayRows>()
  for (const source of sources) {
    const chapterRows = rowsByChapter.get(source.chapter) ?? []
    for (const row of chapterRows) {
      if (row.storedVerse < source.verseFrom || row.storedVerse > source.verseTo) continue
      const displayVerse = row.storedVerse + source.displayOffset
      if (displayVerse < 1 || displayVerse > displayMax) continue
      const entry = grouped.get(displayVerse) ?? { displayVerse, rows: [] }
      entry.rows.push(row)
      grouped.set(displayVerse, entry)
    }
  }

  const units: VerseUnit[] = []
  for (let verse = 1; verse <= displayMax; verse += 1) {
    const entry = grouped.get(verse)
    const rows = entry ? combineDisplayRows(entry.rows) : []
    const unitReference = `${book.name} ${chapter}:${verse}`
    const gated = applyTextBase(unitReference, corpusName, rows, requested)
    const coordinates = storedOccurrenceVerses(
      canonical,
      chapter,
      verse,
      corpusName === 'greek' ? 'greek' : 'hebrew',
    )
    const stored: StoredVerseCoordinate[] = coordinates.map((coordinate) => ({
      chapter: coordinate.chapter,
      verse: coordinate.verse,
    }))
    const mapped = storedOccurrenceCoordinates(
      canonical,
      chapter,
      verse,
      corpusName === 'greek' ? 'greek' : 'hebrew',
    )
    const mapping = mappingFor(mapped, stored)
    // The chapter scope uses the lexicon panel's own truncation (`shortGloss`)
    // rather than a second rule. Its output is already at most six words with
    // the apparatus line removed; the builder's cap is a final guard, not a
    // different editorial decision.
    const chapterRows = gated.rows.map((row) => ({
      ...row,
      gloss: row.gloss ? shortGloss(row.gloss) : row.gloss,
    }))
    units.push(
      buildVerseUnit({
        reference: unitReference,
        chapter,
        verse,
        corpus: corpusName,
        rows: chapterRows,
        stored,
        ...(mapping ? { mapping } : {}),
        ...(gated.textBase ? { textBase: gated.textBase } : {}),
        glossWords: 6,
        includeLemma: false,
        includeTransliteration: false,
        includeMorphCode: false,
        includeMorphemes: false,
      }),
    )
  }

  return { book: book.name, chapter, units }
}

/**
 * Reindex a display verse's rows across its stored coordinates.
 *
 * A display verse can print two stored verses (3 John 14 = stored 14 + 15), and
 * a source range can repeat one stored verse at two displays (Psalm 13:6). Both
 * shapes have positions that restart, so the combined run is rebuilt here from
 * the stored order rather than trusted as already sequential.
 */
function combineDisplayRows(rows: CorpusRow[]): CorpusRow[] {
  const sorted = rows
    .slice()
    .sort(
      (left, right) =>
        left.storedChapter - right.storedChapter ||
        left.storedVerse - right.storedVerse ||
        (left.index ?? 0) - (right.index ?? 0),
    )
  const combined: CorpusRow[] = []
  let offset = 0
  let previousKey = ''
  let previousHighest = 0
  for (const row of sorted) {
    const key = coordKey(row.storedChapter, row.storedVerse)
    if (key !== previousKey) {
      offset += previousHighest
      previousHighest = 0
      previousKey = key
    }
    previousHighest = Math.max(previousHighest, row.index ?? 0)
    combined.push({ ...row, index: row.index === null ? null : offset + row.index })
  }
  return combined
}
