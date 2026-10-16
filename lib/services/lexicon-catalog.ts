import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { bestPhoneticDistance, soundKey } from '@/lib/services/phonetic-match'
import { getLatinLexiconEntry, searchLatinLexicon } from '@/lib/services/latin-lexicon'

export const LEXICON_LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const
export type LexiconLanguage = (typeof LEXICON_LANGUAGES)[number]

export interface LexiconEntry {
  language: LexiconLanguage
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  partOfSpeech: string
  frequency: number
  semanticDomain: string[]
}

export interface LexiconOccurrenceWord {
  form: string
  phonetic: string
}

export interface LexiconOccurrence {
  passage: string
  book: string
  chapter: number | null
  verse: number | null
  form: string
  contextWindow: string
  words: LexiconOccurrenceWord[]
  english: string
  englishVersion: string
}

export interface LexiconEntryDetail extends LexiconEntry {
  grammar: { label: string; value: string }[]
  cognates: string[]
  occurrences: LexiconOccurrence[]
}

const TABLES: Record<
  LexiconLanguage,
  { words: string; occurrences: string; wordId: string; select: string }
> = {
  greek: {
    words: 'greek_words',
    occurrences: 'greek_occurrences',
    wordId: 'greek_word_id',
    select:
      'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain, gender, grammatical_case, grammatical_number, tense, voice, mood, person, cognates',
  },
  hebrew: {
    words: 'hebrew_words',
    occurrences: 'hebrew_occurrences',
    wordId: 'hebrew_word_id',
    select:
      'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain, gender, grammatical_number, state, stem, conjugation, cognates',
  },
  aramaic: {
    words: 'aramaic_words',
    occurrences: 'aramaic_occurrences',
    wordId: 'aramaic_word_id',
    select: 'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, usage_context',
  },
}

const BASIC_SELECT = 'id, strongs_number, lemma, transliteration, definition, part_of_speech, frequency'
const CATALOG_TTL_MS = 10 * 60 * 1000

const catalogCache = new Map<LexiconLanguage, { at: number; words: LexiconEntry[] }>()

const GRAMMAR_LABELS: Record<string, string> = {
  part_of_speech: 'Part of speech',
  gender: 'Gender',
  grammatical_case: 'Case',
  grammatical_number: 'Number',
  tense: 'Tense',
  voice: 'Voice',
  mood: 'Mood',
  person: 'Person',
  state: 'State',
  stem: 'Stem',
  conjugation: 'Conjugation',
  usage_context: 'Where it appears',
}

function corpus(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

export function cleanLexiconQuery(raw: string): string {
  return raw.replace(/[%_,.()"'\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
}

export function languageForStrongs(strongs: string): LexiconLanguage {
  const prefix = strongs.trim().toUpperCase().charAt(0)
  if (prefix === 'G') return 'greek'
  if (prefix === 'A') return 'aramaic'
  if (prefix === 'L') return 'latin'
  return 'hebrew'
}

function asText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join(', ')
  return ''
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
  return []
}

function mapEntry(language: LexiconLanguage, row: Record<string, unknown>): LexiconEntry {
  return {
    language,
    strongsNumber: asText(row.strongs_number),
    lemma: asText(row.lemma),
    transliteration: asText(row.transliteration),
    phonetic: asText(row.phonetic),
    definition: asText(row.definition),
    partOfSpeech: asText(row.part_of_speech),
    frequency: typeof row.frequency === 'number' ? row.frequency : 0,
    semanticDomain: asList(row.semantic_domain),
  }
}

async function selectWords(
  client: SupabaseClient,
  language: LexiconLanguage,
  apply: (query: any) => any,
) {
  const table = TABLES[language].words
  const full = await apply(client.from(table).select(TABLES[language].select))
  if (!full.error) return full
  return apply(client.from(table).select(BASIC_SELECT))
}

export async function searchLexiconCatalog(options: {
  language: LexiconLanguage
  q?: string
  letter?: string
  offset?: number
  limit?: number
}): Promise<{ words: LexiconEntry[]; error?: string }> {
  const client = corpus()
  if (!client) return { words: [], error: 'Supabase is not configured' }

  const limit = Math.min(Math.max(options.limit ?? 40, 1), 80)
  const offset = Math.max(options.offset ?? 0, 0)
  const q = cleanLexiconQuery(options.q || '')
  const letter = (options.letter || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)

  if (options.language === 'latin') {
    return searchLatinLexicon({ q, letter, offset, limit })
  }

  if (q) {
    const catalog = await loadCatalog(client, options.language)
    if (catalog.words.length > 0) {
      const needle = q.toLowerCase()
      const words = catalog.words
        .map((word) => ({ word, rank: rankMatch(word, needle) }))
        .filter((item) => item.rank < 9)
        .sort((a, b) => a.rank - b.rank || b.word.frequency - a.word.frequency)
        .slice(offset, offset + limit)
        .map((item) => item.word)
      return { words }
    }
  }

  const { data, error } = await selectWords(client, options.language, (query) => {
    let next = query
    if (q) {
      const phonetic = options.language === 'aramaic' ? '' : `,phonetic.ilike.%${q}%`
      next = next.or(
        `lemma.ilike.%${q}%,transliteration.ilike.%${q}%,definition.ilike.%${q}%,strongs_number.ilike.%${q}%${phonetic}`,
      )
    } else if (letter) {
      next = next.ilike('transliteration', `${letter}%`)
    }
    return next.order('frequency', { ascending: false }).range(offset, offset + limit - 1)
  })

  if (error) return { words: [], error: error.message }
  const needle = q.toLowerCase()
  const words = ((data || []) as Record<string, unknown>[])
    .map((row) => mapEntry(options.language, row))
    .filter((word) => word.strongsNumber)
    .filter((word) => {
      if (!needle) return true
      const haystack = [word.lemma, word.transliteration, word.phonetic, word.definition, word.strongsNumber]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
    .sort((a, b) => rankMatch(a, needle) - rankMatch(b, needle) || b.frequency - a.frequency)

  return { words }
}

async function loadCatalog(
  client: SupabaseClient,
  language: LexiconLanguage,
): Promise<{ words: LexiconEntry[] }> {
  const cached = catalogCache.get(language)
  if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return cached

  const words: LexiconEntry[] = []
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await selectWords(client, language, (query) =>
      query.order('strongs_number', { ascending: true }).range(from, from + 999),
    )
    if (error || !data?.length) break
    for (const row of data as Record<string, unknown>[]) {
      const entry = mapEntry(language, row)
      if (entry.strongsNumber) words.push(entry)
    }
    if (data.length < 1000) break
  }

  if (words.length > 0) catalogCache.set(language, { at: Date.now(), words })
  return { words }
}

function rankMatch(word: LexiconEntry, needle: string): number {
  if (!needle) return 1
  const transliteration = word.transliteration.toLowerCase().replace(/[^a-z0-9]/g, '')
  const phonetic = word.phonetic.toLowerCase().replace(/[^a-z0-9]/g, '')
  const compactNeedle = needle.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (word.strongsNumber.toLowerCase() === needle || transliteration === compactNeedle || phonetic === compactNeedle) return 0
  if (soundKey(needle) && (soundKey(word.phonetic) === soundKey(needle) || soundKey(word.transliteration) === soundKey(needle))) {
    return 1
  }
  const distance = bestPhoneticDistance(needle, [word.phonetic, word.transliteration])
  if (distance === 0) return 1
  const gloss = glossRank(word.definition, needle)
  if (gloss !== null) return gloss
  if (
    compactNeedle.length >= 3 &&
    (nearContainment(compactNeedle, transliteration) || nearContainment(compactNeedle, phonetic))
  ) {
    return 2
  }
  if (distance === 1) return 4
  return 9
}

function nearContainment(needle: string, haystack: string): boolean {
  return haystack.includes(needle) && haystack.length <= needle.length + 2
}

function glossTokens(definition: string): string[] {
  return definition.toLowerCase().split(/[^a-z]+/).filter((token) => token.length >= 3)
}

function glossRank(definition: string, needle: string): number | null {
  if (needle.length < 3) return null
  const head = definition.split('|')[0] || definition
  if (glossTokens(head).includes(needle)) return 2
  if (glossTokens(definition).includes(needle)) return 3
  return null
}

export async function getLexiconEntry(strongs: string, hint?: string | null): Promise<LexiconEntryDetail | null> {
  const client = corpus()
  if (!client) return null

  const normalized = strongs.trim().toUpperCase().replace(/\s+/g, '')
  const requested = LEXICON_LANGUAGES.find((language) => language === hint)
  if (normalized.startsWith('L') || requested === 'latin') {
    const latin = getLatinLexiconEntry(normalized)
    if (latin) {
      return { ...latin, occurrences: await addEnglish(latin.occurrences) }
    }
    if (requested === 'latin') return null
  }
  const preferred = requested && requested !== 'latin' ? requested : languageForStrongs(normalized)
  const order: LexiconLanguage[] = [preferred, ...LEXICON_LANGUAGES.filter((language) => language !== preferred)]

  for (const language of order) {
    const { data, error } = await selectWords(client, language, (query) =>
      query.eq('strongs_number', normalized).limit(1),
    )
    const row = ((data || []) as Record<string, unknown>[])[0]
    if (error || !row) continue

    const entry = mapEntry(language, row)
    const noun = entry.partOfSpeech.toLowerCase() === 'noun'
    const hiddenForNoun = new Set(['stem', 'conjugation', 'tense', 'voice', 'mood', 'person'])
    const grammar = Object.entries(GRAMMAR_LABELS)
      .map(([key, label]) => ({ label, value: asText(row[key]) }))
      .filter((item) => item.value && item.label !== 'Part of speech')
      .filter((item) => !(noun && hiddenForNoun.has(item.label.toLowerCase())))

    const { data: occurrences } = await client
      .from(TABLES[language].occurrences)
      .select('passage, book, chapter, verse, form, context_window')
      .eq(TABLES[language].wordId, row.id as string)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(40)

    const lines: LexiconOccurrence[] = ((occurrences || []) as Record<string, unknown>[]).map((item) => ({
      passage: asText(item.passage) || [asText(item.book), item.chapter, item.verse].filter(Boolean).join(' '),
      book: asText(item.book),
      chapter: typeof item.chapter === 'number' ? item.chapter : null,
      verse: typeof item.verse === 'number' ? item.verse : null,
      form: asText(item.form),
      contextWindow: asText(item.context_window),
      words: [],
      english: '',
      englishVersion: '',
    }))

    return {
      ...entry,
      grammar,
      cognates: asList(row.cognates),
      occurrences: await addEnglish(await addSounds(client, language, lines)),
    }
  }

  return null
}

function contextTokens(context: string): string[] {
  return context.split(/\s+/).filter(Boolean)
}

function consonantShape(value: string): string {
  return value.replace(/[\u0591-\u05C7\u0300-\u036f/־\s]/g, '')
}

function alignSounds(context: string, verseWords: LexiconOccurrenceWord[]): LexiconOccurrenceWord[] {
  const pool = [...verseWords]
  return contextTokens(context).map((token) => {
    const exact = pool.findIndex((word) => word.form === token)
    const shaped = consonantShape(token)
    const index = exact >= 0 ? exact : pool.findIndex((word) => shaped.length > 0 && consonantShape(word.form) === shaped)
    if (index < 0) return { form: token, phonetic: '' }
    const [match] = pool.splice(index, 1)
    return { form: token, phonetic: match.phonetic }
  })
}

async function addSounds(
  client: SupabaseClient,
  language: LexiconLanguage,
  lines: LexiconOccurrence[],
): Promise<LexiconOccurrence[]> {
  if (language === 'latin' || lines.length === 0) return lines
  const table = TABLES[language]
  const passages = [...new Set(lines.map((line) => line.passage).filter(Boolean))]
  const byPassage = new Map<string, LexiconOccurrenceWord[]>()

  for (let index = 0; index < passages.length; index += 15) {
    const chunk = passages.slice(index, index + 15)
    const { data } = await client
      .from(table.occurrences)
      .select(`passage, form, ${table.words}(phonetic, transliteration)`)
      .in('passage', chunk)
      .limit(2000)
    for (const row of (data || []) as Record<string, unknown>[]) {
      const passage = asText(row.passage)
      const linked = row[table.words]
      const record = (Array.isArray(linked) ? linked[0] : linked) as Record<string, unknown> | null
      const phonetic = record ? asText(record.phonetic) || asText(record.transliteration) : ''
      const list = byPassage.get(passage) || []
      list.push({ form: asText(row.form), phonetic })
      byPassage.set(passage, list)
    }
  }

  const drafted = lines.map((line) => {
    const aligned = alignSounds(line.contextWindow, byPassage.get(line.passage) || [])
    const words =
      aligned.length > 0 ? aligned : contextTokens(line.contextWindow).map((form) => ({ form, phonetic: '' }))
    return { ...line, words }
  })

  const missing = [...new Set(drafted.flatMap((line) => line.words.filter((word) => !word.phonetic).map((word) => word.form)))]
  const fallback = new Map<string, string>()
  for (let index = 0; index < missing.length; index += 20) {
    const chunk = missing.slice(index, index + 20)
    const { data } = await client
      .from(table.occurrences)
      .select(`form, ${table.words}(phonetic, transliteration)`)
      .in('form', chunk)
      .limit(400)
    for (const row of (data || []) as Record<string, unknown>[]) {
      const form = asText(row.form)
      if (!form || fallback.has(form)) continue
      const linked = row[table.words]
      const record = (Array.isArray(linked) ? linked[0] : linked) as Record<string, unknown> | null
      const phonetic = record ? asText(record.phonetic) || asText(record.transliteration) : ''
      if (phonetic) fallback.set(form, phonetic)
    }
  }

  return drafted.map((line) => ({
    ...line,
    words: line.words.map((word) => {
      const phonetic = word.phonetic || fallback.get(word.form) || ''
      return { ...word, phonetic: readingFor(language, word.form, phonetic) }
    }),
  }))
}

const GREEK_LETTERS: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 'th',
  ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p',
  ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'o',
}

function greekReading(form: string): string {
  const body = form.split('/').pop() || form
  const marks = body.normalize('NFD')
  const rough = marks.includes('\u0314')
  const letters = [...marks].filter((char) => !/\p{M}/u.test(char))
  let reading = rough ? 'h' : ''
  for (let index = 0; index < letters.length; index += 1) {
    const char = letters[index].toLowerCase()
    const next = letters[index + 1]?.toLowerCase()
    if (char === 'γ' && next && 'γκξχ'.includes(next)) {
      reading += 'n'
      continue
    }
    reading += GREEK_LETTERS[char] || ''
  }
  return reading
}

function sameOpeningSound(phonetic: string, reading: string): boolean {
  const consonants = (value: string) => value.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiou]/g, '')
  const spoken = consonants(phonetic)
  const written = consonants(reading)
  if (spoken && written) return spoken[0] === written[0]
  return phonetic.toLowerCase().replace(/[^a-z]/g, '')[0] === reading[0]
}

function readingFor(language: LexiconLanguage, form: string, phonetic: string): string {
  if (language !== 'greek' || !phonetic) return phonetic
  const reading = greekReading(form)
  if (!reading || sameOpeningSound(phonetic, reading)) return phonetic
  return reading
}

async function addEnglish(lines: LexiconOccurrence[]): Promise<LexiconOccurrence[]> {
  const bible = new BibleDataService()
  const cache = new Map<string, { text: string; version: string }>()
  const passages = [...new Set(lines.map((line) => line.passage).filter(Boolean))]
  let cursor = 0
  async function worker() {
    while (cursor < passages.length) {
      const passage = passages[cursor]
      cursor += 1
      try {
        const verse = await bible.getVerse(passage, 'ESV')
        const text = verse?.text?.replace(/^\s*\[\d+\]\s*/, '').replace(/\s+/g, ' ').trim() || ''
        if (!text || verse?.version === 'FALLBACK' || /^Translation unavailable/i.test(text)) continue
        cache.set(passage, { text: text.slice(0, 420), version: verse?.version || 'ESV' })
      } catch {
        continue
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, passages.length) }, () => worker()))
  return lines.map((line) => {
    const english = cache.get(line.passage)
    return english ? { ...line, english: english.text, englishVersion: english.version } : line
  })
}
