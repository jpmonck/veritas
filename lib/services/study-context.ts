import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { STUDY_VERSIONS, type StudyVersion } from '@/lib/bible/versions'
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
  const words = question
    .replace(/[^A-Za-z\u0590-\u05FF\u0370-\u03FF\u1F00-\u1FFF'’\- ]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['’\-]+|['’\-]+$/g, ''))
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word.toLowerCase()))
  return [...new Set([...strongs, ...words])].slice(0, 3)
}

function fromOriginal(word: OriginalLanguageWord): LexiconRow | null {
  const gloss = word.definition?.trim()
  if (!gloss && !word.strongsNumber) return null
  return {
    language: word.originalLanguage,
    strongsNumber: word.strongsNumber || '',
    lemma: word.word || '',
    transliteration: word.transliteration || '',
    gloss: gloss || '',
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
      gloss: String(row.definition || ''),
      frequency: typeof row.frequency === 'number' ? row.frequency : undefined,
      rank,
    })
  }

  for (const term of terms) {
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

export async function buildStudyPacket(question: string, version: StudyVersion): Promise<StudyPacket> {
  const bible = new BibleDataService()
  const verseRef = extractVerseFromQuery(question)
  let passage: StudyPacket['passage'] = null
  let lexicon: LexiconRow[] = []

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

  if (lexicon.length === 0) {
    lexicon = await withTimeout(searchLexicon(question), LOOKUP_MS, [])
  }

  const crossReferences = passage
    ? await withTimeout(loadCrossReferences(passage.reference), 4000, [])
    : []

  let note: string | null = null
  if (!passage && (version === 'NLT' || version === 'NIV' || version === 'NRSVue')) {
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
