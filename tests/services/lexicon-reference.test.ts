import { describe, expect, it } from 'vitest'

import {
  auditSql,
  clusterCooccurrence,
  collocationSetFromRows,
  concentrationFromJson,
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

  it('never advertises a key-gated edition that cannot serve here', () => {
    // The production defect: NIV/NLT are `served: true` in the static
    // catalogue but need a provider key. When the deployment has no key, the
    // page must drop them from "Editions Veritas serves" and say why.
    const unserved = {
      NIV: 'no API_BIBLE_API_KEY or SCRIPTURE_API_KEY is configured on this deployment',
      NLT: 'no API_BIBLE_API_KEY or SCRIPTURE_API_KEY is configured on this deployment',
    }
    const stats = corpusStatsFromSummary('H7225', h7225, unserved)
    const served = stats?.editions.filter((edition) => edition.served).map((edition) => edition.code)
    expect(served).not.toContain('NIV')
    expect(served).not.toContain('NLT')
    const niv = stats?.editions.find((edition) => edition.code === 'NIV')
    expect(niv?.unavailableReason).toMatch(/API_BIBLE_API_KEY/)
    // With no known outage, the catalogue's own state is preserved.
    const withKey = corpusStatsFromSummary('H7225', h7225)
    expect(withKey?.editions.find((edition) => edition.code === 'NIV')?.served).toBe(true)
  })
})

describe('collocationSetFromRows', () => {
  const rows = [
    { collocate: 'H319', joint: 6, target_verses: 49, collocate_verses: 60, corpus_verses: 22946, pmi: 5.54, cosine: 0.11 },
    { collocate: 'H127', joint: 5, target_verses: 49, collocate_verses: 211, corpus_verses: 22946, pmi: 3.47, cosine: 0.049 },
    // Below the stated support, so it must never reach the page.
    { collocate: 'H9999', joint: 2, target_verses: 49, collocate_verses: 900, corpus_verses: 22946, pmi: 1.1, cosine: 0.01 },
  ]

  it('drops every pair below the stated minimum support n', () => {
    const set = collocationSetFromRows(
      { language: 'hebrew', strongs: 'H7225', minJoint: 5, limit: 12 },
      rows,
      22946,
    )
    expect(set?.rows.map((row) => row.collocate)).toEqual(['H319', 'H127'])
    expect(set?.minJoint).toBe(5)
  })

  it('keeps the statement behind the rows', () => {
    const set = collocationSetFromRows(
      { language: 'hebrew', strongs: 'H7225', minJoint: 5, limit: 12 },
      rows,
      22946,
    )
    expect(set?.audit).toContain("lexicon_collocations(\n  'H7225', 'hebrew', 5, 12")
  })

  it('returns null rather than an empty set when the count could not be computed', () => {
    expect(collocationSetFromRows({ language: 'hebrew', strongs: 'H7225' }, null, 0)).toBeNull()
  })
})

describe('concentrationFromJson', () => {
  it('keeps the computed distribution and its query', () => {
    const value = concentrationFromJson('H7225', {
      totalTokens: 51,
      totalVerses: 49,
      books: 12,
      topBook: 'Deuteronomy',
      topBookTokens: 7,
      topBookShare: 0.137,
      entropyBits: 3.2,
      maxEntropyBits: 3.58,
    })
    expect(value?.topBook).toBe('Deuteronomy')
    expect(value?.audit).toContain("lexicon_concentration('H7225')")
  })

  it('treats a zero-token answer as "nothing to describe"', () => {
    expect(concentrationFromJson('H9999', { totalTokens: 0 })).toBeNull()
    expect(concentrationFromJson('H9999', null)).toBeNull()
  })
})

describe('clusterCooccurrence', () => {
  const vocabulary = [
    { strongs: 'H1', tokens: 100, verses: 50 },
    { strongs: 'H2', tokens: 90, verses: 45 },
    { strongs: 'H3', tokens: 80, verses: 40 },
    { strongs: 'H4', tokens: 70, verses: 35 },
    { strongs: 'H5', tokens: 60, verses: 30 },
    // Shares no verse with anything: must stay unassigned, not be forced in.
    { strongs: 'H6', tokens: 50, verses: 25 },
  ]

  const pairs = [
    { a: 'H1', b: 'H2', joint: 40 },
    { a: 'H1', b: 'H3', joint: 30 },
    { a: 'H2', b: 'H3', joint: 28 },
    { a: 'H4', b: 'H5', joint: 25 },
  ]

  it('is deterministic: pair order does not change the result', () => {
    const forward = clusterCooccurrence({ vocabulary, pairs, corpusVerses: 100, k: 2, maxIterations: 50 })
    const reversed = clusterCooccurrence({
      vocabulary,
      pairs: [...pairs].reverse(),
      corpusVerses: 100,
      k: 2,
      maxIterations: 50,
    })
    expect(forward).not.toBeNull()
    expect(JSON.stringify(forward)).toBe(JSON.stringify(reversed))
  })

  it('separates the two dense groups and leaves the unrelated number out', () => {
    const result = clusterCooccurrence({ vocabulary, pairs, corpusVerses: 100, k: 2, maxIterations: 50 })
    expect(result?.clusters).toHaveLength(2)
    const groups = result!.clusters.map((cluster) =>
      cluster.members.map((member) => member.strongs).sort(),
    )
    expect(groups).toContainEqual(['H1', 'H2', 'H3'])
    expect(groups).toContainEqual(['H4', 'H5'])
    expect(result?.unassigned).toBe(1)
  })

  it('labels a cluster only with its members, never with a name', () => {
    const result = clusterCooccurrence({ vocabulary, pairs, corpusVerses: 100, k: 2, maxIterations: 50 })
    const labels = result!.clusters.map((cluster) => cluster.label)
    for (const label of labels) {
      expect(label).toMatch(/^H\d+( · H\d+){0,2}$/)
    }
  })

  it('refuses to cluster fewer than two numbers', () => {
    expect(
      clusterCooccurrence({
        vocabulary: [vocabulary[0]],
        pairs: [],
        corpusVerses: 100,
        k: 2,
        maxIterations: 5,
      }),
    ).toBeNull()
    expect(
      clusterCooccurrence({ vocabulary, pairs, corpusVerses: 0, k: 2, maxIterations: 5 }),
    ).toBeNull()
  })
})
