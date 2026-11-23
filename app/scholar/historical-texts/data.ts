import { cache } from 'react'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ERA_LABELS, ERA_ORDER } from '@/lib/library/eras'
import { isOriginalEnglish } from '@/lib/library/catalog'
import { slugify } from '@/lib/library/paths'
import { proseFromStoredText, readableExcerpt, titleFromExcerpt } from '@/lib/library/prose'
import { translatorCredit, type TranslatorKind } from '@/lib/historical/provenance'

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
  /**
   * True when the work was composed in English. The reader uses it to present
   * an absent translator as "Original English" rather than as a sentinel; it is
   * a fact about the work, not an inference from the stored translator.
   */
  originalEnglish: boolean
}

export interface SectionSummary {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  excerpt: string | null
  label: string
  /**
   * The source's own heading paragraph (the first stored paragraph). A work
   * that prints its own question titles stores each one here, so the index can
   * show "Question 2 — The existence of God" instead of a bare ordinal.
   */
  title: string | null
}

export interface WorkIndex {
  work: WorkSummary
  sections: SectionSummary[]
  isSectioned: boolean
  /** True when the work stores article-level rows under its chapters. */
  hasArticles: boolean
  /** Every readable row, including article rows the index does not list. */
  totalSections: number
  /** Article-level rows, i.e. `totalSections - sections.length`. */
  articleSections: number
  sourceEdition: string
  sourceUrl: string
  /**
   * One entry per source volume that supplied a stored row, in book order.
   * A work assembled from two volumes (City of God's Dods Vol. I + Vol. II)
   * names both, so the source line cannot imply the first volume is the whole
   * work. Single-volume works have one entry.
   */
  editions: Array<{ edition: string; url: string }>
  translator: string
  /** Whether `translator` is a name, an English original, or genuinely unstated. */
  translatorKind: TranslatorKind
  publicDomain: boolean
}

export interface SectionLink {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  label: string
  /** The source's own heading for this row, when the row stores one. */
  heading?: string | null
}

export interface SectionDetail {
  work: WorkSummary
  authorDates: string | null
  translator: string
  /** Whether `translator` is a name, an English original, or genuinely unstated. */
  translatorKind: TranslatorKind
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
  /** Every row of this chapter, including this one: articles when the work has them. */
  chapterSections: SectionLink[]
  /** True when this chapter stores article-level rows under it. */
  hasArticles: boolean
  isSectioned: boolean
  position: number
  total: number
  previous: SectionLink | null
  next: SectionLink | null
  /** The previous/next chapter (question), ignoring the articles inside one. */
  previousChapter: SectionLink | null
  nextChapter: SectionLink | null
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

export function sectionLabel(
  workTitle: string,
  bookNumber: number,
  chapterNumber: number,
  isSectioned: boolean,
  hasArticles = false,
): string {
  // The Soliloquies print two books and no chapters; the book is the section.
  if (/^Soliloquies$/i.test(workTitle)) return `Book ${bookNumber}`
  if (!isSectioned) return `Part ${bookNumber}`
  if (hasArticles) {
    if (chapterNumber === 0) return `Part ${bookNumber} — opening`
    return `Question ${chapterNumber}`
  }
  // Pascal's printed divisions are sections, and each thought's own number is
  // its address; "Chapter 923" would name the wrong unit.
  if (/^Pensées$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Section ${bookNumber}` : `Pensée ${chapterNumber}`
  }
  // Taylor prints four chapters, each divided into Roman sections; both
  // ordinals are needed to name a row, and the number alone would be ambiguous.
  if (/^Holy Living$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Chapter ${bookNumber}` : `Chapter ${bookNumber}, Section ${chapterNumber}`
  }
  // Wesley's chapter number is the printed sermon number, continuous across
  // the five series.
  if (workTitle === 'Sermons on Several Occasions') return `Sermon ${chapterNumber}`
  // The Life of Antony prints a bare number before every section; "Chapter 12"
  // would name a unit the edition does not use.
  if (workTitle === 'Life of Antony') return `Section ${chapterNumber}`
  if (chapterNumber === 0) {
    if (/proslog/i.test(workTitle)) return 'Preface'
    if (/^On the Trinity$/i.test(workTitle)) return `Book ${bookNumber} — Argument`
    if (/^Commentary on Romans$/i.test(workTitle)) {
      return bookNumber === 2 ? "Calvin's Version" : 'Preface and Argument'
    }
    // NPNF2-04 prints this work as four Discourses, and the fourth prints no
    // chapters; its one row is the Discourse itself, not a "Book" opening.
    if (/^Four Discourses Against the Arians$/i.test(workTitle)) return `Discourse ${bookNumber}`
    return `Book ${bookNumber} — Introduction`
  }
  if (/homil/i.test(workTitle)) return `Homily ${chapterNumber}`
  if (workTitle === 'The Epistles of Cyprian') return `Epistle ${chapterNumber}`
  if (workTitle === 'The Treatises of Cyprian') return `Treatise ${chapterNumber}`
  if (workTitle === 'Sinners in the Hands of an Angry God') {
    if (chapterNumber === 1) return 'Sermon'
    if (chapterNumber === 2) return 'Application'
  }
  return `Chapter ${chapterNumber}`
}

/**
 * The heading for a work index's group of rows (`bookNumber`). Most works store
 * a printed Book at this level; Taylor stores a Chapter, Pascal a Section, and
 * Wesley one of the five printed series. The fallback keeps every other work on
 * the vocabulary the library already uses.
 */
export function partLabel(workTitle: string, bookNumber: number): string {
  if (/^Pensées$/i.test(workTitle)) return `Section ${bookNumber}`
  if (/^Holy Living$/i.test(workTitle)) return `Chapter ${bookNumber}`
  if (workTitle === 'Sermons on Several Occasions') {
    const series = ['First', 'Second', 'Third', 'Fourth', 'Fifth'][bookNumber - 1]
    return series ? `${series} Series` : `Series ${bookNumber}`
  }
  return `Book ${bookNumber}`
}

/**
 * The source's own heading paragraph, as `full_text` stores it at the top.
 * Question titles and article headings ("Whether …?") are both stored this
 * way, so the index and the article list can quote the source instead of an
 * ordinal alone.
 */
export function storedTitle(excerpt: string | null | undefined): string | null {
  return titleFromExcerpt(excerpt)
}

/**
 * The level names a work's stored structure implies. Only a work that stores
 * article rows under its chapters is called a Part/Question/Article work; every
 * other work keeps the Book/Chapter vocabulary the library already uses.
 */
export function structureNames(hasArticles: boolean): { part: string; chapter: string; article: string } {
  return hasArticles
    ? { part: 'Part', chapter: 'Question', article: 'Article' }
    : { part: 'Book', chapter: 'Chapter', article: 'Section' }
}

/**
 * The stored first paragraph is the source's own heading. NPNF prints the
 * Trinity's chapter headings as "Chapter 1.--<a paragraph-long summary>"; using
 * that whole paragraph as `<h1>` makes the page unreadable. Split the ordinal
 * from the summary and keep both, rather than truncating the source.
 */
function splitStoredHeading(value: string): { heading: string; lead: string | null } {
  // NPNF prints the Trinity's chapters as `Chapter 1.--` and Athanasius'
  // Discourses as `Chapter I.--`; both are the source's own ordinal plus a
  // paragraph-long summary, so both split the same way.
  const match = /^(Chapter (?:\d+|[IVXLC]+))\.--\s*([\s\S]+)$/.exec(value)
  if (match) return { heading: match[1], lead: match[2].trim() }
  // A translator's bracketed note may follow a question or article heading
  // ("… (FOUR ARTICLES) [*There is no further mention …]"). The note is the
  // source's own words, so it moves to the rubric line rather than being cut.
  const note = /^([\s\S]+?)\s*\[\*([\s\S]+)\]$/.exec(value)
  if (note) return { heading: note[1].trim(), lead: `[*${note[2].trim()}]` }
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

  // One row per work from the database, not one row per section. The fallback
  // below pages through every readable row (about 9,400 rows, ten round trips)
  // and is kept so a deployment against a database without the function still
  // renders instead of failing the shelf.
  const indexed = await supabase.rpc('historical_work_index')
  if (!indexed.error && Array.isArray(indexed.data)) {
    const works = (indexed.data as Array<Record<string, unknown>>)
      .map((row): WorkSummary | null => {
        const author = String(row.author ?? '').trim()
        const title = String(row.work_title ?? '').trim()
        if (!author || !title) return null
        const sections = asNumber(
          typeof row.sections === 'string' ? Number(row.sections) : row.sections,
          Number.NaN,
        )
        if (!Number.isFinite(sections)) return null
        return {
          author,
          title,
          authorSlug: slugify(author),
          workSlug: slugify(title),
          era: String(row.era ?? ''),
          century: asNumber(row.century),
          authorDates: typeof row.author_dates === 'string' && row.author_dates.trim() ? row.author_dates : null,
          sections,
          originalEnglish: isOriginalEnglish(author, title),
        }
      })
      .filter((work): work is WorkSummary => work !== null)
    return { works: sortWorks(works), error: null }
  }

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
      originalEnglish: isOriginalEnglish(author, title),
    })
  }

  const works = sortWorks([...grouped.values()])

  return { works, error: null }
})

/** Era shelf order, then author, then title — shared by both list paths. */
function sortWorks(works: WorkSummary[]): WorkSummary[] {
  return works.sort((a, b) => {
    const eraA = ERA_ORDER.indexOf(a.era as (typeof ERA_ORDER)[number])
    const eraB = ERA_ORDER.indexOf(b.era as (typeof ERA_ORDER)[number])
    if (eraA !== eraB) return eraA - eraB
    if (a.author !== b.author) return a.author.localeCompare(b.author)
    return a.title.localeCompare(b.title)
  })
}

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
      // One entry per chapter. A work that stores articles under its chapters
      // would otherwise list every article here; the chapter page lists them.
      .eq('section_number', 0)
      .order('book_number')
      .order('chapter_number')
      .order('section_number')
      .range(from, to),
  )

  if (error) return null

  const { count: articleCount } = await supabase
    .from('historical_texts')
    .select('id', { count: 'exact', head: true })
    .eq('author', work.author)
    .eq('work_title', work.title)
    .not('import_key', 'is', null)
    .or(READABLE_PROSE)
    .gt('section_number', 0)

  const articleSections = articleCount ?? 0
  const hasArticles = articleSections > 0

  const rows = data
  const isSectioned = rows.some((row) => asNumber(row.chapter_number) > 0)
  const sections: SectionSummary[] = rows.map((row) => {
    const bookNumber = asNumber(row.book_number, 1)
    const chapterNumber = asNumber(row.chapter_number)
    const excerpt = typeof row.excerpt === 'string' ? row.excerpt : null
    return {
      bookNumber,
      chapterNumber,
      sectionNumber: asNumber(row.section_number),
      excerpt: readableExcerpt(excerpt),
      label: sectionLabel(work.title, bookNumber, chapterNumber, isSectioned, hasArticles),
      title: storedTitle(excerpt),
    }
  })

  const editions: Array<{ edition: string; url: string }> = []
  const seenEditions = new Set<string>()
  for (const row of rows) {
    const edition = typeof row.source_edition === 'string' ? row.source_edition.trim() : ''
    if (!edition || seenEditions.has(edition)) continue
    seenEditions.add(edition)
    editions.push({ edition, url: typeof row.source_url === 'string' ? row.source_url : '' })
  }

  const translator = translatorCredit(rows[0]?.translator, work.originalEnglish)

  return {
    work,
    sections,
    isSectioned,
    hasArticles,
    totalSections: sections.length + articleSections,
    articleSections,
    sourceEdition: String(rows[0]?.source_edition ?? ''),
    sourceUrl: String(rows[0]?.source_url ?? ''),
    editions,
    translator: translator.label,
    translatorKind: translator.kind,
    publicDomain: rows[0]?.public_domain === true,
  }
})

export const getSection = cache(
  async (
    authorSlug: string,
    workSlug: string,
    bookNumber: number,
    chapterNumber: number,
    sectionNumber = 0,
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
    const hasArticles = keys.some((row) => asNumber(row.section_number) > 0)

    const labelFor = (row: TextRow): string => {
      const section = asNumber(row.section_number)
      // An article row is addressed as "Article N", not by repeating its
      // parent Question, so Previous/Next read the row the link opens.
      if (hasArticles && section > 0) return `Article ${section}`
      return sectionLabel(
        work.title,
        asNumber(row.book_number, 1),
        asNumber(row.chapter_number),
        isSectioned,
        hasArticles,
      )
    }

    const key = (row: TextRow): SectionLink => ({
      bookNumber: asNumber(row.book_number, 1),
      chapterNumber: asNumber(row.chapter_number),
      sectionNumber: asNumber(row.section_number),
      label: labelFor(row),
    })

    // A chapter now holds more than one row when the source prints articles.
    // Section 0 is the chapter's own opening; an article is addressed by its
    // ordinal under the same book/chapter.
    const index = keys.findIndex(
      (row) =>
        asNumber(row.book_number, 1) === bookNumber &&
        asNumber(row.chapter_number) === chapterNumber &&
        asNumber(row.section_number) === sectionNumber,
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

    if (error) return null
    const chapterRows = (data ?? []) as TextRow[]
    const row = chapterRows.find((candidate) => asNumber(candidate.section_number) === sectionNumber)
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

    let heading = sectionLabel(work.title, bookNumber, chapterNumber, isSectioned, hasArticles)
    if (hasArticles && sectionNumber > 0) heading = `Article ${sectionNumber}`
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

    // Every row of this chapter, so a question page can list its articles and
    // an article page can offer the next one. The heading is the row's own
    // first paragraph, quoted as the source prints it.
    const chapterSections: SectionLink[] = chapterRows.map((candidate) => {
      const candidateParagraphs = proseFromStoredText(
        String(candidate.full_text ?? ''),
        candidate.prose_length,
      )
        .replace(/\r\n?/g, '\n')
        .trim()
        .split(/\n{2,}/)
      return {
        ...key(candidate),
        heading: titleFromExcerpt(candidateParagraphs[0]),
      }
    })

    // The navigator lists this book's chapters, not every article: the Summa's
    // First Part has 119 questions and 580 articles, and a question list stays
    // a usable map. Other works keep one row per chapter.
    const bookSections: SectionLink[] = keys
      .filter(
        (candidate) =>
          asNumber(candidate.book_number, 1) === bookNumber && asNumber(candidate.section_number) === 0,
      )
      .map(key)

    const link = (rowIndex: number): SectionLink | null => {
      const neighbour = keys[rowIndex]
      return neighbour ? key(neighbour) : null
    }

    const chapters = keys.filter(
      (candidate) => asNumber(candidate.chapter_number) > 0 && asNumber(candidate.section_number) === 0,
    )
    const chapterIndex = chapters.findIndex(
      (candidate) =>
        asNumber(candidate.book_number, 1) === bookNumber && asNumber(candidate.chapter_number) === chapterNumber,
    )

    const translator = translatorCredit(row.translator, work.originalEnglish)

    return {
      work,
      authorDates: typeof row.author_dates === 'string' ? row.author_dates : null,
      translator: translator.label,
      translatorKind: translator.kind,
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
      chapterSections,
      hasArticles,
      isSectioned,
      position: index + 1,
      total: keys.length,
      previous: link(index - 1),
      next: link(index + 1),
      previousChapter: chapterIndex > 0 ? key(chapters[chapterIndex - 1]) : null,
      nextChapter: chapterIndex >= 0 ? (chapters[chapterIndex + 1] ? key(chapters[chapterIndex + 1]) : null) : null,
    }
  },
)
