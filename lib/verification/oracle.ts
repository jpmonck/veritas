/**
 * Runtime oracle: read-only occurrence rows for cited verses.
 *
 * The verse under study is already in memory in the AIV route (the prompt
 * builder fetched it), so a fresh generation pays no query for its own tokens.
 * Only a citation to another verse costs I/O, and the route caps how many are
 * resolved. The database password is rejected (`28P01`), so this uses the
 * Supabase REST client with the service key, the same client the route already
 * constructs (`app/api/translation/ai/route.ts:49-56`).
 *
 * What this is NOT: an independent textual authority. It is the derived
 * `greek_occurrences`/`hebrew_occurrences` index, the same data the generation
 * prompt was built from. Aramaic is read as the union of `aramaic_occurrences`
 * and the Hebrew table, because the Aramaic table is a partial derivative and
 * a verse can switch language mid-verse. A wrong row that the model repeats
 * will pass (design §7, "echo blind spot"). The corpora remain the offline
 * authority.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { mergeOccurrenceRows } from '@/lib/bible/occurrence-coverage'
import { isMissingTextBaseColumn } from '@/lib/bible/text-base'
import {
  englishChapterSources,
  englishToHebrewVerse,
} from '@/lib/bible/hebrew-versification'
import {
  englishToGreekVerse,
  greekChapterSources,
} from '@/lib/bible/greek-versification'
import * as bookHelpers from '@/utils/book-helpers'

import type { Language, LemmaLookup, Oracle, VerseEvidence, VerseToken } from './types'

type Row = Record<string, unknown>

/** A stored row plus the lexicon table its columns belong to. */
export type LexiconTable = 'greek_words' | 'hebrew_words' | 'aramaic_words'

interface FetchedRows {
  rows: Row[]
  /**
   * One lexicon table per row. This is not `LEXICON_KEY[language]`: an Aramaic
   * verse is the union of `aramaic_occurrences` and `hebrew_occurrences`, and a
   * word restored from the Hebrew index must be looked up in `hebrew_words`,
   * the table its H-numbered lexicon link actually points at.
   */
  lexicons: LexiconTable[]
}

interface OccurrenceRow extends Row {
  word_index?: number | null
}

const SELECTS: Record<Language, string> = {
  greek:
    'form, position, strongs_number, morphological_code, text_base, greek_words(lemma, transliteration, definition, part_of_speech, semantic_domain)',
  hebrew:
    'form, word_index, morphological_code, hebrew_words(lemma, transliteration, strongs_number, definition, semantic_domain)',
  aramaic:
    'form, word_index, morphological_code, aramaic_words(lemma, transliteration, strongs_number, definition, semantic_domain)',
}

/**
 * The Greek select for a database where the TR migration has not been applied.
 * Rows there are pre-migration `na`, so omitting the column is not a different
 * reading — it is exactly the reading the oracle served before the column
 * existed.
 */
const GREEK_SELECT_WITHOUT_TEXT_BASE =
  'form, position, strongs_number, morphological_code, greek_words(lemma, transliteration, definition, part_of_speech, semantic_domain)'

const TABLES: Record<Language, string> = {
  greek: 'greek_occurrences',
  hebrew: 'hebrew_occurrences',
  aramaic: 'aramaic_occurrences',
}

const LEXICON_KEY: Record<Language, LexiconTable> = {
  greek: 'greek_words',
  hebrew: 'hebrew_words',
  aramaic: 'aramaic_words',
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function lexiconOf(row: Row, table: LexiconTable): Row {
  const value = row[table]
  if (Array.isArray(value)) return (value[0] as Row) ?? {}
  return (value as Row) ?? {}
}

/**
 * Every occurrence table is keyed by its corpus' numbering: the Hebrew and
 * Aramaic tables keep Leningrad/MT numbering, and the Greek table keeps
 * TAGNT's primary NRSV numbering. Every caller here speaks English/WEB
 * numbering: the reader builds the passage from English chapter/verse, the
 * prompt prints it, and the citation extractor reads the model's English
 * references. So all three languages need a coordinate translation.
 */
function mappedVerse(language: Language, book: string, chapter: number, verse: number) {
  return language === 'greek'
    ? englishToGreekVerse(book, chapter, verse)
    : englishToHebrewVerse(book, chapter, verse)
}

function chapterSources(language: Language, book: string, chapter: number) {
  return language === 'greek' ? greekChapterSources(book, chapter) : englishChapterSources(book, chapter)
}

export function tokensFromRows(
  rows: Row[],
  language: Language,
  lexicons?: ReadonlyArray<LexiconTable>,
): VerseToken[] {
  return rows.map((row, index) => {
    const lexicon = lexiconOf(row, lexicons?.[index] ?? LEXICON_KEY[language])
    const strongs = asString(row.strongs_number) ?? asString(lexicon.strongs_number)
    const domains = Array.isArray(lexicon.semantic_domain)
      ? lexicon.semantic_domain.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : []
    return {
      position:
        typeof row.position === 'number'
          ? row.position
          : typeof row.word_index === 'number'
            ? row.word_index
            : index,
      form: asString(row.form) ?? '',
      lemma: asString(lexicon.lemma),
      strongs,
      transliteration: asString(lexicon.transliteration),
      morph: asString(row.morphological_code),
      definition: asString(lexicon.definition),
      domains,
    }
  })
}

/** Map the route's rich word objects into the verifier's narrow token shape. */
export function tokensFromRouteWords(words: unknown[]): VerseToken[] {
  if (!Array.isArray(words)) return []
  return words
    .filter((word): word is Record<string, unknown> => !!word && typeof word === 'object')
    .map((word, index) => {
      const parsing = (word.parsing as Record<string, unknown> | undefined) ?? {}
      const domains = Array.isArray(word.semanticDomains)
        ? word.semanticDomains.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        : Array.isArray(word.semanticDomain)
          ? word.semanticDomain.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : []
      return {
        position:
          typeof word.position === 'number'
            ? word.position
            : typeof word.word_index === 'number'
              ? word.word_index
              : index,
        form: asString(word.form) ?? asString(word.word) ?? '',
        lemma: asString(word.lemma),
        strongs: asString(word.strongsNumber) ?? asString(word.strongs_number),
        transliteration: asString(word.transliteration),
        // The route carries Hebrew parsing in `parsing` and the raw morphhb code
        // in `morphologicalCode`; Greek only has the TAGNT code in
        // `morphologicalCode` (the route does not select it for Greek).
        morph: asString(word.morphologicalCode) ?? asString(word.morphological_code) ?? asString(parsing.mood),
        definition: asString(word.definition),
        domains,
      }
    })
    .filter((token) => token.form.length > 0)
}

export type EvidenceTokenSource = 'oracle' | 'route'

/**
 * Decide which token list verifies the verse under study.
 *
 * Both lists describe the same verse, so a disagreement means one path lost
 * rows. The longer list wins: a word that only one path saw must not be
 * reported absent, which is exactly what a short Aramaic oracle result did to
 * words backfilled from `hebrew_occurrences`. Ties go to the oracle because it
 * carries the stored morphology the route does not select (Greek especially).
 *
 * This is deliberately a named function rather than a branch at the call site:
 * the precedence is a contract, not an accident of control flow.
 */
export function selectEvidenceTokens(
  oracleTokens: VerseToken[] | null,
  routeTokens: VerseToken[],
): { tokens: VerseToken[]; source: EvidenceTokenSource } {
  if (!oracleTokens || routeTokens.length > oracleTokens.length) {
    return { tokens: routeTokens, source: 'route' }
  }
  return { tokens: oracleTokens, source: 'oracle' }
}

/**
 * Bounds for the oracle's per-process read-through caches.
 *
 * Sizing (`docs/runtime-ai-verification.md` §6): a Greek verse averages 17.9
 * tokens, p95 30, max 60. A token's strings (form, lemma in Greek at two bytes
 * per character, transliteration, morph, definition, Strong's, and the domains
 * array) measure roughly 250 B, and the token object itself roughly 100 B, so
 * an entry costs ~400 B per token: ~7 KB for the average verse and ~24 KB for
 * the longest. 1,024 settled verses therefore bound token memory at about 7 MB
 * typical and 25 MB worst case, instead of the ~220 MB a long-lived process
 * could accumulate across all 30,808 distinct verses. A chapter entry is one
 * number plus a short key (~200 B), so 512 of them are ~0.1 MB.
 */
export const VERSE_CACHE_LIMIT = 1_024
export const CHAPTER_CACHE_LIMIT = 512
export const LEMMA_CACHE_LIMIT = 512

/** Optional overrides for the oracle's cache bounds (all default above). */
export interface OracleCacheLimits {
  verse?: number
  chapter?: number
  /** `aiv-12` form→entry lookups. */
  lemma?: number
}

interface CacheEntry<V> {
  promise: Promise<V>
  /** Resolved or rejected. Only settled entries are evictable. */
  isSettled: () => boolean
}

/**
 * A bounded, least-recently-used cache of coalesced promise loads.
 *
 * The cached value is the *promise*, not the settled result, so two concurrent
 * callers for the same key share one query. Eviction follows from that: an
 * in-flight promise is never evicted, because a caller already waiting on it
 * would otherwise be joined by a second query from the next caller. If every
 * entry is in flight the map may briefly exceed `limit`; `trim` runs again as
 * each load settles, so the bound is restored as soon as it can be.
 *
 * A rejected load removes its own entry before rethrowing, so a transient
 * database error cannot poison the key for the process lifetime: the next call
 * retries instead of replaying the failure. Successful results stay cached.
 */
class PromiseLruCache<K, V> {
  /** Insertion order is recency order: first key is the eviction victim. */
  private readonly entries = new Map<K, CacheEntry<V>>()

  constructor(private readonly limit: number) {}

  get(key: K): Promise<V> | undefined {
    const entry = this.entries.get(key)
    if (!entry) return undefined
    // A hit is a use: re-insert so this entry becomes the most recent one.
    this.entries.delete(key)
    this.entries.set(key, entry)
    return entry.promise
  }

  load(key: K, loader: () => Promise<V>): Promise<V> {
    const cached = this.get(key)
    if (cached) return cached

    let settled = false
    const promise = loader().then(
      (value) => {
        settled = true
        // A batch of in-flight loads can overshoot the limit; settle-time
        // trimming restores it without discarding the value we just produced.
        this.trim(key)
        return value
      },
      (error: unknown) => {
        settled = true
        // Only drop the entry this load installed. If a retry already replaced
        // it, the replacement must keep its own chance to succeed.
        if (this.entries.get(key)?.promise === promise) this.entries.delete(key)
        throw error
      },
    )
    this.entries.set(key, { promise, isSettled: () => settled })
    this.trim()
    return promise
  }

  private trim(protectedKey?: K): void {
    if (this.entries.size <= this.limit) return
    for (const [key, entry] of this.entries) {
      if (this.entries.size <= this.limit) return
      // Never evict an in-flight promise: concurrent callers would each issue
      // their own query, which is the coalescing this cache exists to provide.
      if (!entry.isSettled()) continue
      // The value that just settled is the freshest; evict an older settled
      // entry first.
      if (key === protectedKey) continue
      this.entries.delete(key)
    }
  }
}

export class SupabaseClaimOracle implements Oracle {
  private readonly verseCache: PromiseLruCache<string, VerseEvidence | null>
  private readonly chapterCache: PromiseLruCache<string, number | null>
  /** `aiv-12`: form→entry lookups. A payload asks about the same few words. */
  private readonly lemmaCache: PromiseLruCache<string, LemmaLookup[]>
  /**
   * Set when a Greek query failed because `greek_occurrences.text_base` does
   * not exist yet. The client then reads the pre-migration corpus (every row
   * `na`) instead of throwing, so an un-migrated database is not mistaken for
   * an empty one.
   */
  private textBaseColumnMissing = false

  constructor(
    private readonly client: SupabaseClient,
    limits: OracleCacheLimits = {},
  ) {
    this.verseCache = new PromiseLruCache(limits.verse ?? VERSE_CACHE_LIMIT)
    this.chapterCache = new PromiseLruCache(limits.chapter ?? CHAPTER_CACHE_LIMIT)
    this.lemmaCache = new PromiseLruCache(limits.lemma ?? LEMMA_CACHE_LIMIT)
  }

  async verse(book: string, chapter: number, verse: number, language: Language): Promise<VerseEvidence | null> {
    // Key on the caller's coordinates, never on the mapped storage
    // coordinates: English Joel 2:28 and Hebrew Joel 3:1 resolve to the same
    // rows but must keep their own `reference` strings, and English 2
    // Corinthians 13:13 and 13:14 both resolve from stored 13:12/13:13 but are
    // different citations. Caller coordinates therefore cannot collide across
    // the two numberings; the only irreducible case is a coordinate that is
    // valid in both (English Joel 3:1 vs Hebrew Joel 3:1), where the mapped
    // reading wins for both and cannot be told apart.
    const key = `${book}|${chapter}|${verse}|${language}`
    return this.verseCache.load(key, () => this.loadVerse(book, chapter, verse, language))
  }

  private async loadVerse(
    book: string,
    chapter: number,
    verse: number,
    language: Language,
  ): Promise<VerseEvidence | null> {
    const variants = bookHelpers.getAllPossibleBookNames(book)
    const canonicalBook = bookHelpers.normalizeBookName(book)
    // The mapped coordinates are the primary lookup because the tables are
    // numbered in Hebrew style. For Hebrew and Aramaic the unmapped
    // coordinates are tried only when the mapping actually moved the verse and
    // the mapped lookup returned nothing: the app has no single authoritative
    // caller, so a caller that already passed Leningrad numbering must still
    // resolve. Keeping the fallback behind the "mapping changed" check means
    // the common case stays at one query. This is deliberately permissive for
    // Hebrew: where the two numberings overlap (English Joel 3:1 and Hebrew
    // Joel 3:1 are different verses) no oracle can tell them apart, so the
    // mapped reading wins. Greek has no such caller and never falls back.
    const mapped = mappedVerse(language, canonicalBook, chapter, verse)
    if ('unresolved' in mapped && mapped.unresolved) {
      // The English verse has no verse in the stored text. Its coordinate is
      // the caller's, not a storage key, so querying it would return the
      // following verse and verify the claim against the wrong text. Returning
      // no evidence leaves the claim unverified.
      return null
    }
    const remapped = mapped.chapter !== chapter || mapped.verse !== verse
    const candidates: Array<{ chapter: number; verse: number; mapped: boolean }> = [
      { chapter: mapped.chapter, verse: mapped.verse, mapped: true },
    ]
    // The unmapped fallback exists for a caller that already passed storage
    // numbering, which is a real possibility for Hebrew (some callers speak
    // Leningrad numbering). Greek callers always speak English numbering, and
    // the unmapped Greek coordinate is TAGNT's primary coordinate: for a moved
    // verse that is a different verse (2 Corinthians 13:13 unmapped is the
    // benediction English prints as 13:14). Falling back there would serve the
    // exact wrong verse this map exists to prevent, so Greek never falls back.
    if (remapped && language !== 'greek') candidates.push({ chapter, verse, mapped: false })

    for (const candidate of candidates) {
      for (const variant of variants) {
        const fetched = await this.queryVerseRows(variant, candidate.chapter, candidate.verse, language)
        if (!fetched.rows.length) continue
        // Keep the reference and the coordinate fields in the caller's
        // numbering so logs and evidence read like the citation the reader
        // saw, not like the stored corpus coordinate. The stored chapter and
        // verse are deliberately not exposed, and a combined display resolves
        // to the caller's verse even though the first row is the previous one
        // (2 Corinthians 13:13 is stored 13:12's tail).
        return {
          reference: `${book} ${chapter}:${verse}`,
          book,
          chapter,
          verse,
          language,
          ...(candidate.mapped && mapped.combined ? { combined: true as const } : {}),
          ...(candidate.mapped && mapped.partial ? { partial: true as const } : {}),
          tokens: tokensFromRows(fetched.rows, language, fetched.lexicons),
        }
      }
    }
    return null
  }

  private async queryVerseRows(
    variant: string,
    chapter: number,
    verse: number,
    language: Language,
  ): Promise<FetchedRows> {
    // Aramaic is the one language where one table is not the verse: the
    // Aramaic table is a partial derivative of the Hebrew one (525 of 4,830
    // words are missing, including the opening words of verses that switch
    // language mid-verse). Reading both and merging by `word_index` is the same
    // contract the route uses (`mergeOccurrenceRows`), and each row keeps the
    // lexicon table it actually points at.
    if (language === 'aramaic') return this.queryAramaicVerseRows(variant, chapter, verse)
    const run = (select: string) => {
      let query = this.client
        .from(TABLES[language])
        .select(select)
        .eq('book', variant)
        .eq('chapter', chapter)
        .eq('verse', verse)
      if (language !== 'greek') query = query.not('word_index', 'is', null)
      return language === 'greek'
        ? query.order('position', { ascending: true })
        : query.order('word_index', { ascending: true })
    }
    let { data, error } = await run(
      language === 'greek' && this.textBaseColumnMissing
        ? GREEK_SELECT_WITHOUT_TEXT_BASE
        : SELECTS[language],
    )
    if (error && language === 'greek' && !this.textBaseColumnMissing && isMissingTextBaseColumn(error)) {
      // The TR migration has not been applied. Every row is the pre-migration
      // default `na`; dropping `text_base` from the select keeps the oracle
      // reading those rows instead of failing the verification.
      this.textBaseColumnMissing = true
      ;({ data, error } = await run(GREEK_SELECT_WITHOUT_TEXT_BASE))
    }
    if (error) throw new Error(`${TABLES[language]}: ${error.message}`)
    const rows = (data ?? []) as unknown as Row[]
    // A verifier answers one question: does the cited text match the critical
    // text? `greek_occurrences` now also carries Textus Receptus rows for the
    // sixteen verses the critical text omits, with `text_base = 'tr'`. Reading
    // those here would confirm an NA claim against TR text, so they are
    // dropped and the claim stays unverified (the oracle returns no evidence,
    // it does not call the claim false).
    const served =
      language === 'greek'
        ? rows.filter((row) => (row.text_base ?? 'na') === 'na')
        : rows
    return { rows: served, lexicons: served.map(() => LEXICON_KEY[language]) }
  }

  private async queryAramaicVerseRows(
    variant: string,
    chapter: number,
    verse: number,
  ): Promise<FetchedRows> {
    const [aramaic, hebrew] = await Promise.all([
      this.queryPositionedRows(TABLES.aramaic, SELECTS.aramaic, variant, chapter, verse),
      this.queryPositionedRows(TABLES.hebrew, SELECTS.hebrew, variant, chapter, verse),
    ])
    // A failing companion must not erase the table we do have. Only a verse
    // that both tables failed to read is an infrastructure error; the caller
    // then falls back to the route's words rather than verifies against none.
    if (aramaic.error && hebrew.error) {
      throw new Error(`${TABLES.aramaic}: ${aramaic.error.message}; ${TABLES.hebrew}: ${hebrew.error.message}`)
    }
    const merged = mergeOccurrenceRows<OccurrenceRow>(
      aramaic.error ? [] : aramaic.rows,
      hebrew.error ? [] : hebrew.rows,
    )
    return {
      rows: merged.map((entry) => entry.row),
      // The Aramaic row's lexicon is `aramaic_words`; a word restored from the
      // Hebrew index is H-numbered and must be looked up in `hebrew_words`.
      lexicons: merged.map((entry) => (entry.origin === 'primary' ? 'aramaic_words' : 'hebrew_words')),
    }
  }

  private async queryPositionedRows(
    table: string,
    select: string,
    variant: string,
    chapter: number,
    verse: number,
  ): Promise<{ rows: OccurrenceRow[]; error: Error | null }> {
    const { data, error } = await this.client
      .from(table)
      .select(select)
      .eq('book', variant)
      .eq('chapter', chapter)
      .eq('verse', verse)
      .not('word_index', 'is', null)
      .order('word_index', { ascending: true })
    if (error) return { rows: [], error: new Error(error.message) }
    return { rows: (data ?? []) as unknown as OccurrenceRow[], error: null }
  }

  async chapterLastVerse(book: string, chapter: number, language: Language): Promise<number | null> {
    const key = `${book}|${chapter}|${language}`
    return this.chapterCache.load(key, () => this.loadChapterLast(book, chapter, language))
  }

  /**
   * `aiv-12`. Which entry the corpus files a written form under.
   *
   * The answer comes from `lexicon_forms_for`, a read-only function over the
   * occurrence tables. It normalises both sides itself (NFD, marks dropped,
   * final sigma folded), so a model's spelling and the corpus's — which stores
   * `ἁγίου` decomposed and `μαμωνᾷ.¶` with a paragraph mark — compare on the
   * same key.
   *
   * A database that has not had the migration returns nothing here rather than
   * failing the verification: the lexeme check then falls back to the tokens in
   * hand, which is the `aiv-11` reading of the same claim.
   */
  async lemmatise(forms: string[], language: Language): Promise<LemmaLookup[]> {
    const asked = [...new Set(forms.map((form) => form?.trim()).filter((form): form is string => !!form))]
    if (!asked.length) return []
    const key = `${language}|${asked.slice().sort().join('|')}`
    return this.lemmaCache.load(key, async () => {
      const { data, error } = await this.client.rpc('lexicon_forms_for', {
        p_language: language,
        p_forms: asked,
      })
      if (error) {
        // PGRST202 / 42883: the function is not in this database yet.
        if (/does not exist|not find the function|schema cache/i.test(error.message)) return []
        throw new Error(error.message)
      }
      return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
        form: String(row.asserted ?? ''),
        strongs: (row.strongs_number as string | null) ?? null,
        lemma: (row.lemma as string | null) ?? null,
        occurrences: typeof row.occurrences === 'number' ? row.occurrences : Number(row.occurrences ?? 0),
      }))
    })
  }

  private async loadChapterLast(book: string, chapter: number, language: Language): Promise<number | null> {
    // An English chapter is not always one stored chapter: English Joel 2 is
    // Hebrew Joel 2:1-27 followed by Joel 3:1-5, English Malachi 4 is Hebrew
    // Malachi 3:19-24, and English Revelation 13:1 begins at stored 12:18. A
    // plain chapter query would report Joel 2 as ending at verse 27 and make
    // the verifier strip `Joel 2:28` as out of range, and would report
    // Revelation 12 as ending at 18 when English prints 17. The chapter-sources
    // functions are the repo's established split; they also give the display
    // offset back to English numbering.
    //
    // Why the oracle never needs a whole-chapter *lookup*: citation
    // extraction requires `chapter:verse` (`lib/verification/references.ts:36`)
    // and `parseReferenceParts` rejects a chapter-only reference
    // (`lib/verification/verify.ts:73-80`), so this method is only asked for a
    // chapter's last verse, to range-check single verses and same-chapter
    // ranges.
    const canonicalBook = bookHelpers.normalizeBookName(book)
    let last: number | null = null
    for (const source of chapterSources(language, canonicalBook, chapter)) {
      const stored = await this.queryChapterLast(book, source.chapter, language)
      if (stored === null) continue
      // Clamp to the slice this English chapter owns, then move the stored
      // verse into English numbering.
      const shown = Math.min(stored, source.verseTo) + source.displayOffset
      if (last === null || shown > last) last = shown
    }
    return last
  }

  private async queryChapterLast(book: string, chapter: number, language: Language): Promise<number | null> {
    const variants = bookHelpers.getAllPossibleBookNames(book)
    for (const variant of variants) {
      if (language === 'aramaic') {
        // The Aramaic table is verse-granular, but not chapter-granular: a
        // chapter can end in Hebrew (Ezra 6 is Aramaic through v18 and Hebrew
        // from v19; Jeremiah 10 is Hebrew except v11; Ezra 7 ends in Hebrew).
        // Reading only `aramaic_occurrences` reported Ezra 6 as ending at 18
        // and made the verifier strip a real Ezra 6:22. The chapter's last
        // verse is the later of the two tables, exactly as the verse lookup is
        // their union.
        const [aramaic, hebrew] = await Promise.all([
          this.queryLastVerseInTable(TABLES.aramaic, variant, chapter),
          this.queryLastVerseInTable(TABLES.hebrew, variant, chapter),
        ])
        const latest = Math.max(aramaic ?? 0, hebrew ?? 0)
        if (latest > 0) return latest
        continue
      }
      const parsed = await this.queryLastVerseInTable(
        TABLES[language],
        variant,
        chapter,
        // An NA verifier must not let a TR-only verse inflate the chapter's
        // last verse. None of the sixteen is currently last in its chapter,
        // but the bound must follow the base, not today's data.
        language === 'greek' ? 'na' : undefined,
      )
      if (parsed !== null) return parsed
    }
    return null
  }

  private async queryLastVerseInTable(
    table: string,
    variant: string,
    chapter: number,
    textBase?: string,
  ): Promise<number | null> {
    const run = (filterByBase: boolean) => {
      let query = this.client
        .from(table)
        .select('verse')
        .eq('book', variant)
        .eq('chapter', chapter)
      if (textBase && filterByBase) query = query.eq('text_base', textBase)
      return query.order('verse', { ascending: false }).limit(1)
    }
    let { data, error } = await run(Boolean(textBase) && !this.textBaseColumnMissing)
    if (error && textBase && !this.textBaseColumnMissing && isMissingTextBaseColumn(error)) {
      // Un-migrated database: every verse is `na`, so the unfiltered maximum is
      // the critical-text maximum. The bound must not fail just because the
      // provenance column has not been added yet.
      this.textBaseColumnMissing = true
      ;({ data, error } = await run(false))
    }
    if (error) throw new Error(`${table}: ${error.message}`)
    const row = ((data ?? []) as Row[])[0]
    const value = row?.verse
    const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }
}

/**
 * A client for the read-only oracle, or null when credentials are absent (the
 * build imports route modules with placeholder values, so this must never
 * throw). The route substitutes its own client when it has one.
 */
export function defaultSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  try {
    return createClient(url, key)
  } catch {
    return null
  }
}

export function createSupabaseOracle(client?: SupabaseClient | null): Oracle | null {
  const resolved = client ?? defaultSupabaseClient()
  return resolved ? new SupabaseClaimOracle(resolved) : null
}
