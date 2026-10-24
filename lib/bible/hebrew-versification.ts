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
   * Set only by `hebrewToEnglishVerse` for Daniel 6:1. English editions print
   * that Hebrew verse as Daniel 5:31, the last verse of the previous chapter,
   * while Hebrew 6:2 opens English Daniel 6. A same-chapter reverse would
   * label the stored verse 6:1 — a real English verse, but the wrong one — so
   * the returned chapter is deliberately not the stored chapter and this flag
   * records the relocation. Callers that scope a reverse to one chapter must
   * not read 5:31 as 6:1.
   */
  chapterBoundary?: true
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

export function englishToHebrewVerse(book: string, chapter: number, verse: number): HebrewVerse {
  if (book === 'Joel' && chapter === 2 && verse >= 28) return { chapter: 3, verse: verse - 27 }
  if (book === 'Joel' && chapter === 3) return { chapter: 4, verse }
  if (book === 'Malachi' && chapter === 4) return { chapter: 3, verse: verse + 18 }
  if (book === 'Psalms') return psalmEnglishToHebrew(chapter, verse)
  if (book === 'Daniel') return danielEnglishToHebrew(chapter, verse)
  return { chapter, verse }
}

export function hebrewToEnglishVerse(book: string, chapter: number, verse: number): HebrewVerse {
  if (book === 'Joel' && chapter === 3) return { chapter: 2, verse: verse + 27 }
  if (book === 'Joel' && chapter === 4) return { chapter: 3, verse }
  if (book === 'Malachi' && chapter === 3 && verse >= 19) return { chapter: 4, verse: verse - 18 }
  if (book === 'Psalms') {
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
  if (book === 'Daniel') return danielHebrewToEnglish(chapter, verse)
  return { chapter, verse }
}

export function englishChapterSources(book: string, chapter: number): HebrewChapterSource[] {
  if (book === 'Joel' && chapter === 2) {
    return [
      { chapter: 2, verseFrom: 1, verseTo: 27, displayOffset: 0 },
      { chapter: 3, verseFrom: 1, verseTo: 5, displayOffset: 27 },
    ]
  }
  if (book === 'Joel' && chapter === 3) {
    return [{ chapter: 4, verseFrom: 1, verseTo: 21, displayOffset: 0 }]
  }
  if (book === 'Malachi' && chapter === 3) {
    return [{ chapter: 3, verseFrom: 1, verseTo: 18, displayOffset: 0 }]
  }
  if (book === 'Malachi' && chapter === 4) {
    return [{ chapter: 3, verseFrom: 19, verseTo: 24, displayOffset: -18 }]
  }
  if (book === 'Psalms') {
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
  if (book === 'Daniel') {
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
  return [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
}
