import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
}))

vi.mock('@supabase/supabase-js', () => {
  const NOT_NULL = Symbol('not-null')

  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private limitCount: number | null = null

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(column: string, operator: string, value: unknown): this {
      if (operator === 'is' && value === null) this.filters.push([column, NOT_NULL])
      return this
    }

    order(): this {
      return this
    }

    limit(count: number): this {
      this.limitCount = count
      return this
    }

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of this.filters) {
        rows = rows.filter((row) =>
          value === NOT_NULL ? row[column] !== null && row[column] !== undefined : row[column] === value,
        )
      }
      if (this.limitCount !== null) rows = rows.slice(0, this.limitCount)
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

const HEBREW_FORMS = Array.from({ length: 17 }, (_, index) => `form-${index + 1}`)
const ARAMAIC_POSITIONS = [1, 3, 4, 6, 7, 8, 16]

function hebrewRow(position: number): Row {
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: HEBREW_FORMS[position - 1],
    hebrew_words: {
      lemma: `lemma-h${position}`,
      transliteration: `translit-h${position}`,
      strongs_number: `H${7300 + position}`,
      definition: `Hebrew gloss ${position}`,
      part_of_speech: 'noun',
      semantic_domain: ['domain-h'],
      cognates: [],
    },
  }
}

function aramaicRow(position: number): Row {
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: HEBREW_FORMS[position - 1],
    aramaic_words: {
      lemma: `lemma-a${position}`,
      transliteration: `translit-a${position}`,
      strongs_number: `H${7600 + position}`,
      definition: `Aramaic gloss ${position}`,
      part_of_speech: 'noun',
      semantic_domain: ['domain-a'],
      cognates: [],
    },
  }
}

beforeEach(() => {
  state.rows = {}
})

describe('getOriginalLanguageData Aramaic union', () => {
  it('returns all 17 positioned Ezra 4:9 words, not the table\'s 7', async () => {
    state.rows.aramaic_occurrences = ARAMAIC_POSITIONS.map(aramaicRow)
    state.rows.hebrew_occurrences = HEBREW_FORMS.map((_, index) => hebrewRow(index + 1))

    const { BibleDataService } = await import('@/lib/services/bible-data-service')
    const service = Object.create(BibleDataService.prototype) as InstanceType<typeof BibleDataService>
    const reading = await (
      service as unknown as {
        fetchFromDatabase: (reference: string) => Promise<{ words: Array<Record<string, unknown>> } | null>
      }
    ).fetchFromDatabase('Ezra 4:9')
    const words = reading?.words ?? null

    expect(words).not.toBeNull()
    expect(words).toHaveLength(17)
    // Positions are the stored word_index, never an array index.
    expect(words?.map((word) => word.position)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
    ])
    expect(words?.map((word) => word.word)).toEqual(HEBREW_FORMS)
    expect(words?.every((word) => word.originalLanguage === 'aramaic')).toBe(true)
  })

  it('resolves a backfilled word against hebrew_words and keeps the Aramaic row at a shared position', async () => {
    state.rows.aramaic_occurrences = ARAMAIC_POSITIONS.map(aramaicRow)
    state.rows.hebrew_occurrences = HEBREW_FORMS.map((_, index) => hebrewRow(index + 1))

    const { BibleDataService } = await import('@/lib/services/bible-data-service')
    const service = Object.create(BibleDataService.prototype) as InstanceType<typeof BibleDataService>
    const reading = await (
      service as unknown as {
        fetchFromDatabase: (reference: string) => Promise<{ words: Array<Record<string, unknown>> } | null>
      }
    ).fetchFromDatabase('Ezra 4:9')
    const words = reading?.words ?? null

    expect(words?.[1]).toMatchObject({
      word: HEBREW_FORMS[1],
      lemma: 'lemma-h2',
      strongsNumber: 'H7302',
      definition: 'Hebrew gloss 2',
      position: 2,
      originalLanguage: 'aramaic',
    })
    expect(words?.[0]).toMatchObject({
      word: HEBREW_FORMS[0],
      lemma: 'lemma-a1',
      strongsNumber: 'H7601',
      definition: 'Aramaic gloss 1',
      position: 1,
      originalLanguage: 'aramaic',
    })
  })
})
