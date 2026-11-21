/**
 * Search and structured-data copy for one chapter passage.
 *
 * The page is a *passage*, not an article: the primary entity is the chapter
 * of a book of scripture. schema.org has a `Chapter` type for exactly that
 * (`CreativeWork` → `Chapter`), with `isPartOf` naming the book, so the markup
 * says "this URL is Genesis 1" without borrowing an `Article` or claiming a
 * publisher edition we do not serve.
 *
 * Deliberately absent from the JSON-LD:
 *
 * - `text` / `abstract` of the chapter. The English line is AIV, which is
 *   machine-generated; publishing it as the chapter's canonical text in
 *   structured data would claim a published edition's content.
 * - `datePublished` / `dateModified`. There is no real date for a chapter, and
 *   stamping the render time is the fake `lastmod` this repo refuses elsewhere.
 *
 * The breadcrumb trail is Home → Bible reader → this chapter. There is no
 * `/read` index and no book page, so no intermediate URL is invented.
 */
import type { BibleBook } from '@/lib/constants/books'
import { passageSlug } from '@/lib/bible/passage-route'
import { siteUrl } from '@/lib/site'

/** The corpus label a reader needs to know what the source layer is. */
export function sourceLanguageLabel(book: Pick<BibleBook, 'testament'>): string {
  return book.testament === 'new' ? 'Greek' : 'Hebrew and Aramaic'
}

export function chapterTitle(
  book: Pick<BibleBook, 'name' | 'testament'>,
  chapter: number,
): string {
  return `${book.name} ${chapter} — ${sourceLanguageLabel(book)} Interlinear and AIV`
}

export function chapterDescription(
  book: Pick<BibleBook, 'name' | 'testament'>,
  chapter: number,
  verseCount: number,
): string {
  const verses = verseCount > 0 ? `${verseCount} verses` : 'the stored verses'
  return (
    `${book.name} ${chapter}: ${verses} of the stored ${sourceLanguageLabel(book)} text ` +
    'with interlinear glosses, the cached AIV English rendering, and key-word links to the lexicon.'
  )
}

export interface ChapterBreadcrumbItem {
  name: string
  path: string
}

/**
 * The visible trail and the JSON-LD trail share this list.
 *
 * `/word/read` is the reader that already exists and is linked from the
 * header; naming it as the parent is true, whereas a `/read` index that does
 * not exist would be a broken item in the trail.
 */
export function chapterBreadcrumb(
  book: Pick<BibleBook, 'name'>,
  chapter: number,
): ChapterBreadcrumbItem[] {
  return [
    { name: 'Home', path: '/' },
    { name: 'Bible reader', path: '/word/read' },
    { name: `${book.name} ${chapter}`, path: `/read/${passageSlug(book)}/${chapter}` },
  ]
}

export function chapterBreadcrumbJsonLd(
  book: Pick<BibleBook, 'name'>,
  chapter: number,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: chapterBreadcrumb(book, chapter).map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: siteUrl(item.path),
    })),
  }
}

export function chapterJsonLd(
  book: Pick<BibleBook, 'name'>,
  chapter: number,
): Record<string, unknown> {
  const path = `/read/${passageSlug(book)}/${chapter}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Chapter',
    '@id': siteUrl(`${path}#chapter`),
    name: `${book.name} ${chapter}`,
    position: chapter,
    url: siteUrl(path),
    isPartOf: {
      '@type': 'Book',
      name: book.name,
    },
  }
}
