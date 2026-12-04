import { describe, expect, it } from 'vitest'

import {
  LEXICON_RANGE_SIZE,
  browseHubDescription,
  browseHubTitle,
  browseRangeDescription,
  browseRangeTitle,
  browseLanguageForEntry,
  browseLanguagePath,
  browseRangePath,
  buildLexiconRanges,
  entryBreadcrumbTrail,
  isLexiconBrowseLanguage,
  latinBrowseEntries,
  rangeKeyFor,
  rangeLabel,
  resolveBrowseRange,
  strongsBrowseEntries,
} from '@/lib/seo/lexicon-ranges'

/**
 * The browse index is the only listing surface that links every one of the
 * 14,362 Strong's-keyed entries, so its arithmetic is load-bearing:
 *
 *  · every id must land in exactly one range, and every range must be non-empty
 *    (an empty range is a thin page; a missing range is an orphan);
 *  · a range URL must be the numeric window, so `/lexicon/hebrew/0501` cannot
 *    become a second address for `/lexicon/hebrew/501`;
 *  · a link must point at an id the entry page resolves. Zero-frequency rows are
 *    kept here (they are sitemap URLs), unlike the frequency index on
 *    `/lexicon`, which drops them because it claims a frequency order.
 */

function row(overrides: Partial<{
  strongs_number: string | null
  lemma: string | null
  transliteration: string | null
  definition: string | null
  frequency: number | null
}> = {}) {
  return {
    strongs_number: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    definition: 'God, gods, divine beings',
    frequency: 2600,
    ...overrides,
  }
}

describe('range arithmetic', () => {
  it('puts an id in its fixed window', () => {
    expect(rangeKeyFor('H1')).toBe(1)
    expect(rangeKeyFor('H500')).toBe(1)
    expect(rangeKeyFor('H501')).toBe(501)
    expect(rangeKeyFor('G5699')).toBe(5_501)
    expect(rangeKeyFor('L0001')).toBe(1)
    expect(rangeKeyFor('h430')).toBe(1)
  })

  it('returns null for a non-number', () => {
    expect(rangeKeyFor('H')).toBeNull()
    expect(rangeKeyFor('hebrew')).toBeNull()
    expect(rangeKeyFor('')).toBeNull()
  })

  it('labels a window with its Strong\u2019s spelling, padded for Latin', () => {
    expect(rangeLabel('H', 501)).toBe('H501\u2013H1000')
    expect(rangeLabel('G', 1)).toBe('G1\u2013G500')
    // Latin ids are assigned densely from L0001, so the window states the
    // highest curated ordinal (L0040), not the 500-entry window size.
    expect(rangeLabel('L', 1)).toBe('L0001\u2013L0040')
  })

  it('clamps a Latin window to the ordinals it holds, and only Latin', () => {
    const [latin] = buildLexiconRanges('latin', ['L0001', 'L0002'])
    expect(latin).toMatchObject({ from: 1, to: 2, count: 2, label: 'L0001\u2013L0002' })

    // Hebrew's fixed window is a name for Strong's numbering, not a count.
    const [hebrew] = buildLexiconRanges('hebrew', ['H1', 'H500'])
    expect(hebrew).toMatchObject({ from: 1, to: LEXICON_RANGE_SIZE, label: 'H1\u2013H500' })
  })

  it('emits only non-empty windows, in numeric order', () => {
    const ranges = buildLexiconRanges('hebrew', ['H1001', 'H1', 'H500', 'H501', 'H1000'])
    expect(ranges.map((range) => range.key)).toEqual([1, 501, 1001])
    expect(ranges.map((range) => range.count)).toEqual([2, 2, 1])
    expect(ranges.map((range) => range.path)).toEqual([
      '/lexicon/hebrew/1',
      '/lexicon/hebrew/501',
      '/lexicon/hebrew/1001',
    ])
    expect(ranges[0].to - ranges[0].from + 1).toBe(LEXICON_RANGE_SIZE)
  })

  it('never leaves an id outside every window', () => {
    const ids = ['H1', 'H499', 'H500', 'H501', 'H999', 'H1000', 'H1001']
    const ranges = buildLexiconRanges('hebrew', ids)
    const covered = new Set<number>()
    for (const range of ranges) {
      expect(range.count).toBeGreaterThan(0)
      for (const id of ids) {
        const key = rangeKeyFor(id)
        if (key === range.key) covered.add(Number(id.slice(1)))
      }
    }
    expect(covered.size).toBe(ids.length)
  })

  it('builds the same path the route serves', () => {
    expect(browseLanguagePath('greek')).toBe('/lexicon/greek')
    expect(browseRangePath('greek', 501)).toBe('/lexicon/greek/501')
  })
})

describe('browse entry filtering', () => {
  it('keeps a zero-frequency row, because it is a sitemap URL', () => {
    const [entry] = strongsBrowseEntries('hebrew', [row({ frequency: 0 })])
    expect(entry.strongsNumber).toBe('H430')
    expect(entry.frequency).toBe(0)
  })

  it('links only the canonical id, and drops the bare "H" row', () => {
    const entries = strongsBrowseEntries('hebrew', [
      row({ strongs_number: 'H' }),
      row({ strongs_number: 'H0863' }),
      row({ strongs_number: 'H863', lemma: 'אָבַד' }),
    ])
    expect(entries.map((entry) => entry.strongsNumber)).toEqual(['H863'])
  })

  it('sorts numerically, so G1000 follows G999', () => {
    const entries = strongsBrowseEntries('greek', [
      row({ strongs_number: 'G1000', lemma: 'a' }),
      row({ strongs_number: 'G999', lemma: 'b' }),
      row({ strongs_number: 'G2', lemma: 'c' }),
    ])
    expect(entries.map((entry) => entry.strongsNumber)).toEqual(['G2', 'G999', 'G1000'])
  })

  it('links Greek without a language hint', () => {
    const [entry] = strongsBrowseEntries('greek', [row({ strongs_number: 'G26' })])
    expect(entry.href).toBe('/lexicon/G26')
    expect(entry.lang).toBe('grc')
    expect(entry.dir).toBe('ltr')
  })

  it('keeps one link per number', () => {
    expect(strongsBrowseEntries('hebrew', [row(), row()])).toHaveLength(1)
  })
})

describe('the curated Latin set', () => {
  it('is the 40 ids the sitemap advertises, in numeric order', () => {
    const entries = latinBrowseEntries()
    expect(entries).toHaveLength(40)
    expect(entries[0].strongsNumber).toBe('L0001')
    for (const entry of entries) {
      expect(entry.href).toBe(`/lexicon/${entry.strongsNumber}`)
    }
    const ordinals = entries.map((entry) => Number(entry.strongsNumber.slice(1)))
    expect(ordinals).toEqual([...ordinals].sort((left, right) => left - right))
  })
})

describe('range route resolution', () => {
  it('rejects a non-integer or a leading-zero segment before any read', async () => {
    for (const segment of ['0501', 'abc', '-1', '0', '1.5', '']) {
      await expect(resolveBrowseRange('hebrew', segment)).resolves.toEqual({ kind: 'invalid' })
    }
  })
})

describe('the entry breadcrumb trail', () => {
  it('gives a Hebrew word its hub and its 500-number window', () => {
    expect(entryBreadcrumbTrail('hebrew', 'H7225')).toEqual([
      { name: 'Hebrew', path: '/lexicon/hebrew' },
      { name: 'H7001–H7500', path: '/lexicon/hebrew/7001' },
    ])
  })

  it('files an Aramaic word under the Hebrew hub it is served from', () => {
    expect(entryBreadcrumbTrail('aramaic', 'H2')).toEqual([
      { name: 'Aramaic', path: '/lexicon/hebrew' },
      { name: 'H1–H500', path: '/lexicon/hebrew/1' },
    ])
  })

  it('keeps the whole curated Latin set in one window', () => {
    expect(entryBreadcrumbTrail('latin', 'L0001')).toEqual([
      { name: 'Latin', path: '/lexicon/latin' },
      { name: 'L0001–L0040', path: '/lexicon/latin/1' },
    ])
  })

  it('cannot emit a range for a number with no ordinal', () => {
    expect(entryBreadcrumbTrail('hebrew', 'H')).toEqual([{ name: 'Hebrew', path: '/lexicon/hebrew' }])
  })
})

describe('the hub trail', () => {
  it('sends an Aramaic entry up through the Hebrew numbering', () => {
    expect(browseLanguageForEntry('aramaic')).toBe('hebrew')
    expect(browseLanguageForEntry('hebrew')).toBe('hebrew')
    expect(browseLanguageForEntry('greek')).toBe('greek')
    expect(browseLanguageForEntry('latin')).toBe('latin')
  })

  it('recognises exactly the three browse languages', () => {
    expect(isLexiconBrowseLanguage('hebrew')).toBe(true)
    expect(isLexiconBrowseLanguage('greek')).toBe(true)
    expect(isLexiconBrowseLanguage('latin')).toBe(true)
    expect(isLexiconBrowseLanguage('aramaic')).toBe(false)
  })

  it('names a count and a range in the hub metadata', () => {
    const summary = {
      language: 'greek' as const,
      label: 'Greek',
      trailLabel: 'Greek',
      letter: 'G' as const,
      path: '/lexicon/greek',
      count: 5_699,
      ranges: buildLexiconRanges('greek', ['G1']),
      note: '',
    }
    expect(browseHubTitle(summary)).toContain('5,699')
    expect(browseHubDescription(summary)).toContain('1 range')
  })

  it('never tells a Latin reader the list is in Strong\'s-number order', () => {
    const summary = {
      language: 'latin' as const,
      label: 'Latin',
      trailLabel: 'Latin',
      letter: 'L' as const,
      path: '/lexicon/latin',
      count: 40,
      ranges: buildLexiconRanges('latin', ['L0001', 'L0002']),
      note: '',
    }
    expect(browseHubDescription(summary)).toContain('curated order')
    expect(browseHubDescription(summary)).not.toContain('Strong')
    expect(browseRangeDescription(summary, summary.ranges[0])).not.toContain('Strong')
    expect(browseRangeDescription(summary, summary.ranges[0])).not.toContain('reference works')
    expect(browseRangeTitle(summary, summary.ranges[0])).toContain('2 entries')
  })
})
