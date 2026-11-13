import { createClient } from '@/lib/supabase/client'

type BhsaUnionRow = Record<string, unknown>

interface BhsaDetail {
  clauseDomains: string[]
  clauseRelations: string[]
  phraseFunctions: string[]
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

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

/**
 * Read one page of the canonical union for a Strong's number.
 *
 * `aramaic_occurrence_union` decides which words exist and in what order: an
 * `aramaic_occurrences` row at a shared position, plus the Hebrew rows that
 * fill positions the partial table lacks. The BHSA columns are not exposed by
 * the view, so each word's discourse data is hydrated by the `occurrence_id`
 * the union returned — a detail lookup, not a second word list.
 */
async function loadBhsaPage(
  supabase: NonNullable<ReturnType<typeof createClient>>,
  strongsNumber: string,
  from: number,
  size: number,
): Promise<BhsaUnionRow[]> {
  const { data, error } = await supabase
    .from('aramaic_occurrence_union')
    .select(
      'book, chapter, verse, word_index, occurrence_id, source_table, origin, passage, form, context_window',
    )
    .eq('strongs_number', strongsNumber)
    // A word with no BHSA data is dropped below; excluding it here would need
    // the columns the view does not carry.
    .order('book', { ascending: true })
    .order('chapter', { ascending: true })
    .order('verse', { ascending: true })
    .order('word_index', { ascending: true })
    .range(from, from + size - 1)
    .returns<BhsaUnionRow[]>()

  if (error) {
    console.error('Failed to fetch BHSA discourse data (union):', error)
    return []
  }
  return data ?? []
}

async function loadBhsaDetails(
  supabase: NonNullable<ReturnType<typeof createClient>>,
  table: 'aramaic_occurrences' | 'hebrew_occurrences',
  ids: readonly string[],
): Promise<Map<string, BhsaDetail>> {
  const details = new Map<string, BhsaDetail>()
  if (ids.length === 0) return details

  const { data, error } = await supabase
    .from(table)
    .select('id, bhsa_clause_domains, bhsa_clause_relations, bhsa_phrase_functions')
    .in('id', [...ids])
    .returns<BhsaUnionRow[]>()
  if (error) {
    console.error(`Failed to fetch BHSA discourse details from ${table}:`, error)
    return details
  }

  for (const row of data ?? []) {
    const id = asText(row.id)
    if (!id) continue
    // The source tables' `bhsa_clause_domains is not null` filter used to
    // happen in SQL. Hydration is post hoc, so apply the same predicate here:
    // a row with no discourse field at all is not an explorer occurrence.
    if (row.bhsa_clause_domains === null || row.bhsa_clause_domains === undefined) continue
    details.set(id, {
      clauseDomains: asStringArray(row.bhsa_clause_domains),
      clauseRelations: asStringArray(row.bhsa_clause_relations),
      phraseFunctions: asStringArray(row.bhsa_phrase_functions),
    })
  }
  return details
}

export async function fetchBhsaDiscourseByStrongs(
  strongsNumber: string,
  { limit = 12 }: { limit?: number } = {},
): Promise<BHSADiscourseOccurrence[]> {
  const supabase = createClient()
  if (!supabase) {
    console.warn('Supabase client unavailable. BHSA discourse lookup skipped.')
    return []
  }

  const size = Math.max(limit * 4, 48)
  const occurrences: BHSADiscourseOccurrence[] = []
  let from = 0

  while (occurrences.length < limit) {
    const page = await loadBhsaPage(supabase, strongsNumber, from, size)
    if (page.length === 0) break
    from += page.length

    const aramaicIds = page
      .filter((row) => row.origin === 'primary')
      .map((row) => asText(row.occurrence_id))
      .filter((id) => id.length > 0)
    const hebrewIds = page
      .filter((row) => row.origin === 'backfill')
      .map((row) => asText(row.occurrence_id))
      .filter((id) => id.length > 0)

    const [aramaicDetails, hebrewDetails] = await Promise.all([
      loadBhsaDetails(supabase, 'aramaic_occurrences', aramaicIds),
      loadBhsaDetails(supabase, 'hebrew_occurrences', hebrewIds),
    ])

    for (const row of page) {
      const id = asText(row.occurrence_id)
      const detail =
        row.origin === 'backfill' ? hebrewDetails.get(id) : aramaicDetails.get(id)
      if (!id || !detail) continue
      occurrences.push({
        id,
        passage: asText(row.passage),
        book: asText(row.book),
        chapter: asNumber(row.chapter),
        verse: asNumber(row.verse),
        form: asText(row.form),
        contextWindow: asText(row.context_window) || null,
        clauseDomains: detail.clauseDomains,
        clauseRelations: detail.clauseRelations,
        phraseFunctions: detail.phraseFunctions,
        // Label the table the row came from. A backfilled word in an Aramaic
        // verse is honestly a Hebrew-lexicon row, and the explorer shows that
        // rather than hiding it.
        language: row.origin === 'backfill' ? 'hebrew' : 'aramaic',
        origin: row.origin === 'backfill' ? 'backfill' : 'primary',
      })
    }

    if (page.length < size) break
  }

  // Pages arrive in the union's book/chapter/verse/word_index order, so the
  // concatenation is already the explorer's order; re-sorting by form would
  // scramble the verse.
  return occurrences.slice(0, limit)
}
