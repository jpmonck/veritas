/**
 * The chapter inventory the sitemap advertises.
 *
 * A missing chapter here is an unindexable page; a duplicate loc invalidates
 * the sitemap. Both are checked against the canon constant, not a database, so
 * the test runs without credentials and cannot be fooled by a partial read.
 */
import { describe, expect, it } from 'vitest'

import { passagePath } from '@/lib/bible/passage-route'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { chapterRoutes } from '@/lib/seo/chapter-sitemap'

describe('chapterRoutes', () => {
  it('advertises every chapter of the 66-book canon', () => {
    const routes = chapterRoutes()
    const expected = BIBLE_BOOKS.reduce((total, book) => total + book.chapters, 0)
    expect(routes).toHaveLength(expected)
    expect(routes).toHaveLength(1_189)
  })

  it('has no duplicate path and no lastModified', () => {
    const routes = chapterRoutes()
    expect(new Set(routes.map((route) => route.path)).size).toBe(routes.length)
    for (const route of routes) {
      expect(route.path.startsWith('/read/')).toBe(true)
      expect(route.lastModified).toBeUndefined()
      expect(route.changeFrequency).toBe('yearly')
      expect(route.priority).toBe(0.6)
    }
  })

  it('starts at Genesis 1 and ends at Revelation 22', () => {
    const routes = chapterRoutes()
    expect(routes[0]?.path).toBe('/read/genesis/1')
    expect(routes.at(-1)?.path).toBe('/read/revelation/22')
  })

  it('uses the same path builder as the page and the lexicon links', () => {
    const psalms = BIBLE_BOOKS.find((book) => book.name === 'Psalms')!
    expect(passagePath(psalms, 30)).toBe('/read/psalms/30')
    expect(chapterRoutes().some((route) => route.path === '/read/psalms/30')).toBe(true)
  })

  it('gives every book a run of chapters the /read index can list', () => {
    // `/read` builds its chapter links from `chapterRoutes()`, grouped by
    // `BIBLE_BOOKS`; a book with zero advertised chapters would vanish from the
    // index, and an off-by-one in the canon would print a chapter that 404s.
    const advertised = new Set(chapterRoutes().map((route) => route.path))
    for (const book of BIBLE_BOOKS) {
      const chapters = Array.from({ length: book.chapters }, (_, index) => index + 1)
      expect(chapters.every((chapter) => advertised.has(passagePath(book, chapter)))).toBe(true)
    }
  })
})
