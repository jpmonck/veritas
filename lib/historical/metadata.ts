import type { Metadata } from 'next'

import { sectionLabel } from '@/app/scholar/historical-texts/data'
import { eraLabel } from '@/lib/library/eras'
import { sectionPath } from '@/lib/library/paths'
import { pageMetadata } from '@/lib/seo'
import {
  authorCrumb,
  libraryCrumbs,
  sectionJsonLd,
  workCrumb,
  type Crumb,
} from '@/lib/seo/library'

/**
 * Search metadata for the historical library's section pages.
 *
 * The reader has ~5,500 section URLs and, until this pass, titled every one of
 * them with a bare locator ("Chapter 1 — Against Heresies"). That is the wrong
 * order for a search result: nobody types "chapter 1"; they type the work, the
 * author, or the printed question ("whether God exists"). So a title is built
 * from the same facts the page renders, in the order a person looks for them:
 *
 *   1. the source's own heading, when it is a heading and not a paragraph;
 *   2. the work title and the row's real hierarchical position;
 *   3. the author;
 *   4. the site, only when it fits.
 *
 * Nothing here truncates text. A heading that does not fit is dropped whole and
 * the locator ("Chapter 5") takes its place, so no title ever ends mid-word.
 *
 * `lib/seo/**` is owned by a concurrent pass, so this module is deliberately
 * separate and imports from it rather than editing it.
 */

/** The fields of a `SectionDetail` that a title, description or crumb needs. */
export interface SectionIdentity {
  work: {
    title: string
    author: string
    authorSlug: string
    workSlug: string
    era: string
  }
  authorDates: string | null
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  /** The source's own first paragraph: the printed chapter, question or article heading. */
  heading: string
  hasArticles: boolean
  isSectioned: boolean
  /** The row's 1-based position in the work. */
  position: number
  /**
   * The rows of this section's book, when the caller already holds them.
   *
   * Used for one decision only: whether a `Book` crumb can be published. The
   * book's own address is `/book/0`, i.e. its opening row, and an edition that
   * prints no opening (Benham's *Imitation of Christ*, Books II–IV, begin at
   * chapter 1) has no such page — a crumb pointing there would be a 404 the
   * breadcrumb itself advertised.
   */
  bookSections?: ReadonlyArray<{ chapterNumber: number }>
}

const ROMAN: ReadonlyArray<readonly [number, string]> = [
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** Ordinals used in titles are Roman where the source prints them so ("Book II"). */
export function roman(value: number): string {
  if (!Number.isInteger(value) || value < 1) return String(value)
  let rest = value
  let text = ''
  for (const [amount, numeral] of ROMAN) {
    while (rest >= amount) {
      text += numeral
      rest -= amount
    }
  }
  return text
}

/** Words a title-case render leaves lowercase unless they open the phrase. */
const SMALL_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into',
  'nor', 'of', 'on', 'or', 'over', 'the', 'to', 'with',
])

/** The structural abbreviations the Summa prints, which are not words to lowercase. */
const KEEP_UPPERCASE = new Set(['QQ', 'FP', 'FS', 'SS', 'TP', 'XP'])

/**
 * A printed heading that is set in full capitals ("THE EXISTENCE OF GOD") is
 * rendered in title case for the tab and the result. Case only: not one word is
 * added, removed or reordered.
 */
function titleCaseCaps(value: string): string {
  if (/[a-z]/.test(value)) return value
  return value
    .split(/\s+/)
    .map((token, index) => {
      const letters = token.replace(/[^A-Za-z]/g, '')
      if (letters.length === 0) return token
      if (KEEP_UPPERCASE.has(letters.toUpperCase())) return token
      const lower = token.toLowerCase()
      if (index > 0 && SMALL_WORDS.has(letters.toLowerCase())) return lower
      return lower.replace(/[a-z]/, (letter) => letter.toUpperCase())
    })
    .join(' ')
}

/** A leading "Chapter I.", "SERMON I. —", "Homily 2" is the locator, not the title. */
const ORDINAL_PREFIX =
  /^\s*(?:chapter|homily|sermon|book|part|article|question|treatise|section)\s+(?:[0-9]{1,4}|[ivxlcdm]{1,8})\b\.?\s*(?:[—–-]{1,2}|:)?\s*/i

/** A heading longer than this is prose, not a heading; the locator stands in. */
const MAX_HEADING_CHARS = 80

/** A title longer than this loses its real heading rather than becoming a paragraph. */
const MAX_TITLE_WITH_HEADING = 120

/** The site suffix is added only inside this budget; otherwise it is dropped whole. */
const SITE_SUFFIX_BUDGET = 90

/** A description longer than this loses its closing clause, never its lead. */
const MAX_DESCRIPTION_CHARS = 165

const SITE_SUFFIX = ' | Veritas'

/**
 * The source's own heading, cleaned to a title phrase, or `null` when the row
 * has no heading that is worth putting in a title.
 *
 * The importer stores the first paragraph as the row's heading. For a chaptered
 * work that paragraph is the printed heading ("Chapter V.--This world was not
 * formed …"); for a flat, chunked work it is a sentence of prose cut mid-line,
 * so flat works pass `null` here instead of a fragment.
 */
export function headingPhrase(heading: string): string | null {
  let text = heading.replace(/\s+/g, ' ').trim()
  text = text.replace(ORDINAL_PREFIX, '')
  text = text.replace(/^[\s.,;:—–\-|]+/, '').trim()
  // A closing full stop is punctuation, not part of the name. `?` and `!` are.
  text = text.replace(/[.,;:]+$/, '').trim()
  if (text.length === 0) return null
  // A bare numeral left behind ("Chapter I. II") is still a locator.
  if (/^(?:[ivxlcdm]+|[0-9]+)$/i.test(text)) return null
  text = titleCaseCaps(text)
  return text.length > MAX_HEADING_CHARS ? null : text
}

/** A work's page title ("Summa Theologica — Thomas Aquinas | Veritas"). */
export function workTitle(work: SectionIdentity['work']): string {
  const base = `${work.title} — ${work.author}`
  return base.length + SITE_SUFFIX.length <= 70 ? `${base}${SITE_SUFFIX}` : base
}

/**
 * The work page's meta description.
 *
 * The same rule the section description follows: the lead is one complete
 * sentence about the page, and the closing clauses are dropped whole (never
 * cut mid-word) when the sentence outgrows what a result renders. The
 * translator clause goes first, then the provenance clause, then nothing.
 */
export function workDescription(input: {
  title: string
  author: string
  authorDates?: string | null
  era: string
  shape: string
}): string {
  const dates = input.authorDates ? ` (${input.authorDates})` : ''
  const lead = `Read ${input.title} by ${input.author}${dates}, ${eraLabel(input.era)}: ${input.shape}`
  const full = `${lead}, with the edition and source named, and the translator where the edition states one.`
  if (full.length <= MAX_DESCRIPTION_CHARS) return full
  const named = `${lead}, with the edition and source named.`
  return named.length <= MAX_DESCRIPTION_CHARS ? named : `${lead}.`
}

/**
 * The heading a title may use.
 *
 * Only a row that sits *under* an ordinal has a printed heading: a chapter, a
 * question, an article. A part's or book's opening row is a title block, and
 * its first paragraph is the block ("FIRST PART (FP: QQ 1-119)") already named
 * by the locator, so using it would only repeat "Part I". A flat, chunked work
 * has no headings at all: its first paragraph is prose cut mid-line.
 */
function headingForTitle(input: SectionIdentity): string | null {
  if (!input.isSectioned) return null
  if (input.chapterNumber === 0 && input.sectionNumber === 0) return null
  return headingPhrase(input.heading)
}

/** The locator a title falls back to when the source prints no usable heading. */
function ordinalLabel(input: SectionIdentity): string {
  const { bookNumber, chapterNumber, sectionNumber } = input
  if (input.hasArticles) {
    if (sectionNumber > 0) return `Article ${sectionNumber}`
    if (chapterNumber > 0) return `Question ${chapterNumber}`
    return `Part ${roman(bookNumber)}`
  }
  if (!input.isSectioned) return `Part ${bookNumber}`
  const label = sectionLabel(
    input.work.title,
    bookNumber,
    chapterNumber,
    input.isSectioned,
    input.hasArticles,
  )
  // `sectionLabel` names a book opening "Book 2 — Argument"; the reader's
  // other titles print that ordinal in Roman, so the same book is "Book II".
  return label.replace(/^Book (\d+)/, (_, value: string) => `Book ${roman(Number(value))}`)
}

/**
 * The row's real hierarchical position, as a suffix after the work title.
 *
 * With a heading, the title has to name the chapter as well ("… — On the
 * Trinity, Book I, Chapter 2"), because a heading can repeat across books.
 * With the locator as the title's opening ("Chapter 2"), only the enclosing
 * level is needed ("… — On the Trinity, Book I"), which is what the task's
 * "Chapter 1 — Against Heresies, Book I" example does.
 */
function positionSuffix(input: SectionIdentity, withHeading: boolean): string {
  const { bookNumber, chapterNumber, sectionNumber } = input
  if (input.hasArticles) {
    const parts = [`Part ${roman(bookNumber)}`]
    if (withHeading || chapterNumber > 0) {
      if (chapterNumber > 0) parts.push(`Q. ${chapterNumber}`)
      if (withHeading && sectionNumber > 0) parts.push(`Art. ${sectionNumber}`)
    }
    // The Part is the page's own level when the row is the part opening; the
    // ordinal already says so, so it is not repeated.
    if (!withHeading && chapterNumber === 0) return ''
    return `, ${parts.join(', ')}`
  }
  if (!input.isSectioned) return ''
  if (chapterNumber === 0) {
    // The ordinal ("Book II — Argument") already carries the book.
    return withHeading ? `, Book ${roman(bookNumber)}` : ''
  }
  if (withHeading) return `, Book ${roman(bookNumber)}, Chapter ${chapterNumber}`
  return `, Book ${roman(bookNumber)}`
}

/** True when the book this section belongs to has its own opening row. */
function bookHasOpeningPage(input: SectionIdentity): boolean {
  const sections = input.bookSections
  if (!sections || sections.length === 0) return false
  return sections.some((section) => section.chapterNumber === 0)
}

/**
 * The page's `<title>`.
 *
 * Never truncated: the heading is used whole or dropped whole, and the site
 * suffix is added only when the finished title fits beside it.
 */
export function sectionTitle(input: SectionIdentity): string {
  const phrase = headingForTitle(input)
  const ordinal = ordinalLabel(input)

  let base = `${ordinal} — ${input.work.title}${positionSuffix(input, false)} — ${input.work.author}`
  if (phrase) {
    const withHeading = `${phrase} — ${input.work.title}${positionSuffix(input, true)} — ${input.work.author}`
    if (withHeading.length <= MAX_TITLE_WITH_HEADING) base = withHeading
  }

  return base.length + SITE_SUFFIX.length <= SITE_SUFFIX_BUDGET ? `${base}${SITE_SUFFIX}` : base
}

/** "Article 3 of Question 2, Part I", "Chapter 5 of Book II", "Homily 1 of Book I", "Part 7". */
function locatorPhrase(input: SectionIdentity): string {
  const { bookNumber, chapterNumber, sectionNumber } = input
  if (input.hasArticles) {
    if (sectionNumber > 0) return `Article ${sectionNumber} of Question ${chapterNumber}, Part ${roman(bookNumber)}`
    if (chapterNumber > 0) return `Question ${chapterNumber} of Part ${roman(bookNumber)}`
    return `Part ${roman(bookNumber)}`
  }
  if (!input.isSectioned) return `Part ${bookNumber}`
  if (chapterNumber === 0) return `Book ${roman(bookNumber)}`
  // A homily work says "Homily 1", and a sermon says "Sermon"; naming it
  // "Chapter 1" here would contradict the page's own heading.
  const ordinal = ordinalLabel(input)
  const encloses = /\d$/.test(ordinal) ? ` of Book ${roman(bookNumber)}` : ''
  return `${ordinal}${encloses}`
}

/**
 * The page's meta description: one sentence about *this page*, built from the
 * work, the author, the era and the row's position.
 *
 * It does not summarise the argument and it does not quote the body. The stored
 * text's opening is not a summary (it is often an objection, a rubric or a
 * sentence cut by the importer), and the previous description simply cut it at
 * 155 characters, mid-word.
 */
export function sectionDescription(input: SectionIdentity): string {
  const { work } = input
  const era = work.era ? eraLabel(work.era) : ''
  const dates = input.authorDates?.trim() || ''
  const provenance = [era, dates].filter(Boolean).join(', ')
  const place = locatorPhrase(input)
  const phrase = headingForTitle(input)

  const subject = phrase ? `"${phrase}" — ${place}` : place
  const compose = (subjectText: string) =>
    `${subjectText} of ${work.title} by ${work.author}${provenance ? ` (${provenance})` : ''}`
  // A long printed question plus a long work title can outgrow a meta
  // description on its own; the heading is then dropped whole, never cut.
  let lead = compose(subject)
  if (lead.length > MAX_DESCRIPTION_CHARS && phrase) lead = compose(place)
  const sentence = lead.endsWith('.') ? lead : `${lead}.`
  const tail = ' Full text with its source edition and translator where named.'
  // The closing clause is dropped whole; the lead is still a complete sentence.
  return sentence.length + tail.length <= MAX_DESCRIPTION_CHARS ? `${sentence}${tail}` : sentence
}

/** Both routes hand this to Next; `pageMetadata` supplies canonical and cards. */
export function sectionMetadata(input: SectionIdentity): Metadata {
  return pageMetadata({
    title: sectionTitle(input),
    description: sectionDescription(input),
    path: sectionPath(
      input.work.authorSlug,
      input.work.workSlug,
      input.bookNumber,
      input.chapterNumber,
      input.sectionNumber,
    ),
    type: 'article',
  })
}

/**
 * The breadcrumb trail the page renders and the `BreadcrumbList` publishes.
 *
 * A work whose source prints articles has three real levels above a row: Part,
 * Question, Article. The trail names each one, and every crumb is a URL the
 * reader can click (the part opening is `/book/0`, the question `/book/chapter`),
 * so the structured data cannot claim a path the page does not offer.
 *
 * A book/chapter work gets a Book crumb only when its book prints an opening
 * row, because `/book/0` is the only address that level has. The caller
 * supplies the book's rows (`bookSections`) when it has them; without them the
 * trail stays Author → Work → Chapter, which is still a complete click path.
 */
export function sectionCrumbs(input: SectionIdentity): Crumb[] {
  const { work, bookNumber, chapterNumber, sectionNumber } = input
  const path = (section = sectionNumber) =>
    sectionPath(work.authorSlug, work.workSlug, bookNumber, chapterNumber, section)

  const trail: Crumb[] = [authorCrumb(work.author, work.authorSlug), workCrumb(work)]

  if (input.hasArticles) {
    if (chapterNumber > 0 || sectionNumber > 0) {
      trail.push({
        name: `Part ${roman(bookNumber)}`,
        path: sectionPath(work.authorSlug, work.workSlug, bookNumber, 0),
      })
    }
    if (sectionNumber > 0) {
      trail.push({ name: `Question ${chapterNumber}`, path: path(0) })
    }
  } else if (input.isSectioned && chapterNumber > 0 && bookHasOpeningPage(input)) {
    // A book/chapter work whose book prints an opening row has a real
    // Book page to point at, so the trail names it: Chapter → Book → Work →
    // Author, each step a URL the reader can click.
    trail.push({
      name: `Book ${roman(bookNumber)}`,
      path: sectionPath(work.authorSlug, work.workSlug, bookNumber, 0),
    })
  }

  trail.push({ name: input.heading, path: path() })
  return libraryCrumbs(...trail)
}

/**
 * One stored row as schema.org `Chapter`.
 *
 * `name` and `headline` are the page's own `<title>`, so the markup and the tab
 * cannot disagree; `alternativeHeadline` keeps the source's printed heading
 * verbatim, including the long ones a title cannot carry. The node's hierarchy
 * — article inside question inside part inside book — stays `sectionJsonLd`'s
 * (in the sitemap pass's module); this only corrects the naming.
 */
export function sectionStructuredData(
  input: SectionIdentity,
  title: string = sectionTitle(input),
): Record<string, unknown> {
  const bookLabel = input.hasArticles
    ? `Part ${input.bookNumber}`
    : sectionLabel(
        input.work.title,
        input.bookNumber,
        0,
        input.isSectioned,
        false,
      ).replace(/ — (?:Introduction|Argument|opening)$/, '')
  const chapterLabel = input.hasArticles
    ? `Question ${input.chapterNumber}`
    : sectionLabel(
        input.work.title,
        input.bookNumber,
        input.chapterNumber,
        input.isSectioned,
        false,
      )
  const section = sectionJsonLd({
    author: input.work.author,
    title: input.work.title,
    authorSlug: input.work.authorSlug,
    workSlug: input.work.workSlug,
    heading: input.heading,
    position: input.position,
    bookNumber: input.bookNumber,
    chapterNumber: input.chapterNumber,
    sectionNumber: input.sectionNumber,
    bookLabel,
    chapterLabel,
  })

  return {
    ...section,
    name: title,
    headline: title,
    alternativeHeadline: input.heading,
  }
}
