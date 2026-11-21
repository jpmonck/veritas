/**
 * The compact verification state a chapter page prints.
 *
 * These are server-rendered components: `renderToStaticMarkup` is the same
 * renderer the page uses before React reaches the browser, so a string asserted
 * here is in the crawlable HTML and does not depend on JavaScript.
 *
 * The two failures worth pinning are the ones the page must never make: a
 * proved verse carrying a mark (silence is the correct signal), and a verse
 * with no report being described as contradicted or as verified.
 */
import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  ChapterVerificationSummary,
  VerseVerificationMarker,
  chapterVerificationCounts,
  chapterVerificationLegend,
  chapterVerificationSentence,
  type VerseVerificationEntry,
} from '@/components/chapter-verification'

function markup(element: ReactElement): string {
  return renderToStaticMarkup(element)
}

function states(entries: Array<[number, VerseVerificationEntry['state']]>): VerseVerificationEntry[] {
  return entries.map(([verse, state]) => ({ verse, state }))
}

describe('VerseVerificationMarker', () => {
  it('renders nothing at all for a verified verse', () => {
    expect(markup(createElement(VerseVerificationMarker, { state: 'verified' }))).toBe('')
  })

  it('carries the reader’s exact contradicted words, not a new label', () => {
    const html = markup(createElement(VerseVerificationMarker, { state: 'contradicted' }))
    expect(html).toContain('Contradicted, shown as written')
    expect(html).toContain('shown as written')
    expect(html).toContain('!')
    expect(html).toContain('data-verification-state="contradicted"')
  })

  it('reuses “Not machine-checked” for an absent report and says why', () => {
    const html = markup(createElement(VerseVerificationMarker, { state: 'no-report' }))
    expect(html).toContain('Not machine-checked')
    expect(html).toContain('No verification report is stored for this verse.')
    expect(html).toContain('∅')
    // It is not the contradicted claim.
    expect(html).not.toContain('Contradicted')
  })

  it('distinguishes a report that settled nothing from no report at all', () => {
    const unverified = markup(createElement(VerseVerificationMarker, { state: 'unverified' }))
    const none = markup(createElement(VerseVerificationMarker, { state: 'no-report' }))
    expect(unverified).toContain('A report is stored, but no checkable claim was confirmed.')
    expect(none).toContain('No verification report is stored for this verse.')
    expect(unverified).toContain('?')
    expect(none).toContain('∅')
  })
})

describe('chapterVerificationCounts', () => {
  it('derives no-report from the total instead of counting it separately', () => {
    const counts = chapterVerificationCounts(
      states([
        [1, 'verified'],
        [2, 'partially_verified'],
        [3, 'contradicted'],
        [4, 'unverified'],
        [5, 'no-report'],
      ]),
    )
    expect(counts).toEqual({
      total: 5,
      reported: 4,
      verified: 1,
      partiallyVerified: 1,
      unverified: 1,
      contradicted: 1,
      noReport: 1,
    })
  })
})

describe('chapterVerificationSentence', () => {
  it('reports a chapter-level count and names the contradicted verse', () => {
    const entries = states([
      ...Array.from({ length: 73 }, (_, index) => [index + 1, 'verified'] as [number, 'verified']),
      [74, 'contradicted'],
      [75, 'verified'],
    ])
    const sentence = chapterVerificationSentence(entries)
    expect(sentence).toBe(
      'Verification: 75 of 75 verses have a verification report; 1 is contradicted (verse 74).',
    )
  })

  it('does not imply a clean bill of health when nothing has a report', () => {
    const sentence = chapterVerificationSentence(
      states([
        [1, 'no-report'],
        [2, 'no-report'],
      ]),
    )
    expect(sentence).toBe(
      'No verse in this chapter has a verification report: nothing on this page is machine-checked.',
    )
    expect(sentence).not.toMatch(/verified|clean/i)
  })

  it('names the verses with no report when the chapter is mixed', () => {
    const sentence = chapterVerificationSentence(
      states([
        [1, 'verified'],
        [2, 'partially_verified'],
        [3, 'no-report'],
        [4, 'no-report'],
      ]),
    )
    expect(sentence).toBe(
      'Verification: 2 of 4 verses have a verification report; none is contradicted. 2 verses have no report.',
    )
  })

  it('reports a stored report that settled nothing separately from no report', () => {
    const sentence = chapterVerificationSentence(
      states([
        [1, 'verified'],
        [2, 'unverified'],
        [3, 'no-report'],
      ]),
    )
    expect(sentence).toContain('1 report settles no checkable claim.')
    expect(sentence).toContain('1 verse has no report.')
  })

  it('uses the singular when one verse is printed', () => {
    expect(chapterVerificationSentence(states([[1, 'verified']]))).toBe(
      'Verification: 1 of 1 verse has a verification report; none is contradicted.',
    )
  })
})

describe('chapterVerificationLegend', () => {
  it('is empty for a chapter where every report is verified', () => {
    expect(chapterVerificationLegend(states([[1, 'verified']]))).toBe('')
  })

  it('lists only the marks the chapter uses', () => {
    const legend = chapterVerificationLegend(
      states([
        [1, 'verified'],
        [2, 'contradicted'],
        [3, 'no-report'],
      ]),
    )
    expect(legend).toBe(
      'Marked: ! contradicted · ∅ no report. Verified verses are unmarked.',
    )
  })
})

describe('ChapterVerificationSummary', () => {
  it('renders the computed sentence in server HTML', () => {
    const html = markup(
      createElement(ChapterVerificationSummary, {
        states: states([
          [1, 'verified'],
          [2, 'contradicted'],
        ]),
        status: 'ok',
      }),
    )
    expect(html).toContain('data-chapter-verification="summary"')
    expect(html).toContain('2 of 2 verses have a verification report; 1 is contradicted (verse 2).')
    expect(html).toContain('! contradicted')
  })

  it('says a whole chapter has no report rather than showing a clean result', () => {
    const html = markup(
      createElement(ChapterVerificationSummary, {
        states: states([
          [1, 'no-report'],
          [2, 'no-report'],
        ]),
        status: 'ok',
      }),
    )
    expect(html).toContain('No verse in this chapter has a verification report')
    expect(html).toContain('∅ no report')
    // No verse is verified here, so the sentence about unmarked verified
    // verses would be vacuous.
    expect(html).not.toContain('Verified verses are unmarked')
  })

  it('does not turn a cache read failure into “no report”', () => {
    const html = markup(
      createElement(ChapterVerificationSummary, { states: [], status: 'read-failed' }),
    )
    expect(html).toContain('could not be read')
    expect(html).not.toContain('No verse in this chapter has a verification report')
  })

  it('does not turn an unconfigured cache into “no report”', () => {
    const html = markup(
      createElement(ChapterVerificationSummary, { states: [], status: 'unconfigured' }),
    )
    expect(html).toContain('not configured')
    expect(html).not.toContain('No verse in this chapter has a verification report')
  })
})
