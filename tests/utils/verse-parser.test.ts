import { describe, expect, it } from 'vitest'
import {
  extractVerseFromQuery,
  formatVerseForApi,
  parseVerseReference,
} from '@/lib/utils/verse-parser'

describe('parseVerseReference', () => {
  it('parses the standard form', () => {
    expect(parseVerseReference('John 1:14')).toMatchObject({
      book: 'John',
      chapter: 1,
      verse: 14,
      formatted: 'John 1:14',
      endVerse: undefined,
    })
  })

  it('parses a reference with no space before the chapter', () => {
    expect(parseVerseReference('john1:14')).toMatchObject({
      book: 'John',
      chapter: 1,
      verse: 14,
      formatted: 'John 1:14',
    })
  })

  it('keeps the ordinal on a numbered book', () => {
    expect(parseVerseReference('1 Corinthians 13:4')).toMatchObject({
      book: '1 Corinthians',
      chapter: 13,
      verse: 4,
      formatted: '1 Corinthians 13:4',
    })
  })

  it('parses a verse range', () => {
    const parsed = parseVerseReference('John 1:14-18')
    expect(parsed).toMatchObject({ chapter: 1, verse: 14, endVerse: 18 })
    expect(parsed?.formatted).toBe('John 1:14-18')
  })

  it('parses a chapter range', () => {
    const parsed = parseVerseReference('Malachi 3:16 - 4')
    expect(parsed).toMatchObject({
      book: 'Malachi',
      chapter: 3,
      verse: 16,
      endChapter: 4,
      formatted: 'Malachi 3:16 - 4',
    })
  })

  it('trims the original query but preserves what the reader typed as the source', () => {
    expect(parseVerseReference('  Romans 8:28  ')?.originalQuery).toBe('Romans 8:28')
  })

  it('returns null for input without a chapter and verse', () => {
    expect(parseVerseReference('')).toBeNull()
    expect(parseVerseReference('John')).toBeNull()
    expect(parseVerseReference('John chapter one')).toBeNull()
  })
})

describe('extractVerseFromQuery', () => {
  it('finds a reference inside a natural-language question', () => {
    expect(extractVerseFromQuery('tell me about John 1:14 please')).toMatchObject({
      book: 'John',
      chapter: 1,
      verse: 14,
    })
  })

  it('returns null when the query contains no reference', () => {
    expect(extractVerseFromQuery('what does the Bible say about hope')).toBeNull()
  })
})

describe('formatVerseForApi', () => {
  const base = {
    book: 'John',
    chapter: 1,
    verse: 14,
    originalQuery: 'John 1:14',
    formatted: 'John 1:14',
  }

  it('formats a single verse', () => {
    expect(formatVerseForApi(base)).toBe('John 1:14')
  })

  it('formats a verse range', () => {
    expect(formatVerseForApi({ ...base, endVerse: 18, formatted: 'John 1:14-18' })).toBe(
      'John 1:14-18',
    )
  })

  it('formats a chapter range', () => {
    expect(
      formatVerseForApi({
        ...base,
        book: 'Malachi',
        chapter: 3,
        verse: 16,
        endChapter: 4,
        formatted: 'Malachi 3:16 - 4',
      }),
    ).toBe('Malachi 3:16-4')
  })
})
