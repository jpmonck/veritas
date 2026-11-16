/**
 * Song of Songs resolution.
 *
 * The reader's `?book=` identifier is `Song of Songs` (`lib/constants/books.ts`
 * and `lib/bible/book-names.ts`), but `normalizeBookName` title-cases it to
 * `Song Of Songs`, which is also the `cached_translations` key. That spelling
 * matched none of the corpus variants, so from the oracle's point of view the
 * book did not exist: language inference called it Greek, every occurrence
 * lookup returned zero rows, and the measured versification (English 6:13 is
 * stored Hebrew 7:1) was never applied. These tests pin the resolution at the
 * points a reader and the AIV route depend on.
 */
import { describe, expect, it } from 'vitest'

import {
  getAllPossibleBookNames,
  isGreekBook,
  isHebrewBook,
  normalizeBookName,
} from '@/utils/book-helpers'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { englishToHebrewVerse } from '@/lib/bible/hebrew-versification'
import { verseLanguage } from '@/lib/bible/verse-language'
import {
  englishVerseRangeViolation,
  storedOccurrenceCoordinates,
} from '@/lib/bible/occurrence-coordinates'

describe('Song of Songs book resolution', () => {
  it('keeps the title-cased cache key the reader already uses', () => {
    // The cache rows are stored under this spelling; changing normalizeBookName
    // here would orphan them and make the reader regenerate into a second key.
    expect(normalizeBookName('Song of Songs')).toBe('Song Of Songs')
  })

  it('recognises both canonical spellings as Hebrew', () => {
    expect(isHebrewBook('Song of Songs')).toBe(true)
    expect(isHebrewBook('Song Of Songs')).toBe(true)
    expect(isHebrewBook('Song of Solomon')).toBe(true)
  })

  it('queries the corpus under the spelling it actually stores', () => {
    const variants = getAllPossibleBookNames('Song Of Songs')
    expect(variants).toContain('Song of Songs')
    expect(variants).toContain('Song of Solomon')
    expect(variants).toContain('Canticles')
  })

  it('infers Hebrew, not the Greek fallback, for a Song verse', () => {
    expect(verseLanguage('Song Of Songs 1:1')).toBe('hebrew')
  })

  it('applies the measured chapter 6/7 versification', () => {
    // English 6:13 is the stored Hebrew 7:1; English 7:1-13 are stored 7:2-14.
    expect(englishToHebrewVerse('Song Of Songs', 6, 13)).toMatchObject({ chapter: 7, verse: 1 })
    expect(englishToHebrewVerse('Song Of Songs', 7, 1)).toMatchObject({ chapter: 7, verse: 2 })
    expect(englishToHebrewVerse('Song Of Songs', 7, 13)).toMatchObject({ chapter: 7, verse: 14 })
    expect(storedOccurrenceCoordinates('Song Of Songs', 6, 13, 'hebrew')).toMatchObject({
      chapter: 7,
      verse: 1,
    })
  })

  it('guards against the phantom references that held 1 Corinthians text', () => {
    // 1 Corinthians 1 has 31 verses; English Song of Songs 1 has 17.
    expect(englishVerseRangeViolation('Song Of Songs', 1, 31)).toEqual({ maxVerse: 17 })
    expect(englishVerseRangeViolation('Song Of Songs', 1, 18)).toEqual({ maxVerse: 17 })
    expect(englishVerseRangeViolation('Song Of Songs', 7, 40)).toEqual({ maxVerse: 13 })
    // Real verses are not refused.
    expect(englishVerseRangeViolation('Song Of Songs', 1, 17)).toBeNull()
    expect(englishVerseRangeViolation('Song Of Songs', 6, 13)).toBeNull()
    expect(englishVerseRangeViolation('Song Of Songs', 7, 13)).toBeNull()
  })

  it('classifies every book the reader can open, not just the Song', () => {
    // The 1 Corinthians defect happened because one corpus spelling missed an
    // exact-match list, so language inference fell through to Greek. Pin the
    // whole canon: every Old Testament book must resolve Hebrew and every New
    // Testament book Greek, under the reader's spelling and the cache key.
    const wrong: string[] = []
    for (const book of BIBLE_BOOKS) {
      const looksHebrew = isHebrewBook(book.name)
      const looksGreek = isGreekBook(book.name)
      const expected = book.testament === 'old'
      if (looksHebrew !== expected || looksGreek === expected) {
        wrong.push(`${book.name} (${book.testament}): hebrew=${looksHebrew} greek=${looksGreek}`)
      }
    }
    expect(wrong).toEqual([])
  })
})
