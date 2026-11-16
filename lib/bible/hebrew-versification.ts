export interface HebrewVerse {
  chapter: number
  verse: number
  /**
   * Set only by `hebrewToEnglishVerse` when the stored verse is a psalm
   * superscription. English editions print the title as an unnumbered heading
   * above verse 1, so there is no English verse to return. The Hebrew
   * coordinate is kept in `chapter`/`verse` (rather than a zero or a negative
   * number) and this flag says it is not an English reference.
   */
  superscription?: true
  /**
   * Set only by `hebrewToEnglishVerse` when the English verse is not in the
   * stored chapter: Daniel 6:1 is English 5:31, Genesis 32:1 is English 31:55,
   * and so on. A same-chapter reverse would label the stored verse with a real
   * English verse that has different text, so callers that scope a reverse to
   * one chapter must use the returned chapter.
   */
  chapterBoundary?: true
  /**
   * Set by `englishToHebrewVerse` when the English verse prints more than one
   * Hebrew verse. The returned coordinate is the first Hebrew verse in canon
   * order. A single coordinate cannot be faithful here; the flag records that
   * the lexicon or verification evidence for this verse is partial.
   */
  combined?: true
  /**
   * Set when a verse boundary falls inside the returned verse: a Hebrew verse
   * printed as parts of two English verses (`englishToHebrewVerse`), or the
   * reverse of such a verse. The coordinate is the verse that contains the
   * requested text, but it also contains text that English places next door.
   * Chapter reads duplicate the whole verse at both displays, the Psalm 13
   * precedent; a single-verse read is over-inclusive, never a different verse.
   */
  partial?: true
  /**
   * Set by `englishToHebrewVerse` when English has a verse the Hebrew text does
   * not: Nehemiah 7:68. The coordinate is the caller's, unchanged. Callers must
   * not query it as if it were a Hebrew verse; there is nothing to return.
   */
  unresolved?: true
}

export interface HebrewChapterSource {
  chapter: number
  verseFrom: number
  verseTo: number
  displayOffset: number
}

// The Hebrew text keeps Leningrad chapter numbers. The reader asks for the
// English chapter list: Joel has 3 chapters there, Malachi has 4, and a psalm
// whose title is a verse of its own has one more Hebrew verse than English.
// English Joel 2:28–32 is Hebrew Joel 3, and English Joel 3 is Hebrew Joel 4.
// English Malachi 4 is Hebrew Malachi 3:19–24.
//
// Psalms. In 63 psalms the MT prints the superscription as its own verse, so
// English Psalm n:v is Hebrew Psalm n:(v + k) — see PSALM_SUPERSCRIPTION_VERSES
// for the measured k. The shift only applies to those psalms: where the MT runs
// the title into verse 1 (Psalm 23, for example) both numberings count the same
// verse and must not move it. Psalm 13 is the one chapter that is not a pure
// shift and is handled on its own below.
//
// The set is measured, not traditional: `scripts/audit-psalm-superscriptions.ts`
// re-derives it from morphhb's own KJV notes in Ps.xml. Do not add a psalm to
// the map because a commentary calls it "a psalm of David" — only a title that
// occupies a separate Hebrew verse changes the numbering. The 87 psalms with no
// separate title verse are absent, including the ones tradition lists as
// untitled (1, 2, 10, 33, 43, 71, 91, 93–97, 99, 104–107, 111–119, 135, 136,
// 137, 146–150). Psalm 13 is the one remaining absent chapter and is handled on
// its own because English splits its last Hebrew verse rather than shifting it.
//
// Daniel. English chapters 4 and 5 are each split across two Hebrew chapters,
// and English 6 is shifted by one. The measured shape, from morphhb's KJV
// notes in Dan.xml:
//   English 4:1–3   = Hebrew 3:31–33
//   English 4:4–37  = Hebrew 4:1–34
//   English 5:31    = Hebrew 6:1
//   English 6:1–28  = Hebrew 6:2–29
// Chapters 1–3:1–30 and 7–12 agree. `scripts/audit-daniel-versification.ts`
// re-derives every one of those coordinates from the corpus. A rule cannot
// produce the shape: the split sits three verses into Hebrew chapter 3 and one
// verse into Hebrew chapter 6, and chapter 3 must stop at verse 30 or its last
// three verses would appear in both English chapters 3 and 4.
//
// The remaining historical books. Twenty-three more Old Testament books move
// verses across a chapter boundary. The measured total is 887 differing Hebrew
// verses in 58 English chapters (73 table entries, because 15 chapters hold
// Hebrew-side bounds or anchors that keep a neighbouring chapter from bleeding
// in), all re-derived by `scripts/audit-ot-versification.ts` from `VerseMap.xml`
// and the KJV notes in the book XML. There is no constant within-chapter shift
// in these books: every move changes the chapter of at least one verse, which
// is why the table below stores source ranges rather than one offset per
// chapter. The shapes are:
//   - 34 cross-chapter source segments, 10 of them runs of 2–15 verses (for
//     example English 1 Chronicles 6 = Hebrew 5:27–41 + Hebrew 6:1–66);
//   - 7 English verses assembled from more than one Hebrew verse;
//   - 4 Hebrew verses split across two English verses;
//   - 1 English verse (Nehemiah 7:68) with no Hebrew verse at all.
// English 1 Kings 18–22 and Isaiah 63–64 also have a verse boundary inside a
// verse, which no verse-level bijection can express. Those five cases are
// measured partials, not guesses.
//
// Combined verses. `englishToHebrewVerse` returns the first Hebrew verse in
// canon order and sets `combined`; it never picks whichever half happens to
// look closer. `englishChapterSources` overlaps the two sources at that display
// so a whole-chapter read prints both halves. A single-verse lexicon is
// therefore incomplete, and the flag says so.
//
// Split verses. `englishChapterSources` repeats the whole Hebrew verse at both
// English displays, the Psalm 13 precedent, because the corpus has no sub-verse
// boundary and dropping either display would lose text. The reverse returns the
// first display and sets `partial`. For the five measured partials the same
// rule applies: the verse that contains the requested text is returned, never
// the adjacent English verse.
//
// Nehemiah 7:68. English prints the horses and mules there; the Hebrew chapter
// runs 1–72 and jumps from 67 to 69. `englishToHebrewVerse` returns the
// caller's coordinate with `unresolved` rather than guessing a neighbour, and
// the chapter sources leave display 68 absent.

/**
 * How many leading Hebrew verses of a psalm are its superscription: 1 for most
 * titled psalms, 2 for the four whose title runs to a second verse (51, 52, 54,
 * 60). Measured from the KJV notes in morphhb's Ps.xml, where a verse whose
 * number differs from the English/KJV number carries `<note>KJV:Ps.n.v</note>`.
 * 58 psalms carry a single title verse and 4 carry two.
 */
export const PSALM_SUPERSCRIPTION_VERSES: ReadonlyMap<number, number> = new Map([
  [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [12, 1], [18, 1],
  [19, 1], [20, 1], [21, 1], [22, 1], [30, 1], [31, 1], [34, 1], [36, 1],
  [38, 1], [39, 1], [40, 1], [41, 1], [42, 1], [44, 1], [45, 1], [46, 1],
  [47, 1], [48, 1], [49, 1], [51, 2], [52, 2], [53, 1], [54, 2], [55, 1],
  [56, 1], [57, 1], [58, 1], [59, 1], [60, 2], [61, 1], [62, 1], [63, 1],
  [64, 1], [65, 1], [67, 1], [68, 1], [69, 1], [70, 1], [75, 1], [76, 1],
  [77, 1], [80, 1], [81, 1], [83, 1], [84, 1], [85, 1], [88, 1], [89, 1],
  [92, 1], [102, 1], [108, 1], [140, 1], [142, 1],
])

/**
 * Measured English chapter to Hebrew sources for the 23 historical books.
 *
 * Each entry is the whole content of one English chapter, in display order.
 * Two entries may name the same Hebrew verse (a combined verse) or overlap a
 * display (a split verse); chapter assembly merges them by display verse.
 * `displayOffset` moves a Hebrew verse into English numbering:
 * `English = Hebrew + displayOffset`.
 *
 * Do not extend this by inspection. `scripts/audit-ot-versification.ts`
 * re-derives every coordinate from `VerseMap.xml` and the per-verse KJV notes,
 * compares both directions and every chapter expansion, and exits 1 on a
 * disagreement or on a chapter that the table moves when the corpus does not.
 */
export const HEBREW_CHAPTER_SOURCES: Readonly<
  Record<string, Readonly<Record<number, readonly HebrewChapterSource[]>>>
> = {
  '1 Chronicles': {
    5: [{ chapter: 5, verseFrom: 1, verseTo: 26, displayOffset: 0 }],
    6: [
      { chapter: 5, verseFrom: 27, verseTo: 41, displayOffset: -26 },
      { chapter: 6, verseFrom: 1, verseTo: 66, displayOffset: 15 },
    ],
    12: [
      { chapter: 12, verseFrom: 1, verseTo: 4, displayOffset: 0 },
      { chapter: 12, verseFrom: 5, verseTo: 41, displayOffset: -1 },
    ],
  },
  '1 Kings': {
    4: [
      { chapter: 4, verseFrom: 1, verseTo: 20, displayOffset: 0 },
      { chapter: 5, verseFrom: 1, verseTo: 14, displayOffset: 20 },
    ],
    5: [{ chapter: 5, verseFrom: 15, verseTo: 32, displayOffset: -14 }],
    18: [
      { chapter: 18, verseFrom: 1, verseTo: 33, displayOffset: 0 },
      { chapter: 18, verseFrom: 34, verseTo: 34, displayOffset: -1 },
      { chapter: 18, verseFrom: 34, verseTo: 46, displayOffset: 0 },
    ],
    20: [
      { chapter: 20, verseFrom: 1, verseTo: 2, displayOffset: 0 },
      { chapter: 20, verseFrom: 3, verseTo: 3, displayOffset: -1 },
      { chapter: 20, verseFrom: 3, verseTo: 43, displayOffset: 0 },
    ],
    22: [
      { chapter: 22, verseFrom: 1, verseTo: 21, displayOffset: 0 },
      { chapter: 22, verseFrom: 21, verseTo: 21, displayOffset: 1 },
      { chapter: 22, verseFrom: 22, verseTo: 43, displayOffset: 0 },
      { chapter: 22, verseFrom: 44, verseTo: 54, displayOffset: -1 },
    ],
  },
  '1 Samuel': {
    20: [
      { chapter: 20, verseFrom: 1, verseTo: 42, displayOffset: 0 },
      { chapter: 21, verseFrom: 1, verseTo: 1, displayOffset: 41 },
    ],
    21: [{ chapter: 21, verseFrom: 2, verseTo: 16, displayOffset: -1 }],
    23: [
      { chapter: 23, verseFrom: 1, verseTo: 28, displayOffset: 0 },
      { chapter: 24, verseFrom: 1, verseTo: 1, displayOffset: 28 },
    ],
    24: [{ chapter: 24, verseFrom: 2, verseTo: 23, displayOffset: -1 }],
  },
  '2 Chronicles': {
    1: [{ chapter: 1, verseFrom: 1, verseTo: 17, displayOffset: 0 }],
    2: [
      { chapter: 1, verseFrom: 18, verseTo: 18, displayOffset: -17 },
      { chapter: 2, verseFrom: 1, verseTo: 17, displayOffset: 1 },
    ],
    13: [{ chapter: 13, verseFrom: 1, verseTo: 22, displayOffset: 0 }],
    14: [
      { chapter: 13, verseFrom: 23, verseTo: 23, displayOffset: -22 },
      { chapter: 14, verseFrom: 1, verseTo: 14, displayOffset: 1 },
    ],
  },
  '2 Kings': {
    11: [
      { chapter: 11, verseFrom: 1, verseTo: 20, displayOffset: 0 },
      { chapter: 12, verseFrom: 1, verseTo: 1, displayOffset: 20 },
    ],
    12: [{ chapter: 12, verseFrom: 2, verseTo: 22, displayOffset: -1 }],
  },
  '2 Samuel': {
    18: [
      { chapter: 18, verseFrom: 1, verseTo: 32, displayOffset: 0 },
      { chapter: 19, verseFrom: 1, verseTo: 1, displayOffset: 32 },
    ],
    19: [{ chapter: 19, verseFrom: 2, verseTo: 44, displayOffset: -1 }],
  },
  Deuteronomy: {
    12: [
      { chapter: 12, verseFrom: 1, verseTo: 31, displayOffset: 0 },
      { chapter: 13, verseFrom: 1, verseTo: 1, displayOffset: 31 },
    ],
    13: [{ chapter: 13, verseFrom: 2, verseTo: 19, displayOffset: -1 }],
    22: [
      { chapter: 22, verseFrom: 1, verseTo: 29, displayOffset: 0 },
      { chapter: 23, verseFrom: 1, verseTo: 1, displayOffset: 29 },
    ],
    23: [{ chapter: 23, verseFrom: 2, verseTo: 26, displayOffset: -1 }],
    28: [{ chapter: 28, verseFrom: 1, verseTo: 68, displayOffset: 0 }],
    29: [
      { chapter: 28, verseFrom: 69, verseTo: 69, displayOffset: -68 },
      { chapter: 29, verseFrom: 1, verseTo: 28, displayOffset: 1 },
    ],
  },
  Ecclesiastes: {
    4: [{ chapter: 4, verseFrom: 1, verseTo: 16, displayOffset: 0 }],
    5: [
      { chapter: 4, verseFrom: 17, verseTo: 17, displayOffset: -16 },
      { chapter: 5, verseFrom: 1, verseTo: 19, displayOffset: 1 },
    ],
  },
  Exodus: {
    7: [{ chapter: 7, verseFrom: 1, verseTo: 25, displayOffset: 0 }],
    8: [
      { chapter: 7, verseFrom: 26, verseTo: 29, displayOffset: -25 },
      { chapter: 8, verseFrom: 1, verseTo: 28, displayOffset: 4 },
    ],
    21: [{ chapter: 21, verseFrom: 1, verseTo: 36, displayOffset: 0 }],
    22: [
      { chapter: 21, verseFrom: 37, verseTo: 37, displayOffset: -36 },
      { chapter: 22, verseFrom: 1, verseTo: 30, displayOffset: 1 },
    ],
  },
  Ezekiel: {
    20: [
      { chapter: 20, verseFrom: 1, verseTo: 44, displayOffset: 0 },
      { chapter: 21, verseFrom: 1, verseTo: 5, displayOffset: 44 },
    ],
    21: [{ chapter: 21, verseFrom: 6, verseTo: 37, displayOffset: -5 }],
  },
  Genesis: {
    31: [
      { chapter: 31, verseFrom: 1, verseTo: 54, displayOffset: 0 },
      { chapter: 32, verseFrom: 1, verseTo: 1, displayOffset: 54 },
    ],
    32: [{ chapter: 32, verseFrom: 2, verseTo: 33, displayOffset: -1 }],
  },
  Hosea: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 9, displayOffset: 0 },
      { chapter: 2, verseFrom: 1, verseTo: 2, displayOffset: 9 },
    ],
    2: [{ chapter: 2, verseFrom: 3, verseTo: 25, displayOffset: -2 }],
    11: [
      { chapter: 11, verseFrom: 1, verseTo: 11, displayOffset: 0 },
      { chapter: 12, verseFrom: 1, verseTo: 1, displayOffset: 11 },
    ],
    12: [{ chapter: 12, verseFrom: 2, verseTo: 15, displayOffset: -1 }],
    13: [
      { chapter: 13, verseFrom: 1, verseTo: 15, displayOffset: 0 },
      { chapter: 14, verseFrom: 1, verseTo: 1, displayOffset: 15 },
    ],
    14: [{ chapter: 14, verseFrom: 2, verseTo: 10, displayOffset: -1 }],
  },
  Isaiah: {
    8: [{ chapter: 8, verseFrom: 1, verseTo: 22, displayOffset: 0 }],
    9: [
      { chapter: 8, verseFrom: 23, verseTo: 23, displayOffset: -22 },
      { chapter: 9, verseFrom: 1, verseTo: 20, displayOffset: 1 },
    ],
    // An identity entry, kept because the index needs Hebrew 63:19's own
    // display as well as its tail in 64:1. Without it the reverse would call
    // Hebrew 63:19 "English 64:1" and English 64:1 would look like a starter.
    63: [{ chapter: 63, verseFrom: 1, verseTo: 19, displayOffset: 0 }],
    64: [
      { chapter: 63, verseFrom: 19, verseTo: 19, displayOffset: -18 },
      { chapter: 64, verseFrom: 1, verseTo: 11, displayOffset: 1 },
    ],
  },
  Jeremiah: {
    8: [{ chapter: 8, verseFrom: 1, verseTo: 22, displayOffset: 0 }],
    9: [
      { chapter: 8, verseFrom: 23, verseTo: 23, displayOffset: -22 },
      { chapter: 9, verseFrom: 1, verseTo: 25, displayOffset: 1 },
    ],
  },
  Job: {
    40: [{ chapter: 40, verseFrom: 1, verseTo: 24, displayOffset: 0 }],
    41: [
      { chapter: 40, verseFrom: 25, verseTo: 32, displayOffset: -24 },
      { chapter: 41, verseFrom: 1, verseTo: 26, displayOffset: 8 },
    ],
  },
  Jonah: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 16, displayOffset: 0 },
      { chapter: 2, verseFrom: 1, verseTo: 1, displayOffset: 16 },
    ],
    2: [{ chapter: 2, verseFrom: 2, verseTo: 11, displayOffset: -1 }],
  },
  Leviticus: {
    5: [{ chapter: 5, verseFrom: 1, verseTo: 19, displayOffset: 0 }],
    6: [
      { chapter: 5, verseFrom: 20, verseTo: 26, displayOffset: -19 },
      { chapter: 6, verseFrom: 1, verseTo: 23, displayOffset: 7 },
    ],
  },
  Micah: {
    4: [{ chapter: 4, verseFrom: 1, verseTo: 13, displayOffset: 0 }],
    5: [
      { chapter: 4, verseFrom: 14, verseTo: 14, displayOffset: -13 },
      { chapter: 5, verseFrom: 1, verseTo: 14, displayOffset: 1 },
    ],
  },
  Nahum: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      { chapter: 2, verseFrom: 1, verseTo: 1, displayOffset: 14 },
    ],
    2: [{ chapter: 2, verseFrom: 2, verseTo: 14, displayOffset: -1 }],
  },
  Nehemiah: {
    3: [{ chapter: 3, verseFrom: 1, verseTo: 32, displayOffset: 0 }],
    4: [
      { chapter: 3, verseFrom: 33, verseTo: 38, displayOffset: -32 },
      { chapter: 4, verseFrom: 1, verseTo: 17, displayOffset: 6 },
    ],
    7: [
      { chapter: 7, verseFrom: 1, verseTo: 67, displayOffset: 0 },
      { chapter: 7, verseFrom: 68, verseTo: 72, displayOffset: 1 },
    ],
    9: [
      { chapter: 9, verseFrom: 1, verseTo: 37, displayOffset: 0 },
      { chapter: 10, verseFrom: 1, verseTo: 1, displayOffset: 37 },
    ],
    10: [{ chapter: 10, verseFrom: 2, verseTo: 40, displayOffset: -1 }],
  },
  Numbers: {
    16: [
      { chapter: 16, verseFrom: 1, verseTo: 35, displayOffset: 0 },
      { chapter: 17, verseFrom: 1, verseTo: 15, displayOffset: 35 },
    ],
    17: [{ chapter: 17, verseFrom: 16, verseTo: 28, displayOffset: -15 }],
    25: [{ chapter: 25, verseFrom: 1, verseTo: 18, displayOffset: 0 }],
    26: [
      { chapter: 25, verseFrom: 19, verseTo: 19, displayOffset: -18 },
      { chapter: 26, verseFrom: 1, verseTo: 65, displayOffset: 0 },
    ],
    29: [
      { chapter: 29, verseFrom: 1, verseTo: 39, displayOffset: 0 },
      { chapter: 30, verseFrom: 1, verseTo: 1, displayOffset: 39 },
    ],
    30: [{ chapter: 30, verseFrom: 2, verseTo: 17, displayOffset: -1 }],
  },
  'Song of Solomon': {
    6: [
      { chapter: 6, verseFrom: 1, verseTo: 12, displayOffset: 0 },
      { chapter: 7, verseFrom: 1, verseTo: 1, displayOffset: 12 },
    ],
    7: [{ chapter: 7, verseFrom: 2, verseTo: 14, displayOffset: -1 }],
  },
  Zechariah: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 17, displayOffset: 0 },
      { chapter: 2, verseFrom: 1, verseTo: 4, displayOffset: 17 },
    ],
    2: [{ chapter: 2, verseFrom: 5, verseTo: 17, displayOffset: -4 }],
  },
}

/**
 * English verses the Hebrew text does not have. The chapter sources already
 * leave the display absent; this table makes the forward lookup say so instead
 * of returning an identity coordinate that would silently query nothing.
 */
const UNRESOLVED_ENGLISH_VERSES: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['Nehemiah', new Set(['7:68'])],
])

function psalmSuperscriptionLength(chapter: number): number {
  return PSALM_SUPERSCRIPTION_VERSES.get(chapter) ?? 0
}

/**
 * English Psalm verse to the stored Hebrew verse.
 *
 * Psalm 13 is not a constant shift. Its superscription is Hebrew 13:1, but
 * English editions split Hebrew 13:6 into English 13:5 and 13:6 to keep the
 * chapter at six verses. So English 13:1–5 read Hebrew 13:2–6, and English
 * 13:6 also reads Hebrew 13:6 (the second half of it). A blanket +1 would send
 * English 13:6 to Hebrew 13:7, which does not exist.
 */
function psalmEnglishToHebrew(chapter: number, verse: number): HebrewVerse {
  if (chapter === 13) {
    if (verse <= 5) return { chapter, verse: verse + 1 }
    if (verse === 6) return { chapter, verse: 6 }
    return { chapter, verse }
  }
  return { chapter, verse: verse + psalmSuperscriptionLength(chapter) }
}

/**
 * English Daniel verse to the stored Hebrew verse.
 *
 * The three moved pieces are contiguous, which is why they read as rules here
 * even though they are measured rather than inferred: English 4:1–3 are the
 * three verses Hebrew appends to chapter 3, English 4:4–37 are Hebrew 4:1–34,
 * English 5:31 is Hebrew 6:1, and English 6:1–28 are Hebrew 6:2–29. Chapters
 * 1–3:1–30 and 7–12 pass through untouched.
 */
function danielEnglishToHebrew(chapter: number, verse: number): HebrewVerse {
  if (chapter === 4) {
    return verse <= 3 ? { chapter: 3, verse: verse + 30 } : { chapter: 4, verse: verse - 3 }
  }
  if (chapter === 5 && verse === 31) return { chapter: 6, verse: 1 }
  if (chapter === 6) return { chapter: 6, verse: verse + 1 }
  return { chapter, verse }
}

/**
 * Stored Daniel verse to the English verse.
 *
 * Every stored verse has exactly one English verse, but Hebrew 6:1 needs
 * special care: it is English 5:31, while English 6:1 is Hebrew 6:2. A
 * same-chapter reverse would call Hebrew 6:1 "English 6:1", which is a real
 * verse with different text, so this returns 5:31 and sets `chapterBoundary`.
 * Hebrew 3:31–33 also change chapter, but English chapter 3 has no verse 31,
 * so no plausible same-chapter reading competes with the correct one there.
 */
function danielHebrewToEnglish(chapter: number, verse: number): HebrewVerse {
  if (chapter === 3 && verse >= 31) return { chapter: 4, verse: verse - 30 }
  if (chapter === 4) return { chapter: 4, verse: verse + 3 }
  if (chapter === 6 && verse === 1) {
    return { chapter: 5, verse: 31, chapterBoundary: true }
  }
  if (chapter === 6) return { chapter: 6, verse: verse - 1 }
  return { chapter, verse }
}

/**
 * `chapter-lexicon.ts` validates against `BIBLE_BOOKS`, which spells the book
 * "Song of Songs"; the repository's canonical name everywhere else is
 * "Song of Solomon". Normalise once here rather than at each call site.
 *
 * `normalizeBookName` title-cases the display spelling to "Song Of Songs",
 * which is also the `cached_translations` key, so both spellings must reach
 * the measured table or English 6:13 would be looked up as stored 6:13 (a
 * verse this book does not have) instead of stored 7:1.
 */
function canonicalBook(book: string): string {
  return book === 'Song of Songs' || book === 'Song Of Songs' ? 'Song of Solomon' : book
}

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}:${verse}`
}

interface Indexes {
  /** English coordinate -> every Hebrew verse printed there, canon order. */
  forward: Map<string, Array<{ chapter: number; verse: number }>>
  /** Hebrew coordinate -> every English display, lowest first. */
  reverse: Map<string, Array<{ chapter: number; verse: number }>>
}

let indexes: Indexes | null = null

/**
 * Expand the measured sources once. Both directions are derived from the same
 * table, so a reverse can never disagree with the forward lookup, and a verse
 * that a chapter read displays is always reachable in the reverse direction.
 * At most a few thousand entries; the module is loaded once per process.
 */
function verseIndexes(): Indexes {
  if (indexes) return indexes
  const forward = new Map<string, Array<{ chapter: number; verse: number }>>()
  const reverse = new Map<string, Array<{ chapter: number; verse: number }>>()
  const push = (
    map: Map<string, Array<{ chapter: number; verse: number }>>,
    key: string,
    value: { chapter: number; verse: number },
  ) => {
    const list = map.get(key)
    if (!list) {
      map.set(key, [value])
      return
    }
    if (!list.some((item) => item.chapter === value.chapter && item.verse === value.verse)) {
      list.push(value)
    }
  }
  for (const [book, chapters] of Object.entries(HEBREW_CHAPTER_SOURCES)) {
    for (const [chapterText, sources] of Object.entries(chapters)) {
      const displayChapter = Number(chapterText)
      for (const source of sources) {
        for (let verse = source.verseFrom; verse <= source.verseTo; verse += 1) {
          const displayVerse = verse + source.displayOffset
          push(
            forward,
            verseKey(book, displayChapter, displayVerse),
            { chapter: source.chapter, verse },
          )
          push(
            reverse,
            verseKey(book, source.chapter, verse),
            { chapter: displayChapter, verse: displayVerse },
          )
        }
      }
    }
  }
  const byCanon = (left: { chapter: number; verse: number }, right: { chapter: number; verse: number }) =>
    left.chapter - right.chapter || left.verse - right.verse
  for (const list of forward.values()) list.sort(byCanon)
  for (const list of reverse.values()) list.sort(byCanon)
  indexes = { forward, reverse }
  return indexes
}

function measuredEnglishToHebrew(book: string, chapter: number, verse: number): HebrewVerse {
  const name = canonicalBook(book)
  if (UNRESOLVED_ENGLISH_VERSES.get(name)?.has(`${chapter}:${verse}`)) {
    return { chapter, verse, unresolved: true }
  }
  const { forward, reverse } = verseIndexes()
  const hebrew = forward.get(verseKey(name, chapter, verse))
  if (!hebrew) return { chapter, verse }

  // A Hebrew verse "starts" at the lowest display it appears in. At a combined
  // display the first starter is the one the English verse begins with; at a
  // continuation display (the tail of a split verse) there is no starter.
  const starters = hebrew.filter((candidate) => {
    const displays = reverse.get(verseKey(name, candidate.chapter, candidate.verse))
    return displays?.[0]?.chapter === chapter && displays[0].verse === verse
  })
  const first = starters[0] ?? hebrew[0]
  const displays = reverse.get(verseKey(name, first.chapter, first.verse)) ?? []
  const combined = hebrew.length > 1
  // A lone verse that continues into the next English verse, or a display with
  // no verse starting in it, cannot be a one-to-one coordinate.
  const partial = !starters.length || (hebrew.length === 1 && displays.length > 1)
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(combined ? { combined: true as const } : {}),
    ...(partial ? { partial: true as const } : {}),
  }
}

function measuredHebrewToEnglish(book: string, chapter: number, verse: number): HebrewVerse {
  const name = canonicalBook(book)
  const { forward, reverse } = verseIndexes()
  const displays = reverse.get(verseKey(name, chapter, verse))
  if (!displays?.length) return { chapter, verse }
  const first = displays[0]
  const shared = (forward.get(verseKey(name, first.chapter, first.verse)) ?? []).length > 1
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(first.chapter !== chapter ? { chapterBoundary: true as const } : {}),
    ...(displays.length > 1 ? { partial: true as const } : {}),
    ...(shared ? { combined: true as const } : {}),
  }
}

export function englishToHebrewVerse(book: string, chapter: number, verse: number): HebrewVerse {
  const name = canonicalBook(book)
  if (name === 'Joel' && chapter === 2 && verse >= 28) return { chapter: 3, verse: verse - 27 }
  if (name === 'Joel' && chapter === 3) return { chapter: 4, verse }
  if (name === 'Malachi' && chapter === 4) return { chapter: 3, verse: verse + 18 }
  if (name === 'Psalms') return psalmEnglishToHebrew(chapter, verse)
  if (name === 'Daniel') return danielEnglishToHebrew(chapter, verse)
  return measuredEnglishToHebrew(name, chapter, verse)
}

export function hebrewToEnglishVerse(book: string, chapter: number, verse: number): HebrewVerse {
  const name = canonicalBook(book)
  if (name === 'Joel' && chapter === 3) return { chapter: 2, verse: verse + 27 }
  if (name === 'Joel' && chapter === 4) return { chapter: 3, verse }
  if (name === 'Malachi' && chapter === 3 && verse >= 19) return { chapter: 4, verse: verse - 18 }
  if (name === 'Psalms') {
    if (chapter === 13) {
      if (verse <= 1) return { chapter, verse, superscription: true }
      if (verse <= 5) return { chapter, verse: verse - 1 }
      // Hebrew 13:6 supplies both English 13:5 and 13:6. The first is the
      // canonical display because the verse begins there; a single Hebrew verse
      // cannot round-trip to two English ones.
      if (verse === 6) return { chapter, verse: 5 }
      return { chapter, verse }
    }
    const offset = psalmSuperscriptionLength(chapter)
    if (offset > 0 && verse <= offset) return { chapter, verse, superscription: true }
    return { chapter, verse: verse - offset }
  }
  if (name === 'Daniel') return danielHebrewToEnglish(chapter, verse)
  return measuredHebrewToEnglish(name, chapter, verse)
}

export function englishChapterSources(book: string, chapter: number): HebrewChapterSource[] {
  const name = canonicalBook(book)
  if (name === 'Joel' && chapter === 2) {
    return [
      { chapter: 2, verseFrom: 1, verseTo: 27, displayOffset: 0 },
      { chapter: 3, verseFrom: 1, verseTo: 5, displayOffset: 27 },
    ]
  }
  if (name === 'Joel' && chapter === 3) {
    return [{ chapter: 4, verseFrom: 1, verseTo: 21, displayOffset: 0 }]
  }
  if (name === 'Malachi' && chapter === 3) {
    return [{ chapter: 3, verseFrom: 1, verseTo: 18, displayOffset: 0 }]
  }
  if (name === 'Malachi' && chapter === 4) {
    return [{ chapter: 3, verseFrom: 19, verseTo: 24, displayOffset: -18 }]
  }
  if (name === 'Psalms') {
    if (chapter === 13) {
      // Hebrew 13:2–6 display as English 13:1–5. The second source repeats the
      // split verse 6 as English 13:6: the corpus has no sub-verse boundary, so
      // a whole-chapter read cannot apportion its words between 13:5 and 13:6.
      // Repeating the last verse is the only option that neither drops English
      // 13:6 nor moves the chapter's length. Pure offset psalms need one source.
      return [
        { chapter: 13, verseFrom: 2, verseTo: 6, displayOffset: -1 },
        { chapter: 13, verseFrom: 6, verseTo: 6, displayOffset: 0 },
      ]
    }
    const offset = psalmSuperscriptionLength(chapter)
    if (offset > 0) {
      // Skip the title verses and bring the rest back to English numbering. The
      // stored chapter's last verse is the English last verse plus the offset,
      // which is what the oracle's chapter-length clamp expects.
      return [{ chapter, verseFrom: offset + 1, verseTo: 999, displayOffset: -offset }]
    }
  }
  if (name === 'Daniel') {
    // The three offsets are measured, not derived: see the Daniel paragraph at
    // the top of this module. verseTo is a stored-verse bound, so chapter 3
    // stops at 30 even though Hebrew 3 runs to 33.
    if (chapter === 3) return [{ chapter: 3, verseFrom: 1, verseTo: 30, displayOffset: 0 }]
    if (chapter === 4) {
      return [
        { chapter: 3, verseFrom: 31, verseTo: 33, displayOffset: -30 },
        { chapter: 4, verseFrom: 1, verseTo: 34, displayOffset: 3 },
      ]
    }
    if (chapter === 5) {
      return [
        { chapter: 5, verseFrom: 1, verseTo: 30, displayOffset: 0 },
        { chapter: 6, verseFrom: 1, verseTo: 1, displayOffset: 30 },
      ]
    }
    if (chapter === 6) return [{ chapter: 6, verseFrom: 2, verseTo: 29, displayOffset: -1 }]
  }
  const measured = HEBREW_CHAPTER_SOURCES[name]?.[chapter]
  if (measured) return measured.map((source) => ({ ...source }))
  return [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
}
