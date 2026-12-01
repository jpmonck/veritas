/**
 * The stored-verse read has two shapes: one term per query (ANDed) and, for a
 * packet arm that carries a curated vocabulary, one statement ORing the terms
 * together. The second shape exists because the assurance arm reads fourteen
 * formulae in one round trip instead of fourteen; these tests pin that it is one
 * statement, that it still verifies every row in memory, and that a single-term
 * read keeps the AND path.
 *
 * The mock records the filters the builder received, so the assertion is about
 * the SQL shape the code issues rather than the rows it happens to keep.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  rows: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  orCalls: [] as string[],
  ilikeCalls: [] as string[],
}))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'in', 'order', 'is', 'not']) builder[method] = chain
      builder.or = (expression: string) => {
        state.orCalls.push(expression)
        return builder
      }
      builder.ilike = (_column: string, pattern: string) => {
        state.ilikeCalls.push(pattern)
        return builder
      }
      builder.limit = () => Promise.resolve({ data: state.rows, error: null })
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }
  return { createClient: () => client }
})

import { readStoredVerses } from '@/lib/services/general-tools'

const VERSE = (reference: string, translation: string) => ({ reference, translation, metadata: {} })

beforeEach(() => {
  process.env.SUPABASE_URL = 'http://corpus.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
  state.orCalls = []
  state.ilikeCalls = []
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
})
