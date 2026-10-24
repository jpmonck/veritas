import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
}))

vi.mock('@/lib/supabase/client', () => {
  class FakeQuery {
    private limitCount: number | null = null

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(): this {
      return this
    }

    neq(): this {
      return this
    }

    not(): this {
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
      const rows = [...(state.rows[this.table] ?? [])]
      const data = this.limitCount === null ? rows : rows.slice(0, this.limitCount)
      return Promise.resolve({ data, error: null }).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

const ARAMAIC_POSITIONS = [1, 3, 4, 6, 7, 8, 16]

function occurrence(id: string, position: number | null): Row {
  return {
    id,
    passage: 'Ezra 4:9',
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: position === null ? 'legacy' : `form-${position}`,
    context_window: 'context window text',
    bhsa_clause_domains: ['domain'],
    bhsa_clause_relations: ['relation'],
    bhsa_phrase_functions: ['function'],
    hebrew_words: { strongs_number: 'H4430' },
    aramaic_words: { strongs_number: 'H4430' },
  }
}

beforeEach(() => {
  state.rows = {}
})

describe('fetchBhsaDiscourseByStrongs Aramaic union', () => {
  it('merges by verse position, labels the origin, and drops duplicates', async () => {
    state.rows.hebrew_occurrences = Array.from({ length: 17 }, (_, index) =>
      occurrence(`h${index + 1}`, index + 1),
    )
    state.rows.aramaic_occurrences = [
      ...ARAMAIC_POSITIONS.map((position) => occurrence(`a${position}`, position)),
      // Legacy unpositioned duplicate; the union must drop it.
      occurrence('legacy', null),
    ]

    const { fetchBhsaDiscourseByStrongs } = await import('@/lib/services/bhsa-discourse-service')
    const occurrences = await fetchBhsaDiscourseByStrongs('H4430', { limit: 12 })

    expect(occurrences).toHaveLength(12)
    // One row per position, in verse order. Before the union this list held
    // only the Hebrew table's rows, labelled Hebrew, with the Aramaic rows
    // sliced off and the shared positions duplicated.
    expect(occurrences.map((item) => item.form)).toEqual(
      Array.from({ length: 12 }, (_, index) => `form-${index + 1}`),
    )
    expect(occurrences.filter((item) => item.form === 'legacy')).toHaveLength(0)
    expect(new Set(occurrences.map((item) => item.id)).size).toBe(12)

    expect(occurrences[0]).toMatchObject({ origin: 'primary', language: 'aramaic' })
    expect(occurrences[1]).toMatchObject({ origin: 'backfill', language: 'hebrew' })
  })
})
