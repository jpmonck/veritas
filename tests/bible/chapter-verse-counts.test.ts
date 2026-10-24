import { describe, expect, it } from 'vitest'
import {
  expectedVerseCount,
  isFootnoteOnlyVerse,
} from '@/lib/bible/chapter-verse-counts'

describe('expectedVerseCount', () => {
  it('returns the WEB count for a known chapter', () => {
    expect(expectedVerseCount('genesis', 1)).toBe(31)
    expect(expectedVerseCount('john', 1)).toBe(51)
    expect(expectedVerseCount('psalms', 119)).toBe(176)
    expect(expectedVerseCount('revelation', 22)).toBe(21)
  })

  it('returns null past the end of a book', () => {
    expect(expectedVerseCount('genesis', 51)).toBeNull()
    expect(expectedVerseCount('jude', 2)).toBeNull()
  })

  it('returns null for an unknown book or an invalid chapter', () => {
    expect(expectedVerseCount('gospel of thomas', 1)).toBeNull()
    expect(expectedVerseCount('genesis', 0)).toBeNull()
    expect(expectedVerseCount('genesis', -1)).toBeNull()
    expect(expectedVerseCount('genesis', 1.5)).toBeNull()
  })

  it('applies the KJV versification override only where the editions differ', () => {
    // KJV doxology sits at Romans 16:25-27, so KJV Romans 14 drops three
    // verses and Romans 16 gains two relative to WEB.
    expect(expectedVerseCount('romans', 14)).toBe(26)
    expect(expectedVerseCount('romans', 14, 'KJV')).toBe(23)
    expect(expectedVerseCount('romans', 16)).toBe(25)
    expect(expectedVerseCount('romans', 16, 'kjv')).toBe(27)

    // These three agree between the editions and must not be overridden.
    expect(expectedVerseCount('2 corinthians', 13, 'KJV')).toBe(14)
    expect(expectedVerseCount('revelation', 12, 'KJV')).toBe(17)
    expect(expectedVerseCount('3 john', 1, 'KJV')).toBe(14)
  })

  it('ignores every other version code', () => {
    expect(expectedVerseCount('romans', 14, 'ESV')).toBe(26)
    expect(expectedVerseCount('romans', 16, 'NIV')).toBe(25)
  })
})

describe('isFootnoteOnlyVerse', () => {
  it.each([
    ['luke', 17, 36],
    ['acts', 8, 37],
    ['acts', 15, 34],
    ['acts', 24, 7],
    ['romans', 16, 25],
  ])('%s %d:%d is a footnote-only WEB slot', (book, chapter, verse) => {
    expect(isFootnoteOnlyVerse(book, chapter, verse)).toBe(true)
  })

  it('does not mark an adjacent real verse', () => {
    expect(isFootnoteOnlyVerse('luke', 17, 35)).toBe(false)
    expect(isFootnoteOnlyVerse('acts', 8, 36)).toBe(false)
    expect(isFootnoteOnlyVerse('romans', 16, 24)).toBe(false)
  })

  it('requires the canonical lowercase book key', () => {
    // Callers pass the key produced by canonicalBookKey; a display name is a
    // different string and must not silently match.
    expect(isFootnoteOnlyVerse('Luke', 17, 36)).toBe(false)
  })

  it('rejects invalid chapter or verse numbers', () => {
    expect(isFootnoteOnlyVerse('luke', 0, 36)).toBe(false)
    expect(isFootnoteOnlyVerse('luke', 17, 0)).toBe(false)
    expect(isFootnoteOnlyVerse('luke', 17.5, 36)).toBe(false)
  })
})
