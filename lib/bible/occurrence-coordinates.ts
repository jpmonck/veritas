/**
 * Coordinate translation for the occurrence tables.
 *
 * `greek_occurrences` follows English/NT numbering, but `hebrew_occurrences`
 * and `aramaic_occurrences` keep the Leningrad/MT chapter and verse numbers the
 * corpus was imported with (`lib/bible/chapter-verse-counts.ts:5-19`). Every
 * caller in the app speaks English numbering: the reader requests an English
 * passage, the generation prompt prints it, and the verifier extracts English
 * references. The query therefore has to be moved into storage numbering and
 * the guard checked against English numbering, or English Joel 2:28 is looked
 * up in a chapter that ends at verse 27 and rejected as "out of range".
 *
 * The verifier fixed the same bug in `lib/verification/oracle.ts:60-73`; this
 * module is the route-side counterpart so both surfaces agree on which books
 * move. Greek is never remapped.
 */
import { expectedVerseCount } from './chapter-verse-counts'
import { englishToHebrewVerse } from './hebrew-versification'

export type OccurrenceLanguage = 'greek' | 'hebrew' | 'aramaic'

export interface StoredCoordinates {
  chapter: number
  verse: number
  /** The English verse prints this Hebrew verse together with the next one. */
  combined?: true
  /** The Hebrew verse prints as more than one English verse. */
  partial?: true
  /**
   * The English verse has no verse in the stored Hebrew text (Nehemiah 7:68).
   * The coordinate is the caller's, not a storage key: querying it would fetch
   * the next Hebrew verse, which English prints as the following verse. Callers
   * must return no words rather than issue the query.
   */
  unresolved?: true
}

/**
 * The coordinate the occurrence table stores for an English request.
 * `canonicalBook` must already be normalised (`bookHelpers.normalizeBookName`),
 * because `englishToHebrewVerse` keys on canonical spellings.
 */
export function storedOccurrenceCoordinates(
  canonicalBook: string,
  chapter: number,
  verse: number,
  language: OccurrenceLanguage,
): StoredCoordinates {
  if (language === 'greek') {
    // `greek_occurrences` already speaks the caller's numbering; remapping a
    // Greek coordinate would move a New Testament verse into a chapter that
    // does not exist.
    return { chapter, verse }
  }
  return englishToHebrewVerse(canonicalBook, chapter, verse)
}

export interface VerseRangeViolation {
  maxVerse: number
}

/**
 * The English chapter length as the boundary for an out-of-range request, or
 * null when the request can be read.
 *
 * `expectedVerseCount` is the repo's English (WEB/KJV) chapter map, so it
 * answers for the chapter the reader asked for rather than the one the Hebrew
 * table stores. A book outside that map yields no count; this deliberately
 * fails open, because a guard that rejects a legitimately readable verse is
 * worse than no guard, and a zero-row lookup is handled as a coverage gap.
 */
export function englishVerseRangeViolation(
  canonicalBook: string,
  chapter: number,
  verse: number,
  version?: string,
): VerseRangeViolation | null {
  // The two maps use different spellings for the same canon: the verse-count
  // map is keyed by lowercase names (`genesis`, `1 corinthians`) while
  // `englishToHebrewVerse` compares against display names (`Joel`, `Malachi`).
  // This is the one place the conventions meet, so normalise here rather than
  // asking every caller to remember which spelling each function wants.
  const maxVerse = expectedVerseCount(canonicalBook.toLowerCase(), chapter, version)
  if (maxVerse === null) return null
  return verse > maxVerse ? { maxVerse } : null
}
