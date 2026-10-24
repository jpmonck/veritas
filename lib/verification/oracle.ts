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
 * prompt was built from. A wrong row that the model repeats will pass (design
 * §7, "echo blind spot"). The corpora remain the offline authority.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import {
  englishChapterSources,
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '@/lib/bible/hebrew-versification'
import * as bookHelpers from '@/utils/book-helpers'

import type { Language, Oracle, VerseEvidence, VerseToken } from './types'

type Row = Record<string, unknown>

const SELECTS: Record<Language, string> = {
  greek:
    'form, position, strongs_number, morphological_code, greek_words(lemma, transliteration, definition, part_of_speech, semantic_domain)',
  hebrew:
    'form, word_index, morphological_code, hebrew_words(lemma, transliteration, strongs_number, definition, semantic_domain)',
  aramaic:
    'form, word_index, morphological_code, aramaic_words(lemma, transliteration, strongs_number, definition, semantic_domain)',
}

const TABLES: Record<Language, string> = {
  greek: 'greek_occurrences',
  hebrew: 'hebrew_occurrences',
  aramaic: 'aramaic_occurrences',
}

const LEXICON_KEY: Record<Language, string> = {
  greek: 'greek_words',
  hebrew: 'hebrew_words',
  aramaic: 'aramaic_words',
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function lexiconOf(row: Row, language: Language): Row {
  const value = row[LEXICON_KEY[language]]
  if (Array.isArray(value)) return (value[0] as Row) ?? {}
  return (value as Row) ?? {}
}

/**
 * `hebrew_occurrences` and `aramaic_occurrences` keep the Leningrad/MT chapter
 * and verse numbers; `greek_occurrences` follows English/NT numbering (the two
 * agree for 255/260 New Testament chapters, `lib/bible/chapter-verse-counts.ts:8-14`).
 * Every caller here speaks English numbering: the reader builds the passage
 * from English chapter/verse, the prompt prints it, and the citation extractor
 * reads the model's English references. So only the Hebrew and Aramaic tables
 * need a coordinate translation.
 */
function usesHebrewNumbering(language: Language): boolean {
  return language === 'hebrew' || language === 'aramaic'
}

export function tokensFromRows(rows: Row[], language: Language): VerseToken[] {
  return rows.map((row, index) => {
    const lexicon = lexiconOf(row, language)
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

export class SupabaseClaimOracle implements Oracle {
  private readonly verseCache = new Map<string, Promise<VerseEvidence | null>>()
  private readonly chapterCache = new Map<string, Promise<number | null>>()

  constructor(private readonly client: SupabaseClient) {}

  async verse(book: string, chapter: number, verse: number, language: Language): Promise<VerseEvidence | null> {
    // Key on the caller's coordinates, never on the mapped storage
    // coordinates: English Joel 2:28 and Hebrew Joel 3:1 resolve to the same
    // rows but must keep their own `reference` strings, and the mapped lookup
    // is skipped for Greek anyway. Caller coordinates therefore cannot collide
    // across the two numberings; the only irreducible case is a coordinate
    // that is valid in both (English Joel 3:1 vs Hebrew Joel 3:1), where the
    // mapped reading wins for both and cannot be told apart.
    const key = `${book}|${chapter}|${verse}|${language}`
    const cached = this.verseCache.get(key)
    if (cached) return cached
    const pending = this.loadVerse(book, chapter, verse, language)
    this.verseCache.set(key, pending)
    return pending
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
    // numbered in Hebrew style. The unmapped coordinates are tried only when
    // the mapping actually moved the verse and the mapped lookup returned
    // nothing: the app has no single authoritative caller, so a caller that
    // already passed Hebrew numbering must still resolve. Keeping the fallback
    // behind the "mapping changed" check means the common case stays at one
    // query. This is deliberately permissive: where the two numberings
    // overlap (English Joel 3:1 and Hebrew Joel 3:1 are different verses) no
    // oracle can tell them apart, so the mapped reading wins.
    const mapped = usesHebrewNumbering(language)
      ? englishToHebrewVerse(canonicalBook, chapter, verse)
      : { chapter, verse }
    if ('unresolved' in mapped && mapped.unresolved) {
      // The English verse has no verse in the Hebrew text. Its coordinate is
      // the caller's, not a storage key, so querying it would return the
      // following verse and verify the claim against the wrong text. Returning
      // no evidence leaves the claim unverified.
      return null
    }
    const remapped = mapped.chapter !== chapter || mapped.verse !== verse
    const candidates: Array<{ chapter: number; verse: number; mapped: boolean }> = [
      { chapter: mapped.chapter, verse: mapped.verse, mapped: true },
    ]
    if (remapped) candidates.push({ chapter, verse, mapped: false })

    for (const candidate of candidates) {
      for (const variant of variants) {
        const rows = await this.queryVerseRows(variant, candidate.chapter, candidate.verse, language)
        if (!rows.length) continue
        // Keep the reference and the coordinate fields in the caller's
        // numbering so logs and evidence read like the citation the reader
        // saw, not like the stored Leningrad coordinate. The stored chapter
        // and verse are deliberately not exposed.
        const shown =
          candidate.mapped && remapped
            ? hebrewToEnglishVerse(canonicalBook, candidate.chapter, candidate.verse)
            : { chapter, verse }
        return {
          reference: `${book} ${shown.chapter}:${shown.verse}`,
          book,
          chapter: shown.chapter,
          verse: shown.verse,
          language,
          tokens: tokensFromRows(rows, language),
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
  ): Promise<Row[]> {
    let query = this.client
      .from(TABLES[language])
      .select(SELECTS[language])
      .eq('book', variant)
      .eq('chapter', chapter)
      .eq('verse', verse)
    if (language !== 'greek') query = query.not('word_index', 'is', null)
    const ordered = language === 'greek' ? query.order('position', { ascending: true }) : query.order('word_index', { ascending: true })
    const { data, error } = await ordered
    if (error) throw new Error(`${TABLES[language]}: ${error.message}`)
    return (data ?? []) as unknown as Row[]
  }

  async chapterLastVerse(book: string, chapter: number, language: Language): Promise<number | null> {
    const key = `${book}|${chapter}|${language}`
    const cached = this.chapterCache.get(key)
    if (cached) return cached
    const pending = this.loadChapterLast(book, chapter, language)
    this.chapterCache.set(key, pending)
    return pending
  }

  private async loadChapterLast(book: string, chapter: number, language: Language): Promise<number | null> {
    if (!usesHebrewNumbering(language)) {
      return this.queryChapterLast(book, chapter, language)
    }
    // An English chapter is not always one Hebrew chapter: English Joel 2 is
    // Hebrew Joel 2:1-27 followed by Joel 3:1-5, and English Malachi 4 is
    // Hebrew Malachi 3:19-24. A plain chapter query would report Joel 2 as
    // ending at verse 27 and make the verifier strip `Joel 2:28` as
    // out of range. `englishChapterSources` is the repo's established split;
    // it also gives the display offset back to English numbering.
    //
    // Why the oracle never needs a whole-chapter *lookup*: citation
    // extraction requires `chapter:verse` (`lib/verification/references.ts:36`)
    // and `parseReferenceParts` rejects a chapter-only reference
    // (`lib/verification/verify.ts:73-80`), so this method is only asked for a
    // chapter's last verse, to range-check single verses and same-chapter
    // ranges.
    const canonicalBook = bookHelpers.normalizeBookName(book)
    let last: number | null = null
    for (const source of englishChapterSources(canonicalBook, chapter)) {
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
      const { data, error } = await this.client
        .from(TABLES[language])
        .select('verse')
        .eq('book', variant)
        .eq('chapter', chapter)
        .order('verse', { ascending: false })
        .limit(1)
      if (error) throw new Error(`${TABLES[language]}: ${error.message}`)
      const row = ((data ?? []) as Row[])[0]
      const value = row?.verse
      const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }
    return null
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
