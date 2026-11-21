/**
 * The English verse numbers a chapter page prints, and the units behind them.
 *
 * `getChapterUnits` returns one unit per display verse, including slots the
 * requested edition does not print (the ESV's critical-text omissions: Matthew
 * 17:21, Mark 9:44/46, Romans 16:24 and their kin). Those slots must not be
 * rendered as empty verses under a numbered label, and after removing them the
 * array index is no longer the verse number. This module reads the number from
 * the unit's own reference instead, and fails loudly if the units are not one
 * contiguous English sequence — a silently shifted verse is exactly the defect
 * this route exists to avoid.
 *
 * Pure: it imports the canon constants and the count table, never the database
 * service that builds the units.
 */
import { omittedVerseNumbers, expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import type { VerseUnit } from '@/lib/bible/verse-unit'

export interface PassageVerse {
  /** English display verse number, e.g. 30:10 for stored Psalms 30:11. */
  verse: number
  unit: VerseUnit
}

/**
 * The verses printed for one chapter, in ascending English order.
 *
 * `version` must be the edition whose count `getChapterUnits` was asked for;
 * using a different one would filter the wrong omission set.
 */
export function passageVerses(
  book: { name: string },
  chapter: number,
  units: readonly VerseUnit[],
  version: string,
): PassageVerse[] {
  // The count table is keyed by the canonical book key, which is not always the
  // display name lowercased: `Song of Songs` is stored there as
  // `song of solomon`. Passing the display name returned null, which silently
  // skipped the contiguity check below — on the one book whose English chapter
  // boundary is shifted (English 6:13 is stored Hebrew 7:1).
  const countsBook = canonicalBookKey(book.name)
  const omitted = omittedVerseNumbers(countsBook, chapter, version)
  const expected = expectedVerseCount(countsBook, chapter, version)
  const seen = new Set<number>()
  const result: PassageVerse[] = []

  for (const unit of units) {
    const match = /^(.*\S)\s+(\d+):(\d+)$/.exec(unit.reference)
    if (!match) {
      throw new Error(`Verse unit has no chapter and verse reference: ${unit.reference}`)
    }
    const unitChapter = Number(match[2])
    const verse = Number(match[3])
    if (unitChapter !== chapter) {
      throw new Error(
        `Verse unit ${unit.reference} belongs to chapter ${unitChapter}, not ${chapter}`,
      )
    }
    if (!Number.isInteger(verse) || verse < 1) {
      throw new Error(`Verse unit has an invalid verse number: ${unit.reference}`)
    }
    if (omitted.has(verse)) continue
    if (seen.has(verse)) {
      throw new Error(`Verse ${verse} appears twice in ${book.name} ${chapter}`)
    }
    seen.add(verse)
    result.push({ verse, unit })
  }

  result.sort((left, right) => left.verse - right.verse)

  // The source service builds 1..n; a missing number here means we would print
  // a chapter that skips a verse the edition does print. Omitted slots are the
  // only legal gaps.
  const highest = result.at(-1)?.verse ?? 0
  for (let verse = 1; verse <= highest; verse += 1) {
    if (!seen.has(verse) && !omitted.has(verse)) {
      throw new Error(`${book.name} ${chapter} is missing display verse ${verse}`)
    }
  }
  if (expected !== null && highest !== expected) {
    throw new Error(
      `${book.name} ${chapter} has ${highest} display verses; ${version} expects ${expected}`,
    )
  }

  return result
}

/** How many numbered verses the edition actually prints in this chapter. */
export function printedVerseCount(
  book: { name: string },
  chapter: number,
  version: string,
): number | null {
  const countsBook = canonicalBookKey(book.name)
  const expected = expectedVerseCount(countsBook, chapter, version)
  if (expected === null) return null
  const omitted = omittedVerseNumbers(countsBook, chapter, version)
  return expected - omitted.size
}
