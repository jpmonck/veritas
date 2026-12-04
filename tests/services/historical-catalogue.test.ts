/**
 * The timeline prompt must name the shelf the library actually holds, and must
 * still work when the catalogue read fails.
 *
 * Measured 2026-12-04: with no catalogue in the prompt, the model named Barth,
 * Bonhoeffer, Bultmann and other writers the corpus does not hold, and 0 of 63
 * quotations verified. The prompt fix is only honest if the catalogue is real
 * and the failure path sends the prompt without it rather than failing the
 * turn; these tests pin both.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Row {
  id: string
  era: string
  author: string
  work_title: string
}

const state = vi.hoisted(() => ({
  rows: [] as Array<{ id: string; era: string; author: string; work_title: string }>,
  readError: null as string | null,
  cacheError: null as string | null,
  cached: null as unknown,
  /** Calls to `range`, so the test can see the read paged rather than truncated. */
  ranges: [] as Array<[number, number]>,
}))

vi.mock('next/cache', () => ({
  unstable_cache: () => async () => {
    if (state.cacheError) throw new Error(state.cacheError)
    return state.cached
  },
}))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      builder.select = () => builder
      builder.order = () => builder
      builder.range = (from: number, to: number) => {
        state.ranges.push([from, to])
        if (state.readError) {
          return Promise.resolve({ data: null, error: { message: state.readError } })
        }
        return Promise.resolve({ data: state.rows.slice(from, to + 1), error: null })
      }
      return builder
    },
  }
  return { createClient: () => client }
})

import {
  formatHistoricalCatalogue,
  historicalSystemPrompt,
  loadHistoricalCatalogue,
} from '@/lib/services/historical-catalogue'

const rows: Row[] = [
  { id: '1', era: 'early-church', author: 'Augustine of Hippo', work_title: 'Confessions' },
  { id: '2', era: 'early-church', author: 'Augustine of Hippo', work_title: 'City of God' },
  { id: '3', era: 'early-church', author: 'Augustine of Hippo', work_title: 'Confessions' },
  { id: '4', era: 'reformation', author: 'Martin Luther', work_title: 'Table Talk' },
  { id: '5', era: 'medieval', author: 'Thomas Aquinas', work_title: 'Summa Theologica' },
]

beforeEach(() => {
  state.rows = rows
  state.readError = null
  state.cacheError = null
  state.cached = null
  state.ranges = []
  process.env.SUPABASE_URL = 'https://example.supabase.co'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key'
})

describe('formatHistoricalCatalogue', () => {
  it('de-duplicates works and orders eras, authors and works', async () => {
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache'
    const text = formatHistoricalCatalogue(await loadHistoricalCatalogue())

    expect(text).toContain('Early Church')
    expect(text).toContain('- Augustine of Hippo: City of God; Confessions')
    expect(text.indexOf('Early Church')).toBeLessThan(text.indexOf('Medieval'))
    expect(text.indexOf('Medieval')).toBeLessThan(text.indexOf('Reformation'))
    // Five rows, but four distinct author/work pairs.
    expect(text.match(/Augustine of Hippo/g)?.length).toBe(1)
  })

  it('labels the shelves without inventing date ranges the rows contradict', async () => {
    // The library files Bunyan (1628–1688) and Owen (1616–1683) on `modern`.
    // A "Modern (1700–present)" heading told the model — and therefore the
    // reader — something false about the rows beneath it.
    state.rows = [
      { id: '1', era: 'modern', author: 'John Bunyan', work_title: 'The Pilgrim\'s Progress' },
      { id: '2', era: 'modern', author: 'John Owen', work_title: 'The Death of Death' },
    ]
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache'

    const text = formatHistoricalCatalogue(await loadHistoricalCatalogue())

    expect(text).toContain('Modern')
    expect(text).not.toMatch(/1700|1500|100–500|\(100/)
  })
})

describe('historicalSystemPrompt', () => {
  it('includes the catalogue and the checked quotation rules', () => {
    const prompt = historicalSystemPrompt(
      'John 3:16',
      'Early Church (100–500)\n- Augustine of Hippo: Confessions',
    )

    expect(prompt).toContain('John 3:16')
    expect(prompt).toContain('THE LIBRARY THE READER CAN SEE')
    expect(prompt).toContain('Augustine of Hippo: Confessions')
    expect(prompt).toContain('Name an author exactly as written above')
    expect(prompt).toContain('Never invent a quotation to fit')
  })

  it('omits the shelf cleanly when the catalogue read failed', () => {
    const prompt = historicalSystemPrompt('John 3:16', '')

    expect(prompt).not.toContain('THE LIBRARY THE READER CAN SEE')
    expect(prompt).not.toContain('The reader\'s library holds only these writers')
    // The quotation discipline survives the miss; it is still an exact check.
    expect(prompt).toContain('Never invent a quotation to fit')
    expect(prompt).toContain('put the thought in "events"')
    expect(prompt).toContain('John 3:16')
  })
})

describe('loadHistoricalCatalogue', () => {
  it('returns [] when the corpus read fails, so the turn can proceed without it', async () => {
    state.readError = 'connection refused'
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache'

    await expect(loadHistoricalCatalogue()).resolves.toEqual([])
  })

  it('returns [] when the cache layer fails for another reason', async () => {
    state.cacheError = 'postgrest: connection refused'

    await expect(loadHistoricalCatalogue()).resolves.toEqual([])
  })

  it('reads uncached when Next has no data cache', async () => {
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache'

    const catalogue = await loadHistoricalCatalogue()

    expect(catalogue.map((section) => section.era)).toEqual(['early-church', 'medieval', 'reformation'])
    expect(state.ranges).toEqual([[0, 999]])
  })

  it('pages the read rather than truncating at the 1,000-row default', async () => {
    state.rows = Array.from({ length: 1_500 }, (_, index) => ({
      id: String(index),
      era: 'early-church',
      author: index < 1_000 ? 'Augustine of Hippo' : 'John Chrysostom',
      work_title: 'Confessions',
    }))
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache'

    const catalogue = await loadHistoricalCatalogue()

    expect(catalogue[0].authors.map((entry) => entry.author)).toEqual([
      'Augustine of Hippo',
      'John Chrysostom',
    ])
    expect(state.ranges).toEqual([
      [0, 999],
      [1_000, 1_999],
    ])
  })
})
