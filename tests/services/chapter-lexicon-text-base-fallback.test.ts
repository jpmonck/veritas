import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  missingTextBase: false,
  selects: [] as string[],
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private columns = ''
    private from = 0
    private to = 999

    constructor(private readonly table: string) {}

    select(columns = ''): this {
      this.columns = columns
      state.selects.push(columns)
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(): this {
      return this
    }

    range(from: number, to: number): this {
      this.from = from
      this.to = to
      return this
    }

    returns(): this {
      return this
    }

    then<TResult1 = { data: Row[] | null; error: unknown }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[] | null; error: unknown }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      if (state.missingTextBase && /\btext_base\b/.test(this.columns)) {
        return Promise.resolve({
          data: null,
          error: {
            code: '42703',
            message: 'column greek_occurrences.text_base does not exist',
          },
        }).then(onfulfilled, onrejected)
      }
      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of this.filters) {
        rows = rows.filter((row) => row[column] === value)
      }
      return Promise.resolve({ data: rows.slice(this.from, this.to + 1), error: null }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

function greekRow(verse: number, position: number, form: string, textBase?: 'na' | 'tr'): Row {
  return {
    book: 'John',
    chapter: 1,
    verse,
    position,
    form,
    context_window: `${form} ἀρχῇ ἦν ὁ λόγος`,
    ...(textBase ? { text_base: textBase } : {}),
    greek_words: {
      lemma: form,
      transliteration: 'en',
      phonetic: '',
      strongs_number: `G${1000 + position}`,
      definition: `gloss ${form}`,
    },
  }
}

beforeEach(() => {
  state.rows = {}
  state.missingTextBase = false
  state.selects = []
  vi.resetModules()
})

describe('getChapterLexicon on a database without text_base', () => {
  it('still renders a Greek chapter instead of returning zero rows', async () => {
    state.missingTextBase = true
    state.rows.greek_occurrences = [
      greekRow(1, 1, 'Ἐν'),
      greekRow(1, 2, 'ἀρχῇ'),
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('John', 1)

    expect(chapter?.verses).toHaveLength(1)
    expect(chapter?.verses[0]?.ordered).toBe(true)
    expect(chapter?.verses[0]?.words.map((word) => word.form)).toEqual(['Ἐν', 'ἀρχῇ'])
    // Pre-migration rows are `na`: the column default never existed, and every
    // row was served as critical text before it did.
    expect(chapter?.verses[0]?.textBase).toBe('na')
  })

  it('pays the failed round-trip once per client, not once per chapter', async () => {
    state.missingTextBase = true
    state.rows.greek_occurrences = [greekRow(1, 1, 'Ἐν')]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    await getChapterLexicon('John', 1)
    await getChapterLexicon('John', 2)

    expect(state.selects.filter((columns) => columns.includes('text_base'))).toHaveLength(1)
  })
})

describe('getChapterLexicon once text_base exists', () => {
  it('serves TR rows as tr, never relabelled as na', async () => {
    state.rows.greek_occurrences = [greekRow(1, 1, 'Καὶ', 'tr')]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('John', 1)

    expect(chapter?.verses[0]?.textBase).toBe('tr')
    expect(chapter?.verses[0]?.words[0]?.textBase).toBe('tr')
  })
})
