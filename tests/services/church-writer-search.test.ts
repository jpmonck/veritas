/**
 * The church-writer read was a single contiguous `ilike`, so a phrase-shaped
 * query from the model (`one God in three persons`) had to appear verbatim in a
 * 19th-century translation and returned nothing. These tests pin the mechanism
 * that replaced it:
 *
 * - the query is split into content terms and ANDed, not matched as a phrase;
 * - only an empty AND read widens to an OR of the terms;
 * - a writer the reader names is an `author` filter, not a body term, and the
 *   filter is resolved against the corpus's own author spellings;
 * - ranking prefers more matched terms, a whole word over a substring, the
 *   exact phrase, and the named writer.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Row {
  author: string
  work_title: string
  chapter_number: number | null
  section_number: number | null
  century: number | null
  full_text: string
}

const state = vi.hoisted(() => ({
  authorRows: [] as Array<{ author: string }>,
  textRows: [] as Row[],
  widenedRows: [] as Row[],
  selectCalls: [] as string[],
  ilikeCalls: [] as Array<[string, string]>,
  orCalls: [] as string[],
  eqCalls: [] as Array<[string, string]>,
  inCalls: [] as Array<[string, string[]]>,
  phase: 'and' as 'and' | 'or',
}))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      let mode: 'author' | 'text' = 'text'
      const builder: Record<string, unknown> = {}
      builder.select = (columns: string) => {
        state.selectCalls.push(columns)
        mode = columns.trim() === 'author' ? 'author' : 'text'
        return builder
      }
      builder.eq = (column: string, value: string) => {
        state.eqCalls.push([column, value])
        return builder
      }
      builder.in = (column: string, values: string[]) => {
        state.inCalls.push([column, values])
        return builder
      }
      builder.ilike = (column: string, pattern: string) => {
        state.ilikeCalls.push([column, pattern])
        return builder
      }
      builder.or = (expression: string) => {
        state.orCalls.push(expression)
        if (mode === 'text') state.phase = 'or'
        return builder
      }
      builder.order = () => builder
      builder.limit = () =>
        Promise.resolve({
          data:
            mode === 'author'
              ? state.authorRows
              : state.phase === 'or'
                ? state.widenedRows
                : state.textRows,
          error: null,
        })
      return builder
    },
  }
  return { createClient: () => client }
})

import {
  historicalExcerpt,
  historicalQueryTerms,
  rankHistoricalRows,
  searchChurchWriters,
  type HistoricalRow,
} from '@/lib/services/general-tools'

function row(overrides: Partial<Row> = {}): Row {
  return {
    author: 'Augustine of Hippo',
    work_title: 'On the Trinity',
    chapter_number: 1,
    section_number: 0,
    century: 4,
    full_text: 'The grace of God is one God in three persons.',
    ...overrides,
  }
}

function pure(overrides: Partial<HistoricalRow> = {}): HistoricalRow {
  return {
    author: 'Augustine of Hippo',
    work: 'On the Trinity',
    chapter: 1,
    section: 0,
    century: 4,
    text: 'the grace of God',
    ...overrides,
  }
}

beforeEach(() => {
  process.env.SUPABASE_URL = 'http://corpus.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
  state.authorRows = []
  state.textRows = [row()]
  state.widenedRows = []
  state.selectCalls = []
  state.ilikeCalls = []
  state.orCalls = []
  state.eqCalls = []
  state.inCalls = []
  state.phase = 'and'
})

describe('a church-writer query', () => {
  it('splits a phrase into content terms instead of matching it verbatim', async () => {
    await searchChurchWriters('one God in three persons', 4)

    expect(state.ilikeCalls).toEqual([
      ['full_text', '%one%'],
      ['full_text', '%god%'],
      ['full_text', '%three%'],
      ['full_text', '%persons%'],
    ])
    expect(state.orCalls).toEqual([])
  })

  it('widens to an OR of the terms only when the all-terms read is empty', async () => {
    state.textRows = []
    state.widenedRows = [row({ full_text: 'the Trinity is one God' })]

    const outcome = await searchChurchWriters('one God in three persons', 4)

    expect(state.orCalls).toHaveLength(1)
    expect(state.orCalls[0]).toContain('full_text.ilike.%one%')
    expect(state.orCalls[0]).toContain('work_title.ilike.%persons%')
    expect((outcome.payload as { matchedAnyTerm?: boolean }).matchedAnyTerm).toBe(true)
    expect(outcome.evidence).toHaveLength(1)
  })

  it('does not widen a single-term read', async () => {
    state.textRows = []
    await searchChurchWriters('baptism', 4)
    expect(state.orCalls).toEqual([])
  })

  it('filters on a writer the reader names, and drops the name from the body terms', async () => {
    state.authorRows = [{ author: 'Augustine of Hippo' }]

    const outcome = await searchChurchWriters('grace Augustine', 4, {
      question: 'What did Augustine say about grace?',
    })

    expect(state.eqCalls).toContainEqual(['author', 'Augustine of Hippo'])
    expect(state.ilikeCalls).toEqual([['full_text', '%grace%']])
    expect((outcome.payload as { author?: string }).author).toBe('Augustine of Hippo')
  })

  it('does not filter on a capitalised word that is not a corpus author', async () => {
    await searchChurchWriters('Trinity', 4, {
      question: 'What did the church fathers teach about the Trinity?',
    })

    expect(state.selectCalls).toContain('author')
    expect(state.eqCalls).toEqual([])
    expect(state.inCalls).toEqual([])
  })

  it('keeps every author when two named writers resolve', async () => {
    state.authorRows = [{ author: 'Augustine of Hippo' }, { author: 'John Chrysostom' }]

    await searchChurchWriters('grace', 4, {
      question: 'What did Augustine and Chrysostom say about grace?',
    })

    expect(state.inCalls).toContainEqual(['author', ['Augustine of Hippo', 'John Chrysostom']])
  })

  it('reads the author column, never the translator column', async () => {
    await searchChurchWriters('grace', 4, { question: 'What did Augustine say about grace?' })
    expect(state.selectCalls).not.toContain('translator')
  })
})

describe('church-writer term selection', () => {
  it('drops the frame of the question but keeps its subject', () => {
    expect(historicalQueryTerms('What did the church fathers teach about the Trinity?')).toEqual(['trinity'])
    expect(historicalQueryTerms('What did the earliest Christians believe about baptism?')).toEqual(['baptism'])
  })

  it('keeps a number that carries the doctrine', () => {
    expect(historicalQueryTerms('one God in three persons')).toEqual(['one', 'god', 'three', 'persons'])
  })
})

describe('church-writer ranking', () => {
  it('puts a row matching more terms first', () => {
    const ranked = rankHistoricalRows(
      [
        pure({ chapter: 1, text: 'grace alone' }),
        pure({ chapter: 2, text: 'grace and the Trinity' }),
      ],
      ['grace', 'trinity'],
      null,
    )
    expect(ranked[0].chapter).toBe(2)
  })

  it('prefers a whole word over a longer word that merely contains it', () => {
    const ranked = rankHistoricalRows(
      [
        pure({ chapter: 1, text: 'it is a disgrace to say so, disgrace, disgrace' }),
        pure({ chapter: 2, text: 'the grace of God' }),
      ],
      ['grace'],
      null,
    )
    expect(ranked[0].chapter).toBe(2)
  })

  it('prefers a row that prints the query as a phrase', () => {
    const ranked = rankHistoricalRows(
      [
        pure({ chapter: 1, text: 'a song about songs and singing' }),
        pure({ chapter: 2, text: 'he says in the Song of Songs' }),
      ],
      ['song', 'songs'],
      'song of songs',
    )
    expect(ranked[0].chapter).toBe(2)
  })

  it('prefers the named writer when the question named more than one', () => {
    const ranked = rankHistoricalRows(
      [
        pure({ author: 'John Chrysostom', chapter: 1 }),
        pure({ author: 'Augustine of Hippo', chapter: 2 }),
      ],
      ['grace'],
      null,
      ['Augustine of Hippo'],
    )
    expect(ranked[0].author).toBe('Augustine of Hippo')
  })
})

describe('church-writer excerpt', () => {
  it('centres on the whole word, not on a substring inside a longer word', () => {
    const text = `${'filler '.repeat(40)}disgrace ${'filler '.repeat(40)}the grace of God`
    const excerpt = historicalExcerpt(text, ['grace'], null)
    expect(excerpt).toContain('grace of God')
    expect(excerpt).not.toContain('disgrace')
  })
})
