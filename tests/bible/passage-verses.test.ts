/**
 * The display-number proof for the chapter route.
 *
 * `getChapterUnits` returns display units, but it also returns the empty slots
 * an edition refuses to print. Dropping those slots is correct only if the
 * remaining article numbers are read from the units themselves; this test is
 * what stops a filter from silently shifting every later verse.
 */
import { describe, expect, it } from 'vitest'

import { emptyVerseUnit } from '@/lib/bible/verse-unit'
import { passageVerses, printedVerseCount } from '@/lib/bible/passage-verses'

function units(book: string, chapter: number, verses: readonly number[], corpus: 'greek' | 'hebrew' = 'hebrew') {
  return verses.map((verse) =>
    emptyVerseUnit({ reference: `${book} ${chapter}:${verse}`, corpus }),
  )
}

describe('passageVerses', () => {
  it('keeps every printed verse of a 12-verse chapter', () => {
    const chapter = Array.from({ length: 12 }, (_, index) => index + 1)
    const result = passageVerses({ name: 'Psalms' }, 30, units('Psalms', 30, chapter), 'ESV')
    expect(result.map((entry) => entry.verse)).toEqual(chapter)
  })

  it('drops an ESV omitted slot without renumbering the verses after it', () => {
    const chapter = Array.from({ length: 27 }, (_, index) => index + 1)
    const result = passageVerses(
      { name: 'Matthew' },
      17,
      units('Matthew', 17, chapter),
      'ESV',
    )
    expect(result).toHaveLength(26)
    expect(result.map((entry) => entry.verse)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26,
      27,
    ])
    // The article after the gap still carries verse 22, not index-derived 21.
    expect(result.find((entry) => entry.unit.reference === 'Matthew 17:22')?.verse).toBe(22)
  })

  it('keeps a verse 15 that has no stored source (3 John)', () => {
    const chapter = Array.from({ length: 15 }, (_, index) => index + 1)
    const result = passageVerses({ name: '3 John' }, 1, units('3 John', 1, chapter, 'greek'), 'ESV')
    expect(result.map((entry) => entry.verse)).toEqual(chapter)
    expect(result.at(-1)?.unit.source.coverage.complete).toBe(false)
  })

  it('refuses a unit from the wrong chapter rather than mislabelling it', () => {
    expect(() =>
      passageVerses({ name: 'Genesis' }, 1, units('Genesis', 2, [1, 2]), 'ESV'),
    ).toThrow(/belongs to chapter 2/)
  })

  it('refuses a gap the edition does print', () => {
    expect(() =>
      passageVerses({ name: 'Genesis' }, 1, units('Genesis', 1, [1, 2, 4]), 'ESV'),
    ).toThrow(/missing display verse 3/)
  })

  it('refuses a duplicate verse number', () => {
    expect(() =>
      passageVerses({ name: 'Genesis' }, 1, units('Genesis', 1, [1, 1]), 'ESV'),
    ).toThrow(/appears twice/)
  })

  it('refuses a unit without a parseable reference', () => {
    const unit = emptyVerseUnit({ reference: 'Genesis', corpus: 'hebrew' })
    expect(() => passageVerses({ name: 'Genesis' }, 1, [unit], 'ESV')).toThrow(
      /no chapter and verse reference/,
    )
  })
})

describe('printedVerseCount', () => {
  it('is the ESV count minus the slots the ESV omits', () => {
    expect(printedVerseCount({ name: 'Matthew' }, 17, 'ESV')).toBe(26)
    expect(printedVerseCount({ name: 'Psalms' }, 30, 'ESV')).toBe(12)
    expect(printedVerseCount({ name: '3 John' }, 1, 'ESV')).toBe(15)
  })
})
