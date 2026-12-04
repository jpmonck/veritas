/**
 * The successful historical-timeline view renders only the quotations it was
 * given. Verification happens on the server before this component sees the
 * timeline, so an event whose `quotes` array was emptied by the verifier must
 * print no quotation and no attribution — not an empty block, not a dash, not
 * a "removed" marker.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  HistoricalTimelineView,
  type TimelineEvent,
} from '@/components/historical-timeline'

function render(timeline: TimelineEvent[]): string {
  return renderToStaticMarkup(
    createElement(HistoricalTimelineView, {
      passage: 'John 3:16',
      timeline,
      onReset: () => {},
    }),
  )
}

function event(overrides: Partial<TimelineEvent> = {}): TimelineEvent {
  return {
    era: 'Early Church',
    period: '100-500 AD',
    year: 325,
    events: ['The Council of Nicaea met.'],
    theologians: ['Augustine'],
    quotes: [],
    ...overrides,
  }
}

describe('the historical timeline view', () => {
  it('prints nothing for an empty quote list', () => {
    const html = render([event()])

    expect(html).toContain('Historical Harmony: John 3:16')
    expect(html).toContain('Key Events:')
    expect(html).not.toContain('text-sm italic')
    expect(html).not.toContain('—')
  })

  it('prints a verified quotation with its writer and work', () => {
    const html = render([
      event({
        quotes: [
          {
            author: 'Augustine of Hippo',
            work: 'Confessions',
            text: 'Thou hast made us for thyself, O Lord.',
          },
        ],
      }),
    ])

    expect(html).toContain('Thou hast made us for thyself, O Lord.')
    expect(html).toContain('— Augustine of Hippo')
    expect(html).toContain('<em>Confessions</em>')
  })

  it('renders an unverified sentence as the model summary, without attribution', () => {
    const html = render([
      event({
        quotes: [],
        summaries: ['A sentence the corpus does not contain.'],
      }),
    ])

    expect(html).toContain('Model summary')
    expect(html).toContain('A sentence the corpus does not contain.')
    expect(html).not.toContain('text-sm italic')
    expect(html).not.toContain('—')
    expect(html).not.toContain('<em>')
  })

  it('states that quotations are checked against the stored library', () => {
    const html = render([event()])

    expect(html).toContain('Quotations are checked against Veritas')
    expect(html).toContain('appears as the model')
    expect(html).toContain('summary, not as a quotation.')
  })
})
