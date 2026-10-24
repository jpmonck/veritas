import { describe, expect, it } from 'vitest'
import {
  mergeAramaicCorpusRows,
  mergeAramaicVerseRows,
} from '@/lib/services/occurrence-merge'

/**
 * Ezra 4:9 is the measured shape of the Aramaic gap: the Aramaic table stores
 * 7 of the verse's 17 positions and the Hebrew table stores all 17. Any
 * consumer that reads `aramaic_occurrences` alone loses ten words here.
 */
const EZRA_4_9_HEBREW = Array.from({ length: 17 }, (_, index) => ({
  book: 'Ezra',
  chapter: 4,
  verse: 9,
  word_index: index + 1,
  form: `h${index + 1}`,
}))

const EZRA_4_9_ARAMAIC = [1, 3, 4, 6, 7, 8, 16].map((position) => ({
  book: 'Ezra',
  chapter: 4,
  verse: 9,
  word_index: position,
  form: `h${position}`,
}))

describe('mergeAramaicVerseRows', () => {
  it('restores every Ezra 4:9 position in order', () => {
    const merged = mergeAramaicVerseRows(EZRA_4_9_ARAMAIC, EZRA_4_9_HEBREW)

    expect(merged.map((entry) => entry.position)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
    ])
    expect(merged).toHaveLength(17)
    expect(merged.map((entry) => entry.row.form)).toEqual(
      EZRA_4_9_HEBREW.map((row) => row.form),
    )
  })

  it('keeps the Aramaic row at a shared position and backfills the rest', () => {
    const merged = mergeAramaicVerseRows(EZRA_4_9_ARAMAIC, EZRA_4_9_HEBREW)

    const primary = merged.filter((entry) => entry.origin === 'primary').map((entry) => entry.position)
    const backfill = merged.filter((entry) => entry.origin === 'backfill').map((entry) => entry.position)

    expect(primary).toEqual([1, 3, 4, 6, 7, 8, 16])
    expect(backfill).toEqual([2, 5, 9, 10, 11, 12, 13, 14, 15, 17])
    expect(backfill).toHaveLength(10)
  })

  it('drops unpositioned legacy rows instead of inventing a position', () => {
    const merged = mergeAramaicVerseRows(
      [
        ...EZRA_4_9_ARAMAIC,
        { book: 'Ezra', chapter: 4, verse: 9, word_index: null, form: 'legacy' },
      ],
      EZRA_4_9_HEBREW,
    )

    expect(merged).toHaveLength(17)
    expect(merged.some((entry) => entry.row.form === 'legacy')).toBe(false)
  })
})

describe('mergeAramaicCorpusRows', () => {
  it('merges per verse and leaves a Hebrew-only verse primary', () => {
    const merged = mergeAramaicCorpusRows(
      EZRA_4_9_ARAMAIC,
      [
        ...EZRA_4_9_HEBREW,
        // A verse with no Aramaic rows is Hebrew, not a verse of backfills.
        { book: 'Ezra', chapter: 4, verse: 10, word_index: 1, form: 'hebrew-only' },
      ],
    )

    const ezra49 = merged.filter((entry) => entry.row.verse === 9)
    expect(ezra49).toHaveLength(17)
    expect(ezra49.every((entry) => entry.verseLanguage === 'aramaic')).toBe(true)
    expect(ezra49.filter((entry) => entry.origin === 'backfill')).toHaveLength(10)

    const ezra410 = merged.filter((entry) => entry.row.verse === 10)
    expect(ezra410).toEqual([
      {
        row: expect.objectContaining({ form: 'hebrew-only' }),
        position: 1,
        origin: 'primary',
        verseLanguage: 'hebrew',
      },
    ])
  })

  it('does not key positions across verse boundaries', () => {
    const merged = mergeAramaicCorpusRows(
      [
        ...EZRA_4_9_ARAMAIC,
        { book: 'Ezra', chapter: 4, verse: 10, word_index: 2, form: 'a10' },
      ],
      [
        ...EZRA_4_9_HEBREW,
        { book: 'Ezra', chapter: 4, verse: 10, word_index: 1, form: 'h10-1' },
      ],
    )

    const verse10 = merged.filter((entry) => entry.row.verse === 10)
    expect(verse10.map((entry) => entry.position)).toEqual([1, 2])
  })
})
