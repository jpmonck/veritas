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
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AIV_PROMPT_VERSION, aivPromptProvenance } from '@/lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '@/lib/aiv/source-text'
import { VERIFIER_VERSION } from '@/lib/verification'

type Row = Record<string, unknown>

interface RecordedQuery {
  table: string
  columns: string | null
  filters: Record<string, unknown>
  order: string | null
  limit: number | null
}

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  queries: [] as RecordedQuery[],
  upserts: [] as Array<{ table: string; payload: Row }>,
  updates: [] as Array<{ table: string; payload: Row }>,
  rpcs: [] as Array<{ name: string; args: Record<string, unknown> }>,
  cacheHit: null as Row | null,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Record<string, unknown> = {}
    private columns: string | null = null
    private orderColumn: string | null = null
    private ascending = true
    private limitCount: number | null = null
    private singleRow = false
    private write: { kind: 'upsert' | 'update'; payload: Row } | null = null

    constructor(private readonly table: string) {}

    select(columns?: string): this {
      this.columns = columns ?? null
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
        columns: this.columns,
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
      // The route's cache write is the atomic RPC, not a table upsert. Record
      // its payload in `upserts` so every existing assertion about "what was
      // written" keeps reading the same shape.
      rpc: async (name: string, args?: Record<string, unknown>) => {
        state.rpcs.push({ name, args: args ?? {} })
        if (name === 'save_cached_translation' && args?.payload) {
          state.upserts.push({ table: 'cached_translations', payload: args.payload as Row })
        }
        return { data: [], error: null }
      },
    }),
  }
})

type RouteModule = typeof import('@/app/api/translation/ai/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/translation/ai/route')
}

/**
 * The first `loadRoute()` in this file compiles the route's whole module graph
 * (`next/server`, the Supabase client, the verifier). Measured locally, that
 * one import is ~1.4 s on its own and ~2 s while the rest of the suite's
 * workers are compiling — transform cost, not the code under test — which put
 * the first assertion over vitest's 5 s default. Warm the graph once outside
 * any test's budget. Every test still calls `loadRoute()` (which resets the
 * module registry), so isolation is unchanged and a slow *route* still has to
 * fit in the default 5 s.
 */
const ROUTE_LOAD_TIMEOUT_MS = 30_000

beforeAll(async () => {
  await loadRoute()
}, ROUTE_LOAD_TIMEOUT_MS)

/** The route reads only `json()`, `nextUrl` and `headers` from the request. */
function request(body: Record<string, unknown>, extra: Record<string, string> = {}): NextRequest {
  return {
    json: async () => body,
    nextUrl: { origin: 'http://localhost' },
    headers: new Headers({
      'x-hot-passage-warm': '1',
      'content-type': 'application/json',
      ...extra,
    }),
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

function greekOccurrenceRow(
  form: string,
  position: number,
  contextWindow = '',
  chapter = 3,
  verse = 16,
  book = 'John',
): Row {
  return {
    book,
    chapter,
    verse,
    form,
    position,
    context_window: contextWindow,
    text_base: 'na',
    greek_words: {
      lemma: form,
      transliteration: 'x',
      strongs_number: 'G0000',
      definition: 'test',
      part_of_speech: 'verb',
      semantic_domain: ['Test'],
    },
  }
}

function aramaicOccurrenceRow(
  form: string,
  wordIndex: number | null,
  chapter = 2,
  verse = 5,
  book = 'Daniel',
): Row {
  return {
    book,
    chapter,
    verse,
    form,
    word_index: wordIndex,
    verse_text: '',
    context_window: '',
    aramaic_words: {
      lemma: form,
      transliteration: 'x',
      strongs_number: 'H0000',
      definition: 'Aramaic test word',
      part_of_speech: 'noun',
      semantic_domain: ['Test'],
    },
  }
}

function hebrewBackfillRow(
  form: string,
  wordIndex: number,
  chapter = 2,
  verse = 5,
  book = 'Daniel',
): Row {
  return {
    book,
    chapter,
    verse,
    form,
    word_index: wordIndex,
    position: null,
    context_window: '',
    hebrew_words: {
      lemma: form,
      transliteration: 'x',
      strongs_number: 'H0000',
      definition: 'Hebrew-index test word',
      part_of_speech: 'noun',
      semantic_domain: ['Test'],
    },
  }
}

function mockDeepSeek(content: string, finishReason: string | null = null) {
  const fetchMock = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) =>
    new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: finishReason }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** One reply per call, in order; the last reply repeats if called again. */
function mockDeepSeekSequence(
  replies: Array<{ content: string; finishReason: string | null }>,
) {
  let call = 0
  const fetchMock = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => {
    const reply = replies[Math.min(call, replies.length - 1)]
    call += 1
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: reply.content }, finish_reason: reply.finishReason }],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  })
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
  state.rpcs = []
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
        text_base: 'na',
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

describe('POST /api/translation/ai Greek versification', () => {
  const CORINTHIANS_REQUEST = {
    passage: '2 Corinthians 13:13',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  function verseQueries(table: string) {
    return state.queries.filter(
      (query) => query.table === table && typeof query.filters.verse === 'number',
    )
  }

  it('reads English 2 Corinthians 13:13 from stored 13:12, never the benediction at 13:13', async () => {
    // Stored 13:12 holds English 13:12 ("Greet one another…") plus English
    // 13:13 ("All the saints greet you"); stored 13:13 is the benediction
    // English prints as 13:14. The old lookup used the unmapped coordinate and
    // served the benediction's vocabulary under 13:13.
    state.rows.greek_occurrences = [
      greekOccurrenceRow('Ἀσπάσασθε', 1, 'Ἀσπάσασθε ἀλλήλους', 13, 12, '2 Corinthians'),
      greekOccurrenceRow('ἀλλήλους', 2, 'Ἀσπάσασθε ἀλλήλους', 13, 12, '2 Corinthians'),
    ]
    mockDeepSeek(JSON.stringify({ translation: 'All the saints greet you.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(CORINTHIANS_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.originalText).toBe('Ἀσπάσασθε ἀλλήλους')
    const queries = verseQueries('greek_occurrences')
    expect(queries.length).toBeGreaterThan(0)
    for (const query of queries) {
      expect(query.filters).toMatchObject({ chapter: 13, verse: 12 })
    }
    expect(queries.some((query) => query.filters.verse === 13)).toBe(false)
  })

  it('joins stored 3 John 1:14 and 1:15 for English 1:14', async () => {
    state.rows.greek_occurrences = [
      greekOccurrenceRow('ἐλπίζω', 1, 'ἐλπίζω δὲ', 1, 14, '3 John'),
      greekOccurrenceRow('δὲ', 2, 'ἐλπίζω δὲ', 1, 14, '3 John'),
      greekOccurrenceRow('εἰρήνη', 1, 'εἰρήνη σοι', 1, 15, '3 John'),
      greekOccurrenceRow('σοι', 2, 'εἰρήνη σοι', 1, 15, '3 John'),
    ]
    mockDeepSeek(JSON.stringify({ translation: 'I hope to see you soon. Peace to you.' }))

    const { POST } = await loadRoute()
    const response = await POST(
      request({ ...CORINTHIANS_REQUEST, passage: '3 John 1:14' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.originalText).toBe('ἐλπίζω δὲ εἰρήνη σοι')
    const coordinates = new Set(
      verseQueries('greek_occurrences')
        .filter((query) => query.filters.chapter === 1)
        .map((query) => query.filters.verse),
    )
    expect(coordinates).toEqual(new Set([14, 15]))
  })

  it('joins stored Revelation 12:18 and 13:1 for English 13:1', async () => {
    state.rows.greek_occurrences = [
      greekOccurrenceRow('καὶ', 1, 'καὶ ἐστάθη', 12, 18, 'Revelation'),
      greekOccurrenceRow('ἐστάθη', 2, 'καὶ ἐστάθη', 12, 18, 'Revelation'),
      greekOccurrenceRow('Καὶ', 1, 'Καὶ εἶδον', 13, 1, 'Revelation'),
      greekOccurrenceRow('εἶδον', 2, 'Καὶ εἶδον', 13, 1, 'Revelation'),
    ]
    mockDeepSeek(JSON.stringify({ translation: 'And the dragon stood on the sand of the sea.' }))

    const { POST } = await loadRoute()
    const response = await POST(
      request({ ...CORINTHIANS_REQUEST, passage: 'Revelation 13:1' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.originalText).toBe('καὶ ἐστάθη Καὶ εἶδον')
    const coordinates = new Set(
      verseQueries('greek_occurrences').map(
        (query) => `${query.filters.chapter}:${query.filters.verse}`,
      ),
    )
    expect(coordinates).toEqual(new Set(['12:18', '13:1']))
  })
})

describe('POST /api/translation/ai partial source text', () => {
  const JOHN_REQUEST = {
    passage: 'John 3:16',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  it('refuses a fragment whose stored word positions have a hole', async () => {
    // Position 2 is missing. The old route translated the two remaining forms
    // and the verifier could not notice, because it checks claims against the
    // same short token list.
    state.rows.greek_occurrences = [
      greekOccurrenceRow('οὕτως', 1),
      greekOccurrenceRow('ἠγάπησεν', 3),
    ]
    const fetchMock = mockDeepSeek(
      JSON.stringify({ translation: 'For God so loved the world.' }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))

    expect(response.status).toBe(404)
    const body = await response.json()
    expect(body.error).toBe('Original language text is incomplete')
    expect(body.message).toContain('positions are not contiguous')
    expect(body.message).toContain('will not translate a fragment')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.upserts).toEqual([])
  })

  it('refuses a contiguous run shorter than the verse text the rows carry', async () => {
    // Positions 1-2 look complete on their own, but every row carries the whole
    // verse as its context window, and that window has eleven tokens.
    const verse = 'οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον ὥστε τὸν υἱὸν ἔδωκεν'
    state.rows.greek_occurrences = [
      greekOccurrenceRow('οὕτως', 1, verse),
      greekOccurrenceRow('γὰρ', 2, verse),
    ]
    const fetchMock = mockDeepSeek(
      JSON.stringify({ translation: 'For God so loved the world.' }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))

    expect(response.status).toBe(404)
    const body = await response.json()
    expect(body.message).toContain('contains at least 11 words')
    expect(body.message).toContain('only 2 greek words are stored')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('accepts a genuine short verse whose live rows cover it', async () => {
    // John 11:35 has three Greek tokens. A length threshold would reject it;
    // contiguity plus the context-window floor must not.
    state.rows.greek_occurrences = [
      greekOccurrenceRow('ἐδάκρυσεν', 1, 'ἐδάκρυσεν ὁ Ἰησοῦς', 11, 35),
      greekOccurrenceRow('ὁ', 2, 'ἐδάκρυσεν ὁ Ἰησοῦς', 11, 35),
      greekOccurrenceRow('Ἰησοῦς', 3, 'ἐδάκρυσεν ὁ Ἰησοῦς', 11, 35),
    ]
    mockDeepSeek(JSON.stringify({ translation: 'Jesus wept.' }))

    const { POST } = await loadRoute()
    const response = await POST(request({ ...JOHN_REQUEST, passage: 'John 11:35' }))

    expect(response.status).toBe(200)
  })
})

describe('POST /api/translation/ai truncated completions', () => {
  it('retries a length-finished reply once at a larger output budget', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    // A reply cut off mid-JSON: the shape the Hebrew run reported as
    // "Unable to parse AI JSON response" three times.
    const fetchMock = mockDeepSeekSequence([
      { content: '{"translation": "The prophet speaks of a day', finishReason: 'length' },
      {
        content: JSON.stringify({
          translation: 'The prophet speaks of a day when God pours out his Spirit.',
          insights: [],
          wordStudies: [],
        }),
        finishReason: 'stop',
      },
    ])

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const bodies = fetchMock.mock.calls.map((call) =>
      JSON.parse((call[1] as RequestInit).body as string),
    )
    // The global cap stays 2000; only the retry is escalated.
    expect(bodies.map((body) => body.max_tokens)).toEqual([2000, 4000])
  })

  it('names truncation, not a JSON parse failure, when the retry also truncates', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    const fetchMock = mockDeepSeekSequence([
      { content: '{"translation": "The prophet speaks of a day', finishReason: 'length' },
      { content: '{"translation": "The prophet speaks of a day', finishReason: 'length' },
    ])

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(502)
    const body = await response.json()
    expect(body).toMatchObject({ success: false, error: 'AI response was truncated' })
    expect(body.message).toContain('output-token limit')
    expect(body.message).toContain('Nothing was cached')
    // The honest diagnosis, not the parse error the missing tail looks like.
    expect(body.error).not.toBe('AI response was not a usable translation')
    expect(body.message).not.toContain('could not be read as a verse')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(state.upserts).toEqual([])
  })

  it('does not retry or escalate a normal reply', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    const fetchMock = mockDeepSeek(
      JSON.stringify({ translation: 'The prophet speaks.', insights: [], wordStudies: [] }),
      'stop',
    )

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)
    expect(body.max_tokens).toBe(2000)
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

  it('never serves a quarantined row whose reference has no verse', async () => {
    // A real row from the Song of Songs contamination: 1 Corinthians 1:18's
    // prose under a reference English Song of Songs does not have (chapter 1
    // ends at verse 17). The row is kept as evidence but must not be served.
    state.cacheHit = {
      id: 'row-quarantined',
      reference: 'Song Of Songs 1:18',
      source_language: 'hebrew',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: 'Ὁ λόγος γὰρ ὁ τοῦ σταυροῦ τοῖς μὲν ἀπολλυμένοις μωρία ἐστίν',
      transliteration: 'Ho logos gar ho tou staurou',
      translation: 'For the word of the cross is foolishness to those who are perishing.',
      insights: [],
      word_studies: [],
      confidence: 0.43,
      confidence_breakdown: null,
      metadata: { fallback: false, unservable: true, reason: 'no verse at this reference' },
      usage_count: 1,
      last_accessed: null,
    }
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(
      request({
        passage: 'Song Of Songs 1:18',
        sourceLanguage: 'hebrew',
        translationStyle: 'theological',
        mode: 'auto',
      }),
    )

    expect(response.status).toBe(404)
    const body = await response.json()
    expect(body.success).toBe(false)
    expect(body.translation).toBeUndefined()
    expect(body.message).toContain('only has 17 verses')
    // The quarantined prose never reaches the model either: this is a refused
    // reference, not a cache miss that spends money re-deriving it.
    expect(fetchMock).not.toHaveBeenCalled()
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
    // Every fresh generation names the prompt that produced it, so a row's
    // provenance survives the cache. Without this, a prompt change silently
    // mixes generations under one `(reference, source_language, …)` key.
    expect(state.upserts[0].payload.metadata).toMatchObject({
      promptVersion: AIV_PROMPT_VERSION,
    })
    expect(String((state.upserts[0].payload.metadata as Row).promptFingerprint)).toMatch(
      /^[0-9a-f]{8}$/,
    )
    // ... and the exact source text it translated. A later source repair must
    // leave a row that names what it was built from, or the bytes become
    // unattributable (the 2026-11-15 Greek repair's failure mode).
    expect((state.upserts[0].payload.metadata as Row).sourceTextHash).toBe(
      sourceTextHash(String(state.upserts[0].payload.original_text)),
    )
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

describe('POST /api/translation/ai critical-text omissions', () => {
  /**
   * Ten TR-only verses had cache rows whose `original_text` was another
   * verse's Greek (Matthew 17:21 held Acts 17:21; John 5:4 held 1 Corinthians
   * 5:4; …). The generation path already refused a verse the critical text
   * omits, but the cache branch ran first, so the row served untouched — and
   * the source-text audit could not correct it, because an omitted verse has
   * no critical-text oracle to compare the stored text against.
   *
   * The probe now runs before the cache lookup. These tests pin both halves:
   * a stored row cannot rescue a critical-text omission, and an ordinary Greek
   * verse still serves from cache with its English unchanged.
   */
  function trOnlyRows(book: string, chapter: number, verse: number): Row[] {
    return [1, 2, 3].map((position) => ({
      ...greekOccurrenceRow(`tr${position}`, position, '', chapter, verse, book),
      text_base: 'tr',
    }))
  }

  function cachedRow(overrides: Row = {}): Row {
    return {
      id: 'row-matt-17-21',
      reference: 'Matthew 17:21',
      source_language: 'greek',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      // Acts 17:21's Greek — the foreign text the contaminated row stored.
      original_text: 'Ἀθηναῖοι δὲ πάντες καὶ οἱ ἐπιδημοῦντες ξένοι',
      transliteration: 'Athēnaioi de pantes kai hoi epidēmountes xenoi',
      translation: 'But this kind does not go out except by prayer and fasting.',
      insights: [],
      word_studies: [],
      confidence: null,
      confidence_breakdown: null,
      metadata: { fallback: false },
      usage_count: 1,
      last_accessed: null,
      ...overrides,
    }
  }

  const MATTHEW_REQUEST = {
    passage: 'Matthew 17:21',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  it('404s a TR-only verse even when a cache row exists', async () => {
    state.cacheHit = cachedRow()
    state.rows.greek_occurrences = trOnlyRows('Matthew', 17, 21)
    const fetchMock = mockDeepSeek('unused: the critical text has no such verse')

    const { POST } = await loadRoute()
    const response = await POST(request(MATTHEW_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body).toMatchObject({
      success: false,
      error: 'Not in the critical text',
      textBase: 'tr',
    })
    expect(body.translation).toBeUndefined()
    expect(body.message).toContain('NA27/28')
    expect(body.message).toContain('Scrivener 1894')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.upserts).toEqual([])
    expect(state.updates).toEqual([])
    // The refusal is a property of the reference, not of a row: the cache is
    // never read, so no stored text can quietly become the answer.
    expect(state.queries.some((query) => query.table === 'cached_translations')).toBe(false)
  })

  it('gives a row-less omission the same 404 shape', async () => {
    // The six references that already failed (Acts 8:37 is one) have no row;
    // this pins that they still answer identically to the row-bearing case.
    state.rows.greek_occurrences = trOnlyRows('Acts', 8, 37)
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(
      request({ ...MATTHEW_REQUEST, passage: 'Acts 8:37' }),
    )
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body).toMatchObject({
      success: false,
      error: 'Not in the critical text',
      textBase: 'tr',
    })
    expect(body.translation).toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('still serves an ordinary cached Greek verse unchanged', async () => {
    state.cacheHit = cachedRow({
      id: 'row-john-3-16',
      reference: 'John 3:16',
      original_text: 'οὕτως γὰρ ἠγάπησεν',
      transliteration: 'houtōs gar ēgapēsen',
      translation: 'For God so loved the world.',
      metadata: {
        fallback: false,
        originalTextDerivation: {
          version: 1,
          verdict: 'generated',
          storedTokens: 3,
          oracleTokens: 3,
          at: '2026-10-25T00:00:00.000Z',
        },
      },
    })
    state.rows.greek_occurrences = [
      greekOccurrenceRow('οὕτως', 1),
      greekOccurrenceRow('γὰρ', 2),
      greekOccurrenceRow('ἠγάπησεν', 3),
    ]
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(
      request({ ...MATTHEW_REQUEST, passage: 'John 3:16' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(body.translation).toBe('For God so loved the world.')
    expect(body.textBase).toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
    // The probe did run — this is a cache hit, not a skipped guard.
    expect(state.queries.some((query) => query.table === 'greek_occurrences')).toBe(true)
  })
})

/**
 * The cache write is a merge.
 *
 * Defect: `saveCachedTranslation` upserted a fixed metadata object — the six
 * keys the generation path owns — replacing the whole column. Regenerating a
 * row therefore deleted every key written by someone else. Measured live on
 * 2026-11-17: 65 rows carry the quarantine flags, 24 `citationsRemoved`, 47
 * `envelope_salvage`, 32 the machineGenerated/provider/sourceDigest/label
 * stamps. The quarantine flag is a safety rail the route itself reads
 * (`isUnservableRow`), so losing it would serve 1 Corinthians prose under Song
 * Of Songs 1:18 again.
 *
 * The rule is "generated keys win, everything else is kept" — not a whitelist
 * of keys to preserve, which would just move the bug to the next key.
 */
describe('POST /api/translation/ai cache metadata merge', () => {
  const SECRET = 'regeneration-test-secret'
  const OLD_HASH = 'f'.repeat(64)
  const CITATIONS = [
    { field: 'insights[1]', reason: 'citation-not-in-verse', removed: 'Isaiah 53:5' },
    { field: 'insights[2]', reason: 'citation-out-of-range', removed: 'John 3:99' },
  ]
  const QUARANTINE = {
    unservable: true,
    unservableReason: 'English Song Of Songs 1 has 17 verses; Song Of Songs 1:18 does not exist',
    unservableEvidence: 'For the word of the cross is foolishness to those who are perishing.',
    quarantinedAt: '2026-11-14T00:00:00.000Z',
  }
  const FOREIGN = {
    citationsRemoved: CITATIONS,
    envelope_salvage: { stage: 'envelope', salvaged: true },
    machineGenerated: true,
    provider: 'deepseek',
    sourceDigest: 'abc123',
    label: 'salvaged-envelope',
    // A key this route has never heard of, standing in for the next writer's.
    futureKey: { nested: ['kept'], count: 2 },
  }

  function cachedRow(metadata: Row = {}): Row {
    return {
      id: 'row-merge',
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
      confidence: null,
      confidence_breakdown: null,
      metadata: {
        fallback: false,
        // Stale provenance of the prose being replaced: the generated keys
        // must win over every one of these.
        sourceTextHash: OLD_HASH,
        promptVersion: 'aiv-1',
        ...metadata,
      },
      usage_count: 4,
      last_accessed: null,
    }
  }

  /** A real regeneration: the operator header is the route's only regen path. */
  async function regenerate(row: Row): Promise<Row> {
    process.env.AIV_REGENERATE_SECRET = SECRET
    state.cacheHit = row
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(
      JSON.stringify({
        translation: 'And it shall come to pass afterward.',
        insights: [],
        wordStudies: [],
      }),
    )
    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST, { 'x-aiv-regenerate': SECRET }))
    expect(response.status).toBe(200)
    expect((await response.json()).cached).toBe(false)
    expect(state.upserts).toHaveLength(1)
    return state.upserts[0].payload.metadata as Row
  }

  afterEach(() => {
    delete process.env.AIV_REGENERATE_SECRET
  })

  it('writes through the atomic merge RPC, never a whole-column upsert', async () => {
    await regenerate(cachedRow())
    expect(state.rpcs.map((call) => call.name)).toContain('save_cached_translation')
  })

  it("preserves a quarantined row's unservable flags across a regeneration", async () => {
    const metadata = await regenerate(cachedRow({ ...QUARANTINE }))

    expect(metadata).toMatchObject(QUARANTINE)
    // The row really was regenerated, so the preservation is not an early exit.
    expect((metadata.verification as Row).origin).toBe('generated')
  })

  it('preserves citationsRemoved across a regeneration', async () => {
    const metadata = await regenerate(cachedRow({ citationsRemoved: CITATIONS }))

    expect(metadata.citationsRemoved).toEqual(CITATIONS)
  })

  it('lets generated keys win over stale stored ones', async () => {
    const metadata = await regenerate(cachedRow())

    // The old hash described the prose this regeneration replaced. A merged
    // write that kept it would make the row claim a false provenance.
    expect(metadata.sourceTextHash).not.toBe(OLD_HASH)
    expect(metadata.sourceTextHash).toBe(sourceTextHash('וְהָיָה'))
    expect(metadata.promptVersion).toBe(AIV_PROMPT_VERSION)
  })

  it('preserves a key the route has never heard of', async () => {
    const metadata = await regenerate(cachedRow({ ...FOREIGN }))

    expect(metadata.futureKey).toEqual(FOREIGN.futureKey)
    expect(metadata.envelope_salvage).toEqual(FOREIGN.envelope_salvage)
    expect(metadata).toMatchObject({
      machineGenerated: true,
      provider: 'deepseek',
      sourceDigest: 'abc123',
      label: 'salvaged-envelope',
    })
  })

  it('clears a stale needsRegeneration note once the row is regenerated', async () => {
    const metadata = await regenerate(cachedRow({ needsRegeneration: true }))

    // An explicit `false` is required: the database merge keeps every key the
    // payload omits, so leaving it out would preserve the stale `true`.
    expect(metadata.needsRegeneration).toBe(false)
  })
})

/**
 * `cached_translations.original_text` was written before the occurrence tables
 * stored one row per token, so a cached verse can serve a short — often
 * deduplicated and reordered — source text forever. The cached branch now
 * re-derives the source field from the oracle once per derivation version,
 * persists the correction, and never touches the translation or insights.
 */
describe('POST /api/translation/ai cached source text', () => {
  const JOHN_REQUEST = {
    passage: 'John 3:16',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  const LEDGER = {
    version: 1,
    grade: 'unverified',
    categories: {
      originalText: { checked: 0, matched: 0, strength: 'sound' },
      strongs: { checked: 0, matched: 0, strength: 'sound' },
      lemma: { checked: 0, matched: 0, strength: 'sound' },
      morphology: { checked: 0, matched: 0, strength: 'weak' },
      transliteration: { checked: 0, matched: 0, strength: 'weak' },
    },
    checked: 0,
    matched: 0,
    unresolved: 0,
    unverifiable: { rendering: 1, insights: 0, senses: 0, total: 1 },
    oracleRows: 0,
    minimumChecked: 4,
  }

  /** A stored report the verifier considers current, so it is reused as-is. */
  const CURRENT_REPORT = {
    verifierVersion: VERIFIER_VERSION,
    surface: 'aiv',
    origin: 'cache',
    reference: 'John 3:16',
    language: 'greek',
    status: 'unverifiable',
    claimsEvaluated: 0,
    independent: 0,
    echo: 0,
    byClass: {},
    stripped: [],
    annotations: [],
    warnings: [],
    ledger: LEDGER,
  }

  function verseRows(): Row[] {
    return [
      greekOccurrenceRow('οὕτως', 1),
      greekOccurrenceRow('γὰρ', 2),
      greekOccurrenceRow('ἠγάπησεν', 3),
    ]
  }

  function cachedRow(overrides: Row = {}): Row {
    return {
      id: 'row-source',
      reference: 'John 3:16',
      source_language: 'greek',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: 'ἠγάπησεν οὕτως',
      transliteration: 'ēgapēsen houtōs',
      translation: 'For God so loved the world.',
      insights: ['God initiates the love.'],
      word_studies: [],
      confidence: null,
      confidence_breakdown: null,
      metadata: { fallback: false, verification: CURRENT_REPORT },
      usage_count: 3,
      last_accessed: null,
      ...overrides,
    }
  }

  it('serves and persists the re-derived source text without touching the translation', async () => {
    state.cacheHit = cachedRow()
    state.rows.greek_occurrences = verseRows()
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(body.originalText).toBe('οὕτως γὰρ ἠγάπησεν')
    expect(body.translation).toBe('For God so loved the world.')

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect(write!.payload.original_text).toBe('οὕτως γὰρ ἠγάπησεν')
    expect(write!.payload.transliteration).toBe('x x x')
    expect((write!.payload.metadata as Row).originalTextDerivation).toMatchObject({
      version: 1,
      verdict: 'reordered',
      storedTokens: 2,
      oracleTokens: 3,
    })
    // A source-only repair must not rewrite the fields the reader already has.
    expect(write!.payload.translation).toBeUndefined()
    expect(write!.payload.insights).toBeUndefined()
    expect(write!.payload.word_studies).toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('records needsRegeneration when it corrects the source, and never stamps a hash', async () => {
    // The English was generated from `ἠγάπησεν οὕτως`; the read path proves
    // the oracle has three tokens and replaces the source. The reader must be
    // able to tell that the two fields no longer describe the same text, and
    // the row must not claim otherwise by acquiring a sourceTextHash.
    state.cacheHit = cachedRow()
    state.rows.greek_occurrences = verseRows()
    mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    expect(response.status).toBe(200)

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    const metadata = write!.payload.metadata as Row
    expect(metadata.needsRegeneration).toBe(true)
    expect(metadata.sourceTextHash).toBeUndefined()
    expect(write!.payload.original_text).toBe('οὕτως γὰρ ἠγάπησεν')
  })

  it('does not record needsRegeneration when the stored source already matches', async () => {
    state.cacheHit = cachedRow({ original_text: 'οὕτως γὰρ ἠγάπησεν' })
    state.rows.greek_occurrences = verseRows()
    mockDeepSeek('unused')

    const { POST } = await loadRoute()
    await POST(request(JOHN_REQUEST))

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect((write!.payload.metadata as Row).needsRegeneration).toBeUndefined()
  })

  it('skips the oracle entirely when the row carries a current derivation marker', async () => {
    state.cacheHit = cachedRow({
      metadata: {
        fallback: false,
        verification: CURRENT_REPORT,
        originalTextDerivation: {
          version: 1,
          verdict: 'match',
          storedTokens: 2,
          oracleTokens: 2,
          at: '2026-10-25T00:00:00.000Z',
        },
      },
    })
    state.rows.greek_occurrences = verseRows()

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    // The stale stored value is served, because the marker says it was already
    // audited by these rules; no lookup and no write happen on the hot path.
    expect(body.originalText).toBe('ἠγάπησεν οὕτως')
    // The only Greek read left is the pre-cache critical-text probe (it selects
    // `text_base` alone). The token read that `rederiveCachedOriginalText`
    // would make must not happen.
    expect(
      state.queries.filter(
        (query) => query.table === 'greek_occurrences' && query.columns !== 'text_base',
      ),
    ).toEqual([])
    expect(state.updates.filter((entry) => 'original_text' in entry.payload)).toEqual([])
  })

  it('re-audits a row whose current marker describes a text that no longer exists', async () => {
    // The stale-marker class: the marker says `unverifiable` about nine tokens,
    // but a later source repair left seven on disk. The version still matches,
    // so a metadata-only guard would freeze the verdict forever. The marker is
    // checked against the text, the row is re-audited, and since the text now
    // matches the oracle the marker becomes `match` with no source write.
    state.cacheHit = cachedRow({
      metadata: {
        fallback: false,
        verification: CURRENT_REPORT,
        originalTextDerivation: {
          version: 1,
          verdict: 'unverifiable',
          storedTokens: 9,
          oracleTokens: 7,
          at: '2026-11-17T07:54:31.173Z',
        },
      },
    })
    state.rows.greek_occurrences = verseRows()

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    // The stored text is two of the three oracle tokens; the oracle is now
    // consulted, so the row is corrected and marked.
    expect(body.originalText).toBe('οὕτως γὰρ ἠγάπησεν')

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect(write!.payload.original_text).toBe('οὕτως γὰρ ἠγάπησεν')
    expect((write!.payload.metadata as Row).originalTextDerivation).toMatchObject({
      version: 1,
      verdict: 'reordered',
      storedTokens: 2,
      oracleTokens: 3,
    })
  })

  it('leaves an unclassifiable row alone and records why', async () => {
    state.cacheHit = cachedRow({ original_text: 'ἀλλότριον ῥῆμα' })
    state.rows.greek_occurrences = verseRows()

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.originalText).toBe('ἀλλότριον ῥῆμα')

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect(write!.payload.original_text).toBeUndefined()
    // The marker rides the usage UPDATE that already runs on every cache hit,
    // so an unchanged row costs no extra write on the first pass.
    expect(write!.payload.usage_count).toBe(4)
    expect((write!.payload.metadata as Row).originalTextDerivation).toMatchObject({
      verdict: 'unverifiable',
      storedTokens: 2,
      oracleTokens: 3,
    })
  })

  it('flags a duplicated source as a mismatch and hands it to regeneration', async () => {
    // A stored text that writes one of the verse's own words twice is not
    // "unverifiable": the count difference is decidable. The reader gets the
    // corrected source, the row records the mismatch, and it is flagged for
    // regeneration without a sourceTextHash — these bytes were not generated
    // from the source beside them.
    state.cacheHit = cachedRow({ original_text: 'οὕτως γὰρ ἠγάπησεν οὕτως' })
    state.rows.greek_occurrences = verseRows()

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.originalText).toBe('οὕτως γὰρ ἠγάπησεν')

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect(write!.payload.original_text).toBe('οὕτως γὰρ ἠγάπησεν')
    const metadata = write!.payload.metadata as Row
    expect(metadata.originalTextDerivation).toMatchObject({
      verdict: 'mismatch',
      storedTokens: 4,
      oracleTokens: 3,
    })
    expect(metadata.needsRegeneration).toBe(true)
    expect(metadata.sourceTextHash).toBeUndefined()
  })

  it('marks a freshly generated row so its first cache hit pays no audit lookup', async () => {
    state.rows.greek_occurrences = verseRows()
    mockDeepSeek(JSON.stringify({ translation: 'For God so loved the world.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))

    expect(response.status).toBe(200)
    expect(state.upserts).toHaveLength(1)
    expect(state.upserts[0].payload.metadata).toMatchObject({
      fallback: false,
      originalTextDerivation: { version: 1, verdict: 'generated', storedTokens: 3, oracleTokens: 3 },
    })
  })
})

/**
 * `aramaic_occurrences` is a partial derivative of `hebrew_occurrences`. The
 * guard used to read the Aramaic table alone, so 194 of the 268 Aramaic verses
 * 404'd even though every one of them is complete in the Hebrew table. These
 * tests pin the union read and the origin of each word.
 */
describe('POST /api/translation/ai Aramaic source union', () => {
  const DANIEL_REQUEST = {
    passage: 'Daniel 2:5',
    sourceLanguage: 'aramaic',
    translationStyle: 'theological',
    mode: 'auto',
  }

  function indices(first: number, last: number): number[] {
    return Array.from({ length: last - first + 1 }, (_, index) => first + index)
  }

  it('fills the one missing Aramaic word from the Hebrew index', async () => {
    // Daniel 2:5 live: Aramaic has 16 of 17 positions (4 is missing); Hebrew has
    // all 17. The old guard reported a gap and 404'd.
    state.rows.aramaic_occurrences = [1, 2, 3, ...indices(5, 17)].map((position) =>
      aramaicOccurrenceRow(`a${position}`, position),
    )
    state.rows.hebrew_occurrences = indices(1, 17).map((position) =>
      hebrewBackfillRow(`h${position}`, position),
    )
    mockDeepSeek(JSON.stringify({ translation: 'The king answered the Chaldeans.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(DANIEL_REQUEST))

    expect(response.status).toBe(200)
    const body = await response.json()
    // Aramaic rows win where they exist; only position 4 comes from Hebrew, and
    // it keeps its place in the verse.
    expect(body.originalText.split(' ')).toEqual([
      'a1', 'a2', 'a3', 'h4', 'a5', 'a6', 'a7', 'a8', 'a9',
      'a10', 'a11', 'a12', 'a13', 'a14', 'a15', 'a16', 'a17',
    ])
  })

  it('accepts a mid-verse Aramaic start when Hebrew supplies the earlier words', async () => {
    // Daniel 2:4 begins in Hebrew; the Aramaic table starts at word 5. The two
    // unpositioned rows are legacy duplicates from a coarser tokenisation and
    // must not enter the verse.
    state.rows.aramaic_occurrences = [
      ...indices(5, 12).map((position) => aramaicOccurrenceRow(`a${position}`, position, 2, 4)),
      aramaicOccurrenceRow('legacy-one', null, 2, 4),
      aramaicOccurrenceRow('legacy-two', null, 2, 4),
    ]
    state.rows.hebrew_occurrences = indices(1, 12).map((position) =>
      hebrewBackfillRow(`h${position}`, position, 2, 4),
    )
    mockDeepSeek(JSON.stringify({ translation: 'O king, live forever.' }))

    const { POST } = await loadRoute()
    const response = await POST(request({ ...DANIEL_REQUEST, passage: 'Daniel 2:4' }))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.originalText.split(' ')).toEqual([
      'h1', 'h2', 'h3', 'h4',
      'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11', 'a12',
    ])
    expect(body.originalText).not.toContain('legacy')
  })

  it('restores the ten missing words of Ezra 4:9 instead of translating the fragment', async () => {
    const aramaicPositions = [1, 3, 4, 6, 7, 8, 16]
    state.rows.aramaic_occurrences = aramaicPositions.map((position) =>
      aramaicOccurrenceRow(`a${position}`, position, 4, 9, 'Ezra'),
    )
    state.rows.hebrew_occurrences = indices(1, 17).map((position) =>
      hebrewBackfillRow(`h${position}`, position, 4, 9, 'Ezra'),
    )
    mockDeepSeek(JSON.stringify({ translation: 'Then Rehum and Shimshai wrote.' }))

    const { POST } = await loadRoute()
    const response = await POST(request({ ...DANIEL_REQUEST, passage: 'Ezra 4:9' }))

    expect(response.status).toBe(200)
    const body = await response.json()
    const words = body.originalText.split(' ')
    expect(words).toHaveLength(17)
    for (const position of aramaicPositions) expect(words[position - 1]).toBe(`a${position}`)
  })

  it('still refuses a start above 1 that neither table supplies', async () => {
    // Both tables lose words 1 and 5: the merge cannot invent them.
    state.rows.aramaic_occurrences = [2, 3, 4].map((position) =>
      aramaicOccurrenceRow(`a${position}`, position),
    )
    state.rows.hebrew_occurrences = [2, 3, 4].map((position) =>
      hebrewBackfillRow(`h${position}`, position),
    )
    const fetchMock = mockDeepSeek(JSON.stringify({ translation: 'Unused.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(DANIEL_REQUEST))

    expect(response.status).toBe(404)
    const body = await response.json()
    expect(body.error).toBe('Original language text is incomplete')
    expect(body.message).toContain('do not begin at')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.upserts).toEqual([])
  })

  it('still refuses a hole that neither table supplies', async () => {
    state.rows.aramaic_occurrences = [1, 2, 4].map((position) =>
      aramaicOccurrenceRow(`a${position}`, position),
    )
    state.rows.hebrew_occurrences = [1, 2, 4].map((position) =>
      hebrewBackfillRow(`h${position}`, position),
    )
    mockDeepSeek(JSON.stringify({ translation: 'Unused.' }))

    const { POST } = await loadRoute()
    const response = await POST(request(DANIEL_REQUEST))

    expect(response.status).toBe(404)
    const body = await response.json()
    expect(body.message).toContain('not contiguous')
  })
})

/**
 * The cost guard (multilingual design §5, task cost rule).
 *
 * Bumping `VERIFIER_VERSION` makes every stored report stale. Staleness must
 * resolve as a re-check of the stored payload against stored oracle data — the
 * `reportIsCurrent` call in `verifyAivPayload` — and never as a new model call.
 * If the only available path were regeneration, this bump would spend money on
 * ~29,355 English rows and rewrite the corpus. These tests pin the cheaper
 * path so a future refactor cannot quietly move the re-check behind the
 * provider.
 */
describe('POST /api/translation/ai stale report re-check', () => {
  const JOHN_REQUEST = {
    passage: 'John 3:16',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  function greekRows(): Row[] {
    return [
      greekOccurrenceRow('οὕτως', 1),
      greekOccurrenceRow('γὰρ', 2),
      greekOccurrenceRow('ἠγάπησεν', 3),
    ]
  }

  /** A report written under `aiv-1`: `verified` on the strength of `display`. */
  const STALE_REPORT = {
    verifierVersion: 'aiv-1',
    surface: 'aiv',
    origin: 'cache',
    reference: 'John 3:16',
    language: 'greek',
    status: 'verified',
    claimsEvaluated: 9,
    independent: 0,
    echo: 0,
    byClass: { display: { checked: 1, supported: 1, contradicted: 0, unresolved: 0, unverifiable: 0, independent: 0, echo: 0 } },
    stripped: [],
    annotations: [],
    warnings: [],
    ledger: {
      version: 1,
      grade: 'verified',
      categories: {
        originalText: { checked: 0, matched: 0, strength: 'sound' },
        strongs: { checked: 0, matched: 0, strength: 'sound' },
        lemma: { checked: 0, matched: 0, strength: 'sound' },
        morphology: { checked: 0, matched: 0, strength: 'weak' },
        transliteration: { checked: 0, matched: 0, strength: 'weak' },
      },
      checked: 0,
      matched: 0,
      unresolved: 0,
      unverifiable: { rendering: 1, insights: 1, senses: 0, total: 2 },
      oracleRows: 0,
      minimumChecked: 4,
    },
  }

  function cachedRow(overrides: Row = {}, report: Row = STALE_REPORT): Row {
    return {
      id: 'row-stale',
      reference: 'John 3:16',
      source_language: 'greek',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: 'οὕτως γὰρ ἠγάπησεν',
      transliteration: 'houtōs gar ēgapēsen',
      translation: 'For God so loved the world.',
      insights: ['God initiates the love.'],
      word_studies: [],
      confidence: null,
      confidence_breakdown: null,
      metadata: {
        fallback: false,
        verification: report,
        originalTextDerivation: {
          version: 1,
          verdict: 'generated',
          storedTokens: 3,
          oracleTokens: 3,
          at: '2026-10-25T00:00:00.000Z',
        },
      },
      usage_count: 1,
      last_accessed: null,
      ...overrides,
    }
  }

  it('re-checks a stale report without calling the model, and writes a current report', async () => {
    state.cacheHit = cachedRow()
    state.rows.greek_occurrences = greekRows()
    const fetchMock = mockDeepSeek('unused: a stale report must not regenerate')

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    // The cost guarantee: the stored translation is re-checked, not re-created.
    expect(fetchMock).not.toHaveBeenCalled()
    // The re-check did read stored evidence, which is the cheap side of the line.
    expect(state.queries.some((query) => query.table === 'greek_occurrences')).toBe(true)

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    const report = (write!.payload.metadata as Row).verification as Row
    expect(report.verifierVersion).toBe(VERIFIER_VERSION)
    // `aiv-10`: provenance describes what happened. This row's report was
    // stale, so verification ran against the stored payload — that is a
    // re-check, not a cache hit, and the stored report must say so.
    expect(report.origin).toBe('cache-recheck')
    // This payload's only claim is `display`, so the new rule refuses the badge
    // the stale report carried.
    expect(report.status).toBe('unverifiable')
    expect((report.ledger as Row).grade).toBe('unverified')
    expect((report.ledger as Row).checked).toBe(0)
    expect(body.verification).toMatchObject({ grade: 'unverified', checked: 0 })
  })

  it('keeps a stored contradiction when re-checking the sanitized payload', async () => {
    // The eight rows whose stored report a stale version wrote as `verified`
    // while its own ledger said `contradicted` are in this shape: the offending
    // claim is already gone from the payload. A re-check must not re-badge it.
    const removed = {
      claimId: 'wordStudies[0].word#lexical-form:0',
      field: 'wordStudies[0].word',
      class: 'lexical-form',
      reason: 'contradicted',
      evidence: 'test: the asserted form is absent from the verse',
      removed: 'ἀγάπη',
    }
    state.cacheHit = cachedRow(
      { insights: ['He writes, "οὕτως γὰρ ἠγάπησεν" (John 3:16).'] },
      { ...STALE_REPORT, stripped: [removed] },
    )
    state.rows.greek_occurrences = greekRows()
    const fetchMock = mockDeepSeek('unused: a stale report must not regenerate')

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    const report = (write!.payload.metadata as Row).verification as Row
    expect(report.verifierVersion).toBe(VERIFIER_VERSION)
    expect(report.status).toBe('contradicted')
    expect(report.stripped).toEqual([removed])
    expect((report.ledger as Row).grade).toBe('contradicted')
    expect(body.verification.grade).toBe('contradicted')
  })
})

/**
 * The claims contract (multilingual design §5.2). A payload that declares
 * `aiv-claim-v2` and omits the `claims` key ignored the contract; it must fail
 * closed and write nothing, which is a different outcome from `claims: []`.
 */
describe('POST /api/translation/ai payload contract', () => {
  const JOHN_REQUEST = {
    passage: 'John 3:16',
    sourceLanguage: 'greek',
    translationStyle: 'theological',
    mode: 'auto',
  }

  function greekRows(): Row[] {
    return [
      greekOccurrenceRow('οὕτως', 1),
      greekOccurrenceRow('γὰρ', 2),
      greekOccurrenceRow('ἠγάπησεν', 3),
    ]
  }

  it('fails closed and caches nothing when a v2 payload has no claims key', async () => {
    state.rows.greek_occurrences = greekRows()
    mockDeepSeek(
      JSON.stringify({
        schema: 'aiv-claim-v2',
        translation: 'For God so loved the world.',
        insights: [],
        wordStudies: [],
      }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))

    expect(response.status).toBe(502)
    const body = await response.json()
    expect(body).toMatchObject({
      success: false,
      error: 'AI response did not follow the verification contract',
    })
    expect(body.translation).toBeUndefined()
    expect(state.upserts).toEqual([])
    expect(state.updates).toEqual([])
  })

  it('accepts claims: [] as an honest zero-claim payload and caches it as unverifiable', async () => {
    state.rows.greek_occurrences = greekRows()
    mockDeepSeek(
      JSON.stringify({
        schema: 'aiv-claim-v2',
        translation: 'For God so loved the world.',
        insights: [],
        wordStudies: [],
        claims: [],
      }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(JOHN_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(state.upserts).toHaveLength(1)
    const metadata = state.upserts[0].payload.metadata as Row
    expect((metadata.verification as Row).status).toBe('unverifiable')
    expect(body.verification.grade).toBe('unverified')
  })
})

/**
 * The locale half of the cache key.
 *
 * Defect: `detectUiLanguage` truncated the tag at the first hyphen, so
 * `zh-Hant` was read and written as `zh` — the *Simplified* key. The unique
 * index on `(reference, source_language, ui_language, translation_style,
 * generation_mode)` then made the two scripts overwrite each other. These
 * tests look at the actual query and upsert the route issues, so a substring
 * regression cannot pass by merely producing the right string in a unit test.
 */
describe('POST /api/translation/ai locale cache key', () => {
  const SIMPLE_REPLY = JSON.stringify({
    translation: 'And it shall come to pass afterward.',
    insights: [],
    wordStudies: [],
    confidence: 0.8,
  })

  /** Same request, with the headers the route reads, for the header path. */
  function requestWithHeaders(body: Record<string, unknown>, headers: Record<string, string>): NextRequest {
    return {
      json: async () => body,
      nextUrl: { origin: 'http://localhost' },
      headers: new Headers({ 'x-hot-passage-warm': '1', 'content-type': 'application/json', ...headers }),
    } as unknown as NextRequest
  }

  function cacheRead() {
    return state.queries.find((query) => query.table === 'cached_translations')
  }

  function cacheWrite(): Row | undefined {
    return state.upserts.find((entry) => entry.table === 'cached_translations')?.payload
  }

  it.each([
    ['zh-Hant', 'zh-Hant'],
    ['zh-TW', 'zh-Hant'],
    ['zh-HK', 'zh-Hant'],
    ['zh', 'zh'],
    ['zh-CN', 'zh'],
    ['zh-Hans', 'zh'],
  ])('files %s under the %s key on both read and write', async (requested, expected) => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(SIMPLE_REPLY)

    const { POST } = await loadRoute()
    await POST(request({ ...PASSAGE_REQUEST, context: { uiLanguage: requested } }))

    expect(cacheRead()?.filters.ui_language).toBe(expected)
    expect(cacheWrite()?.ui_language).toBe(expected)
  })

  it('never reads or writes the other script, in either direction', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]

    const { POST } = await loadRoute()
    for (const requested of ['zh-Hant', 'zh']) {
      state.queries = []
      state.upserts = []
      mockDeepSeek(SIMPLE_REPLY)
      await POST(request({ ...PASSAGE_REQUEST, context: { uiLanguage: requested } }))
      const written = String(cacheWrite()?.ui_language)
      const read = String(cacheRead()?.filters.ui_language)
      expect(read).toBe(written)
      if (requested === 'zh-Hant') {
        expect(read).not.toBe('zh')
        expect(written).not.toBe('zh')
      } else {
        expect(read).not.toBe('zh-Hant')
        expect(written).not.toBe('zh-Hant')
      }
    }
  })

  it('resolves the accept-language tag whole, not by its first hyphen', async () => {
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    mockDeepSeek(SIMPLE_REPLY)

    const { POST } = await loadRoute()
    await POST(
      requestWithHeaders(PASSAGE_REQUEST, {
        'accept-language': 'zh-TW,zh;q=0.9,en;q=0.8',
      }),
    )

    expect(cacheRead()?.filters.ui_language).toBe('zh-Hant')
    expect(cacheWrite()?.ui_language).toBe('zh-Hant')
  })

  it('serves a Traditional row only to a Traditional request', async () => {
    state.cacheHit = {
      id: 'row-zh-hant',
      reference: 'Joel 2:28',
      source_language: 'hebrew',
      ui_language: 'zh-Hant',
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
    await POST(request({ ...PASSAGE_REQUEST, context: { uiLanguage: 'zh-Hant' } }))

    // The lookup names the Traditional key, so the Simplified request below
    // cannot be handed this row by the database.
    expect(cacheRead()?.filters.ui_language).toBe('zh-Hant')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

/**
 * The prompt's cost and its provenance.
 *
 * The prompt used to print every lexicon definition two or three times, in
 * `Lexical Highlights`, `Temporal Word Meanings` and `Key Words`. Measured live
 * on 2026-11-15, that was 94.8% of the Hebrew prompt for Isaiah 53:5. These
 * tests read the body the route actually posted to the model, so a future
 * block cannot quietly reintroduce the duplication, and they pin the stamp that
 * says which prompt wrote a cache row.
 */
describe('POST /api/translation/ai prompt cost and provenance', () => {
  const DISTINCTIVE = 'covenant loyalty shown by keeping faith with a sworn agreement'

  function wordRow(wordIndex: number, strongs: string, lemma: string, definition: string): Row {
    return {
      book: 'Joel',
      chapter: 3,
      verse: 1,
      form: lemma,
      word_index: wordIndex,
      position: null,
      hebrew_words: {
        lemma,
        transliteration: 'x',
        strongs_number: strongs,
        definition,
        part_of_speech: 'noun',
        semantic_domain: ['Covenant'],
        frequency: 40 + wordIndex,
      },
    }
  }

  function postedPrompt(fetchMock: ReturnType<typeof vi.fn>): string {
    const call = fetchMock.mock.calls[0]
    const body = JSON.parse(String((call?.[1] as { body?: string } | undefined)?.body ?? '{}'))
    return body.messages?.[1]?.content ?? ''
  }

  it('sends each definition once, and none of the three old blocks', async () => {
    // The same word three times, then a second word: the repeated occurrences
    // are one lexicon row, not three copies of the same paragraph.
    state.rows.hebrew_occurrences = [
      wordRow(1, 'H1285', 'בְּרִית', `${DISTINCTIVE} (covenant)`),
      wordRow(2, 'H1285', 'בְּרִית', `${DISTINCTIVE} (covenant)`),
      wordRow(3, 'H1285', 'בְּרִית', `${DISTINCTIVE} (covenant)`),
      wordRow(4, 'H2617', 'חֶסֶד', `${DISTINCTIVE} (steadfast love)`),
    ]
    const fetchMock = mockDeepSeek(JSON.stringify({ translation: 'And it shall come to pass.' }))

    const { POST } = await loadRoute()
    await POST(request(PASSAGE_REQUEST))

    const prompt = postedPrompt(fetchMock)
    expect(prompt).toContain('**Lexicon (one entry per word; every field is stated once):**')
    expect(prompt.split(DISTINCTIVE).length - 1).toBe(2)
    expect(prompt).not.toContain('Lexical Highlights')
    expect(prompt).not.toContain('Temporal Word Meanings')
    expect(prompt).not.toContain('Key Words')
    // The output language is unchanged by this job; only the size moved.
    expect(prompt).toContain('into English')
  })

  it('reads a legacy row without a stamp, and does not stamp it retroactively', async () => {
    state.cacheHit = {
      id: 'row-legacy',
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
      confidence: null,
      confidence_breakdown: null,
      // Written before prompt provenance existed: no promptVersion key.
      metadata: { fallback: false },
      usage_count: 1,
      last_accessed: null,
    }
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
    // The row is readable and its provenance says exactly what is true: it is
    // not attributable to a named prompt.
    expect(aivPromptProvenance(state.cacheHit.metadata)).toEqual({
      status: 'legacy',
      version: null,
      fingerprint: null,
    })
    // Same for the source stamp: a row written before it existed reads as
    // legacy, never as a failure, and re-verification must not invent one.
    expect(
      aivSourceTextProvenance(state.cacheHit.metadata, String(state.cacheHit.original_text ?? '')),
    ).toEqual({ status: 'legacy', hash: null, current: null })

    // Re-verification may rewrite the payload, but it must not claim the row
    // came from the current prompt: those bytes were generated by another one.
    expect(JSON.stringify(state.updates)).not.toContain('promptVersion')
    for (const write of state.updates.filter((entry) => entry.table === 'cached_translations')) {
      const metadata = write.payload.metadata as Row | undefined
      if (!metadata) continue
      expect(metadata.promptVersion).toBeUndefined()
    }
  })

  it('distinguishes a stamped row from a legacy one in the same column', async () => {
    const stamped = { fallback: false, promptVersion: AIV_PROMPT_VERSION, promptFingerprint: 'cafebabe' }
    state.cacheHit = {
      id: 'row-current',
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
      confidence: null,
      confidence_breakdown: null,
      metadata: stamped,
      usage_count: 2,
      last_accessed: null,
    }
    mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST))

    expect(response.status).toBe(200)
    expect(aivPromptProvenance(stamped).status).toBe('current')
    expect(aivPromptProvenance({ fallback: false }).status).toBe('legacy')
  })
})

describe('POST /api/translation/ai operator regeneration', () => {
  const SECRET = 'regeneration-test-secret'

  function cachedRow(): Row {
    return {
      id: 'row-regen',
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
      confidence: null,
      confidence_breakdown: null,
      metadata: { fallback: false },
      usage_count: 7,
      last_accessed: null,
    }
  }

  afterEach(() => {
    delete process.env.AIV_REGENERATE_SECRET
  })

  it('ignores a cache hit only when the operator secret matches', async () => {
    process.env.AIV_REGENERATE_SECRET = SECRET
    state.cacheHit = cachedRow()
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST, { 'x-aiv-regenerate': 'not-the-secret' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('does not honour the header when no secret is configured', async () => {
    state.cacheHit = cachedRow()
    const fetchMock = mockDeepSeek('unused')

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST, { 'x-aiv-regenerate': '' }))

    expect((await response.json()).cached).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rebuilds a cached row through the normal write path and keeps its usage count', async () => {
    process.env.AIV_REGENERATE_SECRET = SECRET
    state.cacheHit = cachedRow()
    state.rows.hebrew_occurrences = [occurrenceRow('וְהָיָה')]
    const fetchMock = mockDeepSeek(
      JSON.stringify({
        translation: 'And it shall come to pass afterward.',
        insights: [],
        wordStudies: [],
      }),
    )

    const { POST } = await loadRoute()
    const response = await POST(request(PASSAGE_REQUEST, { 'x-aiv-regenerate': SECRET }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(state.upserts).toHaveLength(1)
    const payload = state.upserts[0].payload as Row
    // The same key was overwritten, so the row's usage history must survive.
    expect(payload.usage_count).toBe(7)
    expect(payload.original_text).toBe('וְהָיָה')
    // And the new bytes name both the prompt and the exact source they used.
    expect(payload.metadata).toMatchObject({
      promptVersion: AIV_PROMPT_VERSION,
      sourceTextHash: sourceTextHash(String(payload.original_text)),
    })
  })
})

/**
 * The two "excluded" rows from the Hebrew morpheme audit
 * (`docs/audits/2026-11-17-hebrew-morpheme-source-assessment.md` §6): Ezra 6:7
 * and 2 Chronicles 25:17. The audit treats their difference as lexical, so the
 * restamp phase skipped them — but they still satisfy the read path's gate
 * (in-order fragment, complete 1..N oracle run, every stored token present), so
 * `rederiveCachedOriginalText` rewrites `original_text` on the next cache hit
 * while the English stays untouched. These tests pin that behaviour and the
 * non-silent note the write now leaves.
 */
describe('POST /api/translation/ai excluded source rows', () => {
  const EZRA_STORED =
    'שְׁבֻ֕קוּ לַ/עֲבִידַ֖ת בֵּית דֵ֑ךְ פַּחַ֤ת וּ/לְ/שָׂבֵ֣י בֵּית דֵ֖ךְ יִבְנ֥וֹן עַל אַתְרֵֽ/הּ'
  const EZRA_ORACLE = [
    'שְׁבֻ֕קוּ',
    'לַ/עֲבִידַ֖ת',
    'בֵּית',
    'אֱלָהָ֣/א',
    'דֵ֑ךְ',
    'פַּחַ֤ת',
    'יְהוּדָיֵ/א֙',
    'וּ/לְ/שָׂבֵ֣י',
    'יְהוּדָיֵ֔/א',
    'בֵּית',
    'אֱלָהָ֥/א',
    'דֵ֖ךְ',
    'יִבְנ֥וֹן',
    'עַל',
    'אַתְרֵֽ/הּ',
  ]

  it('still rewrites Ezra 6:7 on a cache read and records needsRegeneration', async () => {
    state.cacheHit = {
      id: 'row-ezra-6-7',
      reference: 'Ezra 6:7',
      source_language: 'hebrew',
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: EZRA_STORED,
      transliteration: 'x',
      translation: 'Leave the work on this house of God alone; let the governor rebuild it on its site.',
      insights: [],
      word_studies: [],
      confidence: null,
      confidence_breakdown: null,
      // The live row: no derivation marker, no report, no hash.
      metadata: { model: 'deepseek-chat', fallback: false },
      usage_count: 1,
      last_accessed: null,
    }
    state.rows.aramaic_occurrences = EZRA_ORACLE.map((form, index) =>
      aramaicOccurrenceRow(form, index + 1, 6, 7, 'Ezra'),
    )
    state.rows.hebrew_occurrences = EZRA_ORACLE.map((form, index) =>
      hebrewBackfillRow(form, index + 1, 6, 7, 'Ezra'),
    )
    const fetchMock = mockDeepSeek('unused: a cache read must not call the model')

    const { POST } = await loadRoute()
    const response = await POST(
      request({ passage: 'Ezra 6:7', sourceLanguage: 'hebrew', translationStyle: 'theological', mode: 'auto' }),
    )
    expect(response.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()

    const write = state.updates.find((entry) => entry.table === 'cached_translations')
    expect(write).toBeDefined()
    expect(write!.payload.original_text).toBe(EZRA_ORACLE.join(' '))
    // The English is not rewritten by a source repair.
    expect(write!.payload.translation).toBeUndefined()
    const metadata = write!.payload.metadata as Row
    expect((metadata.originalTextDerivation as Row).verdict).toBe('restored')
    expect(metadata.needsRegeneration).toBe(true)
    // The lie this guard exists to prevent: a new hash over an unregenerated
    // English. The row must stay unattributable.
    expect(metadata.sourceTextHash).toBeUndefined()
  })
})
