import { createClient } from '@/lib/supabase/client'
import { mergeAramaicCorpusRows } from '@/lib/services/occurrence-merge'

type BhsaRow = Record<string, any> & {
  book: string
  chapter: number
  verse: number
  word_index?: number | null
}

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
  /**
   * `backfill` marks a word the Aramaic table does not store, restored from
   * `hebrew_occurrences`; its BHSA data and lexicon are the Hebrew table's.
   */
  origin: 'primary' | 'backfill'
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

  // One verse can return at most `limit` rows in the final list, so a source
  // that contributes a row to that list must be inside its own first `limit`
  // rows. Fetching one page per table is therefore enough to merge and slice
  // without losing a hit; the extra allowance covers the rows the union drops
  // (unpositioned duplicates) and rows it relabels.
  const page = limit + 12

  const [hebrewResult, aramaicResult] = await Promise.all([
    supabase
      .from('hebrew_occurrences')
      .select(
        `id,
         passage,
         book,
         chapter,
         verse,
         word_index,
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
      .limit(page),
    supabase
      .from('aramaic_occurrences')
      .select(
        `id,
         passage,
         book,
         chapter,
         verse,
         word_index,
         form,
         context_window,
         bhsa_clause_domains,
         bhsa_clause_relations,
         bhsa_phrase_functions,
         aramaic_words!inner(strongs_number)`
      )
      .eq('aramaic_words.strongs_number', strongsNumber)
      .neq('bhsa_clause_domains', null)
      // The 7 legacy unpositioned rows duplicate a positioned word and would
      // appear twice in the explorer.
      .not('word_index', 'is', null)
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .limit(page),
  ])

  if (hebrewResult.error) {
    console.error('Failed to fetch BHSA discourse data (Hebrew):', hebrewResult.error)
  }
  if (aramaicResult.error) {
    console.error('Failed to fetch BHSA discourse data (Aramaic):', aramaicResult.error)
  }

  // `hebrew_occurrences` also holds the Aramaic verses, so both queries see
  // the same positions there. Merge by verse and `word_index`: the Aramaic row
  // wins where it exists (it has the Aramaic lexicon/BHSA row), and the Hebrew
  // row fills the 525 positions the Aramaic table never stored. Rows in
  // Hebrew-only verses pass through as primary.
  const merged = mergeAramaicCorpusRows(
    (aramaicResult.data || []) as BhsaRow[],
    (hebrewResult.data || []) as BhsaRow[],
  )
    .sort(
      (left, right) =>
        left.row.book.localeCompare(right.row.book) ||
        Number(left.row.chapter) - Number(right.row.chapter) ||
        Number(left.row.verse) - Number(right.row.verse) ||
        left.position - right.position,
    )
    .slice(0, limit)

  return merged.map((entry): BHSADiscourseOccurrence => {
    const item = entry.row
    return {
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
      // Label the table the row came from. A backfilled word in an Aramaic
      // verse is honestly a Hebrew-lexicon row, and the explorer shows that
      // rather than hiding it.
      language: entry.verseLanguage === 'aramaic' && entry.origin === 'primary' ? 'aramaic' : 'hebrew',
      origin: entry.origin,
    }
  })
}

