import { siteUrl } from '@/lib/site'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

/**
 * Structured data for the library.
 *
 * The reader pages are real chapters of real public-domain books, so the markup
 * uses `Book` for a work and `Chapter` for one section (the same choice
 * `lib/seo/chapter.ts` makes for a Bible chapter). It does not claim a
 * publication date: the catalogue stores a composition century, not a date of
 * publication, and stamping the render time is the fake `lastmod` this repo
 * refuses elsewhere.
 *
 * Every breadcrumb is built from the same items the page visibly renders, so a
 * `BreadcrumbList` can never claim a path the reader cannot click.
 */

export type Crumb = { name: string; path: string }

export function breadcrumbJsonLd(items: readonly Crumb[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: siteUrl(item.path),
    })),
  }
}

type WorkIdentity = { author: string; title: string; authorSlug: string; workSlug: string }

export function workJsonLd(work: WorkIdentity): Record<string, unknown> {
  const path = workPath(work.authorSlug, work.workSlug)
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': siteUrl(`${path}#book`),
    name: work.title,
    author: {
      '@type': 'Person',
      name: work.author,
      url: siteUrl(authorPath(work.authorSlug)),
    },
    inLanguage: 'en',
    url: siteUrl(path),
    isPartOf: {
      '@type': 'CollectionPage',
      name: 'Veritas Library',
      url: siteUrl(LIBRARY_PATH),
    },
  }
}

type SectionIdentity = WorkIdentity & {
  heading: string
  position: number
  bookNumber: number
  chapterNumber: number
  /**
   * The article ordinal under its question. Absent or 0 is the question's own
   * page, which is addressed by `(book, chapter)` exactly as before.
   */
  sectionNumber?: number
  /** The enclosing level's own name ("Question 2", "Book III — Argument"). */
  bookLabel?: string
  chapterLabel?: string
}

/**
 * One stored row as structured data.
 *
 * A flat work's chapter is a `Chapter` of the `Book`, as it always was. A work
 * whose source prints articles adds two real levels above the row: the article
 * sits inside its Question, the Question inside its Part, and the Part inside
 * the work. The `url` (and `@id`) therefore has to be the article's own address,
 * not its question's — the bug the deep-structure pass handed over. Every node
 * names a URL the reader actually renders: the part opening is `/book/0`, the
 * question is `/book/chapter`, and the article is `/book/chapter/article`.
 */
export function sectionJsonLd(detail: SectionIdentity): Record<string, unknown> {
  const sectionNumber = detail.sectionNumber ?? 0
  const path = sectionPath(
    detail.authorSlug,
    detail.workSlug,
    detail.bookNumber,
    detail.chapterNumber,
    sectionNumber,
  )
  const workNode = {
    '@type': 'Book',
    name: detail.title,
    url: siteUrl(workPath(detail.authorSlug, detail.workSlug)),
    author: {
      '@type': 'Person',
      name: detail.author,
      url: siteUrl(authorPath(detail.authorSlug)),
    },
  }
  const section = {
    '@context': 'https://schema.org',
    '@type': 'Chapter',
    name: detail.heading,
    position: detail.position,
    url: siteUrl(path),
    inLanguage: 'en',
  }

  if (sectionNumber <= 0) {
    return { ...section, '@id': siteUrl(`${path}#chapter`), isPartOf: workNode }
  }

  // The names come from the work's own labels when the caller supplies them, so
  // a work whose sections are Homilies or Articles is not called a Question.
  const chapterLabel = detail.chapterLabel ?? `Question ${detail.chapterNumber}`
  const bookLabel = detail.bookLabel ?? `Part ${detail.bookNumber}`

  return {
    ...section,
    '@id': siteUrl(`${path}#article`),
    isPartOf: {
      '@type': 'Chapter',
      name: chapterLabel,
      url: siteUrl(
        sectionPath(detail.authorSlug, detail.workSlug, detail.bookNumber, detail.chapterNumber, 0),
      ),
      position: detail.chapterNumber,
      isPartOf: {
        '@type': 'Chapter',
        name: bookLabel,
        url: siteUrl(sectionPath(detail.authorSlug, detail.workSlug, detail.bookNumber, 0)),
        position: detail.bookNumber,
        isPartOf: workNode,
      },
    },
  }
}

/**
 * The library's own trail: Home → Library → (era) → (work).
 *
 * `/explore` is the library index. There is no separate `/explore/books` step,
 * so no intermediate crumb is invented.
 */
export function libraryCrumbs(
  ...rest: readonly Crumb[]
): Crumb[] {
  return [{ name: 'Home', path: '/' }, { name: 'Library', path: LIBRARY_PATH }, ...rest]
}

export function eraCrumb(era: string, label: string): Crumb {
  return { name: label, path: eraPath(era) }
}

export function authorCrumb(author: string, authorSlug: string): Crumb {
  return { name: author, path: authorPath(authorSlug) }
}

/**
 * An author's landing page is about a person, not a book, so it names a
 * `Person`. It claims no dates as structured data: the corpus stores a
 * human-readable range ("c. 130-202 AD"), not ISO birth/death dates, and
 * inventing one would be the same fake precision the sitemap refuses with
 * `lastModified`. The editorial orientation line is included as `description`
 * because it is the page's own visible copy.
 */
export function authorJsonLd(input: {
  author: string
  authorSlug: string
  description?: string | null
}): Record<string, unknown> {
  const path = authorPath(input.authorSlug)
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': siteUrl(`${path}#person`),
    name: input.author,
    url: siteUrl(path),
    mainEntityOfPage: siteUrl(path),
    ...(input.description ? { description: input.description } : {}),
  }
}

export function workCrumb(work: WorkIdentity): Crumb {
  return { name: work.title, path: workPath(work.authorSlug, work.workSlug) }
}
