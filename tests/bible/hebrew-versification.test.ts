/**
 * English/Hebrew coordinate translation for Psalms.
 *
 * The stored occurrence rows keep MT numbering, where the superscription is a
 * verse of its own in 63 psalms. Every caller reads English numbering, so
 * English Psalm 3:8 is stored as Hebrew 3:9. Before the map covered Psalms the
 * lookup returned Hebrew 3:8 — a real but adjacent verse — so the reader and the
 * verifier agreed on the wrong text.
 *
 * The map is measured, not traditional. `scripts/audit-psalm-superscriptions.ts`
 * derives it from morphhb's KJV notes; these tests pin the shape at the points
 * most likely to drift: a shifted psalm, an untitled one, a two-verse title, the
 * irregular split in Psalm 13, the reverse direction and the chapter sources.
 */
import { describe, expect, it } from 'vitest'

import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import {
  HEBREW_CHAPTER_SOURCES,
  PSALM_SUPERSCRIPTION_VERSES,
  englishChapterSources,
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '@/lib/bible/hebrew-versification'

/** Psalms the corpus gives no separate title verse, including the ones tradition lists. */
const UNTITLED = [
  1, 2, 10, 33, 43, 71, 91, 93, 94, 95, 96, 97, 99, 104, 105, 106, 107, 111, 112, 113, 114, 115,
  116, 117, 118, 119, 135, 136, 137, 146, 147, 148, 149, 150,
]

describe('psalm superscription map', () => {
  it('is the 62 measured constant shifts, not the traditional list of titles', () => {
    expect(PSALM_SUPERSCRIPTION_VERSES.size).toBe(62)
    expect([...PSALM_SUPERSCRIPTION_VERSES].filter(([, offset]) => offset === 2)).toEqual([
      [51, 2],
      [52, 2],
      [54, 2],
      [60, 2],
    ])
    for (const chapter of UNTITLED) expect(PSALM_SUPERSCRIPTION_VERSES.has(chapter)).toBe(false)
  })

  it('leaves every psalm without a separate title verse on its own numbering', () => {
    for (let chapter = 1; chapter <= 150; chapter += 1) {
      // 13 is the split chapter: it has a title verse but is not a constant shift.
      if (chapter === 13 || PSALM_SUPERSCRIPTION_VERSES.has(chapter)) continue
      expect(englishToHebrewVerse('Psalms', chapter, 1)).toEqual({ chapter, verse: 1 })
    }
  })
})

describe('English to Hebrew psalm verses', () => {
  it('shifts a titled psalm by one verse', () => {
    expect(englishToHebrewVerse('Psalms', 3, 8)).toEqual({ chapter: 3, verse: 9 })
    expect(englishToHebrewVerse('Psalms', 3, 1)).toEqual({ chapter: 3, verse: 2 })
  })

  it('shifts a two-verse title by two', () => {
    expect(englishToHebrewVerse('Psalms', 51, 1)).toEqual({ chapter: 51, verse: 3 })
    expect(englishToHebrewVerse('Psalms', 51, 19)).toEqual({ chapter: 51, verse: 21 })
  })

  it('leaves an untitled psalm unchanged', () => {
    expect(englishToHebrewVerse('Psalms', 1, 1)).toEqual({ chapter: 1, verse: 1 })
    expect(englishToHebrewVerse('Psalms', 117, 1)).toEqual({ chapter: 117, verse: 1 })
  })

  it('leaves a psalm whose title shares verse 1 unchanged', () => {
    // Psalm 23's title is Hebrew verse 1 together with "The LORD is my
    // shepherd", so both numberings count that line as verse 1.
    expect(englishToHebrewVerse('Psalms', 23, 1)).toEqual({ chapter: 23, verse: 1 })
  })

  it('keeps both halves of Psalm 13 on Hebrew verse 6', () => {
    // English 13:1-5 are Hebrew 13:2-6. English 13:6 is the second half of the
    // same Hebrew verse, so a blanket +1 would look for a verse 7 that the MT
    // does not have.
    expect(englishToHebrewVerse('Psalms', 13, 1)).toEqual({ chapter: 13, verse: 2 })
    expect(englishToHebrewVerse('Psalms', 13, 5)).toEqual({ chapter: 13, verse: 6 })
    expect(englishToHebrewVerse('Psalms', 13, 6)).toEqual({ chapter: 13, verse: 6 })
  })

  it('never remaps Greek', () => {
    expect(englishToHebrewVerse('John', 3, 16)).toEqual({ chapter: 3, verse: 16 })
    expect(hebrewToEnglishVerse('John', 3, 16)).toEqual({ chapter: 3, verse: 16 })
    expect(englishChapterSources('John', 3)).toEqual([
      { chapter: 3, verseFrom: 1, verseTo: 999, displayOffset: 0 },
    ])
  })
})

describe('Hebrew to English psalm verses', () => {
  it('reverses a titled psalm', () => {
    expect(hebrewToEnglishVerse('Psalms', 3, 9)).toEqual({ chapter: 3, verse: 8 })
    expect(hebrewToEnglishVerse('Psalms', 51, 21)).toEqual({ chapter: 51, verse: 19 })
  })

  it('marks a superscription instead of inventing an English verse', () => {
    // English editions print the title as an unnumbered heading. Verse 1 of the
    // English chapter is the first line of the psalm, which is the next Hebrew
    // verse, so returning 1 here would point the reader at a different text.
    expect(hebrewToEnglishVerse('Psalms', 3, 1)).toEqual({
      chapter: 3,
      verse: 1,
      superscription: true,
    })
    expect(hebrewToEnglishVerse('Psalms', 51, 2)).toEqual({
      chapter: 51,
      verse: 2,
      superscription: true,
    })
    expect(hebrewToEnglishVerse('Psalms', 51, 3)).toEqual({ chapter: 51, verse: 1 })
  })

  it('round-trips every English verse of every constant-shift psalm', () => {
    for (const [chapter, offset] of PSALM_SUPERSCRIPTION_VERSES) {
      const english = expectedVerseCount('psalms', chapter)
      expect(english).not.toBeNull()
      for (let verse = 1; verse <= (english ?? 0); verse += 1) {
        expect(hebrewToEnglishVerse('Psalms', chapter, verse + offset)).toEqual({ chapter, verse })
      }
    }
  })

  it('round-trips Psalm 13 except the split last verse', () => {
    for (let verse = 1; verse <= 5; verse += 1) {
      expect(hebrewToEnglishVerse('Psalms', 13, verse + 1)).toEqual({ chapter: 13, verse })
    }
    // Hebrew 13:6 is both English 13:5 and 13:6; the first is the canonical
    // display, so only the 13:5 direction round-trips.
    expect(hebrewToEnglishVerse('Psalms', 13, 6)).toEqual({ chapter: 13, verse: 5 })
  })
})

describe('psalm chapter sources', () => {
  it('skips the title verse and restores English numbering', () => {
    expect(englishChapterSources('Psalms', 3)).toEqual([
      { chapter: 3, verseFrom: 2, verseTo: 999, displayOffset: -1 },
    ])
    expect(englishChapterSources('Psalms', 51)).toEqual([
      { chapter: 51, verseFrom: 3, verseTo: 999, displayOffset: -2 },
    ])
  })

  it('leaves an untitled psalm on the whole Hebrew chapter', () => {
    expect(englishChapterSources('Psalms', 1)).toEqual([
      { chapter: 1, verseFrom: 1, verseTo: 999, displayOffset: 0 },
    ])
  })

  it('repeats the split verse so English Psalm 13 keeps all six verses', () => {
    // The corpus has no sub-verse boundary, so Hebrew 13:6's words cannot be
    // split between English 13:5 and 13:6. Repeating the source keeps the
    // English chapter six verses long; dropping it would end the chapter at 5.
    expect(englishChapterSources('Psalms', 13)).toEqual([
      { chapter: 13, verseFrom: 2, verseTo: 6, displayOffset: -1 },
      { chapter: 13, verseFrom: 6, verseTo: 6, displayOffset: 0 },
    ])
  })

  it('keeps the Joel split intact', () => {
    expect(englishChapterSources('Joel', 2)).toEqual([
      { chapter: 2, verseFrom: 1, verseTo: 27, displayOffset: 0 },
      { chapter: 3, verseFrom: 1, verseTo: 5, displayOffset: 27 },
    ])
  })
})

describe('Daniel versification', () => {
  it('moves English 4:1-3 to the tail of Hebrew chapter 3', () => {
    expect(englishToHebrewVerse('Daniel', 4, 1)).toEqual({ chapter: 3, verse: 31 })
    expect(englishToHebrewVerse('Daniel', 4, 2)).toEqual({ chapter: 3, verse: 32 })
    expect(englishToHebrewVerse('Daniel', 4, 3)).toEqual({ chapter: 3, verse: 33 })
  })

  it('moves English 4:4-37 to Hebrew 4:1-34', () => {
    // The live defect was here: the unmapped lookup asked for Hebrew 4:4, the
    // seventh verse of the chapter, while the reader was on the fourth.
    expect(englishToHebrewVerse('Daniel', 4, 4)).toEqual({ chapter: 4, verse: 1 })
    expect(englishToHebrewVerse('Daniel', 4, 37)).toEqual({ chapter: 4, verse: 34 })
  })

  it('moves English 5:31 to Hebrew 6:1', () => {
    expect(englishToHebrewVerse('Daniel', 5, 1)).toEqual({ chapter: 5, verse: 1 })
    expect(englishToHebrewVerse('Daniel', 5, 30)).toEqual({ chapter: 5, verse: 30 })
    expect(englishToHebrewVerse('Daniel', 5, 31)).toEqual({ chapter: 6, verse: 1 })
  })

  it('shifts English 6 by one into Hebrew 6:2-29', () => {
    expect(englishToHebrewVerse('Daniel', 6, 1)).toEqual({ chapter: 6, verse: 2 })
    expect(englishToHebrewVerse('Daniel', 6, 28)).toEqual({ chapter: 6, verse: 29 })
  })

  it('leaves chapters 1-3 within their English range and 7-12 alone', () => {
    for (const chapter of [1, 2, 3, 7, 8, 9, 10, 11, 12]) {
      const count = expectedVerseCount('daniel', chapter)
      expect(count).not.toBeNull()
      for (let verse = 1; verse <= (count ?? 0); verse += 1) {
        expect(englishToHebrewVerse('Daniel', chapter, verse)).toEqual({ chapter, verse })
      }
    }
  })

  it('reverses every stored Daniel verse exactly', () => {
    expect(hebrewToEnglishVerse('Daniel', 3, 31)).toEqual({ chapter: 4, verse: 1 })
    expect(hebrewToEnglishVerse('Daniel', 3, 33)).toEqual({ chapter: 4, verse: 3 })
    expect(hebrewToEnglishVerse('Daniel', 4, 1)).toEqual({ chapter: 4, verse: 4 })
    expect(hebrewToEnglishVerse('Daniel', 4, 34)).toEqual({ chapter: 4, verse: 37 })
    expect(hebrewToEnglishVerse('Daniel', 6, 2)).toEqual({ chapter: 6, verse: 1 })
    expect(hebrewToEnglishVerse('Daniel', 6, 29)).toEqual({ chapter: 6, verse: 28 })
  })

  it('flags Hebrew 6:1 instead of silently calling it English 6:1', () => {
    // English 6:1 is Hebrew 6:2. Calling Hebrew 6:1 "6:1" would return a real
    // English verse with the wrong text, so the reverse moves back to 5:31 and
    // marks the chapter boundary.
    expect(hebrewToEnglishVerse('Daniel', 6, 1)).toEqual({
      chapter: 5,
      verse: 31,
      chapterBoundary: true,
    })
    // Every other reverse is a plain coordinate, including the chapter moves
    // into English 4 where no same-chapter English verse competes.
    expect(hebrewToEnglishVerse('Daniel', 3, 31)).not.toHaveProperty('chapterBoundary')
    expect(hebrewToEnglishVerse('Daniel', 4, 1)).not.toHaveProperty('chapterBoundary')
    expect(hebrewToEnglishVerse('Daniel', 6, 2)).not.toHaveProperty('chapterBoundary')
  })

  it('round-trips every English Daniel verse, flagging only 5:31', () => {
    for (let chapter = 1; chapter <= 12; chapter += 1) {
      const count = expectedVerseCount('daniel', chapter)
      expect(count).not.toBeNull()
      for (let verse = 1; verse <= (count ?? 0); verse += 1) {
        const stored = englishToHebrewVerse('Daniel', chapter, verse)
        const shown = hebrewToEnglishVerse('Daniel', stored.chapter, stored.verse)
        expect({ chapter: shown.chapter, verse: shown.verse }).toEqual({ chapter, verse })
        const shouldFlag = chapter === 5 && verse === 31
        expect(Boolean(shown.chapterBoundary)).toBe(shouldFlag)
      }
    }
  })
})

describe('Daniel chapter sources', () => {
  it('reads English 4 from Hebrew 3:31-33 and Hebrew 4:1-34', () => {
    expect(englishChapterSources('Daniel', 4)).toEqual([
      { chapter: 3, verseFrom: 31, verseTo: 33, displayOffset: -30 },
      { chapter: 4, verseFrom: 1, verseTo: 34, displayOffset: 3 },
    ])
  })

  it('stops English 3 at Hebrew 3:30, leaving 31-33 to English 4', () => {
    expect(englishChapterSources('Daniel', 3)).toEqual([
      { chapter: 3, verseFrom: 1, verseTo: 30, displayOffset: 0 },
    ])
  })

  it('reads English 5 from Hebrew 5:1-30 plus Hebrew 6:1', () => {
    expect(englishChapterSources('Daniel', 5)).toEqual([
      { chapter: 5, verseFrom: 1, verseTo: 30, displayOffset: 0 },
      { chapter: 6, verseFrom: 1, verseTo: 1, displayOffset: 30 },
    ])
  })

  it('reads English 6 from Hebrew 6:2-29', () => {
    expect(englishChapterSources('Daniel', 6)).toEqual([
      { chapter: 6, verseFrom: 2, verseTo: 29, displayOffset: -1 },
    ])
  })

  it('leaves an unmoved Daniel chapter on the whole Hebrew chapter', () => {
    expect(englishChapterSources('Daniel', 7)).toEqual([
      { chapter: 7, verseFrom: 1, verseTo: 999, displayOffset: 0 },
    ])
  })
})

describe('historical-book versification', () => {
  it('is the measured 73 table entries across 23 books', () => {
    expect(Object.keys(HEBREW_CHAPTER_SOURCES)).toHaveLength(23)
    const chapters = Object.values(HEBREW_CHAPTER_SOURCES).reduce(
      (total, book) => total + Object.keys(book).length,
      0,
    )
    expect(chapters).toBe(73)
  })

  it('moves a single verse across a chapter boundary in both directions', () => {
    // Genesis 32:1-2 is English 31:55-32:1. Hebrew 32:1 is the last verse of
    // English 31, and English 32:1 is Hebrew 32:2.
    expect(englishToHebrewVerse('Genesis', 31, 55)).toEqual({ chapter: 32, verse: 1 })
    expect(englishToHebrewVerse('Genesis', 32, 1)).toEqual({ chapter: 32, verse: 2 })
    expect(hebrewToEnglishVerse('Genesis', 32, 1)).toEqual({
      chapter: 31,
      verse: 55,
      chapterBoundary: true,
    })
    expect(hebrewToEnglishVerse('Genesis', 32, 2)).toEqual({ chapter: 32, verse: 1 })
    expect(englishChapterSources('Genesis', 31)).toEqual([
      { chapter: 31, verseFrom: 1, verseTo: 54, displayOffset: 0 },
      { chapter: 32, verseFrom: 1, verseTo: 1, displayOffset: 54 },
    ])
    expect(englishChapterSources('Genesis', 32)).toEqual([
      { chapter: 32, verseFrom: 2, verseTo: 33, displayOffset: -1 },
    ])
  })

  it('reads a split English chapter from two Hebrew chapters', () => {
    // English 1 Chronicles 6 = Hebrew 5:27-41 (English 6:1-15) plus Hebrew
    // 6:1-66 (English 6:16-81).
    expect(englishToHebrewVerse('1 Chronicles', 6, 1)).toEqual({ chapter: 5, verse: 27 })
    expect(englishToHebrewVerse('1 Chronicles', 6, 15)).toEqual({ chapter: 5, verse: 41 })
    expect(englishToHebrewVerse('1 Chronicles', 6, 16)).toEqual({ chapter: 6, verse: 1 })
    expect(englishToHebrewVerse('1 Chronicles', 6, 81)).toEqual({ chapter: 6, verse: 66 })
    expect(englishChapterSources('1 Chronicles', 6)).toEqual([
      { chapter: 5, verseFrom: 27, verseTo: 41, displayOffset: -26 },
      { chapter: 6, verseFrom: 1, verseTo: 66, displayOffset: 15 },
    ])
    // English chapter 5 stops at verse 26; Hebrew 5:27-41 belong to chapter 6.
    expect(englishChapterSources('1 Chronicles', 5)).toEqual([
      { chapter: 5, verseFrom: 1, verseTo: 26, displayOffset: 0 },
    ])
  })

  it('returns the first Hebrew verse of a combined verse and records it', () => {
    // English 1 Chronicles 12:4 prints Hebrew 12:4 and 12:5. The first is
    // returned, and both chapters' sources overlap at display 4 so a chapter
    // read keeps both halves.
    expect(englishToHebrewVerse('1 Chronicles', 12, 4)).toEqual({
      chapter: 12,
      verse: 4,
      combined: true,
    })
    expect(hebrewToEnglishVerse('1 Chronicles', 12, 5)).toEqual({
      chapter: 12,
      verse: 4,
      combined: true,
    })
    expect(englishChapterSources('1 Chronicles', 12)).toEqual([
      { chapter: 12, verseFrom: 1, verseTo: 4, displayOffset: 0 },
      { chapter: 12, verseFrom: 5, verseTo: 41, displayOffset: -1 },
    ])
  })

  it('picks the Hebrew verse that starts a combined display, not its tail', () => {
    // English 1 Kings 22:22 is Hebrew 22:21b plus Hebrew 22:22. Only 22:22
    // starts there, so returning 22:21 would serve most of English 22:21.
    expect(englishToHebrewVerse('1 Kings', 22, 22)).toEqual({
      chapter: 22,
      verse: 22,
      combined: true,
    })
    expect(hebrewToEnglishVerse('1 Kings', 22, 21)).toEqual({
      chapter: 22,
      verse: 21,
      partial: true,
    })
  })

  it('returns the first canonical Hebrew verse for Numbers 26:1', () => {
    // Hebrew 25:19 ("after the plague") is printed at the head of English
    // 26:1, before Hebrew 26:1. The instruction is to return the first, not the
    // longer second half.
    expect(englishToHebrewVerse('Numbers', 26, 1)).toEqual({
      chapter: 25,
      verse: 19,
      combined: true,
    })
    expect(hebrewToEnglishVerse('Numbers', 26, 1)).toEqual({
      chapter: 26,
      verse: 1,
      combined: true,
    })
  })

  it('duplicates a split verse at both English displays', () => {
    // Hebrew Isaiah 63:19 is printed as English 63:19 and 64:1. The whole
    // Hebrew verse is repeated, the Psalm 13 precedent, because the corpus has
    // no sub-verse boundary.
    expect(englishToHebrewVerse('Isaiah', 64, 1)).toEqual({
      chapter: 63,
      verse: 19,
      partial: true,
    })
    expect(hebrewToEnglishVerse('Isaiah', 63, 19)).toEqual({
      chapter: 63,
      verse: 19,
      partial: true,
    })
    expect(englishChapterSources('Isaiah', 64)).toEqual([
      { chapter: 63, verseFrom: 19, verseTo: 19, displayOffset: -18 },
      { chapter: 64, verseFrom: 1, verseTo: 11, displayOffset: 1 },
    ])
  })

  it('handles a boundary inside a verse without serving the adjacent verse', () => {
    // Hebrew 1 Kings 18:34 is English 18:33b and 18:34. A single-verse read of
    // either English verse returns 18:34 and flags the overlap; a chapter read
    // repeats it so neither display loses text.
    expect(englishToHebrewVerse('1 Kings', 18, 33)).toEqual({
      chapter: 18,
      verse: 33,
      combined: true,
    })
    expect(englishToHebrewVerse('1 Kings', 18, 34)).toEqual({
      chapter: 18,
      verse: 34,
      partial: true,
    })
    expect(hebrewToEnglishVerse('1 Kings', 18, 34)).toEqual({
      chapter: 18,
      verse: 33,
      partial: true,
      combined: true,
    })
    expect(englishChapterSources('1 Kings', 18)).toEqual([
      { chapter: 18, verseFrom: 1, verseTo: 33, displayOffset: 0 },
      { chapter: 18, verseFrom: 34, verseTo: 34, displayOffset: -1 },
      { chapter: 18, verseFrom: 34, verseTo: 46, displayOffset: 0 },
    ])
  })

  it('marks Nehemiah 7:68 unresolved instead of guessing a neighbour', () => {
    expect(englishToHebrewVerse('Nehemiah', 7, 68)).toEqual({
      chapter: 7,
      verse: 68,
      unresolved: true,
    })
    // Hebrew 7:68 is English 7:69: English prints a verse the Hebrew lacks.
    expect(hebrewToEnglishVerse('Nehemiah', 7, 68)).toEqual({ chapter: 7, verse: 69 })
    expect(englishChapterSources('Nehemiah', 7)).toEqual([
      { chapter: 7, verseFrom: 1, verseTo: 67, displayOffset: 0 },
      { chapter: 7, verseFrom: 68, verseTo: 72, displayOffset: 1 },
    ])
    // Display 68 is the gap, so no source produces it.
    const displays = englishChapterSources('Nehemiah', 7).flatMap((source) =>
      Array.from(
        { length: Math.min(source.verseTo, 72) - source.verseFrom + 1 },
        (_, index) => source.verseFrom + index + source.displayOffset,
      ),
    )
    expect(displays).not.toContain(68)
  })

  it('accepts the BIBLE_BOOKS spelling "Song of Songs"', () => {
    expect(englishToHebrewVerse('Song of Songs', 7, 1)).toEqual({ chapter: 7, verse: 2 })
    expect(englishChapterSources('Song of Songs', 7)).toEqual(
      englishChapterSources('Song of Solomon', 7),
    )
    // Hebrew 7:1 is English 6:13; English 7:1 is Hebrew 7:2.
    expect(hebrewToEnglishVerse('Song of Songs', 7, 1)).toEqual({
      chapter: 6,
      verse: 13,
      chapterBoundary: true,
    })
    expect(hebrewToEnglishVerse('Song of Songs', 7, 2)).toEqual({ chapter: 7, verse: 1 })
  })

  it('does not over-map books or chapters the corpus leaves alone', () => {
    const untouched: Array<[string, number, number]> = [
      ['Genesis', 1, 1],
      ['1 Chronicles', 1, 1],
      ['Deuteronomy', 1, 1],
      ['Exodus', 1, 1],
      ['Isaiah', 1, 1],
      ['Hosea', 3, 1],
      ['Nehemiah', 1, 1],
      ['Song of Solomon', 1, 1],
      ['Joshua', 1, 1],
      ['Ruth', 1, 1],
      ['Proverbs', 1, 1],
      ['Amos', 1, 1],
    ]
    for (const [book, chapter, verse] of untouched) {
      expect(englishToHebrewVerse(book, chapter, verse)).toEqual({ chapter, verse })
      expect(hebrewToEnglishVerse(book, chapter, verse)).toEqual({ chapter, verse })
      expect(englishChapterSources(book, chapter)).toEqual([
        { chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 },
      ])
    }
  })

  it('round-trips every English verse in the measured table, or flags it', () => {
    for (const [book, chapters] of Object.entries(HEBREW_CHAPTER_SOURCES)) {
      for (const chapterText of Object.keys(chapters)) {
        const chapter = Number(chapterText)
        const count = expectedVerseCount(book.toLowerCase(), chapter)
        expect(count).not.toBeNull()
        for (let verse = 1; verse <= (count ?? 0); verse += 1) {
          const stored = englishToHebrewVerse(book, chapter, verse)
          if (stored.unresolved) {
            // The one English verse with no Hebrew text.
            expect([book, chapter, verse]).toEqual(['Nehemiah', 7, 68])
            continue
          }
          const shown = hebrewToEnglishVerse(book, stored.chapter, stored.verse)
          if (stored.partial) {
            // A verse boundary inside a verse cannot round-trip to both
            // displays; either it returns the same display or the earlier one,
            // and the latter must be flagged.
            expect(shown.partial || (shown.chapter === chapter && shown.verse === verse)).toBe(true)
          } else {
            expect({ chapter: shown.chapter, verse: shown.verse }).toEqual({ chapter, verse })
          }
        }
      }
    }
  })
})
