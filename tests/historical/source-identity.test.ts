import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG, selectImportableWorks } from '@/scripts/lib/ccel/catalog'
import { runImport } from '@/scripts/lib/ccel/cli'
import { importWork, type HttpTextClient } from '@/scripts/lib/ccel/importer'
import {
  extractHtmlDocument,
  normaliseIdentityText,
  parseVolume,
  stripGutenbergWrapper,
} from '@/scripts/lib/ccel/parse'
import { MemoryStore } from '@/scripts/lib/ccel/store'
import {
  ParseError,
  type ParseErrorCode,
  type SourceCandidate,
  type WorkDefinition,
} from '@/scripts/lib/ccel/types'

/**
 * Offline fixtures for the fail-closed source-identity gate.
 *
 * Every fixture is inline: no test here touches the network. The real-world
 * shapes are taken from the 2026-10-26 URL validation run:
 *  - #1236 served Noah Brooks' "First Across the Continent" for Augustine's
 *    On Christian Doctrine;
 *  - CCEL /ccel/<author>/<work> serves a "Work info" landing page, not the text.
 */
const RETRIEVED_AT = '2026-10-26T00:00:00.000Z'

const GUTENBERG_SOURCE: SourceCandidate = {
  kind: 'gutenberg',
  url: 'https://www.gutenberg.org/files/1236/1236-0.txt',
  edition: 'Project Gutenberg eBook #1236',
}

const CCEL_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://www.ccel.org/ccel/augustine/enchiridion',
  edition: 'CCEL: ccel.org/ccel/augustine/enchiridion',
}

const BODY = 'Great art thou, O Lord, and greatly to be praised. '.repeat(20)

function makeWork(overrides: Partial<WorkDefinition> = {}): WorkDefinition {
  return {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Confessions',
    abbreviation: 'Conf.',
    minExpectedChars: 40,
    publicDomain: true,
    publicDomainBasis: 'Author died before 1930; the source publishes the text as public domain.',
    sources: [GUTENBERG_SOURCE],
    ...overrides,
  }
}

function gutenberg(header: string, body = BODY): string {
  return `${header}

*** START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***

${body}

*** END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***
`
}

function parseFailure(body: string, work: WorkDefinition, source: SourceCandidate = GUTENBERG_SOURCE): ParseError {
  try {
    parseVolume({ body, source, work, retrievedAt: RETRIEVED_AT })
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error('expected parseVolume to throw a ParseError')
}

function expectCode(error: ParseError, code: ParseErrorCode): void {
  expect(error.code, error.message).toBe(code)
}

describe('Gutenberg header extraction', () => {
  it('exposes Title, Author and the START line before stripping them', () => {
    const extracted = stripGutenbergWrapper(
      gutenberg('Title: The Confessions of St. Augustine\nAuthor: Augustine of Hippo\nTranslator: E. B. Pusey'),
    )

    expect(extracted.metadata.title).toBe('The Confessions of St. Augustine')
    expect(extracted.metadata.author).toBe('Augustine of Hippo')
    expect(extracted.metadata.startLine).toMatch(/^\*\*\* START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS \*\*\*$/)
    expect(extracted.body).not.toContain('Title: The Confessions')

    const parsed = parseVolume({
      body: gutenberg('Title: The Confessions of St. Augustine\nAuthor: Augustine of Hippo'),
      source: GUTENBERG_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.sourceMetadata).toMatchObject({
      title: 'The Confessions of St. Augustine',
      author: 'Augustine of Hippo',
    })
    expect(parsed.sourceMetadata.startLine).toContain('START OF THE PROJECT GUTENBERG')
  })
})

describe('Gutenberg source identity (fail closed)', () => {
  it('accepts a header that names the catalog author and title', () => {
    const parsed = parseVolume({
      body: gutenberg('Title: The Confessions of St. Augustine\nAuthor: Augustine of Hippo'),
      source: GUTENBERG_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.text).toContain('Great art thou')
    expect(parsed.chunks.length).toBeGreaterThan(0)
  })

  it('rejects a file whose header names a different author, even when the title matches', () => {
    const error = parseFailure(
      gutenberg('Title: The Confessions of St. Augustine\nAuthor: Noah Brooks'),
      makeWork(),
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Augustine of Hippo')
    expect(error.message).toContain('Noah Brooks')
  })

  it('rejects a file whose header names a different title, even when the author matches', () => {
    const error = parseFailure(
      gutenberg('Title: First Across the Continent\nAuthor: Augustine of Hippo'),
      makeWork(),
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Confessions')
    expect(error.message).toContain('First Across the Continent')
  })

  it('rejects the real #1236 defect shape (Noah Brooks for On Christian Doctrine)', () => {
    const work = makeWork({ title: 'On Christian Doctrine', abbreviation: 'Doctr. Chr.' })
    const error = parseFailure(
      gutenberg('Title: First Across the Continent\nAuthor: Noah Brooks', 'A history of the Lewis and Clark expedition. '.repeat(20)),
      work,
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('On Christian Doctrine')
    expect(error.message).toContain('Noah Brooks')
    expect(error.message).toContain('First Across the Continent')
  })

  it('rejects a download with no identity evidence at all', () => {
    // Numeric START line (older Gutenberg style) and prose that names neither
    // the catalog author nor the title: nothing can be verified.
    const body = `*** START OF THE PROJECT GUTENBERG EBOOK 1236 ***

${BODY}

*** END OF THE PROJECT GUTENBERG EBOOK 1236 ***
`
    const error = parseFailure(body, makeWork())
    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('no Author:/Title: header')
    expect(error.message).toContain('title page begins')
  })

  it('reports an unverifiable catalog entry instead of guessing', () => {
    const work = makeWork({ title: 'the of and', author: 'Saint' })
    const error = parseFailure(gutenberg('Title: Anything\nAuthor: Anyone'), work)
    expectCode(error, 'source_identity_unverifiable')
  })
})

describe('identity normalisation tolerance', () => {
  it('normalises case, punctuation, diacritics and whitespace', () => {
    expect(normaliseIdentityText("  Honoré   de Balzac's  ")).toBe('honore de balzacs')
    expect(normaliseIdentityText('THE  CONFESSIONS, of St. Augustine!')).toBe(
      normaliseIdentityText('the confessions of st augustine'),
    )
  })

  it('accepts "SAINT AUGUSTINE" for "Augustine of Hippo" and a prefixed title', () => {
    const parsed = parseVolume({
      body: gutenberg('Title: THE CONFESSIONS OF SAINT AUGUSTINE\nAuthor: SAINT AUGUSTINE'),
      source: GUTENBERG_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.sourceMetadata.author).toBe('SAINT AUGUSTINE')
    expect(parsed.text).toContain('Great art thou')
  })

  it('accepts "Proslogium" for "Proslogion" and an author with extra titles', () => {
    const work = makeWork({ author: 'Anselm of Canterbury', title: 'Proslogion', minExpectedChars: 40 })
    const parsed = parseVolume({
      body: gutenberg('Title: PROSLOGIUM\nAuthor: Anselm, Saint, Archbishop of Canterbury'),
      source: GUTENBERG_SOURCE,
      work,
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.chunks.length).toBeGreaterThan(0)
  })

  it('accepts a three-letter surname as the author evidence', () => {
    // William Law's only distinctive name token is three letters; the
    // four-character title floor must not leave authorship resting on "William"
    // alone.
    const work = makeWork({
      author: 'William Law',
      title: 'A Serious Call to a Devout and Holy Life',
      minExpectedChars: 40,
    })
    const parsed = parseVolume({
      body: gutenberg('Title: A Serious Call to a Devout and Holy Life\nAuthor: William Law'),
      source: GUTENBERG_SOURCE,
      work,
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.text).toContain('Great art thou')
  })

  it('does not let a shared first name stand in for a different author', () => {
    const work = makeWork({ author: 'John Bunyan', title: 'Grace Abounding' })
    const error = parseFailure(
      gutenberg('Title: Grace Abounding to the Chief of Sinners\nAuthor: John Owen'),
      work,
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('John Owen')
  })

  it('uses the title page when an older Gutenberg file has no header fields', () => {
    const body = `*** START OF THE PROJECT GUTENBERG EBOOK 3296 ***

THE CONFESSIONS OF SAINT AUGUSTINE

By Saint Augustine

Bishop of Hippo

${BODY}

*** END OF THE PROJECT GUTENBERG EBOOK 3296 ***
`
    const parsed = parseVolume({
      body,
      source: GUTENBERG_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.sourceMetadata.title).toBeUndefined()
    expect(parsed.sourceMetadata.startLine).toContain('3296')
    expect(parsed.text).toContain('THE CONFESSIONS OF SAINT AUGUSTINE')
  })

  it('accepts title-only evidence when the file states no author anywhere, with a warning', () => {
    const parsed = parseVolume({
      body: gutenberg('Title: The Confessions'),
      source: GUTENBERG_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.warnings.some((warning) => /states no author/.test(warning))).toBe(true)
  })
})

describe('CCEL work-info landing pages', () => {
  const WORK_INFO_HTML = `<!doctype html>
<html>
  <head>
    <meta name="pageType" value="WorkInfo" />
    <title>Work info: Handbook on Faith, Hope, and Love - Christian Classics Ethereal Library</title>
  </head>
  <body>
    <div id="content">
      <div id="book-summary" class="contentSection">
        <h1>Handbook on Faith, Hope, and Love</h1>
        <h3>by St. Augustine</h3>
        <h2>Summary</h2>
        <p>${'This page describes the work, its summary and the formats it is available in. '.repeat(120)}</p>
        <h2>Available formats</h2>
        <a href="https://ccel.org/ccel/augustine/enchiridion/enchiridion.i.html"><button>Read Online</button></a>
      </div>
    </div>
  </body>
</html>`

  it('detects the page shape from CCEL pageType, title and summary/format chrome', () => {
    const doc = extractHtmlDocument(WORK_INFO_HTML)
    expect(doc.isWorkInfoPage).toBe(true)
    expect(doc.text.length).toBeGreaterThan(2_000)
  })

  it('detects the page shape from the title alone when pageType is absent', () => {
    const html = WORK_INFO_HTML.replace('<meta name="pageType" value="WorkInfo" />', '')
    expect(extractHtmlDocument(html).isWorkInfoPage).toBe(true)
  })

  it('rejects a work-info page explicitly, before and independently of the length floor', () => {
    const error = parseFailure(WORK_INFO_HTML, makeWork({ title: 'Enchiridion', minExpectedChars: 100 }), CCEL_SOURCE)

    expectCode(error, 'work_info_page')
    expect(error.message).toContain('Work info')
    expect(error.message).toContain('Read Online')
    expect(error.message).toMatch(/actual|serves the text/)
    expect(error.message).not.toContain('floor')
  })

  it('writes nothing and fails the import', async () => {
    const store = new MemoryStore()
    const http: HttpTextClient = {
      getText: async (url: string) => ({ body: WORK_INFO_HTML, finalUrl: url, retrievedAt: RETRIEVED_AT, attempts: 1 }),
    }

    const result = await importWork(
      makeWork({ title: 'Enchiridion', sources: [CCEL_SOURCE] }),
      { http, store, log: () => {} },
    )

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('work_info_page')
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })
})

describe('importer contract for wrong-book sources', () => {
  function httpReturning(body: string): HttpTextClient {
    return {
      getText: async (url: string) => ({ body, finalUrl: url, retrievedAt: RETRIEVED_AT, attempts: 1 }),
    }
  }

  it('does not write rows for a wrong-author download', async () => {
    const store = new MemoryStore()
    const result = await importWork(
      makeWork(),
      { http: httpReturning(gutenberg('Title: The Confessions of St. Augustine\nAuthor: Noah Brooks')), store, log: () => {} },
    )

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('source_identity_mismatch')
    expect(result.attempts[0].error).toContain('Noah Brooks')
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })

  it('fails a batch run (exit code 2 in the CLI) instead of importing the wrong book', async () => {
    const store = new MemoryStore()
    const summary = await runImport({
      works: [makeWork()],
      deps: { http: httpReturning(gutenberg('Title: First Across the Continent\nAuthor: Noah Brooks')), store, log: () => {} },
      dryRun: false,
      pruneStale: false,
      force: false,
      resume: false,
    })

    expect(summary.failed).toBe(1)
    expect(summary.imported).toBe(0)
    expect(store.count()).toBe(0)
  })

  it('still imports when the header matches', async () => {
    const store = new MemoryStore()
    const result = await importWork(
      makeWork(),
      {
        http: httpReturning(gutenberg('Title: The Confessions of St. Augustine\nAuthor: Augustine of Hippo')),
        store,
        log: () => {},
      },
    )

    expect(result.status).toBe('imported')
    expect(store.count()).toBe(result.rows)
    expect(store.allRows()[0].author).toBe('Augustine of Hippo')
  })
})

/**
 * The 2026-10-26 run proved these URLs are CCEL "Work info" pages: title,
 * summary and format list, never the work. A source may keep one for the record
 * (with a disabledReason), but no enabled source may point at one.
 */
const KNOWN_WORK_INFO_PAGES = [
  'https://www.ccel.org/ccel/augustine/confessions',
  'https://www.ccel.org/ccel/augustine/city_of_god.html',
  'https://www.ccel.org/ccel/augustine/doctrine',
  'https://www.ccel.org/ccel/augustine/enchiridion',
  'https://www.ccel.org/ccel/augustine/trinity',
  'https://www.ccel.org/ccel/aquinas/summa',
  'https://www.ccel.org/ccel/aquinas/gentiles',
  'https://www.ccel.org/ccel/calvin/institutes',
  'https://www.ccel.org/ccel/calvin/calcom38',
  'https://www.ccel.org/ccel/luther/tabletalk',
  'https://www.ccel.org/ccel/luther/galatians',
  'https://www.ccel.org/ccel/athanasius/incarnation',
  'https://www.ccel.org/ccel/schaff/npnf114',
  'https://www.ccel.org/ccel/anselm/basic_works',
  'https://www.ccel.org/ccel/augustine/city/city',
]

/** Whole-work plain-text downloads, each taken from its work-info page's own
 * "Unicode Text (utf-8)" link and fetched on 2026-10-26. The last four are
 * whole-VOLUME downloads enabled on 2026-11-22 through a named section
 * extractor (`sections`), not as standalone works. */
const VERIFIED_CCEL_TEXT_PAGES = [
  'https://www.ccel.org/ccel/a/augustine/confessions/cache/confessions.txt',
  'https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt',
  'https://www.ccel.org/ccel/a/augustine/enchiridion/cache/enchiridion.txt',
  'https://www.ccel.org/ccel/a/aquinas/summa/cache/summa.txt',
  'https://www.ccel.org/ccel/a/aquinas/gentiles/cache/gentiles.txt',
  // calvin/institutes is absent: its Beveridge download was disabled on
  // 2026-11-23 because the work's rows are the two Allen volumes (#45001/#64392).
  'https://www.ccel.org/ccel/c/calvin/calcom38/cache/calcom38.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom01/cache/calcom01.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom02/cache/calcom02.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom08/cache/calcom08.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom09/cache/calcom09.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom10/cache/calcom10.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom11/cache/calcom11.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom12/cache/calcom12.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom34/cache/calcom34.txt',
  'https://www.ccel.org/ccel/c/calvin/calcom35/cache/calcom35.txt',
  'https://www.ccel.org/ccel/l/luther/tabletalk/cache/tabletalk.txt',
  'https://www.ccel.org/ccel/l/luther/galatians/cache/galatians.txt',
  // athanasius/incarnation is absent: the standalone CCEL text is the 1944
  // C.S.M.V. translation, withdrawn as in copyright on 2026-11-24; the work is
  // now enabled from NPNF2-04 (npnf204.txt, listed below).
  'https://www.ccel.org/ccel/s/schaff/npnf103/cache/npnf103.txt',
  'https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt',
  'https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt',
  'https://www.ccel.org/ccel/s/schaff/npnf208/cache/npnf208.txt',
  'https://www.ccel.org/ccel/s/schaff/npnf212/cache/npnf212.txt',
  'https://www.ccel.org/ccel/schaff/npnf204/cache/npnf204.txt',
  'https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt',
  'https://www.ccel.org/ccel/e/edwards/sermons/cache/sermons.txt',
  'https://www.ccel.org/ccel/e/edwards/affections/cache/affections.txt',
  'https://www.ccel.org/ccel/b/boethius/consolation/cache/consolation.txt',
  'https://www.ccel.org/ccel/b/bernard/loving_god/cache/loving_god.txt',
  'https://www.ccel.org/ccel/b/boethius/trinity/cache/trinity.txt',
  'https://www.ccel.org/ccel/owen/deathofdeath/cache/deathofdeath.txt',
  'https://www.ccel.org/ccel/dionysius/works/cache/works.txt',
  'https://ccel.org/ccel/anonymous2/cloud/cache/cloud.txt',
  'https://ccel.org/ccel/a/anonymous/theologia/cache/theologia.txt',
  'https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt',
  'https://www.ccel.org/ccel/s/schaff/anf05/cache/anf05.txt',
  'https://www.ccel.org/ccel/edwards/will/cache/will.txt',
  'https://www.ccel.org/ccel/s/schaff/anf03/cache/anf03.txt',
  'https://www.ccel.org/ccel/s/schaff/anf04/cache/anf04.txt',
  'https://www.ccel.org/ccel/rolle/fire/cache/fire.txt',
  'https://www.ccel.org/ccel/law/serious_call/cache/serious_call.txt',
  'https://www.ccel.org/ccel/taylor/holy_living/cache/holy_living.txt',
  'https://www.ccel.org/ccel/wesley/sermons/cache/sermons.txt',
  // Four patristic volumes sliced for eight works (2026-11-25); npnf211 serves
  // the two Cassian works and the two Severus works through four distinct
  // extractors, and anf07 serves Lactantius and the Constitutions.
  'https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt',
  'https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt',
  'https://www.ccel.org/ccel/s/schaff/anf02/cache/anf02.txt',
  'https://www.ccel.org/ccel/s/schaff/npnf207/cache/npnf207.txt',
]

describe('catalog: no enabled CCEL source is a work-info landing page', () => {
  it('never enables a known Work info page', () => {
    const enabled = selectImportableWorks().enabled.flatMap((work) =>
      work.sources.filter((source) => source.kind === 'ccel').map((source) => ({ work, source })),
    )

    expect(enabled.length).toBeGreaterThan(0)
    for (const { work, source } of enabled) {
      expect(KNOWN_WORK_INFO_PAGES, `${work.title} enabled ${source.url}`).not.toContain(source.url)
    }
  })

  it('enables only the whole-work text downloads verified on 2026-10-26', () => {
    const enabledUrls = selectImportableWorks()
      .enabled.flatMap((work) => work.sources.filter((source) => source.kind === 'ccel'))
      .map((source) => source.url)
      .sort()

    // A volume may now be enabled for two works through two distinct
    // extractors, so compare the set of verified URLs, not the claim count.
    expect([...new Set(enabledUrls)].sort()).toEqual([...VERIFIED_CCEL_TEXT_PAGES].sort())
  })

  it('records the CCEL work id, not the download filename, on every enabled text source', () => {
    for (const work of selectImportableWorks().enabled) {
      for (const source of work.sources) {
        if (source.kind !== 'ccel') continue
        expect(source.ccelId, `${work.title} ${source.url}`).toBeTruthy()
        expect(source.ccelId).not.toMatch(/\.txt$/)
      }
    }
  })

  it('keeps the whole-volume CCEL sources disabled, but enables the same download through a section extractor', () => {
    for (const title of ['Homilies on John', 'Proslogion']) {
      const work = CCEL_CATALOG.find((entry) => entry.title === title)
      expect(work, title).toBeDefined()

      const sectioned = (work?.sources ?? []).filter((source) => source.sections)
      expect(sectioned.length, `${title} should have a sectioned source`).toBeGreaterThan(0)
      for (const source of sectioned) {
        expect(source.disabledReason, `${title} ${source.url}`).toBeUndefined()
      }

      // The plain whole-volume source (same URL, no extractor) stays disabled:
      // without the extractor it would attribute the other works to this one.
      const unsectioned = (work?.sources ?? []).filter((source) => source.kind === 'ccel' && !source.sections)
      expect(unsectioned.length, `${title} should still record the refused volume`).toBeGreaterThan(0)
      for (const source of unsectioned) {
        expect(source.disabledReason, `${title} ${source.url}`).toBeTruthy()
      }
    }

    const confessions = CCEL_CATALOG.find((entry) => entry.title === 'Confessions')
    const ccelSources = (confessions?.sources ?? []).filter(
      (source) => source.kind === 'ccel' && !source.sections,
    )
    expect(ccelSources.length).toBeGreaterThan(0)
    for (const source of ccelSources) {
      expect(source.disabledReason).toMatch(/combined/i)
    }
    // The same URL is enabled through the Confessions-only section extractor.
    const sectioned = (confessions?.sources ?? []).filter(
      (source) => source.kind === 'ccel' && source.sections,
    )
    expect(sectioned.length).toBe(1)
    expect(sectioned[0].disabledReason).toBeUndefined()
  })
})
