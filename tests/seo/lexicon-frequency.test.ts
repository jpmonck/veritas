import { describe, expect, it } from 'vitest'

import {
  LEXICON_FREQUENCY_PAGE_SIZE,
  LEXICON_FREQUENCY_PATH,
  LEXICON_INDEX_HEAD,
  LEXICON_INDEX_LIMIT,
  frequencyPageCount,
  frequencyPageOf,
  frequencyPagePath,
  frequencyPath,
  frequencySummaries,
  isFrequencyLanguage,
  type LexiconIndexGroup,
} from '@/lib/seo/lexicon-index'

/**
 * The frequency list moved off `/lexicon` so the index page could stop being
 * the heaviest document on the site. These tests pin the properties that move
 * makes load-bearing:
 *
 *  • every row of a language's list appears on exactly one page — a pagination
 *    bug would silently drop entries from every crawlable path;
 *  • page 1 has one URL (the bare language path), so pagination cannot create a
 *    duplicate of the first document;
 *  • the head kept on `/lexicon` is a head, not a second full listing.
 *
 * They are pure: no database, no request.
 */
function group(count: number, language: LexiconIndexGroup['language'] = 'hebrew'): LexiconIndexGroup {
  return {
    language,
    label: language === 'latin' ? 'Latin' : 'Hebrew',
    note: 'note',
    entries: Array.from({ length: count }, (_, index) => ({
      strongsNumber: `H${index + 1}`,
      lemma: 'לֵב',
      transliteration: 'lev',
      gloss: 'heart',
      frequency: count - index,
      href: `/lexicon/H${index + 1}`,
      lang: 'he',
      dir: 'rtl' as const,
    })),
  }
}

describe('frequency pagination', () => {
  it('has a bounded page size', () => {
    expect(LEXICON_FREQUENCY_PAGE_SIZE).toBeGreaterThan(0)
    expect(LEXICON_FREQUENCY_PAGE_SIZE).toBeLessThan(LEXICON_INDEX_LIMIT)
  })

  it('counts pages, and no pages for an empty list', () => {
    expect(frequencyPageCount(0)).toBe(0)
    expect(frequencyPageCount(1)).toBe(1)
    expect(frequencyPageCount(LEXICON_FREQUENCY_PAGE_SIZE)).toBe(1)
    expect(frequencyPageCount(LEXICON_FREQUENCY_PAGE_SIZE + 1)).toBe(2)
    expect(frequencyPageCount(500)).toBe(2)
  })

  it('slices one page and reports the rank of its first and last row', () => {
    const first = frequencyPageOf(group(500), 1)
    expect(first).not.toBeNull()
    expect(first!.entries).toHaveLength(LEXICON_FREQUENCY_PAGE_SIZE)
    expect(first!.entries[0].strongsNumber).toBe('H1')
    expect([first!.from, first!.to, first!.page, first!.pages, first!.total]).toEqual([
      1,
      LEXICON_FREQUENCY_PAGE_SIZE,
      1,
      2,
      500,
    ])

    const second = frequencyPageOf(group(500), 2)
    expect(second!.entries[0].strongsNumber).toBe(`H${LEXICON_FREQUENCY_PAGE_SIZE + 1}`)
    expect([second!.from, second!.to]).toEqual([
      LEXICON_FREQUENCY_PAGE_SIZE + 1,
      500,
    ])
  })

  it('returns null outside the list, so the route can 404', () => {
    expect(frequencyPageOf(group(500), 0)).toBeNull()
    expect(frequencyPageOf(group(500), 3)).toBeNull()
    expect(frequencyPageOf(group(500), 1.5)).toBeNull()
    expect(frequencyPageOf(group(0), 1)).toBeNull()
  })

  it('puts every entry on exactly one page', () => {
    for (const count of [1, 40, 249, 250, 251, 499, 500]) {
      const source = group(count)
      const pages = frequencyPageCount(count)
      const seen: string[] = []
      for (let page = 1; page <= pages; page += 1) {
        const resolved = frequencyPageOf(source, page)
        expect(resolved).not.toBeNull()
        seen.push(...resolved!.entries.map((entry) => entry.strongsNumber))
      }
      expect(seen).toHaveLength(count)
      expect(new Set(seen).size).toBe(count)
      expect(seen).toEqual(source.entries.map((entry) => entry.strongsNumber))
    }
  })

  it('gives page 1 one URL and no numeric duplicate', () => {
    expect(frequencyPagePath('hebrew', 1)).toBe('/lexicon/frequency/hebrew')
    expect(frequencyPagePath('hebrew', 2)).toBe('/lexicon/frequency/hebrew/2')
    expect(frequencyPagePath('hebrew', 0)).toBe('/lexicon/frequency/hebrew')
    expect(frequencyPath('greek')).toBe(`${LEXICON_FREQUENCY_PATH}/greek`)
  })

  it('keeps the index head shorter than a page and shorter than a window', () => {
    expect(LEXICON_INDEX_HEAD).toBeGreaterThan(0)
    expect(LEXICON_INDEX_HEAD).toBeLessThan(LEXICON_FREQUENCY_PAGE_SIZE)
  })
})

describe('the frequency hub', () => {
  it('recognises only the four index languages', () => {
    for (const language of ['hebrew', 'greek', 'aramaic', 'latin']) {
      expect(isFrequencyLanguage(language)).toBe(true)
    }
    for (const value of ['', 'Hebrew', 'strongs', 'toString', '../hebrew']) {
      expect(isFrequencyLanguage(value)).toBe(false)
    }
  })

  it('summarises pages and paths in a fixed order', () => {
    const summaries = frequencySummaries([
      group(40, 'latin'),
      group(500, 'greek'),
      group(500, 'hebrew'),
    ])
    expect(summaries.map((summary) => summary.language)).toEqual(['hebrew', 'greek', 'latin'])
    expect(summaries.map((summary) => summary.pages)).toEqual([2, 2, 1])
    expect(summaries[2].path).toBe('/lexicon/frequency/latin')
    expect(summaries[2].count).toBe(40)
  })
})
