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
    for (const variant of variants) {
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
      const rows = (data ?? []) as unknown as Row[]
      if (!rows.length) continue
      return {
        reference: `${book} ${chapter}:${verse}`,
        book,
        chapter,
        verse,
        language,
        tokens: tokensFromRows(rows, language),
      }
    }
    return null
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
