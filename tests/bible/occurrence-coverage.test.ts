/**
 * Unit regressions for the Aramaic occurrence union.
 *
 * `aramaic_occurrences` is a partial derivative of `hebrew_occurrences`, so a
 * coverage check over its positions alone rejects verses that are fully
 * present in the Hebrew table. These tests pin the merge contract: the
 * language's own row wins, the companion fills only real gaps, unpositioned
 * legacy rows are ignored, and coverage is judged on the merged sequence.
 */
import { describe, expect, it } from 'vitest'

import {
  assessOccurrenceCoverage,
  mergeOccurrenceRows,
} from '@/lib/bible/occurrence-coverage'

interface Row {
  form: string
  word_index?: number | null
}

function rows(prefix: string, positions: ReadonlyArray<number | null>): Row[] {
  return positions.map((position, index) => ({
    form: `${prefix}${position ?? index}`,
    word_index: position,
  }))
}

function range(prefix: string, first: number, last: number): Row[] {
  return rows(
    prefix,
    Array.from({ length: last - first + 1 }, (_, index) => first + index),
  )
}

describe('mergeOccurrenceRows', () => {
  it('prefers the primary row where both tables carry a position', () => {
    const merged = mergeOccurrenceRows(
      [{ form: 'aramaic-1', word_index: 1 }],
      [
        { form: 'hebrew-1', word_index: 1 },
        { form: 'hebrew-2', word_index: 2 },
      ],
    )

    expect(merged.map((entry) => entry.position)).toEqual([1, 2])
    expect(merged[0]).toMatchObject({ origin: 'primary', row: { form: 'aramaic-1' } })
    expect(merged[1]).toMatchObject({ origin: 'backfill', row: { form: 'hebrew-2' } })
  })

  it('fills only the genuine gaps and sorts by position', () => {
    // Daniel 2:5: the Aramaic table is missing word 4 only.
    const merged = mergeOccurrenceRows(
      rows('a', [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]),
      range('h', 1, 17),
    )

    expect(merged).toHaveLength(17)
    expect(merged.map((entry) => entry.position)).toEqual(
      Array.from({ length: 17 }, (_, index) => index + 1),
    )
    expect(merged.filter((entry) => entry.origin === 'backfill').map((entry) => entry.position)).toEqual([4])
  })

  it('takes the whole verse when only the companion positions it (Daniel 2:4)', () => {
    // The verse opens in Hebrew; the Aramaic table starts at word 5.
    const merged = mergeOccurrenceRows(rows('a', [9, 10, 11, 12, 5, 6, 7, 8]), range('h', 1, 12))

    expect(merged.map((entry) => entry.position)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    )
    expect(merged.filter((entry) => entry.origin === 'backfill')).toHaveLength(4)
  })

  it('drops rows without a usable position instead of fabricating one', () => {
    const merged = mergeOccurrenceRows(
      [
        { form: 'a1', word_index: 1 },
        { form: 'legacy', word_index: null },
        { form: 'legacy-zero', word_index: 0 },
      ],
      [],
    )

    expect(merged).toEqual([{ position: 1, origin: 'primary', row: { form: 'a1', word_index: 1 } }])
  })

  it('ignores duplicate positions within each table', () => {
    const merged = mergeOccurrenceRows(
      [
        { form: 'a1', word_index: 1 },
        { form: 'a1-again', word_index: 1 },
      ],
      [{ form: 'h1', word_index: 1 }],
    )

    expect(merged).toHaveLength(1)
    expect(merged[0].row.form).toBe('a1-again')
  })
})

describe('assessOccurrenceCoverage on a merged Aramaic sequence', () => {
  it('accepts a run that starts above 1 when the companion supplies the start', () => {
    const merged = mergeOccurrenceRows(rows('a', [5, 6, 7, 8, 9, 10, 11, 12]), range('h', 1, 12))
    const coverage = assessOccurrenceCoverage({
      language: 'aramaic',
      positions: merged.map((entry) => entry.position),
      backfilled: merged.filter((entry) => entry.origin === 'backfill').length,
    })

    expect(coverage).toMatchObject({
      complete: true,
      stored: 12,
      lastPosition: 12,
      reason: 'complete',
      backfilled: 4,
    })
  })

  it('still rejects a run that starts above 1 when nothing supplies the start', () => {
    const merged = mergeOccurrenceRows(rows('a', [2, 3, 4]), rows('h', [2, 3, 4]))
    const coverage = assessOccurrenceCoverage({
      language: 'aramaic',
      positions: merged.map((entry) => entry.position),
    })

    expect(coverage.complete).toBe(false)
    expect(coverage.reason).toBe('not-first')
    expect(coverage.stored).toBe(3)
    expect(coverage.backfilled).toBe(0)
  })

  it('still rejects a hole neither table fills', () => {
    const merged = mergeOccurrenceRows(rows('a', [1, 2, 4]), rows('h', [1, 2, 4]))
    const coverage = assessOccurrenceCoverage({
      language: 'aramaic',
      positions: merged.map((entry) => entry.position),
    })

    expect(coverage.complete).toBe(false)
    expect(coverage.reason).toBe('gap')
    expect(coverage.lastPosition).toBe(4)
  })

  it('reports the backfill count so a partial verse is not described as this table alone', () => {
    const merged = mergeOccurrenceRows(rows('a', [1, 4]), rows('h', [1, 2, 4, 6]))
    const coverage = assessOccurrenceCoverage({
      language: 'aramaic',
      positions: merged.map((entry) => entry.position),
      backfilled: merged.filter((entry) => entry.origin === 'backfill').length,
    })

    expect(coverage).toMatchObject({ complete: false, reason: 'gap', stored: 4, backfilled: 2 })
  })

  it('defaults the backfill count to zero for the single-table languages', () => {
    const coverage = assessOccurrenceCoverage({ language: 'hebrew', positions: [1, 2, 3] })
    expect(coverage).toMatchObject({ complete: true, stored: 3, backfilled: 0 })
  })
})

describe('assessOccurrenceCoverage with a NULL-position legacy row', () => {
  it('fails a complete positioned run that is accompanied by unpositioned copies (Genesis 6:18)', () => {
    // The live shape before 20261025140000: word_index 1..13 positioned, plus
    // two legacy rows for the same verse with word_index NULL. The positioned
    // run is perfect, so a check that filters NULLs first calls the verse
    // complete and lets the duplicate text ship.
    const positions = [...Array.from({ length: 13 }, (_, index) => index + 1), null, null]

    const coverage = assessOccurrenceCoverage({ language: 'hebrew', positions })

    expect(coverage).toMatchObject({
      complete: false,
      reason: 'unpositioned',
      stored: 13,
      lastPosition: 13,
    })
  })
})
