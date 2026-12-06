/**
 * The one verification line every Ask mode shares.
 *
 * The bug this pins: close reading showed per-reference `unverified` tags but
 * no summary at all, while sermon prep showed both, because the two modes
 * rendered different bottom-of-answer subtrees. The line is now this component,
 * rendered in one place above the answer for every mode. The tests render the
 * component itself, so a later edit to that placement cannot silently drop a
 * state.
 */
import { createElement } from 'react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  VerificationSummary,
  type StudyVerification,
} from '@/components/study-verification-summary'

function render(verification?: StudyVerification | null, degraded?: boolean): string {
  return renderToStaticMarkup(
    createElement(VerificationSummary, { verification, degraded }),
  )
}

function source(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

const verified: StudyVerification = {
  status: 'verified',
  unverified: [],
  checked: { references: 9, quotations: 3 },
}

const partial: StudyVerification = {
  status: 'partial',
  unverified: [
    { kind: 'reference', text: '1 Timothy 6:10' },
    { kind: 'quotation', text: 'For the love of money is a root of all kinds of evils.' },
  ],
  checked: { references: 2, quotations: 1 },
}

describe('the verification summary', () => {
  it('counts what a verified turn was traced to', () => {
    const html = render(verified)
    expect(html).toContain('Traced to what was read: 12 claims')
    expect(html).toContain('data-verification-summary="verified"')
    expect(html).not.toContain('could not be traced')
  })

  it('names every claim a partial turn could not trace', () => {
    const html = render(partial)
    expect(html).toContain('Checked against what was read: 2 claims could not be traced')
    expect(html).toContain('1 Timothy 6:10')
    expect(html).toContain('For the love of money is a root of all kinds of evils.')
    expect(html).toContain('Treat them with care.')
    expect(html).toContain('data-verification-summary="partial"')
  })

  it('uses the singular when one unverified claim is named', () => {
    const html = render({
      ...partial,
      unverified: [{ kind: 'reference', text: '1 Timothy 6:10' }],
    })
    expect(html).toContain('1 claim could not be traced')
    expect(html).toContain('Treat it with care.')
  })

  it('says an unchecked claim was not examined, not that it was untraceable', () => {
    const html = render({
      status: 'partial',
      unverified: [],
      checked: { references: 24, quotations: 0 },
      unchecked: { references: 4, quotations: 0 },
    })
    expect(html).toContain('Not examined: 4 claims past the check limit.')
    expect(html).not.toContain('could not be traced')
    expect(html).not.toContain('Traced to what was read')
    expect(html).toContain('data-verification-summary="partial"')
  })

  it('keeps the two partial reasons on separate lines', () => {
    const html = render({
      status: 'partial',
      unverified: [{ kind: 'reference', text: '1 Timothy 6:10' }],
      checked: { references: 23, quotations: 0 },
      unchecked: { references: 1, quotations: 0 },
    })
    expect(html).toContain('1 claim could not be traced')
    expect(html).toContain('Not examined: 1 claim past the check limit.')
  })

  it('renders nothing when no verification metadata exists', () => {
    expect(render(undefined)).toBe('')
    expect(render(null)).toBe('')
  })

  it('keeps the degraded note beside the count', () => {
    const html = render(verified, true)
    expect(html).toContain('The search stopped at its time limit')
    expect(html).toContain('Traced to what was read: 12 claims')
  })
})

describe('the answer shell', () => {
  const chat = source('components/study-chat.tsx')

  it('renders one summary for every mode and no bottom footnote', () => {
    expect((chat.match(/<VerificationSummary/g) ?? []).length).toBe(1)
    expect(chat).not.toContain('function Checked')
    expect(chat).not.toContain('Checked against what was read')
  })

  it('does not narrate the retrieval in the chip or the red thread', () => {
    expect(chat).not.toContain('Understood as')
    expect(chat).not.toContain('verses matching')
    expect(chat).not.toContain('Verses that speak of')
    expect(chat).toContain('Reading this as')
    // The verse-search note is the model's instruction; it is dropped rather
    // than restated under the sources, so the chip is the only statement.
    expect(chat).toMatch(/function readerThread\(note: string\): string \| null/)
    expect(chat).toContain('if (/^These are the verses in /.test(note)) return null')
  })

  it('holds the auth slot open until the session resolves', () => {
    expect(chat).toContain('data-auth-placeholder="true"')
    expect(chat).toMatch(/\{authLoading \?/)
  })
})
