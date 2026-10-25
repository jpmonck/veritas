import { describe, expect, it } from 'vitest'
import {
  ESV_OMITTED_VERSES,
  expectedVerseCount,
  isFootnoteOnlyVerse,
  omittedVerseNumbers,
} from '@/lib/bible/chapter-verse-counts'
import { TR_ONLY_VERSES } from '../../scripts/lib/textus-receptus'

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

  it('applies the ESV versification overrides and ignores unknown codes', () => {
    // The ESV follows the KJV/RSV placement of the Romans doxology, and prints
    // 3 John 1:15, which WEB does not.
    expect(expectedVerseCount('romans', 14, 'ESV')).toBe(23)
    expect(expectedVerseCount('romans', 16, 'ESV')).toBe(27)
    expect(expectedVerseCount('3 john', 1, 'ESV')).toBe(15)
    expect(expectedVerseCount('romans', 16, 'NIV')).toBe(25)
  })

  it('treats NASB and CSB as WEB because that is the text the reader receives', () => {
    // The provider chain serves WEB labelled NASB*/CSB*, so the WEB counts are
    // the correct completeness bound for those requests today.
    expect(expectedVerseCount('romans', 14, 'NASB')).toBe(26)
    expect(expectedVerseCount('romans', 14, 'CSB')).toBe(26)
    expect(expectedVerseCount('3 john', 1, 'CSB')).toBe(14)
  })
})

describe('omittedVerseNumbers', () => {
  it('returns the ESV critical-text omissions for the requested chapter only', () => {
    expect([...omittedVerseNumbers('matthew', 17, 'ESV')]).toEqual([21])
    expect([...omittedVerseNumbers('matthew', 18, 'esv')]).toEqual([11])
    expect([...omittedVerseNumbers('acts', 28, 'ESV')]).toEqual([29])
    expect([...omittedVerseNumbers('matthew', 17)]).toEqual([])
  })

  it('returns the WEB footnote-only slots for WEB and its NASB/CSB stand-ins', () => {
    expect([...omittedVerseNumbers('luke', 17, 'WEB')]).toEqual([36])
    expect([...omittedVerseNumbers('acts', 24, 'NASB')]).toEqual([7])
    expect([...omittedVerseNumbers('romans', 16, 'CSB')]).toEqual([25])
  })

  it('omits nothing from KJV, which prints every slot', () => {
    expect([...omittedVerseNumbers('luke', 17, 'KJV')]).toEqual([])
    expect([...omittedVerseNumbers('matthew', 17, 'KJV')]).toEqual([])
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

describe('the ESV omitted set and the Textus Receptus verse set', () => {
  // Both lists describe the same fact: the verses the critical text does not
  // print. If one gains an entry the other lacks, the incomplete-chapter
  // notice either truncates a chapter (a real omission is treated as missing)
  // or excuses a genuinely missing verse.
  const trOnly = TR_ONLY_VERSES.map((verse) => `${verse.book.toLowerCase()} ${verse.chapter}:${verse.verse}`)
  const esvOmitted = Object.entries(ESV_OMITTED_VERSES).flatMap(([book, chapters]) =>
    Object.entries(chapters).flatMap(([chapter, verses]) =>
      verses.map((verse) => `${book} ${chapter}:${verse}`),
    ),
  )

  it('are exactly the same verses', () => {
    expect([...esvOmitted].sort()).toEqual([...trOnly].sort())
  })

  it('marks every TR-only verse as an ESV omission', () => {
    for (const verse of TR_ONLY_VERSES) {
      const omitted = omittedVerseNumbers(verse.book.toLowerCase(), verse.chapter, 'ESV')
      expect(omitted.has(verse.verse), `${verse.book} ${verse.chapter}:${verse.verse}`).toBe(true)
    }
  })
})
