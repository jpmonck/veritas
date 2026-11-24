import { describe, expect, it } from 'vitest'

import { lexiconEntryHref, lexiconHubHref, lexiconPath } from '@/lib/seo/lexicon-href'

/**
 * The entry href is the crawl surface, not the canonical.
 *
 * Measured 2026-11-24 (Search Console, `www.veritasapp.au`): 15,459 URLs sat in
 * "Discovered — currently not indexed" while the sitemap advertised 28,167. The
 * largest block outside the sitemap was one `?language=` URL per linked entry,
 * even though only Aramaic needs the hint — the plain number serves the Greek,
 * Hebrew and Latin row because that row is the only one under it. These tests
 * pin the rule so a future component cannot reintroduce the parallel URL set.
 */
describe('lexiconEntryHref', () => {
  it('omits the hint when the plain URL serves the same row', () => {
    expect(lexiconEntryHref('G3056', 'greek')).toBe('/lexicon/G3056')
    expect(lexiconEntryHref('H7225', 'hebrew')).toBe('/lexicon/H7225')
    expect(lexiconEntryHref('L0001', 'latin')).toBe('/lexicon/L0001')
  })

  it('keeps the hint for Aramaic, which shares the Hebrew number', () => {
    // /lexicon/H1768 opens the Hebrew row; only the hint reaches the Aramaic
    // one, so this href is the entry's real (and self-canonical) address.
    expect(lexiconEntryHref('H1768', 'aramaic')).toBe('/lexicon/H1768?language=aramaic')
  })

  it('emits no hint for an unknown or missing language', () => {
    expect(lexiconEntryHref('G25')).toBe('/lexicon/G25')
    expect(lexiconEntryHref('G25', 'klingon')).toBe('/lexicon/G25')
  })

  it('encodes the number and leaves the canonical builder unchanged', () => {
    expect(lexiconEntryHref('H430', 'hebrew')).toBe('/lexicon/H430')
    expect(lexiconPath('H430', 'hebrew')).toBe('/lexicon/H430?language=hebrew')
  })
})

describe('lexiconHubHref', () => {
  it('points at the browse hub the page breadcrumb names', () => {
    expect(lexiconHubHref('hebrew')).toBe('/lexicon/hebrew')
    expect(lexiconHubHref('greek')).toBe('/lexicon/greek')
    expect(lexiconHubHref('latin')).toBe('/lexicon/latin')
  })

  it('sends Aramaic to the Hebrew hub, which is the set it is filed under', () => {
    expect(lexiconHubHref('aramaic')).toBe('/lexicon/hebrew')
    expect(lexiconHubHref(undefined)).toBe('/lexicon/hebrew')
  })
})
