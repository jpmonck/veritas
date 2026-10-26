import { describe, expect, it } from 'vitest'

import { parseVolume, stripCcelTextWrapper } from '@/scripts/lib/ccel/parse'
import {
  ParseError,
  type ParseErrorCode,
  type SourceCandidate,
  type WorkDefinition,
} from '@/scripts/lib/ccel/types'

/**
 * The CCEL plain-text header, and why it must not be stored.
 *
 * A CCEL `.txt` download opens with the catalogue's own bibliographic block:
 *
 *      __________________________________________________________________
 *
 *            Title: On the Incarnation of the Word
 *       Creator(s): Athanasius, St. Archbishop of Alexandria (c.296-c.373)
 *           Rights: Public Domain
 *        LC Call no: BT220.A75
 *      __________________________________________________________________
 *
 * Stored verbatim, the first chunk of every such import would be Title:/Rights:/
 * LC Call no: chrome rather than the work — the same defect the historical
 * cleanup removed 14 rows for. These fixtures are trimmed copies of the real
 * header shape CCEL served on 2026-10-26. Offline only.
 */
const RETRIEVED_AT = '2026-10-26T00:00:00.000Z'

const RULE = '     __________________________________________________________________'

const TEXT_SOURCE: SourceCandidate = {
  kind: 'ccel',
  url: 'https://www.ccel.org/ccel/a/athanasius/incarnation/cache/incarnation.txt',
  edition: 'CCEL: ccel.org/ccel/athanasius/incarnation',
  ccelId: 'incarnation',
}

const BODY = 'In our former book we dealt fully enough with a few of the chief points. '.repeat(40)

function makeWork(overrides: Partial<WorkDefinition> = {}): WorkDefinition {
  return {
    author: 'Athanasius',
    authorDates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    title: 'On the Incarnation',
    abbreviation: 'Incarn.',
    minExpectedChars: 500,
    publicDomain: true,
    publicDomainBasis: 'Author died before 1930; the source publishes the text as public domain.',
    sources: [TEXT_SOURCE],
    ...overrides,
  }
}

function ccelText({
  title = 'On the Incarnation of the Word',
  creators = 'Athanasius, St. Archbishop of Alexandria (c.296-c.373)',
  body = BODY,
}: { title?: string; creators?: string; body?: string } = {}): string {
  return `${RULE}

           Title: ${title}
      Creator(s): ${creators}
          Rights: Public Domain
   CCEL Subjects: All; Theology; Early Church
      LC Call no: BT220.A75
     LC Subjects:

                  Doctrinal theology

                  Christology
${RULE}

                               On the Incarnation

  by St. Athanasius
${RULE}

Chapter 1

   Creation and the Fall

   ${body}
`
}

function parseFailure(body: string, work: WorkDefinition = makeWork()): ParseError {
  try {
    parseVolume({ body, source: TEXT_SOURCE, work, retrievedAt: RETRIEVED_AT })
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error('expected parseVolume to throw a ParseError')
}

function expectCode(error: ParseError, code: ParseErrorCode): void {
  expect(error.code, error.message).toBe(code)
}

describe('CCEL plain-text header', () => {
  it('strips the bibliographic block so the first chunk opens on the work', () => {
    const parsed = parseVolume({
      body: ccelText(),
      source: TEXT_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    // No catalogue chrome anywhere in the stored text.
    expect(parsed.text).not.toContain('Creator(s):')
    expect(parsed.text).not.toContain('LC Call no:')
    expect(parsed.text).not.toContain('CCEL Subjects:')
    expect(parsed.text).not.toContain('Rights: Public Domain')

    // …and the first chunk starts with the work's own front matter.
    expect(parsed.chunks[0].text.startsWith('On the Incarnation')).toBe(true)
    expect(parsed.chunks[0].text).toContain('Chapter 1')

    // The removal is recorded rather than silent.
    expect(parsed.warnings.some((warning) => /stripped \d+ chars of CCEL/.test(warning))).toBe(true)
  })

  it('keeps the work’s own title page, and drops only the label block', () => {
    const parsed = parseVolume({
      body: ccelText(),
      source: TEXT_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.text).toContain('by St. Athanasius')
    expect(parsed.text).toContain('Creation and the Fall')
  })

  it('still reads the identity from the header it removes', () => {
    const parsed = parseVolume({
      body: ccelText(),
      source: TEXT_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.sourceMetadata).toMatchObject({
      title: 'On the Incarnation of the Word',
      author: 'Athanasius, St. Archbishop of Alexandria (c.296-c.373)',
    })
  })

  it('fails closed when the header names a different author', () => {
    const error = parseFailure(
      ccelText({ creators: 'Luther, Martin (1483-1546)' }),
    )

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('Athanasius')
    expect(error.message).toContain('Luther')
  })

  it('fails closed when the header names a different work', () => {
    const error = parseFailure(ccelText({ title: 'Table Talk' }))

    expectCode(error, 'source_identity_mismatch')
    expect(error.message).toContain('On the Incarnation')
    expect(error.message).toContain('Table Talk')
  })

  it('leaves an unrecognised shape untouched rather than guessing a cut', () => {
    // Two rule lines but no bibliographic labels between them: this is not a
    // CCEL header, so nothing may be removed.
    const body = `${RULE}\n\nSome prose that is the work itself.\n\n${RULE}\n\n${BODY}\n`

    const extracted = stripCcelTextWrapper(body)
    expect(extracted.headerFound).toBe(false)
    expect(extracted.headerChars).toBe(0)
    expect(extracted.body).toBe(body)
  })

  it('stores a headerless download as-is and warns that the header was not found', () => {
    // Identity is still satisfiable from the title page, so this reaches the
    // store; the point is that nothing is silently sliced off.
    const body = `On the Incarnation

by St. Athanasius

Chapter 1

${BODY}
`
    const parsed = parseVolume({
      body,
      source: TEXT_SOURCE,
      work: makeWork(),
      retrievedAt: RETRIEVED_AT,
    })

    expect(parsed.warnings.some((warning) => /no CCEL bibliographic header block/.test(warning))).toBe(
      true,
    )
    expect(parsed.text.startsWith('On the Incarnation')).toBe(true)
  })

  it('does not strip a Gutenberg body as if it were CCEL text', () => {
    const gutenberg = `Title: The Confessions of St. Augustine
Author: Augustine of Hippo

*** START OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***

${BODY}

*** END OF THE PROJECT GUTENBERG EBOOK THE CONFESSIONS ***
`
    const work = makeWork({ author: 'Augustine of Hippo', title: 'Confessions' })
    const source: SourceCandidate = {
      kind: 'gutenberg',
      url: 'https://www.gutenberg.org/files/3296/3296-0.txt',
      edition: 'Project Gutenberg eBook #3296',
    }

    const parsed = parseVolume({ body: gutenberg, source, work, retrievedAt: RETRIEVED_AT })
    expect(parsed.text).not.toContain('Author: Augustine of Hippo')
    expect(parsed.warnings.some((warning) => /CCEL bibliographic/.test(warning))).toBe(false)
  })
})
