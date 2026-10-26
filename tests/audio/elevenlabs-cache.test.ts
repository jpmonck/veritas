/**
 * Cache behaviour of the ElevenLabs service, with no network and no Supabase.
 *
 * `@supabase/supabase-js` is replaced by a recording fake and `fetch` by a
 * stub, so every assertion about "how many generations happened" is about the
 * service's own decisions. Each test builds a fresh service because the
 * "schema is unusable, stop trying" flag is per process in production.
 *
 * These pin the defects that were actually there:
 *   - a resolved default voice was hashed as 'default';
 *   - output_format and content_type were missing from the key;
 *   - `{}` and explicit default voice settings hashed differently (double spend);
 *   - an empty/corrupt cached row was returned as a truthy zero-byte Buffer;
 *   - last_accessed_at was written on every hit instead of only when stale;
 *   - a failed upsert was logged as a successful cache write;
 *   - a missing audio_cache table was probed and written on every request;
 *   - concurrent identical requests both paid ElevenLabs.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { logger } from '@/lib/logger'
import {
  AUDIO_CACHE_KEY_VERSION,
  ElevenLabsService,
  buildAudioCacheKey,
  resolveTtsParameters,
  type TTSOptions,
} from '@/lib/services/elevenlabs-service'

type Row = Record<string, any>

const state = vi.hoisted(() => ({
  rows: new Map<string, Record<string, any>>(),
  selectCalls: 0,
  updateCalls: 0,
  upsertCalls: 0,
  selectError: null as { code: string; message: string } | null,
  updateError: null as { code: string; message: string } | null,
  upsertError: null as { code: string; message: string } | null,
}))

vi.mock('@supabase/supabase-js', () => {
  type Filter = [column: string, op: 'eq' | 'lt' | 'lte', value: any]

  class FakeQuery {
    private readonly filters: Filter[] = []
    private operation: 'select' | 'update' | 'upsert' = 'select'
    private payload: Record<string, any> | null = null

    select(): this {
      this.operation = 'select'
      return this
    }

    update(values: Record<string, any>): this {
      this.operation = 'update'
      this.payload = values
      state.updateCalls += 1
      return this
    }

    upsert(values: Record<string, any>): this {
      this.operation = 'upsert'
      this.payload = values
      state.upsertCalls += 1
      return this
    }

    eq(column: string, value: any): this {
      this.filters.push([column, 'eq', value])
      return this
    }

    lt(column: string, value: any): this {
      this.filters.push([column, 'lt', value])
      return this
    }

    lte(column: string, value: any): this {
      this.filters.push([column, 'lte', value])
      return this
    }

    private matches(row: Row): boolean {
      return this.filters.every(([column, op, value]) => {
        const actual = row[column]
        if (op === 'eq') return actual === value
        if (op === 'lt') return typeof actual === 'string' && actual < value
        return typeof actual === 'number' && actual <= value
      })
    }

    async single() {
      state.selectCalls += 1
      if (state.selectError) return { data: null, error: state.selectError }
      const row = [...state.rows.values()].find((candidate) => this.matches(candidate))
      if (!row) {
        return { data: null, error: { code: 'PGRST116', message: 'The result contains 0 rows' } }
      }
      return { data: { ...row }, error: null }
    }

    then(onfulfilled: any, onrejected: any) {
      const result = (() => {
        if (this.operation === 'update') {
          if (state.updateError) return { data: null, error: state.updateError }
          for (const row of state.rows.values()) {
            if (this.matches(row) && this.payload) Object.assign(row, this.payload)
          }
          return { data: null, error: null }
        }
        if (this.operation === 'upsert') {
          if (state.upsertError) return { data: null, error: state.upsertError }
          if (this.payload) {
            state.rows.set(String(this.payload.content_hash), { ...this.payload })
          }
          return { data: null, error: null }
        }
        return { data: [], error: null }
      })()
      return Promise.resolve(result).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: () => new FakeQuery() }) }
})

const VOICE_A = 'pNInz6obpgDQGcFmaJgB'
const VOICE_B = 'EXAVITQu4vr4xnSDxMaL'
const TEXT = 'In the beginning God created the heavens and the earth.'

/** Response bodies differ per call so "served the cache" is distinguishable. */
function mockFetch() {
  const calls: Array<{ url: string; init: any }> = []
  const fetchMock = vi.fn(async (url: any, init: any) => {
    calls.push({ url: String(url), init })
    return new Response(new Uint8Array([0x49, 0x44, 0x33, calls.length]), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, calls }
}

function resolve(options: TTSOptions = {}, contentType = 'podcast', defaultVoiceId = VOICE_A) {
  return resolveTtsParameters(TEXT, options, contentType, defaultVoiceId)
}

function seedRow(options: TTSOptions = {}, contentType = 'podcast', overrides: Row = {}) {
  const params = resolve(options, contentType)
  const hash = buildAudioCacheKey(params)
  const audio = Buffer.from('cached-audio')
  state.rows.set(hash, {
    content_hash: hash,
    key_version: AUDIO_CACHE_KEY_VERSION,
    audio_data_base64: audio.toString('base64'),
    audio_size: audio.length,
    voice_id: params.voiceId,
    model_id: params.modelId,
    content_type: params.contentType,
    last_accessed_at: new Date().toISOString(),
    ...overrides,
  })
  return { hash, audio }
}

beforeEach(() => {
  vi.stubEnv('ELEVENLABS_API_KEY', 'test-elevenlabs-key')
  vi.stubEnv('ELEVENLABS_DEFAULT_VOICE_ID', VOICE_A)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:1')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-role-key')

  state.rows.clear()
  state.selectCalls = 0
  state.updateCalls = 0
  state.upsertCalls = 0
  state.selectError = null
  state.updateError = null
  state.upsertError = null
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('cache key at request time', () => {
  it('generates again when the default voice changes instead of serving the old voice', async () => {
    const { fetchMock } = mockFetch()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')
    vi.stubEnv('ELEVENLABS_DEFAULT_VOICE_ID', VOICE_B)
    await service.textToSpeech(TEXT, {}, 'podcast')

    // The old key hashed the literal 'default' for both, so the second call hit
    // the cache and returned audio in VOICE_A.
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect([...state.rows.values()].map((row) => row.voice_id).sort()).toEqual(
      [VOICE_A, VOICE_B].sort(),
    )
  })

  it('generates again when only the output format changes', async () => {
    const { fetchMock, calls } = mockFetch()
    const service = new ElevenLabsService()

    const first = await service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'default')
    const second = await service.textToSpeech(
      TEXT,
      { voiceId: VOICE_A, outputFormat: 'pcm_16000' },
      'default',
    )

    // The old key ignored output_format and served the MP3 bytes here.
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(JSON.parse(String(calls[1].init.body)).output_format).toBe('pcm_16000')
    expect(second.equals(first)).toBe(false)
  })

  it('generates again when only the content type changes', async () => {
    const { fetchMock } = mockFetch()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'podcast')
    await service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'sermon')

    // The old key ignored content_type, so the second call was a hit and the
    // row kept the first caller's content_type.
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect([...state.rows.values()].map((row) => row.content_type).sort()).toEqual([
      'podcast',
      'sermon',
    ])
  })

  it('treats reordered and partially-specified voice settings as one request', async () => {
    const { fetchMock } = mockFetch()
    const service = new ElevenLabsService()

    const first = await service.textToSpeech(
      TEXT,
      { voiceId: VOICE_A, voiceSettings: { stability: 0.6, similarity_boost: 0.8 } },
      'default',
    )
    const second = await service.textToSpeech(
      TEXT,
      {
        voiceId: VOICE_A,
        voiceSettings: {
          similarity_boost: 0.8,
          style: 0,
          use_speaker_boost: true,
          stability: 0.6,
        } as never,
      },
      'default',
    )

    // JSON.stringify made these two different keys, so the old code paid twice.
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(second.equals(first)).toBe(true)
  })
})

describe('cache reads', () => {
  it('serves a cached row without calling ElevenLabs', async () => {
    const { fetchMock } = mockFetch()
    const { audio } = seedRow()
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.equals(audio)).toBe(true)
  })

  it('does not serve an empty cached payload', async () => {
    const { fetchMock } = mockFetch()
    seedRow({}, 'podcast', { audio_data_base64: '', audio_size: 0 })
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    // An empty Buffer is truthy, so the old code returned zero bytes and
    // reported a cache hit.
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.length).toBeGreaterThan(0)
  })

  it('does not serve a row whose stored voice disagrees with the request', async () => {
    const { fetchMock } = mockFetch()
    seedRow({}, 'podcast', { voice_id: VOICE_B })
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.length).toBeGreaterThan(0)
  })

  it('does not serve a row whose size disagrees with the decoded payload', async () => {
    const { fetchMock } = mockFetch()
    seedRow({}, 'podcast', { audio_size: 999_999 })
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('touches last_accessed_at only when the row is stale', async () => {
    mockFetch()
    seedRow()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')

    // The old code issued an UPDATE on every hit.
    expect(state.updateCalls).toBe(0)
  })

  it('refreshes last_accessed_at on a stale hit', async () => {
    mockFetch()
    const stale = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    seedRow({}, 'podcast', { last_accessed_at: stale })
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')

    expect(state.updateCalls).toBe(1)
    expect([...state.rows.values()][0].last_accessed_at).not.toBe(stale)
  })
})

describe('cache writes', () => {
  it('stores the resolved parameters, not placeholders', async () => {
    mockFetch()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')

    const row = [...state.rows.values()][0]
    expect(row).toMatchObject({
      key_version: AUDIO_CACHE_KEY_VERSION,
      voice_id: VOICE_A,
      model_id: 'eleven_multilingual_v2',
      content_type: 'podcast',
      audio_size: 4,
    })
    expect(row.text_content).toBe(TEXT)
  })

  it('does not log a successful write when the upsert was rejected', async () => {
    mockFetch()
    state.upsertError = {
      code: '42501',
      message: 'new row violates row-level security policy for table "audio_cache"',
    }
    const info = vi.spyOn(logger, 'info')
    const warn = vi.spyOn(logger, 'warn')
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    // The old code awaited nothing and logged "💾 Cached audio" regardless.
    expect(result.length).toBeGreaterThan(0)
    expect(state.upsertCalls).toBe(1)
    expect(info.mock.calls.some(([message]) => String(message).includes('Cached audio'))).toBe(
      false,
    )
    expect(
      warn.mock.calls.some(([message]) => String(message).includes('Audio cache write failed')),
    ).toBe(true)
  })
})

describe('deploy safety when the schema is absent', () => {
  it('keeps generating when audio_cache does not exist, and stops probing it', async () => {
    const { fetchMock } = mockFetch()
    state.selectError = {
      code: '42P01',
      message: 'relation "public.audio_cache" does not exist',
    }
    const warn = vi.spyOn(logger, 'warn')
    const service = new ElevenLabsService()

    const first = await service.textToSpeech(TEXT, {}, 'podcast')
    const second = await service.textToSpeech(TEXT, {}, 'podcast')

    expect(first.length).toBeGreaterThan(0)
    expect(second.length).toBeGreaterThan(0)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    // One probe, no writes: the old code queried and upserted on both requests.
    expect(state.selectCalls).toBe(1)
    expect(state.upsertCalls).toBe(0)
    expect(
      warn.mock.calls.filter(([message]) => String(message).includes('Audio cache disabled'))
        .length,
    ).toBe(1)
  })

  it('keeps generating when key_version is missing (code deployed before the migration)', async () => {
    const { fetchMock } = mockFetch()
    state.selectError = {
      code: '42703',
      message: 'column audio_cache.key_version does not exist',
    }
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    expect(result.length).toBeGreaterThan(0)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(state.upsertCalls).toBe(0)
  })

  it('does not treat a transient read failure as a schema problem', async () => {
    const { fetchMock } = mockFetch()
    state.selectError = { code: '57014', message: 'canceling statement due to statement timeout' }
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, {}, 'podcast')
    await service.textToSpeech(TEXT, {}, 'podcast')

    // Still tries the cache each time; only schema errors disable it.
    expect(state.selectCalls).toBe(2)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('disables the cache when only the anon key is configured', async () => {
    const { fetchMock } = mockFetch()
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
    const service = new ElevenLabsService()

    const result = await service.textToSpeech(TEXT, {}, 'podcast')

    // The anon key cannot read or write the hardened table; the old code used
    // it anyway, so writes were silently rejected by RLS.
    expect(result.length).toBeGreaterThan(0)
    expect(state.selectCalls).toBe(0)
    expect(state.upsertCalls).toBe(0)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('request handling', () => {
  it('coalesces concurrent identical generations into one ElevenLabs call', async () => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const fetchMock = vi.fn(async () => {
      await gate
      return new Response(new Uint8Array([0x49, 0x44, 0x33, 1]), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const service = new ElevenLabsService()

    const first = service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'default')
    const second = service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'default')
    await new Promise((resolve) => setTimeout(resolve, 0))
    release()
    const [a, b] = await Promise.all([first, second])

    // The old code had no in-flight map: both requests missed the cache and
    // both paid for the same audio.
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(a.equals(b)).toBe(true)
    expect(state.upsertCalls).toBe(1)
  })

  it('sends a timeout signal so a hung upstream cannot hold the route', async () => {
    const { calls } = mockFetch()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, { voiceId: VOICE_A }, 'default')

    expect(calls[0].init.signal).toBeInstanceOf(AbortSignal)
  })

  it('encodes the voice id into the path instead of letting it escape the segment', async () => {
    const { calls } = mockFetch()
    const service = new ElevenLabsService()

    await service.textToSpeech(TEXT, { voiceId: 'abc/def' }, 'default')

    expect(calls[0].url).toContain('/text-to-speech/abc%2Fdef')
  })

  it('refuses to synthesise empty text rather than sending it upstream', async () => {
    const { fetchMock } = mockFetch()
    const service = new ElevenLabsService()

    await expect(service.textToSpeech('   \r\n', {}, 'default')).rejects.toThrow(/non-empty/)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
