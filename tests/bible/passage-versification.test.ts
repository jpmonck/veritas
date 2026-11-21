/**
 * The verse-number proof for the chapter pages.
 *
 * The page asks `getChapterUnits` for an English chapter. That service applies
 * `englishChapterSources` (Hebrew/Aramaic) or `greekChapterSources` (Greek) and
 * offsets each stored verse into the display verse. These tests pin the
 * mappings at the chapters where a wrong answer is most likely — and where one
 * has already shipped once — so a chapter page cannot put the wrong verse under
 * a right label.
 *
 * The expected `expectedVerseCount(..., 'ESV')` values are also asserted: the
 * loader uses the ESV counts for the display range, and a count that drifted
 * from the source table would truncate or duplicate verses.
 */
import { describe, expect, it } from 'vitest'

import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import {
  englishChapterSources,
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '@/lib/bible/hebrew-versification'
import {
  englishToGreekVerse,
  greekChapterSources,
  greekToEnglishVerse,
} from '@/lib/bible/greek-versification'

function displayVerse(
  sources: ReadonlyArray<{ chapter: number; verseFrom: number; verseTo: number; displayOffset: number }>,
  storedChapter: number,
  storedVerse: number,
): number | null {
  for (const source of sources) {
    if (source.chapter !== storedChapter) continue
    if (storedVerse < source.verseFrom || storedVerse > source.verseTo) continue
    return storedVerse + source.displayOffset
  }
  return null
}

describe('Psalms 30 (superscription offset)', () => {
  const sources = englishChapterSources('Psalms', 30)

  it('is a 12-verse English chapter whose stored verses start at 2', () => {
    expect(expectedVerseCount('psalms', 30, 'ESV')).toBe(12)
    expect(sources).toEqual([
      { chapter: 30, verseFrom: 2, verseTo: 999, displayOffset: -1 },
    ])
  })

  it('prints stored 30:11 as English 30:10, the documented repair case', () => {
    expect(englishToHebrewVerse('Psalms', 30, 10)).toMatchObject({ chapter: 30, verse: 11 })
    expect(hebrewToEnglishVerse('Psalms', 30, 11)).toEqual({ chapter: 30, verse: 10 })
    expect(displayVerse(sources, 30, 11)).toBe(10)
  })

  it('does not print the superscription as an English verse', () => {
    // Stored 30:1 is the title and lies outside the source window, so display
    // verse 1 is stored 30:2. That is the property the chapter page's first
    // article depends on.
    expect(displayVerse(sources, 30, 1)).toBeNull()
    expect(displayVerse(sources, 30, 2)).toBe(1)
  })
})

describe('Job 41 (chapter split at the Leviathan speech)', () => {
  const sources = englishChapterSources('Job', 41)

  it('is a 34-verse English chapter', () => {
    expect(expectedVerseCount('job', 41, 'ESV')).toBe(34)
  })

  it('routes the first eight English verses back to Job 40', () => {
    expect(englishToHebrewVerse('Job', 41, 1)).toMatchObject({ chapter: 40, verse: 25 })
    expect(displayVerse(sources, 40, 25)).toBe(1)
    expect(displayVerse(sources, 40, 32)).toBe(8)
    expect(displayVerse(sources, 41, 1)).toBe(9)
    expect(displayVerse(sources, 41, 26)).toBe(34)
  })
})

describe('Malachi 3 and 4 (English chapter split)', () => {
  it('keeps Malachi 3 to its 18 English verses and moves the rest to 4', () => {
    expect(expectedVerseCount('malachi', 3, 'ESV')).toBe(18)
    expect(expectedVerseCount('malachi', 4, 'ESV')).toBe(6)
    expect(displayVerse(englishChapterSources('Malachi', 3), 3, 18)).toBe(18)
    // Stored 3:19-24 is English 4:1-6; Malachi 3's page must not show it a
    // second time.
    expect(displayVerse(englishChapterSources('Malachi', 3), 3, 19)).toBeNull()
    expect(englishToHebrewVerse('Malachi', 4, 1)).toMatchObject({ chapter: 3, verse: 19 })
    expect(displayVerse(englishChapterSources('Malachi', 4), 3, 19)).toBe(1)
    expect(displayVerse(englishChapterSources('Malachi', 4), 3, 24)).toBe(6)
  })
})

describe('Daniel 4 (Aramaic chapter boundary)', () => {
  const sources = englishChapterSources('Daniel', 4)

  it('is a 37-verse English chapter whose first three verses are stored Daniel 3', () => {
    expect(expectedVerseCount('daniel', 4, 'ESV')).toBe(37)
    expect(englishToHebrewVerse('Daniel', 4, 1)).toMatchObject({ chapter: 3, verse: 31 })
    expect(displayVerse(sources, 3, 31)).toBe(1)
    expect(displayVerse(sources, 3, 33)).toBe(3)
    expect(displayVerse(sources, 4, 1)).toBe(4)
    expect(displayVerse(sources, 4, 34)).toBe(37)
  })

  it('does not put stored Daniel 3:31-33 on the Daniel 3 page', () => {
    // Daniel 3's English count is 30; the three verses belong to chapter 4.
    expect(expectedVerseCount('daniel', 3, 'ESV')).toBe(30)
    expect(displayVerse(englishChapterSources('Daniel', 3), 3, 31)).toBeNull()
  })
})

describe('2 Corinthians 13 (Greek benediction offset)', () => {
  it('prints stored 13:13 as English 13:14', () => {
    expect(expectedVerseCount('2 corinthians', 13, 'ESV')).toBe(14)
    expect(englishToGreekVerse('2 Corinthians', 13, 14)).toMatchObject({
      chapter: 13,
      verse: 13,
    })
    expect(greekToEnglishVerse('2 Corinthians', 13, 13)).toEqual({ chapter: 13, verse: 14 })
  })

  it('documents the shared stored verse 12 that both English 12 and 13 read', () => {
    // The stored source prints the greeting and "all the saints greet you" as
    // one verse. The page cannot split tokens, so it renders the same stored
    // source on both English verses and says so; the English AIV rows are 12
    // and 13 separately. This test pins the mapping that note describes.
    const sources = greekChapterSources('2 Corinthians', 13)
    expect(sources).toEqual([
      { chapter: 13, verseFrom: 1, verseTo: 12, displayOffset: 0 },
      { chapter: 13, verseFrom: 12, verseTo: 13, displayOffset: 1 },
    ])
    // Stored 12 falls in both windows: display 12 from the first, display 13
    // from the second. Stored 13 moves to display 14.
    const displays = sources
      .filter((source) => source.chapter === 13 && 12 >= source.verseFrom && 12 <= source.verseTo)
      .map((source) => 12 + source.displayOffset)
    expect(displays).toEqual([12, 13])
    expect(displayVerse(sources, 13, 13)).toBe(14)
  })
})

describe('3 John (combined final verse)', () => {
  it('displays stored 14 and 15 as English 14, and English 15 has no stored source', () => {
    expect(expectedVerseCount('3 john', 1, 'ESV')).toBe(15)
    const sources = greekChapterSources('3 John', 1)
    expect(sources).toEqual([
      { chapter: 1, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      { chapter: 1, verseFrom: 15, verseTo: 15, displayOffset: -1 },
    ])
    expect(displayVerse(sources, 1, 14)).toBe(14)
    // The second window moves stored 15 onto display 14, so display 14's unit
    // is the combined stored verse while display 15 has no Greek tokens. The
    // cached AIV row for 3 John 1:15 still exists and is rendered separately;
    // the page states the source gap instead of inventing a Greek line for 15.
    expect(displayVerse(sources, 1, 15)).toBe(14)
    expect(englishToGreekVerse('3 John', 1, 15)).toMatchObject({ chapter: 1, verse: 15 })
  })
})
