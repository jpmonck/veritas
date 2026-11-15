/**
 * A Greek citation a result card may show, and the check that makes it true.
 *
 * Why this module exists
 * ----------------------
 * `greek_occurrences` keeps the TAGNT/NRSV chapter and verse, and the reader
 * reads English Protestant numbering. The two agree in most of the New
 * Testament but not in 38 chapters where a verse boundary falls inside a
 * stored verse, a verse moves to another chapter (Revelation 12:18 is English
 * 13:1), or two verses swap (Philippians 1:16/1:17). The measured table lives
 * in `lib/bible/greek-versification.ts`; see its header for the shapes.
 *
 * This file is the Greek counterpart of `hebrew-citation.ts`, and the rule is
 * the same one that file established: a citation is the pair (stored coordinate
 * → English display) **and** the display must be one the table says prints that
 * stored verse. When that cannot be established the card cites nothing. No
 * citation is not a claim; a wrong citation is.
 *
 * Everything here is pure.
 */

import { greekChapterSources, greekToEnglishVerse } from '@/lib/bible/greek-versification'

export interface StoredGreekPlace {
  book: string
  chapter: number | string | null
  verse: number | string | null
}

/**
 * Does English `<book> <displayChapter>:<displayVerse>` print the text of the
 * stored Greek verse? Answered from the measured chapter sources, so a boundary
 * inside a stored verse (one stored verse at two displays) and a verse that
 * moved are both handled by the table rather than by arithmetic.
 */
export function greekDisplayPrintsStoredVerse(
  book: string,
  displayChapter: number,
  displayVerse: number,
  storedChapter: number,
  storedVerse: number,
): boolean {
  if (![displayChapter, displayVerse, storedChapter, storedVerse].every((value) => Number.isInteger(value))) {
    return false
  }
  for (const source of greekChapterSources(book, displayChapter)) {
    if (source.chapter !== storedChapter) continue
    if (storedVerse < source.verseFrom || storedVerse > source.verseTo) continue
    if (storedVerse + source.displayOffset === displayVerse) return true
  }
  return false
}

/**
 * The reference a card may print for one stored Greek occurrence, or `null`
 * when this project cannot state one that the reader's text confirms.
 *
 * Callers must treat `null` as "say nothing", never as "fall back to the stored
 * numbering".
 */
export function greekStoredVerseCitation(place: StoredGreekPlace): string | null {
  const book = typeof place.book === 'string' ? place.book.trim() : ''
  const chapter = Number(place.chapter)
  const verse = Number(place.verse)
  if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse)) return null
  if (chapter < 1 || verse < 1) return null

  const shown = greekToEnglishVerse(book, chapter, verse)
  if (!greekDisplayPrintsStoredVerse(book, shown.chapter, shown.verse, chapter, verse)) return null
  return `${book} ${shown.chapter}:${shown.verse}`
}
