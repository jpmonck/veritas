import { describe, expect, it } from 'vitest'

import { DOCS_SLUGS } from '@/lib/seo'
import {
  DOC_PATHS,
  LIBRARY_ROUTES,
  NOINDEX_DOC_PATHS,
  STATIC_ROUTES,
  educationRoutes,
} from '@/lib/seo/sitemap-sources'
import { chapterRoutes } from '@/lib/seo/chapter-sitemap'

/**
 * The sitemap is the only discovery path for most of the site: `/` carries 11
 * internal links and `/lexicon` links 1,551 URLs of its 14,362 entries. So an
 * entry in the sitemap is a promise, and two kinds of URL must never be in it —
 * one the app cannot serve, and one that tells Google not to index it.
 *
 * These assertions are pure: they read the same lists `app/sitemap.ts`
 * composes, without a database or a request.
 */
describe('the sitemap source lists', () => {
  it('does not advertise a /docs guide that declares noindex', () => {
    expect(DOC_PATHS).not.toContain('/docs/comparative-theology')
    expect(DOC_PATHS).not.toContain('/docs/theological-debate')
    expect(DOC_PATHS).toHaveLength(DOCS_SLUGS.length - NOINDEX_DOC_PATHS.length)
  })

  it('keeps a path out of the sitemap when its page says noindex', () => {
    for (const pathname of NOINDEX_DOC_PATHS) {
      expect(DOC_PATHS).not.toContain(pathname)
    }
  })

  it('omits the surfaces that canonicalise elsewhere or answer noindex', () => {
    // /study canonicalises to /; /words/* to /lexicon/*; /word to /word/read;
    // /search/cosmic is noindex; /api-access* advertised a key programme that
    // does not exist. None belongs in the sitemap.
    const paths = STATIC_ROUTES.map((route) => route.path)
    for (const excluded of [
      '/study',
      '/words',
      '/word',
      '/search/cosmic',
      '/api-access',
    ]) {
      expect(paths).not.toContain(excluded)
    }
  })

  it('composes without a duplicate, because a duplicate loc invalidates a sitemap', () => {
    const paths = [
      ...STATIC_ROUTES.map((route) => route.path),
      ...DOC_PATHS,
      ...educationRoutes().map((route) => route.path),
      ...chapterRoutes().map((route) => route.path),
      ...LIBRARY_ROUTES.map((route) => route.path),
    ]
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('advertises all 1,189 chapter pages without colliding with another source', () => {
    const chapters = chapterRoutes().map((route) => route.path)
    expect(chapters).toHaveLength(1_189)
    expect(chapters).toContain('/read/psalms/30')
    const other = new Set([
      ...STATIC_ROUTES.map((route) => route.path),
      ...DOC_PATHS,
      ...educationRoutes().map((route) => route.path),
    ])
    for (const path of chapters) expect(other.has(path)).toBe(false)
  })

  it('enumerates every course home and its lessons', () => {
    const routes = educationRoutes()
    expect(routes.length).toBeGreaterThan(3_000)
    for (const route of routes) {
      expect(route.path.startsWith('/education/')).toBe(true)
    }
  })

  it('advertises the pages that parent the two largest URL classes', () => {
    // Measured 2026-11-24: a crawl from `/` reached the first chapter page at
    // depth 5 and the first lexicon entry at depth 5, because the header
    // navigation is a set of disclosure buttons and its links exist only after
    // a click. `/read` parents the 1,189 chapter URLs; `/scholar` was live and
    // self-canonical but named by nothing in the sitemap.
    const staticPaths = STATIC_ROUTES.map((route) => route.path)
    expect(staticPaths).toContain('/read')
    expect(staticPaths).toContain('/lexicon')
    expect(LIBRARY_ROUTES.map((route) => route.path)).toContain('/scholar')
  })

  it('advertises the analysis language documents and not the Hebrew alias', () => {
    // `/lexicon/analysis` is the Hebrew view at the address already advertised;
    // Aramaic and Greek are documents of their own now that `?language=` is
    // gone. `/lexicon/analysis/hebrew` permanently redirects to the bare page,
    // so it must not be advertised as a second URL for the same document.
    const paths = STATIC_ROUTES.map((route) => route.path)
    expect(paths).toContain('/lexicon/analysis')
    expect(paths).toContain('/lexicon/analysis/aramaic')
    expect(paths).toContain('/lexicon/analysis/greek')
    expect(paths).not.toContain('/lexicon/analysis/hebrew')
  })

  it('advertises the historical-texts listing that every work page hangs from', () => {
    // The 79 works and their 10,278 chapter/article URLs are derived from the
    // corpus (10,127 de-duplicated paths over 10,289 rows before the 2026-11-25
    // Dialogues import, plus one path for each of its 151 rows); this listing is
    // the page that names all 79 by era and says where the editions come from.
    // It was missing while every child was advertised, so a crawl of the
    // sitemap reached the works with no parent index. Measured 2026-11-25: a
    // local production build served 29,155 unique <loc> =
    // 14,407 lexicon + 4,349 other listing/era/static (4,347 plus the Aramaic
    // and Greek analysis documents) + (42 authors + 79 works) + 10,278 sections.
    const paths = LIBRARY_ROUTES.map((route) => route.path)
    expect(paths).toContain('/scholar/historical-texts')
    expect(paths).toContain('/explore')
  })
})
