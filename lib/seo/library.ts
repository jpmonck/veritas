import { siteUrl } from '@/lib/site'
import { authorPath, eraPath, LIBRARY_PATH, workPath } from '@/lib/library/paths'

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
}

export function sectionJsonLd(detail: SectionIdentity): Record<string, unknown> {
  const path = `${workPath(detail.authorSlug, detail.workSlug)}/${detail.bookNumber}/${detail.chapterNumber}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Chapter',
    '@id': siteUrl(`${path}#chapter`),
    name: detail.heading,
    position: detail.position,
    url: siteUrl(path),
    inLanguage: 'en',
    isPartOf: {
      '@type': 'Book',
      name: detail.title,
      author: {
        '@type': 'Person',
        name: detail.author,
        url: siteUrl(authorPath(detail.authorSlug)),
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

export function workCrumb(work: WorkIdentity): Crumb {
  return { name: work.title, path: workPath(work.authorSlug, work.workSlug) }
}
