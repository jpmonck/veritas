import { cache } from 'react'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ERA_LABELS, ERA_ORDER } from '@/lib/library/eras'
import { slugify } from '@/lib/library/paths'
import { proseFromStoredText } from '@/lib/library/prose'

/**
 * Rows with `prose_length = 0` are an importer's stored appendix (Indexes,
 * References, `file:///` link lists), not a section of the work: the reader
 * must not count or open them. `prose_length is null` is the normal case and a
 * positive value is a chunk whose tail was furniture. Keeping this as a query
 * predicate leaves the stored rows intact and reversible.
 */
const READABLE_PROSE = 'prose_length.is.null,prose_length.gt.0'

// The era list is shared with the library shelf, so the two surfaces cannot
// order or label a shelf differently.
export { ERA_LABELS, ERA_ORDER }

export interface WorkSummary {
  author: string
  title: string
  authorSlug: string
  workSlug: string
  era: string
  century: number
  authorDates: string | null
  sections: number
}

export interface SectionSummary {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  excerpt: string | null
  label: string
}

export interface WorkIndex {
  work: WorkSummary
  sections: SectionSummary[]
  isSectioned: boolean
  sourceEdition: string
  sourceUrl: string
  translator: string
  publicDomain: boolean
}

export interface SectionLink {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  label: string
}

export interface SectionDetail {
  work: WorkSummary
  authorDates: string | null
  translator: string
  sourceEdition: string
  sourceUrl: string
  publicDomain: boolean
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  heading: string
  /**
   * An NPNF-style chapter summary printed after `Chapter N.--`. It is the
   * source's words, kept apart from the body so the reading page can set it as
   * a rubric rather than as the first paragraph of the argument.
   */
  lead: string | null
  paragraphs: string[]
  /** Every section in this work's current book, for the in-page navigator. */
  bookSections: SectionLink[]
  isSectioned: boolean
  position: number
  total: number
  previous: SectionLink | null
  next: SectionLink | null
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

/**
 * PostgREST rows arrive untyped through this client; every field is read with a
 * narrowing helper rather than a cast, so a schema rename becomes an empty cell
 * instead of an exception in the reader.
 */
type TextRow = Record<string, unknown>

/**
 * PostgREST caps a response at the project's max-rows setting (1,000 here), so
 * a single `.limit(2000)` does not fetch 2,000 rows. Page explicitly until a
 * short page arrives; the cap is a guard against a runaway loop, not a limit on
 * the corpus.
 */
const PAGE_SIZE = 1000
const MAX_PAGES = 50

async function collectRows(
  fetchPage: (from: number, to: number) => PromiseLike<{
    data: unknown[] | null
    error: { message: string } | null
  }>,
): Promise<{ rows: TextRow[]; error: string | null }> {
  const rows: TextRow[] = []
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const from = page * PAGE_SIZE
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1)
    if (error) return { rows: [], error: error.message }
    const batch = (data ?? []) as TextRow[]
    rows.push(...batch)
    if (batch.length < PAGE_SIZE) break
  }
  return { rows, error: null }
}

export function sectionLabel(workTitle: string, bookNumber: number, chapterNumber: number, isSectioned: boolean): string {
  if (!isSectioned) return `Part ${bookNumber}`
  if (chapterNumber === 0) {
    if (/proslog/i.test(workTitle)) return 'Preface'
    if (/^On the Trinity$/i.test(workTitle)) return `Book ${bookNumber} — Argument`
    return `Book ${bookNumber} — Introduction`
  }
  if (/homil/i.test(workTitle)) return `Homily ${chapterNumber}`
  if (workTitle === 'Sinners in the Hands of an Angry God') {
    if (chapterNumber === 1) return 'Sermon'
    if (chapterNumber === 2) return 'Application'
  }
  return `Chapter ${chapterNumber}`
}

/**
 * The stored first paragraph is the source's own heading. NPNF prints the
 * Trinity's chapter headings as "Chapter 1.--<a paragraph-long summary>"; using
 * that whole paragraph as `<h1>` makes the page unreadable. Split the ordinal
 * from the summary and keep both, rather than truncating the source.
 */
function splitStoredHeading(value: string): { heading: string; lead: string | null } {
  const match = /^(Chapter \d+)\.--\s*([\s\S]+)$/.exec(value)
  if (match) return { heading: match[1], lead: match[2].trim() }
  return { heading: value, lead: null }
}

/**
 * Distinct works in `historical_texts`, with a section count.
 *
 * The table is small (under 2,000 current rows today), so grouping in the server
 * is cheaper than a second round trip per work and keeps this reader independent
 * of any stored slug column. A future larger corpus should move this to a
 * materialised view; until then the paged read is bounded by MAX_PAGES.
 */
export const listWorks = cache(async (): Promise<{ works: WorkSummary[]; error: string | null }> => {
  const supabase = await createServerSupabaseClient()
  if (!supabase) return { works: [], error: 'The historical-text library is not configured.' }

  const { rows: data, error: queryError } = await collectRows((from, to) =>
    supabase
      .from('historical_texts')
      .select('author, work_title, era, century, author_dates')
      // Rows written before the provenance migration have no import_key and
      // duplicate the imported copy exactly; showing both would double a work's
      // section count and point two index links at one URL.
      .not('import_key', 'is', null)
      // Stored appendix rows are not sections; see READABLE_PROSE.
      .or(READABLE_PROSE)
      .order('author')
      .order('work_title')
      // A stable tie-breaker: rows within one work are identical on the first
      // two keys, and `.range()` paging must not reorder them between pages.
      .order('id')
      .range(from, to),
  )

  if (queryError) return { works: [], error: queryError }

  const grouped = new Map<string, WorkSummary>()
  for (const row of data) {
    const author = String(row.author ?? '').trim()
    const title = String(row.work_title ?? '').trim()
    if (!author || !title) continue
    const key = `${author}\u001f${title}`
    const existing = grouped.get(key)
    if (existing) {
      existing.sections += 1
      continue
    }
    grouped.set(key, {
      author,
      title,
      authorSlug: slugify(author),
      workSlug: slugify(title),
      era: String(row.era ?? ''),
      century: asNumber(row.century),
      authorDates: typeof row.author_dates === 'string' && row.author_dates.trim() ? row.author_dates : null,
      sections: 1,
    })
  }

  const works = [...grouped.values()].sort((a, b) => {
    const eraA = ERA_ORDER.indexOf(a.era as (typeof ERA_ORDER)[number])
    const eraB = ERA_ORDER.indexOf(b.era as (typeof ERA_ORDER)[number])
    if (eraA !== eraB) return eraA - eraB
    if (a.author !== b.author) return a.author.localeCompare(b.author)
    return a.title.localeCompare(b.title)
  })

  return { works, error: null }
})

export async function resolveWork(authorSlug: string, workSlug: string): Promise<WorkSummary | null> {
  const { works } = await listWorks()
  return works.find((work) => work.authorSlug === authorSlug && work.workSlug === workSlug) ?? null
}

export const getWorkIndex = cache(async (authorSlug: string, workSlug: string): Promise<WorkIndex | null> => {
  const work = await resolveWork(authorSlug, workSlug)
  if (!work) return null

  const supabase = await createServerSupabaseClient()
  if (!supabase) return null

  const { rows: data, error } = await collectRows((from, to) =>
    supabase
      .from('historical_texts')
      .select('book_number, chapter_number, section_number, excerpt, source_edition, source_url, translator, public_domain')
      .eq('author', work.author)
      .eq('work_title', work.title)
      .not('import_key', 'is', null)
      .or(READABLE_PROSE)
      .order('book_number')
      .order('chapter_number')
      .order('section_number')
      .range(from, to),
  )

  if (error) return null

  const rows = data
  const isSectioned = rows.some((row) => asNumber(row.chapter_number) > 0)
  const sections: SectionSummary[] = rows.map((row) => {
    const bookNumber = asNumber(row.book_number, 1)
    const chapterNumber = asNumber(row.chapter_number)
    return {
      bookNumber,
      chapterNumber,
      sectionNumber: asNumber(row.section_number),
      excerpt: typeof row.excerpt === 'string' ? row.excerpt : null,
      label: sectionLabel(work.title, bookNumber, chapterNumber, isSectioned),
    }
  })

  return {
    work,
    sections,
    isSectioned,
    sourceEdition: String(rows[0]?.source_edition ?? ''),
    sourceUrl: String(rows[0]?.source_url ?? ''),
    translator: String(rows[0]?.translator ?? 'not stated in source'),
    publicDomain: rows[0]?.public_domain === true,
  }
})

export const getSection = cache(
  async (
    authorSlug: string,
    workSlug: string,
    bookNumber: number,
    chapterNumber: number,
  ): Promise<SectionDetail | null> => {
    const work = await resolveWork(authorSlug, workSlug)
    if (!work) return null

    const supabase = await createServerSupabaseClient()
    if (!supabase) return null

    const keysQuery = await collectRows((from, to) =>
      supabase
        .from('historical_texts')
        .select('book_number, chapter_number, section_number')
        .eq('author', work.author)
        .eq('work_title', work.title)
        .not('import_key', 'is', null)
        .or(READABLE_PROSE)
        .order('book_number')
        .order('chapter_number')
        .order('section_number')
        .range(from, to),
    )

    if (keysQuery.error) return null
    const keys = keysQuery.rows
    const isSectioned = keys.some((row) => asNumber(row.chapter_number) > 0)

    const index = keys.findIndex(
      (row) => asNumber(row.book_number, 1) === bookNumber && asNumber(row.chapter_number) === chapterNumber,
    )
    if (index < 0) return null

    const { data, error } = await supabase
      .from('historical_texts')
      .select(
        'author_dates, full_text, prose_length, translator, source_edition, source_url, public_domain, book_number, chapter_number, section_number',
      )
      .eq('author', work.author)
      .eq('work_title', work.title)
      .not('import_key', 'is', null)
      .or(READABLE_PROSE)
      .eq('book_number', bookNumber)
      .eq('chapter_number', chapterNumber)
      .order('section_number')
      .limit(1)

    if (error) return null
    const row = ((data ?? []) as TextRow[])[0]
    if (!row) return null

    const storedText = proseFromStoredText(
      String(row.full_text ?? ''),
      row.prose_length,
    )
    const fullText = storedText.replace(/\r\n?/g, '\n').trim()
    const rawParagraphs = fullText
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((paragraph) => paragraph.length > 0)

    let heading = sectionLabel(work.title, bookNumber, chapterNumber, isSectioned)
    let lead: string | null = null
    let paragraphs = rawParagraphs
    // Section rows store the source's own heading as the first paragraph. Keep
    // it as the page heading and render only the body beneath it.
    if (isSectioned && rawParagraphs.length > 1) {
      const stored = splitStoredHeading(rawParagraphs[0])
      heading = stored.heading
      lead = stored.lead
      paragraphs = rawParagraphs.slice(1)
    }

    // The navigator lists this book, not the whole work: the Trinity's Book 1
    // has 29 entries while the Summa stores one section per book, so a
    // book-scoped list is useful in both cases and never becomes 819 links.
    const bookSections: SectionLink[] = keys
      .filter((key) => asNumber(key.book_number, 1) === bookNumber)
      .map((key) => ({
        bookNumber: asNumber(key.book_number, 1),
        chapterNumber: asNumber(key.chapter_number),
        sectionNumber: asNumber(key.section_number),
        label: sectionLabel(
          work.title,
          asNumber(key.book_number, 1),
          asNumber(key.chapter_number),
          isSectioned,
        ),
      }))

    const link = (rowIndex: number): SectionLink | null => {
      const neighbour = keys[rowIndex]
      if (!neighbour) return null
      const neighbourBook = asNumber(neighbour.book_number, 1)
      const neighbourChapter = asNumber(neighbour.chapter_number)
      return {
        bookNumber: neighbourBook,
        chapterNumber: neighbourChapter,
        sectionNumber: asNumber(neighbour.section_number),
        label: sectionLabel(work.title, neighbourBook, neighbourChapter, isSectioned),
      }
    }

    return {
      work,
      authorDates: typeof row.author_dates === 'string' ? row.author_dates : null,
      translator: String(row.translator ?? 'not stated in source'),
      sourceEdition: String(row.source_edition ?? ''),
      sourceUrl: String(row.source_url ?? ''),
      publicDomain: row.public_domain === true,
      bookNumber: asNumber(row.book_number, bookNumber),
      chapterNumber: asNumber(row.chapter_number, chapterNumber),
      sectionNumber: asNumber(row.section_number),
      heading,
      lead,
      paragraphs,
      bookSections,
      isSectioned,
      position: index + 1,
      total: keys.length,
      previous: link(index - 1),
      next: link(index + 1),
    }
  },
)
