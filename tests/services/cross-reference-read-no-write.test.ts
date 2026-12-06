/**
 * A cross-reference read must not write to the corpus.
 *
 * At 57ae2c9 `getCrossReferences` saved every generated row on a cache miss,
 * fire-and-forget, from a request that only displays it. Measured 2026-12-06:
 * five page views of `/search?tab=crossrefs` wrote 50 unverified
 * `source = 'api_generated'` rows, and a crawl did the same on every cold
 * instance. This file records the regression: a read inserts nothing.
 *
 * Supabase is a recording fake at the module boundary, and generation is
 * stubbed on the service, so nothing here reaches the network. The fake counts
 * `upsert` calls rather than trusting a log line.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  /** One entry per `upsert` statement, holding the rows it proposed. */
  upserts: [] as Row[][],
}))

vi.mock('@supabase/supabase-js', () => {
  /** A read that returns no rows; enough for every query this path makes. */
  function query() {
    const chain = {
      select() {
        return chain
      },
      eq() {
        return chain
      },
      upsert(rows: Row[]) {
        state.upserts.push(rows.map((row) => ({ ...row })))
        return Promise.resolve({ error: null })
      },
      then(onFulfilled: unknown, onRejected: unknown) {
        return Promise.resolve({ data: [], error: null }).then(
          onFulfilled as (value: unknown) => unknown,
          onRejected as (reason: unknown) => unknown,
        )
      },
    }
    return chain
  }

  return {
    createClient: () => ({
      from(table: string) {
        if (table !== 'cross_references') {
          throw new Error(`unexpected table ${table}`)
        }
        return query()
      },
    }),
  }
})

async function makeService() {
  const { BibleDataService } = await import('@/lib/services/bible-data-service')
  return new BibleDataService()
}

const GENERATED = [
  {
    reference: 'Romans 5:8',
    text: 'But God shows his love for us...',
    connectionType: 'thematic' as const,
    strength: 'strong' as const,
  },
  {
    reference: '1 John 4:9',
    text: 'In this the love of God was made manifest...',
    connectionType: 'thematic' as const,
    strength: 'moderate' as const,
  },
]

/**
 * Wait until an upsert appears, or until the deadline passes. On the defective
 * tree the save is fire-and-forget, so returning from `getCrossReferences` is
 * not proof that it has not run.
 */
async function settleUntilUpsert(limitMs: number): Promise<void> {
  const deadline = Date.now() + limitMs
  while (state.upserts.length === 0 && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

beforeEach(() => {
  state.upserts = []
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://example.test'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'
})

describe('a cross-reference read', () => {
  it('returns generated rows to the reader without inserting any', async () => {
    const bible = await makeService()

    vi.spyOn(bible, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(bible, 'findComprehensiveCrossReferences').mockResolvedValue([...GENERATED])

    const rows = await bible.getCrossReferences('John 3:16')

    // At 57ae2c9 this was fire-and-forget; give it every chance to write.
    await settleUntilUpsert(250)

    expect(state.upserts).toEqual([])

    // The reader's result is unchanged: same rows, same order, unverified.
    expect(rows.map((row) => row.reference)).toEqual(['Romans 5:8', '1 John 4:9'])
    expect(rows.every((row) => row.verified === false && row.source === null)).toBe(true)
  })
})
