import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for concept mapper service.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

type SupportedLanguage = 'greek' | 'hebrew' | 'aramaic'

interface ConceptMapperConfig {
  language: SupportedLanguage
  wordTable: string
  occurrenceTable: string
  wordIdColumn: string
  occurrenceSelect: string
}

interface ConceptOccurrence {
  passage: string
  book: string
  chapter: number
  verse: number
  form: string | null
  verseText: string | null
  contextWindow: string | null
}

interface ConceptWord {
  id: string
  language: SupportedLanguage
  strongsNumber: string
  lemma: string
  transliteration?: string | null
  definition: string
  semanticDomains: string[]
  frequency?: number | null
  occurrences: ConceptOccurrence[]
  totalOccurrences: number
  books: Record<string, number>
}

export interface ConceptMapResult {
  concept: string
  normalizedConcept: string
  languages: Array<{
    language: SupportedLanguage
    words: ConceptWord[]
    totalOccurrences: number
    totalWords: number
  }>
  matchedDomains: string[]
  totalWords: number
}

const LANGUAGE_CONFIG: ConceptMapperConfig[] = [
  {
    language: 'greek',
    wordTable: 'greek_words',
    occurrenceTable: 'greek_occurrences',
    wordIdColumn: 'greek_word_id',
    occurrenceSelect: 'greek_word_id, passage, book, chapter, verse, form, context_window',
  },
  {
    language: 'hebrew',
    wordTable: 'hebrew_words',
    occurrenceTable: 'hebrew_occurrences',
    wordIdColumn: 'hebrew_word_id',
    occurrenceSelect:
      'hebrew_word_id, passage, book, chapter, verse, form, context_window',
  },
  {
    language: 'aramaic',
    wordTable: 'aramaic_words',
    occurrenceTable: 'aramaic_occurrences',
    wordIdColumn: 'aramaic_word_id',
    occurrenceSelect:
      'aramaic_word_id, passage, book, chapter, verse, form, context_window',
  },
]

const MAX_WORDS_PER_LANGUAGE = 40
const MAX_OCCURRENCES_PER_LANGUAGE = 200
const MAX_OCCURRENCES_PER_WORD = 5

function matchesConcept(domains: string[] | null, concept: string): boolean {
  if (!domains || domains.length === 0) return false
  const normalizedConcept = concept.toLowerCase()
  return domains.some((domain) => domain && domain.toLowerCase().includes(normalizedConcept))
}

function extractMatchedDomains(domains: string[] | null, concept: string): string[] {
  if (!domains || domains.length === 0) return []
  const normalizedConcept = concept.toLowerCase()
  return domains.filter((domain) => domain && domain.toLowerCase().includes(normalizedConcept))
}

async function fetchWordsForLanguage(config: ConceptMapperConfig, concept: string) {
  const { data, error } = await supabase
    .from(config.wordTable)
    .select('id, strongs_number, lemma, transliteration, definition, semantic_domain, frequency')
    .not('semantic_domain', 'is', null)

  if (error) {
    throw new Error(`Failed to fetch ${config.language} words: ${error.message}`)
  }

  const filtered = (data ?? []).filter((row) => matchesConcept(row.semantic_domain as string[] | null, concept))

  return filtered.slice(0, MAX_WORDS_PER_LANGUAGE)
}

async function fetchOccurrencesForLanguage(
  config: ConceptMapperConfig,
  wordIds: string[],
): Promise<Record<string, ConceptOccurrence[]>> {
  if (wordIds.length === 0) {
    return {}
  }

  let query = supabase
    .from(config.occurrenceTable)
    .select(config.occurrenceSelect)
    .in(config.wordIdColumn, wordIds)

  // Legacy phase-1 rows have word_index IS NULL and duplicate an occurrence
  // that already has a positioned row. Counting or showing them would report
  // the same occurrence twice. This applies to the Aramaic table as well
  // (Daniel 2:4, 2:37, 3:25, 7:13; Ezra 4:8), which is why the filter is not
  // Hebrew-only.
  if (config.language === 'hebrew' || config.language === 'aramaic') {
    query = query.not('word_index', 'is', null)
  }

  const { data, error } = await query
    .order('chapter', { ascending: true })
    .order('verse', { ascending: true })
    .limit(Math.min(MAX_OCCURRENCES_PER_LANGUAGE, wordIds.length * MAX_OCCURRENCES_PER_WORD * 3))

  if (error) {
    throw new Error(`Failed to fetch ${config.language} occurrences: ${error.message}`)
  }

  const groups: Record<string, ConceptOccurrence[]> = {}

  for (const row of data ?? []) {
    const wordId = (row as Record<string, any>)[config.wordIdColumn] as string
    if (!wordId) continue
    if (!groups[wordId]) {
      groups[wordId] = []
    }
    if (groups[wordId].length >= MAX_OCCURRENCES_PER_WORD) {
      continue
    }

    groups[wordId].push({
      passage: (row as any).passage ?? '',
      book: (row as any).book ?? '',
      chapter: Number((row as any).chapter ?? 0),
      verse: Number((row as any).verse ?? 0),
      form: (row as any).form ?? null,
      verseText: (row as any).verse_text ?? null,
      contextWindow: (row as any).context_window ?? null,
    })
  }

  return groups
}

function aggregateBooks(occurrences: ConceptOccurrence[]): Record<string, number> {
  return occurrences.reduce<Record<string, number>>((acc, occurrence) => {
    const book = occurrence.book || 'Unknown'
    acc[book] = (acc[book] || 0) + 1
    return acc
  }, {})
}

export async function buildConceptMap(concept: string): Promise<ConceptMapResult> {
  const normalizedConcept = concept.trim().toLowerCase()
  if (!normalizedConcept) {
    throw new Error('Concept term is required')
  }

  const languageResults: ConceptMapResult['languages'] = []
  const domainSet = new Set<string>()
  let totalWords = 0

  for (const config of LANGUAGE_CONFIG) {
    const words = await fetchWordsForLanguage(config, normalizedConcept)
    const ids = words.map((word) => word.id as string)
    const occurrencesMap = await fetchOccurrencesForLanguage(config, ids)

    const conceptWords: ConceptWord[] = words.map((word) => {
      const domains = (word.semantic_domain as string[] | null) ?? []
      const matchedDomains = extractMatchedDomains(domains, normalizedConcept)
      matchedDomains.forEach((domain) => domainSet.add(domain))

      const occurrences = occurrencesMap[word.id as string] ?? []
      const books = aggregateBooks(occurrences)

      return {
        id: word.id as string,
        language: config.language,
        strongsNumber: word.strongs_number as string,
        lemma: word.lemma as string,
        transliteration: (word.transliteration as string | null) ?? undefined,
        definition: word.definition as string,
        semanticDomains: domains,
        frequency: word.frequency as number | null,
        occurrences,
        totalOccurrences: occurrences.length,
        books,
      }
    })
      .sort((a, b) => {
        const freqA = a.frequency ?? 0
        const freqB = b.frequency ?? 0
        if (freqA === freqB) {
          return a.lemma.localeCompare(b.lemma)
        }
        return freqB - freqA
      })

    const totalOccurrences = conceptWords.reduce((sum, word) => sum + word.totalOccurrences, 0)

    languageResults.push({
      language: config.language,
      words: conceptWords,
      totalOccurrences,
      totalWords: conceptWords.length,
    })

    totalWords += conceptWords.length
  }

  return {
    concept,
    normalizedConcept,
    languages: languageResults,
    matchedDomains: Array.from(domainSet),
    totalWords,
  }
}


