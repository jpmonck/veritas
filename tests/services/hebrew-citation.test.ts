import { describe, expect, it } from 'vitest'
import {
  displayPrintsStoredVerse,
  hebrewStoredVerseCitation,
} from '@/lib/services/hebrew-citation'
import { hebrewToEnglishVerse } from '@/lib/bible/hebrew-versification'

/**
 * The card's citation is a factual claim about a specific verse, so the only
 * acceptable outcomes are a reference the reader's text confirms or no
 * reference at all.
 *
 * The defect these tests pin: `bashabbat` (H7676) cited **Nehemiah 10:32**,
 * because `hebrew_occurrences` stores the Leningrad/MT coordinate and the card
 * printed the stored `passage` column verbatim. English Nehemiah 10:32 is the
 * temple-tax verse; the Hebrew text stored at MT 10:32 is the Sabbath verse,
 * which English prints at 10:31. A reader who followed the citation found a
 * verse that does not contain the word.
 */
describe('a Hebrew card citation', () => {
  it('translates the stored Nehemiah coordinate into the reader’s numbering', () => {
    // Stored MT 10:32 → English 10:31 (Nehemiah 10 is offset by one from v. 2).
    expect(hebrewStoredVerseCitation({ book: 'Nehemiah', chapter: 10, verse: 32 })).toBe('Nehemiah 10:31')
    expect(hebrewStoredVerseCitation({ book: 'Nehemiah', chapter: 10, verse: 31 })).toBe('Nehemiah 10:30')
    // The English verse the old card printed is *not* the stored verse.
    expect(displayPrintsStoredVerse('Nehemiah', 10, 32, 10, 32)).toBe(false)
    expect(displayPrintsStoredVerse('Nehemiah', 10, 31, 10, 32)).toBe(true)
  })

  it('leaves an aligned chapter alone', () => {
    expect(hebrewStoredVerseCitation({ book: 'Genesis', chapter: 1, verse: 1 })).toBe('Genesis 1:1')
    expect(displayPrintsStoredVerse('Genesis', 1, 1, 1, 1)).toBe(true)
  })

  it('cites nothing for a psalm title, which English prints as a heading', () => {
    expect(hebrewStoredVerseCitation({ book: 'Psalms', chapter: 3, verse: 1 })).toBeNull()
    // The verse after the title is the reader's verse 1.
    expect(hebrewStoredVerseCitation({ book: 'Psalms', chapter: 3, verse: 2 })).toBe('Psalms 3:1')
  })

  it('cites nothing for a coordinate the measured table does not cover', () => {
    // Malachi has three chapters in the Hebrew text; a fourth has no display.
    expect(hebrewStoredVerseCitation({ book: 'Malachi', chapter: 4, verse: 1 })).toBeNull()
    expect(hebrewStoredVerseCitation({ book: '', chapter: 1, verse: 1 })).toBeNull()
    expect(hebrewStoredVerseCitation({ book: 'Genesis', chapter: null, verse: 1 })).toBeNull()
    expect(hebrewStoredVerseCitation({ book: 'Genesis', chapter: 0, verse: 1 })).toBeNull()
  })

  it('every citation it returns is one the reader’s chapter sources confirm', () => {
    const places: ReadonlyArray<[string, number, number]> = [
      ['Genesis', 1, 1],
      ['Genesis', 31, 55],
      ['Nehemiah', 10, 32],
      ['Nehemiah', 7, 72],
      ['Daniel', 4, 1],
      ['Daniel', 5, 30],
      ['1 Chronicles', 12, 4],
      ['2 Chronicles', 1, 17],
      ['Psalms', 3, 2],
      ['Psalms', 119, 1],
      ['Isaiah', 9, 6],
      ['Hosea', 2, 1],
      ['Jonah', 2, 1],
      ['Job', 41, 1],
      ['Deuteronomy', 13, 1],
      ['Song of Songs', 7, 1],
      ['Zechariah', 2, 1],
      ['Ezra', 2, 1],
    ]
    let cited = 0
    for (const [book, chapter, verse] of places) {
      const citation = hebrewStoredVerseCitation({ book, chapter, verse })
      if (!citation) continue
      cited += 1
      const parsed = citation.match(/^(.*) (\d+):(\d+)$/)
      expect(parsed, citation).not.toBeNull()
      const [, citedBook, displayChapter, displayVerse] = parsed!
      expect(citedBook).toBe(book)
      expect(
        displayPrintsStoredVerse(book, Number(displayChapter), Number(displayVerse), chapter, verse),
        `${book} ${chapter}:${verse} cited ${citation}`,
      ).toBe(true)
      // The display maps back to the stored verse, unless it prints a combined
      // verse (one English verse holding two Hebrew verses) — which is honest.
      const forward = hebrewToEnglishVerse(book, chapter, verse)
      expect(forward.chapter).toBe(Number(displayChapter))
      expect(forward.verse).toBe(Number(displayVerse))
    }
    expect(cited).toBeGreaterThan(12)
  })
})
