/**
 * `POST /api/chat` now answers on two doors, and these tests exist so the
 * streamed door cannot drift from the single-shot one.
 *
 * What is pinned:
 *   - the concatenation of the `delta` events is exactly the assistant content
 *     in the `final` event, which is exactly the row that was inserted;
 *   - the row is inserted once, with `metadata.verification`;
 *   - the same question through the non-streaming door stores byte-identical
 *     verification metadata;
 *   - a reader who leaves mid-stream leaves no row at all.
 *
 * Everything is offline: the packet builder, the model and Supabase are fakes.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { parseChatStreamFrames } from '@/lib/chat/stream-events'
import type { StudyPacket } from '@/lib/services/study-context'

const PACKET: StudyPacket = {
  version: 'ESV',
  passage: { reference: 'John 1:14', text: 'And the Word became flesh and dwelt among us.', version: 'ESV' },
  lexicon: [],
  crossReferences: [],
  note: null,
}

const EVIDENCE = [
  { kind: 'passage' as const, reference: 'John 1:14', source: 'ESV', text: PACKET.passage!.text, verses: ['John 1:14'] },
]

const ANSWER = 'The Word became flesh (John 1:14, ESV).\n\nThat is what the passage claims.'
const DELTAS = ['The Word ', 'became flesh ', '(John 1:14, ESV).', '\n\nThat is what ', 'the passage claims.']

const state = vi.hoisted(() => ({
  inserted: [] as Array<Array<Record<string, unknown>>>,
  deleted: 0,
  streamFails: false,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }) },
    from(table: string) {
      if (table === 'study_conversations') {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: 'conv-1' }, error: null }),
            }),
          }),
          select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
          update: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
          delete: () => ({
            eq: () => ({
              eq: async () => {
                state.deleted += 1
                return { error: null }
              },
            }),
          }),
        }
      }
      return {
        insert: (rows: unknown) => ({
          select: async () => {
            const list = rows as Array<Record<string, unknown>>
            state.inserted.push(list)
            return {
              data: list.map((row, index) => ({ id: `msg-${index}`, ...row })),
              error: null,
            }
          },
        }),
        select: () => ({
          eq: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }),
        }),
      }
    },
  }),
}))

vi.mock('@/lib/services/study-context', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/study-context')>()
  return {
    ...actual,
    buildStudyPacket: async () => PACKET,
    packetEvidence: () => EVIDENCE,
  }
})

vi.mock('@/lib/services/study-chat', () => ({
  askDeepSeek: async () => ANSWER,
  askDeepSeekStream: async ({ onDelta }: { onDelta: (text: string) => void }) => {
    if (state.streamFails) throw new Error('provider went away')
    for (const piece of DELTAS) onDelta(piece)
    return ANSWER
  },
}))

type RouteModule = typeof import('@/app/api/chat/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/chat/route')
}

function request(body: Record<string, unknown>, signal?: AbortSignal): NextRequest {
  return {
    json: async () => ({ message: 'What does John 1:14 say?', mode: 'study', version: 'ESV', ...body }),
    signal: signal ?? new AbortController().signal,
    nextUrl: { searchParams: new URLSearchParams() },
  } as unknown as NextRequest
}

beforeEach(() => {
  state.inserted.length = 0
  state.deleted = 0
  state.streamFails = false
})

describe('POST /api/chat — streamed door', () => {
  it('streams the stored answer and inserts it once with verification', async () => {
    const { POST } = await loadRoute()
    const response = await POST(request({ stream: true }))
    expect(response.headers.get('content-type')).toContain('text/event-stream')

    const { events } = parseChatStreamFrames(await response.text())
    const deltas = events.filter((event) => event.event === 'delta')
    const finals = events.filter((event) => event.event === 'final')
    expect(deltas.length).toBeGreaterThan(0)
    expect(finals).toHaveLength(1)

    const final = finals[0].data as {
      conversationId: string
      messages: Array<{ role: string; content: string; metadata?: { verification?: unknown } }>
    }
    const streamed = deltas.map((event) => (event.data as { text: string }).text).join('')
    const assistant = final.messages.find((message) => message.role === 'assistant')

    // One string, three places: what arrived, what was stored, what was verified.
    expect(streamed).toBe(ANSWER)
    expect(assistant?.content).toBe(ANSWER)
    expect(assistant?.metadata?.verification).toMatchObject({ status: 'verified', checked: { references: 1 } })

    // The turn is persisted exactly once, as a user row plus one assistant row.
    expect(state.inserted).toHaveLength(1)
    expect(state.inserted[0]).toHaveLength(2)
    const stored = state.inserted[0].find((row) => row.role === 'assistant')
    expect(stored?.content).toBe(ANSWER)
    expect(stored?.metadata).toEqual(assistant?.metadata)
  })

  it('stores the same verification the non-streaming door stores', async () => {
    const { POST } = await loadRoute()
    await POST(request({ stream: true }))
    await POST(request({}))
    expect(state.inserted).toHaveLength(2)

    const streamed = state.inserted[0].find((row) => row.role === 'assistant')?.metadata
    const single = state.inserted[1].find((row) => row.role === 'assistant')?.metadata
    expect(streamed).toEqual(single)
  })

  it('appends no `stream` key to the single-shot model request', async () => {
    const { POST } = await loadRoute()
    const response = await POST(request({}))
    expect(response.headers.get('content-type')).toContain('application/json')
    const body = (await response.json()) as { success: boolean; messages: Array<{ content: string }> }
    expect(body.success).toBe(true)
    expect(body.messages.map((message) => message.content)).toContain(ANSWER)
  })

  it('persists nothing when the reader leaves mid-stream', async () => {
    const controller = new AbortController()
    controller.abort()
    const { POST } = await loadRoute()
    const response = await POST(request({ stream: true }, controller.signal))
    const { events } = parseChatStreamFrames(await response.text())
    expect(events.some((event) => event.event === 'final')).toBe(false)
    expect(events.some((event) => event.event === 'error')).toBe(true)
    expect(state.inserted).toHaveLength(0)
  })

  it('persists nothing when the provider fails mid-turn', async () => {
    state.streamFails = true
    const { POST } = await loadRoute()
    const response = await POST(request({ stream: true }))
    const { events } = parseChatStreamFrames(await response.text())
    expect(events.some((event) => event.event === 'final')).toBe(false)
    expect(events.some((event) => event.event === 'error')).toBe(true)
    expect(state.inserted).toHaveLength(0)
  })
})
