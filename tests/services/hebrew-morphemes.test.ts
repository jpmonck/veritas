import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: [] as Row[],
  queries: [] as Array<{ table: string; columns: string; ids: unknown[] }>,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private inColumn: string | null = null
    private inValues: unknown[] = []
    private columns = ''

    constructor(private readonly table: string) {}

    select(columns = ''): this {
      this.columns = columns
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.inColumn = column
      this.inValues = [...values]
      return this
    }

    order(): this {
      return this
    }

    returns(): this {
      return this
    }

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      state.queries.push({ table: this.table, columns: this.columns, ids: this.inValues })
      let rows = [...state.rows]
      for (const [column, value] of this.filters) {
        rows = rows.filter((row) => row[column] === value)
      }
      if (this.inColumn !== null) {
        rows = rows.filter((row) => this.inValues.includes(row[this.inColumn as string]))
      }
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

function morpheme(overrides: Row = {}): Row {
  return {
    occurrence_id: 'occ-1',
    morpheme_index: 1,
    surface: 'בְּ',
    morph_code: 'HR',
    role: 'preposition',
    candidate_strongs: 'H9003',
    state: 'linked',
    hebrew_words: {
      strongs_number: 'H9003',
      lemma: 'בְּ',
      definition: 'in, at, by',
    },
    ...overrides,
  }
}

async function service() {
  const { fetchMorphemesForOccurrences } = await import('@/lib/services/hebrew-morphemes')
  const { createClient } = await import('@supabase/supabase-js')
  return { fetchMorphemesForOccurrences, client: createClient('http://127.0.0.1:1', 'test-key') }
}

beforeEach(() => {
  state.rows = []
  state.queries = []
})

describe('fetchMorphemesForOccurrences', () => {
  it('reads many occurrences in one batched query, never one per word', async () => {
    state.rows = [
      morpheme({ occurrence_id: 'occ-1' }),
      morpheme({ occurrence_id: 'occ-2', morpheme_index: 1, surface: 'לִ' }),
      morpheme({ occurrence_id: 'occ-3', morpheme_index: 1, surface: 'וְ' }),
      // A duplicate id must not create a second query.
      morpheme({ occurrence_id: 'occ-1', morpheme_index: 2, surface: 'י' }),
    ]

    const { fetchMorphemesForOccurrences, client } = await service()
    const grouped = await fetchMorphemesForOccurrences(client, ['occ-1', 'occ-2', 'occ-3', 'occ-1'])

    expect(grouped.size).toBe(3)
    expect(state.queries).toHaveLength(1)
    expect(state.queries[0]?.table).toBe('hebrew_occurrence_morphemes')
    expect(state.queries[0]?.ids).toEqual(['occ-1', 'occ-2', 'occ-3'])
    // The joined lexicon is selected so a linked component's gloss is the
    // stored definition, not a string built here.
    expect(state.queries[0]?.columns).toContain('hebrew_words(strongs_number, lemma, definition)')
  })

  it('orders each breakdown by morpheme_index even when the rows arrive shuffled', async () => {
    state.rows = [
      morpheme({ morpheme_index: 3, surface: 'וֹ', state: 'linked' }),
      morpheme({ morpheme_index: 1, surface: 'וְ', state: 'linked' }),
      morpheme({ morpheme_index: 2, surface: 'לִ', state: 'linked' }),
    ]

    const { fetchMorphemesForOccurrences, client } = await service()
    const grouped = await fetchMorphemesForOccurrences(client, ['occ-1'])

    expect(grouped.get('occ-1')?.map((row) => row.index)).toEqual([1, 2, 3])
    expect(grouped.get('occ-1')?.map((row) => row.surface)).toEqual(['וְ', 'לִ', 'וֹ'])
  })

  it('keeps no_lexicon_entry honest: surface only, no lexicon field', async () => {
    state.rows = [
      morpheme({
        morpheme_index: 1,
        surface: 'לִ',
        morph_code: 'AR',
        role: 'preposition',
        candidate_strongs: null,
        state: 'no_lexicon_entry',
        // Even a stale join must not promote an absent entry into a gloss.
        hebrew_words: { strongs_number: 'H9999', lemma: 'invented', definition: 'a fabricated gloss' },
      }),
    ]

    const { fetchMorphemesForOccurrences, client } = await service()
    const grouped = await fetchMorphemesForOccurrences(client, ['occ-1'])
    const [row] = grouped.get('occ-1') ?? []

    expect(row?.state).toBe('no_lexicon_entry')
    expect(row?.surface).toBe('לִ')
    expect(row?.definition).toBeNull()
    expect(row?.lemma).toBeNull()
    expect(row?.strongsNumber).toBeNull()
    expect(JSON.stringify(row)).not.toContain('fabricated')
  })

  it('keeps unresolved honest: surface only, and an unknown state fails closed', async () => {
    state.rows = [
      morpheme({
        morpheme_index: 1,
        surface: 'לך',
        morph_code: 'HVqv2ms',
        role: 'lexical',
        candidate_strongs: null,
        state: 'unresolved',
        hebrew_words: null,
      }),
      morpheme({
        occurrence_id: 'occ-2',
        morpheme_index: 1,
        surface: '？',
        state: 'something_new',
        hebrew_words: { strongs_number: 'H1234', lemma: 'x', definition: 'must not appear' },
      }),
    ]

    const { fetchMorphemesForOccurrences, client } = await service()
    const grouped = await fetchMorphemesForOccurrences(client, ['occ-1', 'occ-2'])

    expect(grouped.get('occ-1')?.[0]).toMatchObject({
      state: 'unresolved',
      surface: 'לך',
      definition: null,
    })
    // A state the database constraint does not allow is a possible import
    // gap, not a license to render the joined row.
    expect(grouped.get('occ-2')?.[0]).toMatchObject({
      state: 'unresolved',
      definition: null,
      strongsNumber: null,
    })
    expect(JSON.stringify([...grouped.values()])).not.toContain('must not appear')
  })

  it('does not query at all when there are no unlinked occurrences', async () => {
    const { fetchMorphemesForOccurrences, client } = await service()
    const grouped = await fetchMorphemesForOccurrences(client, [])

    expect(grouped.size).toBe(0)
    expect(state.queries).toHaveLength(0)
  })
})
