/**
 * The public lexicon route with no session.
 *
 * This is an API-level test, not a live-server test: it invokes the App Router
 * handler with a real `NextRequest` and a promise `params` (the Next 16 shape).
 * The session lookup runs for real and fails closed — `cookies()` outside a
 * request scope throws, and `auth.getUser()` has no network (tests/setup.ts
 * makes fetch throw) — so this proves the anonymous path, which is exactly the
 * path a signed-out reader takes. A signed-in path is covered at the service
 * layer in display-wiring.test.ts, because minting a real session cookie would
 * require a running Supabase.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({ rows: {} as Record<string, Row[]> }))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(): this {
      return this
    }

    limit(): this {
      return this
    }

    maybeSingle(): Promise<{ data: Row | null; error: null }> {
      const rows = (state.rows[this.table] ?? []).filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
      return Promise.resolve({ data: rows[0] ?? null, error: null })
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      const rows = (state.rows[this.table] ?? []).filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
      return Promise.resolve({ data: rows, error: null, count: rows.length }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

const CORE_DEFINITION = 'word, speech, divine utterance, reason'

beforeEach(async () => {
  state.rows = {
    greek_words: [
      {
        id: 'w-logos',
        strongs_number: 'G3056',
        lemma: 'λόγος',
        transliteration: 'logos',
        phonetic: 'LOG-os',
        definition: CORE_DEFINITION,
        part_of_speech: 'Noun',
        frequency: 330,
        semantic_domain: [],
        gender: 'masculine',
        grammatical_case: 'nominative',
        grammatical_number: 'singular',
        tense: '',
        voice: '',
        mood: '',
        person: '',
        cognates: [],
      },
    ],
    greek_occurrences: [],
  }
  const { resetPersonalLexiconTableCache } = await import('@/lib/services/personal-lexicon')
  resetPersonalLexiconTableCache()
})

describe('GET /api/lexicon/[strongs] without a session', () => {
  it('returns the core entry, not an error, and reports no personal layer', async () => {
    const { GET } = await import('@/app/api/lexicon/[strongs]/route')
    const { NextRequest } = await import('next/server')

    const response = await GET(
      new NextRequest('http://localhost/api/lexicon/G3056?language=greek'),
      { params: Promise.resolve({ strongs: 'G3056' }) },
    )

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.entry.definition).toBe(CORE_DEFINITION)
    expect(body.entry).not.toHaveProperty('personal')
  })

  it('still 404s for a word that is genuinely absent', async () => {
    const { GET } = await import('@/app/api/lexicon/[strongs]/route')
    const { NextRequest } = await import('next/server')

    const response = await GET(new NextRequest('http://localhost/api/lexicon/G9999'), {
      params: Promise.resolve({ strongs: 'G9999' }),
    })

    expect(response.status).toBe(404)
  })
})
