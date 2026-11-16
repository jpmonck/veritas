/**
 * Coordinate translation for the occurrence tables.
 *
 * The occurrence tables are keyed by the numbering their corpus was imported
 * with, not by the English numbering every caller speaks. `hebrew_occurrences`
 * and `aramaic_occurrences` keep Leningrad/MT numbering
 * (`lib/bible/chapter-verse-counts.ts:5-19`), and `greek_occurrences` keeps
 * TAGNT's primary NRSV numbering, which differs from WEB/KJV in 38 New
 * Testament chapters (`lib/bible/greek-versification.ts`). The reader requests
 * an English passage, the generation prompt prints it, and the verifier
 * extracts English references, so the query has to be moved into storage
 * numbering and the range guard checked against English numbering. Otherwise
 * English Joel 2:28 is looked up in a chapter that ends at verse 27, and
 * English 2 Corinthians 13:13 is served the benediction stored at 13:13 when
 * English prints it as 13:14.
 *
 * The verifier fixed the same bug in `lib/verification/oracle.ts`; this module
 * is the route-side counterpart so both surfaces agree on which verses move.
 */
import { expectedVerseCount } from './chapter-verse-counts'
import { englishToGreekVerse, greekChapterSources } from './greek-versification'
import { englishChapterSources, englishToHebrewVerse } from './hebrew-versification'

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
    // TAGNT's primary reference is the NRSV's numbering; WEB and KJV print the
    // KJV brackets TAGNT records beside it, and the loader drops them. Map the
    // English coordinate back, with the same `combined` / `partial` flags the
    // Hebrew map uses so a caller never treats a split verse as exact.
    return englishToGreekVerse(canonicalBook, chapter, verse)
  }
  return englishToHebrewVerse(canonicalBook, chapter, verse)
}

export interface StoredVerseCoordinate {
  chapter: number
  verse: number
}

/**
 * Every stored verse an English verse prints, in stored (canon) order.
 *
 * `storedOccurrenceCoordinates` returns one coordinate because that is all a
 * one-to-one read needs, but a `combined` English verse prints more than one
 * stored verse (3 John 1:14 is stored 1:14 + 1:15; Revelation 13:1 is stored
 * 12:18 + 13:1). Callers that build a word panel for the whole English verse
 * must read every coordinate and join them, otherwise the second half is
 * silently missing. The Greek chapter sources are the measured table, so the
 * expansion uses the same data as the forward map rather than re-deriving a
 * boundary.
 *
 * The result is empty only for an `unresolved` English coordinate (no stored
 * verse exists). The Hebrew and Aramaic maps have the same shape, so the same
 * expansion applies; the AIV route only joins the Greek branch today.
 */
export function storedOccurrenceVerses(
  canonicalBook: string,
  chapter: number,
  verse: number,
  language: OccurrenceLanguage,
): StoredVerseCoordinate[] {
  const mapped = storedOccurrenceCoordinates(canonicalBook, chapter, verse, language)
  if (mapped.unresolved) return []

  const sources =
    language === 'greek'
      ? greekChapterSources(canonicalBook, chapter)
      : englishChapterSources(canonicalBook, chapter)
  const coordinates: StoredVerseCoordinate[] = []
  for (const source of sources) {
    // A source displays stored verse `v` at `v + displayOffset`, so invert the
    // offset to find the stored verse printed as this English verse.
    const storedVerse = verse - source.displayOffset
    if (storedVerse < source.verseFrom || storedVerse > source.verseTo) continue
    if (coordinates.some((item) => item.chapter === source.chapter && item.verse === storedVerse)) {
      continue
    }
    coordinates.push({ chapter: source.chapter, verse: storedVerse })
  }
  coordinates.sort((left, right) => left.chapter - right.chapter || left.verse - right.verse)
  return coordinates.length > 0 ? coordinates : [{ chapter: mapped.chapter, verse: mapped.verse }]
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
  // map is keyed by lowercase names (`genesis`, `1 corinthians`, `song of
  // solomon`) while `englishToHebrewVerse` compares against display names
  // (`Joel`, `Malachi`). This is the one place the conventions meet, so
  // normalise here rather than asking every caller to remember which spelling
  // each function wants. The Song has two: the corpus/reader spelling "song of
  // songs" and the verse-count spelling "song of solomon".
  const name = canonicalBook.toLowerCase()
  const countsBook = name === 'song of songs' ? 'song of solomon' : name
  const maxVerse = expectedVerseCount(countsBook, chapter, version)
  if (maxVerse === null) return null
  return verse > maxVerse ? { maxVerse } : null
}
