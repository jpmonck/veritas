import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  calls: [] as string[],
}))

vi.mock('@/lib/supabase/client', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private inColumn: string | null = null
    private inValues: unknown[] = []
    private from = 0
    private to = 999

    constructor(private readonly table: string) {}

    select(): this {
      state.calls.push(this.table)
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.inColumn = column
      this.inValues = [...values]
      return this
    }

    not(): this {
      return this
    }

    order(): this {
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

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of this.filters) {
        rows = rows.filter((row) => row[column] === value)
      }
      if (this.inColumn !== null) {
        rows = rows.filter((row) => this.inValues.includes(row[this.inColumn as string]))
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

const ARAMAIC_POSITIONS = [1, 3, 4, 6, 7, 8, 16]

function unionRow(position: number): Row {
  const primary = ARAMAIC_POSITIONS.includes(position)
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    occurrence_id: `${primary ? 'a' : 'h'}-${position}`,
    source_table: primary ? 'aramaic_occurrences' : 'hebrew_occurrences',
    origin: primary ? 'primary' : 'backfill',
    passage: 'Ezra 4:9',
    form: `form-${position}`,
    context_window: 'context window text',
    strongs_number: 'H4430',
  }
}

function detail(id: string): Row {
  return {
    id,
    bhsa_clause_domains: ['domain'],
    bhsa_clause_relations: ['relation'],
    bhsa_phrase_functions: ['function'],
  }
}

beforeEach(() => {
  state.rows = {}
  state.calls = []
})

describe('fetchBhsaDiscourseByStrongs Aramaic union', () => {
  it('drives the list from the union and hydrates BHSA by occurrence id', async () => {
    state.rows.aramaic_occurrence_union = Array.from({ length: 17 }, (_, index) =>
      unionRow(index + 1),
    )
    state.rows.aramaic_occurrences = ARAMAIC_POSITIONS.map((position) =>
      detail(`a-${position}`),
    )
    state.rows.hebrew_occurrences = Array.from({ length: 17 }, (_, index) =>
      ARAMAIC_POSITIONS.includes(index + 1) ? { id: `unused-${index + 1}` } : detail(`h-${index + 1}`),
    )

    const { fetchBhsaDiscourseByStrongs } = await import('@/lib/services/bhsa-discourse-service')
    const occurrences = await fetchBhsaDiscourseByStrongs('H4430', { limit: 12 })

    expect(occurrences).toHaveLength(12)
    // One row per position, in verse order. Before the union this list held
    // only the Hebrew table's rows, labelled Hebrew, with the Aramaic rows
    // sliced off and the shared positions duplicated.
    expect(occurrences.map((item) => item.form)).toEqual(
      Array.from({ length: 12 }, (_, index) => `form-${index + 1}`),
    )
    expect(new Set(occurrences.map((item) => item.id)).size).toBe(12)

    expect(occurrences[0]).toMatchObject({ origin: 'primary', language: 'aramaic' })
    expect(occurrences[1]).toMatchObject({ origin: 'backfill', language: 'hebrew' })
    // The word list is the canonical view; the source tables are only read to
    // hydrate the BHSA columns the view does not expose.
    expect(state.calls).toContain('aramaic_occurrence_union')
  })
})
