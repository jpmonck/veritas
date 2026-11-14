/**
 * A citation a result card may show, and the check that makes it true.
 *
 * Why this module exists
 * ----------------------
 * `hebrew_occurrences` keeps the Leningrad/MT chapter and verse, and the reader
 * reads English numbering. The two agree in most of the Old Testament but not
 * in 58 chapters where verses move across a chapter boundary (see
 * `lib/bible/hebrew-versification.ts`). The occurrence list already translates
 * the stored coordinate; the fused-form card used to print the stored
 * `passage` column verbatim.
 *
 * That produced a false claim shown to a reader. Searching `bashabbat` cited
 * **Nehemiah 10:32**, because the stored row is Nehemiah 10:32 (MT); the
 * English verse that prints that Hebrew text is Nehemiah 10:31, and English
 * Nehemiah 10:32 is the half-shekel verse, which contains no form of שַׁבָּת.
 * The card asserted that a specific verse contains a word it does not contain —
 * the same defect class as the H9003/Jeremiah 10:11 card fixed in f645038.
 *
 * The rule now: a citation is the pair (stored coordinate → English display)
 * *and* the display must be one the versification table says prints that stored
 * verse. When that cannot be established — a psalm title verse, which English
 * prints as an unnumbered heading, or a display the table does not cover — the
 * card cites nothing. No citation is not a claim; a wrong citation is.
 *
 * Everything here is pure.
 */

import {
  englishChapterSources,
  hebrewToEnglishVerse,
} from '@/lib/bible/hebrew-versification'

export interface StoredHebrewPlace {
  book: string
  chapter: number | string | null
  verse: number | string | null
}

/**
 * Does English `<book> <displayChapter>:<displayVerse>` print the text of the
 * stored Hebrew verse? Answered from the measured chapter sources, so a
 * combined verse (two Hebrew verses at one English display) and a split verse
 * (one Hebrew verse at two displays) are both handled by the table rather than
 * by arithmetic.
 */
export function displayPrintsStoredVerse(
  book: string,
  displayChapter: number,
  displayVerse: number,
  storedChapter: number,
  storedVerse: number,
): boolean {
  if (![displayChapter, displayVerse, storedChapter, storedVerse].every((value) => Number.isInteger(value))) {
    return false
  }
  for (const source of englishChapterSources(book, displayChapter)) {
    if (source.chapter !== storedChapter) continue
    if (storedVerse < source.verseFrom || storedVerse > source.verseTo) continue
    if (storedVerse + source.displayOffset === displayVerse) return true
  }
  return false
}

/**
 * The reference a card may print for one stored Hebrew occurrence, or `null`
 * when this project cannot state one that the reader's text confirms.
 *
 * Returns `null` for a psalm superscription (English prints it as a heading, so
 * there is no English verse to cite) and for a stored verse whose English
 * display the table does not produce. Callers must treat `null` as "say
 * nothing", never as "fall back to the stored numbering".
 */
export function hebrewStoredVerseCitation(place: StoredHebrewPlace): string | null {
  const book = typeof place.book === 'string' ? place.book.trim() : ''
  const chapter = Number(place.chapter)
  const verse = Number(place.verse)
  if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse)) return null
  if (chapter < 1 || verse < 1) return null

  const shown = hebrewToEnglishVerse(book, chapter, verse)
  if (shown.superscription) return null
  if (!displayPrintsStoredVerse(book, shown.chapter, shown.verse, chapter, verse)) return null
  return `${book} ${shown.chapter}:${shown.verse}`
}
