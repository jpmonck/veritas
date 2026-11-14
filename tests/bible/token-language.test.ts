import { describe, expect, it } from 'vitest'
import {
  VERSE_LANGUAGE_CORRECTIONS,
  hasMixedLanguages,
  tokenLanguage,
  verseLanguageCorrected,
  verseLanguageCorrection,
  verseLanguageFromTokens,
} from '@/lib/bible/token-language'

/**
 * The facts in this file are the measured ones. The morphology prefix is the
 * reliable signal: `H...` is a Hebrew token, `A...` an Aramaic one. The old
 * verse-level map (Daniel 2-7, Ezra 4:8-7:26, Jeremiah 10:11) mislabeled 18
 * verses and could not express Daniel 2:4 or Genesis 31:47, which mix both
 * languages in one verse.
 */

describe('tokenLanguage', () => {
  it('reads the Hebrew prefix', () => {
    expect(tokenLanguage('H')).toBe('hebrew')
    expect(tokenLanguage('HR')).toBe('hebrew')
    expect(tokenLanguage('HVqv2ms')).toBe('hebrew')
    expect(tokenLanguage('HNcfsa')).toBe('hebrew')
    expect(tokenLanguage('HR/Sp3ms')).toBe('hebrew')
    expect(tokenLanguage(' h')).toBe('hebrew')
  })

  it('reads the Aramaic prefix', () => {
    expect(tokenLanguage('A')).toBe('aramaic')
    expect(tokenLanguage('AR')).toBe('aramaic')
    expect(tokenLanguage('ANcbsd')).toBe('aramaic')
    expect(tokenLanguage('AVqp3ms')).toBe('aramaic')
  })

  it('returns null instead of guessing when the code is unusable', () => {
    expect(tokenLanguage(null)).toBeNull()
    expect(tokenLanguage(undefined)).toBeNull()
    expect(tokenLanguage('')).toBeNull()
    expect(tokenLanguage('   ')).toBeNull()
    // A Greek-prefixed code is not this module's corpus, and an unknown prefix
    // must not silently become Hebrew.
    expect(tokenLanguage('G')).toBeNull()
    expect(tokenLanguage('?')).toBeNull()
  })
})

describe('verseLanguageFromTokens', () => {
  it('returns the single language when every token agrees', () => {
    expect(verseLanguageFromTokens(['HNcfsa', 'HR', 'HVqv2ms'])).toBe('hebrew')
    expect(verseLanguageFromTokens(['ANcbsd', 'AR', 'AVqp3ms'])).toBe('aramaic')
  })

  it('returns mixed for Daniel 2:4 (4 Hebrew + 8 Aramaic tokens)', () => {
    const daniel24 = [
      'HNcmpa',
      'HVpi3mp',
      'HNcmpa',
      'HR',
      'AVpi3mp',
      'ANcmpa',
      'ANcbsd',
      'ANcmsd',
      'AVqi3mp',
      'ANcmsd',
      'ANcbsd',
      'AVqi3mp',
    ]
    expect(daniel24).toHaveLength(12)
    expect(
      daniel24.filter((code) => tokenLanguage(code) === 'hebrew'),
    ).toHaveLength(4)
    expect(verseLanguageFromTokens(daniel24)).toBe('mixed')
  })

  it('returns mixed for the Genesis 31:47 shape (Jegar-sahadutha inside a Hebrew verse)', () => {
    const genesis3147 = ['HVqw3ms', 'HNcmsa', 'HR', 'ANcbsd', 'ANcbsd', 'HNcmsa']
    expect(hasMixedLanguages(genesis3147)).toBe(true)
    expect(verseLanguageFromTokens(genesis3147)).toBe('mixed')
  })

  it('ignores unclassifiable tokens when the rest agree', () => {
    expect(verseLanguageFromTokens(['HR', null, undefined, '', 'HNcmsa'])).toBe(
      'hebrew',
    )
    expect(verseLanguageFromTokens([null, 'AR', 'G'])).toBe('aramaic')
  })

  it('returns null when nothing can be classified', () => {
    expect(verseLanguageFromTokens([])).toBeNull()
    expect(verseLanguageFromTokens([null, undefined, '', '  '])).toBeNull()
    expect(verseLanguageFromTokens(['G', '?'])).toBeNull()
  })
})

describe('hasMixedLanguages', () => {
  it('is true only when both languages occur', () => {
    expect(hasMixedLanguages(['HR', 'AR'])).toBe(true)
    expect(hasMixedLanguages(['HR', 'HNcmsa'])).toBe(false)
    expect(hasMixedLanguages(['AR', 'ANcbsd'])).toBe(false)
    expect(hasMixedLanguages([null, ''])).toBe(false)
  })
})

describe('VERSE_LANGUAGE_CORRECTIONS', () => {
  it('lists exactly the 18 verses the map mislabels, all Hebrew', () => {
    // Assert the WHOLE set, not a sample. `expect.arrayContaining` with a
    // length check pins only the keys named here, so replacing any of the
    // other nine with a wrong verse would still pass — and this table is the
    // only guard against a mislabelled verse reaching the reader.
    //
    // Every entry below was measured against the live database: these verses
    // contain zero A-prefixed tokens even though `isAramaicBook` claims them.
    expect([...Object.keys(VERSE_LANGUAGE_CORRECTIONS)].sort()).toEqual([
      'Daniel 2:1',
      'Daniel 2:2',
      'Daniel 2:3',
      'Ezra 6:19',
      'Ezra 6:20',
      'Ezra 6:21',
      'Ezra 6:22',
      'Ezra 7:1',
      'Ezra 7:10',
      'Ezra 7:11',
      'Ezra 7:2',
      'Ezra 7:3',
      'Ezra 7:4',
      'Ezra 7:5',
      'Ezra 7:6',
      'Ezra 7:7',
      'Ezra 7:8',
      'Ezra 7:9',
    ])
    expect(Object.values(VERSE_LANGUAGE_CORRECTIONS).every((value) => value === 'hebrew')).toBe(true)
  })

  it('does not try to encode the mixed verses', () => {
    expect(VERSE_LANGUAGE_CORRECTIONS['Daniel 2:4']).toBeUndefined()
    expect(VERSE_LANGUAGE_CORRECTIONS['Genesis 31:47']).toBeUndefined()
  })
})

describe('verseLanguageCorrected', () => {
  it('corrects Daniel 2:1-3 to Hebrew', () => {
    expect(verseLanguageCorrected('Daniel', 2, 1)).toBe('hebrew')
    expect(verseLanguageCorrected('Daniel', 2, 2)).toBe('hebrew')
    expect(verseLanguageCorrected('Daniel', 2, 3)).toBe('hebrew')
    expect(verseLanguageCorrection('Daniel', 2, 2)).toBe('hebrew')
  })

  it('puts the Ezra 4:8-6:18 boundary exactly at 6:19', () => {
    expect(verseLanguageCorrected('Ezra', 4, 8)).toBe('aramaic')
    expect(verseLanguageCorrected('Ezra', 5, 1)).toBe('aramaic')
    // Ezra 6:18 closes the Aramaic section; 6:19-22 are Hebrew.
    expect(verseLanguageCorrected('Ezra', 6, 18)).toBe('aramaic')
    expect(verseLanguageCorrected('Ezra', 6, 19)).toBe('hebrew')
    expect(verseLanguageCorrected('Ezra', 6, 20)).toBe('hebrew')
    expect(verseLanguageCorrected('Ezra', 6, 21)).toBe('hebrew')
    expect(verseLanguageCorrected('Ezra', 6, 22)).toBe('hebrew')
  })

  it('puts the Ezra 7:12-26 boundary exactly at 7:12', () => {
    for (let verse = 1; verse <= 11; verse += 1) {
      expect(verseLanguageCorrected('Ezra', 7, verse)).toBe('hebrew')
    }
    expect(verseLanguageCorrected('Ezra', 7, 12)).toBe('aramaic')
    expect(verseLanguageCorrected('Ezra', 7, 26)).toBe('aramaic')
    expect(verseLanguageCorrected('Ezra', 7, 27)).toBe('hebrew')
  })

  it('keeps the genuinely Aramaic verses of Daniel and Jeremiah', () => {
    expect(verseLanguageCorrected('Daniel', 2, 5)).toBe('aramaic')
    expect(verseLanguageCorrected('Daniel', 7, 28)).toBe('aramaic')
    expect(verseLanguageCorrected('Jeremiah', 10, 11)).toBe('aramaic')
    expect(verseLanguageCorrected('Daniel', 1, 21)).toBe('hebrew')
    expect(verseLanguageCorrected('Jeremiah', 10, 12)).toBe('hebrew')
  })

  it('resolves abbreviations and returns null outside the Hebrew/Aramaic corpora', () => {
    expect(verseLanguageCorrected('dan', 2, 1)).toBe('hebrew')
    expect(verseLanguageCorrected('ezr', 6, 20)).toBe('hebrew')
    expect(verseLanguageCorrected('ezr', 7, 12)).toBe('aramaic')
    expect(verseLanguageCorrected('John', 1, 1)).toBeNull()
    expect(verseLanguageCorrected('Genesis', 1, 1)).toBe('hebrew')
  })

  it('still labels Daniel 2:4 at verse level; only the tokens can say mixed', () => {
    expect(verseLanguageCorrected('Daniel', 2, 4)).toBe('aramaic')
  })
})
