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

  const { data: hebrewWord } = await supabase
    .from('hebrew_words')
    .select('id')
    .eq('strongs_number', strongsNumber)
    .maybeSingle()

  if (hebrewWord) {
    const { data, error } = await supabase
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
         bhsa_phrase_functions`
      )
      .eq('hebrew_word_id', hebrewWord.id)
      .neq('bhsa_clause_domains', null)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(limit)

    if (error) {
      console.error('Failed to fetch BHSA discourse data (Hebrew):', error)
      return []
    }

    return (data ?? []).map((item) => ({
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
    }))
  }

  const { data: aramaicWord } = await supabase
    .from('aramaic_words')
    .select('id')
    .eq('strongs_number', strongsNumber)
    .maybeSingle()

  if (!aramaicWord) {
    return []
  }

  const { data, error } = await supabase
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
       bhsa_phrase_functions`
    )
    .eq('aramaic_word_id', aramaicWord.id)
    .neq('bhsa_clause_domains', null)
    .order('book', { ascending: true })
    .order('chapter', { ascending: true })
    .order('verse', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch BHSA discourse data (Aramaic):', error)
    return []
  }

  return (data ?? []).map((item) => ({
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
  }))
}

