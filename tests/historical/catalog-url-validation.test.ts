import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG, selectImportableWorks } from '@/scripts/lib/ccel/catalog'

/**
 * Read-only URL validation of the enabled catalog, performed 2026-10-26.
 *
 * These assertions encode what the live hosts actually returned, so a future
 * edit cannot quietly re-enable a URL that was proven dead or proven to serve a
 * different book. They deliberately do not fetch anything: the network result is
 * recorded here, not re-derived by the test suite.
 */
const PROVEN_BAD_URLS = [
  // Different authors/works served by the URL.
  'https://www.gutenberg.org/files/1236/1236-0.txt', // "First Across the Continent", Noah Brooks
  'https://www.gutenberg.org/files/1237/1237-0.txt', // "Father Goriot", Honore de Balzac
  'https://www.gutenberg.org/files/589/589-0.txt', // "Catriona", Robert Louis Stevenson
  // Dead URLs (HTTP 404).
  'https://www.gutenberg.org/files/3297/3297-0.txt',
  'https://www.gutenberg.org/files/27431/27431-0.txt',
  'https://www.gutenberg.org/files/18805/18805-0.txt',
  'https://www.gutenberg.org/files/37799/37799-0.txt',
  'https://www.ccel.org/ccel/augustine/city_of_god.html',
  'https://www.ccel.org/ccel/augustine/trinity',
  // Collection/volume pages where the catalog expects a single work.
  'https://www.ccel.org/ccel/augustine/confessions', // Confessions + Enchiridion (Outler)
  'https://www.ccel.org/ccel/schaff/npnf114', // Homilies on John + Homilies on Hebrews
  'https://www.ccel.org/ccel/anselm/basic_works', // Proslogium + Monologium + Cur Deus Homo
]

function allSources() {
  return CCEL_CATALOG.flatMap((work) => work.sources.map((source) => ({ work, source })))
}

function enabledUrls(): string[] {
  return selectImportableWorks()
    .enabled.flatMap((work) => work.sources.map((source) => source.url))
    .map((url) => url.toLowerCase())
}

describe('catalog URL validation (2026-10-26)', () => {
  it('marks every proven dead or wrong-work URL with a disabledReason', () => {
    for (const url of PROVEN_BAD_URLS) {
      const entries = allSources().filter((entry) => entry.source.url === url)
      expect(entries.length, `expected ${url} to still be present in the catalog`).toBeGreaterThan(0)
      for (const entry of entries) {
        expect(entry.source.disabledReason, `${url} must carry a disabledReason`).toBeTruthy()
      }
    }
  })

  it('never exposes a proven dead or wrong-work URL to the importer', () => {
    const enabled = new Set(enabledUrls())
    for (const url of PROVEN_BAD_URLS) {
      expect(enabled.has(url.toLowerCase()), `${url} must not be enabled`).toBe(false)
    }
  })

  it('enables the four volume-only works through their section extractors (2026-11-22)', () => {
    const selection = selectImportableWorks()
    const enabledTitles = new Set(selection.enabled.map((entry) => entry.title))
    for (const title of [
      'On the Trinity',
      'Homilies on John',
      'Proslogion',
      'Sinners in the Hands of an Angry God',
    ]) {
      expect(enabledTitles.has(title), `${title} should now be importable`).toBe(true)
    }

    const trinity = selection.enabled.find((entry) => entry.title === 'On the Trinity')
    expect(trinity?.sources[0]).toMatchObject({
      url: 'https://www.ccel.org/ccel/s/schaff/npnf103/cache/npnf103.txt',
      sections: { extractor: 'npnf103-trinity' },
    })
    expect(trinity?.sources[0].disabledReason).toBeUndefined()

    const anselm = selection.enabled.find((entry) => entry.title === 'Proslogion')
    expect(anselm?.sources[0]).toMatchObject({
      url: 'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
      sections: { extractor: 'anselm-proslogion' },
    })
  })

  it('enables Grace Abounding now that a standalone #654 was verified (2026-10-27)', () => {
    const work = selectImportableWorks().enabled.find((entry) => entry.title === 'Grace Abounding')
    expect(work).toBeDefined()
    expect(work?.sources.map((source) => source.url)).toContain('https://www.gutenberg.org/files/654/654-0.txt')
  })

  it('keeps the Gutenberg URLs that were confirmed to be the titled works', () => {
    const enabled = new Set(enabledUrls())
    for (const url of [
      'https://www.gutenberg.org/files/3296/3296-0.txt', // Confessions, Augustine
      'https://www.gutenberg.org/files/45304/45304-0.txt', // City of God, Augustine
      'https://www.gutenberg.org/files/1549/1549-0.txt', // Galatians, Luther
      'https://www.gutenberg.org/files/131/131-0.txt', // Pilgrim's Progress, Bunyan
      'https://www.gutenberg.org/files/45001/45001-0.txt', // Institutes, Calvin
      'https://www.gutenberg.org/files/654/654-0.txt', // Grace Abounding, Bunyan
    ]) {
      expect(enabled.has(url), `${url} should remain enabled`).toBe(true)
    }
  })

  it('gives every disabled source an actionable reason', () => {
    for (const { work, source } of allSources()) {
      if (source.disabledReason !== undefined) {
        expect(source.disabledReason.trim(), `${work.title} ${source.url}`).not.toBe('')
      }
    }
  })
})
