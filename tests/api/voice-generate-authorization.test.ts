/**
 * Authorization regressions for `POST /api/voice/generate`.
 *
 * The bug: the route used the service-role key to read any run's user_id and
 * then wrote audio into that run. These tests pin the replacement contract:
 *
 *   - no session                    -> 401, nothing generated, nothing written
 *   - another user's / unknown run  -> 404, nothing generated, nothing written
 *   - own run                       -> generation + storage + update happen
 *   - no run id                     -> generation works for the signed-in user
 *
 * The service-role fake records every table/bucket call, so the tests can prove
 * the non-owner path never touched storage or `sermon_runs`.
 *
 * Everything is offline: ElevenLabs, the user-scoped client and the
 * service-role client are replaced.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const VOICE = 'pNInz6obpgDQGcFmaJgB'
const OWNER_ID = 'user-owner'
const OTHER_ID = 'user-other'
const RUN_ID = '11111111-1111-4111-8111-111111111111'

const state = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authError: null as unknown,
  runOwner: 'user-owner',
  runExists: true,
  runError: null as unknown,
  profile: { preferred_voice_id: 'pNInz6obpgDQGcFmaJgB' } as
    | { preferred_voice_id: string }
    | null,
  profileError: null as unknown,
  generatorCalls: [] as Array<{ method: string; args: any[] }>,
  userQueries: [] as Array<{
    table: string
    columns: string | null
    filters: Record<string, unknown>
  }>,
  bucketCalls: [] as Array<{ id: string; options: unknown }>,
  updateBucketCalls: [] as Array<{ id: string; options: unknown }>,
  createBucketError: null as unknown,
  uploadCalls: [] as Array<{ bucket: string; path: string; options: unknown }>,
  signedUrlCalls: [] as Array<{ bucket: string; path: string; ttl: number }>,
  serviceTableCalls: [] as string[],
  runUpdates: [] as Array<{ payload: Record<string, unknown>; filters: Record<string, unknown> }>,
}))

vi.mock('@/lib/services/elevenlabs-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/elevenlabs-service')>()

  const respond =
    (method: string) =>
    async (...args: any[]) => {
      state.generatorCalls.push({ method, args })
      return Buffer.from(`audio-${method}`)
    }

  return {
    ...actual,
    elevenLabsService: {
      generatePodcastAudio: respond('generatePodcastAudio'),
      generateDevotionalAudio: respond('generateDevotionalAudio'),
      generateSermonAudio: respond('generateSermonAudio'),
      textToSpeech: respond('textToSpeech'),
      getVoices: respond('getVoices'),
    },
  }
})

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: state.user },
        error: state.authError,
      }),
    },
    from: (table: string) => {
      let columns: string | null = null
      const filters: Record<string, unknown> = {}

      const builder: any = {
        select(value: string) {
          columns = value
          return builder
        },
        eq(column: string, value: unknown) {
          filters[column] = value
          return builder
        },
        maybeSingle: async () => {
          state.userQueries.push({ table, columns, filters: { ...filters } })

          if (table === 'sermon_runs') {
            if (state.runError) return { data: null, error: state.runError }
            const owns =
              state.runExists &&
              filters.id === RUN_ID &&
              filters.user_id === state.runOwner
            return { data: owns ? { id: RUN_ID } : null, error: null }
          }

          if (table === 'user_profiles') {
            return {
              data: filters.user_id === state.user?.id ? state.profile : null,
              error: state.profileError,
            }
          }

          return { data: null, error: null }
        },
      }

      return builder
    },
  }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    storage: {
      createBucket: async (id: string, options: unknown) => {
        state.bucketCalls.push({ id, options })
        return { error: state.createBucketError }
      },
      updateBucket: async (id: string, options: unknown) => {
        state.updateBucketCalls.push({ id, options })
        return { error: null }
      },
      from: (bucket: string) => ({
        upload: async (path: string, _body: unknown, options: unknown) => {
          state.uploadCalls.push({ bucket, path, options })
          return { error: null }
        },
        createSignedUrl: async (path: string, ttl: number) => {
          state.signedUrlCalls.push({ bucket, path, ttl })
          return { data: { signedUrl: `https://signed.test/${path}?ttl=${ttl}` }, error: null }
        },
        getPublicUrl: () => {
          throw new Error('the route must not mint a public URL')
        },
      }),
    },
    from: (table: string) => {
      state.serviceTableCalls.push(table)
      return {
        update: (payload: Record<string, unknown>) => {
          const filters: Record<string, unknown> = {}
          const chain: any = {
            eq(column: string, value: unknown) {
              filters[column] = value
              return chain
            },
            then(resolve: (value: unknown) => unknown) {
              state.runUpdates.push({ payload, filters: { ...filters } })
              return Promise.resolve({ error: null }).then(resolve)
            },
          }
          return chain
        },
      }
    },
  }),
}))

type RouteModule = typeof import('@/app/api/voice/generate/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/voice/generate/route')
}

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

beforeEach(() => {
  state.user = null
  state.authError = null
  state.runOwner = OWNER_ID
  state.runExists = true
  state.runError = null
  state.profile = { preferred_voice_id: VOICE }
  state.profileError = null
  state.generatorCalls = []
  state.userQueries = []
  state.bucketCalls = []
  state.updateBucketCalls = []
  state.createBucketError = null
  state.uploadCalls = []
  state.signedUrlCalls = []
  state.serviceTableCalls = []
  state.runUpdates = []
})

describe('POST /api/voice/generate authorization', () => {
  it('rejects an anonymous caller with 401 before generating or writing', async () => {
    const { POST } = await loadRoute()

    const response = await POST(request({ text: 'Hello', sermonRunId: RUN_ID }))
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body).toMatchObject({ success: false, error: 'Unauthorized' })
    expect(state.generatorCalls).toEqual([])
    expect(state.uploadCalls).toEqual([])
    expect(state.runUpdates).toEqual([])
    expect(state.serviceTableCalls).toEqual([])
  })

  it("rejects another user's run with 404 and touches neither storage nor the run", async () => {
    state.user = { id: OTHER_ID }
    state.runOwner = OWNER_ID

    const { POST } = await loadRoute()
    const response = await POST(request({ text: 'Hello', sermonRunId: RUN_ID }))
    const body = await response.json()

    // 404 for both "not found" and "not yours": a 403 here would be an id oracle.
    expect(response.status).toBe(404)
    expect(body).toMatchObject({ success: false })
    expect(state.generatorCalls).toEqual([])
    expect(state.bucketCalls).toEqual([])
    expect(state.uploadCalls).toEqual([])
    expect(state.signedUrlCalls).toEqual([])
    expect(state.runUpdates).toEqual([])
    expect(state.serviceTableCalls).toEqual([])

    // The ownership query is filtered by the caller, so no other user's
    // user_id is ever read.
    expect(state.userQueries).toEqual([
      {
        table: 'sermon_runs',
        columns: 'id',
        filters: { id: RUN_ID, user_id: OTHER_ID },
      },
    ])
  })

  it('returns 404 for an unknown run id', async () => {
    state.user = { id: OWNER_ID }
    state.runExists = false

    const { POST } = await loadRoute()
    const response = await POST(request({ text: 'Hello', sermonRunId: RUN_ID }))

    expect(response.status).toBe(404)
    expect(state.generatorCalls).toEqual([])
    expect(state.uploadCalls).toEqual([])
    expect(state.runUpdates).toEqual([])
  })

  it('generates, stores privately and updates the run for its owner', async () => {
    state.user = { id: OWNER_ID }

    const { POST } = await loadRoute()
    const response = await POST(
      request({ text: 'Hello', type: 'sermon', sermonRunId: RUN_ID }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.audioUrl).toMatch(/^https:\/\/signed\.test\//)
    expect(body.audioContentHash).toMatch(/^[a-f0-9]{64}$/)

    // Voice came from the caller's own profile.
    expect(state.generatorCalls).toEqual([
      { method: 'generateSermonAudio', args: ['Hello', VOICE] },
    ])

    // The bucket is created/kept private; no public URL path is used.
    expect(state.bucketCalls).toEqual([
      { id: 'sermon-audio', options: { public: false } },
    ])

    expect(state.uploadCalls).toHaveLength(1)
    expect(state.uploadCalls[0].bucket).toBe('sermon-audio')
    // Owner-prefixed path so a storage policy can also enforce ownership.
    expect(state.uploadCalls[0].path).toMatch(
      new RegExp(`^${OWNER_ID}/sermons/${RUN_ID}/`),
    )
    expect(state.uploadCalls[0].options).toEqual({
      contentType: 'audio/mpeg',
      upsert: true,
    })

    expect(state.signedUrlCalls).toHaveLength(1)
    expect(state.signedUrlCalls[0].path).toBe(state.uploadCalls[0].path)

    // The update is scoped to both the run and the caller.
    expect(state.runUpdates).toHaveLength(1)
    expect(state.runUpdates[0].filters).toEqual({
      id: RUN_ID,
      user_id: OWNER_ID,
    })
    expect(state.runUpdates[0].payload).toMatchObject({
      audio_format: 'mp3',
      audio_size: Buffer.byteLength('audio-generateSermonAudio'),
    })
  })

  it('works without a run id and writes nothing', async () => {
    state.user = { id: OWNER_ID }

    const { POST } = await loadRoute()
    const response = await POST(request({ text: 'Hello', type: 'podcast' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(state.generatorCalls).toEqual([
      { method: 'generatePodcastAudio', args: ['Hello', VOICE] },
    ])
    expect(state.bucketCalls).toEqual([])
    expect(state.uploadCalls).toEqual([])
    expect(state.runUpdates).toEqual([])
    expect(state.serviceTableCalls).toEqual([])
  })

  it('tightens a pre-existing public bucket to private', async () => {
    state.user = { id: OWNER_ID }
    state.createBucketError = { status: 409, message: 'Bucket already exists' }

    const { POST } = await loadRoute()
    await POST(request({ text: 'Hello', sermonRunId: RUN_ID }))

    expect(state.updateBucketCalls).toEqual([
      { id: 'sermon-audio', options: { public: false } },
    ])
  })
})
