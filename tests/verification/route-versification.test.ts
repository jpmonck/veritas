/**
 * Coordinate translation for the route's own occurrence fetch.
 *
 * `hebrew_occurrences`/`aramaic_occurrences` are keyed by Leningrad/MT
 * numbering while the route's caller is English-numbered. Before the route
 * mapped, English Joel 2:28 queried Hebrew Joel 2:28 (no row) and the
 * out-of-range guard compared it against the stored chapter's last verse
 * (Hebrew Joel 2:27), so fresh generation of that chapter returned a 404 for a
 * verse the reader can legitimately open.
 *
 * The sibling suite `tests/verification/oracle-versification.test.ts` pins the
 * verifier side. This one pins the route's resolution and its English-length
 * guard, including Daniel, whose English chapters 4-6 are split and shifted.
 */
import { describe, expect, it } from 'vitest'

import {
  englishVerseRangeViolation,
  storedOccurrenceCoordinates,
} from '@/lib/bible/occurrence-coordinates'

describe('occurrence query coordinates', () => {
  it('resolves English Joel 2:28 to the stored Hebrew Joel 3:1', () => {
    expect(storedOccurrenceCoordinates('Joel', 2, 28, 'hebrew')).toEqual({ chapter: 3, verse: 1 })
  })

  it('leaves the earlier verses of English Joel 2 on Hebrew Joel 2', () => {
    expect(storedOccurrenceCoordinates('Joel', 2, 27, 'hebrew')).toEqual({ chapter: 2, verse: 27 })
  })

  it('resolves English Malachi 4:1 to the stored Hebrew Malachi 3:19', () => {
    expect(storedOccurrenceCoordinates('Malachi', 4, 1, 'hebrew')).toEqual({
      chapter: 3,
      verse: 19,
    })
  })

  it('does not remap Greek, whose table already follows English numbering', () => {
    expect(storedOccurrenceCoordinates('John', 3, 16, 'greek')).toEqual({ chapter: 3, verse: 16 })
  })

  it('routes Aramaic through the Hebrew map, like the oracle does', () => {
    // Malachi has no Aramaic text, so this is a rule test rather than a real
    // passage: `hebrew_occurrences` and `aramaic_occurrences` share one
    // numbering, and only Greek is exempt.
    expect(storedOccurrenceCoordinates('Malachi', 4, 1, 'aramaic')).toEqual({
      chapter: 3,
      verse: 19,
    })
  })

  it('resolves English Psalm 3:8 to the stored Hebrew Psalm 3:9', () => {
    expect(storedOccurrenceCoordinates('Psalms', 3, 8, 'hebrew')).toEqual({ chapter: 3, verse: 9 })
  })

  it('resolves a two-verse psalm title, keeping the second shift', () => {
    expect(storedOccurrenceCoordinates('Psalms', 51, 1, 'hebrew')).toEqual({ chapter: 51, verse: 3 })
  })

  it('resolves English Daniel 4:4 to the stored Hebrew 4:1', () => {
    // The defect this map closes: the unmapped lookup asked for Hebrew 4:4, a
    // real verse four places later, so the route and the verifier agreed on the
    // wrong text.
    expect(storedOccurrenceCoordinates('Daniel', 4, 4, 'hebrew')).toEqual({
      chapter: 4,
      verse: 1,
    })
    expect(storedOccurrenceCoordinates('Daniel', 4, 1, 'hebrew')).toEqual({
      chapter: 3,
      verse: 31,
    })
  })

  it('resolves English Daniel 5:31 and 6:1 to the two sides of Hebrew 6', () => {
    expect(storedOccurrenceCoordinates('Daniel', 5, 31, 'hebrew')).toEqual({
      chapter: 6,
      verse: 1,
    })
    expect(storedOccurrenceCoordinates('Daniel', 6, 1, 'hebrew')).toEqual({
      chapter: 6,
      verse: 2,
    })
  })

  it('routes Daniel Aramaic through the same map as Daniel Hebrew', () => {
    // Daniel 4-6 are Aramaic and the helpers key on the book, not a language.
    expect(storedOccurrenceCoordinates('Daniel', 4, 4, 'aramaic')).toEqual({
      chapter: 4,
      verse: 1,
    })
    expect(storedOccurrenceCoordinates('Daniel', 6, 1, 'aramaic')).toEqual({
      chapter: 6,
      verse: 2,
    })
  })

  it('leaves an untitled psalm and the split Psalm 13 verse alone', () => {
    expect(storedOccurrenceCoordinates('Psalms', 1, 1, 'hebrew')).toEqual({ chapter: 1, verse: 1 })
    // English 13:6 is the second half of Hebrew 13:6; a blanket +1 would ask
    // for a verse 7 the MT does not have.
    expect(storedOccurrenceCoordinates('Psalms', 13, 6, 'hebrew')).toEqual({ chapter: 13, verse: 6 })
  })

  it('moves a historical-book verse across the chapter boundary', () => {
    // Genesis 31:55 is Hebrew 32:1, and English 32:1 is Hebrew 32:2.
    expect(storedOccurrenceCoordinates('Genesis', 31, 55, 'hebrew')).toEqual({
      chapter: 32,
      verse: 1,
    })
    expect(storedOccurrenceCoordinates('Genesis', 32, 1, 'hebrew')).toEqual({
      chapter: 32,
      verse: 2,
    })
  })

  it('reads 1 Chronicles 6 from the tail of Hebrew 5 and the start of Hebrew 6', () => {
    expect(storedOccurrenceCoordinates('1 Chronicles', 6, 1, 'hebrew')).toEqual({
      chapter: 5,
      verse: 27,
    })
    expect(storedOccurrenceCoordinates('1 Chronicles', 6, 16, 'hebrew')).toEqual({
      chapter: 6,
      verse: 1,
    })
  })

  it('reads a combined English verse from its first Hebrew verse', () => {
    // English 1 Chronicles 12:4 prints Hebrew 12:4 and 12:5; the first is
    // returned and flagged rather than silently choosing one half.
    expect(storedOccurrenceCoordinates('1 Chronicles', 12, 4, 'hebrew')).toEqual({
      chapter: 12,
      verse: 4,
      combined: true,
    })
  })

  it('reads English Isaiah 64:1 from the split Hebrew 63:19', () => {
    expect(storedOccurrenceCoordinates('Isaiah', 64, 1, 'hebrew')).toEqual({
      chapter: 63,
      verse: 19,
      partial: true,
    })
  })

  it('passes the unresolved Nehemiah 7:68 through instead of guessing', () => {
    expect(storedOccurrenceCoordinates('Nehemiah', 7, 68, 'hebrew')).toEqual({
      chapter: 7,
      verse: 68,
      unresolved: true,
    })
  })

  it('accepts the BIBLE_BOOKS spelling for Song of Songs', () => {
    expect(storedOccurrenceCoordinates('Song of Songs', 7, 1, 'hebrew')).toEqual({
      chapter: 7,
      verse: 2,
    })
  })
})

describe('English chapter range guard', () => {
  it('accepts English Joel 2:28 even though the stored chapter ends at verse 27', () => {
    expect(englishVerseRangeViolation('Joel', 2, 28)).toBeNull()
  })

  it('still rejects a verse beyond the English chapter', () => {
    expect(englishVerseRangeViolation('Joel', 2, 33)).toEqual({ maxVerse: 32 })
  })

  it('accepts English Malachi 4:6 and rejects 4:7', () => {
    expect(englishVerseRangeViolation('Malachi', 4, 6)).toBeNull()
    expect(englishVerseRangeViolation('Malachi', 4, 7)).toEqual({ maxVerse: 6 })
  })

  it('accepts a Psalm verse within the English chapter length', () => {
    // Psalms is now mapped for occurrence lookups, but the guard itself must
    // keep using the English chapter length: rejecting a readable verse is
    // worse than failing open.
    expect(englishVerseRangeViolation('Psalms', 3, 8)).toBeNull()
    expect(englishVerseRangeViolation('Psalms', 3, 9)).toEqual({ maxVerse: 8 })
  })

  it('accepts English Daniel 4:37 although the Hebrew chapter ends at 34', () => {
    // English 4 has 37 verses; Hebrew 4 has 34. The guard uses the English
    // count and must not borrow the stored chapter's length.
    expect(englishVerseRangeViolation('Daniel', 4, 37)).toBeNull()
    expect(englishVerseRangeViolation('Daniel', 4, 38)).toEqual({ maxVerse: 37 })
  })

  it('accepts Daniel 5:31 and 6:28 with their English chapter lengths', () => {
    expect(englishVerseRangeViolation('Daniel', 5, 31)).toBeNull()
    expect(englishVerseRangeViolation('Daniel', 5, 32)).toEqual({ maxVerse: 31 })
    expect(englishVerseRangeViolation('Daniel', 6, 28)).toBeNull()
    expect(englishVerseRangeViolation('Daniel', 6, 29)).toEqual({ maxVerse: 28 })
  })

  it('accepts Greek John 3:16 and rejects John 3:37', () => {
    expect(englishVerseRangeViolation('John', 3, 16)).toBeNull()
    expect(englishVerseRangeViolation('John', 3, 37)).toEqual({ maxVerse: 36 })
  })

  it('fails open when the book has no canonical chapter map', () => {
    expect(englishVerseRangeViolation('1 Enoch', 1, 99)).toBeNull()
  })
})
