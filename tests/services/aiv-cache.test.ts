/**
 * The read-only AIV cache's selection rules.
 *
 * Every failure here is a wrong verse under a right label: a quarantined row
 * printed, a placeholder printed, a duplicate chosen by database return order,
 * or a verse silently dropped because `verses` was ignored.
 */
import { describe, expect, it } from 'vitest'

import {
  foldCachedRenderRows,
  foldCachedRows,
  isQuarantinedRow,
  sourceLanguageRank,
  type CachedRow,
} from '@/lib/services/aiv-cache'

const OT = { testament: 'old' } as const
const NT = { testament: 'new' } as const

function row(
  reference: string,
  sourceLanguage: string | null,
  translation: string | null,
  metadata: Record<string, unknown> | null = null,
): CachedRow {
  return { reference, source_language: sourceLanguage, translation, metadata }
}

describe('isQuarantinedRow', () => {
  it('only honours an explicit true', () => {
    expect(isQuarantinedRow({ unservable: true })).toBe(true)
    expect(isQuarantinedRow({ unservable: 'true' })).toBe(false)
    expect(isQuarantinedRow(null)).toBe(false)
    expect(isQuarantinedRow([])).toBe(false)
  })
})

describe('sourceLanguageRank', () => {
  it('prefers the book’s own corpus language, then the other original language', () => {
    expect(sourceLanguageRank('hebrew', OT)).toBe(0)
    expect(sourceLanguageRank('aramaic', OT)).toBe(1)
    expect(sourceLanguageRank('auto', OT)).toBe(2)
    expect(sourceLanguageRank('greek', NT)).toBe(0)
    expect(sourceLanguageRank('auto', NT)).toBe(2)
  })
})

describe('foldCachedRows', () => {
  it('keeps one rendering per verse and orders it by verse', () => {
    const folded = foldCachedRows(
      [row('Genesis 1:2', 'hebrew', 'B'), row('Genesis 1:1', 'hebrew', 'A')],
      OT,
      [1, 2],
    )
    expect(folded.verses).toEqual([
      { verse: 1, text: 'A' },
      { verse: 2, text: 'B' },
    ])
    expect(folded.withheld).toEqual([])
  })

  it('prefers the Hebrew row over auto for an Old Testament verse', () => {
    const folded = foldCachedRows(
      [
        row('Daniel 4:12', 'auto', 'auto text'),
        row('Daniel 4:12', 'hebrew', 'hebrew text'),
        row('Daniel 4:12', 'aramaic', 'aramaic text'),
      ],
      OT,
      [12],
    )
    expect(folded.verses).toEqual([{ verse: 12, text: 'hebrew text' }])
  })

  it('prefers Greek over auto for a New Testament verse', () => {
    const folded = foldCachedRows(
      [row('John 1:1', 'auto', 'auto text'), row('John 1:1', 'greek', 'greek text')],
      NT,
      [1],
    )
    expect(folded.verses).toEqual([{ verse: 1, text: 'greek text' }])
  })

  it('is deterministic between equal-rank candidates', () => {
    const one = foldCachedRows(
      [row('John 1:1', 'greek', 'short'), row('John 1:1', 'greek', 'a longer rendering')],
      NT,
      [1],
    )
    const two = foldCachedRows(
      [row('John 1:1', 'greek', 'a longer rendering'), row('John 1:1', 'greek', 'short')],
      NT,
      [1],
    )
    expect(one.verses[0]?.text).toBe('a longer rendering')
    expect(two.verses[0]?.text).toBe('a longer rendering')
  })

  it('withholds a quarantined row instead of printing it', () => {
    const folded = foldCachedRows(
      [row('Song Of Songs 1:18', 'hebrew', 'another book’s text', { unservable: true })],
      OT,
      [18],
    )
    expect(folded.verses).toEqual([])
    expect(folded.withheld).toEqual([18])
  })

  it('serves a verse when a valid row exists beside a quarantined duplicate', () => {
    const folded = foldCachedRows(
      [
        row('Daniel 4:12', 'auto', 'placeholder', { unservable: true }),
        row('Daniel 4:12', 'hebrew', 'the stored verse'),
      ],
      OT,
      [12],
    )
    expect(folded.verses).toEqual([{ verse: 12, text: 'the stored verse' }])
    expect(folded.withheld).toEqual([])
  })

  it('rejects a provider status string as a placeholder', () => {
    const folded = foldCachedRows(
      [row('John 1:1', 'greek', 'Translation unavailable for John 1:1.')],
      NT,
      [1],
    )
    expect(folded.verses).toEqual([])
    expect(folded.withheld).toEqual([1])
  })

  it('ignores rows outside the requested verse range', () => {
    const folded = foldCachedRows(
      [row('Malachi 3:19', 'hebrew', 'stored under the old number')],
      OT,
      [1, 2],
    )
    expect(folded.verses).toEqual([])
    expect(folded.withheld).toEqual([])
  })

  it('reports a missing verse as missing, not as an empty string', () => {
    const folded = foldCachedRows([row('Genesis 1:1', 'hebrew', 'A')], OT, [1, 2])
    expect(folded.verses.map((entry) => entry.verse)).toEqual([1])
    expect(folded.withheld).toEqual([])
  })
})

describe('foldCachedRenderRows', () => {
  it('carries the reader fields the per-verse route used to return', () => {
    const folded = foldCachedRenderRows(
      [
        {
          reference: 'Matthew 26:1',
          source_language: 'greek',
          translation: 'And it came to pass',
          metadata: {
            verification: { ledger: { grade: 'verified', checked: 11, matched: 11 } },
          },
          insights: ['a stored insight'],
          word_studies: [{ word: 'λόγος', definition: 'word' }],
          generation_mode: 'auto',
        },
      ],
      NT,
      [1],
    )

    expect(folded.verses).toEqual([
      {
        verse: 1,
        text: 'And it came to pass',
        insights: ['a stored insight'],
        wordStudies: [{ word: 'λόγος', definition: 'word' }],
        verification: { grade: 'verified', checked: 11, matched: 11 },
      },
    ])
  })

  it('omits every missing detail rather than sending an empty value', () => {
    const folded = foldCachedRenderRows(
      [row('Matthew 26:1', 'greek', 'And it came to pass')],
      NT,
      [1],
    )
    expect(folded.verses).toEqual([{ verse: 1, text: 'And it came to pass' }])
  })

  it('prefers the requested generation mode over the auto fallback', () => {
    const folded = foldCachedRenderRows(
      [
        {
          reference: 'Matthew 26:1',
          source_language: 'greek',
          translation: 'auto fallback',
          metadata: null,
          generation_mode: 'auto',
        },
        {
          reference: 'Matthew 26:1',
          source_language: 'greek',
          translation: 'lexicon row',
          metadata: null,
          generation_mode: 'lexicon',
        },
      ],
      NT,
      [1],
      'lexicon',
    )
    expect(folded.verses[0]?.text).toBe('lexicon row')
  })

  it('falls back to auto when the requested mode has no row', () => {
    const folded = foldCachedRenderRows(
      [
        {
          reference: 'Matthew 26:1',
          source_language: 'greek',
          translation: 'auto fallback',
          metadata: null,
          generation_mode: 'auto',
        },
      ],
      NT,
      [1],
      'lexicon',
    )
    expect(folded.verses[0]?.text).toBe('auto fallback')
  })
})

describe('foldCachedRows verification grade', () => {
  function ledger(grade: unknown): Record<string, unknown> {
    return { verification: { ledger: { grade, checked: 4, matched: 4 } } }
  }

  it('carries the stored grade without carrying the ledger body', () => {
    const folded = foldCachedRows(
      [row('Matthew 26:74', 'greek', 'Then he began to call down curses', ledger('contradicted'))],
      NT,
      [74],
    )
    expect(folded.verses).toEqual([
      { verse: 74, text: 'Then he began to call down curses', verificationGrade: 'contradicted' },
    ])
  })

  it('carries a report that settled nothing as unverified, not as verified', () => {
    const folded = foldCachedRows(
      [row('Genesis 1:1', 'hebrew', 'In the beginning', ledger('unverified'))],
      OT,
      [1],
    )
    expect(folded.verses[0]?.verificationGrade).toBe('unverified')
  })

  it('omits the grade when the row has no report', () => {
    const folded = foldCachedRows([row('Genesis 1:1', 'hebrew', 'A')], OT, [1])
    expect(folded.verses).toEqual([{ verse: 1, text: 'A' }])
  })

  it('discards a stored grade this build does not understand', () => {
    for (const bad of ['certain', 'Verified', 42, null, { grade: 'contradicted' }]) {
      const folded = foldCachedRows(
        [row('Genesis 1:1', 'hebrew', 'A', ledger(bad))],
        OT,
        [1],
      )
      expect(folded.verses, `grade ${JSON.stringify(bad)}`).toEqual([
        { verse: 1, text: 'A' },
      ])
    }
  })

  it('reads the grade from the row that actually serves the verse', () => {
    const folded = foldCachedRows(
      [
        row('Daniel 4:12', 'auto', 'auto text', ledger('verified')),
        row('Daniel 4:12', 'hebrew', 'hebrew text', ledger('partially_verified')),
      ],
      OT,
      [12],
    )
    expect(folded.verses).toEqual([
      { verse: 12, text: 'hebrew text', verificationGrade: 'partially_verified' },
    ])
  })
})
