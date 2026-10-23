import { createClient } from '@/lib/supabase/client'

export interface BHSADiscourseOccurrence {
  id: string
  passage: string
  book: string
  chapter: number
  verse: number
  form: string
  contextWindow: string | null
  clauseDomains: string[]
  clauseRelations: string[]
  phraseFunctions: string[]
  language: 'hebrew' | 'aramaic'
}

export async function fetchBhsaDiscourseByStrongs(
  strongsNumber: string,
  { limit = 12 }: { limit?: number } = {}
): Promise<BHSADiscourseOccurrence[]> {
  const supabase = createClient()
  if (!supabase) {
    console.warn('Supabase client unavailable. BHSA discourse lookup skipped.')
    return []
  }

  const [hebrewResult, aramaicResult] = await Promise.all([
    supabase
      .from('hebrew_occurrences')
      .select(
        `id,
         passage,
         book,
         chapter,
         verse,
         form,
         context_window,
         bhsa_clause_domains,
         bhsa_clause_relations,
         bhsa_phrase_functions,
         hebrew_words!inner(strongs_number)`
      )
      .eq('hebrew_words.strongs_number', strongsNumber)
      .neq('bhsa_clause_domains', null)
      // Legacy phase-1 rows are unpositioned duplicates; they carry no BHSA
      // data today, but filtering makes that an invariant rather than luck.
      .not('word_index', 'is', null)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(limit),
    supabase
      .from('aramaic_occurrences')
      .select(
        `id,
         passage,
         book,
         chapter,
         verse,
         form,
         context_window,
         bhsa_clause_domains,
         bhsa_clause_relations,
         bhsa_phrase_functions,
         aramaic_words!inner(strongs_number)`
      )
      .eq('aramaic_words.strongs_number', strongsNumber)
      .neq('bhsa_clause_domains', null)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(limit),
  ])

  const occurrences: BHSADiscourseOccurrence[] = []

  if (hebrewResult.error) {
    console.error('Failed to fetch BHSA discourse data (Hebrew):', hebrewResult.error)
  } else if (hebrewResult.data) {
    occurrences.push(
      ...hebrewResult.data.map((item): BHSADiscourseOccurrence => ({
        id: item.id as string,
        passage: item.passage as string,
        book: item.book as string,
        chapter: item.chapter as number,
        verse: item.verse as number,
        form: item.form as string,
        contextWindow: (item.context_window as string | null) ?? null,
        clauseDomains: (item.bhsa_clause_domains as string[] | null) ?? [],
        clauseRelations: (item.bhsa_clause_relations as string[] | null) ?? [],
        phraseFunctions: (item.bhsa_phrase_functions as string[] | null) ?? [],
        language: 'hebrew',
      })),
    )
  }

  if (aramaicResult.error) {
    console.error('Failed to fetch BHSA discourse data (Aramaic):', aramaicResult.error)
  } else if (aramaicResult.data) {
    occurrences.push(
      ...aramaicResult.data.map((item): BHSADiscourseOccurrence => ({
        id: item.id as string,
        passage: item.passage as string,
        book: item.book as string,
        chapter: item.chapter as number,
        verse: item.verse as number,
        form: item.form as string,
        contextWindow: (item.context_window as string | null) ?? null,
        clauseDomains: (item.bhsa_clause_domains as string[] | null) ?? [],
        clauseRelations: (item.bhsa_clause_relations as string[] | null) ?? [],
        phraseFunctions: (item.bhsa_phrase_functions as string[] | null) ?? [],
        language: 'aramaic',
      })),
    )
  }

  if (occurrences.length <= limit) {
    return occurrences
  }

  return occurrences.slice(0, limit)
}

