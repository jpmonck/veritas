/**
 * `GET /api/chat/[id]` is the read path the `/study/[id]` page now shares.
 *
 * What is pinned here is the authorisation answer, because it is the one that
 * can leak: a thread that is absent, malformed or owned by a second reader must
 * all answer **404** with the same body, never 403. The mock records the filters
 * the reader applies so the query's own `user_id` scope is visible too; the live
 * policies are exercised separately against the hosted database.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>
type Failure = { message: string } | null

interface FakeBuilder {
  select: (...args: unknown[]) => FakeBuilder
  eq: (column: string, value: unknown) => FakeBuilder
  order: (...args: unknown[]) => FakeBuilder
  maybeSingle: () => Promise<{ data: Row | null; error: Failure }>
  readonly data: Row[] | Row | null
  readonly error: Failure
}

const state = vi.hoisted(() => ({
  configured: true,
  user: { id: 'owner-user' } as { id: string } | null,
  conversation: null as Row | null,
  messages: [] as Row[],
  conversationError: null as Failure,
  messagesError: null as Failure,
  queries: [] as Array<{ table: string; filters: Record<string, unknown> }>,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => {
    if (!state.configured) return null
    return {
      auth: { getUser: async () => ({ data: { user: state.user }, error: null }) },
      from(table: string) {
        const filters: Record<string, unknown> = {}
        const query = { table, filters }
        state.queries.push(query)

        const builder: FakeBuilder = {
          select: () => builder,
          eq: (column: string, value: unknown) => {
            filters[column] = value
            return builder
          },
          order: () => builder,
          maybeSingle: async () =>
            table === 'study_conversations'
              ? { data: state.conversation, error: state.conversationError }
              : { data: null, error: null },
          get data() {
            return table === 'study_messages' ? state.messages : null
          },
          get error() {
            return table === 'study_messages' ? state.messagesError : null
          },
        }

        return builder
      },
    }
  },
}))

const OWNED_ID = '11111111-1111-4111-8111-111111111111'
const OTHER_ID = '22222222-2222-4222-8222-222222222222'

const CONVERSATION: Row = {
  id: OWNED_ID,
  title: 'What does John 1:14 say?',
  mode: 'study',
  bible_version: 'ESV',
  updated_at: '2026-12-03T00:00:00.000Z',
}

const MESSAGES: Row[] = [
  {
    id: 'message-1',
    role: 'user',
    content: 'What does John 1:14 say?',
    packet: null,
    metadata: {},
    created_at: '2026-12-03T00:00:00.000Z',
  },
  {
    id: 'message-2',
    role: 'assistant',
    content: 'The Word became flesh.',
    packet: null,
    metadata: {},
    created_at: '2026-12-03T00:00:01.000Z',
  },
]

async function loadRoute(): Promise<typeof import('@/app/api/chat/[id]/route')> {
  vi.resetModules()
  return import('@/app/api/chat/[id]/route')
}

function context(id: string) {
  return { params: Promise.resolve({ id }) }
}

const REQUEST = {} as NextRequest

beforeEach(() => {
  state.configured = true
  state.user = { id: 'owner-user' }
  state.conversation = null
  state.messages = []
  state.conversationError = null
  state.messagesError = null
  state.queries.length = 0
})

describe('GET /api/chat/[id] — who may read a thread', () => {
  it('answers 401 to an anonymous caller', async () => {
    state.user = null
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context(OWNED_ID))
    expect(response.status).toBe(401)
  })

  it("answers 404, not 403, for a thread the caller does not own", async () => {
    // The query is scoped to the caller, so another reader's row is simply not
    // there. The answer must be indistinguishable from an id that never existed.
    state.conversation = null
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context(OTHER_ID))
    const body = (await response.json()) as { success: boolean; error: string }

    expect(response.status).toBe(404)
    expect(response.status).not.toBe(403)
    expect(body.error).toBe('Conversation not found.')
  })

  it('scopes the conversation lookup to the signed-in user', async () => {
    state.conversation = CONVERSATION
    state.messages = MESSAGES
    const { GET } = await loadRoute()
    await GET(REQUEST, context(OWNED_ID))

    expect(state.queries[0]).toEqual({
      table: 'study_conversations',
      filters: { id: OWNED_ID, user_id: 'owner-user' },
    })
    expect(state.queries[1]).toEqual({
      table: 'study_messages',
      filters: { conversation_id: OWNED_ID, user_id: 'owner-user' },
    })
  })

  it('returns the stored turns for its owner', async () => {
    state.conversation = CONVERSATION
    state.messages = MESSAGES
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context(OWNED_ID))
    const body = (await response.json()) as {
      success: boolean
      conversation: Row
      messages: Row[]
    }

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.conversation.id).toBe(OWNED_ID)
    expect(body.messages.map((message) => message.content)).toEqual([
      'What does John 1:14 say?',
      'The Word became flesh.',
    ])
  })

  it('answers 404 for a malformed id without touching the database', async () => {
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context('not-a-uuid'))
    expect(response.status).toBe(404)
    expect(state.queries).toEqual([])
  })

  it('answers 500 when Supabase is not configured', async () => {
    state.configured = false
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context(OWNED_ID))
    expect(response.status).toBe(500)
  })

  it('answers 500 when the lookup itself fails', async () => {
    state.conversationError = { message: 'connection reset' }
    const { GET } = await loadRoute()
    const response = await GET(REQUEST, context(OWNED_ID))
    expect(response.status).toBe(500)
  })
})
