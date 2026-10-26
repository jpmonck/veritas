import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { buildRows } from '@/scripts/lib/ccel/importer'
import {
  assertHtmlIdentity,
  extractHtmlDocument,
  parseVolume,
  readCcelTextIdentity,
  readHtmlIdentity,
} from '@/scripts/lib/ccel/parse'
import {
  ParseError,
  type ParseErrorCode,
  type SourceCandidate,
  type WorkDefinition,
} from '@/scripts/lib/ccel/types'

/**
 * Offline fixtures for the HTML / CCEL plain-text identity gate.
 *
 * The HTML fixtures are trimmed copies of the page CCEL actually served for
 * Athanasius, On the Incarnation on 2026-10-26 (reader markup, title, headings
 * and byline preserved). Nothing here touches the network, and the HTML gate is
 * exercised against that real shape rather than an invented one.
 */
const RETRIEVED_AT = '2026-10-26T00:00:00.000Z'

const FIXTURE = {
  text: new URL('./fixtures/ccel/incarnation-text.html', import.meta.url),
  wrongAuthor: new URL('./fixtures/ccel/incarnation-wrong-author.html', import.meta.url),
  wrongTitle: new URL('./fixtures/ccel/incarnation-wrong-title.html', import.meta.url),
}

function fixture(path: URL): string {
  return readFileSync(path, 'utf8')
}

const CCEL_HTML_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://ccel.org/ccel/athanasius/incarnation/incarnation.i.html',
  edition: 'CCEL: ccel.org/ccel/athanasius/incarnation',
}

const CCEL_TEXT_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt',
  edition: 'CCEL: ccel.org/ccel/augustine/doctrine',
  ccelId: 'doctrine',
}

function makeWork(overrides: Partial<WorkDefinition> = {}): WorkDefinition {
  return {
    author: 'Athanasius',
    authorDates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    title: 'On the Incarnation',
    abbreviation: 'Incarn.',
    minExpectedChars: 100,
    publicDomain: true,
    publicDomainBasis: 'Author died before 1930; the source publishes the text as public domain.',
    sources: [CCEL_HTML_SOURCE],
    ...overrides,
  }
}

function parseFailure(body: string, work: WorkDefinition = makeWork(), source = CCEL_HTML_SOURCE): ParseError {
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

describe('CCEL HTML identity (real text-page shape)', () => {
  it('accepts the real On the Incarnation page and records what the page states', () => {
    const html = fixture(FIXTURE.text)
    const parsed = parseVolume({
      body: html,
      source: CCEL_HTML_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.text.length).toBeGreaterThanOrEqual(100)
    expect(parsed.sourceMetadata.author).toContain('Athanasius')
    expect(parsed.sourceMetadata.title).toContain('On the Incarnation')
    expect(parsed.warnings.some((warning) => /identity mismatch/.test(warning))).toBe(false)
  })

  it('does not mistake the real reader page for a Work info landing page', () => {
    const html = fixture(FIXTURE.text)

    // The shape markers prove this is the reader, not a hand-written stand-in.
    expect(html).toContain('id="theText"')
    expect(html).toContain('class="book-content"')
    expect(html).toContain('book_navbar')

    const doc = extractHtmlDocument(html)
    expect(doc.isWorkInfoPage).toBe(false)
    expect(doc.isTableOfContents).toBe(false)
    expect(doc.linkCount).toBeLessThan(25)
  })

  it('rejects a page that names a different author, even when the title matches', () => {
    const error = parseFailure(fixture(FIXTURE.wrongAuthor))

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Athanasius')
    expect(error.message).toContain('Chrysostom')
  })

  it('rejects a page that names a different title, even when the author matches', () => {
    const error = parseFailure(fixture(FIXTURE.wrongTitle))

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('On the Incarnation')
    expect(error.message).toContain('Homilies on John')
  })

  it('reports source_identity_unverifiable when the catalog entry has no distinctive tokens', () => {
    const work = makeWork({ author: 'Saint', title: 'the of and' })
    const error = parseFailure(fixture(FIXTURE.text), work)

    expectCode(error, 'source_identity_unverifiable')
    expect(error.message).toContain('no distinctive')
  })

  it('accepts title-only evidence, with a warning, when the page states no author', () => {
    const html = `<!doctype html><html><head><title>On the Incarnation</title></head>
<body><div id="content"><h1>On the Incarnation</h1>
<p>${'The Word of God became man that we might become God. '.repeat(6)}</p></div></body></html>`

    const evidence = readHtmlIdentity(html)
    expect(evidence.statedAuthor).toBeUndefined()

    const parsed = parseVolume({
      body: html,
      source: CCEL_HTML_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.warnings.some((warning) => /states no author/.test(warning))).toBe(true)
  })

  it('exposes the gate as a pure function over the evidence', () => {
    const evidence = readHtmlIdentity(fixture(FIXTURE.text))
    expect(assertHtmlIdentity(makeWork(), CCEL_HTML_SOURCE, evidence)).toEqual([])
  })
})

describe('CCEL plain-text identity (the enabled whole-work downloads)', () => {
  // Real header shape from
  // https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt (2026-10-26).
  const HEADER = `__________________________________________________________________

            Title: On Christian Doctrine, in Four Books
     Creator(s): Saint Augustine
         Rights: Public Domain
    CCEL Subjects: All; Early Church; Theology; Classic

__________________________________________________________________
`

  const BODY = `${HEADER}\n${'The four books of St. Augustine On Christian Doctrine are a compend. '.repeat(6)}`

  const WORK = makeWork({
    author: 'Augustine of Hippo',
    title: 'On Christian Doctrine',
    sources: [CCEL_TEXT_SOURCE],
  })

  it('reads Title and Creator(s) from the header', () => {
    const evidence = readCcelTextIdentity(BODY)
    expect(evidence.statedTitle).toBe('On Christian Doctrine, in Four Books')
    expect(evidence.statedAuthor).toContain('Augustine')
  })

  it('accepts the real header shape', () => {
    const parsed = parseVolume({
      body: BODY,
      source: CCEL_TEXT_SOURCE,
      work: WORK,
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.sourceMetadata.title).toBe('On Christian Doctrine, in Four Books')
    expect(parsed.sourceMetadata.author).toContain('Augustine')
  })

  it('rejects a download whose Creator(s) names another author', () => {
    const body = BODY.replace('Creator(s): Saint Augustine', 'Creator(s): Noah Brooks')
    const error = parseFailure(body, WORK, CCEL_TEXT_SOURCE)

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Noah Brooks')
  })

  it('rejects a download whose Title names another work', () => {
    const body = BODY.replace(
      'Title: On Christian Doctrine, in Four Books',
      "Title: First Across the Continent",
    )
    const error = parseFailure(body, WORK, CCEL_TEXT_SOURCE)

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('First Across the Continent')
  })

  it('records the CCEL work id, not the .txt filename, in legacy provenance', () => {
    const parsed = parseVolume({
      body: BODY,
      source: CCEL_TEXT_SOURCE,
      work: WORK,
      retrievedAt: RETRIEVED_AT,
    })

    const [row] = buildRows(WORK, parsed)
    expect(row.ccel_id).toBe('doctrine')
    expect(row.source_url).toBe(CCEL_TEXT_SOURCE.url)
  })

  it('accepts title evidence alone when a header has no Creator(s) line, with a warning', () => {
    const body = BODY.replace(/^\s*Creator\(s\): Saint Augustine\n/m, '')
    const parsed = parseVolume({
      body,
      source: CCEL_TEXT_SOURCE,
      work: WORK,
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.warnings.some((warning) => /states no author/.test(warning))).toBe(true)
  })
})
