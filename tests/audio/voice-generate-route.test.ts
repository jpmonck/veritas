/**
 * `POST /api/voice/generate` contract with the audio service replaced.
 *
 * The route is the only caller of the cache, so it decides (a) which content
 * type is hashed/stored and (b) what a failure looks like from the outside.
 * The old route passed no content type at all (the cache row said 'default')
 * and turned every upstream 429/401 into a 500.
 *
 * This route now requires a signed-in caller, so the session is faked here and
 * the anonymous case is covered by tests/api/voice-generate-authorization.test.ts.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const VOICE_A = 'pNInz6obpgDQGcFmaJgB'

const state = vi.hoisted(() => ({
  calls: [] as Array<{ method: string; args: any[] }>,
  error: null as any,
  signedIn: true,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () =>
        state.signedIn
          ? { data: { user: { id: 'user-1' } }, error: null }
          : { data: { user: null }, error: new Error('no session') },
    },
    // The route reads the caller's own voice preference. Return none so the
    // default voice applies and the assertions stay about routing.
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: null }),
        }),
      }),
    }),
  }),
}))

vi.mock('@/lib/services/elevenlabs-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/elevenlabs-service')>()

  const respond =
    (method: string) =>
    async (...args: any[]) => {
      state.calls.push({ method, args })
      if (state.error) throw state.error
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

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => {
      throw new Error('route test reached Supabase without a sermonRunId')
    },
    storage: {
      createBucket: async () => {
        throw new Error('route test reached storage without a sermonRunId')
      },
      from: () => {
        throw new Error('route test reached storage without a sermonRunId')
      },
    },
  }),
}))

import { POST } from '@/app/api/voice/generate/route'

function request(body: unknown): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

beforeEach(() => {
  state.calls = []
  state.error = null
  state.signedIn = true
})

describe('POST /api/voice/generate', () => {
  it('routes a known type to its content-type-specific generator', async () => {
    const response = await POST(request({ text: 'Hello', type: 'podcast', voiceId: VOICE_A }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(state.calls).toEqual([
      { method: 'generatePodcastAudio', args: ['Hello', VOICE_A] },
    ])
    expect(body.audio).toBe(
      `data:audio/mpeg;base64,${Buffer.from('audio-generatePodcastAudio').toString('base64')}`,
    )
    expect(body.size).toBe(Buffer.byteLength('audio-generatePodcastAudio'))
  })

  it('passes a normalised content type to the generic generator', async () => {
    await POST(request({ text: 'Hello', type: 'sermon-remix' }))

    // The old route called textToSpeech(text, options) with no third argument,
    // so the cache row was always 'default' regardless of the requested type.
    expect(state.calls).toHaveLength(1)
    expect(state.calls[0].method).toBe('textToSpeech')
    expect(state.calls[0].args[2]).toBe('default')
  })

  it('reports an upstream rate limit as 429 with Retry-After', async () => {
    state.error = Object.assign(new Error('ElevenLabs API error (chunk 1/1): 429 - {}'), {
      status: 429,
    })

    const response = await POST(request({ text: 'Hello' }))

    expect(response.status).toBe(429)
    expect(response.headers.get('Retry-After')).toBe('30')
  })

  it('reports rejected provider credentials as 502, not 500', async () => {
    state.error = Object.assign(new Error('ElevenLabs API error: 401 - invalid api key'), {
      status: 401,
    })

    const response = await POST(request({ text: 'Hello' }))
    const body = await response.json()

    expect(response.status).toBe(502)
    expect(JSON.stringify(body)).not.toContain('invalid api key')
  })

  it('rejects a voice id that is not a plain ElevenLabs id', async () => {
    const response = await POST(request({ text: 'Hello', voiceId: 'abc|def' }))

    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })

  it('rejects whitespace-only text instead of sending it upstream', async () => {
    const response = await POST(request({ text: '   \r\n ' }))

    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })

  it('rejects a body that is not a JSON object', async () => {
    const response = await POST(request(null))
    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })

  it('rejects a non-string sermonRunId', async () => {
    const response = await POST(request({ text: 'Hello', sermonRunId: 42 }))

    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })

  it('refuses to generate for an unauthenticated caller', async () => {
    state.signedIn = false

    const response = await POST(request({ text: 'Hello' }))

    expect(response.status).toBe(401)
    expect(state.calls).toEqual([])
  })
})
