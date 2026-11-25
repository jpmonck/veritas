import { cache } from 'react'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ERA_LABELS, ERA_ORDER } from '@/lib/library/eras'
import { isOriginalEnglish } from '@/lib/library/catalog'
import {
  chapterHeading,
  cleanHeadingText,
  MAX_DISPLAY_HEADING,
  openingCaption,
  openingHeading,
  openingKinds,
  openingLabel,
} from '@/lib/library/headings'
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
  /**
   * The honest label when this row is printed front matter ("Preface",
   * "Dedication", "Front Matter") rather than a numbered unit, else null. The
   * label above already carries the same words; this is the flag the reader
   * uses to avoid calling a title page "Section 1 of 22".
   */
  frontMatter: string | null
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
  /** The source's own first paragraph, cleaned for display ("Chapter I.--…" → "Chapter 1"). */
  heading: string
  /**
   * The honest label when this row is front matter ("Preface", "Front Matter"),
   * else null. Titles and the reader's position line use it instead of
   * "Section 1 of 22", which is the wrong vocabulary for a title page.
   */
  frontMatter: string | null
  /**
   * An NPNF-style chapter summary printed after `Chapter N.--`. It is the
   * source's words, kept apart from the body so the reading page can set it as
   * a rubric rather than as the first paragraph of the argument.
   */
  lead: string | null
  paragraphs: string[]
  /** Every section in this work's current book, for the in-page navigator. */
  bookSections: SectionLink[]
  /** The navigator's group heading ("Chapters in Book 2"), in the work's own vocabulary. */
  navigatorLabel: string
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
    if (chapterNumber === 0) return `Part ${bookNumber}`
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
  // Edwards prints Parts and Sections, not Books and Chapters; the stored
  // book_number is the Part and chapter_number is the Section.
  if (workTitle === 'Freedom of the Will') return `Part ${bookNumber}, Section ${chapterNumber}`
  // Gregory's four Parts each restart their chapter numbering.
  if (/^Pastoral Rule$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Part ${bookNumber}` : `Chapter ${chapterNumber}`
  }
  // Edwards' treatise is printed in three Parts; Part I has no stored chapter
  // rows, so its opening row is the Part.
  if (/^Religious Affections$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Part ${bookNumber}` : `Chapter ${chapterNumber}`
  }
  // The Institutes' Book VI is not translated in this edition: its only row is
  // Gibson's note that the book is omitted, so it must not read "Introduction".
  if (/^The Institutes$/i.test(workTitle) && chapterNumber === 0) {
    return bookNumber === 6 ? 'Book 6 — Omitted' : `Book ${bookNumber} — Introduction`
  }
  // Cassian's Conferences are grouped by printed Part; the unit is a Conference.
  if (/^The Conferences$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Part ${bookNumber}` : `Conference ${chapterNumber}`
  }
  // Cyril's first row is the Procatechesis; the rest are the printed Lectures.
  if (/^The Catechetical Lectures$/i.test(workTitle)) {
    return chapterNumber === 0 ? 'Procatechesis' : `Lecture ${chapterNumber}`
  }
  // Calvin's Psalm commentary stores the Psalm as the chapter number.
  if (/^Commentary on the Book of Psalms$/i.test(workTitle)) {
    return chapterNumber === 0 ? `Book ${bookNumber} — Introduction` : `Psalm ${chapterNumber}`
  }
  // The Apostolic Constitutions' stored unit is the printed `Sec. I.--`
  // division, not the numbered paragraph the tradition cites as a chapter. A
  // book whose title page CCEL prints before `Sec. I.` gets one chapter-0 row
  // that is that title page, so it is the Book itself, not an "Introduction".
  if (/^The Apostolic Constitutions$/.test(workTitle)) {
    return chapterNumber === 0 ? `Book ${bookNumber}` : `Section ${chapterNumber}`
  }
  // Severus' Life opens with the Preface to Desiderius before Chapter I.
  if (/^The Life of St\. Martin$/i.test(workTitle)) return chapterNumber === 0 ? 'Preface' : `Chapter ${chapterNumber}`
  // The Dialogues' book is a printed Dialogue, and each restarts at Chapter I.
  if (/^Dialogues of Sulpitius Severus$/.test(workTitle)) {
    return chapterNumber === 0 ? `Dialogue ${bookNumber}` : `Chapter ${chapterNumber}`
  }
  // King James's Daemonologie prints three books, but only Book I has a
  // chapter-0 row: the author's Preface. Books II and III open with their own
  // title page and argument inside Chapter I, so there is no Argument row to
  // name.
  if (/^Daemonologie$/i.test(workTitle)) {
    return chapterNumber === 0 ? 'Preface' : `Chapter ${chapterNumber}`
  }
  // The 1693 title page of the Wonders is the opening row; the work prints no
  // book divisions, only one continuous sequence of chapters.
  if (/^The Wonders of the Invisible World$/i.test(workTitle)) {
    return chapterNumber === 0 ? 'Front Matter' : `Chapter ${chapterNumber}`
  }
  // The Malleus prints Parts and Questions, not Books and Chapters. Part III's
  // chapter-0 row is its unnumbered General Introduction, which the edition
  // prints before QUESTION I; calling it "Part 3" would hide the unit.
  if (/^Malleus Maleficarum$/i.test(workTitle)) {
    if (bookNumber === 3 && chapterNumber === 0) return 'General Introduction'
    return chapterNumber === 0 ? `Part ${bookNumber}` : `Question ${chapterNumber}`
  }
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
  // The Parker Dionysius prints CAPUT chapters with Roman numerals; the edition
  // never says "Chapter", so the address must not either.
  if (/^(?:The Heavenly|The Ecclesiastical) Hierarchy$/.test(workTitle)) return `Caput ${chapterNumber}`
  return `Chapter ${chapterNumber}`
}

/**
 * The heading for a work index's group of rows (`bookNumber`). Most works store
 * a printed Book at this level; Taylor stores a Chapter, Pascal a Section, and
 * Wesley one of the five printed series. The fallback keeps every other work on
 * the vocabulary the library already uses.
 */
export function partLabel(
  workTitle: string,
  bookNumber: number,
  range?: { from: number; to: number },
): string {
  if (/^Pensées$/i.test(workTitle)) return `Section ${bookNumber}`
  if (/^Summa Theologica$/i.test(workTitle)) return `Part ${bookNumber}`
  if (/^Holy Living$/i.test(workTitle)) return `Chapter ${bookNumber}`
  if (workTitle === 'Sermons on Several Occasions') {
    const series = ['First', 'Second', 'Third', 'Fourth', 'Fifth'][bookNumber - 1]
    return series ? `${series} Series` : `Series ${bookNumber}`
  }
  // Edwards prints Parts, Gregory Parts, Athanasius Discourses; none of them
  // prints a Book, so the group heading must not claim one.
  if (workTitle === 'The Conferences') return `Part ${bookNumber}`
  if (workTitle === 'Freedom of the Will') return `Part ${bookNumber}`
  if (/^Pastoral Rule$/i.test(workTitle)) return `Part ${bookNumber}`
  if (/^Religious Affections$/i.test(workTitle)) return `Part ${bookNumber}`
  if (/^Four Discourses Against the Arians$/i.test(workTitle)) return `Discourse ${bookNumber}`
  if (/^Commentary on Romans$/i.test(workTitle) && bookNumber === 2) return "Calvin's Version"
  // Each volume of Anderson's Calvin/Psalms holds a continuous run of Psalms;
  // the group heading says which, so the index is a map of the Psalter.
  if (/^Commentary on the Book of Psalms$/i.test(workTitle) && range) {
    return `Psalms ${range.from}–${range.to}`
  }
  if (/^The Apostolic Constitutions$/.test(workTitle)) return `Book ${bookNumber}`
  if (/^Dialogues of Sulpitius Severus$/.test(workTitle)) return `Dialogue ${bookNumber}`
  // The Malleus groups its 55 Questions into three printed Parts.
  if (/^Malleus Maleficarum$/i.test(workTitle)) return `Part ${bookNumber}`
  return `Book ${bookNumber}`
}

/**
 * The in-page navigator's group heading ("Chapters in Book 2", "Pensées in
 * Section 3"). The navigator lists one book's rows, so naming the work's own
 * vocabulary matters: a Pensée is not a chapter, and a single-book work has no
 * Book 2 to be "in".
 */
export function navigatorGroupLabel(
  workTitle: string,
  bookNumber: number,
  input: {
    isSectioned: boolean
    hasArticles: boolean
    multiBook: boolean
    range?: { from: number; to: number }
  },
): string {
  if (!input.isSectioned) return 'Parts'
  if (input.hasArticles) return `Questions in Part ${bookNumber}`
  if (/^Pensées$/i.test(workTitle)) return `Pensées in Section ${bookNumber}`
  if (/^Holy Living$/i.test(workTitle)) return `Sections in Chapter ${bookNumber}`
  if (workTitle === 'Sermons on Several Occasions') {
    return `Sermons in the ${partLabel(workTitle, bookNumber)}`
  }
  if (/^Life of Antony$/i.test(workTitle)) return 'Sections'
  if (workTitle === 'Freedom of the Will') return `Sections in Part ${bookNumber}`
  if (/^Commentary on the Book of Psalms$/i.test(workTitle) && input.range) {
    return `Psalms ${input.range.from}–${input.range.to}`
  }

  let noun = 'Chapters'
  if (workTitle === 'The Epistles of Cyprian') noun = 'Epistles'
  else if (workTitle === 'The Treatises of Cyprian') noun = 'Treatises'
  else if (/homil/i.test(workTitle)) noun = 'Homilies'
  else if (/^Four Discourses Against the Arians$/i.test(workTitle)) noun = 'Discourses'
  else if (/^(?:The Heavenly|The Ecclesiastical) Hierarchy$/.test(workTitle)) noun = 'Caputs'
  else if (workTitle === 'The Conferences') noun = 'Conferences'
  else if (workTitle === 'The Catechetical Lectures') noun = 'Lectures'
  else if (workTitle === 'The Apostolic Constitutions') noun = 'Sections'
  else if (/^Malleus Maleficarum$/i.test(workTitle)) noun = 'Questions'

  // A single-book work has no Book 2 to be "in"; the navigator is simply "Homilies".
  if (!input.multiBook) return noun
  return `${noun} in ${partLabel(workTitle, bookNumber, input.range)}`
}

/**
 * The source's own heading paragraph, as `full_text` stores it at the top.
 * Question titles and article headings ("Whether …?") are both stored this
 * way, so the index and the article list can quote the source instead of an
 * ordinal alone.
 */
export function storedTitle(excerpt: string | null | undefined): string | null {
  const raw = titleFromExcerpt(excerpt)
  if (!raw) return null
  // The stored first line is usually the printed title, but it can carry the
  // extraction marks the reader cleans off an `<h1>` (a trailing `[436]`, an
  // italic `_Of the burial…_`). A paragraph, or anything that cleans to
  // nothing, is not a title for the index; the label stands in.
  const cleaned = cleanHeadingText(raw)
  if (!cleaned || cleaned.length > MAX_DISPLAY_HEADING) return null
  return cleaned
}

/** The paragraphs of a stored excerpt, split the way the reader splits `full_text`. */
function excerptParagraphs(excerpt: string | null | undefined): string[] {
  if (typeof excerpt !== 'string') return []
  return excerpt
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0)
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
 * The honest label for a work's opening row.
 *
 * A `chapter_number = 0` row is the book's or part's own opening page. In the
 * works imported from CCEL and Gutenberg it is also where the edition's front
 * matter lives: the title page, a translator's preface, a dedication. Naming
 * that row "Book 1 — Introduction" (or, worse, printing its first line as the
 * page title) hid what it is. The kinds are read off the row's own lines, never
 * inferred from the work or its date.
 */
function openingLabelFor(
  work: WorkSummary,
  bookNumber: number,
  paragraphs: readonly string[],
  isSectioned: boolean,
  hasArticles: boolean,
): { label: string; frontMatter: string | null } {
  const fallback = sectionLabel(work.title, bookNumber, 0, isSectioned, hasArticles)
  // A flat, chunked work's `book_number` is a chunk ordinal, not a book: its
  // rows are not openings and must not be labelled as front matter.
  if (!isSectioned) return { label: fallback, frontMatter: null }
  const kinds = openingKinds({
    workTitle: work.title,
    author: work.author,
    paragraphs,
  })
  if (kinds.length === 0) return { label: fallback, frontMatter: null }
  const titlePage = kinds.includes('title-page')
  const named = kinds.filter((kind) => kind !== 'title-page')
  // A generic "Book 1 — Introduction" says nothing; a specific label the work
  // already has ("Calvin's Version", "Preface and Argument") is better than
  // "Front Matter" when the row is only a title page plus that label's content.
  // A structural label ("Book 1", "Part 2 — opening") names the container, not
  // the row's own content, so a title page under it reads as Front Matter.
  const genericFallback = /^(?:(?:Book|Part|Section|Chapter) \d+(?: — (?:Introduction|opening))?)$/.test(
    fallback,
  )
  const caption = openingCaption(kinds)
  if (titlePage && !genericFallback) {
    return { label: fallback, frontMatter: caption ?? fallback }
  }
  const label = openingLabel(kinds, fallback)
  return { label, frontMatter: caption ?? label }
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
    if (chapterNumber === 0) {
      const opening = openingLabelFor(
        work,
        bookNumber,
        excerptParagraphs(excerpt),
        isSectioned,
        hasArticles,
      )
      return {
        bookNumber,
        chapterNumber,
        sectionNumber: asNumber(row.section_number),
        // A title page's own text is not a preview of the work; the label is
        // the honest line under it. A numbered part's opening row stays the
        // best source of the part's printed title ("Thoughts on Mind and on
        // Style"), which the index uses as the group's subtitle.
        excerpt: opening.frontMatter ? null : readableExcerpt(excerpt),
        label: opening.label,
        title: (() => {
          if (!isSectioned || opening.frontMatter) return null
          const derived = openingHeading(excerptParagraphs(excerpt), opening.label).heading
          return derived && derived !== opening.label ? derived : null
        })(),
        frontMatter: opening.frontMatter,
      }
    }
    return {
      bookNumber,
      chapterNumber,
      sectionNumber: asNumber(row.section_number),
      excerpt: readableExcerpt(excerpt),
      label: sectionLabel(work.title, bookNumber, chapterNumber, isSectioned, hasArticles),
      // A flat, chunked work has no printed headings: its first paragraph is
      // prose cut mid-line ("THE", "Notes:"), so the label is the honest line.
      title: isSectioned ? storedTitle(excerpt) : null,
      frontMatter: null,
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
    const multiBook = new Set(keys.map((row) => asNumber(row.book_number, 1))).size > 1

    // The opening rows' own printed lines, fetched once. They are few (one per
    // book) and they are what lets Previous/Next say "Preface" instead of
    // "Book 1 — Introduction". A failure here falls back to the plain label.
    const openingLabels = new Map<string, string>()
    const openingFrontMatter = new Map<string, string>()
    if (isSectioned) {
      const openingRows = await collectRows((from, to) =>
        supabase
          .from('historical_texts')
          .select('book_number, chapter_number, section_number, excerpt')
          .eq('author', work.author)
          .eq('work_title', work.title)
          .not('import_key', 'is', null)
          .or(READABLE_PROSE)
          .eq('chapter_number', 0)
          .order('book_number')
          .order('section_number')
          .range(from, to),
      )
      for (const opening of openingRows.rows) {
        const book = asNumber(opening.book_number, 1)
        const section = asNumber(opening.section_number)
        const openingLabel = openingLabelFor(
          work,
          book,
          excerptParagraphs(typeof opening.excerpt === 'string' ? opening.excerpt : null),
          isSectioned,
          hasArticles,
        )
        openingLabels.set(`${book}:${section}`, openingLabel.label)
        if (openingLabel.frontMatter) openingFrontMatter.set(`${book}:${section}`, openingLabel.frontMatter)
      }
    }

    const labelFor = (row: TextRow): string => {
      const section = asNumber(row.section_number)
      // An article row is addressed as "Article N", not by repeating its
      // parent Question, so Previous/Next read the row the link opens.
      if (hasArticles && section > 0) return `Article ${section}`
      const book = asNumber(row.book_number, 1)
      const chapter = asNumber(row.chapter_number)
      if (chapter === 0) {
        const opening = openingLabels.get(`${book}:${section}`)
        if (opening) return opening
      }
      return sectionLabel(work.title, book, chapter, isSectioned, hasArticles)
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

    let heading = labelFor(row)
    if (hasArticles && sectionNumber > 0) heading = `Article ${sectionNumber}`
    let lead: string | null = null
    let paragraphs = rawParagraphs
    let frontMatter: string | null = null
    // Section rows store the source's own heading as the first paragraph. Keep
    // it as the page heading and render only the body beneath it. A heading is
    // only derived from a first paragraph when there is a body to render after
    // it, so a one-paragraph row is never emptied.
    if (isSectioned && rawParagraphs.length > 1) {
      const openingKey = `${bookNumber}:${sectionNumber}`
      const openingCaption =
        chapterNumber === 0 ? openingFrontMatter.get(openingKey) ?? null : null
      if (openingCaption) {
        // The label names the row ("Front Matter", "Preface", "Calvin's
        // Version") and the caption says what the row holds ("Title page,
        // preface"); the stored paragraphs are the edition's own front matter,
        // rendered as printed.
        heading = openingLabels.get(openingKey) ?? heading
        frontMatter = openingCaption
      } else {
        // A work that prints a bare number before every paragraph of continuous
        // prose (the Life of Antony) has no headings to promote: its first
        // paragraph is a sentence that happens to be short, and promoting it
        // printed a fragment as the page title. The label is the honest `<h1>`.
        const flatProse = chapterNumber > 0 && /^Section \d+$/.test(heading)
        if (flatProse) {
          lead = null
          paragraphs = rawParagraphs
        } else {
          const derived =
            chapterNumber === 0
              ? openingHeading(rawParagraphs, heading)
              : chapterHeading(rawParagraphs, heading)
          heading = derived.heading
          lead = derived.lead
          paragraphs = derived.body
        }
      }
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
      const first = candidateParagraphs[0]?.replace(/\s+/g, ' ').trim() ?? ''
      const title = first ? cleanHeadingText(first) : ''
      return {
        ...key(candidate),
        heading: title && title.length <= MAX_DISPLAY_HEADING ? title : null,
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

    const bookChapters = bookSections
      .map((section) => section.chapterNumber)
      .filter((chapter) => chapter > 0)
    const range =
      bookChapters.length > 0
        ? { from: Math.min(...bookChapters), to: Math.max(...bookChapters) }
        : undefined
    const navigatorLabel = navigatorGroupLabel(work.title, bookNumber, {
      isSectioned,
      hasArticles,
      multiBook,
      range,
    })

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
      frontMatter,
      lead,
      paragraphs,
      bookSections,
      navigatorLabel,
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
