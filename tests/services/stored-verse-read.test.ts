/**
 * The stored-verse read has two shapes: one term per query (ANDed) and, for a
 * packet arm that carries a curated vocabulary, one statement ORing the terms
 * together. The second shape exists because the assurance arm reads fourteen
 * formulae in one round trip instead of fourteen; these tests pin that it is one
 * statement, that it still verifies every row in memory, and that a single-term
 * read keeps the AND path.
 *
 * The mock records the filters the builder received, so the assertion is about
 * the SQL shape the code issues rather than the rows it happens to keep. It
 * also honours `order` and `limit`, and can answer in two different physical
 * row orders, because the cap is only meaningful if the order the read asks for
 * is the order the server applies: an unordered capped read is a different
 * window on each plan.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface MockRow {
  reference: string
  translation: string
  metadata: Record<string, unknown>
  created_at?: string
  id?: string
}

const state = vi.hoisted(() => ({
  rows: [] as MockRow[],
  orCalls: [] as string[],
  ilikeCalls: [] as string[],
  orders: [] as Array<[string, boolean]>,
  /** The physical order a server without an ORDER BY would answer in. */
  natural: 'forward' as 'forward' | 'reverse',
}))

function sortRows(rows: MockRow[]): MockRow[] {
  const ordered = [...rows]
  for (const [column, ascending] of [...state.orders].reverse()) {
    ordered.sort((left, right) => {
      const a = String((left as unknown as Record<string, unknown>)[column] ?? '')
      const b = String((right as unknown as Record<string, unknown>)[column] ?? '')
      return ascending ? a.localeCompare(b) : b.localeCompare(a)
    })
  }
  return ordered
}

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'in', 'is', 'not']) builder[method] = chain
      builder.or = (expression: string) => {
        state.orCalls.push(expression)
        return builder
      }
      builder.ilike = (_column: string, pattern: string) => {
        state.ilikeCalls.push(pattern)
        return builder
      }
      builder.order = (column: string, options?: { ascending?: boolean }) => {
        state.orders.push([column, options?.ascending !== false])
        return builder
      }
      builder.limit = (count: number) => {
        const rows = state.orders.length > 0
          ? sortRows(state.rows)
          : state.natural === 'reverse' ? [...state.rows].reverse() : [...state.rows]
        return Promise.resolve({ data: rows.slice(0, count), error: null })
      }
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }
  return { createClient: () => client }
})

import { readStoredVerses } from '@/lib/services/general-tools'

const VERSE = (reference: string, translation: string, extra: Partial<MockRow> = {}): MockRow => ({
  reference,
  translation,
  metadata: {},
  ...extra,
})

beforeEach(() => {
  process.env.SUPABASE_URL = 'http://corpus.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
  state.orCalls = []
  state.ilikeCalls = []
  state.orders = []
  state.natural = 'forward'
  state.rows = [
    VERSE('John 10:28', 'And I give them eternal life, and they will certainly never perish forever.'),
    VERSE('Philippians 1:6', 'He who began a good work in you will complete it until the day of Jesus Christ.'),
    VERSE('Revelation 7:10', 'Salvation belongs to our God who sits on the throne, and to the Lamb.'),
  ]
})

describe('a stored-verse read', () => {
  it('ANDs one filter per term by default', async () => {
    const read = await readStoredVerses(['began a good work', 'good work'], 50)
    expect(state.orCalls).toEqual([])
    expect(state.ilikeCalls).toEqual(['%began a good work%', '%good work%'])
    expect(read?.hits.map((hit) => hit.reference)).toEqual(['Philippians 1:6'])
    expect(read?.query).toBe('began a good work good work')
  })

  it('ORs the terms into one statement when `any` is set', async () => {
    const read = await readStoredVerses(['never perish', 'began a good work'], 50, { any: true })
    expect(state.ilikeCalls).toEqual([])
    expect(state.orCalls).toEqual(['translation.ilike.%never perish%,translation.ilike.%began a good work%'])
    expect(read?.hits.map((hit) => hit.reference)).toEqual(['John 10:28', 'Philippians 1:6'])
    expect(read?.query).toBe('never perish | began a good work')
  })

  it('still verifies the OR read in memory, so an over-returned row cannot leak', async () => {
    const read = await readStoredVerses(['never perish', 'began a good work'], 50, { any: true })
    // The mock returns every row regardless of the filter, exactly as a server
    // that ignores part of an OR would; the row that matches neither term is
    // dropped here.
    expect(read?.hits.map((hit) => hit.reference)).not.toContain('Revelation 7:10')
  })

  it('keeps the AND path for a single term even when `any` is set', async () => {
    // One term is the same read either way, and the packet's practice arm is
    // exactly that read.
    await readStoredVerses('pray', 50, { any: true })
    expect(state.orCalls).toEqual([])
    expect(state.ilikeCalls).toEqual(['%pray%'])
  })

  it('orders by reference, then created_at, then id, so the cap is a total order', async () => {
    await readStoredVerses('god', 10)
    expect(state.orders).toEqual([
      ['reference', true],
      ['created_at', true],
      ['id', true],
    ])
  })

  it('returns the same rows from a capped broad read whatever plan the server uses', async () => {
    // A pool larger than the cap, with a duplicate reference (the corpus holds
    // seven under this read's filters) so `reference` alone is not total, and a
    // book that sorts after the cut, so the cap really truncates.
    state.rows = [
      VERSE('Genesis 1:1', 'In the beginning God created the heavens and the earth.', { created_at: '2026-01-01', id: 'b' }),
      VERSE('Genesis 1:3', 'And God said, Let there be light, and there was light.', { created_at: '2026-01-02', id: 'c' }),
      VERSE('John 1:1', 'In the beginning was the Word, and the Word was with God, and the Word was God.', { created_at: '2026-01-03', id: 'd' }),
      VERSE('Psalms 82:1', 'God presides in the great assembly; He judges among the gods.', { created_at: '2026-01-04', id: 'f' }),
      VERSE('Psalms 82:1', 'God presides in the great assembly; He gives judgment among the gods.', { created_at: '2025-01-04', id: 'e' }),
      VERSE('Revelation 22:1', 'Then he showed me a river of the water of life, clear as crystal, from the throne of God.', { created_at: '2026-01-05', id: 'g' }),
    ]
    state.natural = 'forward'
    const first = await readStoredVerses('god', 5)
    state.natural = 'reverse'
    const second = await readStoredVerses('god', 5)

    expect(first?.hits.map((hit) => hit.reference)).toEqual([
      'Genesis 1:1',
      'Genesis 1:3',
      'John 1:1',
      'Psalms 82:1',
    ])
    expect(second?.hits).toEqual(first?.hits)
    // The duplicate reference collapses to its oldest row, the same row
    // `readStoredVersesByReference` keeps.
    const psalm = first?.hits.find((hit) => hit.reference === 'Psalms 82:1')
    expect(psalm?.text).toBe('God presides in the great assembly; He gives judgment among the gods.')
  })
})
