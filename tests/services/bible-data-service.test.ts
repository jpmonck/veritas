import { describe, expect, it } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'

/**
 * The service's constructor starts a five-minute cache-cleanup interval, and
 * every public fetch path talks to a provider. The methods exercised here are
 * pure; borrow the prototype so no interval or client is created.
 */
function bareService(): BibleDataService {
  return Object.create(BibleDataService.prototype) as BibleDataService
}

function word(overrides: Partial<OriginalLanguageWord>): OriginalLanguageWord {
  return {
    word: 'λόγος',
    originalLanguage: 'greek',
    transliteration: 'logos',
    definition: 'word, speech, reason',
    ...overrides,
  }
}

describe('detectLanguageFromVerse', () => {
  const detect = (verse: string) =>
    (bareService() as unknown as { detectLanguageFromVerse: (verse: string) => string })
      .detectLanguageFromVerse(verse)

  it('treats New Testament references as Greek', () => {
    expect(detect('John 1:1')).toBe('greek')
    expect(detect('Romans 8:28')).toBe('greek')
    expect(detect('Revelation 22:21')).toBe('greek')
  })

  it('treats Old Testament references as Hebrew', () => {
    expect(detect('Genesis 1:1')).toBe('hebrew')
    expect(detect('Psalms 23:1')).toBe('hebrew')
    expect(detect('Jonah 1:1')).toBe('hebrew')
  })

  it('recognises the Aramaic sections', () => {
    expect(detect('Daniel 2:4')).toBe('aramaic')
    expect(detect('Ezra 4:8')).toBe('aramaic')
    expect(detect('Jeremiah 10:11')).toBe('aramaic')
  })

  it('defaults an empty reference to Greek', () => {
    expect(detect('')).toBe('greek')
  })
})

describe('getLexicalData (offline lexicon fallback)', () => {
  async function lookup(term: string, verse: string) {
    const service = bareService()
    // Skip the primary original-language source, which is database-backed.
    ;(service as unknown as { getOriginalLanguageData: () => Promise<never[]> })
      .getOriginalLanguageData = async () => []
    return service.getLexicalData(term, verse)
  }

  it('resolves heaven and earth to Greek in a Greek passage', () => {
    // Regression: the Hebrew fallback entries were registered under the keys
    // `heaven` and `earth` in the Greek lexicon, so the later literal
    // properties overwrote the Greek definitions and John 1:1's οὐρανός
    // resolved to שָׁמַיִם.
    return Promise.all([lookup('heaven', 'John 1:1'), lookup('earth', 'John 1:1')]).then(
      ([heaven, earth]) => {
        expect(heaven).toMatchObject({
          word: 'οὐρανός',
          originalLanguage: 'greek',
          strongsNumber: 'G3772',
        })
        expect(earth).toMatchObject({
          word: 'γῆ',
          originalLanguage: 'greek',
          strongsNumber: 'G1093',
        })
        expect(heaven?.word).not.toBe('שָׁמַיִם')
        expect(earth?.word).not.toBe('אֶרֶץ')
      },
    )
  })

  it('still resolves heaven and earth to Hebrew in a Hebrew passage', async () => {
    await expect(lookup('heaven', 'Genesis 1:1')).resolves.toMatchObject({
      word: 'שָׁמַיִם',
      originalLanguage: 'hebrew',
      strongsNumber: 'H8064',
    })
    await expect(lookup('earth', 'Genesis 1:1')).resolves.toMatchObject({
      word: 'אֶרֶץ',
      originalLanguage: 'hebrew',
      strongsNumber: 'H776',
    })
  })

  it('keeps distinct Greek and Hebrew entries for the same English gloss', async () => {
    const greek = await lookup('love', 'John 1:1')
    const hebrew = await lookup('love', 'Genesis 1:1')

    expect(greek).toMatchObject({ word: 'ἀγάπη', originalLanguage: 'greek' })
    expect(hebrew).toMatchObject({ word: 'אָהַב', originalLanguage: 'hebrew' })
    expect(greek?.strongsNumber).not.toBe(hebrew?.strongsNumber)
  })

  it('returns null rather than inventing an entry', async () => {
    await expect(lookup('definitely-not-a-bible-word', 'John 1:1')).resolves.toBeNull()
  })
})

describe('matchWordToOriginalLanguage', () => {
  const match = (term: string, words: OriginalLanguageWord[]) =>
    (
      bareService() as unknown as {
        matchWordToOriginalLanguage: (
          word: string,
          data: OriginalLanguageWord[],
        ) => OriginalLanguageWord | null
      }
    ).matchWordToOriginalLanguage(term, words)

  it('matches on transliteration and preserves the lemma', () => {
    const logos = word({ word: 'λόγος', lemma: 'λόγος', transliteration: 'logos' })
    expect(match('logos', [logos])).toBe(logos)
    expect(match('logos', [logos])?.lemma).toBe('λόγος')
  })

  it('matches on a word inside the definition', () => {
    const shepherd = word({
      word: 'ποιμήν',
      lemma: 'ποιμήν',
      transliteration: 'poimēn',
      definition: 'shepherd, pastor',
    })
    expect(match('shepherd', [shepherd])?.word).toBe('ποιμήν')
  })

  it('returns null instead of the nearest word when nothing matches', () => {
    expect(match('zzz', [word({})])).toBeNull()
  })

  it('returns null for an empty word list', () => {
    expect(match('logos', [])).toBeNull()
  })
})

describe('matchWordByPosition', () => {
  const match = (term: string, words: OriginalLanguageWord[], position: number) =>
    (
      bareService() as unknown as {
        matchWordByPosition: (
          word: string,
          data: OriginalLanguageWord[],
          position: number,
          verse: string,
        ) => OriginalLanguageWord | null
      }
    ).matchWordByPosition(term, words, position, 'John 1:1')

  it('returns the word at the exact position when it matches', () => {
    const words = [
      word({ word: 'Ἐν', transliteration: 'en', definition: 'in' }),
      word({ word: 'ἀρχῇ', lemma: 'ἀρχή', transliteration: 'archē', definition: 'beginning' }),
    ]

    expect(match('beginning', words, 1)?.lemma).toBe('ἀρχή')
  })

  it('falls back to text matching for common words', () => {
    const words = [word({ word: 'ἐν', transliteration: 'en', definition: 'in, among' })]
    expect(match('in', words, 0)?.transliteration).toBe('en')
  })

  it('returns null when a negative position is supplied', () => {
    expect(match('logos', [word({})], -1)).toBeNull()
  })
})

describe('private reference and version parsing', () => {
  const service = () => bareService() as unknown as {
    parseReference: (ref: string) => unknown
    normalizeVersion: (name: string | null | undefined) => string
    mapVersionToBibleAPI: (version: string) => string
  }

  it('parses a verse reference', () => {
    expect(service().parseReference('John 1:14')).toEqual({
      book: 'john',
      bookRaw: 'John',
      chapter: 1,
      verse: 14,
    })
    expect(service().parseReference('John')).toBeNull()
  })

  it('normalizes translation names to the schema enum', () => {
    expect(service().normalizeVersion(null)).toBe('KJV')
    expect(service().normalizeVersion('English Standard Version')).toBe('ESV')
    expect(service().normalizeVersion('esv')).toBe('ESV')
    expect(service().normalizeVersion('New International Version')).toBe('NIV')
    expect(service().normalizeVersion('New American Standard Bible')).toBe('NASB')
    expect(service().normalizeVersion('King James Version')).toBe('KJV')
    expect(service().normalizeVersion('World English Bible')).toBe('KJV')
    expect(service().normalizeVersion('not a translation')).toBe('KJV')
  })

  it('maps versions to what bible-api.com serves', () => {
    expect(service().mapVersionToBibleAPI('ESV')).toBe('web')
    expect(service().mapVersionToBibleAPI('NIV')).toBe('web')
    expect(service().mapVersionToBibleAPI('KJV')).toBe('kjv')
  })
})
