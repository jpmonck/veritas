/**
 * The reader path, end to end at the handler boundary.
 *
 * `components/bible-reader.tsx` loads a chapter with POST /api/bible/verse
 * (`loadTraditionalTranslation`), so this is the route whose response has to
 * carry the signed-in reader's personal glosses. These tests invoke the real
 * App Router handler with a real `NextRequest`; only the edges are faked:
 *
 *   - `resolvePersonalLexiconViewer` is swapped for a per-test viewer, because
 *     minting a session cookie would need a running Supabase.
 *   - The corpus is an in-memory `@supabase/supabase-js` fake, as in
 *     tests/personal-lexicon/display-wiring.test.ts.
 *   - `getVerseResult` (the upstream English provider) is stubbed; network
 *     access is disabled by tests/setup.ts.
 *   - The verse count is pinned so the chapter loop is one verse long.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  viewer: null as { client: unknown; userId: string } | null,
  viewerLookups: 0,
  /** Pinned chapter length, so a test can make the verse loop more than one. */
  expectedVerses: 1,
}))

vi.mock('@/lib/services/personal-lexicon-viewer', () => ({
  resolvePersonalLexiconViewer: async () => {
    state.viewerLookups += 1
    return state.viewer
  },
}))

// WEB/KJV chapter reads are one helloao document now, not a per-verse loop.
// Serve the same pinned chapter length the personal-overlay tests expect.
vi.mock('@/lib/services/public-domain-english', () => ({
  fetchPublicDomainPsalmChapter: async () => null,
  fetchPublicDomainChapter: async () =>
    Array.from({ length: state.expectedVerses }, (_, index) => ({
      verse: index + 1,
      text: `Chapter text for ${index + 1}.`,
    })),
}))

// The route spends a durable quota on the few chapter reads that still fan out
// per verse. These tests are about the personal-gloss overlay, so the limiter
// is an allow-all edge: the quota itself is pinned in
// tests/security/rate-limit-policies.test.ts and tests/api/bible-verse-route.test.ts.
vi.mock('@/lib/rate-limit/limiter', () => {
  const decision = () => ({
    allowed: true,
    limit: 100,
    remaining: 99,
    resetAt: new Date('2026-01-01T00:00:00Z'),
    retryAfterSeconds: 0,
    degraded: true,
  })
  return {
    consumePolicy: async () => decision(),
    consumeBuckets: async () => decision(),
    consumeGlobalBurst: () => decision(),
    consumeMemoryBucket: () => decision(),
  }
})

// The service constructor starts a cache-cleanup interval and the route owns a
// module-level instance. Subclassing lets us clear it; `getVerseResult` is
// spied on the real prototype below.
vi.mock('@/lib/services/bible-data-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/bible-data-service')>()
  class BibleDataServiceForTests extends actual.BibleDataService {
    constructor() {
      super()
      clearInterval(
        (this as unknown as { cleanupInterval?: NodeJS.Timeout | null }).cleanupInterval ?? undefined,
      )
    }
  }
  return {
    ...actual,
    BibleDataService: BibleDataServiceForTests,
    __baseBibleDataService: actual.BibleDataService,
  }
})

vi.mock('@/lib/bible/chapter-verse-counts', () => ({
  expectedVerseCount: () => state.expectedVerses,
  omittedVerseNumbers: () => new Set<number>(),
}))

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

    order(): this {
      return this
    }

    limit(): this {
      return this
    }

    range(): this {
      return this
    }

    private matching(): Row[] {
      return (state.rows[this.table] ?? []).filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      const rows = this.matching()
      return Promise.resolve({ data: rows, error: null, count: rows.length }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

const CORE_DEFINITION = 'word, speech, divine utterance, reason'
const PERSONAL_GLOSS = 'the Word (my note)'

function greekOccurrence(overrides: Row = {}): Row {
  return {
    book: 'John',
    chapter: 1,
    verse: 1,
    position: 1,
    form: 'λόγος',
    context_window: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    text_base: 'na',
    greek_word_id: 'w-logos',
    greek_words: {
      lemma: 'λόγος',
      transliteration: 'logos',
      strongs_number: 'G3056',
      definition: CORE_DEFINITION,
      part_of_speech: 'Noun',
      semantic_domain: [],
      frequency: 330,
    },
    ...overrides,
  }
}

function personalRow(overrides: Row = {}): Row {
  return {
    id: 'personal-1',
    user_id: 'user-1',
    surface_form: 'λόγος',
    normalized_form: 'λογος',
    phonetic_key: '',
    language: 'greek',
    strongs_number: 'G3056',
    lemma: 'λόγος',
    gloss: PERSONAL_GLOSS,
    row_kind: 'gloss',
    suppressed_gloss: null,
    created_at: '2026-10-01T00:00:00.000Z',
    updated_at: '2026-10-01T00:00:00.000Z',
    ...overrides,
  }
}

async function createViewer(rows: Row[]) {
  const { createFakeSupabase } = await import('./fake-supabase')
  const fake = createFakeSupabase(() => ({ data: rows, error: null }))
  return { viewer: { client: fake.client, userId: 'user-1' }, calls: fake.calls }
}

async function createBrokenViewer(error: { code?: string; message: string }) {
  const { createFakeSupabase } = await import('./fake-supabase')
  const fake = createFakeSupabase(() => ({ data: null, error }))
  return { viewer: { client: fake.client, userId: 'user-1' }, calls: fake.calls }
}

async function postChapter(
  options: { signedIn?: boolean; reference?: string; version?: string } = {},
) {
  const { POST } = await import('@/app/api/bible/verse/route')
  const { NextRequest } = await import('next/server')
  const response = await POST(
    new NextRequest('http://localhost/api/bible/verse', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        // The route checks for the Supabase session cookie before doing an auth
        // round trip, so a signed-in request has to carry a plausible one.
        ...(options.signedIn ? { cookie: 'sb-test-auth-token=test-session' } : {}),
      },
      body: JSON.stringify({
        reference: options.reference ?? 'John 1',
        version: options.version ?? 'WEB',
      }),
    }),
  )
  return { response, body: await response.json() }
}

beforeEach(async () => {
  state.rows = {
    greek_occurrences: [greekOccurrence()],
    hebrew_occurrences: [],
    aramaic_occurrences: [],
  }
  state.viewer = null
  state.viewerLookups = 0
  state.expectedVerses = 1

  const { resetPersonalLexiconTableCache } = await import('@/lib/services/personal-lexicon')
  resetPersonalLexiconTableCache()

  const mod = (await import('@/lib/services/bible-data-service')) as unknown as {
    __baseBibleDataService: { prototype: object }
  }
  const prototype = mod.__baseBibleDataService.prototype as {
    getVerseResult: (reference: string, version?: string) => Promise<unknown>
  }
  vi.spyOn(prototype, 'getVerseResult').mockImplementation(async (reference: string) => ({
    ok: true,
    verse: { reference, text: `Chapter text for ${reference}.`, version: 'WEB' },
  }))
})

describe('POST /api/bible/verse with a signed-in viewer', () => {
  it('returns the personal layer on the original-language word the reader shows', async () => {
    const { viewer } = await createViewer([personalRow()])
    state.viewer = viewer

    const { response, body } = await postChapter({ signedIn: true })

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.verses).toHaveLength(1)
    expect(body.personalGlosses).toEqual({
      verses: [
        {
          verse: 1,
          words: [
            {
              form: 'λόγος',
              transliteration: 'logos',
              strongsNumber: 'G3056',
              language: 'greek',
              gloss: PERSONAL_GLOSS,
              layer: 'personal',
              suppressedCoreGlosses: [],
            },
          ],
        },
      ],
    })
    // The core definition is not rewritten in the chapter text payload, and the
    // overlay never leaks into the English verses.
    expect(JSON.stringify(body.verses)).not.toContain(PERSONAL_GLOSS)
  })

  it('reads the viewer’s rows once for a whole chapter, not once per verse', async () => {
    // A chapter long enough that a per-verse read would show up. The personal
    // rows behind every verse are the same rows, so they are fetched once and
    // handed to each read. Without that, a thirty-verse chapter issued
    // thirty-one identical queries for one user.
    state.expectedVerses = 3
    state.rows.greek_occurrences = [1, 2, 3].map((verse) => greekOccurrence({ verse }))
    const { viewer, calls } = await createViewer([personalRow()])
    state.viewer = viewer

    const { body } = await postChapter({ signedIn: true })

    expect(body.verses).toHaveLength(3)
    // At least one verse is annotated (the fixture's corpus serves verse 1)…
    expect(body.personalGlosses.verses.length).toBeGreaterThan(0)
    // …and whichever verses were annotated, the rows were read once.
    expect(calls.filter((call) => call.table === 'personal_lexicon_entries')).toHaveLength(1)
  })

  it('never asks an external provider to decorate a verse the corpus does not hold', async () => {
    // A chapter render must not turn into a research read: when the stored
    // corpus has no words for the verse there is nothing to overlay, and
    // UnfoldingWord/STEP/Bible SuperSearch are not consulted. Without
    // `databaseOnly` this path issued those calls per verse.
    state.rows.greek_occurrences = []
    const { viewer } = await createViewer([personalRow()])
    state.viewer = viewer

    const fetchSpy = vi.mocked(globalThis.fetch)
    const before = fetchSpy.mock.calls.length
    const { body } = await postChapter({ signedIn: true })

    expect(body.verses).toHaveLength(1)
    expect(body).not.toHaveProperty('personalGlosses')
    expect(fetchSpy.mock.calls.length).toBe(before)
  })

  it('marks a suppressed core sense as absent-with-marker, not as a swapped gloss', async () => {
    const { viewer } = await createViewer([
      personalRow({
        id: 'suppression-1',
        gloss: null,
        row_kind: 'suppression',
        suppressed_gloss: CORE_DEFINITION,
      }),
    ])
    state.viewer = viewer

    const { body } = await postChapter({ signedIn: true })

    expect(body.personalGlosses.verses[0].words[0]).toMatchObject({
      form: 'λόγος',
      gloss: '',
      layer: 'suppression',
      suppressedCoreGlosses: [CORE_DEFINITION],
    })
  })
})

describe('POST /api/bible/verse without a viewer', () => {
  it('answers exactly as before: no personal key, no personal query', async () => {
    const { response, body } = await postChapter()

    expect(response.status).toBe(200)
    expect(body).not.toHaveProperty('personalGlosses')
    expect(JSON.stringify(body)).not.toContain('personalGlosses')
    // Today's payload keys, and nothing added.
    expect(Object.keys(body).sort()).toEqual([
      'complete',
      'expectedVerses',
      'missing',
      'reference',
      'success',
      'verses',
      'version',
    ])
    // The viewer factory is not even called: no session cookie means no auth
    // round trip, and no personal-table read, so the read is unchanged.
    expect(state.viewerLookups).toBe(0)
  })

  it('is byte-identical when a session lookup runs but yields no overlay', async () => {
    const anonymous = await postChapter()

    // A cookie that resolves to no user, and a signed-in user with no personal
    // rows, both take the lookup path and must still produce today's payload.
    state.viewer = null
    const staleCookie = await postChapter({ signedIn: true })

    const { viewer } = await createViewer([])
    state.viewer = viewer
    const emptyLexicon = await postChapter({ signedIn: true })

    expect(JSON.stringify(staleCookie.body)).toBe(JSON.stringify(anonymous.body))
    expect(JSON.stringify(emptyLexicon.body)).toBe(JSON.stringify(anonymous.body))
  })
})

describe('degradation', () => {
  it('degrades to core-only when the personal table is missing, without a 500', async () => {
    const { viewer, calls } = await createBrokenViewer({
      code: '42P01',
      message: 'relation "public.personal_lexicon_entries" does not exist',
    })
    state.viewer = viewer

    const { response, body } = await postChapter({ signedIn: true })

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body).not.toHaveProperty('personalGlosses')
    const { isPersonalLexiconTableMissingForProcess } = await import(
      '@/lib/services/personal-lexicon'
    )
    expect(isPersonalLexiconTableMissingForProcess()).toBe(true)
    // The absence is learned once and cached for the process.
    expect(calls).toHaveLength(1)
  })

  it('keeps the chapter when the personal query fails for another reason', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { viewer } = await createBrokenViewer({
      code: '42501',
      message: 'permission denied for table personal_lexicon_entries',
    })
    state.viewer = viewer

    const { response, body } = await postChapter({ signedIn: true })

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body).not.toHaveProperty('personalGlosses')
    warn.mockRestore()
  })
})

describe('per-request viewers on the shared route service', () => {
  it('does not serve one user the previous user’s overlay', async () => {
    const first = await createViewer([personalRow()])
    const second = await createViewer([])

    state.viewer = first.viewer
    const personalised = await postChapter({ signedIn: true })
    expect(personalised.body.personalGlosses.verses[0].words[0].gloss).toBe(PERSONAL_GLOSS)

    state.viewer = second.viewer
    const otherUser = await postChapter({ signedIn: true })
    expect(otherUser.body).not.toHaveProperty('personalGlosses')

    state.viewer = null
    const anonymous = await postChapter()
    expect(anonymous.body).not.toHaveProperty('personalGlosses')

    // And back again: nothing from the middle request was cached against the
    // first user either.
    state.viewer = first.viewer
    const again = await postChapter({ signedIn: true })
    expect(again.body.personalGlosses.verses[0].words[0].gloss).toBe(PERSONAL_GLOSS)
  })
})
