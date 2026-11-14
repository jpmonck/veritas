import { describe, expect, it } from 'vitest'
import { verseLanguage, withStudyLanguage } from '@/lib/bible/verse-language'

describe('verseLanguage', () => {
  it('tags the Aramaic chapters and verses, including the half-verse boundaries', () => {
    // Daniel 2:4 is genuinely mixed (4 Hebrew tokens then 8 Aramaic), which a
    // verse-level label cannot express. It keeps the Aramaic-dominant label
    // here; the accurate per-token answer ('mixed') is asserted in
    // tests/bible/token-language.test.ts. Everything else in this test is a
    // wholly Aramaic verse and stays unchanged.
    expect(verseLanguage('Daniel 2:4')).toBe('aramaic')
    expect(verseLanguage('Daniel 7:28')).toBe('aramaic')
    expect(verseLanguage('Ezra 4:8')).toBe('aramaic')
    expect(verseLanguage('Ezra 6:18')).toBe('aramaic')
    expect(verseLanguage('Ezra 7:12')).toBe('aramaic')
    expect(verseLanguage('Ezra 7:26')).toBe('aramaic')
    expect(verseLanguage('Jeremiah 10:11')).toBe('aramaic')
  })

  it('corrects the verses the book/chapter map mislabels as Aramaic', () => {
    // The old expectations here encoded the map's flattening and were wrong:
    // it labelled 18 verses Aramaic that are 100% Hebrew tokens. The real
    // Aramaic spans are Ezra 4:8-6:18 and Ezra 7:12-26, so the map's Ezra
    // chapter 6 (whole) and Ezra 7:1-26 (whole) included 15 Hebrew verses,
    // and Daniel chapter 2 included its Hebrew opening (2:1-3).
    for (const reference of [
      'Daniel 2:1',
      'Daniel 2:2',
      'Daniel 2:3',
      'Ezra 6:19',
      'Ezra 6:20',
      'Ezra 6:21',
      'Ezra 6:22',
      'Ezra 7:1',
      'Ezra 7:2',
      'Ezra 7:3',
      'Ezra 7:4',
      'Ezra 7:5',
      'Ezra 7:6',
      'Ezra 7:7',
      'Ezra 7:8',
      'Ezra 7:9',
      'Ezra 7:10',
      'Ezra 7:11',
    ]) {
      expect(verseLanguage(reference)).toBe('hebrew')
    }
  })

  it('keeps the surrounding verses Hebrew', () => {
    expect(verseLanguage('Daniel 1:21')).toBe('hebrew')
    expect(verseLanguage('Daniel 8:1')).toBe('hebrew')
    expect(verseLanguage('Ezra 4:7')).toBe('hebrew')
    expect(verseLanguage('Ezra 7:27')).toBe('hebrew')
    expect(verseLanguage('Jeremiah 10:12')).toBe('hebrew')
    expect(verseLanguage('Genesis 1:1')).toBe('hebrew')
  })

  it('tags Greek books and tolerates abbreviations', () => {
    expect(verseLanguage('John 1:1')).toBe('greek')
    expect(verseLanguage('jhn 1:1')).toBe('greek')
    expect(verseLanguage('dan 2:5')).toBe('aramaic')
    expect(verseLanguage('dan 2:1')).toBe('hebrew')
    expect(verseLanguage('ezr 6:20')).toBe('hebrew')
  })

  it('falls back to Greek for an unparseable reference', () => {
    expect(verseLanguage('not a reference')).toBe('greek')
  })
})

describe('withStudyLanguage', () => {
  it('tags each object and leaves bare strings alone', () => {
    const studies = [{ word: 'עָנָה' }, 'bare entry', null]
    expect(withStudyLanguage(studies, 'aramaic')).toEqual([
      { word: 'עָנָה', language: 'aramaic' },
      'bare entry',
      null,
    ])
  })

  it('returns non-arrays unchanged', () => {
    expect(withStudyLanguage(undefined, 'hebrew')).toBeUndefined()
    expect(withStudyLanguage({ word: 'בָּרָא' }, 'hebrew')).toEqual({ word: 'בָּרָא' })
  })
})
