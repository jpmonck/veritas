import { describe, expect, it } from 'vitest'
import { verseLanguage, withStudyLanguage } from '@/lib/bible/verse-language'

describe('verseLanguage', () => {
  it('tags the Aramaic chapters and verses, including the half-verse boundaries', () => {
    expect(verseLanguage('Daniel 2:4')).toBe('aramaic')
    expect(verseLanguage('Daniel 7:28')).toBe('aramaic')
    expect(verseLanguage('Ezra 4:8')).toBe('aramaic')
    expect(verseLanguage('Ezra 6:18')).toBe('aramaic')
    expect(verseLanguage('Ezra 7:26')).toBe('aramaic')
    expect(verseLanguage('Jeremiah 10:11')).toBe('aramaic')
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
