/**
 * The chapter passage inventory added to the sitemap.
 *
 * 1,189 URLs: every chapter of the 66-book canon. They are enumerated from
 * `BIBLE_BOOKS` rather than from a database read, so a chapter URL can never be
 * advertised for a chapter the canon does not have (and a missing chapter
 * cannot silently leave the sitemap).
 *
 * `lastModified` is deliberately omitted. A chapter has no publication date,
 * and stamping the sitemap's build time would tell a crawler that all 1,189
 * changed whenever anything is deployed.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { passagePath } from '@/lib/bible/passage-route'
import type { SitemapRoute } from './sitemap-sources'

export function chapterRoutes(): SitemapRoute[] {
  const routes: SitemapRoute[] = []
  for (const book of BIBLE_BOOKS) {
    for (let chapter = 1; chapter <= book.chapters; chapter += 1) {
      routes.push({
        path: passagePath(book, chapter),
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  }
  return routes
}
