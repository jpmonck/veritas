import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The cold catalogue read.
 *
 * A fresh instance pays this read before any ranking happens; a warm one takes
 * ~13 ms of CPU (Greek). The read used to be one page after another and each
 * page carried every physical column, most of which `mapEntry` never reads.
 * These tests pin the two properties that cut it:
 *
 *  · the first page asks PostgREST for the table total, and the rest are read
 *    concurrently, then concatenated in page order;
 *  · the select names only the columns `mapEntry` reads.
 *
 * They also pin the fallbacks: no count, or one failed page, must re-read
 * sequentially rather than publish a list built from a partial batch.
 */

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: [] as Row[],
  reads: [] as Array<{ columns: string; range: [number, number] | null; count: string | null }>,
  readCount: 0,
  failReadIndexes: [] as number[],
  inFlight: 0,
  maxInFlight: 0,
  delays: new Map<number, number>(),
  supplyCount: true,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private columns = ''
    private count: string | null = null
    private head = false
    private rangeBounds: [number, number] | null = null
    private limitN: number | null = null
    private readonly eqs: Array<[string, unknown]> = []

    constructor(private readonly table: string) {}

    select(columns?: string, options?: { count?: string; head?: boolean }): this {
      this.columns = columns ?? ''
      this.count = options?.count ?? null
      this.head = options?.head === true
      return this
    }

    order(): this {
      return this
    }

    range(from: number, to: number): this {
      this.rangeBounds = [from, to]
      return this
    }

    limit(count: number): this {
      this.limitN = count
      return this
    }

    not(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.eqs.push([column, value])
      return this
    }

    in(): this {
      return this
    }

    like(): this {
      return this
    }

    ilike(): this {
      return this
    }

    or(): this {
      return this
    }

    contains(): this {
      return this
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      state.readCount += 1
      const readIndex = state.readCount
      const from = this.rangeBounds?.[0] ?? 0
      state.reads.push({ columns: this.columns, range: this.rangeBounds, count: this.count })
      state.inFlight += 1
      state.maxInFlight = Math.max(state.maxInFlight, state.inFlight)
      const delay = state.delays.get(from) ?? 0
      const isWordTable = ['greek_words', 'hebrew_words', 'aramaic_words'].includes(this.table)
      const result = new Promise((resolve) => {
        setTimeout(() => {
          state.inFlight -= 1
          if (state.failReadIndexes.includes(readIndex)) {
            resolve({ data: null, error: { message: 'page unavailable' }, count: null })
            return
          }
          let rows = isWordTable ? [...state.rows] : []
          for (const [column, value] of this.eqs) {
            rows = rows.filter((entry) => entry[column] === value)
          }
          const total = rows.length
          if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
          if (this.limitN !== null) rows = rows.slice(0, this.limitN)
          resolve({
            data: this.head ? null : rows,
            error: null,
            count: this.count === 'exact' && state.supplyCount ? total : null,
          })
        }, delay)
      })
      return result.then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

function row(index: number): Row {
  return {
    id: `w-G${index}`,
    strongs_number: `G${index}`,
    lemma: `λεξις${index}`,
    transliteration: `lexis${index}`,
    phonetic: `lek-sis${index}`,
    definition: `definition ${index}`,
    part_of_speech: 'noun',
    frequency: index,
    semantic_domain: ['domain'],
    gender: 'masculine',
    grammatical_case: 'nominative',
    grammatical_number: 'singular',
  }
}

async function loadGreek() {
  vi.resetModules()
  const mod = await import('@/lib/services/lexicon-catalog')
  return mod.loadCatalogForPhrase('greek')
}

beforeEach(() => {
  state.rows = Array.from({ length: 2500 }, (_, index) => row(index + 1))
  state.reads = []
  state.readCount = 0
  state.failReadIndexes = []
  state.inFlight = 0
  state.maxInFlight = 0
  state.delays = new Map()
  state.supplyCount = true
})

describe('the cold catalogue read', () => {
  it('reads the first page with a count, then the rest concurrently, in page order', async () => {
    state.delays.set(1000, 25)
    state.delays.set(2000, 5)

    const words = await loadGreek()

    expect(words.map((word) => word.strongsNumber)).toEqual(
      state.rows.map((entry) => entry.strongs_number),
    )
    expect(words).toHaveLength(2500)
    expect(state.reads).toHaveLength(3)
    expect(state.reads[0].count).toBe('exact')
    expect(state.reads.slice(1).every((read) => read.count === null)).toBe(true)
    expect(state.reads.map((read) => read.range)).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ])
    // Two pages were in flight at once: the second page's delay does not
    // serialise the third.
    expect(state.maxInFlight).toBe(2)
  })

  it('asks for only the columns it maps, and keeps the semantic domain', async () => {
    const words = await loadGreek()

    const mapped = [
      'strongs_number',
      'lemma',
      'transliteration',
      'phonetic',
      'definition',
      'part_of_speech',
      'frequency',
      'semantic_domain',
    ]
    for (const read of state.reads) {
      for (const column of mapped) expect(read.columns).toContain(column)
      expect(read.columns).not.toMatch(
        /\b(id|cognates|gender|grammatical_case|grammatical_number|tense|voice|mood|person|state|stem|conjugation|usage_context)\b/,
      )
    }
    expect(words[0].semanticDomain).toEqual(['domain'])
  })

  it('falls back to the sequential read when one parallel page fails', async () => {
    // The failing page fails on both the full select and the BASIC_SELECT
    // retry, which is the only way `selectWords` propagates an error.
    state.failReadIndexes = [3, 4]

    const words = await loadGreek()

    expect(words).toHaveLength(2500)
    // 4 reads for the parallel attempt (the failed page retried once) plus 3
    // for the sequential re-read.
    expect(state.reads).toHaveLength(7)
    expect(state.reads.slice(4).map((read) => read.range)).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ])
    expect(state.reads.slice(4).every((read) => read.count === null)).toBe(true)
  })

  it('falls back to the sequential read when the server returns no count', async () => {
    state.supplyCount = false

    const words = await loadGreek()

    expect(words).toHaveLength(2500)
    expect(state.reads.map((read) => read.range?.[0])).toEqual([0, 0, 1000, 2000])
  })

  it('reads an empty catalogue once and does not retry it', async () => {
    state.rows = []

    const words = await loadGreek()

    expect(words).toEqual([])
    expect(state.reads).toHaveLength(1)
  })

  it('keeps the grammar columns for the entry page while cataloguing narrow', async () => {
    vi.resetModules()
    const mod = await import('@/lib/services/lexicon-catalog')

    await mod.loadCatalogForPhrase('greek')
    const detail = await mod.getLexiconEntry('G1')

    expect(detail).not.toBeNull()
    expect(detail!.grammar.map((item) => item.label)).toEqual(
      expect.arrayContaining(['Gender', 'Case']),
    )
    const entryRead = state.reads.find((read) => read.columns.includes('gender'))
    expect(entryRead?.columns).toContain('id')
    expect(entryRead?.columns).toContain('grammatical_case')
    // The catalogue read still names only what `mapEntry` reads.
    const catalogRead = state.reads.find((read) => read.range?.[0] === 0)
    expect(catalogRead?.columns).not.toContain('gender')
  })
})
