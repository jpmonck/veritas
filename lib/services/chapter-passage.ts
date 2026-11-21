/**
 * Everything one chapter page renders, loaded once per chapter per day.
 *
 * Three reads make a page: the source units (Hebrew/Aramaic or Greek, already
 * versified into English numbering by `getChapterUnits`), the cached AIV line
 * for the same verses, and the key lexicon numbers derived from those units.
 * There is no translation call and no model call anywhere in this path.
 *
 * Caching is at the data layer, not the route layer, on purpose. The root
 * layout reads cookies for the UI language, so every route in this app renders
 * dynamically; an `export const revalidate` on the page would never produce a
 * static HTML file. `unstable_cache` still stores this payload across requests
 * (the Vercel Data Cache), so the first visitor to a chapter pays for the
 * reads and the next day's visitors reuse them. A cold chapter is 2-3 queries,
 * not one query per verse.
 */
import { unstable_cache } from 'next/cache'

import { BIBLE_BOOKS, type BibleBook } from '@/lib/constants/books'
import { chapterKeyWords, type ChapterKeyWord } from '@/lib/bible/chapter-words'
import { sharedVerseAivDuplicates, type AivDuplicate } from '@/lib/bible/passage-aiv'
import { passageLabel, passageNeighbours, passageSlug } from '@/lib/bible/passage-route'
import { passageVerses, type PassageVerse } from '@/lib/bible/passage-verses'
import { omittedVerseNumbers } from '@/lib/bible/chapter-verse-counts'
import {
  loadCachedChapterTranslations,
  type CachedChapterStatus,
  type CachedChapterVerse,
  type CachedVerificationGrade,
} from '@/lib/services/aiv-cache'
import { getChapterUnits } from '@/lib/services/verse-unit'

/**
 * The version whose verse counts define the page's display range.
 *
 * The ESV counts are the repo's measured English chapter lengths where they
 * differ from WEB (3 John 15; Romans 14/16), and `getChapterUnits` applies the
 * same count to the source windows. Using one version for both is what keeps
 * verse 15 of 3 John from being dropped by one map and kept by the other.
 */
export const PASSAGE_VERSION = 'ESV'

export interface PassageNeighbour {
  label: string
  slug: string
  chapter: number
}

/** One verse's stored verification grade, for the chapter's compact markers. */
export interface PassageVerification {
  verse: number
  grade: CachedVerificationGrade
}

export interface ChapterPassage {
  book: BibleBook
  chapter: number
  slug: string
  /**
   * The verses the edition prints, in English numbering. Verse slots the
   * edition omits (the ESV critical-text omissions) are absent, so the array
   * index is never the anchor; each entry carries its own number.
   */
  verses: PassageVerse[]
  /** Cached AIV renderings, keyed by display verse. */
  aiv: CachedChapterVerse[]
  /**
   * The stored verification grade for each verse whose served cache row
   * carries one. Built before duplicate rows are filtered out of `aiv`, so a
   * verse that repeats an earlier rendering still reports its own grade. A
   * verse absent here has no stored report — not a passing check.
   */
  verification: PassageVerification[]
  /**
   * Whether the cache was readable. `read-failed` is not the same claim as a
   * missing row, and the page says which one it is.
   */
  aivStatus: CachedChapterStatus
  /** Requested verses whose stored rows were quarantined or placeholders. */
  aivWithheld: number[]
  /**
   * Later verses whose cached row repeats an earlier verse's rendering because
   * both read one stored source verse. The repeated text is not printed.
   */
  aivDuplicates: AivDuplicate[]
  /** Slots this edition does not print (ESV omissions); never rendered. */
  omittedVerses: number[]
  keyWords: ChapterKeyWord[]
  previous: PassageNeighbour | null
  next: PassageNeighbour | null
}

function neighbour(entry: { book: BibleBook; chapter: number } | null): PassageNeighbour | null {
  if (!entry) return null
  return {
    label: passageLabel(entry.book, entry.chapter),
    slug: passageSlug(entry.book),
    chapter: entry.chapter,
  }
}

async function buildChapterPassage(
  bookName: string,
  chapter: number,
): Promise<ChapterPassage> {
  const book = BIBLE_BOOKS.find((entry) => entry.name === bookName)
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    throw new Error(`Unknown passage: ${bookName} ${chapter}`)
  }

  const { units } = await getChapterUnits({ book, chapter }, PASSAGE_VERSION)
  // The unit's own reference carries the English verse number. Reading it is
  // what lets an omitted slot be dropped without shifting every later anchor.
  const verses = passageVerses(book, chapter, units, PASSAGE_VERSION)
  const translated = await loadCachedChapterTranslations(
    book,
    chapter,
    verses.map((entry) => entry.verse),
  )
  const neighbours = passageNeighbours(book, chapter)
  const omitted = [...omittedVerseNumbers(book.name.toLowerCase(), chapter, PASSAGE_VERSION)].sort(
    (left, right) => left - right,
  )
  const duplicates = sharedVerseAivDuplicates(verses, translated.verses)
  const duplicateVerses = new Set(duplicates.map((entry) => entry.verse))
  const verification: PassageVerification[] = translated.verses.flatMap((row) =>
    row.verificationGrade
      ? [{ verse: row.verse, grade: row.verificationGrade }]
      : [],
  )

  return {
    book,
    chapter,
    slug: passageSlug(book),
    verses,
    aiv: translated.verses.filter((row) => !duplicateVerses.has(row.verse)),
    verification,
    aivStatus: translated.status,
    aivWithheld: translated.withheld,
    aivDuplicates: duplicates,
    omittedVerses: omitted,
    keyWords: chapterKeyWords(
      verses.map((entry) => ({ verse: entry.verse, source: entry.unit.source })),
    ),
    previous: neighbour(neighbours.previous),
    next: neighbour(neighbours.next),
  }
}

/**
 * The uncached read, for tests and for a probe that must not touch the Next
 * cache. The page itself always calls the cached wrapper below.
 */
export const loadChapterPassageUncached = buildChapterPassage

/**
 * The chapter page's data, cached for a day.
 *
 * The cache key includes the normalised book name and the chapter, so no two
 * pages share an entry. A failed read is not cached (the promise rejects), so
 * a transient database error does not pin an empty page for 24 hours.
 */
export const loadChapterPassage = unstable_cache(
  buildChapterPassage,
  ['chapter-passage-v3'],
  { revalidate: 86_400, tags: ['chapter-passage'] },
)
