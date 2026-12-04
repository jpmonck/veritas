/**
 * A quotation on the historical timeline is shown only when the stored corpus
 * holds it and the writer named owns it.
 *
 * The panel's JSON is model output, and the model can invent a sentence or put
 * a real sentence in the wrong mouth. This file pins the four outcomes the
 * design allows: a match is kept, a miss is dropped, a misattribution is
 * dropped, and a corpus read error drops rather than errors the page.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Row {
  author: string
  work_title: string
  full_text: string
}

const state = vi.hoisted(() => ({
  /** Rows the author-name resolution returns. */
  authorNames: [] as Array<{ author: string }>,
  /** Rows the author-scoped corpus read returns (the evidence). */
  authorRows: [] as Row[],
  /** Rows the whole-corpus read returns (the misattribution diagnostic). */
  broadRows: [] as Row[],
  authorError: false,
  readError: false,
  calls: [] as string[],
}))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      let mode: 'names' | 'author' | 'text' = 'text'
      const builder: Record<string, unknown> = {}
      builder.select = (columns: string) => {
        mode = columns.trim() === 'author' ? 'names' : 'text'
        state.calls.push(`select:${columns.trim()}`)
        return builder
      }
      builder.or = (expression: string) => {
        state.calls.push(`or:${expression}`)
        return builder
      }
      builder.in = (column: string, values: string[]) => {
        state.calls.push(`in:${column}=${values.join('|')}`)
        mode = 'author'
        return builder
      }
      builder.ilike = (column: string, pattern: string) => {
        state.calls.push(`ilike:${column}=${pattern}`)
        return builder
      }
      builder.limit = () => {
        if (mode === 'names') {
          return Promise.resolve(
            state.authorError
              ? { data: null, error: { message: 'author read failed' } }
              : { data: state.authorNames, error: null },
          )
        }
        if (mode === 'author') {
          return Promise.resolve(
            state.authorError
              ? { data: null, error: { message: 'author read failed' } }
              : { data: state.authorRows, error: null },
          )
        }
        if (state.readError) {
          return Promise.resolve({ data: null, error: { message: 'corpus read failed' } })
        }
        return Promise.resolve({ data: state.broadRows, error: null })
      }
      return builder
    },
  }
  return { createClient: () => client }
})

import {
  historicalQuotePattern,
  verifyHistoricalQuotes,
  verifyTimelineAnalysis,
} from '@/lib/services/historical-quote-verification'

const AUGUSTINE_QUOTE =
  'Thou hast made us for thyself, O Lord, and our heart is restless until it rests in thee.'

function augustineRow(text = AUGUSTINE_QUOTE): Row {
  return {
    author: 'Augustine of Hippo',
    work_title: 'Confessions',
    full_text: text,
  }
}

beforeEach(() => {
  state.authorNames = [{ author: 'Augustine of Hippo' }]
  state.authorRows = [augustineRow()]
  state.broadRows = [augustineRow()]
  state.authorError = false
  state.readError = false
  state.calls = []
})

describe('historical quotation verification', () => {
  it('keeps a sentence the named writer actually prints', async () => {
    const result = await verifyHistoricalQuotes([
      { author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' },
    ])

    expect(result.checked).toBe(1)
    expect(result.results[0]).toMatchObject({
      verified: true,
      matchedAuthor: 'Augustine of Hippo',
      matchedWork: 'Confessions',
    })
  })

  it('drops a sentence the corpus does not print', async () => {
    state.authorRows = [augustineRow('The city of God is a city of peace.')]
    state.broadRows = [augustineRow('The city of God is a city of peace.')]

    const result = await verifyHistoricalQuotes([
      {
        author: 'Augustine',
        text: 'A sentence Augustine never wrote in any of his works at all.',
        work: 'Confessions',
      },
    ])

    expect(result.results[0]).toMatchObject({ verified: false, reason: 'text-not-found' })
  })

  it('keeps a sentence the author-scoped read finds even when the broad read truncates before it', async () => {
    // The broad read is limited to 60 rows; a common five-word pattern can
    // match more than that, so the owning row need not be in it. The
    // author-scoped read is the evidence and must decide on its own.
    state.authorRows = [augustineRow()]
    state.broadRows = [augustineRow('A different sentence by the same writer.')]

    const result = await verifyHistoricalQuotes([
      { author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' },
    ])

    expect(result.results[0]).toMatchObject({
      verified: true,
      matchedAuthor: 'Augustine of Hippo',
    })
  })

  it('drops a real sentence attributed to the wrong writer', async () => {
    state.authorNames = [{ author: 'Martin Luther' }]
    state.authorRows = [
      {
        author: 'Martin Luther',
        work_title: 'Table Talk',
        full_text: 'Some other words Luther did write in this work.',
      },
    ]
    state.broadRows = [augustineRow()]

    const result = await verifyHistoricalQuotes([
      { author: 'Martin Luther', text: AUGUSTINE_QUOTE, work: 'Table Talk' },
    ])

    expect(result.results[0]).toMatchObject({
      verified: false,
      reason: 'author-mismatch',
      matchedAuthor: 'Augustine of Hippo',
    })
  })

  it('drops the quotation on a corpus read error instead of throwing', async () => {
    state.authorError = true

    const result = await verifyHistoricalQuotes([
      { author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' },
    ])

    expect(result.results[0]).toMatchObject({ verified: false, reason: 'read-error' })
  })

  it('treats a diagnostic read failure as a miss, not an error', async () => {
    state.authorRows = [augustineRow('A different sentence by the same writer.')]
    state.readError = true

    const result = await verifyHistoricalQuotes([
      { author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' },
    ])

    expect(result.results[0]).toMatchObject({ verified: false, reason: 'text-not-found' })
  })

  it('resolves a two-word name to the writer who carries both words', async () => {
    state.authorNames = [{ author: 'John Calvin' }, { author: 'John Chrysostom' }]
    state.authorRows = []
    state.broadRows = []

    await verifyHistoricalQuotes([
      { author: 'John Calvin', text: AUGUSTINE_QUOTE, work: 'Institutes' },
    ])

    expect(state.calls).toContain('in:author=John Calvin')
    expect(state.calls.some((call) => call.includes('John Chrysostom'))).toBe(false)
  })

  it('prefers the exact corpus name over a longer one containing it', async () => {
    state.authorNames = [
      { author: 'Clement of Rome' },
      { author: 'Pseudo-Clement of Rome' },
    ]
    state.authorRows = []
    state.broadRows = []

    await verifyHistoricalQuotes([
      { author: 'Clement of Rome', text: AUGUSTINE_QUOTE, work: 'Epistle to the Corinthians' },
    ])

    expect(state.calls).toContain('in:author=Clement of Rome')
    expect(state.calls.some((call) => call.includes('Pseudo-Clement'))).toBe(false)
  })

  it('drops a writer the corpus does not hold', async () => {
    state.authorNames = []

    const result = await verifyHistoricalQuotes([
      { author: 'Karl Barth', text: AUGUSTINE_QUOTE, work: 'Church Dogmatics' },
    ])

    expect(result.results[0]).toMatchObject({
      verified: false,
      reason: 'author-not-in-corpus',
    })
  })

  it('matches across an ellipsis as its segments, like Ask', async () => {
    const row = augustineRow(
      'Thou hast made us for thyself, O Lord, and the heart is restless.',
    )
    state.authorRows = [row]
    state.broadRows = [row]

    const result = await verifyHistoricalQuotes([
      {
        author: 'Augustine',
        text: 'Thou hast made us for thyself, O Lord … and the heart is restless.',
        work: 'Confessions',
      },
    ])

    expect(result.results[0].verified).toBe(true)
  })

  it('does not read the translator column', async () => {
    await verifyHistoricalQuotes([
      { author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' },
    ])
    expect(state.calls.some((call) => call.startsWith('select:translator'))).toBe(false)
    expect(state.calls.some((call) => call.includes('translator'))).toBe(false)
  })

  it('returns an empty result for an empty quote list without a read', async () => {
    const result = await verifyHistoricalQuotes([])
    expect(result.checked).toBe(0)
    expect(result.results).toEqual([])
    expect(state.calls).toEqual([])
  })

  it('shapes a bounded ordered pattern from the first content words', () => {
    expect(historicalQuotePattern('Thou hast made us for thyself, O Lord')).toBe(
      '%thou%hast%made%for%thyself%',
    )
  })
})

describe('timeline rewriting', () => {
  function analysisWith(timeline: unknown[]): string {
    return JSON.stringify({ timeline })
  }

  it('removes unverified quotations and keeps the verified one', async () => {
    const kept = 'Thou hast made us for thyself, O Lord, and our heart is restless until it rests in thee.'
    state.authorRows = [augustineRow(kept)]
    state.broadRows = [augustineRow(kept)]

    const analysis = analysisWith([
      {
        era: 'Early Church',
        period: '100-500 AD',
        events: ['A council met.'],
        theologians: ['Augustine'],
        quotes: [
          { author: 'Augustine', text: kept, work: 'Confessions' },
          {
            author: 'Augustine',
            text: 'A sentence the corpus does not contain anywhere at all.',
            work: 'Confessions',
          },
        ],
      },
    ])

    const result = await verifyTimelineAnalysis(analysis)
    const parsed = JSON.parse(result.analysis) as {
      timeline: Array<{ quotes: Array<{ text: string }>; summaries: string[] }>
    }

    expect(parsed.timeline[0].quotes).toHaveLength(1)
    expect(parsed.timeline[0].quotes[0].text).toBe(kept)
    // The miss is not a quotation any more, but it is not silently lost: it is
    // the model's summary, with no author and no work.
    expect(parsed.timeline[0].summaries).toEqual([
      'A sentence the corpus does not contain anywhere at all.',
    ])
    expect(result.report).toMatchObject({ parsed: true, checked: 2, verified: 1 })
    expect(result.report.dropped).toHaveLength(1)
  })

  it('reframes an unverified quotation as a summary without attribution', async () => {
    state.authorRows = []
    state.broadRows = []
    const analysis = analysisWith([
      {
        era: 'Early Church',
        period: '100-500 AD',
        events: [],
        theologians: [],
        quotes: [
          {
            author: 'Augustine',
            text: 'A sentence the corpus does not contain anywhere at all.',
            work: 'Confessions',
          },
        ],
      },
    ])

    const result = await verifyTimelineAnalysis(analysis)
    const parsed = JSON.parse(result.analysis) as {
      timeline: Array<{
        quotes: unknown[]
        summaries: string[]
      }>
    }

    expect(parsed.timeline[0].quotes).toEqual([])
    expect(parsed.timeline[0].summaries).toEqual([
      'A sentence the corpus does not contain anywhere at all.',
    ])
    expect(result.analysis).not.toContain('Confessions')
  })

  it('reframes a wrapped sentence without its quotation marks', async () => {
    state.authorRows = []
    state.broadRows = []
    const analysis = analysisWith([
      {
        era: 'Reformation',
        period: '1500-1700 AD',
        events: [],
        theologians: ['Martin Luther'],
        quotes: [
          {
            author: 'Martin Luther',
            text: '"This is my body, given for you."',
            work: 'Small Catechism',
          },
        ],
      },
    ])

    const result = await verifyTimelineAnalysis(analysis)
    const parsed = JSON.parse(result.analysis) as {
      timeline: Array<{ summaries: string[] }>
    }

    expect(parsed.timeline[0].summaries).toEqual(['This is my body, given for you.'])
  })

  it('renders nothing for an event whose quote list is empty', async () => {
    const analysis = analysisWith([
      {
        era: 'Early Church',
        period: '100-500 AD',
        events: ['A council met.'],
        theologians: ['Augustine'],
        quotes: [],
      },
    ])

    const result = await verifyTimelineAnalysis(analysis)
    const parsed = JSON.parse(result.analysis) as {
      timeline: Array<{ quotes: unknown[] }>
    }

    expect(parsed.timeline[0].quotes).toEqual([])
    expect(result.report.checked).toBe(0)
  })

  it('returns a non-JSON reply unchanged so the panel reports its own error', async () => {
    const result = await verifyTimelineAnalysis('I could not produce a timeline.')
    expect(result.analysis).toBe('I could not produce a timeline.')
    expect(result.report.parsed).toBe(false)
  })

  it('falls back to dropping every quotation when the verifier itself faults', async () => {
    state.authorError = true
    const analysis = analysisWith([
      {
        era: 'Early Church',
        period: '100-500 AD',
        events: ['A council met.'],
        theologians: [],
        quotes: [{ author: 'Augustine', text: AUGUSTINE_QUOTE, work: 'Confessions' }],
      },
    ])

    const result = await verifyTimelineAnalysis(analysis)
    const parsed = JSON.parse(result.analysis) as {
      timeline: Array<{ quotes: unknown[] }>
    }

    // An author read failure is a read error, not a throw; the quote is gone.
    expect(parsed.timeline[0].quotes).toEqual([])
  })
})
