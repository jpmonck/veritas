import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { STUDY_VERSIONS, type StudyVersion } from '@/lib/bible/versions'
import { BIBLE_BOOKS, type BibleBook } from '@/lib/constants/books'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { extractVerseFromQuery, formatVerseForApi } from '@/lib/utils/verse-parser'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'

export { STUDY_VERSIONS, type StudyVersion }

export const STUDY_MODES = ['study', 'prepare', 'language'] as const
export type StudyMode = (typeof STUDY_MODES)[number]

export interface LexiconRow {
  language: 'greek' | 'hebrew' | 'aramaic'
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  form?: string
  frequency?: number
}

export interface StudyCrossReference {
  reference: string
  text: string
  connectionType: string
}

export interface StudyPacket {
  version: string
  passage: { reference: string; text: string; version: string } | null
  lexicon: LexiconRow[]
  crossReferences: StudyCrossReference[]
  note: string | null
}

const LEXICON_CAP = 24
const CROSS_REF_CAP = 6
const VERSE_TEXT_CAP = 3500
const LOOKUP_MS = 8000

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'does', 'did', 'this', 'that', 'with', 'from', 'about', 'have', 'been',
  'were', 'they', 'them', 'their', 'your', 'into', 'than', 'then', 'there',
  'these', 'those', 'would', 'could', 'should', 'scripture', 'bible', 'verse',
  'passage', 'mean', 'means', 'meaning', 'tell', 'please', 'pastor', 'sermon',
  'study', 'word', 'words', 'greek', 'hebrew', 'aramaic', 'translate',
  'trace', 'tracked', 'explain', 'compare', 'prepare', 'scaffold', 'help',
  'need', 'conversation', 'pastoral', 'translation', 'original', 'language',
  'languages', 'strongs', 'number', 'using', 'says', 'say', 'said',
  'difference', 'between', 'book', 'books', 'chapter', 'chapters', 'then',
  'equivalent', 'think', 'happened', 'opened', 'opening', 'minds',
])

function corpusClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      () => {
        clearTimeout(timer)
        resolve(fallback)
      },
    )
  })
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

function safeTerm(raw: string): string {
  return raw.replace(/[%_,.()"'\\]/g, '').trim()
}

function candidateTerms(question: string): string[] {
  const strongs = [...question.matchAll(/\b([GHA])\s?(\d{1,5})\b/gi)].map(
    (match) => `${match[1].toUpperCase()}${match[2]}`,
  )
  const phrases = topicPhrases(question)
  const bookNames = new Set(BIBLE_BOOKS.map((book) => book.name.toLowerCase()))
  const words = question
    .replace(/[^A-Za-z\u0590-\u05FF\u0370-\u03FF\u1F00-\u1FFF'’\- ]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['’\-]+|['’\-]+$/g, ''))
    .filter((word) => {
      const lower = word.toLowerCase()
      if (word.length < 4 || STOP_WORDS.has(lower) || bookNames.has(lower)) return false
      if (phrases.some((phrase) => phrase.includes(lower))) return false
      return true
    })
  return [...new Set([...strongs, ...phrases, ...words])].slice(0, 4)
}

function shouldUseEarlier(question: string): boolean {
  if (mentionedBooks(question).length > 0 || topicPhrases(question).length > 0) return true
  if (/\bchapters?\s+\d+/i.test(question)) return true
  const words = question.trim().split(/\s+/).filter(Boolean)
  return words.length <= 8 && /\b(then|those|same|there|also|above|previous|that|it|them)\b/i.test(question)
}

function topicPhrases(text: string): string[] {
  const found = [...text.matchAll(/\b((?:burnt|sin|guilt|peace|grain|drink|wave|thank|fellowship|freewill|trespass|whole)\s+offerings?)\b/gi)]
  return [...new Set(found.map((match) => match[1].toLowerCase().replace(/offerings\b/g, 'offering')))]
}

function fromOriginal(word: OriginalLanguageWord): LexiconRow | null {
  const gloss = word.definition?.trim()
  if (!gloss && !word.strongsNumber) return null
  return {
    language: word.originalLanguage,
    strongsNumber: word.strongsNumber || '',
    lemma: word.word || '',
    transliteration: word.transliteration || '',
    gloss: clip(gloss || '', 320),
    form: word.word || undefined,
    frequency: word.frequency,
  }
}

function dedupeLexicon(rows: LexiconRow[]): LexiconRow[] {
  const seen = new Set<string>()
  const unique: LexiconRow[] = []
  for (const row of rows) {
    const key = `${row.language}|${row.strongsNumber}|${row.lemma}|${row.form || ''}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(row)
    if (unique.length >= LEXICON_CAP) break
  }
  return unique
}

function compactLatin(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
}

function transliterationVariants(term: string): string[] {
  const start = compactLatin(term)
  const forms = new Set<string>([start])
  const expand = (value: string) => {
    if (!value) return
    if (value.startsWith('h')) forms.add(`ch${value.slice(1)}`)
    if (value.startsWith('ch')) forms.add(`h${value.slice(2)}`)
    forms.add(value.replace(/c/g, 's'))
    forms.add(value.replace(/s/g, 'c'))
  }
  expand(start)
  for (const form of [...forms]) expand(form)
  return [...forms].filter((form) => form.length >= 3).slice(0, 8)
}

async function searchLexicon(question: string): Promise<LexiconRow[]> {
  const client = corpusClient()
  const terms = candidateTerms(question).map(safeTerm).filter((term) => term.length >= 3)
  if (!client || terms.length === 0) return []

  const tables: Array<{ table: 'greek_words' | 'hebrew_words' | 'aramaic_words'; language: LexiconRow['language'] }> = [
    { table: 'greek_words', language: 'greek' },
    { table: 'hebrew_words', language: 'hebrew' },
    { table: 'aramaic_words', language: 'aramaic' },
  ]

  const ranked: Array<LexiconRow & { rank: number }> = []

  const remember = (
    language: LexiconRow['language'],
    row: { strongs_number?: string; lemma?: string; transliteration?: string; definition?: string; frequency?: number },
    rank: number,
  ) => {
    ranked.push({
      language,
      strongsNumber: String(row.strongs_number || ''),
      lemma: String(row.lemma || ''),
      transliteration: String(row.transliteration || ''),
      gloss: clip(String(row.definition || ''), 320),
      frequency: typeof row.frequency === 'number' ? row.frequency : undefined,
      rank,
    })
  }

  for (const term of terms) {
    if (term.includes(' ')) {
      await Promise.all(
        tables.map(async ({ table, language }) => {
          const { data, error } = await client
            .from(table)
            .select('strongs_number, lemma, transliteration, definition, frequency')
            .ilike('definition', `%${term}%`)
            .order('frequency', { ascending: false })
            .limit(4)
          if (error || !data) return
          const ordered = [...data].sort((a, b) => {
            const lead = (row: { definition?: string }) =>
              String(row.definition || '').slice(0, 200).toLowerCase().includes(term) ? 1 : 0
            return lead(b) - lead(a) || (b.frequency || 0) - (a.frequency || 0)
          })
          for (const row of ordered.slice(0, 4)) {
            const lead = String(row.definition || '').slice(0, 200).toLowerCase().includes(term)
            remember(language, row, lead ? 0 : 2)
          }
        }),
      )
      continue
    }

    const variants = transliterationVariants(term)
    const headFilter = variants
      .flatMap((variant) => [
        `transliteration.ilike.%${variant}%`,
        `strongs_number.ilike.%${variant}%`,
      ])
      .join(',')

    const headHits = await Promise.all(
      tables.map(async ({ table, language }) => {
        const { data, error } = await client
          .from(table)
          .select('strongs_number, lemma, transliteration, definition, frequency')
          .or(headFilter)
          .order('frequency', { ascending: false })
          .limit(8)
        if (error || !data) return 0
        let kept = 0
        for (const row of data) {
          const folded = compactLatin(String(row.transliteration || ''))
          const strongs = compactLatin(String(row.strongs_number || ''))
          const matched = variants.some((variant) => folded === variant || strongs === variant)
          if (!matched) continue
          remember(language, row, 0)
          kept += 1
        }
        return kept
      }),
    )

    if (headHits.some((count) => count > 0)) continue

    await Promise.all(
      tables.map(async ({ table, language }) => {
        const { data, error } = await client
          .from(table)
          .select('strongs_number, lemma, transliteration, definition, frequency')
          .ilike('definition', `%${term}%`)
          .order('frequency', { ascending: false })
          .limit(4)
        if (error || !data) return
        const glossPattern = new RegExp(`\\b${term}\\b`, 'i')
        for (const row of data) {
          if (!glossPattern.test(String(row.definition || ''))) continue
          remember(language, row, 1)
        }
      }),
    )
  }

  ranked.sort((a, b) => a.rank - b.rank || (b.frequency || 0) - (a.frequency || 0))
  return dedupeLexicon(ranked)
}

async function loadCrossReferences(reference: string): Promise<StudyCrossReference[]> {
  const client = corpusClient()
  if (!client) return []

  const { data, error } = await client
    .from('cross_references')
    .select('target_reference, target_text, connection_type, strength')
    .eq('source_reference', reference)
    .limit(CROSS_REF_CAP)

  if (error || !data) return []

  const rank: Record<string, number> = { strong: 0, moderate: 1, weak: 2 }
  return [...data]
    .sort((a, b) => (rank[a.strength] ?? 3) - (rank[b.strength] ?? 3))
    .slice(0, CROSS_REF_CAP)
    .map((row) => ({
      reference: String(row.target_reference || ''),
      text: clip(String(row.target_text || ''), 280),
      connectionType: String(row.connection_type || 'thematic'),
    }))
    .filter((row) => row.reference)
}

interface BibleHit {
  reference: string
  text: string
}

function mentionedBooks(text: string): BibleBook[] {
  const found: BibleBook[] = []
  const books = [...BIBLE_BOOKS].sort((a, b) => b.name.length - a.name.length)
  for (const book of books) {
    const name = book.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
    if (new RegExp(`(?:\\bbook\\s+of\\s+)?\\b${name}\\b`, 'i').test(text)) found.push(book)
  }
  return found.filter(
    (book) =>
      !found.some(
        (other) =>
          other !== book &&
          other.name.toLowerCase().endsWith(book.name.toLowerCase()) &&
          other.name.length > book.name.length,
      ),
  )
}

function mentionedChapters(text: string, book: BibleBook): number[] {
  const name = book.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
  const numbers = new Set<number>()
  for (const match of text.matchAll(new RegExp(`\\b${name}\\s+(\\d{1,3})\\b`, 'gi'))) {
    const chapter = Number(match[1])
    if (chapter >= 1 && chapter <= book.chapters) numbers.add(chapter)
  }
  if (numbers.size === 0) {
    for (const match of text.matchAll(/\bchapters?\s+(\d{1,3})\b/gi)) {
      const chapter = Number(match[1])
      if (chapter >= 1 && chapter <= book.chapters) numbers.add(chapter)
    }
  }
  return [...numbers]
}

function parseChapterVerses(book: string, chapter: number, text: string): BibleHit[] {
  const parts = text.split(/\[(\d+)\]/)
  const verses: BibleHit[] = []
  for (let index = 1; index < parts.length; index += 2) {
    const verse = Number(parts[index])
    const body = parts[index + 1]?.replace(/\s+/g, ' ').trim() || ''
    if (!verse || !body) continue
    verses.push({ reference: `${book} ${chapter}:${verse}`, text: body })
  }
  return verses
}

function verseMatches(text: string, phrases: string[]): boolean {
  if (phrases.length === 0) return true
  const haystack = text.toLowerCase().replace(/offerings\b/g, 'offering')
  return phrases.some((phrase) => haystack.includes(phrase))
}

async function chapterVerses(bible: BibleDataService, book: string, chapter: number): Promise<BibleHit[]> {
  const text = await withTimeout(bible.getVerse(`${book} ${chapter}`, 'ESV'), LOOKUP_MS, null)
  const body = text?.text || ''
  if (!body || text?.version === 'FALLBACK' || /^Translation unavailable/i.test(body)) return []
  return parseChapterVerses(book, chapter, body)
}

async function searchNamedBooks(
  bible: BibleDataService,
  books: BibleBook[],
  chaptersByBook: Map<string, number[]>,
  phrases: string[],
): Promise<BibleHit[]> {
  const hits: BibleHit[] = []
  for (const book of books.slice(0, 2)) {
    const named = chaptersByBook.get(book.name) || []
    const chapters = named.length > 0 ? named : phrases.length > 0 && book.chapters <= 16 ? Array.from({ length: book.chapters }, (_, index) => index + 1) : []
    const scanned = await Promise.all(chapters.slice(0, 16).map((chapter) => chapterVerses(bible, book.name, chapter)))
    const verses = scanned.flat().filter((verse) => verseMatches(verse.text, named.length > 0 && phrases.length === 0 ? [] : phrases))
    hits.push(...verses)
  }
  hits.sort((a, b) => {
    const score = (verse: BibleHit) => phrases.filter((phrase) => verseMatches(verse.text, [phrase])).length
    return score(b) - score(a)
  })
  return hits.slice(0, 12)
}

async function searchEsIndex(query: string): Promise<BibleHit[]> {
  const key = process.env.ESV_API_KEY
  if (!key || !query) return []
  try {
    const response = await fetch(
      `https://api.esv.org/v3/passage/search/?q=${encodeURIComponent(query)}&page-size=8`,
      { headers: { Authorization: `Token ${key}` }, signal: AbortSignal.timeout(LOOKUP_MS) },
    )
    if (!response.ok) return []
    const data = await response.json()
    return ((data.results || []) as Array<{ reference?: string; content?: string }>)
      .map((row) => ({
        reference: String(row.reference || ''),
        text: String(row.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      }))
      .filter((row) => row.reference && row.text)
      .slice(0, 8)
  } catch {
    return []
  }
}

export async function buildStudyPacket(
  question: string,
  version: StudyVersion,
  earlier = '',
): Promise<StudyPacket> {
  const bible = new BibleDataService()
  let passage: StudyPacket['passage'] = null
  let lexicon: LexiconRow[] = []
  const context = shouldUseEarlier(question) ? earlier : ''
  const books = mentionedBooks(question).length > 0 ? mentionedBooks(question) : mentionedBooks(context)
  const directVerse = extractVerseFromQuery(question)
  const verseRef = directVerse || (books.length === 0 ? extractVerseFromQuery(context) : null)
  const phrases = topicPhrases(`${question}\n${context}`)
  const chaptersByBook = new Map(
    books.map((book) => {
      const inQuestion = mentionedChapters(question, book)
      return [book.name, inQuestion.length > 0 ? inQuestion : mentionedChapters(context, book)] as const
    }),
  )

  if (verseRef) {
    const apiRef = formatVerseForApi(verseRef)
    const verseMs = version === 'AIV' ? 35_000 : LOOKUP_MS
    const verse = await withTimeout(bible.getVerse(apiRef, version), verseMs, null)
    const verseText = verse?.text?.trim() || ''
    const usable = verseText.length > 0 && verse?.version !== 'FALLBACK' && !/^Translation unavailable/i.test(verseText)
    if (usable) {
      passage = {
        reference: verseRef.formatted,
        text: clip(verseText, VERSE_TEXT_CAP),
        version: verse?.version || version,
      }
    }

    const original = await withTimeout(bible.getOriginalLanguageData(apiRef), LOOKUP_MS, [])
    lexicon = dedupeLexicon(original.map(fromOriginal).filter((row): row is LexiconRow => row !== null))
  }

  if (!passage && (books.length > 0 || phrases.length > 0)) {
    const hits = books.length > 0
      ? await searchNamedBooks(bible, books, chaptersByBook, phrases)
      : await searchEsIndex(phrases[0] || candidateTerms(question)[0] || '')
    if (hits.length > 0) {
      const shown = version === 'ESV'
        ? hits
        : await Promise.all(
            hits.map(async (hit) => {
              const verse = await withTimeout(bible.getVerse(hit.reference, version), LOOKUP_MS, null)
              const text = verse?.text?.replace(/^\s*\[\d+\]\s*/, '').trim() || ''
              return text && verse?.version !== 'FALLBACK' ? { reference: hit.reference, text } : hit
            }),
          )
      const reference = [...new Set(shown.map((hit) => hit.reference))].join('; ')
      passage = {
        reference,
        text: clip(shown.map((hit) => `${hit.reference} ${hit.text}`).join('\n'), VERSE_TEXT_CAP),
        version,
      }
    }
  }

  if (lexicon.length === 0) {
    lexicon = await withTimeout(searchLexicon(`${question}\n${context}`), LOOKUP_MS, [])
  }

  const crossReferences = passage
    ? await withTimeout(loadCrossReferences(passage.reference.split(';')[0] || ''), 4000, [])
    : []

  let note: string | null = null
  if (passage && !directVerse && books.length > 0) {
    const scope = books
      .map((book) => {
        const chapters = chaptersByBook.get(book.name) || []
        return chapters.length > 0 ? `${book.name} ${chapters.join(', ')}` : book.name
      })
      .join('; ')
    const looked = phrases.length > 0 ? ` for ${phrases.join(' and ')}` : ''
    const missing = phrases.filter((phrase) => !passage?.text.toLowerCase().includes(phrase))
    note = `Searched ${scope}${looked}. The passage field is the verses that matched.${
      missing.length > 0 ? ` None of those verses contain: ${missing.join(', ')}.` : ''
    }`
  } else if (!passage && books.some((book) => book.chapters > 16 && (chaptersByBook.get(book.name) || []).length === 0)) {
    const wide = books.filter((book) => book.chapters > 16 && (chaptersByBook.get(book.name) || []).length === 0)
    note = `${wide.map((book) => book.name).join(' and ')} is too long to read chapter by chapter in one search. Name a chapter and the same question will search that chapter.`
  } else if (!passage && (version === 'NLT' || version === 'NIV' || version === 'NRSVue')) {
    note = `${version} text was not loaded. It is served from API.Bible when API_BIBLE_API_KEY is set.`
  } else if (!passage && version === 'AIV') {
    note = 'AIV text was not ready for this reference. Answer from the lexicon rows and say the AI version did not return a verse.'
  } else if (!passage && lexicon.length === 0) {
    note = 'No passage and no lexicon row matched this question.'
  } else if (lexicon.length === 0) {
    note = 'No Greek, Hebrew, or Aramaic lexicon row matched this question.'
  }

  return {
    version,
    passage,
    lexicon,
    crossReferences,
    note,
  }
}

export function renderPacketForModel(packet: StudyPacket): string {
  return JSON.stringify(
    {
      bibleVersion: packet.passage?.version || packet.version,
      passage: packet.passage
        ? { reference: packet.passage.reference, text: packet.passage.text }
        : null,
      lexicon: packet.lexicon.map((row) => ({
        language: row.language,
        strongs: row.strongsNumber || null,
        lemma: row.lemma,
        transliteration: row.transliteration || null,
        gloss: row.gloss,
        form: row.form || null,
        frequency: row.frequency ?? null,
      })),
      crossReferences: packet.crossReferences,
      note: packet.note,
    },
    null,
    2,
  )
}
