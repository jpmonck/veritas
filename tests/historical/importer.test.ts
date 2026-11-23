import { describe, expect, it } from 'vitest'

import { runImport } from '@/scripts/lib/ccel/cli'
import { buildRows, importWork, type HttpTextClient } from '@/scripts/lib/ccel/importer'
import { parseVolume } from '@/scripts/lib/ccel/parse'
import { MemoryStore } from '@/scripts/lib/ccel/store'
import { emptyImportState } from '@/scripts/lib/ccel/state'
import type { SourceCandidate, WorkDefinition } from '@/scripts/lib/ccel/types'

const RETRIEVED_AT = '2026-10-26T00:00:00.000Z'

const CCEL_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://www.ccel.org/ccel/augustine/confessions',
  edition: 'CCEL: ccel.org/ccel/augustine/confessions',
}

const GUTENBERG_SOURCE: SourceCandidate = {
  kind: 'gutenberg',
  url: 'https://www.gutenberg.org/files/3296/3296-0.txt',
  edition: 'Project Gutenberg eBook #3296',
}

const WORK: WorkDefinition = {
  author: 'Augustine of Hippo',
  authorDates: '354-430 AD',
  century: 4,
  era: 'early-church',
  title: 'Confessions',
  abbreviation: 'Conf.',
  minExpectedChars: 40,
  publicDomain: true,
  publicDomainBasis: 'Author died before 1930; source publishes as public domain.',
  sources: [CCEL_SOURCE],
}

const HTML = `<html><head><title>Confessions</title><script>bad()</script></head>
<body>
  <nav><a href="/">Home</a></nav>
  <div id="content">
    <p>Great art thou, O Lord, and greatly to be praised.</p>
    <p>Thou awakest us to delight in thy praise, for thou madest us for thyself.</p>
    <p>Our heart is restless until it repose in thee. Amen.</p>
  </div>
</body></html>`

const TOC_HTML = `<html><body><h1>Table of Contents</h1><ul>${Array.from(
  { length: 30 },
  (_, i) => `<li><a href="/c${i}">Chapter ${i + 1}</a></li>`,
).join('')}</ul></body></html>`

const GUTENBERG = `Title: The Confessions
Translator: Edward Bouverie Pusey

*** START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***

Great art thou, O Lord, and greatly to be praised.
Thou awakest us to delight in thy praise.

*** END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***
`

function httpReturning(body: string, retrievedAt = RETRIEVED_AT): HttpTextClient {
  return {
    getText: async (url: string) => ({ body, finalUrl: url, retrievedAt, attempts: 1 }),
  }
}

function deps(store: MemoryStore, http: HttpTextClient) {
  return { http, store, log: () => {} }
}

describe('importWork', () => {
  it('writes provenance-complete rows and is idempotent on re-run', async () => {
    const store = new MemoryStore()
    const http = httpReturning(HTML)

    const first = await importWork(WORK, deps(store, http))
    expect(first.status).toBe('imported')
    expect(first.rows).toBeGreaterThan(0)
    expect(store.count()).toBe(first.rows)

    const rows = store.allRows()
    expect(rows).toHaveLength(first.rows)
    for (const row of rows) {
      expect(row.source_url).toBe(CCEL_SOURCE.url)
      expect(row.source_edition).toBe(CCEL_SOURCE.edition)
      expect(row.translator).toBe('not stated in source')
      expect(row.retrieved_at).toBe(RETRIEVED_AT)
      expect(row.public_domain).toBe(true)
      expect(row.public_domain_rationale).toContain('public domain')
      expect(row.content_sha256).toMatch(/^[0-9a-f]{64}$/)
      expect(row.source_locator).toMatch(/^chunk:\d{4} chars:\d+-\d+$/)
      expect(row.import_key).toMatch(/^v1:[0-9a-f]{64}$/)
      expect(row.book_number).toBeGreaterThan(0)
    }

    const second = await importWork(WORK, deps(store, http))
    expect(second.status).toBe('imported')
    expect(second.importKeys).toEqual(first.importKeys)
    expect(store.count()).toBe(first.rows)
    expect(store.upsertCalls).toBe(2)
  })

  it('upserts instead of duplicating when author/title casing drifts', async () => {
    const store = new MemoryStore()
    const noisy: WorkDefinition = { ...WORK, author: ' augustine  OF hippo ', title: 'confessions' }

    const first = await importWork(WORK, deps(store, httpReturning(HTML)))
    const second = await importWork(noisy, deps(store, httpReturning(HTML)))

    expect(second.status).toBe('imported')
    expect(second.importKeys).toEqual(first.importKeys)
    expect(store.count()).toBe(first.rows)
  })

  it('falls back to the next source when the first fails to parse', async () => {
    const shortSource: SourceCandidate = { kind: 'ccel', url: 'https://www.ccel.org/ccel/short', edition: 'short' }
    const http: HttpTextClient = {
      getText: async (url: string) => ({
        body: url === shortSource.url ? '<html><body><p>too short</p></body></html>' : GUTENBERG,
        finalUrl: url,
        retrievedAt: RETRIEVED_AT,
        attempts: 1,
      }),
    }
    const store = new MemoryStore()

    const result = await importWork({ ...WORK, sources: [shortSource, GUTENBERG_SOURCE] }, deps(store, http))

    expect(result.status).toBe('imported')
    expect(result.attempts).toHaveLength(1)
    expect(result.attempts[0].errorCode).toBe('text_too_short')
    expect(result.sourceUsed?.kind).toBe('gutenberg')
    expect(store.allRows()[0].translator).toBe('Edward Bouverie Pusey')
  })

  it('fails closed on a TOC page and writes nothing', async () => {
    const store = new MemoryStore()
    const result = await importWork(WORK, deps(store, httpReturning(TOC_HTML)))

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('table_of_contents')
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })

  it('fails closed on a truncated Gutenberg download and writes nothing', async () => {
    const store = new MemoryStore()
    const truncated = GUTENBERG.replace(/\*\*\* END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS \*\*\*/, '')
    const result = await importWork(
      { ...WORK, sources: [GUTENBERG_SOURCE] },
      deps(store, httpReturning(truncated)),
    )

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('truncated_gutenberg_download')
    expect(store.count()).toBe(0)
  })

  it('refuses to write when provenance is incomplete', async () => {
    const store = new MemoryStore()
    const result = await importWork({ ...WORK, publicDomainBasis: '   ' }, deps(store, httpReturning(HTML)))

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('missing_provenance')
    expect(store.count()).toBe(0)
  })

  it('does not write during a dry run', async () => {
    const store = new MemoryStore()
    const result = await importWork(WORK, deps(store, httpReturning(HTML)), { dryRun: true })

    expect(result.status).toBe('dry-run')
    expect(result.rows).toBeGreaterThan(0)
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })
})

describe('stale/legacy pruning', () => {
  function seedLegacy(store: MemoryStore): void {
    const parsed = parseVolume({
      body: HTML,
      source: CCEL_SOURCE,
      work: WORK,
      retrievedAt: RETRIEVED_AT,
    })
    const [row] = buildRows(WORK, parsed)
    const { import_key: _unusedImportKey, ...legacy } = row
    store.seedLegacyRow(legacy)
  }

  it('removes legacy rows only after a successful upsert when enabled', async () => {
    const store = new MemoryStore()
    seedLegacy(store)
    expect(store.count()).toBe(1)

    const result = await importWork(WORK, deps(store, httpReturning(HTML)), { pruneStale: true })

    expect(result.status).toBe('imported')
    expect(result.pruned).toBe(1)
    expect(store.allRows().filter((row) => row.isLegacy)).toHaveLength(0)
    expect(store.count()).toBe(result.rows)
  })

  it('leaves legacy rows alone when pruning is not requested', async () => {
    const store = new MemoryStore()
    seedLegacy(store)

    await importWork(WORK, deps(store, httpReturning(HTML)))

    expect(store.allRows().filter((row) => row.isLegacy)).toHaveLength(1)
  })

  it('never prunes when the parse fails', async () => {
    const store = new MemoryStore()
    seedLegacy(store)

    const result = await importWork(WORK, deps(store, httpReturning(TOC_HTML)), { pruneStale: true })

    expect(result.status).toBe('failed')
    expect(store.count()).toBe(1)
    expect(store.allRows().filter((row) => row.isLegacy)).toHaveLength(1)
  })
})

describe('resumability', () => {
  it('skips a volume already marked complete without fetching it', async () => {
    const store = new MemoryStore()
    const state = emptyImportState(new Date('2026-10-26T00:00:00.000Z'))

    const first = await runImport({
      works: [WORK],
      deps: deps(store, httpReturning(HTML)),
      dryRun: false,
      pruneStale: false,
      force: false,
      resume: true,
      state,
    })
    expect(first.imported).toBe(1)
    expect(state.volumes[Object.keys(state.volumes)[0]].status).toBe('complete')

    let fetched = false
    const failingHttp: HttpTextClient = {
      getText: async () => {
        fetched = true
        throw new Error('must not be called')
      },
    }

    const second = await runImport({
      works: [WORK],
      deps: deps(store, failingHttp),
      dryRun: false,
      pruneStale: false,
      force: false,
      resume: true,
      state,
    })

    expect(fetched).toBe(false)
    expect(second.skipped).toBe(1)
    expect(second.failed).toBe(0)
    expect(second.imported).toBe(0)
  })
})

describe('combineSources (one work from disjoint volumes)', () => {
  const BODY = 'The city of God we speak of is the one whose founder is God.'
  const VOL1_BOOKS: Array<[string, number]> = [
    ['FIRST', 1], ['SECOND', 2], ['THIRD', 3], ['FOURTH', 4], ['FIFTH', 5],
    ['SIXTH', 6], ['SEVENTH', 7], ['EIGHTH', 8], ['NINTH', 9], ['TENTH', 10],
    ['ELEVENTH', 11], ['TWELFTH', 12], ['THIRTEENTH', 13],
  ]
  const VOL1_COUNTS = [36, 29, 31, 34, 26, 12, 35, 27, 23, 32, 34, 27, 24]
  const VOL2_BOOKS: Array<[string, number]> = [
    ['FOURTEENTH', 14], ['FIFTEENTH', 15], ['SIXTEENTH', 16],
    ['SEVENTEENTH', 17], ['EIGHTEENTH', 18], ['NINETEENTH', 19],
    ['TWENTIETH', 20], ['TWENTY-FIRST', 21], ['TWENTY-SECOND', 22],
  ]
  const VOL2_COUNTS = [28, 27, 43, 24, 54, 28, 30, 27, 30]

  function volume(front: string, books: Array<[string, number]>, counts: number[], end: string): string {
    const lines = [front, '']
    for (let b = 0; b < books.length; b++) {
      lines.push(`BOOK ${books[b][0]}.`, '', 'ARGUMENT.', '', `Argument for book ${books[b][1]}.`, '')
      for (let c = 1; c <= counts[b]; c++) {
        lines.push(`${c}. _Title of book ${books[b][1]} chapter ${c}._`, '', BODY, '')
      }
    }
    lines.push(end, '')
    return `Title: The City of God\n\n*** START OF THE PROJECT GUTENBERG EBOOK THE CITY OF GOD ***\n\n${lines.join('\n')}\n*** END OF THE PROJECT GUTENBERG EBOOK THE CITY OF GOD ***\n`
  }

  const vol1Body = volume('THE CITY OF GOD, VOLUME I.', VOL1_BOOKS, VOL1_COUNTS, 'LIST OF WORKS')
  const vol2Body = volume('THE CITY OF GOD, VOLUME II.', VOL2_BOOKS, VOL2_COUNTS, 'INDEXES.')

  const VOL1: SourceCandidate = {
    kind: 'gutenberg',
    url: 'https://example.test/city-vol1.txt',
    edition: 'Project Gutenberg eBook #45304',
    sections: { extractor: 'augustine-city-of-god' },
  }
  const VOL2: SourceCandidate = {
    kind: 'gutenberg',
    url: 'https://example.test/city-vol2.txt',
    edition: 'Project Gutenberg eBook #45305',
    sections: { extractor: 'augustine-city-of-god-vol2' },
  }
  const CITY: WorkDefinition = {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'City of God',
    minExpectedChars: 40,
    publicDomain: true,
    publicDomainBasis: 'Author died before 1930; source publishes as public domain.',
    combineSources: true,
    sources: [VOL1, VOL2],
  }

  function twoVolumes(body1 = vol1Body, body2 = vol2Body): HttpTextClient {
    return {
      getText: async (url: string) => ({
        body: url === VOL1.url ? body1 : body2,
        finalUrl: url,
        retrievedAt: RETRIEVED_AT,
        attempts: 1,
      }),
    }
  }

  it('stores both volumes under one work and keeps each row\u2019s own edition', async () => {
    const store = new MemoryStore()
    const result = await importWork(CITY, deps(store, twoVolumes()))

    expect(result.status).toBe('imported')
    expect(result.rows).toBe(683)
    expect(result.segments?.map((segment) => segment.rows)).toEqual([383, 300])
    expect(store.count()).toBe(683)
    const rows = store.allRows()
    expect(new Set(rows.map((row) => row.work_title))).toEqual(new Set(['City of God']))
    expect(rows.filter((row) => row.source_edition === VOL2.edition)).toHaveLength(300)
    expect(
      rows.filter((row) => row.book_number >= 14).every((row) => row.source_edition === VOL2.edition),
    ).toBe(true)
    expect([...new Set(rows.map((row) => row.book_number))]).toEqual(
      Array.from({ length: 22 }, (_, index) => index + 1),
    )
  })

  it('does not rewrite rows whose stored content already matches', async () => {
    const store = new MemoryStore()
    await importWork(CITY, deps(store, twoVolumes()))
    const callsAfterFirst = store.upsertCalls

    const second = await importWork(CITY, deps(store, twoVolumes()))
    expect(second.status).toBe('imported')
    expect(second.unchanged).toBe(683)
    expect(store.upsertCalls).toBe(callsAfterFirst)
  })

  it('fails the whole work when one volume cannot be read', async () => {
    const store = new MemoryStore()
    const result = await importWork(
      CITY,
      deps(store, twoVolumes(vol1Body, '<html><body>Table of Contents</body></html>')),
    )

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('missing_gutenberg_markers')
    expect(store.count()).toBe(0)
  })

  it('fails closed when two volumes claim the same unit', async () => {
    const store = new MemoryStore()
    // Two editions of the same extractor: the import keys differ (each edition
    // hashes its own key) but both volumes address the same book/chapter units.
    const twice: WorkDefinition = {
      ...CITY,
      sources: [
        VOL1,
        { ...VOL1, url: 'https://example.test/city-vol1-copy.txt', edition: 'Project Gutenberg eBook #45304 (copy)' },
      ],
    }
    const result = await importWork(
      twice,
      deps(store, {
        getText: async (url: string) => ({
          body: vol1Body,
          finalUrl: url,
          retrievedAt: RETRIEVED_AT,
          attempts: 1,
        }),
      }),
    )

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('duplicate_coordinates')
    expect(store.count()).toBe(0)
  })
})
