/**
 * English/Greek coordinate translation for the New Testament.
 *
 * `greek_occurrences` is keyed on TAGNT's primary reference, the NRSV's
 * numbering. English Protestant Bibles print the KJV brackets TAGNT records
 * beside that reference, and the loader drops them, so a handful of chapters
 * were silently off by a verse. The live defect was 2 Corinthians 13:13: the
 * reader asked for "Greet one another with a holy kiss / All the saints greet
 * you", storage answered with stored 13:13, and that row is the benediction
 * English prints as 13:14. The reader and the verifier agreed on the wrong
 * text, because both read the same unmapped coordinate.
 *
 * `scripts/audit-greek-versification.ts` re-derives the whole table from
 * TAGNT. These tests pin the shapes most likely to drift: a boundary inside a
 * verse, a verse that moves across a chapter boundary, a swap, the edition-
 * dependent Roman doxology, and the identity chapters that must not move.
 */
import { describe, expect, it } from 'vitest'

import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import {
  GREEK_CHAPTER_SOURCES,
  englishToGreekVerse,
  greekChapterSources,
  greekToEnglishVerse,
} from '@/lib/bible/greek-versification'

describe('Greek versification table', () => {
  it('is the measured 38 chapters from TAGNT', () => {
    const chapters = Object.values(GREEK_CHAPTER_SOURCES).reduce(
      (total, book) => total + Object.keys(book).length,
      0,
    )
    expect(chapters).toBe(38)
  })

  it('leaves the 222 unchanged chapters on their own numbering', () => {
    const untouched: Array<[string, number, number]> = [
      ['John', 3, 16],
      ['Romans', 8, 1],
      ['Matthew', 1, 1],
      ['1 Corinthians', 13, 4],
      ['Revelation', 1, 1],
    ]
    for (const [book, chapter, verse] of untouched) {
      expect(englishToGreekVerse(book, chapter, verse)).toEqual({ chapter, verse })
      expect(greekToEnglishVerse(book, chapter, verse)).toEqual({ chapter, verse })
      expect(greekChapterSources(book, chapter)).toEqual([
        { chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 },
      ])
    }
  })
})

describe('2 Corinthians 13', () => {
  it('reads English 13:13 from stored 13:12 instead of the benediction', () => {
    // Stored 13:12 prints English 13:12 and 13:13; stored 13:13 is the
    // benediction English prints as 13:14. Returning stored 13:13 here was the
    // live wrong-verse defect.
    expect(englishToGreekVerse('2 Corinthians', 13, 13)).toEqual({
      chapter: 13,
      verse: 12,
      partial: true,
    })
  })

  it('reads English 13:14 from the benediction at stored 13:13', () => {
    expect(englishToGreekVerse('2 Corinthians', 13, 14)).toEqual({ chapter: 13, verse: 13 })
    expect(greekToEnglishVerse('2 Corinthians', 13, 13)).toEqual({ chapter: 13, verse: 14 })
  })

  it('flags both English halves of stored 13:12 as partial', () => {
    expect(englishToGreekVerse('2 Corinthians', 13, 12)).toEqual({
      chapter: 13,
      verse: 12,
      partial: true,
    })
    expect(greekToEnglishVerse('2 Corinthians', 13, 12)).toEqual({
      chapter: 13,
      verse: 12,
      partial: true,
    })
  })

  it('reads the English chapter as stored 13:1-13', () => {
    expect(greekChapterSources('2 Corinthians', 13)).toEqual([
      { chapter: 13, verseFrom: 1, verseTo: 12, displayOffset: 0 },
      { chapter: 13, verseFrom: 12, verseTo: 13, displayOffset: 1 },
    ])
  })
})

describe('3 John 1', () => {
  it('joins stored 1:14 and 1:15 at English 1:14', () => {
    expect(englishToGreekVerse('3 John', 1, 14)).toEqual({
      chapter: 1,
      verse: 14,
      combined: true,
    })
    expect(greekToEnglishVerse('3 John', 1, 15)).toEqual({
      chapter: 1,
      verse: 14,
      combined: true,
    })
  })

  it('stops the English chapter at 14 despite the 15 stored verses', () => {
    expect(greekChapterSources('3 John', 1)).toEqual([
      { chapter: 1, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      { chapter: 1, verseFrom: 15, verseTo: 15, displayOffset: -1 },
    ])
  })
})

describe('Revelation 12 and 13', () => {
  it('moves stored 12:18 to the head of English 13:1', () => {
    expect(englishToGreekVerse('Revelation', 13, 1)).toEqual({
      chapter: 12,
      verse: 18,
      combined: true,
    })
    expect(greekToEnglishVerse('Revelation', 12, 18)).toEqual({
      chapter: 13,
      verse: 1,
      chapterBoundary: true,
      combined: true,
    })
  })

  it('stops English Revelation 12 at verse 17', () => {
    expect(greekChapterSources('Revelation', 12)).toEqual([
      { chapter: 12, verseFrom: 1, verseTo: 17, displayOffset: 0 },
    ])
    expect(greekChapterSources('Revelation', 13)).toEqual([
      { chapter: 12, verseFrom: 18, verseTo: 18, displayOffset: -17 },
      { chapter: 13, verseFrom: 1, verseTo: 18, displayOffset: 0 },
    ])
  })
})

describe('Philippians 1', () => {
  it('swaps stored 1:16 and 1:17 without flagging either', () => {
    // The whole verse moves, so each English number carries the right text.
    expect(englishToGreekVerse('Philippians', 1, 16)).toEqual({ chapter: 1, verse: 17 })
    expect(englishToGreekVerse('Philippians', 1, 17)).toEqual({ chapter: 1, verse: 16 })
    expect(greekToEnglishVerse('Philippians', 1, 16)).toEqual({ chapter: 1, verse: 17 })
    expect(greekToEnglishVerse('Philippians', 1, 17)).toEqual({ chapter: 1, verse: 16 })
  })

  it('expands chapter sources in English order, not stored order', () => {
    expect(greekChapterSources('Philippians', 1)).toEqual([
      { chapter: 1, verseFrom: 1, verseTo: 15, displayOffset: 0 },
      { chapter: 1, verseFrom: 17, verseTo: 17, displayOffset: -1 },
      { chapter: 1, verseFrom: 16, verseTo: 16, displayOffset: 1 },
      { chapter: 1, verseFrom: 18, verseTo: 30, displayOffset: 0 },
    ])
  })
})

describe('Romans 14 and 16', () => {
  it('serves the WEB doxology at 14:24-26 from stored 16:25-27', () => {
    // WEB prints the doxology at 14:24-26; the stored text keeps the KJV/ESV
    // placement at 16:25-27. A WEB reader at 14:24 must see the doxology.
    expect(englishToGreekVerse('Romans', 14, 24)).toEqual({
      chapter: 16,
      verse: 25,
      partial: true,
    })
    expect(englishToGreekVerse('Romans', 14, 25)).toEqual({ chapter: 16, verse: 26 })
    expect(englishToGreekVerse('Romans', 14, 26)).toEqual({ chapter: 16, verse: 27 })
    expect(greekChapterSources('Romans', 14)).toEqual([
      { chapter: 14, verseFrom: 1, verseTo: 23, displayOffset: 0 },
      { chapter: 16, verseFrom: 25, verseTo: 27, displayOffset: -1 },
    ])
  })

  it('keeps the KJV placement at 16:25-27, flagged at the WEB slot', () => {
    // 16:25 is a footnote-only slot in WEB, so the same stored verse is also
    // displayed at WEB 14:24 and the mapping is not one-to-one. 16:26-27 are
    // exact for KJV and out of range for WEB.
    expect(englishToGreekVerse('Romans', 16, 25)).toEqual({
      chapter: 16,
      verse: 25,
      partial: true,
    })
    expect(englishToGreekVerse('Romans', 16, 26)).toEqual({ chapter: 16, verse: 26 })
    expect(englishToGreekVerse('Romans', 16, 27)).toEqual({ chapter: 16, verse: 27 })
    expect(greekChapterSources('Romans', 16)).toEqual([
      { chapter: 16, verseFrom: 1, verseTo: 25, displayOffset: 0 },
    ])
  })

  it('labels stored 16:25-27 with WEB placement for lexicon browsing', () => {
    // The reverse direction has to pick one edition. The app's canonical
    // English numbering is WEB's, so a KJV reader browsing stored 16:25 sees
    // WEB's 14:24 label; the text is the same doxology.
    expect(greekToEnglishVerse('Romans', 16, 25)).toEqual({
      chapter: 14,
      verse: 24,
      chapterBoundary: true,
      partial: true,
    })
    expect(greekToEnglishVerse('Romans', 16, 26)).toEqual({
      chapter: 14,
      verse: 25,
      chapterBoundary: true,
    })
  })
})

describe('round trips', () => {
  it('round-trips every English verse in the measured table, or flags it', () => {
    for (const [book, chapters] of Object.entries(GREEK_CHAPTER_SOURCES)) {
      for (const chapterText of Object.keys(chapters)) {
        const chapter = Number(chapterText)
        const count = expectedVerseCount(book.toLowerCase(), chapter)
        expect(count).not.toBeNull()
        for (let verse = 1; verse <= (count ?? 0); verse += 1) {
          const stored = englishToGreekVerse(book, chapter, verse)
          expect(stored.unresolved).toBeUndefined()
          const shown = greekToEnglishVerse(book, stored.chapter, stored.verse)
          if (stored.partial) {
            // A boundary inside a verse cannot round-trip to both displays;
            // either it returns the same display or an earlier one, flagged.
            expect(shown.partial || (shown.chapter === chapter && shown.verse === verse)).toBe(true)
          } else {
            expect({ chapter: shown.chapter, verse: shown.verse }).toEqual({ chapter, verse })
          }
        }
      }
    }
  })
})
