import { describe, expect, it } from 'vitest'

import {
  DEFAULT_CHUNK_CHARS,
  chunkText,
  extractHtmlDocument,
  extractPassageReferences,
  generateExcerpt,
  inferTopics,
  normalizeWhitespace,
  parseVolume,
  stripGutenbergWrapper,
} from '@/scripts/lib/ccel/parse'
import { ParseError, type SourceCandidate, type WorkDefinition } from '@/scripts/lib/ccel/types'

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
    publicDomainBasis: 'test basis',
    sources: [
      {
        kind: 'ccel',
        url: 'https://www.ccel.org/ccel/augustine/confessions',
        edition: 'CCEL: ccel.org/ccel/augustine/confessions',
      },
    ],
    ...overrides,
  }
}

const CCEL_HTML = `<!doctype html>
<html>
  <head>
    <title>Confessions - CCEL</title>
    <style>body { color: red; }</style>
    <script>window.alert('do not index me')</script>
  </head>
  <body>
    <header><a href="/">Home</a><a href="/authors">Authors</a></header>
    <nav class="navigation"><a href="/one">One</a><a href="/two">Two</a></nav>
    <div id="content">
      <h1>Confessions</h1>
      <p>Great art thou, O Lord, and greatly to be praised.</p>
      <p>Thou awakest us to delight in thy praise.</p>
      <p>For thou madest us for thyself, and our heart is restless until it repose in thee.</p>
    </div>
    <aside class="sidebar"><a href="/buy">Buy this book</a></aside>
    <footer>Copyright footer</footer>
  </body>
</html>`

const TOC_HTML = `<html><body>
  <h1>Table of Contents</h1>
  <ul>
    ${Array.from({ length: 30 }, (_, index) => `<li><a href="/chapter-${index + 1}">Chapter ${index + 1}</a></li>`).join('\n')}
  </ul>
</body></html>`

const GUTENBERG_TEXT = `The Project Gutenberg eBook of The Confessions
Title: The Confessions of St. Augustine
Author: Augustine of Hippo
Translator: Edward Bouverie Pusey
Language: English

*** START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***

Great art thou, O Lord, and greatly to be praised.
Thou awakest us to delight in thy praise.

*** END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***

This eBook is for the use of anyone anywhere at no cost.
`

const gutenbergSource: SourceCandidate = {
  kind: 'gutenberg',
  url: 'https://www.gutenberg.org/files/3296/3296-0.txt',
  edition: 'Project Gutenberg eBook #3296',
}

describe('CCEL html extraction', () => {
  it('keeps prose and drops scripts, navigation and chrome', () => {
    const doc = extractHtmlDocument(CCEL_HTML)

    expect(doc.text).toContain('Great art thou, O Lord')
    expect(doc.text).toContain('our heart is restless')
    expect(doc.text).not.toContain('do not index me')
    expect(doc.text).not.toContain('Buy this book')
    expect(doc.text).not.toContain('Copyright footer')
    expect(doc.text).not.toContain('<p>')
    expect(doc.isTableOfContents).toBe(false)
  })

  it('flags a table-of-contents page instead of treating it as the work', () => {
    const doc = extractHtmlDocument(TOC_HTML)
    expect(doc.isTableOfContents).toBe(true)
  })

  it('rejects a table of contents in parseVolume', () => {
    expect(() =>
      parseVolume({
        body: TOC_HTML,
        source: makeWork().sources[0],
        work: makeWork(),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      }),
    ).toThrowError(ParseError)

    try {
      parseVolume({
        body: TOC_HTML,
        source: makeWork().sources[0],
        work: makeWork(),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      })
    } catch (error) {
      expect((error as ParseError).code).toBe('table_of_contents')
    }
  })
})

describe('Gutenberg handling', () => {
  it('strips boilerplate and reads the translator from the header', () => {
    const extracted = stripGutenbergWrapper(GUTENBERG_TEXT)
    expect(extracted.hasStart).toBe(true)
    expect(extracted.hasEnd).toBe(true)
    expect(extracted.metadata.translator).toBe('Edward Bouverie Pusey')
    expect(extracted.body).toContain('Great art thou')
    expect(extracted.body).not.toContain('This eBook is for the use')

    const parsed = parseVolume({
      body: GUTENBERG_TEXT,
      source: gutenbergSource,
      work: makeWork({ minExpectedChars: 40 }),
      retrievedAt: '2026-10-26T00:00:00.000Z',
    })

    expect(parsed.translator).toBe('Edward Bouverie Pusey')
    expect(parsed.text).toContain('Great art thou')
    expect(parsed.text).not.toContain('Project Gutenberg')
    expect(parsed.volumeSha256).toMatch(/^[0-9a-f]{64}$/)
  })

  it('fails closed when the START marker is missing', () => {
    const body = GUTENBERG_TEXT.replace(/\*\*\* START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS \*\*\*/, '')
    expect(() =>
      parseVolume({
        body,
        source: gutenbergSource,
        work: makeWork(),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      }),
    ).toThrowError(/no START marker/)
  })

  it('fails closed when the END marker is missing (truncated download)', () => {
    const body = GUTENBERG_TEXT.replace(/\*\*\* END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS \*\*\*/, '')
    try {
      parseVolume({
        body,
        source: gutenbergSource,
        work: makeWork(),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      })
      throw new Error('expected parseVolume to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).code).toBe('truncated_gutenberg_download')
    }
  })

  it('rejects an empty response', () => {
    try {
      parseVolume({
        body: '   ',
        source: makeWork().sources[0],
        work: makeWork(),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      })
      throw new Error('expected parseVolume to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).code).toBe('empty_response')
    }
  })

  it('rejects text below the configured floor', () => {
    try {
      parseVolume({
        body: CCEL_HTML,
        source: makeWork().sources[0],
        work: makeWork({ minExpectedChars: 100_000 }),
        retrievedAt: '2026-10-26T00:00:00.000Z',
      })
      throw new Error('expected parseVolume to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).code).toBe('text_too_short')
    }
  })
})

describe('chunkText', () => {
  const paragraph = 'This is a sentence about grace and faith. '.repeat(40)

  it('is deterministic and keeps offsets consistent with the text', () => {
    const raw = [paragraph, paragraph, paragraph].join('\n\n')
    const first = chunkText(raw, 1_000)
    const second = chunkText(raw, 1_000)
    const normalized = normalizeWhitespace(raw)

    expect(first).toEqual(second)
    expect(first.length).toBeGreaterThan(1)
    for (const chunk of first) {
      expect(chunk.text).toBe(normalized.slice(chunk.charStart, chunk.charEnd))
      expect(chunk.text.length).toBeLessThanOrEqual(1_000)
    }
    expect(first.map((chunk) => chunk.index)).toEqual(first.map((_, index) => index))
  })

  it('hard-splits a single paragraph that exceeds the chunk size', () => {
    const chunks = chunkText('x'.repeat(5_000), 1_000)
    expect(chunks.length).toBeGreaterThanOrEqual(5)
    for (const chunk of chunks) expect(chunk.text.length).toBeLessThanOrEqual(1_000)
  })

  it('uses a single repo-wide default chunk size', () => {
    expect(DEFAULT_CHUNK_CHARS).toBe(20_000)
  })
})

describe('metadata helpers', () => {
  it('generates a sentence-bounded excerpt', () => {
    const excerpt = generateExcerpt(`${'a'.repeat(400)}. ${'b'.repeat(400)}`, 500)
    expect(excerpt.endsWith('...')).toBe(true)
    expect(excerpt.length).toBeLessThanOrEqual(503)
  })

  it('extracts only known Bible references', () => {
    const refs = extractPassageReferences('As it is written in Rom. 8:28 and John 3:16, also Chapter 4:5.')
    expect(refs).toContain('Rom 8:28')
    expect(refs).toContain('John 3:16')
    expect(refs.some((ref) => ref.startsWith('Chapter'))).toBe(false)
  })

  it('infers deterministic topics', () => {
    expect(inferTopics('Grace and faith lead to justification.')).toEqual(['grace', 'justification', 'faith'])
  })
})
