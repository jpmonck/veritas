/**
 * `GET /api/sermons/recent` must never hand back an expiring link as if it were
 * playable audio.
 *
 * `sermon_runs.audio_url` stores a signed URL minted at generation time. Those
 * expire after seven days, so returning the stored column would show dead audio
 * to a returning user. The route therefore mints a fresh URL from the
 * deterministic object path whenever an audio hash is stored.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  rows: [] as Record<string, unknown>[],
  signedCalls: [] as Array<{ userId: string; runId: string; hash: string }>,
  signedUrl: null as string | null,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            limit: async () => ({ data: state.rows, error: null }),
          }),
        }),
      }),
    }),
  }),
}))

vi.mock('@/lib/services/sermon-audio-storage', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/sermon-audio-storage')>()
  return {
    ...actual,
    signedAudioUrl: async (userId: string, runId: string, hash: string) => {
      state.signedCalls.push({ userId, runId, hash })
      return state.signedUrl
    },
  }
})

beforeEach(() => {
  state.rows = []
  state.signedCalls = []
  state.signedUrl = null
})

async function loadRoute() {
  return import('@/app/api/sermons/recent/route')
}

describe('GET /api/sermons/recent', () => {
  it('mints a fresh signed URL instead of returning the expired stored one', async () => {
    state.rows = [
      {
        id: 'run-1',
        audio_content_hash: 'abc123',
        audio_url: 'https://example.test/expired?token=old',
      },
    ]
    state.signedUrl = 'https://example.test/fresh?token=new'

    const { GET } = await loadRoute()
    const response = await GET({} as NextRequest)
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(state.signedCalls).toEqual([{ userId: 'user-1', runId: 'run-1', hash: 'abc123' }])
    expect(body.sermons[0].audio_url).toBe('https://example.test/fresh?token=new')
  })

  it('reports null audio when a fresh URL cannot be minted', async () => {
    state.rows = [
      {
        id: 'run-1',
        audio_content_hash: 'abc123',
        audio_url: 'https://example.test/expired?token=old',
      },
    ]
    state.signedUrl = null

    const { GET } = await loadRoute()
    const body = await (await GET({} as NextRequest)).json()

    // Not the stale link: presenting it would be presenting dead audio.
    expect(body.sermons[0].audio_url).toBeNull()
  })

  it('leaves a run without audio alone and asks for no signed URL', async () => {
    state.rows = [{ id: 'run-2', audio_content_hash: null, audio_url: null }]

    const { GET } = await loadRoute()
    const body = await (await GET({} as NextRequest)).json()

    expect(state.signedCalls).toEqual([])
    expect(body.sermons[0].audio_url).toBeNull()
  })
})
