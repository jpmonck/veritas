/**
 * The route's `exegete` branch, at the handler boundary.
 *
 * The implementation audit recorded "no authenticated `POST /api/chat` was
 * made": the mode's service was measured directly, but the wiring that turns a
 * request into a stored table was not. These tests cover that wiring, offline:
 *
 *   - `mode: 'exegete'` reaches `askExegete` with the requested depth;
 *   - the stored assistant row carries `metadata.exegesis`, so a reloaded
 *     thread renders the same table a fresh turn does;
 *   - when the mode CHECK still rejects `exegete` (SQLSTATE 23514), the
 *     conversation is stored as `general`, the fallback is annotated, and the
 *     table is still stored — the reader is never refused until an operator
 *     runs the migration.
 *
 * What this does NOT cover is the live database, the SSE transport, or the
 * browser; those need a signed-in session and are named in the audit.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ExegesisTurnResult } from '@/lib/services/exegesis'

const ANSWER = 'Seven qualifications stand behind the title, each with a passage that states it.'

const TABLE: ExegesisTurnResult['table'] = {
  depth: 'standard',
  rows: [
    {
      qualification: 'Born of a virgin',
      promise: { reference: 'Isaiah 7:14', text: 'Therefore the Lord himself will give you a sign.', source: 'ESV' },
      fulfilment: { reference: 'Matthew 1:23', text: 'Behold, the virgin shall conceive and bear a son.', source: 'ESV' },
      pairing: 'cross-reference',
      linkStrength: 'strong',
      confidence: 'linked',
      place: { value: 'Nazareth', provenance: 'reader' },
      time: { value: 'at his conception', provenance: 'reader' },
      event: null,
    },
  ],
  dropped: [],
  repaired: [],
  verification: {
    status: 'verified',
    checked: { rows: 1, references: 2, texts: 2, pairings: 1 },
    dropped: [],
    repaired: [],
  },
}

const TURN: ExegesisTurnResult = {
  answer: ANSWER,
  table: TABLE,
  verification: {
    status: 'verified',
    references: [],
    quotations: [],
    unverified: [],
    checked: { references: 0, quotations: 0 },
    unchecked: { references: 0, quotations: 0 },
  },
  modelCalls: 2,
  proposed: 1,
}

const state = vi.hoisted(() => ({
  inserted: [] as Array<Array<Record<string, unknown>>>,
  depths: [] as string[],
  /** When set, the first conversation insert fails with this error. */
  firstInsertError: null as { code: string; message: string } | null,
  inserts: 0,
  /** The `mode` value each conversation insert actually sent. */
  modes: [] as string[],
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }) },
    from(table: string) {
      if (table === 'study_conversations') {
        return {
          insert: (row: { mode?: string }) => {
            state.modes.push(String(row?.mode))
            return {
              select: () => ({
                single: async () => {
                  state.inserts += 1
                  if (state.inserts === 1 && state.firstInsertError) {
                    return { data: null, error: state.firstInsertError }
                  }
                  return { data: { id: 'conv-1' }, error: null }
                },
              }),
            }
          },
          select: () => ({
            eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
          }),
          update: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
          delete: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
        }
      }
      return {
        insert: (rows: unknown) => ({
          select: async () => {
            const list = rows as Array<Record<string, unknown>>
            state.inserted.push(list)
            return { data: list.map((row, index) => ({ id: `msg-${index}`, ...row })), error: null }
          },
        }),
        select: () => ({
          eq: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }),
        }),
      }
    },
  }),
}))

vi.mock('@/lib/services/exegesis', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/exegesis')>()
  return {
    ...actual,
    askExegete: async ({ depth }: { depth: string }) => {
      state.depths.push(depth)
      return TURN
    },
  }
})

type RouteModule = typeof import('@/app/api/chat/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/chat/route')
}

function request(body: Record<string, unknown>): NextRequest {
  return {
    json: async () => ({
      message: 'What are all the qualifications of the Christ?',
      mode: 'exegete',
      version: 'ESV',
      ...body,
    }),
    signal: new AbortController().signal,
    nextUrl: { searchParams: new URLSearchParams() },
  } as unknown as NextRequest
}

/** The stored assistant row from the single insert this turn made. */
function storedAssistant(): Record<string, unknown> | undefined {
  expect(state.inserted).toHaveLength(1)
  return state.inserted[0].find((row) => row.role === 'assistant')
}

beforeEach(() => {
  state.inserted.length = 0
  state.depths.length = 0
  state.firstInsertError = null
  state.inserts = 0
  state.modes.length = 0
})

describe('POST /api/chat — the exegete branch', () => {
  it('reaches askExegete with the requested depth', async () => {
    const { POST } = await loadRoute()
    const response = await POST(request({ depth: 'deep' }))

    expect(response.headers.get('content-type')).toContain('application/json')
    expect(state.depths).toEqual(['deep'])
    const body = (await response.json()) as { success: boolean; messages: Array<{ content: string }> }
    expect(body.success).toBe(true)
    expect(body.messages.map((message) => message.content)).toContain(ANSWER)
  })

  it('defaults the depth to standard when the request omits it', async () => {
    const { POST } = await loadRoute()
    await POST(request({}))
    expect(state.depths).toEqual(['standard'])
  })

  it('stores the table beside the prose, so a reload renders the same table', async () => {
    const { POST } = await loadRoute()
    await POST(request({}))

    const stored = storedAssistant()
    const metadata = stored?.metadata as {
      verification?: { status: string }
      exegesis?: { rows: unknown[]; depth: string; storage?: { fallback: boolean; storedMode: string } }
    }

    // The table is a sibling of the prose, never inside it.
    expect(stored?.content).toBe(ANSWER)
    expect(metadata?.exegesis?.rows).toHaveLength(1)
    expect(metadata?.exegesis?.depth).toBe('standard')
    expect(metadata?.verification?.status).toBe('verified')

    // The insert succeeded under the requested mode, so there is no fallback.
    expect(metadata?.exegesis?.storage).toMatchObject({ fallback: false, storedMode: 'exegete' })
    expect(state.modes).toEqual(['exegete'])
  })

  it('falls back to general when the mode CHECK rejects exegete, and still stores the table', async () => {
    // What PostgREST returns while study_conversations_mode_check still names
    // only the four older modes.
    state.firstInsertError = {
      code: '23514',
      message:
        'new row for relation "study_conversations" violates check constraint "study_conversations_mode_check"',
    }

    const { POST } = await loadRoute()
    const response = await POST(request({}))

    expect(response.headers.get('content-type')).toContain('application/json')
    const body = (await response.json()) as { success: boolean }
    expect(body.success).toBe(true)

    // Two inserts: the refused exegete attempt, then the accepted general one.
    expect(state.inserts).toBe(2)
    // The second insert really named `general`; the annotation is not the only
    // evidence that storage degraded.
    expect(state.modes).toEqual(['exegete', 'general'])

    const stored = storedAssistant()
    const metadata = stored?.metadata as {
      exegesis?: { rows: unknown[]; storage?: { requestedMode: string; storedMode: string; fallback: boolean; reason: string | null } }
    }

    // The reader still gets the table, and the turn says what storage did.
    expect(metadata?.exegesis?.rows).toHaveLength(1)
    expect(metadata?.exegesis?.storage).toMatchObject({
      requestedMode: 'exegete',
      storedMode: 'general',
      fallback: true,
    })
    expect(metadata?.exegesis?.storage?.reason).toContain('20261206120000_exegete_mode.sql')
  })

  it('does not swallow an unrelated insert error as a mode fallback', async () => {
    state.firstInsertError = { code: '23505', message: 'duplicate key value violates unique constraint' }

    const { POST } = await loadRoute()
    const response = await POST(request({}))

    expect(response.status).toBe(500)
    // The refused insert was not retried as general: the error is not the CHECK.
    expect(state.inserts).toBe(1)
    expect(state.inserted).toHaveLength(0)
  })
})
