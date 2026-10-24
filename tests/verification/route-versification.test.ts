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
 * guard, including the books the map does not cover yet.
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

  it('accepts a Psalm verse the versification map does not cover', () => {
    // Psalms is a known map gap, but its English chapter length is still known,
    // so a readable verse must not be turned into an out-of-range 404.
    expect(englishVerseRangeViolation('Psalms', 3, 8)).toBeNull()
  })

  it('accepts English Daniel 4:37 although the Hebrew chapter ends at 34', () => {
    // The map does not cover Daniel yet; the English count does, and the guard
    // must not borrow the stored chapter's length.
    expect(englishVerseRangeViolation('Daniel', 4, 37)).toBeNull()
  })

  it('accepts Greek John 3:16 and rejects John 3:37', () => {
    expect(englishVerseRangeViolation('John', 3, 16)).toBeNull()
    expect(englishVerseRangeViolation('John', 3, 37)).toEqual({ maxVerse: 36 })
  })

  it('fails open when the book has no canonical chapter map', () => {
    expect(englishVerseRangeViolation('1 Enoch', 1, 99)).toBeNull()
  })
})
