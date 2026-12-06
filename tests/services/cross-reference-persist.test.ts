/**
 * The explicit write path.
 *
 * `getCrossReferences` must never write; `persistGeneratedCrossReferences` is
 * the one method that does. This file pins the write so the separation cannot
 * quietly collapse back into a read that saves.
 *
 * Supabase is a recording fake at the module boundary, so the assertion is the
 * rows the service actually proposed to `upsert`, not a log line.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  upserts: [] as Row[][],
}))

vi.mock('@supabase/supabase-js', () => {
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

beforeEach(() => {
  state.upserts = []
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://example.test'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'
})

describe('persistGeneratedCrossReferences', () => {
  it('writes the generated rows, labelled unverified and api_generated', async () => {
    const bible = await makeService()

    vi.spyOn(bible, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(bible, 'findComprehensiveCrossReferences').mockResolvedValue([...GENERATED])

    const result = await bible.persistGeneratedCrossReferences('John 3:16')

    expect(state.upserts).toHaveLength(1)
    expect(state.upserts[0]).toHaveLength(2)
    expect(state.upserts[0]?.[0]).toMatchObject({
      source_reference: 'John 3:16',
      target_reference: 'Romans 5:8',
      connection_type: 'thematic',
      strength: 'strong',
      source: 'api_generated',
      source_text: 'For God so loved the world...',
      target_text: 'But God shows his love for us...',
      verified: false,
    })
    expect(result.save).toMatchObject({ status: 'saved', proposed: 2, saved: 2 })
  })

  it('returns the same rows and order a read would, so display is unchanged', async () => {
    const bible = await makeService()

    vi.spyOn(bible, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(bible, 'findComprehensiveCrossReferences').mockResolvedValue([...GENERATED])

    const result = await bible.persistGeneratedCrossReferences('John 3:16')

    expect(result.crossReferences.map((row) => row.reference)).toEqual([
      'Romans 5:8',
      '1 John 4:9',
    ])
    expect(result.crossReferences.every((row) => row.verified === false)).toBe(true)
  })
})
