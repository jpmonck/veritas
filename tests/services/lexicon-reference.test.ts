import { describe, expect, it } from 'vitest'

import {
  auditSql,
  corpusStatsFromSummary,
  referenceKey,
  referenceSourceOrder,
} from '@/lib/services/lexicon-reference'

/**
 * These tests pin the two rules the page relies on:
 *
 * 1. The language split is whatever the SQL census returned. The mapper must
 *    not re-derive it from the number or the book.
 * 2. The first occurrence is chosen by canonical book order, not alphabetical
 *    order, and a mixed Hebrew/Aramaic word keeps both counts.
 */
describe('referenceKey', () => {
  it('maps an Aramaic display number into the shared Hebrew numbering space', () => {
    expect(referenceKey('A4430')).toBe('H4430')
    expect(referenceKey('h07225')).toBe('H7225')
    expect(referenceKey('G3056')).toBe('G3056')
  })
})

describe('referenceSourceOrder', () => {
  it('puts fuller works before the abridgements derived from them', () => {
    expect(referenceSourceOrder('bdb')).toBeLessThan(referenceSourceOrder('tbesh'))
    expect(referenceSourceOrder('tbesh')).toBeLessThan(referenceSourceOrder('strongs-h'))
  })

  it('places an unnamed source after the known ones rather than dropping it', () => {
    expect(referenceSourceOrder('some-new-work')).toBeGreaterThan(
      referenceSourceOrder('strongs-h'),
    )
  })
})

describe('corpusStatsFromSummary', () => {
  const h7225 = {
    totalTokens: 51,
    totalVerses: 49,
    languages: { hebrew: 51 },
    criticalTokens: 51,
    trOnlyTokens: 0,
    books: [
      { book: 'Deuteronomy', count: 7 },
      { book: 'Jeremiah', count: 6 },
      { book: 'Genesis', count: 3 },
    ],
    forms: [{ form: 'רֵאשִׁית', count: 11 }],
    earliest: [
      { book: 'Jeremiah', chapter: 2, verse: 3, textBase: null },
      { book: 'Genesis', chapter: 1, verse: 1, textBase: null },
    ],
  }

  it('keeps the counts the census returned', () => {
    const stats = corpusStatsFromSummary('H7225', h7225)
    expect(stats).not.toBeNull()
    expect(stats?.totalTokens).toBe(51)
    expect(stats?.totalVerses).toBe(49)
    expect(stats?.languages).toEqual({ hebrew: 51, aramaic: 0, greek: 0 })
    expect(stats?.forms).toEqual([{ form: 'רֵאשִׁית', count: 11 }])
  })

  it('picks the first occurrence by canonical book order, not alphabetically', () => {
    const stats = corpusStatsFromSummary('H7225', h7225)
    // "Genesis" precedes "Jeremiah" in the canon even though J sorts first.
    expect(stats?.first).toEqual({
      book: 'Genesis',
      chapter: 1,
      verse: 1,
      passage: 'Genesis 1:1',
      textBase: null,
    })
  })

  it('keeps a mixed Hebrew/Aramaic split instead of collapsing it to one language', () => {
    const stats = corpusStatsFromSummary('H4430', {
      totalTokens: 2,
      totalVerses: 1,
      languages: { hebrew: 1, aramaic: 1 },
      criticalTokens: 2,
      trOnlyTokens: 0,
      books: [{ book: 'Daniel', count: 2 }],
      forms: [],
      earliest: [{ book: 'Daniel', chapter: 2, verse: 4, textBase: null }],
    })
    expect(stats?.languages).toEqual({ hebrew: 1, aramaic: 1, greek: 0 })
    expect(stats?.totalTokens).toBe(2)
    expect(stats?.first?.passage).toBe('Daniel 2:4')
  })

  it('marks a Textus-Receptus-only first occurrence', () => {
    const stats = corpusStatsFromSummary('G1234', {
      totalTokens: 1,
      totalVerses: 1,
      languages: { greek: 1 },
      criticalTokens: 0,
      trOnlyTokens: 1,
      books: [{ book: 'Acts', count: 1 }],
      forms: [],
      earliest: [{ book: 'Acts', chapter: 8, verse: 37, textBase: 'tr' }],
    })
    expect(stats?.trOnlyTokens).toBe(1)
    expect(stats?.first?.textBase).toBe('tr')
  })

  it('returns a zero result honestly rather than inventing data', () => {
    const stats = corpusStatsFromSummary('H9999', {
      totalTokens: 0,
      totalVerses: 0,
      languages: {},
      criticalTokens: 0,
      trOnlyTokens: 0,
      books: [],
      forms: [],
      earliest: [],
    })
    expect(stats?.totalTokens).toBe(0)
    expect(stats?.first).toBeNull()
    expect(stats?.books).toEqual([])
    expect(stats?.forms).toEqual([])
  })

  it('distinguishes "could not compute" from "computed zero"', () => {
    expect(corpusStatsFromSummary('H7225', null)).toBeNull()
    expect(corpusStatsFromSummary('H7225', 'not-jsonb')).toBeNull()
  })

  it('lists the served editions from BIBLE_EDITIONS without claiming word alignment', () => {
    const stats = corpusStatsFromSummary('G3056', h7225)
    const codes = stats?.editions.map((edition) => edition.code) ?? []
    expect(codes).toContain('ESV')
    expect(codes).toContain('WEB')
    // The model-generated edition is not a published translation and must not
    // appear beside the editions a reader can consult.
    expect(codes).not.toContain('AIV')
    // NASB/CSB must carry the substitution, never claim their own text.
    const nasb = stats?.editions.find((edition) => edition.code === 'NASB')
    expect(nasb?.served).toBe(false)
    expect(nasb?.servedFrom).toBe('WEB')
  })

  it('prints the audit statement for the resolved key', () => {
    expect(auditSql('H7225')).toContain("strongs_number = 'H7225'")
    expect(auditSql('H7225')).toContain('lexicon_corpus_summary')
  })
})
