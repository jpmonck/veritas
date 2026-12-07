/**
 * `search_scripture` must see the whole canon's candidates for a broad term.
 *
 * `readStoredVerses` orders by `reference` as a **string**, so its cap is an
 * alphabetical window over the canon: at 200 rows the window stopped at
 * `James`, and every book whose name sorts after it — Matthew, Mark, Luke,
 * John, Psalms, Romans, Revelation — was unreachable. Measured on the live
 * corpus 2026-12-08: `kingdom` has 372 stored rows and the 200-row window held
 * 29 books with no Gospel; at the read's 1,000-row maximum it returns 371 rows
 * over 45 books.
 *
 * These tests pin the cap at the call site with a mocked read, because the
 * live assertion needs the corpus and is therefore not part of the default
 * run. The pool below is deliberately constructed so the two caps serve
 * different verses: the first 200 rows are from books that sort after
 * `Matthew` canonically, so a 200-row window serves eight of them and never
 * reaches the Matthew row that sits at index 200. The 1,000-row window makes
 * `Matthew 4:17` a candidate, and its eleven-word density puts it first.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface MockRow {
  reference: string
  translation: string
  metadata: Record<string, unknown>
  created_at?: string
  id?: string
}

const state = vi.hoisted(() => ({ rows: [] as MockRow[], lastLimit: 0 }))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'in', 'is', 'not', 'or', 'order']) {
        builder[method] = chain
      }
      builder.ilike = chain
      builder.limit = (count: number) => {
        state.lastLimit = count
        return Promise.resolve({ data: state.rows.slice(0, count), error: null })
      }
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }
  return { createClient: () => client }
})

import { searchScripture, SEARCH_CANDIDATE_CAP } from '@/lib/services/general-tools'

const VERSE = (reference: string, translation: string): MockRow => ({
  reference,
  translation,
  metadata: {},
})

interface SearchPayload {
  results?: Array<{ reference: string; text: string; version: string }>
  query?: string
  note?: string
  error?: string
}

/** 200 valid references from books that sort after Matthew canonically. */
function lateCanonRows(): MockRow[] {
  const pool: MockRow[] = []
  const chapters: Array<[string, number, number]> = [
    ['Romans', 1, 32],
    ['Romans', 2, 29],
    ['Romans', 3, 31],
    ['Romans', 4, 25],
    ['Romans', 5, 21],
    ['Revelation', 1, 20],
    ['Revelation', 2, 29],
    ['Revelation', 3, 13],
  ]
  for (const [book, chapter, verses] of chapters) {
    for (let verse = 1; verse <= verses && pool.length < 200; verse += 1) {
      // One mention in a long verse: a candidate that the ranking should not
      // lift over a short verse that is built on the term.
      pool.push(
        VERSE(
          `${book} ${chapter}:${verse}`,
          'The kingdom of this world is described in this verse, which runs long enough that a single mention of the term is a small part of it and the ranking does not lift it above a shorter verse.',
        ),
      )
    }
  }
  return pool
}

beforeEach(() => {
  process.env.SUPABASE_URL = 'http://corpus.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
  state.rows = []
  state.lastLimit = 0
})

describe('a broad search reads the whole canon, not an alphabetical window', () => {
  it('serves a Gospel verse that sits beyond the 200-row window', async () => {
    state.rows = [
      ...lateCanonRows(),
      VERSE(
        'Matthew 4:17',
        "From that time Jesus began to preach, saying, 'Repent, for the kingdom of heaven is at hand.'",
      ),
    ]
    // The pool is bigger than the old cap, which is the defect: a 200-row read
    // stops before the Matthew row at index 200.
    expect(state.rows.length).toBe(201)

    const references = ((await searchScripture('kingdom', 8, 'AIV')).payload as SearchPayload)
      .results?.map((row) => row.reference)

    // The 200-row window could never see this row; the 1,000-row window makes
    // it a candidate and its density serves it first.
    expect(references?.[0]).toBe('Matthew 4:17')
    expect(references).toContain('Matthew 4:17')
  })

  it('reads candidates at the read’s own maximum', async () => {
    state.rows = lateCanonRows()

    await searchScripture('kingdom', 8, 'AIV')

    expect(SEARCH_CANDIDATE_CAP).toBe(1_000)
    expect(state.lastLimit).toBe(1_000)
  })
})
