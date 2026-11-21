/**
 * The quarantined cache rows and the chapter pages are two separate things.
 *
 * `cached_translations` still holds 75 rows flagged `metadata.unservable`:
 * 65 Song of Songs phantoms (verse numbers no English edition has, holding
 * another book's text) and 10 critical-text omissions. None of them is a verse
 * a chapter page prints, and this test pins that separation so a future change
 * to the verse-count table or the Song versification cannot quietly make one
 * reachable again.
 *
 * The measured inventory is in
 * `docs/audits/2026-11-21-quarantined-chapters.md`.
 */
import { describe, expect, it } from 'vitest'

import { BIBLE_BOOKS } from '@/lib/constants/books'
import { omittedVerseNumbers } from '@/lib/bible/chapter-verse-counts'
import { englishVerseRangeViolation } from '@/lib/bible/occurrence-coordinates'
import { printedVerseCount } from '@/lib/bible/passage-verses'
import { chapterRoutes } from '@/lib/seo/chapter-sitemap'

const SONG = BIBLE_BOOKS.find((book) => book.name === 'Song of Songs')!

/**
 * Highest verse number each Song cache chapter stores. The phantom rows are
 * `printed + 1 ..` these values, because 1 Corinthians' chapters are longer:
 * 1 Cor 1 has 31, Song 1 prints 17, so Song 1:18-31 exist only as the foreign
 * book's coordinates.
 */
const MEASURED_SONG_MAX: ReadonlyArray<{ chapter: number; storedMax: number }> = [
  { chapter: 1, storedMax: 31 },
  { chapter: 2, storedMax: 17 },
  { chapter: 3, storedMax: 23 },
  { chapter: 4, storedMax: 21 },
  { chapter: 5, storedMax: 16 },
  { chapter: 6, storedMax: 20 },
  { chapter: 7, storedMax: 40 },
  { chapter: 8, storedMax: 14 },
]

/** The ten critical-text omissions with a quarantined cache row. */
const QUARANTINED_OMISSIONS: ReadonlyArray<readonly [string, number, number]> = [
  ['matthew', 17, 21],
  ['matthew', 18, 11],
  ['matthew', 23, 14],
  ['mark', 7, 16],
  ['mark', 11, 26],
  ['mark', 15, 28],
  ['luke', 23, 17],
  ['john', 5, 4],
  ['acts', 15, 34],
  ['romans', 16, 24],
]

describe('Song of Songs chapter pages', () => {
  it('prints the measured English verse count for every chapter', () => {
    // Same count the page passes to `passageVerses`; if this is null the page
    // loses its contiguity guard and its description says "the stored verses".
    expect(
      Array.from({ length: SONG.chapters }, (_, index) =>
        printedVerseCount(SONG, index + 1, 'ESV'),
      ),
    ).toEqual([17, 17, 11, 16, 16, 13, 13, 14])
  })

  it('never requests a quarantined phantom reference', () => {
    // Where the foreign book's chapter is longer, its extra coordinates are the
    // quarantined rows; where it is shorter (chapters 2, 5, 8) there are none.
    for (const { chapter, storedMax } of MEASURED_SONG_MAX) {
      const printed = printedVerseCount(SONG, chapter, 'ESV')
      expect(printed).not.toBeNull()
      expect(storedMax).toBeGreaterThanOrEqual(printed!)
    }
    // The five chapters that actually carry phantom rows.
    expect(
      [1, 3, 4, 6, 7].map((chapter) => {
        const entry = MEASURED_SONG_MAX.find((row) => row.chapter === chapter)!
        return entry.storedMax - printedVerseCount(SONG, chapter, 'ESV')!
      }),
    ).toEqual([14, 12, 5, 7, 27])
  })

  it('is advertised in the sitemap once per chapter', () => {
    const songRoutes = chapterRoutes().filter((route) =>
      route.path.startsWith('/read/song-of-songs/'),
    )
    expect(songRoutes.map((route) => route.path)).toEqual(
      Array.from({ length: SONG.chapters }, (_, index) => `/read/song-of-songs/${index + 1}`),
    )
  })
})

describe('critical-text omissions with quarantined rows', () => {
  it('are exactly the ESV slots the chapter page skips by number', () => {
    for (const [book, chapter, verse] of QUARANTINED_OMISSIONS) {
      expect(omittedVerseNumbers(book, chapter, 'ESV')).toContain(verse)
    }
  })

  it('are printed in KJV, which is why the rows are quarantined, not deleted', () => {
    // KJV prints every slot; the quarantine decision is about the reference's
    // critical-text status, not about the number being invalid.
    for (const [book, chapter, verse] of QUARANTINED_OMISSIONS) {
      expect(omittedVerseNumbers(book, chapter, 'KJV')).not.toContain(verse)
    }
  })
})

describe('multi-coordinate cache rows', () => {
  it('are a printed verse (the Song refrain) or an out-of-range MT key', () => {
    // Song 2:7 is the refrain repeated at 3:5 and 8:4, so its text matches more
    // than one coordinate and is still the correct row for English 2:7.
    expect(englishVerseRangeViolation('Song Of Songs', 2, 7)).toBeNull()
    // These three sit under MT verse numbers the English page never asks for:
    // Psalms 60 prints 12 verses, 42 prints 11, 108 prints 13. Each printed
    // verse already has its own row, so the extra keys cannot be served.
    expect(englishVerseRangeViolation('Psalms', 60, 14)).toEqual({ maxVerse: 12 })
    expect(englishVerseRangeViolation('Psalms', 42, 12)).toEqual({ maxVerse: 11 })
    expect(englishVerseRangeViolation('Psalms', 108, 14)).toEqual({ maxVerse: 13 })
  })
})
