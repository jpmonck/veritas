/**
 * The chapter route's address scheme.
 *
 * Every one of these assertions is about a URL a crawler or a shared link will
 * use, so a failure here is a 404 or a duplicate page, not a cosmetic bug.
 */
import { describe, expect, it } from 'vitest'

import {
  bookSlug,
  cacheBookName,
  canonicalChapterSequence,
  passageNeighbours,
  passagePath,
  passageSlug,
  resolvePassageBook,
} from '@/lib/bible/passage-route'
import { BIBLE_BOOKS } from '@/lib/constants/books'

describe('book slugs', () => {
  it('is the display name folded to lowercase kebab case', () => {
    expect(bookSlug('Genesis')).toBe('genesis')
    expect(bookSlug('1 Samuel')).toBe('1-samuel')
    expect(bookSlug('Song of Songs')).toBe('song-of-songs')
    expect(bookSlug('3 John')).toBe('3-john')
    expect(bookSlug('Revelation')).toBe('revelation')
  })

  it('is unique across the canon, so two books can never share a page', () => {
    const slugs = BIBLE_BOOKS.map(passageSlug)
    expect(new Set(slugs).size).toBe(BIBLE_BOOKS.length)
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }
  })

  it('builds the canonical chapter path', () => {
    const psalms = BIBLE_BOOKS.find((book) => book.name === 'Psalms')!
    expect(passagePath(psalms, 30)).toBe('/read/psalms/30')
  })
})

describe('resolvePassageBook', () => {
  it('round-trips every canon book through its slug', () => {
    for (const book of BIBLE_BOOKS) {
      expect(resolvePassageBook(passageSlug(book))?.name).toBe(book.name)
    }
  })

  it('accepts the spellings the reader already knows', () => {
    expect(resolvePassageBook('psalm')?.name).toBe('Psalms')
    expect(resolvePassageBook('Psalms')?.name).toBe('Psalms')
    expect(resolvePassageBook('song-of-solomon')?.name).toBe('Song of Songs')
    expect(resolvePassageBook('canticles')?.name).toBe('Song of Songs')
    expect(resolvePassageBook('Song Of Songs')?.name).toBe('Song of Songs')
    expect(resolvePassageBook('1_samuel')?.name).toBe('1 Samuel')
    expect(resolvePassageBook('3-john')?.name).toBe('3 John')
  })

  it('returns null for a book the canon does not have', () => {
    expect(resolvePassageBook('genesis-2')).toBeNull()
    expect(resolvePassageBook('')).toBeNull()
    expect(resolvePassageBook('../../etc/passwd')).toBeNull()
  })
})

describe('canon order', () => {
  it('is the 1,189 chapter URLs the sitemap advertises', () => {
    expect(canonicalChapterSequence()).toHaveLength(1_189)
  })

  it('walks across a book boundary instead of stopping at it', () => {
    const genesis = BIBLE_BOOKS.find((book) => book.name === 'Genesis')!
    const malachi = BIBLE_BOOKS.find((book) => book.name === 'Malachi')!
    const revelation = BIBLE_BOOKS.find((book) => book.name === 'Revelation')!
    const psalms = BIBLE_BOOKS.find((book) => book.name === 'Psalms')!

    expect(passageNeighbours(genesis, 1).previous).toBeNull()
    expect(passageNeighbours(genesis, 50).next?.book.name).toBe('Exodus')
    expect(passageNeighbours(genesis, 50).next?.chapter).toBe(1)
    expect(passageNeighbours(malachi, 4).next?.book.name).toBe('Matthew')
    expect(passageNeighbours(psalms, 30).previous?.chapter).toBe(29)
    expect(passageNeighbours(psalms, 30).next?.chapter).toBe(31)
    expect(passageNeighbours(revelation, 22).next).toBeNull()
  })
})

describe('cache book name', () => {
  it('uses the spelling the AI cache writer stored', () => {
    // `cached_translations.reference` really says "Song Of Songs"; the corpus
    // and the reader say "Song of Songs". A read that used the display name
    // would miss every row in this book.
    expect(cacheBookName({ name: 'Song of Songs' })).toBe('Song Of Songs')
    expect(cacheBookName({ name: '1 Samuel' })).toBe('1 Samuel')
    expect(cacheBookName({ name: 'Psalms' })).toBe('Psalms')
  })
})
