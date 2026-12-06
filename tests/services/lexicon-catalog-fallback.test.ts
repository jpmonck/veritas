import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The lexicon catalogue's failure paths.
 *
 * Two defects lived here, and both made a failed read look like a successful
 * one:
 *
 *  · the retry after a failed select used a flat `BASIC_SELECT` that omitted
 *    `phonetic` (read by `mapEntry` and used for ranking) and
 *    `semantic_domain` (also read by `mapEntry`), so an entry served from the
 *    fallback silently lost both instead of failing;
 *  · the sequential catalogue read returned the rows it had collected when a
 *    mid-loop page failed, and `loadCatalog` cached that short list for ten
 *    minutes, so every caller believed a truncated catalogue was complete.
 *
 * These tests make PostgREST project a row to the columns actually requested,
 * as the real endpoint does. That is what lets the first defect reproduce: a
 * fallback select that does not name `phonetic` cannot return a row with one.
 */

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  reads: [] as Array<{ table: string; columns: string; from: number; count: string | null }>,
  /** Reads that fail once, keyed by table, before the retry succeeds. */
  failOnce: {} as Record<string, number>,
  /** Every read of this table at or past this offset fails, including retries. */
  failFrom: {} as Record<string, number>,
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
      return this.run().then(onfulfilled, onrejected)
    }

    private async run(): Promise<unknown> {
      const from = this.rangeBounds?.[0] ?? 0
      state.reads.push({ table: this.table, columns: this.columns, from, count: this.count })

      const alwaysFailsAt = state.failFrom[this.table]
      if (alwaysFailsAt !== undefined && from >= alwaysFailsAt) {
        return { data: null, error: { message: 'page unavailable' }, count: null }
      }

      const once = state.failOnce[this.table] ?? 0
      if (once > 0) {
        state.failOnce[this.table] = once - 1
        return { data: null, error: { message: 'transient read failure' }, count: null }
      }

      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of this.eqs) {
        rows = rows.filter((entry) => entry[column] === value)
      }
      const total = rows.length
      if (this.head) {
        return { data: null, error: null, count: this.count === 'exact' ? total : null }
      }
      if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
      if (this.limitN !== null) rows = rows.slice(0, this.limitN)

      // PostgREST returns only the requested columns. Projecting here is what
      // makes a missing column in the fallback select observable as an absent
      // field rather than as a populated one the database never sent.
      const columns = this.columns
        .split(',')
        .map((column) => column.trim())
        .filter(Boolean)
      const data = rows.map((entry) =>
        Object.fromEntries(
          columns
            .filter((column) => Object.prototype.hasOwnProperty.call(entry, column))
            .map((column) => [column, entry[column]]),
        ),
      )
      return { data, error: null, count: this.count === 'exact' ? total : null }
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

function greekRow(index: number): Row {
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
    tense: 'present',
    voice: 'active',
    mood: 'indicative',
    person: 'third',
    cognates: ['λόγος'],
  }
}

function hebrewRow(index: number): Row {
  return {
    id: `w-H${index}`,
    strongs_number: `H${index}`,
    lemma: `דבר${index}`,
    transliteration: `davar${index}`,
    phonetic: `da-var${index}`,
    definition: `definition ${index}`,
    part_of_speech: 'noun',
    frequency: index,
    semantic_domain: ['covenant'],
    gender: 'masculine',
    grammatical_number: 'singular',
    state: 'absolute',
    stem: 'qal',
    conjugation: 'perfect',
    cognates: ['דָּבָר'],
  }
}

function aramaicRow(index: number): Row {
  return {
    id: `w-A${index}`,
    strongs_number: `H${index}`,
    lemma: `מִלָּה${index}`,
    transliteration: `millah${index}`,
    phonetic: `mil-lah${index}`,
    definition: `definition ${index}`,
    part_of_speech: 'noun',
    frequency: index,
    // The live table has this column, but the Aramaic projection deliberately
    // does not select it; the entry page reads `usage_context` instead.
    semantic_domain: ['movement'],
    usage_context: 'Daniel',
  }
}

async function freshCatalogModule() {
  vi.resetModules()
  return import('@/lib/services/lexicon-catalog')
}

beforeEach(() => {
  state.rows = {}
  state.reads = []
  state.failOnce = {}
  state.failFrom = {}
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('the lexicon catalogue fallback', () => {
  it('keeps phonetic and semantic domain when the Greek catalogue select errors', async () => {
    state.rows.greek_words = [greekRow(1), greekRow(2)]
    state.failOnce.greek_words = 1
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const words = await mod.loadCatalogForPhrase('greek')

    expect(words).toHaveLength(2)
    expect(words[0].phonetic).toBe('lek-sis1')
    expect(words[0].semanticDomain).toEqual(['domain'])
    const reads = state.reads.filter((read) => read.table === 'greek_words')
    expect(reads).toHaveLength(2)
    // The retry is the same per-language complete select, not a narrower one.
    expect(reads[1].columns).toBe(reads[0].columns)
    expect(reads[1].columns).toContain('phonetic')
    expect(reads[1].columns).toContain('semantic_domain')
    expect(warn).toHaveBeenCalled()
  })

  it('keeps phonetic and semantic domain when the Hebrew catalogue select errors', async () => {
    state.rows.hebrew_words = [hebrewRow(1)]
    state.failOnce.hebrew_words = 1
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const words = await mod.loadCatalogForPhrase('hebrew')

    expect(words).toHaveLength(1)
    expect(words[0].phonetic).toBe('da-var1')
    expect(words[0].semanticDomain).toEqual(['covenant'])
    const reads = state.reads.filter((read) => read.table === 'hebrew_words')
    expect(reads[1].columns).toBe(reads[0].columns)
  })

  it('keeps phonetic for Aramaic, whose projection does not read semantic_domain', async () => {
    state.rows.aramaic_words = [aramaicRow(1)]
    state.failOnce.aramaic_words = 1
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const words = await mod.loadCatalogForHeardWord('aramaic')

    expect(words).toHaveLength(1)
    expect(words[0].phonetic).toBe('mil-lah1')
    const reads = state.reads.filter((read) => read.table === 'aramaic_words')
    expect(reads[1].columns).toBe(reads[0].columns)
    expect(reads[1].columns).toContain('phonetic')
  })

  it('keeps the grammar and cognates when the entry-page select errors', async () => {
    state.rows.greek_words = [greekRow(1)]
    state.rows.greek_occurrences = []
    state.failOnce.greek_words = 1
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const detail = await mod.getLexiconEntry('G1')

    expect(detail).not.toBeNull()
    expect(detail!.phonetic).toBe('lek-sis1')
    expect(detail!.semanticDomain).toEqual(['domain'])
    expect(detail!.grammar.map((item) => item.label)).toEqual(
      expect.arrayContaining(['Gender', 'Case']),
    )
    expect(detail!.cognates).toEqual(['λόγος'])
    const reads = state.reads.filter((read) => read.table === 'greek_words')
    expect(reads[1].columns).toBe(reads[0].columns)
  })
})

describe('the sequential catalogue read', () => {
  it('fails instead of returning a catalogue shorter than the table', async () => {
    state.rows.greek_words = Array.from({ length: 2500 }, (_, index) => greekRow(index + 1))
    state.failFrom.greek_words = 1000
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    await expect(mod.loadCatalogForPhrase('greek')).rejects.toThrow(
      /lexicon catalogue could not be read/i,
    )

    // Nothing was cached: a second call reads again and fails again, rather
    // than serving the 1,000 rows read before the failure.
    const readsAfterFirst = state.reads.length
    await expect(mod.loadCatalogForPhrase('greek')).rejects.toThrow(
      /lexicon catalogue could not be read/i,
    )
    expect(state.reads.length).toBeGreaterThan(readsAfterFirst)
  })

  it('reports the failure through the search result instead of a short list', async () => {
    state.rows.greek_words = Array.from({ length: 2500 }, (_, index) => greekRow(index + 1))
    state.failFrom.greek_words = 1000
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const result = await mod.searchLexiconCatalog({ language: 'greek', q: 'lexis' })

    expect(result.words).toEqual([])
    expect(result.error).toMatch(/lexicon catalogue could not be read/i)
  })

  it('still answers a bare numeral exactly when the catalogue is unreadable', async () => {
    state.rows.greek_words = Array.from({ length: 2500 }, (_, index) => greekRow(index + 1))
    state.failFrom.greek_words = 1000
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    const result = await mod.searchLexiconCatalog({ language: 'greek', q: '430' })

    expect(result.error).toBeUndefined()
    expect(result.words.map((word) => word.strongsNumber)).toEqual(['G430'])
  })

  it('reports an unreadable catalogue as unavailable to the heard-word surface', async () => {
    state.rows.hebrew_words = Array.from({ length: 2500 }, (_, index) => hebrewRow(index + 1))
    state.failFrom.hebrew_words = 1000
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const mod = await freshCatalogModule()

    expect(await mod.loadCatalogForHeardWord('hebrew')).toEqual([])
  })
})

describe('the empty catalogue', () => {
  it('is a successful empty read, not a failure', async () => {
    state.rows.greek_words = []
    const mod = await freshCatalogModule()

    expect(await mod.loadCatalogForPhrase('greek')).toEqual([])
    expect(state.reads).toHaveLength(1)
  })
})
