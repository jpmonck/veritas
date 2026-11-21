/**
 * The lexicon → chapter join.
 *
 * The link target is only useful if it lands on the English verse that prints
 * the word. These tests pin the MT/TAGNT → English move, the canonical sort,
 * the dedupe, and the paging that makes a common word's first page real rather
 * than a thousand rows of chapter 1.
 */
import { describe, expect, it } from 'vitest'

import {
  foldLexiconPassageRows,
  getLexiconPassageLinks,
} from '@/lib/services/lexicon-catalog'

describe('foldLexiconPassageRows', () => {
  it('moves a stored Psalm verse into English numbering', () => {
    const folded = foldLexiconPassageRows(
      [{ book: 'Psalms', chapter: 30, verse: 11 }],
      'hebrew',
      60,
    )
    expect(folded.verses).toEqual([
      { book: 'Psalms', chapter: 30, verse: 10, passage: 'Psalms 30:10', count: 1 },
    ])
    expect(folded.scannedTokens).toBe(1)
  })

  it('moves a stored Greek verse into English numbering', () => {
    const folded = foldLexiconPassageRows(
      [{ book: '2 Corinthians', chapter: 13, verse: 13 }],
      'greek',
      60,
    )
    expect(folded.verses[0]).toMatchObject({ chapter: 13, verse: 14 })
  })

  it('dedupes two stored coordinates onto one English verse', () => {
    const folded = foldLexiconPassageRows(
      [
        { book: 'Psalms', chapter: 30, verse: 11 },
        { book: 'Psalms', chapter: 30, verse: 11 },
        { book: 'Psalms', chapter: 30, verse: 12 },
      ],
      'hebrew',
      60,
    )
    expect(folded.verses.map((verse) => [verse.verse, verse.count])).toEqual([
      [10, 2],
      [11, 1],
    ])
  })

  it('sorts by canon, not by the query’s return order', () => {
    const folded = foldLexiconPassageRows(
      [
        { book: 'Exodus', chapter: 3, verse: 14 },
        { book: 'Genesis', chapter: 1, verse: 1 },
        { book: 'Psalms', chapter: 30, verse: 11 },
      ],
      'hebrew',
      60,
    )
    expect(folded.verses.map((verse) => verse.book)).toEqual(['Genesis', 'Exodus', 'Psalms'])
  })

  it('cuts to the requested page size after folding', () => {
    const rows = Array.from({ length: 20 }, (_, index) => ({
      book: 'Genesis',
      chapter: 1,
      verse: index + 1,
    }))
    const folded = foldLexiconPassageRows(rows, 'hebrew', 5)
    expect(folded.verses).toHaveLength(5)
    expect(folded.scannedTokens).toBe(20)
  })
})

describe('getLexiconPassageLinks paging', () => {
  const entry = { language: 'hebrew' as const, strongsNumber: 'H7225' }

  it('reads the whole word and reports the true scanned count', async () => {
    const rows = [
      { book: 'Genesis', chapter: 1, verse: 1 },
      { book: 'Psalms', chapter: 30, verse: 11 },
      { book: 'Psalms', chapter: 30, verse: 12 },
    ]
    const index = await getLexiconPassageLinks('H7225', 'hebrew', {
      entry,
      totals: { totalTokens: 3, totalVerses: 3 },
      limit: 2,
      readPage: async (from, to) => ({
        rows: rows.slice(from, to + 1),
        error: null,
      }),
    })
    expect(index?.status).toBe('ok')
    expect(index?.complete).toBe(true)
    expect(index?.scannedTokens).toBe(3)
    expect(index?.verses.map((verse) => verse.verse)).toEqual([1, 10])
    expect(index?.totalVerses).toBe(3)
  })

  it('reports a read failure instead of claiming the word never occurs', async () => {
    const index = await getLexiconPassageLinks('H7225', 'hebrew', {
      entry,
      totals: { totalTokens: 51, totalVerses: 49 },
      readPage: async () => ({ rows: [], error: 'permission denied' }),
    })
    expect(index?.status).toBe('read-failed')
    expect(index?.verses).toEqual([])
    expect(index?.totalTokens).toBe(51)
  })
})
