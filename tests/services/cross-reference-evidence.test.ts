import { describe, expect, it } from 'vitest'
import {
  CROSS_REFERENCE_STRENGTH_RANK,
  crossReferencesFromRows,
  isResolvableVerseReference,
  orderCrossReferences,
} from '@/lib/services/bible-data-service'
import {
  john316Rows,
  mixedProvenanceRows,
  unresolvableRows,
} from '@/tests/fixtures/cross-references'

describe('cross-reference strength ordering', () => {
  it('orders strong > moderate > weak, not the text collation', () => {
    const ordered = orderCrossReferences(
      // Descending text order, which is what `.order('strength', { ascending: false })`
      // produced: weak, strong, moderate.
      [...john316Rows].sort((a, b) => b.strength.localeCompare(a.strength)),
    )

    expect(ordered.map((row) => row.strength)).toEqual(['strong', 'moderate', 'weak', 'weak'])
    expect(ordered[0]?.target_reference).toBe('john 3:17')
  })

  it('keeps the rank map aligned with the documented meaning', () => {
    expect(CROSS_REFERENCE_STRENGTH_RANK.strong).toBeLessThan(
      CROSS_REFERENCE_STRENGTH_RANK.moderate,
    )
    expect(CROSS_REFERENCE_STRENGTH_RANK.moderate).toBeLessThan(
      CROSS_REFERENCE_STRENGTH_RANK.weak,
    )
  })

  it('puts verified rows above unverified rows even when the unverified row is stronger', () => {
    const ordered = orderCrossReferences(mixedProvenanceRows)

    expect(ordered.map((row) => `${row.target_reference}:${row.strength}`)).toEqual([
      '1 John 4:9:strong',
      'Romans 5:8:weak',
      'John 3:36:strong',
    ])
  })

  it('treats a NULL verified value as unverified, not as verified', () => {
    const ordered = orderCrossReferences([
      { reference: 'A 1:1', strength: 'strong', verified: null as unknown as boolean },
      { reference: 'B 1:1', strength: 'weak', verified: true },
    ])

    expect(ordered.map((row) => row.reference)).toEqual(['B 1:1', 'A 1:1'])
  })

  it('puts an unknown or missing strength last', () => {
    const ordered = orderCrossReferences([
      { reference: 'A 1:1', strength: 'unknown', verified: false },
      { reference: 'B 1:1', strength: 'weak', verified: false },
      { reference: 'C 1:1', strength: undefined, verified: false },
    ])

    expect(ordered.map((row) => row.reference)).toEqual(['B 1:1', 'A 1:1', 'C 1:1'])
  })
})

describe('crossReferencesFromRows', () => {
  it('maps database columns and preserves provenance', () => {
    const [first] = crossReferencesFromRows(mixedProvenanceRows)

    expect(first).toMatchObject({
      reference: '1 John 4:9',
      connectionType: 'thematic',
      strength: 'strong',
      verified: true,
      source: 'user_verified',
    })
  })

  it('does not promote a NULL verified row', () => {
    const rows = crossReferencesFromRows([
      { ...john316Rows[0]!, verified: null },
    ])

    expect(rows[0]?.verified).toBe(false)
  })

  it('fills a missing target text with an empty string rather than undefined', () => {
    const rows = crossReferencesFromRows(john316Rows)

    expect(rows.find((row) => row.reference === 'john 3:17')?.text).toBe('')
  })

  it('sorts rows as they come back from the database', () => {
    const rows = crossReferencesFromRows(john316Rows)

    expect(rows.map((row) => row.reference)).toEqual([
      'john 3:17',
      'john 3:12',
      'john 3:1',
      'john 3:6',
    ])
  })
})

describe('isResolvableVerseReference', () => {
  it('accepts a real verse even when the stored reference is lowercase', () => {
    expect(isResolvableVerseReference('john 3:12')).toBe(true)
    expect(isResolvableVerseReference('John 3:16')).toBe(true)
    expect(isResolvableVerseReference('1 Cor 13:4')).toBe(true)
    expect(isResolvableVerseReference('Ps 23:1')).toBe(true)
  })

  it('accepts the verse ranges that production stores as targets', () => {
    expect(isResolvableVerseReference('Ephesians 2:8-9')).toBe(true)
    expect(isResolvableVerseReference('Genesis 1:1-31')).toBe(true)
    expect(isResolvableVerseReference('John 1:1-3')).toBe(true)
    expect(isResolvableVerseReference('Luke 22:54–71')).toBe(true)
    expect(isResolvableVerseReference('John 3:16-999')).toBe(false)
    expect(isResolvableVerseReference('John 3:16-10')).toBe(false)
  })

  it('rejects the non-verse targets present in production', () => {
    for (const row of unresolvableRows) {
      expect(isResolvableVerseReference(row.target_reference)).toBe(false)
    }
  })

  it('rejects out-of-range chapters and verses', () => {
    expect(isResolvableVerseReference('John 99:1')).toBe(false)
    expect(isResolvableVerseReference('John 3:999')).toBe(false)
    expect(isResolvableVerseReference('Genesis 51:1')).toBe(false)
    expect(isResolvableVerseReference('John 3:0')).toBe(false)
  })

  it('rejects non-strings and free text', () => {
    expect(isResolvableVerseReference(null)).toBe(false)
    expect(isResolvableVerseReference(42)).toBe(false)
    expect(isResolvableVerseReference('not a reference')).toBe(false)
  })
})
