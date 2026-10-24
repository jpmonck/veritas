/**
 * Route-level regressions for `app/api/translation/ai/route.ts`.
 *
 * Defect: when the model ignored the JSON contract, the route used the cleaned
 * whole response as the translation, then cached it. The verifier's display
 * check catches JSON echoes and source-script text, not an English essay, so
 * prose reached the reader and stayed in `cached_translations`.
 *
 * Everything here is offline. The Supabase client is a recording fake (the same
 * approach as `tests/api/health.test.ts`) and `fetch` is replaced per test with
 * a DeepSeek reply, so the assertions can see exactly which occurrence
 * coordinates were queried and whether anything was written to the cache.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

interface RecordedQuery {
  table: string
  filters: Record<string, unknown>
  order: string | null
  limit: number | null
}

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  queries: [] as RecordedQuery[],
  upserts: [] as Array<{ table: string; payload: Row }>,
  updates: [] as Array<{ table: string; payload: Row }>,
  cacheHit: null as Row | null,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Record<string, unknown> = {}
    private orderColumn: string | null = null
    private ascending = true
    private limitCount: number | null = null
    private singleRow = false
    private write: { kind: 'upsert' | 'update'; payload: Row } | null = null

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters[column] = value
      return this
    }

    in(column: string, values: unknown[]): this {
      this.filters[column] = values
      return this
    }

    not(): this {
      return this
    }

    lte(): this {
      return this
    }

    gte(): this {
      return this
    }

    order(column: string, options?: { ascending?: boolean }): this {
      this.orderColumn = column
      this.ascending = options?.ascending ?? true
      return this
    }

    limit(count: number): this {
      this.limitCount = count
      return this
    }

    maybeSingle(): this {
      this.singleRow = true
      return this
    }

    single(): this {
      this.singleRow = true
      return this
    }

    upsert(payload: Row): this {
      this.write = { kind: 'upsert', payload }
      return this
    }

    update(payload: Row): this {
      this.write = { kind: 'update', payload }
      return this
    }

    private resolve(): { data: unknown; error: null } {
      if (this.write) {
        if (this.write.kind === 'upsert') {
          state.upserts.push({ table: this.table, payload: this.write.payload })
        } else {
          state.updates.push({ table: this.table, payload: this.write.payload })
        }
        return { data: null, error: null }
      }

      state.queries.push({
        table: this.table,
        filters: { ...this.filters },
        order: this.orderColumn,
        limit: this.limitCount,
      })

      if (this.table === 'cached_translations') {
        if (this.singleRow) return { data: state.cacheHit, error: null }
        return { data: state.cacheHit ? [state.cacheHit] : [], error: null }
      }

      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of Object.entries(this.filters)) {
        rows = rows.filter((row) =>
          Array.isArray(value) ? value.includes(row[column]) : row[column] === value,
        )
      }
      if (this.orderColumn) {
        const column = this.orderColumn
        const direction = this.ascending ? 1 : -1
        rows.sort((left, right) => (Number(left[column] ?? 0) - Number(right[column] ?? 0)) * direction)
      }
      if (this.limitCount !== null) rows = rows.slice(0, this.limitCount)
      return { data: this.singleRow ? rows[0] ?? null : rows, error: null }
    }

    then<TResult1 = { data: unknown; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: unknown; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      return Promise.resolve(this.resolve()).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({
      from: (table: string) => new FakeQuery(table),
      rpc: async () => ({ data: [], error: null }),
    }),
  }
})

type RouteModule = typeof import('@/app/api/translation/ai/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/translation/ai/route')
}

/** The route reads only `json()`, `nextUrl` and `headers` from the request. */
function request(body: Record<string, unknown>): NextRequest {
  return {
    json: async () => body,
    nextUrl: { origin: 'http://localhost' },
    headers: new Headers({ 'x-hot-passage-warm': '1', 'content-type': 'application/json' }),
  } as unknown as NextRequest
}

const PASSAGE_REQUEST = {
  passage: 'Joel 2:28',
  sourceLanguage: 'hebrew',
  translationStyle: 'theological',
  mode: 'auto',
}

function occurrenceRow(form: string): Row {
  return {
    book: 'Joel',
    chapter: 3,
    verse: 1,
    form,
    word_index: 1,
    position: null,
    hebrew_words: {
      lemma: form,
      transliteration: 'x',
      strongs_number: 'H1961',
      definition: 'to be',
      part_of_speech: 'verb',
      semantic_domain: ['Existence'],
    },
  }
}

function mockDeepSeek(content: string) {
  const fetchMock = vi.fn(async () =>
    new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  // The route reads the key per request, and the suite's env sets it empty so
  // no other test can reach DeepSeek by accident.
  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  state.rows = {}
  state.queries = []
  state.upserts = []
  state.updates = []
  state.cacheHit = null
})

describe('POST /api/translation/ai versification', () => {
  it('queries stored Hebrew Joel 3:1 for English Joel 2:28, never the English coordinates', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek('The prophet speaks of a day when God pours out his Spirit on all people.')

    const { POST } = await loadRoute()
    await POST(request(PASSAGE_REQUEST))

    const verseQueries = state.queries.filter(
      (query) => query.table === 'hebrew_occurrences' && typeof query.filters.verse === 'number',
    )
    expect(verseQueries.length).toBeGreaterThan(0)
    for (const query of verseQueries) {
      expect(query.filters).toMatchObject({ chapter: 3, verse: 1 })
    }
    expect(state.queries.some((query) => query.table === 'greek_occurrences')).toBe(false)
  })

  it('queries Greek John 3:16 unchanged, never through the Hebrew map', async () => {
    state.rows.greek_occurrences = [
      {
        book: 'John',
        chapter: 3,
        verse: 16,
        form: 'οὕτως',
        position: 1,
        greek_words: {
          lemma: 'οὕτω',
          transliteration: 'houtōs',
          strongs_number: 'G3779',
          definition: 'thus',
          part_of_speech: 'adverb',
          semantic_domain: ['Manner'],
        },
      },
    ]
    mockDeepSeek('Prose again.')

    const { POST } = await loadRoute()
    await POST(
      request({
        passage: 'John 3:16',
        sourceLanguage: 'greek',
        translationStyle: 'theological',
        mode: 'auto',
      }),
    )

    const verseQueries = state.queries.filter(
      (query) => query.table === 'greek_occurrences' && typeof query.filters.verse === 'number',
    )
    expect(verseQueries.length).toBeGreaterThan(0)
    for (const query of verseQueries) {
      expect(query.filters).toMatchObject({ chapter: 3, verse: 16 })
    }
  })

  it('does not 404 English Joel 2:28 before the verifier runs', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(JSON.stringify({ translation: 'And it shall come to pass afterward.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    // The old guard compared against Hebrew Joel 2's last verse (27) and
    // answered 404 for a verse that exists in English numbering.
    expect(response.status).toBe(200)
  })
})

describe('POST /api/translation/ai unparseable responses', () => {
  it('fails closed with a retryable envelope instead of serving prose', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek('The prophet speaks of a day when God pours out his Spirit on all people.')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(502)
    const body = await response.json()
    expect(body).toMatchObject({
      success: false,
      error: 'AI response was not a usable translation',
    })
    expect(body.message).toContain('Please try again')
    expect(body.translation).toBeUndefined()
    expect(state.upserts).toEqual([])
  })

  it('treats a JSON object with no translation field as unparseable too', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(
      JSON.stringify({
        insights: ['A day of outpouring is coming.'],
        wordStudies: [],
        confidence: 0.8,
      }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(502)
    const body = await response.json()
    expect(body.success).toBe(false)
    expect(body.translation).toBeUndefined()
    expect(state.upserts).toEqual([])
  })

  it('never serves a cached row that the old fallback wrote from prose', async () => {
    state.cacheHit = {
      id: 'row-1',
      reference: 'Joel 2:28',
      source_language: 'hebrew',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: 'וְהָיָה',
      transliteration: 'x',
      translation: 'A long essay about the day of the Lord and its meaning for us.',
      insights: [],
      word_studies: [],
      confidence: 0.7,
      confidence_breakdown: null,
      metadata: { fallback: true },
      usage_count: 1,
      last_accessed: null,
    }
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek('Still not JSON.')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    // Ignoring the row means it goes through generation, which also fails
    // closed here. Either outcome is fine; serving the essay is not.
    expect(response.status).toBe(502)
    const body = await response.json()
    expect(body.translation).toBeUndefined()
    expect(state.updates).toEqual([])
  })
})

describe('POST /api/translation/ai success path', () => {
  it('serves and caches a parsed translation unchanged', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(
      JSON.stringify({
        translation: 'And it shall come to pass afterward.',
        insights: [],
        wordStudies: [],
        confidence: 0.8,
      }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.translation).toBe('And it shall come to pass afterward.')
    expect(body.cached).toBe(false)
    expect(state.upserts).toHaveLength(1)
    expect(state.upserts[0].payload.metadata).toMatchObject({ fallback: false })
  })

  it('still accepts a fenced JSON reply, the shape the model usually uses', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(
      ['```json', JSON.stringify({ translation: 'And it shall come to pass afterward.' }), '```'].join(
        '\n',
      ),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.translation).toBe('And it shall come to pass afterward.')
  })

  it('still serves a cache hit that was not written from a fallback', async () => {
    state.cacheHit = {
      id: 'row-2',
      reference: 'Joel 2:28',
      source_language: 'hebrew',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: 'וְהָיָה',
      transliteration: 'x',
      translation: 'And it shall come to pass afterward.',
      insights: [],
      word_studies: [],
      confidence: 0.8,
      confidence_breakdown: null,
      metadata: { fallback: false },
      usage_count: 1,
      last_accessed: null,
    }
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.cached).toBe(true)
    expect(body.translation).toBe('And it shall come to pass afterward.')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
