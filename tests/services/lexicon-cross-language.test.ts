import { beforeEach, describe, expect, it, vi } from 'vitest'

import corpus from '../fixtures/lexicon-search-corpus.json'
import { lexiconEntryHref } from '@/lib/seo/lexicon-href'

/**
 * One search box, four lexica.
 *
 * The defect this pins: the search was scoped to the selected language and
 * defaulted to Greek, so `Laudem` returned nothing until the reader first
 * switched a dropdown to Latin. The fix searches every language the typed
 * query can belong to, ranks the selected language first, and labels each
 * group with the language it came from. The corpora stay separate: Greek and
 * Hebrew are Strong's-numbered, Aramaic is filed under the Hebrew numbers, and
 * Latin has no number at all.
 *
 * The Latin records are the committed Clementine file, so this suite is not a
 * mock of the answer that matters — `L11326 laudem` is the same row the entry
 * page serves.
 */

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  tables: {
    hebrew_words: [] as Row[],
    greek_words: [] as Row[],
    aramaic_words: [] as Row[],
    hebrew_occurrences: [] as Row[],
    greek_occurrences: [] as Row[],
    aramaic_occurrences: [] as Row[],
  } as Record<string, Row[]>,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly eqs: Array<[string, unknown]> = []
    private readonly ins: Array<[string, unknown[]]> = []
    private readonly likes: Array<[string, string]> = []
    private readonly notNull: string[] = []
    private limitN: number | null = null
    private rangeBounds: [number, number] | null = null

    constructor(private readonly table: string) {}

    select(): this {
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

    eq(column: string, value: unknown): this {
      this.eqs.push([column, value])
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.ins.push([column, [...values]])
      return this
    }

    like(column: string, pattern: string): this {
      this.likes.push([column, pattern])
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

    not(column: string): this {
      this.notNull.push(column)
      return this
    }

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      let rows = [...(state.tables[this.table] ?? [])]
      for (const [column, value] of this.eqs) rows = rows.filter((row) => row[column] === value)
      for (const [column, values] of this.ins) rows = rows.filter((row) => values.includes(row[column]))
      for (const [column, pattern] of this.likes) {
        const needle = pattern.replace(/%/g, '')
        rows = rows.filter(
          (row) => typeof row[column] === 'string' && (row[column] as string).includes(needle),
        )
      }
      for (const column of this.notNull) rows = rows.filter((row) => row[column] != null)
      if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
      if (this.limitN !== null) rows = rows.slice(0, this.limitN)
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

function loadCorpus(): void {
  state.tables.hebrew_words = corpus.hebrew_words as Row[]
  state.tables.greek_words = corpus.greek_words as Row[]
  state.tables.hebrew_occurrences = corpus.hebrew_occurrences as Row[]
  state.tables.greek_occurrences = []
  state.tables.aramaic_words = []
  state.tables.aramaic_occurrences = []
}

beforeEach(loadCorpus)

async function across(q: string, preferred: 'greek' | 'hebrew' | 'latin' = 'greek') {
  const { searchLexiconAcrossLanguages } = await import('@/lib/services/lexicon-cross-language')
  return searchLexiconAcrossLanguages({ preferred, q })
}

describe('the script rule only removes impossible reads', () => {
  it('reads the script the query is written in', async () => {
    const { lexiconQueryScript } = await import('@/lib/services/lexicon-cross-language')
    expect(lexiconQueryScript('λόγος')).toBe('greek')
    expect(lexiconQueryScript('שלום')).toBe('hebrew')
    expect(lexiconQueryScript('Laudem')).toBe('latin')
    expect(lexiconQueryScript('7225')).toBe('other')
    expect(lexiconQueryScript('a')).toBe('other')
    expect(lexiconQueryScript('λόγος שלום')).toBe('mixed')
  })

  it('keeps the selected language first and drops languages the script cannot reach', async () => {
    const { candidateSearchLanguages } = await import('@/lib/services/lexicon-cross-language')
    expect(candidateSearchLanguages('greek', 'λόγος')).toEqual(['greek'])
    expect(candidateSearchLanguages('greek', 'שלום')).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(candidateSearchLanguages('greek', 'Laudem')).toEqual([
      'greek',
      'hebrew',
      'aramaic',
      'latin',
    ])
    // A Strong's-lettered number names one numbering; a bare numeral names a
    // number in every numbering, so all three numbered corpora are read —
    // unless the selection is Latin, which has no Strong's numbers at all.
    expect(candidateSearchLanguages('greek', 'H7225')).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(candidateSearchLanguages('greek', 'G3056')).toEqual(['greek'])
    expect(candidateSearchLanguages('greek', 'L11326')).toEqual(['greek', 'latin'])
    expect(candidateSearchLanguages('greek', '7225')).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(candidateSearchLanguages('hebrew', '7225')).toEqual(['hebrew', 'greek', 'aramaic'])
    expect(candidateSearchLanguages('latin', '7225')).toEqual(['greek', 'hebrew', 'aramaic'])
  })
})

describe('Laudem while Greek is selected (the reported defect)', () => {
  it('finds the Latin form, says the Greek selection missed, and links the Latin path', async () => {
    const outcome = await across('Laudem')

    expect(outcome.groups[0].language).toBe('greek')
    expect(outcome.groups[0].words).toEqual([])
    expect(outcome.crossLanguage).toBe(true)
    expect(outcome.searched).toEqual(['greek', 'hebrew', 'aramaic', 'latin'])
    expect(outcome.failed).toEqual([])

    const latin = outcome.groups.find((group) => group.language === 'latin')
    expect(latin, 'Latin was never read').toBeTruthy()
    expect(latin!.words.length).toBeGreaterThan(0)
    expect(latin!.words[0].strongsNumber).toBe('L11326')
    expect(latin!.words[0].lemma).toBe('laudem')
    expect(latin!.words.map((word) => word.strongsNumber)).toContain('L11326')

    // Every result is labelled with its own language and links the entry
    // path the reader's own language uses.
    for (const word of latin!.words) {
      expect(word.language).toBe('latin')
      const href = lexiconEntryHref(word.strongsNumber, word.language)
      expect(href).toMatch(/^\/lexicon\/L\d+$/)
      expect(href).not.toContain('?')
      expect(href).not.toContain('/aramaic/')
    }

    // The other three languages were read and matched nothing: the notice the
    // reader sees ("No Greek entry matched") is a measured statement.
    for (const language of ['hebrew', 'aramaic'] as const) {
      expect(outcome.groups.find((group) => group.language === language)?.words).toEqual([])
    }
  })
})

describe('a word that only one language answers', () => {
  it('still returns the Greek result and does not regress it', async () => {
    const outcome = await across('logos')
    expect(outcome.groups[0].language).toBe('greek')
    expect(outcome.groups[0].words[0].strongsNumber).toBe('G3056')
    expect(outcome.crossLanguage).toBe(false)
    // Latin is deferred when the Strong's lexica answer, so it is not read.
    expect(outcome.searched).not.toContain('latin')
  })

  it('groups a match in another language under its own heading', async () => {
    const outcome = await across('love')
    expect(outcome.groups[0].language).toBe('greek')
    expect(outcome.groups[0].words[0].strongsNumber).toBe('G26')
    expect(outcome.crossLanguage).toBe(true)

    const hebrew = outcome.groups.find((group) => group.language === 'hebrew')
    expect(hebrew, 'Hebrew was never read').toBeTruthy()
    expect(hebrew!.words.length).toBeGreaterThan(0)
    expect(hebrew!.words.length).toBeLessThanOrEqual(10)
    for (const word of hebrew!.words) {
      expect(word.language).toBe('hebrew')
      expect(lexiconEntryHref(word.strongsNumber, word.language)).toMatch(/^\/lexicon\/H\d+$/)
    }
  })

  it('returns an empty result, not an error, when nothing matches anywhere', async () => {
    const outcome = await across('zzzzq')
    expect(outcome.groups.every((group) => group.words.length === 0)).toBe(true)
    expect(outcome.crossLanguage).toBe(false)
    expect(outcome.failed).toEqual([])
    expect(outcome.error).toBeUndefined()
  })
})

describe('GET /api/lexicon', () => {
  async function request(query: string) {
    const { NextRequest } = await import('next/server')
    const { GET } = await import('@/app/api/lexicon/route')
    return GET(new NextRequest(`http://localhost/api/lexicon?${query}`))
  }

  it('serves Laudem from the default (Greek) selection', async () => {
    const response = await request('q=Laudem')
    expect(response.status).toBe(200)
    const body = await response.json()

    expect(body.success).toBe(true)
    expect(body.language).toBe('greek')
    // `words` stays the selected language's page, so a caller that reads one
    // language is never handed a mixed list.
    expect(body.words).toEqual([])
    expect(body.crossLanguage).toBe(true)
    const latin = (body.groups as Array<{ language: string; words: Array<{ strongsNumber: string; language: string }> }>)
      .find((group) => group.language === 'latin')
    expect(latin).toBeTruthy()
    expect(latin!.words.map((word) => word.strongsNumber)).toContain('L11326')
    expect(latin!.words.every((word) => word.language === 'latin')).toBe(true)
  })

  it('returns the Greek match for a Greek query', async () => {
    const response = await request('language=greek&q=logos')
    const body = await response.json()
    expect(body.words[0].strongsNumber).toBe('G3056')
    expect(body.groups[0].language).toBe('greek')
  })

  it('keeps a letter window per-language: no groups, one language', async () => {
    const response = await request('language=latin&letter=l')
    const body = await response.json()
    expect(Array.isArray(body.words)).toBe(true)
    expect(body.words.length).toBeGreaterThan(0)
    expect(body.groups).toBeUndefined()
    expect(body.words.every((word: { language: string }) => word.language === 'latin')).toBe(true)
    for (const word of body.words as Array<{ strongsNumber: string; language: string }>) {
      expect(lexiconEntryHref(word.strongsNumber, word.language)).not.toContain('?')
    }
  })

  it('keeps the Greek letter window Greek', async () => {
    const response = await request('language=greek&letter=B')
    const body = await response.json()
    expect(body.groups).toBeUndefined()
    expect(body.words.every((word: { language: string }) => word.language === 'greek')).toBe(true)
  })

  it('rejects a language the lexicon does not have', async () => {
    const response = await request('language=klingon&q=love')
    expect(response.status).toBe(400)
  })
})
