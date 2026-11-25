import { describe, expect, it } from 'vitest'

import { analysisPath, lexiconEntryHref, lexiconHubHref, lexiconPath } from '@/lib/seo/lexicon-href'

/**
 * Entry hrefs are the crawl surface, not the canonical.
 *
 * Measured 2026-11-24 (Search Console, `www.veritasapp.au`): 15,459 URLs sat in
 * "Discovered — currently not indexed" while the sitemap advertised 28,167. The
 * largest block outside the sitemap was one `?language=` URL per linked entry,
 * even though only Aramaic needs a language switch — the plain number serves
 * the Greek, Hebrew and Latin row because that row is the only one under it.
 * These tests pin two rules so a future component cannot reintroduce the
 * parallel URL set: no href carries a query string, and Aramaic uses its path.
 */
const ALL_LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const

describe('lexiconEntryHref', () => {
  it('omits the segment when the plain URL serves the same row', () => {
    expect(lexiconEntryHref('G3056', 'greek')).toBe('/lexicon/G3056')
    expect(lexiconEntryHref('H7225', 'hebrew')).toBe('/lexicon/H7225')
    expect(lexiconEntryHref('L0001', 'latin')).toBe('/lexicon/L0001')
  })

  it('uses the Aramaic path, which shares the Hebrew number', () => {
    // /lexicon/H1768 opens the Hebrew row; only the language path reaches the
    // Aramaic one, so this href is the entry's real address.
    expect(lexiconEntryHref('H1768', 'aramaic')).toBe('/lexicon/aramaic/H1768')
  })

  it('emits no segment for an unknown or missing language', () => {
    expect(lexiconEntryHref('G25')).toBe('/lexicon/G25')
    expect(lexiconEntryHref('G25', 'klingon')).toBe('/lexicon/G25')
  })

  it('never emits a query string, for any language', () => {
    for (const language of [...ALL_LANGUAGES, undefined, 'klingon', '']) {
      const href = lexiconEntryHref('H430', language)
      expect(href, `language=${String(language)}`).not.toContain('?')
    }
  })

  it('encodes the number and leaves the canonical builder query-free', () => {
    expect(lexiconEntryHref('H430', 'hebrew')).toBe('/lexicon/H430')
    expect(lexiconPath('H430', 'hebrew')).toBe('/lexicon/H430')
    expect(lexiconPath('H430', 'aramaic')).toBe('/lexicon/aramaic/H430')
    expect(lexiconPath('H430')).toBe('/lexicon/H430')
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

describe('analysisPath', () => {
  it('keeps Hebrew on the bare page that is already advertised', () => {
    // `/lexicon/analysis` is the Hebrew view and its own canonical, so a
    // `hebrew` segment would only be a second URL for the same document.
    expect(analysisPath('hebrew')).toBe('/lexicon/analysis')
    expect(analysisPath(undefined)).toBe('/lexicon/analysis')
  })

  it('gives the two non-default corpora a path, not a query', () => {
    expect(analysisPath('aramaic')).toBe('/lexicon/analysis/aramaic')
    expect(analysisPath('greek')).toBe('/lexicon/analysis/greek')
  })

  it('never emits a query string, for any value', () => {
    for (const language of [...ALL_LANGUAGES, undefined, 'klingon', '']) {
      expect(analysisPath(language), `language=${String(language)}`).not.toContain('?')
    }
  })
})
