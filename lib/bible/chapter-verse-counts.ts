/**
 * Canonical verse counts per chapter for the 66-book Protestant canon.
 *
 * Generated from the public-domain World English Bible (WEB) verse index
 * (ebible.org eng-web USFM, 2026-10-21) so that chapter completeness can be
 * checked without calling any Bible-text provider at request time.
 *
 * Cross-checked against the local `greek_occurrences` corpus: the two agree for
 * 255 of 260 New Testament chapters. The five differences are genuine
 * versification/textual variants (2 Corinthians 13, 3 John 1, Revelation 12,
 * Romans 14 and Romans 16), not missing coverage. The Hebrew corpus is NOT
 * used here: it follows Hebrew chapter/verse numbering, which differs from
 * English Bibles in 138 Old Testament chapters (for example Psalms
 * superscriptions, Joel's 4 chapters, and Malachi's 3 chapters).
 *
 * Do not hand-edit. Regenerate from the WEB index if the canon data changes.
 *
 * Two extra facts are recorded below, both verified against the public-domain
 * USFM bundles rather than inferred:
 *
 * 1. WEB has verse *slots* that contain only a footnote, with no scripture
 *    body text (Luke 17:36, Acts 8:37, Acts 15:34, Acts 24:7, Romans 16:25).
 *    The counts above include those slots. Chapter assembly must skip them
 *    instead of treating the empty provider response as the end of the
 *    chapter. An exhaustive scan of all 1,189 chapters in the WEB USFM found
 *    no other such slot and no verse-number gaps.
 *
 * 2. KJV versification matches WEB in every chapter except Romans 14 and
 *    Romans 16 (verified against ebible.org eng-kjv USFM: 1,189 chapters,
 *    only those two differ). The KJV doxology sits at 16:25-27, so KJV
 *    Romans 14 has 23 verses and Romans 16 has 27. Those overrides are
 *    applied only for KJV; 2 Corinthians 13, Revelation 12 and 3 John agree
 *    with WEB (14, 17 and 14 verses respectively).
 */

const WEB_CHAPTER_VERSE_COUNTS: Record<string, number[]> = {
  'genesis': [
    31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67,
    34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22,
    33, 26
  ],
  'exodus': [
    22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18,
    40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38
  ],
  'leviticus': [
    17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23,
    55, 46, 34
  ],
  'numbers': [
    54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 50, 13, 32, 22, 29, 35, 41, 30, 25,
    18, 65, 23, 31, 40, 16, 54, 42, 56, 29, 34, 13
  ],
  'deuteronomy': [
    46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 32, 18, 29, 23, 22, 20, 22, 21, 20, 23, 30, 25, 22,
    19, 19, 26, 68, 29, 20, 30, 52, 29, 12
  ],
  'joshua': [
    18, 24, 17, 24, 15, 27, 26, 35, 27, 43, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 45, 34, 16, 33
  ],
  'judges': [
    36, 23, 31, 24, 31, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 25
  ],
  'ruth': [
    22, 23, 18, 22
  ],
  '1 samuel': [
    28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 15, 23, 29, 22,
    44, 25, 12, 25, 11, 31, 13
  ],
  '2 samuel': [
    27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 33, 43, 26, 22, 51, 39, 25
  ],
  '1 kings': [
    53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 53
  ],
  '2 kings': [
    18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 21, 21, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20,
    30
  ],
  '1 chronicles': [
    54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 47, 40, 14, 17, 29, 43, 27, 17, 19, 8, 30, 19, 32, 31,
    31, 32, 34, 21, 30
  ],
  '2 chronicles': [
    17, 18, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 22, 15, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27,
    28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23
  ],
  'ezra': [
    11, 70, 13, 24, 17, 22, 28, 36, 15, 44
  ],
  'nehemiah': [
    11, 20, 32, 23, 19, 19, 73, 18, 38, 39, 36, 47, 31
  ],
  'esther': [
    22, 23, 15, 17, 14, 14, 10, 17, 32, 3
  ],
  'job': [
    22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25,
    6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 24, 34, 17
  ],
  'psalms': [
    6, 12, 8, 8, 12, 10, 17, 9, 20, 18, 7, 8, 6, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12,
    14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23,
    19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 24, 20, 28, 23, 10,
    12, 20, 72, 13, 19, 16, 8, 18, 12, 13, 17, 7, 18, 52, 17, 16, 15, 5, 23, 11, 13, 12, 9, 9, 5,
    8, 28, 22, 35, 45, 48, 43, 13, 31, 7, 10, 10, 9, 8, 18, 19, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5,
    6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 13, 10, 7, 12, 15, 21, 10, 20, 14, 9, 6
  ],
  'proverbs': [
    33, 22, 35, 27, 23, 35, 27, 36, 18, 32, 31, 28, 25, 35, 33, 33, 28, 24, 29, 30, 31, 29, 35, 34,
    28, 28, 27, 28, 27, 33, 31
  ],
  'ecclesiastes': [
    18, 26, 22, 16, 20, 12, 29, 17, 18, 20, 10, 14
  ],
  'song of solomon': [
    17, 17, 11, 16, 16, 13, 13, 14
  ],
  'isaiah': [
    31, 22, 26, 6, 30, 13, 25, 22, 21, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12,
    21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26,
    11, 23, 15, 12, 17, 13, 12, 21, 14, 21, 22, 11, 12, 19, 12, 25, 24
  ],
  'jeremiah': [
    19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10,
    38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47,
    39, 46, 64, 34
  ],
  'lamentations': [
    22, 22, 66, 22, 22
  ],
  'ezekiel': [
    28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 49, 32, 31, 49, 27,
    17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35
  ],
  'daniel': [
    21, 49, 30, 37, 31, 28, 28, 27, 27, 21, 45, 13
  ],
  'hosea': [
    11, 23, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 16, 9
  ],
  'joel': [
    20, 32, 21
  ],
  'amos': [
    15, 16, 15, 13, 27, 14, 17, 14, 15
  ],
  'obadiah': [
    21
  ],
  'jonah': [
    17, 10, 10, 11
  ],
  'micah': [
    16, 13, 12, 13, 15, 16, 20
  ],
  'nahum': [
    15, 13, 19
  ],
  'habakkuk': [
    17, 20, 19
  ],
  'zephaniah': [
    18, 15, 20
  ],
  'haggai': [
    15, 23
  ],
  'zechariah': [
    21, 13, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21
  ],
  'malachi': [
    14, 17, 18, 6
  ],
  'matthew': [
    25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51,
    46, 75, 66, 20
  ],
  'mark': [
    45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20
  ],
  'luke': [
    80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53
  ],
  'john': [
    51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25
  ],
  'acts': [
    26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 41, 38, 40, 30, 35, 27,
    27, 32, 44, 31
  ],
  'romans': [
    32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 26, 33, 25
  ],
  '1 corinthians': [
    31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24
  ],
  '2 corinthians': [
    24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 14
  ],
  'galatians': [
    24, 21, 29, 31, 26, 18
  ],
  'ephesians': [
    23, 22, 21, 32, 33, 24
  ],
  'philippians': [
    30, 30, 21, 23
  ],
  'colossians': [
    29, 23, 25, 18
  ],
  '1 thessalonians': [
    10, 20, 13, 18, 28
  ],
  '2 thessalonians': [
    12, 17, 18
  ],
  '1 timothy': [
    20, 15, 16, 16, 25, 21
  ],
  '2 timothy': [
    18, 26, 17, 22
  ],
  'titus': [
    16, 15, 15
  ],
  'philemon': [
    25
  ],
  'hebrews': [
    14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25
  ],
  'james': [
    27, 26, 18, 17, 20
  ],
  '1 peter': [
    25, 25, 22, 19, 14
  ],
  '2 peter': [
    21, 22, 18
  ],
  '1 john': [
    10, 29, 24, 21, 21
  ],
  '2 john': [
    13
  ],
  '3 john': [
    14
  ],
  'jude': [
    25
  ],
  'revelation': [
    20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21
  ],
};

/**
 * KJV chapters whose verse numbering/count differs from WEB. Taken from
 * ebible.org `eng-kjv` USFM: the two editions have identical chapter/verse
 * slots in all 1,189 chapters except these. Values are canonical verse counts
 * as printed in KJV.
 */
const KJV_CHAPTER_VERSE_COUNTS: Record<string, Record<number, number>> = {
  // KJV keeps the doxology in chapter 16 (16:25-27); WEB has it at 14:24-26.
  'romans': { 14: 23, 16: 27 },
}

/**
 * ESV chapters whose last verse number differs from WEB. Checked against the
 * ESV API (`api.esv.org/v3/passage/text`, 2026-10-24), one chapter per request.
 *
 * - Romans 14 ends at 23 and Romans 16 at 27: the ESV follows the KJV/RSV
 *   placement of the doxology, not WEB's 14:24-26.
 * - 3 John has 15 verses. WEB and KJV print 14, so the WEB count would stop
 *   the chapter one verse early and drop the peace greeting.
 *
 * NASB and CSB are deliberately absent. The provider chain does not serve
 * those editions today: a NASB request falls back to WEB labelled `NASB*`, and
 * a CSB request serves WEB labelled `CSB*` (`lib/services/bible-data-service.ts`
 * `getVerseResult`). Their WEB counts are therefore correct for the text the
 * reader actually receives. A real NASB/CSB provider would need its own map.
 */
const ESV_CHAPTER_VERSE_COUNTS: Record<string, Record<number, number>> = {
  'romans': { 14: 23, 16: 27 },
  '3 john': { 1: 15 },
}

/**
 * Whole verses the ESV does not print. Verified chapter by chapter against the
 * ESV API on 2026-10-24: the numbers below are the gaps in each chapter's
 * `[n]` sequence. These are the critical-text omissions (the ESV prints them
 * as footnotes, not as numbered verses). Every other chapter in the canon was
 * checked against the WEB count and its `[n]` sequence was complete.
 *
 * They are "expected to be empty" slots, not missing verses. Treating them as
 * missing would truncate the chapter at the first omission (Matthew 17:21).
 *
 * Exported so a test can assert this set and the Textus Receptus verse set are
 * exactly the same 16 verses; they must not drift apart.
 */
export const ESV_OMITTED_VERSES: Record<string, Record<number, readonly number[]>> = {
  'matthew': { 17: [21], 18: [11], 23: [14] },
  'mark': { 7: [16], 9: [44, 46], 11: [26], 15: [28] },
  'luke': { 17: [36], 23: [17] },
  'john': { 5: [4] },
  'acts': { 8: [37], 15: [34], 24: [7], 28: [29] },
  'romans': { 16: [24] },
}

const NO_OMISSIONS: ReadonlySet<number> = new Set<number>()

/**
 * WEB verse slots that contain only a footnote and no scripture body text.
 * The count map above still counts them as slots, so they are "expected to be
 * empty" rather than "missing". Verified line by line against ebible.org
 * `eng-web` USFM (2026-10-21); an exhaustive scan of all 1,189 chapters found
 * exactly these five.
 *
 * Regenerate from the public-domain bundles at
 * https://ebible.org/Scriptures/eng-web_usfm.zip (counts, footnote slots) and
 * https://ebible.org/Scriptures/eng-kjv_usfm.zip (KJV overrides). Scan every
 * `\v <n> ...` line in the `eng-web` USFM and keep the ones whose remainder is
 * only a `\f ... \f*` footnote, with no body text before it (for example
 * `\v 7 \f + \fr 24:7 \ft ... \f*`). The same scan confirms there are no
 * verse-number gaps in WEB, so a provider miss is never expected at these
 * slots for any other reason. Comparing the two bundles' verse-slot sets
 * yields exactly the Romans 14 and Romans 16 differences recorded above.
 */
const FOOTNOTE_ONLY_VERSES: ReadonlySet<string> = new Set([
  'luke 17:36',   // \v 36 \f + \fr 17:36 \ft Some Greek manuscripts add…
  'acts 8:37',    // \v 37 \f + \fr 8:37 \ft TR adds…
  'acts 15:34',   // \v 34 \f + \fr 15:34 \ft Some manuscripts add…
  'acts 24:7',    // \v 7 \f + \fr 24:7 \ft TR adds…
  'romans 16:25', // \v 25 \f + \fr 16:25 \ft TR places Romans 14:24-26…
])

function footnoteOnlyKey(canonicalBook: string, chapter: number, verse: number): string {
  return `${canonicalBook} ${chapter}:${verse}`
}

/**
 * True when `verse` is a slot that WEB intentionally leaves without body text
 * (footnote only). This describes WEB versification; it must not be applied to
 * KJV, where the same slots carry real text (e.g. Luke 17:36).
 */
export function isFootnoteOnlyVerse(
  canonicalBook: string,
  chapter: number,
  verse: number,
): boolean {
  if (!Number.isInteger(chapter) || chapter < 1) return false
  if (!Number.isInteger(verse) || verse < 1) return false
  return FOOTNOTE_ONLY_VERSES.has(footnoteOnlyKey(canonicalBook, chapter, verse))
}

/**
 * Expected number of verse slots in an English chapter, or null when the book
 * or chapter is not in the canon this map covers.
 *
 * Pass the translation code to honour edition-specific versification. KJV
 * differs from WEB only in Romans 14 and 16; every other chapter falls back to
 * the WEB counts, which the KJV USFM matches exactly. ESV follows WEB except
 * where `ESV_CHAPTER_VERSE_COUNTS` records a different last verse. The value
 * is the highest verse number, so a chapter with an omitted verse (ESV
 * Romans 16:24) has more numbered slots than printed verses; use
 * `omittedVerseNumbers` to tell the two apart.
 */
export function expectedVerseCount(
  canonicalBook: string,
  chapter: number,
  version?: string,
): number | null {
  if (!Number.isInteger(chapter) || chapter < 1) return null

  const code = version?.toUpperCase()

  if (code === 'KJV') {
    const override = KJV_CHAPTER_VERSE_COUNTS[canonicalBook]?.[chapter]
    if (override !== undefined) return override
  }

  if (code === 'ESV') {
    const override = ESV_CHAPTER_VERSE_COUNTS[canonicalBook]?.[chapter]
    if (override !== undefined) return override
    // The ESV shares the KJV's Romans doxology placement, so the only KJV
    // overrides that exist (Romans 14 and 16) also apply to it.
    const kjvOverride = KJV_CHAPTER_VERSE_COUNTS[canonicalBook]?.[chapter]
    if (kjvOverride !== undefined) return kjvOverride
  }

  const counts = WEB_CHAPTER_VERSE_COUNTS[canonicalBook]
  if (!counts) return null
  return counts[chapter - 1] ?? null
}

/**
 * Verse numbers an edition leaves intentionally empty within a chapter.
 *
 * These slots must be skipped, not reported missing: a definitive provider
 * absence there is expected. KJV prints every slot, so it has none. WEB (and
 * NASB/CSB, which the provider chain serves from WEB text) has the five
 * footnote-only slots. ESV has the critical-text omissions; it prints Romans
 * 16:25-27 but not 16:24.
 */
export function omittedVerseNumbers(
  canonicalBook: string,
  chapter: number,
  version?: string,
): ReadonlySet<number> {
  if (!Number.isInteger(chapter) || chapter < 1) return NO_OMISSIONS

  const code = version?.toUpperCase()
  if (code === 'KJV') return NO_OMISSIONS

  if (code === 'ESV') {
    const listed = ESV_OMITTED_VERSES[canonicalBook]?.[chapter]
    return listed ? new Set(listed) : NO_OMISSIONS
  }

  if (code === 'WEB' || code === 'NASB' || code === 'CSB') {
    const result = new Set<number>()
    const prefix = `${canonicalBook} ${chapter}:`
    for (const key of FOOTNOTE_ONLY_VERSES) {
      if (key.startsWith(prefix)) result.add(Number(key.slice(prefix.length)))
    }
    return result.size > 0 ? result : NO_OMISSIONS
  }

  return NO_OMISSIONS
}