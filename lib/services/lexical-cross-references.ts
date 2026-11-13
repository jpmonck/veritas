/**
 * Word-based (lexical) cross-references.
 *
 * `getCrossReferences` in `bible-data-service.ts` answers "which verses are
 * cited next to this verse?" using the `cross_references` corpus. This module
 * answers a different question: "which verses use this word?" It is the lexical
 * axis, keyed by a Strong's number (or a lemma plus a language), not by verse.
 *
 * WHY THIS IS A SEPARATE MODULE
 *
 * The verse-level corpus and the occurrence corpus have different shapes,
 * different cost profiles and different failure modes. A verse lookup touches a
 * handful of rows; a word lookup fans out over as many as 20,754 token rows
 * (G3588). Keeping them in one service would force the verse path to inherit
 * the lexical path's caps and cache sizing, and the lexical path to inherit the
 * verse path's habit of swallowing database errors as an empty list.
 *
 * THREE THINGS THIS MODULE REFUSES TO DO
 *
 * 1. Return an unbounded list. Every result is capped, and the cap reports what
 *    was dropped (see `LexicalCrossReferenceCap`).
 * 2. Return a silent empty list when the database failed. A query error throws
 *    `LexicalCrossReferenceUnavailableError`; the route answers 503. An empty
 *    list only ever means "the corpus was searched and has nothing", not "we
 *    could not look".
 * 3. Confuse "no cross-references" with "this occurrence was never linked".
 *    Those are `no_cross_references` and `occurrence_not_linked` (see
 *    `LexicalLookupStatus`). The distinction matters because 5,951 Hebrew
 *    occurrence rows (1.9%, mostly fused preposition + pronominal forms) have
 *    no `hebrew_word_id`. They are invisible to a Strong's lookup, and a caller
 *    that only saw an empty list could not tell that from a word with no
 *    parallels.
 *
 * RANKING (the defensible part)
 *
 * Verses are ordered by three lexicographic tiers, in this order:
 *
 *   tier 1  shared-word weight: the sum of 1/sqrt(frequency) over the queried
 *           words present in the verse, where `frequency` is the lexicon row's
 *           attested count. A hapax scores 1.0; a word attested 10,000 times
 *           scores 0.01. The square root compresses the range so one very
 *           common word cannot drown out several moderately rare ones.
 *   tier 2  repetition: how many tokens of the queried word(s) the verse
 *           contains. A verse that says "grace" three times is more about
 *           grace than a verse that mentions it once.
 *   tier 3  canonical order (Genesis -> Revelation).
 *
 * Tier 1 is constant for a one-word lookup by construction - every result
 * contains the same word, so every score is the same. That is stated rather
 * than papered over: it exists so a multi-word lookup ranks a verse sharing
 * "covenant" and "steadfast love" above one sharing only "the" and "God".
 * Without it, the only ordering signal for multi-word queries would be
 * repetition and canon, which is exactly the "shared article is as informative
 * as a shared hapax" failure the feature is meant to avoid.
 *
 * THE CAP
 *
 * `limit` defaults to 50 and is clamped to 1..100. The ranking needs more rows
 * than it returns, so the service fetches a candidate window of
 * `limit * 8` rows (bounded to 400..2000). When the word's total token count
 * fits inside the window, the whole corpus was ranked and the result says so
 * (`completeCandidateSet: true`); otherwise the response reports the total, the
 * window and the fact that this is a *ranked window*, not a corpus-wide top 50.
 *
 * The window is ordered by (book, chapter, verse, position). That is the order
 * the covering indexes below deliver, so it is cheap and deterministic, but it
 * is database text order, not canonical order: "1 Corinthians" sorts before
 * "Acts". Ranking re-sorts canonically, and `book` narrows the window to one
 * book, where text order *is* canonical order.
 *
 * LANGUAGE SEPARATION
 *
 * Greek Strong's numbers (G...) and Hebrew numbers (H...) are different
 * namespaces with unrelated meanings. A request has exactly one language and
 * touches exactly one lexicon table and one occurrence table. A `G` number with
 * `language=hebrew` is a 400, not a best guess. Aramaic shares the Hebrew
 * numbering (H4430), so it is only read when `language=aramaic` is explicit;
 * its corpus is thin (268 verses, 193 of them known non-contiguous) and is
 * always reported with `confidence: 'thin'` rather than presented as equal
 * evidence.
 *
 * CACHING
 *
 * The existing service cache pattern (Map + TTL + oldest-20% eviction) is
 * followed, sized down for lexical payloads: 250 entries instead of 1,000,
 * because a per-word result carries up to 100 verses while a per-verse result
 * carries one. TTL is 30 minutes rather than 24 hours: the occurrence corpus is
 * static between imports, but a 24-hour cache would hide a newly imported word
 * for a day.
 *
 * Only core corpus data is cached. This service accepts no user identity and
 * applies no personal-lexicon overlay; if one is ever layered on, it must be
 * applied after the cache read (the same rule `bible-data-service.ts` follows
 * for verse reads), never inside the cached value.
 *
 * SERVER ONLY. Imports a Supabase client and must not be pulled into a client
 * component.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { logger } from '@/lib/logger'
import { normalizeStrongsId, strongsLookupKey } from '@/lib/services/strongs'
import { canonicalBook } from '@/scripts/lib/scripture-reference'

export type LexicalLanguage = 'greek' | 'hebrew' | 'aramaic'

/**
 * `ok`                    - the word is linked and has at least one other verse.
 * `no_cross_references`   - the word is linked, but no verse outside the anchor
 *                           uses it. The corpus was searched; it is empty.
 * `occurrence_not_linked` - the requested occurrence exists but carries no
 *                           lexicon link (Hebrew rows with a NULL
 *                           `hebrew_word_id`). It was never searchable, which is
 *                           not the same as having no parallels.
 * `occurrence_not_found`  - nothing is stored at that reference/position.
 * `word_not_in_lexicon`   - the Strong's number or lemma is absent from the
 *                           requested language's lexicon.
 */
export type LexicalLookupStatus =
  | 'ok'
  | 'no_cross_references'
  | 'occurrence_not_linked'
  | 'occurrence_not_found'
  | 'word_not_in_lexicon'

export type LexicalLookupReason =
  | 'no_occurrences'
  | 'only_anchor_verse'
  | 'hebrew_occurrence_without_link'
  | 'lexicon_row_missing'
  | 'no_occurrence_at_position'
  | 'not_in_language_lexicon'

export type LexicalCoverageConfidence = 'full' | 'partial' | 'thin'

export interface LexicalCrossReferenceRequest {
  /** One to four Strong's numbers, all in the same language. */
  strongsNumbers?: readonly string[]
  /** Exact lemma (after NFC normalisation). Mutually exclusive with `strongsNumbers`. */
  lemma?: string
  /** Optional when the Strong's prefix or the lemma script makes it unambiguous. */
  language?: LexicalLanguage
  /** Anchor passage, e.g. "Genesis 1:1". Excluded from the results; also enables the per-verse linkage report. */
  reference?: string
  /** 1-based token position in the anchor verse. Selects the occurrence axis. */
  position?: number
  /** Restricts the candidate window to one book (and makes it canonically complete within that book). */
  book?: string
  /** Verses to return. Defaults to 50; clamped to 1..100. */
  limit?: number
}

export interface LexicalWordAlternative {
  strongsNumber: string
  lemma: string
  frequency: number | null
}

export interface LexicalWordSummary {
  strongsNumber: string
  lemma: string
  transliteration: string | null
  definition: string | null
  frequency: number | null
  language: LexicalLanguage
  /**
   * Other lexicon rows with the identical lemma. A lemma can map to more than
   * one Strong's number; the most frequent row is queried and the rest are
   * listed so the choice is visible instead of silent.
   */
  alternatives: LexicalWordAlternative[]
}

export interface LexicalCrossReferenceVerse {
  reference: string
  book: string
  chapter: number
  verse: number
  /** Tokens of the queried word(s) in this verse. */
  occurrences: number
  /** Which of the queried Strong's numbers appear here. */
  sharedWords: string[]
  /** Tier-1 score (sum of 1/sqrt(frequency)); constant for one-word lookups. */
  rarityScore: number
}

export interface LexicalCrossReferenceCap {
  requestedLimit: number
  effectiveLimit: number
  returnedVerses: number
  /** Distinct verses in the candidate window, after excluding the anchor. */
  candidateVerses: number
  /** Token rows actually fetched into the candidate window. */
  candidateOccurrences: number
  candidateWindow: number
  /** Total matching tokens reported by the database, or null if it did not say. */
  totalOccurrences: number | null
  /** True when every matching token was fetched, so the ranking was corpus-wide. */
  completeCandidateSet: boolean
  truncated: boolean
  /** One sentence naming exactly what was dropped; null when nothing was. */
  message: string | null
}

export interface LexicalAnchorCoverage {
  reference: string
  occurrences: number
  /** Rows usable for word lookups (a lexicon link or, for Greek/Aramaic, a Strong's number). */
  linked: number
  /** Rows that cannot be searched by Strong's number. */
  unlinked: number
  message: string | null
}

export interface LexicalCrossReferenceCoverage {
  language: LexicalLanguage
  lexiconTable: string
  occurrenceTable: string
  /**
   * Language-level data quality, not a per-request statistic:
   * full    - Greek; every occurrence carries a lexicon link.
   * partial - Hebrew; a measurable share of rows has no `hebrew_word_id`.
   * thin    - Aramaic; a small, partially non-contiguous corpus.
   */
  confidence: LexicalCoverageConfidence
  warning: string | null
  anchor: LexicalAnchorCoverage | null
}

export interface LexicalCrossReferenceResult {
  status: LexicalLookupStatus
  reason: LexicalLookupReason | null
  message: string
  language: LexicalLanguage
  /** The first resolved lexicon entry; null when nothing resolved. */
  word: LexicalWordSummary | null
  /** Every resolved entry, for multi-word requests. */
  words: LexicalWordSummary[]
  verses: LexicalCrossReferenceVerse[]
  cap: LexicalCrossReferenceCap
  coverage: LexicalCrossReferenceCoverage
  /** Set when the Strong's/lemma is missing but exists in the sibling language. */
  hint: { detectedIn: LexicalLanguage; message: string } | null
  meta: {
    cached: boolean
    ranking: string
    candidateWindow: number
    query: {
      strongsNumbers: string[]
      lemma: string | null
      book: string | null
      reference: string | null
      position: number | null
    }
  }
}

export class LexicalCrossReferenceInputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LexicalCrossReferenceInputError'
  }
}

/**
 * The database was unavailable or returned an error. This is deliberately not
 * an empty result: an outage must not read as "this word has no parallels".
 */
export class LexicalCrossReferenceUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message)
    this.name = 'LexicalCrossReferenceUnavailableError'
    if (options && 'cause' in options) {
      this.cause = options.cause
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

export const LEXICAL_CROSS_REFERENCE_DEFAULT_LIMIT = 50
export const LEXICAL_CROSS_REFERENCE_MAX_LIMIT = 100

const CANDIDATE_WINDOW_MIN = 400
const CANDIDATE_WINDOW_MAX = 2_000
const CANDIDATE_WINDOW_MULTIPLIER = 8
const MAX_WORDS = 4

const CACHE_TTL_MS = 30 * 60 * 1_000
const CACHE_MAX_ENTRIES = 250
const CACHE_EVICTION_FRACTION = 0.2

/**
 * Measured 2026-10-26 (docs/REMAINING_TASKS.md). Used only to word the Aramaic
 * warning; no ranking or cap depends on it.
 */
const ARAMAIC_CORPUS_NOTE = '268 verses measured 2026-10-26, 193 of them known non-contiguous'

const RANKING_DESCRIPTION = 'rarity (1/sqrt(frequency)) -> repetition -> canonical order'

const CANONICAL_BOOK_INDEX = new Map(BIBLE_BOOKS.map((book, index) => [book.name, index]))
const BOOK_TESTAMENT = new Map(BIBLE_BOOKS.map((book) => [book.name, book.testament]))
const UNKNOWN_BOOK_INDEX = Number.MAX_SAFE_INTEGER

interface LanguageConfig {
  lexiconTable: string
  occurrenceTable: string
  wordForeignKey: 'greek_word_id' | 'hebrew_word_id' | 'aramaic_word_id'
  positionColumn: 'position' | 'word_index'
  /** Column used to filter occurrences by word. Hebrew has no strongs_number column. */
  filterColumn: 'strongs_number' | 'hebrew_word_id'
  strongsOnOccurrence: boolean
}

const LANGUAGE_CONFIG: Record<LexicalLanguage, LanguageConfig> = {
  greek: {
    lexiconTable: 'greek_words',
    occurrenceTable: 'greek_occurrences',
    wordForeignKey: 'greek_word_id',
    positionColumn: 'position',
    filterColumn: 'strongs_number',
    strongsOnOccurrence: true,
  },
  hebrew: {
    lexiconTable: 'hebrew_words',
    occurrenceTable: 'hebrew_occurrences',
    // hebrew_occurrences has no strongs_number column; the only path to a word
    // is the foreign key, which is NULL for the 5,951 unlinked rows.
    wordForeignKey: 'hebrew_word_id',
    positionColumn: 'word_index',
    filterColumn: 'hebrew_word_id',
    strongsOnOccurrence: false,
  },
  aramaic: {
    lexiconTable: 'aramaic_words',
    occurrenceTable: 'aramaic_occurrences',
    wordForeignKey: 'aramaic_word_id',
    positionColumn: 'word_index',
    filterColumn: 'strongs_number',
    strongsOnOccurrence: true,
  },
}

const LEXICON_COLUMNS = 'id, strongs_number, lemma, transliteration, definition, frequency'

const LANGUAGE_LEVEL_CONFIDENCE: Record<LexicalLanguage, LexicalCoverageConfidence> = {
  greek: 'full',
  hebrew: 'partial',
  aramaic: 'thin',
}

/* -------------------------------------------------------------------------- */
/* Data-access port                                                           */
/* -------------------------------------------------------------------------- */

export interface LexicalQueryResult {
  data: unknown
  error: unknown
  count?: number | null
}

/**
 * The slice of the PostgREST builder this module uses. Keeping the port narrow
 * means the service tests can supply a fake without importing
 * `@supabase/supabase-js`, and it documents exactly which operations the query
 * plan has to support.
 */
export interface LexicalQueryBuilder extends PromiseLike<LexicalQueryResult> {
  eq(column: string, value: string | number): LexicalQueryBuilder
  in(column: string, values: readonly (string | number)[]): LexicalQueryBuilder
  order(column: string, options?: { ascending?: boolean }): LexicalQueryBuilder
  limit(count: number): LexicalQueryBuilder
}

export interface LexicalDataClient {
  from(table: string): {
    select(
      columns: string,
      options?: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean },
    ): LexicalQueryBuilder
  }
}

interface LexiconRow {
  id: string
  strongs_number: string
  lemma: string
  transliteration: string | null
  definition: string | null
  frequency: number | null
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  strongs_number?: string | null
  greek_word_id?: string | null
  hebrew_word_id?: string | null
  aramaic_word_id?: string | null
}

interface VerseCandidate {
  book: string
  chapter: number
  verse: number
  occurrences: number
  sharedWords: string[]
}

interface Anchor {
  reference: string
  book: string
  chapter: number
  verse: number
}

interface NormalizedRequest {
  language: LexicalLanguage
  strongsNumbers: string[]
  lemma: string | null
  anchor: Anchor | null
  position: number | null
  book: string | null
  limit: number
  cacheKey: string
}

interface ResolvedWords {
  entries: LexiconRow[]
  missing: string[]
  /** Populated only for a lemma lookup that matched several homographs. */
  alternatives: LexiconRow[]
}

/* -------------------------------------------------------------------------- */
/* Small pure helpers                                                         */
/* -------------------------------------------------------------------------- */

function canonicalIndex(book: string): number {
  return CANONICAL_BOOK_INDEX.get(book) ?? UNKNOWN_BOOK_INDEX
}

function verseReference(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

function rarityWeight(frequency: number | null): number {
  // A lexicon row with no frequency is neither rare nor common. 0.5 is the
  // neutral midpoint between a hapax (1.0) and a 4x-attested word (0.5); it
  // avoids pretending missing metadata means "extremely rare".
  if (typeof frequency !== 'number' || !Number.isFinite(frequency) || frequency <= 0) return 0.5
  return 1 / Math.sqrt(frequency)
}

function clampLimit(limit: number | undefined): number {
  if (limit === undefined || !Number.isFinite(limit)) return LEXICAL_CROSS_REFERENCE_DEFAULT_LIMIT
  const integer = Math.trunc(limit)
  if (integer < 1) return 1
  return Math.min(integer, LEXICAL_CROSS_REFERENCE_MAX_LIMIT)
}

function candidateWindowFor(limit: number, wordCount: number): number {
  const scaled = limit * CANDIDATE_WINDOW_MULTIPLIER * Math.max(1, wordCount / 2)
  return Math.max(CANDIDATE_WINDOW_MIN, Math.min(CANDIDATE_WINDOW_MAX, Math.trunc(scaled)))
}

function normalizeLemma(raw: string): string {
  return raw.normalize('NFC').trim()
}

function inferLanguageFromLemma(lemma: string): LexicalLanguage | null {
  if (/[\u0590-\u05FF]/.test(lemma)) return 'hebrew'
  if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(lemma)) return 'greek'
  return null
}

function inferLanguageFromStrongs(normalized: string): LexicalLanguage | null {
  if (normalized.startsWith('G')) return 'greek'
  if (normalized.startsWith('H')) return 'hebrew'
  if (normalized.startsWith('A')) return 'aramaic'
  return null
}

function languageMatchesStrongs(language: LexicalLanguage, normalized: string): boolean {
  if (language === 'greek') return normalized.startsWith('G')
  // Aramaic shares the Hebrew numbering scheme (H4430) and also accepts the
  // explicit A-prefix alias.
  if (language === 'aramaic') return normalized.startsWith('H') || normalized.startsWith('A')
  return normalized.startsWith('H')
}

function parseAnchor(reference: string): Anchor {
  const match = reference.trim().match(/^(.+?)\s+(\d+)\s*:\s*(\d+)$/)
  if (!match) {
    throw new LexicalCrossReferenceInputError(
      `"${reference}" is not a single verse reference. Use the form "Genesis 1:1".`,
    )
  }
  const book = canonicalBook(match[1])
  if (!CANONICAL_BOOK_INDEX.has(book)) {
    throw new LexicalCrossReferenceInputError(
      `"${match[1]}" is not a book in the Greek/Hebrew/Aramaic corpus.`,
    )
  }
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isInteger(chapter) || chapter < 1 || !Number.isInteger(verse) || verse < 1) {
    throw new LexicalCrossReferenceInputError(`"${reference}" has a chapter/verse below 1.`)
  }
  return { reference: verseReference(book, chapter, verse), book, chapter, verse }
}

const ARAMAIC_BOOKS = new Set(['Daniel', 'Ezra', 'Jeremiah'])

function normalizeBookFilter(book: string | undefined, language: LexicalLanguage): string | null {
  if (!book) return null
  const canonical = canonicalBook(book)
  if (!CANONICAL_BOOK_INDEX.has(canonical)) {
    throw new LexicalCrossReferenceInputError(`"${book}" is not a recognised book name.`)
  }
  const testament = BOOK_TESTAMENT.get(canonical)
  if (language === 'greek' && testament !== 'new') {
    throw new LexicalCrossReferenceInputError(
      `"${canonical}" is not part of the Greek New Testament corpus. Greek and Hebrew Strong's numbers are separate namespaces.`,
    )
  }
  if (language !== 'greek' && testament !== 'old') {
    throw new LexicalCrossReferenceInputError(
      `"${canonical}" is not part of the ${language === 'aramaic' ? 'Aramaic' : 'Hebrew'} Hebrew Bible corpus.`,
    )
  }
  if (language === 'aramaic' && !ARAMAIC_BOOKS.has(canonical)) {
    throw new LexicalCrossReferenceInputError(
      `"${canonical}" is not one of the Aramaic portions (Daniel, Ezra, Jeremiah 10:11).`,
    )
  }
  return canonical
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message: unknown }).message)
  }
  return String(error)
}

/** 8412 -> "8,412", so a cap message reads as a count rather than an id. */
function formatCount(value: number): string {
  return value.toLocaleString('en-US')
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function readLexiconRow(value: unknown): LexiconRow {
  const row = asRecord(value)
  if (
    !row ||
    typeof row.id !== 'string' ||
    typeof row.strongs_number !== 'string' ||
    typeof row.lemma !== 'string'
  ) {
    throw new LexicalCrossReferenceUnavailableError(
      'The lexicon returned a row without id/strongs_number/lemma.',
    )
  }
  return {
    id: row.id,
    strongs_number: normalizeStrongsId(row.strongs_number),
    lemma: row.lemma,
    transliteration: typeof row.transliteration === 'string' ? row.transliteration : null,
    definition: typeof row.definition === 'string' ? row.definition : null,
    frequency:
      typeof row.frequency === 'number' && Number.isFinite(row.frequency) ? row.frequency : null,
  }
}

function readOccurrenceRow(value: unknown): OccurrenceRow {
  const row = asRecord(value)
  if (
    !row ||
    typeof row.book !== 'string' ||
    typeof row.chapter !== 'number' ||
    typeof row.verse !== 'number'
  ) {
    throw new LexicalCrossReferenceUnavailableError(
      'The occurrence corpus returned an unreadable row.',
    )
  }
  return {
    book: row.book,
    chapter: row.chapter,
    verse: row.verse,
    strongs_number: typeof row.strongs_number === 'string' ? row.strongs_number : null,
    greek_word_id: typeof row.greek_word_id === 'string' ? row.greek_word_id : null,
    hebrew_word_id: typeof row.hebrew_word_id === 'string' ? row.hebrew_word_id : null,
    aramaic_word_id: typeof row.aramaic_word_id === 'string' ? row.aramaic_word_id : null,
  }
}

/* -------------------------------------------------------------------------- */
/* Ranking                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Apply the three ranking tiers documented at the top of the file.
 *
 * Exported so the ordering can be tested without a database. The input is the
 * already-deduplicated per-verse candidate list; this function does not merge
 * rows.
 */
export function rankLexicalCandidates(
  candidates: readonly VerseCandidate[],
  rarityByWord: ReadonlyMap<string, number>,
): LexicalCrossReferenceVerse[] {
  const scored = candidates.map((candidate) => {
    const sharedWords = [...new Set(candidate.sharedWords)]
    const rarityScore = sharedWords.reduce(
      (total, word) => total + (rarityByWord.get(word) ?? 0.5),
      0,
    )
    return { candidate, sharedWords, rarityScore }
  })

  scored.sort((a, b) => {
    const rarityDelta = b.rarityScore - a.rarityScore
    if (Math.abs(rarityDelta) > 1e-9) return rarityDelta

    const repetitionDelta = b.candidate.occurrences - a.candidate.occurrences
    if (repetitionDelta !== 0) return repetitionDelta

    const canonicalDelta = canonicalIndex(a.candidate.book) - canonicalIndex(b.candidate.book)
    if (canonicalDelta !== 0) return canonicalDelta

    // Unknown book names (not in BIBLE_BOOKS) sort last but stay deterministic.
    const bookDelta = a.candidate.book.localeCompare(b.candidate.book)
    if (bookDelta !== 0) return bookDelta

    if (a.candidate.chapter !== b.candidate.chapter) {
      return a.candidate.chapter - b.candidate.chapter
    }
    return a.candidate.verse - b.candidate.verse
  })

  return scored.map(({ candidate, sharedWords, rarityScore }) => ({
    reference: verseReference(candidate.book, candidate.chapter, candidate.verse),
    book: candidate.book,
    chapter: candidate.chapter,
    verse: candidate.verse,
    occurrences: candidate.occurrences,
    sharedWords,
    rarityScore: Number(rarityScore.toFixed(6)),
  }))
}

/* -------------------------------------------------------------------------- */
/* Service                                                                    */
/* -------------------------------------------------------------------------- */

export interface LexicalCrossReferenceServiceOptions {
  /** Test seam. `null` disables the client entirely (useful for the 503 path). */
  client?: LexicalDataClient | null
  /** Test seam for the TTL cache. */
  now?: () => number
}

interface CacheEntry {
  result: LexicalCrossReferenceResult
  timestamp: number
}

export class LexicalCrossReferenceService {
  private readonly injectedClient: LexicalDataClient | null | undefined
  private readonly now: () => number
  private clientPromise: Promise<LexicalDataClient> | null = null
  private readonly cache = new Map<string, CacheEntry>()

  constructor(options: LexicalCrossReferenceServiceOptions = {}) {
    this.injectedClient = options.client
    this.now = options.now ?? (() => Date.now())
  }

  /** Exposed for tests and for an operator who has just run an import. */
  clearCache(): void {
    this.cache.clear()
  }

  async lookup(request: LexicalCrossReferenceRequest): Promise<LexicalCrossReferenceResult> {
    const normalized = this.normalizeRequest(request)

    const cached = this.getCached(normalized.cacheKey)
    if (cached) {
      return { ...cached, meta: { ...cached.meta, cached: true } }
    }

    const result = await this.performLookup(normalized)
    this.setCache(normalized.cacheKey, result)
    return result
  }

  /* ------------------------------ normalise ------------------------------ */

  private normalizeRequest(request: LexicalCrossReferenceRequest): NormalizedRequest {
    if (request.strongsNumbers?.length && request.lemma) {
      throw new LexicalCrossReferenceInputError('Pass either strongsNumbers or lemma, not both.')
    }
    if (request.position !== undefined && request.position !== null && !request.reference) {
      throw new LexicalCrossReferenceInputError(
        'A word position only makes sense with a verse reference.',
      )
    }
    if (
      request.position !== undefined &&
      request.position !== null &&
      ((request.strongsNumbers?.length ?? 0) > 0 || Boolean(request.lemma))
    ) {
      throw new LexicalCrossReferenceInputError(
        'Pass either a word (strongsNumbers/lemma) or a reference plus position, not both.',
      )
    }

    const anchor = request.reference ? parseAnchor(request.reference) : null
    const occurrenceAxis =
      anchor !== null && request.position !== undefined && request.position !== null

    if (occurrenceAxis && !request.language) {
      // Hebrew, Aramaic and Greek live in three separate occurrence tables. A
      // position alone cannot say which one to read, and guessing "hebrew"
      // would silently answer questions about Daniel's Aramaic from the wrong
      // table.
      throw new LexicalCrossReferenceInputError(
        'A reference plus position needs an explicit language (greek, hebrew or aramaic).',
      )
    }

    const rawStrongs = (request.strongsNumbers ?? []).map((value) => value.trim()).filter(Boolean)
    if (rawStrongs.length > MAX_WORDS) {
      throw new LexicalCrossReferenceInputError(
        `At most ${MAX_WORDS} Strong's numbers can be ranked together.`,
      )
    }

    let language = request.language ?? null
    let lemma: string | null = null
    let strongsNumbers: string[] = []

    if (rawStrongs.length > 0) {
      strongsNumbers = rawStrongs.map((value) => normalizeStrongsId(value))

      for (const normalized of strongsNumbers) {
        if (!/^[GHA]\d+$/.test(normalized) || Number(normalized.slice(1)) < 1) {
          throw new LexicalCrossReferenceInputError(
            `"${normalized}" is not a Strong's number. Expected G###, H### or A###.`,
          )
        }
        const implied = inferLanguageFromStrongs(normalized)
        if (!implied) {
          throw new LexicalCrossReferenceInputError(
            `"${normalized}" has no recognised language prefix.`,
          )
        }
        if (language && language !== implied && !(language === 'aramaic' && implied === 'hebrew')) {
          throw new LexicalCrossReferenceInputError(
            `"${normalized}" cannot be read as ${language}. Greek and Hebrew Strong's numbers are separate namespaces; Aramaic uses the Hebrew numbering.`,
          )
        }
        if (!language) language = implied
      }

      for (const normalized of strongsNumbers) {
        if (!language || !languageMatchesStrongs(language, normalized)) {
          throw new LexicalCrossReferenceInputError(`"${normalized}" cannot be read as ${language}.`)
        }
      }
    } else if (request.lemma) {
      lemma = normalizeLemma(request.lemma)
      if (!lemma) throw new LexicalCrossReferenceInputError('The lemma is empty.')
      const inferred = inferLanguageFromLemma(lemma)
      if (!language) language = inferred
      if (!language) {
        throw new LexicalCrossReferenceInputError(
          'The lemma script does not identify a language. Pass language=greek|hebrew|aramaic.',
        )
      }
      if (inferred && inferred !== language) {
        throw new LexicalCrossReferenceInputError(
          `The lemma is written in ${inferred} script but language=${language} was requested.`,
        )
      }
    } else if (!occurrenceAxis) {
      throw new LexicalCrossReferenceInputError(
        'Pass strongsNumbers, or lemma plus language, or a reference with a word position.',
      )
    }

    if (!language) {
      throw new LexicalCrossReferenceInputError(
        'The language could not be inferred. Pass language=greek|hebrew|aramaic.',
      )
    }
    const languageValue: LexicalLanguage = language

    const position =
      request.position === undefined || request.position === null
        ? null
        : Math.trunc(request.position)
    if (position !== null && (!Number.isInteger(position) || position < 1)) {
      throw new LexicalCrossReferenceInputError(
        'The word position is 1-based and must be at least 1.',
      )
    }

    if (request.book && anchor) {
      const requestedBook = canonicalBook(request.book)
      if (requestedBook !== anchor.book) {
        throw new LexicalCrossReferenceInputError(
          `book="${request.book}" contradicts reference="${anchor.reference}".`,
        )
      }
    }

    const book = normalizeBookFilter(request.book, languageValue)
    const limit = clampLimit(request.limit)

    const cacheKey = JSON.stringify({
      language: languageValue,
      strongsNumbers: [...strongsNumbers].sort(),
      lemma,
      reference: anchor?.reference ?? null,
      position,
      book,
      limit,
    })

    return { language: languageValue, strongsNumbers, lemma, anchor, position, book, limit, cacheKey }
  }

  /* ------------------------------ lookup flow ---------------------------- */

  private async performLookup(normalized: NormalizedRequest): Promise<LexicalCrossReferenceResult> {
    if (
      normalized.anchor &&
      normalized.position !== null &&
      normalized.strongsNumbers.length === 0 &&
      !normalized.lemma
    ) {
      return this.performOccurrenceLookup(normalized, normalized.anchor, normalized.position)
    }
    return this.performWordLookup(normalized)
  }

  /**
   * The occurrence axis: "what does the word at Genesis 1:1 position 3 point
   * to?" This is the only path that can honestly say `occurrence_not_linked`,
   * because it is the only path that starts from a row that might not have a
   * link.
   */
  private async performOccurrenceLookup(
    normalized: NormalizedRequest,
    anchor: Anchor,
    position: number,
  ): Promise<LexicalCrossReferenceResult> {
    const client = await this.client()
    const config = LANGUAGE_CONFIG[normalized.language]

    const columns = [
      'book',
      'chapter',
      'verse',
      config.positionColumn,
      config.wordForeignKey,
      ...(config.strongsOnOccurrence ? ['strongs_number'] : []),
    ].join(', ')

    const row = await this.firstRow(
      client
        .from(config.occurrenceTable)
        .select(columns)
        .eq('book', anchor.book)
        .eq('chapter', anchor.chapter)
        .eq('verse', anchor.verse)
        .eq(config.positionColumn, position)
        .limit(1),
      `the ${normalized.language} occurrence at ${anchor.reference} position ${position}`,
    )

    if (!row) {
      const coverage = await this.fetchAnchorCoverage(client, normalized.language, anchor)
      return this.emptyResult(normalized, {
        status: 'occurrence_not_found',
        reason: 'no_occurrence_at_position',
        message: `No ${normalized.language} occurrence is stored at ${anchor.reference} position ${position}. The verse may not be imported, or it has fewer words than that.`,
        anchorCoverage: coverage,
      })
    }

    const occurrence = readOccurrenceRow(row)
    const wordId = occurrence[config.wordForeignKey]
    const strongs = occurrence.strongs_number ? normalizeStrongsId(occurrence.strongs_number) : null

    if (!wordId && !strongs) {
      const coverage = await this.fetchAnchorCoverage(client, normalized.language, anchor)
      return this.emptyResult(normalized, {
        status: 'occurrence_not_linked',
        reason: 'hebrew_occurrence_without_link',
        message: `The ${normalized.language} occurrence at ${anchor.reference} position ${position} has no lexicon link (${config.wordForeignKey} is null). It was never assigned a Strong's number, so word-based cross-references cannot exist for it. This is missing corpus linkage, not an absence of parallels.`,
        anchorCoverage: coverage,
      })
    }

    let entry: LexiconRow
    if (wordId) {
      const lexiconRow = await this.firstRow(
        client
          .from(config.lexiconTable)
          .select(LEXICON_COLUMNS)
          .eq('id', wordId)
          .limit(1),
        `the lexicon row ${wordId}`,
      )
      if (!lexiconRow) {
        const coverage = await this.fetchAnchorCoverage(client, normalized.language, anchor)
        return this.emptyResult(normalized, {
          status: 'occurrence_not_linked',
          reason: 'lexicon_row_missing',
          message: `The occurrence at ${anchor.reference} position ${position} points at ${config.wordForeignKey} ${wordId}, but no ${normalized.language} lexicon row has that id. The link is broken, not absent, so the occurrence cannot be searched.`,
          anchorCoverage: coverage,
        })
      }
      entry = readLexiconRow(lexiconRow)
    } else {
      const resolved = await this.resolveWords(client, normalized.language, [strongs ?? ''])
      if (resolved.entries.length === 0) {
        const coverage = await this.fetchAnchorCoverage(client, normalized.language, anchor)
        return this.emptyResult(normalized, {
          status: 'occurrence_not_linked',
          reason: 'lexicon_row_missing',
          message: `The occurrence at ${anchor.reference} position ${position} carries Strong's ${strongs}, but no ${normalized.language} lexicon row matches it.`,
          anchorCoverage: coverage,
        })
      }
      entry = resolved.entries[0]!
    }

    return this.buildWordResult(client, normalized, {
      entries: [entry],
      alternatives: [],
      anchor,
    })
  }

  private async performWordLookup(
    normalized: NormalizedRequest,
  ): Promise<LexicalCrossReferenceResult> {
    const client = await this.client()
    const resolved = await this.resolveWords(
      client,
      normalized.language,
      normalized.strongsNumbers,
      normalized.lemma ?? undefined,
    )

    if (resolved.missing.length > 0) {
      const hint =
        normalized.strongsNumbers.length > 0
          ? await this.detectSiblingLanguage(client, normalized.language, resolved.missing)
          : null
      return this.emptyResult(normalized, {
        status: 'word_not_in_lexicon',
        reason: 'not_in_language_lexicon',
        message: `${resolved.missing.join(', ')} ${resolved.missing.length === 1 ? 'is' : 'are'} not in the ${normalized.language} lexicon. No occurrence of a word can be searched when the word itself is absent from the lexicon.`,
        hint,
      })
    }

    return this.buildWordResult(client, normalized, {
      entries: resolved.entries,
      alternatives: resolved.alternatives,
      anchor: normalized.anchor,
    })
  }

  private async buildWordResult(
    client: LexicalDataClient,
    normalized: NormalizedRequest,
    input: {
      entries: readonly LexiconRow[]
      alternatives: readonly LexiconRow[]
      anchor: Anchor | null
    },
  ): Promise<LexicalCrossReferenceResult> {
    const config = LANGUAGE_CONFIG[normalized.language]
    const entries = input.entries
    const candidateWindow = candidateWindowFor(normalized.limit, entries.length)

    const rarityByWord = new Map<string, number>()
    for (const entry of entries) {
      rarityByWord.set(entry.strongs_number, rarityWeight(entry.frequency))
    }

    const [occurrencePage, anchorCoverage] = await Promise.all([
      this.fetchOccurrences(client, normalized, entries, candidateWindow),
      input.anchor
        ? this.fetchAnchorCoverage(client, normalized.language, input.anchor)
        : Promise.resolve(null),
    ])

    const candidates = this.groupCandidates(occurrencePage.rows, normalized.language, entries, config)

    const anchor = input.anchor
    const rankedPool = anchor
      ? candidates.filter(
          (candidate) =>
            candidate.book !== anchor.book ||
            candidate.chapter !== anchor.chapter ||
            candidate.verse !== anchor.verse,
        )
      : candidates

    const ranked = rankLexicalCandidates(rankedPool, rarityByWord)
    const verses = ranked.slice(0, normalized.limit)

    const cap = this.buildCap({
      limit: normalized.limit,
      candidateWindow,
      candidateVerses: rankedPool.length,
      candidateOccurrences: occurrencePage.rows.length,
      totalOccurrences: occurrencePage.total,
      returnedVerses: verses.length,
      words: entries.map((entry) => entry.strongs_number),
      book: normalized.book,
    })

    const words: LexicalWordSummary[] = entries.map((entry, index) => ({
      strongsNumber: entry.strongs_number,
      lemma: entry.lemma,
      transliteration: entry.transliteration,
      definition: entry.definition,
      frequency: entry.frequency,
      language: normalized.language,
      alternatives:
        index === 0 && input.alternatives.length > 0 ? input.alternatives.map(toAlternative) : [],
    }))

    const wordLabel = words.map((entry) => `${entry.strongsNumber} (${entry.lemma})`).join(' + ')

    const coverage: LexicalCrossReferenceCoverage = {
      language: normalized.language,
      lexiconTable: config.lexiconTable,
      occurrenceTable: config.occurrenceTable,
      confidence: LANGUAGE_LEVEL_CONFIDENCE[normalized.language],
      warning: this.coverageWarning(normalized.language, anchorCoverage),
      anchor: anchorCoverage,
    }

    if (verses.length > 0) {
      return {
        status: 'ok',
        reason: null,
        message: `Verses using ${wordLabel}.`,
        language: normalized.language,
        word: words[0] ?? null,
        words,
        verses,
        cap,
        coverage,
        hint: null,
        meta: this.meta(normalized, candidateWindow),
      }
    }

    const reason: LexicalLookupReason =
      candidates.length === 0 ? 'no_occurrences' : 'only_anchor_verse'
    const message =
      candidates.length === 0
        ? `${wordLabel} is linked in the ${normalized.language} lexicon, but the corpus stores no occurrence of it${normalized.book ? ` in ${normalized.book}` : ''}. The word exists; the evidence does not.`
        : `${wordLabel} occurs only in ${anchor?.reference ?? 'the anchor verse'}, which was excluded. There is no other verse to cite.`

    return {
      status: 'no_cross_references',
      reason,
      message,
      language: normalized.language,
      word: words[0] ?? null,
      words,
      verses: [],
      cap,
      coverage,
      hint: null,
      meta: this.meta(normalized, candidateWindow),
    }
  }

  /* ------------------------------ queries -------------------------------- */

  private async client(): Promise<LexicalDataClient> {
    if (this.injectedClient) return this.injectedClient
    if (this.injectedClient === null) {
      throw new LexicalCrossReferenceUnavailableError(
        'The lexical corpus client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).',
      )
    }
    if (!this.clientPromise) {
      const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      if (!url || !key) {
        throw new LexicalCrossReferenceUnavailableError(
          'The lexical corpus client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).',
        )
      }
      this.clientPromise = import('@supabase/supabase-js').then(
        ({ createClient }) =>
          createClient(url, key, {
            auth: { persistSession: false, autoRefreshToken: false },
          }) as unknown as LexicalDataClient,
      )
    }
    return this.clientPromise
  }

  private async run(
    builder: LexicalQueryBuilder,
    what: string,
  ): Promise<{ rows: Record<string, unknown>[]; total: number | null }> {
    const { data, error, count } = await builder
    if (error) {
      const message = `${what} failed: ${errorMessage(error)}`
      logger.warn(`[lexical-cross-references] ${message}`)
      throw new LexicalCrossReferenceUnavailableError(message, { cause: error })
    }
    const rows = Array.isArray(data)
      ? data.map(asRecord).filter((row): row is Record<string, unknown> => row !== null)
      : []
    return { rows, total: typeof count === 'number' ? count : null }
  }

  private async firstRow(builder: LexicalQueryBuilder, what: string): Promise<unknown | null> {
    const { rows } = await this.run(builder, what)
    return rows[0] ?? null
  }

  /**
   * Resolve one or more Strong's numbers (or a lemma) to lexicon rows.
   *
   * Lemma matching is exact after NFC normalisation. Hebrew lemmas may carry
   * vowel points and cantillation, so a lemma that fails here usually means the
   * caller stripped vowels: Strong's numbers are the stable key.
   *
   * A lemma can be shared by several Strong's numbers (homographs). The most
   * frequent one is queried; the rest come back in `alternatives` so the choice
   * is visible.
   */
  private async resolveWords(
    client: LexicalDataClient,
    language: LexicalLanguage,
    requested: readonly string[],
    lemma?: string,
  ): Promise<ResolvedWords> {
    const config = LANGUAGE_CONFIG[language]

    if (lemma) {
      const { rows } = await this.run(
        client
          .from(config.lexiconTable)
          .select(LEXICON_COLUMNS)
          .eq('lemma', lemma)
          .order('frequency', { ascending: false })
          .limit(MAX_WORDS),
        `the ${language} lemma lookup for "${lemma}"`,
      )
      const all = rows.map(readLexiconRow)
      if (all.length === 0) return { entries: [], missing: [lemma], alternatives: [] }
      return { entries: [all[0]!], missing: [], alternatives: all.slice(1) }
    }

    if (requested.length === 0) {
      throw new LexicalCrossReferenceInputError('No word was supplied.')
    }

    const lookupKeys = requested.map((value) => strongsLookupKey(language, normalizeStrongsId(value)))
    const { rows } = await this.run(
      client
        .from(config.lexiconTable)
        .select(LEXICON_COLUMNS)
        .in('strongs_number', lookupKeys),
      `the ${language} lexicon lookup for ${requested.join(', ')}`,
    )

    const byStrongs = new Map<string, LexiconRow>()
    for (const row of rows) {
      const entry = readLexiconRow(row)
      byStrongs.set(entry.strongs_number, entry)
    }

    const entries: LexiconRow[] = []
    const missing: string[] = []
    requested.forEach((value, index) => {
      const key = lookupKeys[index]!
      const entry = byStrongs.get(key)
      if (entry) entries.push(entry)
      else missing.push(normalizeStrongsId(value))
    })

    return { entries, missing, alternatives: [] }
  }

  private async fetchOccurrences(
    client: LexicalDataClient,
    normalized: NormalizedRequest,
    entries: readonly LexiconRow[],
    candidateWindow: number,
  ): Promise<{ rows: OccurrenceRow[]; total: number | null }> {
    const config = LANGUAGE_CONFIG[normalized.language]
    const columns = [
      'book',
      'chapter',
      'verse',
      config.positionColumn,
      config.strongsOnOccurrence ? 'strongs_number' : config.wordForeignKey,
    ].join(', ')

    const filterValues = config.strongsOnOccurrence
      ? entries.map((entry) => entry.strongs_number)
      : entries.map((entry) => entry.id)

    let query = client
      .from(config.occurrenceTable)
      .select(columns, { count: 'exact' })
      .in(config.filterColumn, filterValues)

    if (normalized.book) query = query.eq('book', normalized.book)

    // This order matches the covering indexes added in
    // supabase/migrations/20261027130000_lexical_cross_reference_indexes.sql,
    // so the database can serve the window from the index alone.
    query = query
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order(config.positionColumn, { ascending: true })
      .limit(candidateWindow)

    const { rows, total } = await this.run(
      query,
      `the ${normalized.language} occurrence window for ${entries
        .map((entry) => entry.strongs_number)
        .join(', ')}`,
    )

    return { rows: rows.map((row) => readOccurrenceRow(row)), total }
  }

  private async fetchAnchorCoverage(
    client: LexicalDataClient,
    language: LexicalLanguage,
    anchor: Anchor,
  ): Promise<LexicalAnchorCoverage> {
    const config = LANGUAGE_CONFIG[language]
    const columns = [
      config.positionColumn,
      config.wordForeignKey,
      ...(config.strongsOnOccurrence ? ['strongs_number'] : []),
    ].join(', ')

    const { rows } = await this.run(
      client
        .from(config.occurrenceTable)
        .select(columns)
        .eq('book', anchor.book)
        .eq('chapter', anchor.chapter)
        .eq('verse', anchor.verse)
        // Real verses are far below this; it is a guard against a duplicate
        // import turning one verse into an unbounded read.
        .limit(200),
      `the ${language} linkage report for ${anchor.reference}`,
    )

    let linked = 0
    for (const row of rows) {
      // For Greek/Aramaic a healthy Strong's number is enough to search even if
      // the foreign key is null. Hebrew has no strongs_number column, so the
      // foreign key is the only link.
      const searchable = row[config.wordForeignKey]
        ? true
        : Boolean(config.strongsOnOccurrence && row.strongs_number)
      if (searchable) linked += 1
    }

    const occurrences = rows.length
    const unlinked = occurrences - linked
    const message =
      unlinked > 0
        ? `${unlinked} of ${occurrences} words at ${anchor.reference} have no lexicon link and cannot appear in a word search. They are missing from this result because they were never linked, not because no parallel exists.`
        : null

    return { reference: anchor.reference, occurrences, linked, unlinked, message }
  }

  /** If an H-number is absent from the Hebrew lexicon, say whether Aramaic has it. */
  private async detectSiblingLanguage(
    client: LexicalDataClient,
    language: LexicalLanguage,
    missing: readonly string[],
  ): Promise<{ detectedIn: LexicalLanguage; message: string } | null> {
    const sibling: LexicalLanguage =
      language === 'greek' ? 'hebrew' : language === 'hebrew' ? 'aramaic' : 'hebrew'
    const config = LANGUAGE_CONFIG[sibling]
    const keys = missing.map((value) => strongsLookupKey(sibling, normalizeStrongsId(value)))

    try {
      const row = await this.firstRow(
        client
          .from(config.lexiconTable)
          .select('strongs_number, lemma')
          .in('strongs_number', keys)
          .limit(1),
        `the ${sibling} cross-check`,
      )
      if (!row) return null
      const record = asRecord(row)
      const strongs =
        typeof record?.strongs_number === 'string' ? record.strongs_number : missing[0]
      return {
        detectedIn: sibling,
        message: `${strongs} is not in the ${language} lexicon, but it exists in the ${sibling} lexicon. Aramaic shares the Hebrew numbering, so the number alone does not say which corpus holds the word. Re-run with language=${sibling}.`,
      }
    } catch (error) {
      // The hint is optional. A failed cross-check must not replace the real
      // answer with an outage message.
      logger.warn(`[lexical-cross-references] sibling-language hint failed: ${errorMessage(error)}`)
      return null
    }
  }

  /* ------------------------------ assembly ------------------------------- */

  private groupCandidates(
    rows: readonly OccurrenceRow[],
    language: LexicalLanguage,
    entries: readonly LexiconRow[],
    config: LanguageConfig,
  ): VerseCandidate[] {
    void language
    const strongsById = new Map(entries.map((entry) => [entry.id, entry.strongs_number]))
    const byVerse = new Map<string, VerseCandidate>()

    for (const row of rows) {
      const foreignKey = row[config.wordForeignKey]
      const strongs = config.strongsOnOccurrence
        ? row.strongs_number
          ? normalizeStrongsId(row.strongs_number)
          : null
        : foreignKey
          ? (strongsById.get(foreignKey) ?? null)
          : null

      if (!strongs) {
        // The query filtered on a linked id/Strong's, so this means the corpus
        // and the lexicon disagreed. Dropping the row is correct: there is no
        // Strong's number to rank it under. It is also why the token count and
        // the candidate count can differ, which the cap reports.
        continue
      }

      const key = `${row.book}|${row.chapter}|${row.verse}`
      const existing = byVerse.get(key)
      if (existing) {
        existing.occurrences += 1
        if (!existing.sharedWords.includes(strongs)) existing.sharedWords.push(strongs)
      } else {
        byVerse.set(key, {
          book: row.book,
          chapter: row.chapter,
          verse: row.verse,
          occurrences: 1,
          sharedWords: [strongs],
        })
      }
    }

    return [...byVerse.values()]
  }

  private buildCap(input: {
    limit: number
    candidateWindow: number
    candidateVerses: number
    candidateOccurrences: number
    totalOccurrences: number | null
    returnedVerses: number
    words: readonly string[]
    book: string | null
  }): LexicalCrossReferenceCap {
    const completeCandidateSet =
      input.totalOccurrences !== null && input.totalOccurrences <= input.candidateOccurrences
    const truncated = input.returnedVerses < input.candidateVerses || !completeCandidateSet
    const wordLabel = input.words.join(' + ')
    const scope = input.book ? ` in ${input.book}` : ''

    let message: string | null = null
    if (truncated) {
      const examined = `Showing ${formatCount(input.returnedVerses)} of ${formatCount(input.candidateVerses)} verses found among ${formatCount(input.candidateOccurrences)} examined tokens`
      if (completeCandidateSet) {
        message = `${examined}; the whole ${formatCount(input.totalOccurrences ?? input.candidateOccurrences)}-token corpus for ${wordLabel}${scope} was ranked. The remaining verses are omitted by the ${formatCount(input.limit)}-verse limit.`
      } else {
        const totalLabel =
          input.totalOccurrences === null
            ? 'an unknown number of'
            : formatCount(input.totalOccurrences)
        message = `${examined}. ${wordLabel} has ${totalLabel} tokens${scope}, so this is a ranked window, not a corpus-wide top ${formatCount(input.limit)}: the window is the first ${formatCount(input.candidateWindow)} tokens in database order (book, chapter, verse, position), which is not canonical order. Pass \`book\` to rank a complete set within one book.`
      }
    }

    return {
      requestedLimit: input.limit,
      effectiveLimit: input.limit,
      returnedVerses: input.returnedVerses,
      candidateVerses: input.candidateVerses,
      candidateOccurrences: input.candidateOccurrences,
      candidateWindow: input.candidateWindow,
      totalOccurrences: input.totalOccurrences,
      completeCandidateSet,
      truncated,
      message,
    }
  }

  private coverageWarning(
    language: LexicalLanguage,
    anchor: LexicalAnchorCoverage | null,
  ): string | null {
    if (language === 'aramaic') {
      return `Aramaic is a thin corpus (Daniel and Ezra; ${ARAMAIC_CORPUS_NOTE}). A short or empty list is weak evidence, not proof that the word is unused.`
    }
    if (language === 'hebrew') {
      const base =
        "Hebrew occurrence rows without a hebrew_word_id (fused preposition and pronominal forms) carry no Strong's number and cannot be found by a word search. That is a linkage gap, not evidence of absence."
      if (anchor && anchor.unlinked > 0) {
        return `${base} At ${anchor.reference}, ${anchor.unlinked} of ${anchor.occurrences} words are unlinked.`
      }
      return base
    }
    return null
  }

  private meta(
    normalized: NormalizedRequest,
    candidateWindow: number,
  ): LexicalCrossReferenceResult['meta'] {
    return {
      cached: false,
      ranking: RANKING_DESCRIPTION,
      candidateWindow,
      query: {
        strongsNumbers: [...normalized.strongsNumbers],
        lemma: normalized.lemma,
        book: normalized.book,
        reference: normalized.anchor?.reference ?? null,
        position: normalized.position,
      },
    }
  }

  private emptyResult(
    normalized: NormalizedRequest,
    input: {
      status: LexicalLookupStatus
      reason: LexicalLookupReason
      message: string
      anchorCoverage?: LexicalAnchorCoverage | null
      hint?: { detectedIn: LexicalLanguage; message: string } | null
    },
  ): LexicalCrossReferenceResult {
    const config = LANGUAGE_CONFIG[normalized.language]
    return {
      status: input.status,
      reason: input.reason,
      message: input.message,
      language: normalized.language,
      word: null,
      words: [],
      verses: [],
      cap: {
        requestedLimit: normalized.limit,
        effectiveLimit: normalized.limit,
        returnedVerses: 0,
        candidateVerses: 0,
        candidateOccurrences: 0,
        candidateWindow: 0,
        totalOccurrences: null,
        completeCandidateSet: true,
        truncated: false,
        message: null,
      },
      coverage: {
        language: normalized.language,
        lexiconTable: config.lexiconTable,
        occurrenceTable: config.occurrenceTable,
        confidence: LANGUAGE_LEVEL_CONFIDENCE[normalized.language],
        warning: this.coverageWarning(normalized.language, input.anchorCoverage ?? null),
        anchor: input.anchorCoverage ?? null,
      },
      hint: input.hint ?? null,
      meta: this.meta(normalized, 0),
    }
  }

  /* ------------------------------ cache ---------------------------------- */

  private getCached(key: string): LexicalCrossReferenceResult | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    if (this.now() - entry.timestamp > CACHE_TTL_MS) {
      this.cache.delete(key)
      return null
    }
    // The cached payload is corpus-only by construction (no user input is part
    // of the key and the service accepts no identity), so returning a copy is
    // enough to keep one caller from mutating another's result.
    return structuredClone(entry.result)
  }

  private setCache(key: string, result: LexicalCrossReferenceResult): void {
    if (this.cache.size >= CACHE_MAX_ENTRIES) {
      const entries = [...this.cache.entries()].sort((a, b) => a[1].timestamp - b[1].timestamp)
      const remove = Math.max(1, Math.floor(CACHE_MAX_ENTRIES * CACHE_EVICTION_FRACTION))
      for (let index = 0; index < remove; index += 1) {
        const oldest = entries[index]
        if (oldest) this.cache.delete(oldest[0])
      }
    }
    this.cache.set(key, { result, timestamp: this.now() })
  }
}

function toAlternative(entry: LexiconRow): LexicalWordAlternative {
  return {
    strongsNumber: entry.strongs_number,
    lemma: entry.lemma,
    frequency: entry.frequency,
  }
}

/**
 * Process-wide instance. The route imports this, so the TTL cache survives
 * between requests on a warm serverless instance (constructing a service per
 * request, as some older routes do, would make the cache useless).
 */
export const lexicalCrossReferenceService = new LexicalCrossReferenceService()
