import { describe, expect, it } from 'vitest'

import type { WordStudyEntry } from '@/lib/word-study/entry'
import { sortWordStudyEntries } from '@/lib/word-study/sort'

function entry(overrides: Partial<WordStudyEntry>): WordStudyEntry {
  return {
    wordKey: 'lex:hebrew:H1',
    kind: 'strongs',
    language: 'hebrew',
    strongsNumber: 'H1',
    surfaceForm: 'א',
    lemma: 'א',
    transliteration: 'a',
    glossSnapshot: null,
    components: [],
    sortKey: 'a',
    favouritedAt: '2026-11-14T08:00:00.000Z',
    note: null,
    createdAt: '2026-11-14T08:00:00.000Z',
    updatedAt: '2026-11-14T08:00:00.000Z',
    ...overrides,
  }
}

describe('word study ordering', () => {
  it('sorts alphabetically by transliteration, then language, then key', () => {
    const entries = [
      entry({ wordKey: 'lex:hebrew:H3', sortKey: 'hesed', language: 'hebrew' }),
      entry({ wordKey: 'lex:greek:G2', sortKey: 'agape', language: 'greek' }),
      entry({ wordKey: 'lex:hebrew:H2', sortKey: 'hesed', language: 'aramaic' }),
      entry({ wordKey: 'lex:hebrew:H1', sortKey: 'agape', language: 'hebrew' }),
    ]

    expect(sortWordStudyEntries(entries, 'alphabetical').map((item) => item.wordKey)).toEqual([
      'lex:greek:G2', // agape, greek
      'lex:hebrew:H1', // agape, hebrew
      'lex:hebrew:H2', // hesed, aramaic (language tiebreak before key)
      'lex:hebrew:H3', // hesed, hebrew
    ])
  })

  it('sorts date added newest first and breaks ties by key', () => {
    const entries = [
      entry({ wordKey: 'k1', createdAt: '2026-11-01T00:00:00.000Z' }),
      entry({ wordKey: 'k3', createdAt: '2026-11-14T00:00:00.000Z' }),
      entry({ wordKey: 'k2', createdAt: '2026-11-14T00:00:00.000Z' }),
    ]
    expect(sortWordStudyEntries(entries, 'added').map((item) => item.wordKey)).toEqual([
      'k2',
      'k3',
      'k1',
    ])
  })

  it('sorts date updated newest first', () => {
    const entries = [
      entry({ wordKey: 'old', updatedAt: '2026-11-01T00:00:00.000Z' }),
      entry({ wordKey: 'new', updatedAt: '2026-11-14T00:00:00.000Z' }),
      entry({ wordKey: 'mid', updatedAt: '2026-11-10T00:00:00.000Z' }),
    ]
    expect(sortWordStudyEntries(entries, 'updated').map((item) => item.wordKey)).toEqual([
      'new',
      'mid',
      'old',
    ])
  })

  it('does not mutate the caller’s array', () => {
    const entries = [entry({ wordKey: 'b', sortKey: 'b' }), entry({ wordKey: 'a', sortKey: 'a' })]
    const ordered = sortWordStudyEntries(entries, 'alphabetical')
    expect(entries.map((item) => item.wordKey)).toEqual(['b', 'a'])
    expect(ordered.map((item) => item.wordKey)).toEqual(['a', 'b'])
  })
})
