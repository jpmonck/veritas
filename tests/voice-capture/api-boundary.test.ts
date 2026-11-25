/**
 * The API boundary, with a real NextRequest and an in-memory Supabase.
 *
 * Only the edges are faked:
 *   - `@/lib/supabase/server` returns the in-memory user client, so the session
 *     lookup "succeeds" without a browser or a network;
 *   - `@supabase/supabase-js` returns the fake service client, which implements
 *     the four Storage calls the capture routes use;
 *   - tests/setup.ts already makes global fetch throw, so nothing can reach a
 *     real provider by accident.
 *
 * The fake does NOT filter by owner. Every assertion about 404-on-someone-else
 * therefore proves the route's own `.eq('user_id', ...)`/ownership read, not a
 * fixture convenience.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { NextRequest } from 'next/server'

import { FORBIDDEN_MEANING_KEY } from '@/lib/services/voice-capture'

import { createFakeBackend, type FakeBackend, type Row } from './fake-supabase'

const state = vi.hoisted(() => ({
  backend: null as unknown as FakeBackend,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => (state.backend as FakeBackend).userClient,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => (state.backend as FakeBackend).serviceClient,
}))

const USER = '11111111-1111-4111-8111-111111111111'
const OTHER_USER = '22222222-2222-4222-8222-222222222222'
const OTHER_CAPTURE = '44444444-4444-4444-8444-444444444444'

function jsonRequest(url: string, method: string, body?: unknown): NextRequest {
  return new NextRequest(url, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

interface HandlerResult {
  status: number
  body: Record<string, unknown>
  headers: Headers
}

async function readResult(response: Response): Promise<HandlerResult> {
  return {
    status: response.status,
    body: (await response.json()) as Record<string, unknown>,
    headers: response.headers,
  }
}

async function postCapture(payload: unknown): Promise<HandlerResult> {
  const { POST } = await import('@/app/api/capture/route')
  return readResult(await POST(jsonRequest('http://localhost/api/capture', 'POST', payload)))
}

async function listCaptures(): Promise<HandlerResult> {
  const { GET } = await import('@/app/api/capture/route')
  return readResult(await GET())
}

async function getCapture(id: string): Promise<HandlerResult> {
  const { GET } = await import('@/app/api/capture/[id]/route')
  return readResult(
    await GET(jsonRequest(`http://localhost/api/capture/${id}`, 'GET'), {
      params: Promise.resolve({ id }),
    }),
  )
}

async function patchCapture(id: string, payload: unknown): Promise<HandlerResult> {
  const { PATCH } = await import('@/app/api/capture/[id]/route')
  return readResult(
    await PATCH(jsonRequest(`http://localhost/api/capture/${id}`, 'PATCH', payload), {
      params: Promise.resolve({ id }),
    }),
  )
}

async function deleteCapture(id: string): Promise<HandlerResult> {
  const { DELETE } = await import('@/app/api/capture/[id]/route')
  return readResult(
    await DELETE(jsonRequest(`http://localhost/api/capture/${id}`, 'DELETE'), {
      params: Promise.resolve({ id }),
    }),
  )
}

async function finalizeCapture(id: string): Promise<HandlerResult> {
  const { POST } = await import('@/app/api/capture/[id]/finalize/route')
  return readResult(
    await POST(jsonRequest(`http://localhost/api/capture/${id}/finalize`, 'POST'), {
      params: Promise.resolve({ id }),
    }),
  )
}

async function audioUrl(id: string): Promise<HandlerResult> {
  const { GET } = await import('@/app/api/capture/[id]/audio-url/route')
  return readResult(
    await GET(jsonRequest(`http://localhost/api/capture/${id}/audio-url`, 'GET'), {
      params: Promise.resolve({ id }),
    }),
  )
}

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    title: 'First sound',
    kind: 'live',
    mime: 'audio/webm;codecs=opus',
    bytes: 2048,
    durationMs: 9000,
    recordedAt: new Date(Date.now() - 60_000).toISOString(),
    ...overrides,
  }
}

function seedRow(overrides: Row = {}): Row {
  const id = String(overrides.id ?? OTHER_CAPTURE)
  const userId = String(overrides.user_id ?? USER)
  const mime = String(overrides.audio_mime ?? 'audio/webm')
  const extension =
    mime === 'audio/mp4' || mime === 'audio/x-m4a'
      ? 'm4a'
      : mime === 'audio/mpeg'
        ? 'mp3'
        : mime === 'audio/ogg'
          ? 'ogg'
          : mime === 'audio/wav'
            ? 'wav'
            : 'webm'
  const now = '2026-10-26T10:00:00.000Z'
  return {
    id,
    user_id: userId,
    title: 'Seeded',
    capture_kind: 'upload',
    audio_bucket: 'voice-captures',
    audio_object_path: `${userId}/${id}/source.${extension}`,
    audio_mime: mime,
    audio_bytes: 2048,
    duration_ms: 9000,
    duration_source: 'client',
    audio_status: 'present',
    recorded_at: now,
    finalized_at: now,
    phonetic_text: '',
    phonetic_normalized: '',
    phonetic_syllables: [],
    phonetic_stress: [],
    phonetic_origin: 'manual',
    annotation: '',
    annotated_at: null,
    personal_lexicon_entry_id: null,
    created_at: now,
    updated_at: now,
    ...overrides,
  }
}

function keysOf(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    value.forEach((item) => keysOf(item, keys))
    return keys
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      keys.push(key)
      keysOf(child, keys)
    }
  }
  return keys
}

function expectNoMeaningFields(body: unknown) {
  for (const key of keysOf(body)) {
    expect(FORBIDDEN_MEANING_KEY.test(key), `response key ${key}`).toBe(false)
  }
}

beforeEach(() => {
  state.backend = createFakeBackend()
})

describe('authentication', () => {
  it('refuses every route when there is no session', async () => {
    state.backend.signedIn = false

    const calls = [
      listCaptures(),
      postCapture(validBody()),
      getCapture(OTHER_CAPTURE),
      patchCapture(OTHER_CAPTURE, { annotation: 'x' }),
      deleteCapture(OTHER_CAPTURE),
      finalizeCapture(OTHER_CAPTURE),
      audioUrl(OTHER_CAPTURE),
    ]

    for (const call of calls) {
      const result = await call
      expect(result.status).toBe(401)
      expectNoMeaningFields(result.body)
    }

    expect(state.backend.rows).toHaveLength(0)
    expect(state.backend.storageCalls).toHaveLength(0)
  })
})

describe('POST /api/capture', () => {
  it('creates an owner-scoped row and a signed upload URL at a server-chosen path', async () => {
    const result = await postCapture(validBody())

    expect(result.status).toBe(201)
    expect(result.headers.get('cache-control')).toBe('private, no-store')

    const capture = result.body.capture as Record<string, unknown>
    const upload = result.body.upload as Record<string, unknown>
    expect(capture.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(upload.path).toBe(`${USER}/${capture.id}/source.webm`)
    expect(upload.token).toBe('fake-upload-token')
    expect(String(upload.signedUrl)).toContain('upload')

    expect(state.backend.rows).toHaveLength(1)
    expect(state.backend.rows[0].user_id).toBe(USER)
    expect(state.backend.rows[0].audio_bucket).toBe('voice-captures')
    expect(state.backend.rows[0].phonetic_origin).toBe('manual')
    expectNoMeaningFields(result.body)
  })

  it('never takes the owner from the request body', async () => {
    const result = await postCapture(validBody({ userId: OTHER_USER, user_id: OTHER_USER }))

    expect(result.status).toBe(400)
    expect(String(result.body.error)).toMatch(/session/)
    expect(state.backend.rows).toHaveLength(0)
    expect(state.backend.storageCalls).toHaveLength(0)
  })

  it('refuses a translation/transcript field instead of silently dropping it', async () => {
    const result = await postCapture(validBody({ translation: 'a plausible invention' }))

    expect(result.status).toBe(400)
    expect(String(result.body.error)).toMatch(/does not transcribe or translate/)
    expect(state.backend.rows).toHaveLength(0)
    expectNoMeaningFields(result.body)
  })

  it('rejects a disallowed type, an oversize body and a duration over ten minutes', async () => {
    const cases = [
      { mime: 'application/octet-stream' },
      { mime: 'text/html' },
      { bytes: 26 * 1024 * 1024 },
      { durationMs: 10 * 60 * 1000 + 1 },
    ]

    for (const overrides of cases) {
      const result = await postCapture(validBody(overrides))
      expect(result.status, JSON.stringify(overrides)).toBe(400)
    }

    expect(state.backend.rows).toHaveLength(0)
  })

  it('does not create a row when private storage is not configured', async () => {
    const original = process.env.SUPABASE_SERVICE_ROLE_KEY
    process.env.SUPABASE_SERVICE_ROLE_KEY = ''
    try {
      const result = await postCapture(validBody())
      expect(result.status).toBe(503)
      expect(String(result.body.error)).toMatch(/not configured/i)
      expect(state.backend.rows).toHaveLength(0)
      expectNoMeaningFields(result.body)
    } finally {
      process.env.SUPABASE_SERVICE_ROLE_KEY = original
    }
  })
})

describe('GET /api/capture', () => {
  it('returns only the caller’s captures', async () => {
    state.backend.rows.push(
      seedRow({ id: OTHER_CAPTURE, user_id: USER }),
      seedRow({ id: '55555555-5555-4555-8555-555555555555', user_id: OTHER_USER }),
    )

    const result = await listCaptures()

    expect(result.status).toBe(200)
    expect(result.body.available).toBe(true)
    expect(result.body.captures).toHaveLength(1)
    expectNoMeaningFields(result.body)
  })

  it('reports an un-applied migration as “not installed”, not as a 500', async () => {
    state.backend.tableMissing = true

    const result = await listCaptures()

    expect(result.status).toBe(200)
    expect(result.body.available).toBe(false)
    expect(result.body.captures).toEqual([])
    expect(String(result.body.note)).toMatch(/not installed/i)
  })

  it('returns 503 with the migration path for a direct read when the table is absent', async () => {
    state.backend.tableMissing = true

    const result = await getCapture(OTHER_CAPTURE)

    expect(result.status).toBe(503)
    expect(String(result.body.error)).toMatch(/20261027120000_voice_capture\.sql/)
  })
})

describe('POST /api/capture/[id]/finalize', () => {
  it('is a 409 until the object actually exists, and leaves the row pending', async () => {
    const created = await postCapture(validBody())
    const id = String((created.body.capture as Record<string, unknown>).id)

    const result = await finalizeCapture(id)

    expect(result.status).toBe(409)
    expect(state.backend.rows[0].audio_status).toBe('pending')
  })

  it('records the size Storage reports, not the client’s number', async () => {
    const created = await postCapture(validBody({ bytes: 2048 }))
    const id = String((created.body.capture as Record<string, unknown>).id)

    state.backend.objects.push({
      prefix: `${USER}/${id}`,
      name: 'source.webm',
      metadata: { size: 4096, mimetype: 'audio/webm;codecs=opus' },
    })

    const result = await finalizeCapture(id)

    expect(result.status).toBe(200)
    expect((result.body.capture as Record<string, unknown>).audioStatus).toBe('present')
    expect((result.body.capture as Record<string, unknown>).bytes).toBe(4096)
    expect(state.backend.rows[0].audio_bytes).toBe(4096)
    expect(state.backend.rows[0].audio_status).toBe('present')

    // A retry is idempotent and does not list Storage again.
    const listsBefore = state.backend.storageCalls.filter((call) => call.kind === 'list').length
    const retry = await finalizeCapture(id)
    expect(retry.status).toBe(200)
    expect(state.backend.storageCalls.filter((call) => call.kind === 'list').length).toBe(listsBefore)
  })

  it('refuses an object whose type conflicts with the reserved type', async () => {
    const created = await postCapture(validBody({ mime: 'audio/webm' }))
    const id = String((created.body.capture as Record<string, unknown>).id)

    state.backend.objects.push({
      prefix: `${USER}/${id}`,
      name: 'source.webm',
      metadata: { size: 4096, mimetype: 'text/html' },
    })

    const result = await finalizeCapture(id)

    expect(result.status).toBe(415)
    expect(state.backend.rows[0].audio_status).toBe('pending')
  })

  it('refuses an oversize object and leaves the row pending', async () => {
    const created = await postCapture(validBody())
    const id = String((created.body.capture as Record<string, unknown>).id)

    state.backend.objects.push({
      prefix: `${USER}/${id}`,
      name: 'source.webm',
      metadata: { size: 26 * 1024 * 1024, mimetype: 'audio/webm' },
    })

    const result = await finalizeCapture(id)

    expect(result.status).toBe(413)
    expect(state.backend.rows[0].audio_status).toBe('pending')
  })

  it('is a 404 for another user’s capture', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: OTHER_USER }))

    const result = await finalizeCapture(OTHER_CAPTURE)

    expect(result.status).toBe(404)
  })
})

describe('GET /api/capture/[id]/audio-url', () => {
  it('refuses playback before finalize', async () => {
    const created = await postCapture(validBody())
    const id = String((created.body.capture as Record<string, unknown>).id)

    const result = await audioUrl(id)

    expect(result.status).toBe(409)
    expect(state.backend.storageCalls.some((call) => call.kind === 'signed-url')).toBe(false)
  })

  it('mints a 120-second URL for the caller’s own present capture', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const result = await audioUrl(OTHER_CAPTURE)

    expect(result.status).toBe(200)
    expect(result.body.expiresInSeconds).toBe(120)
    expect(String(result.body.url)).toContain(`${USER}/${OTHER_CAPTURE}/source.webm`)
    expect(state.backend.storageCalls).toContainEqual({
      kind: 'signed-url',
      path: `${USER}/${OTHER_CAPTURE}/source.webm`,
      ttlSeconds: 120,
    })
    expect(result.headers.get('cache-control')).toBe('private, no-store')
    expectNoMeaningFields(result.body)
  })

  it('is a 404 for another user’s capture, and mints nothing', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: OTHER_USER }))

    const result = await audioUrl(OTHER_CAPTURE)

    expect(result.status).toBe(404)
    expect(state.backend.storageCalls).toHaveLength(0)
  })

  it('moves a present row to missing when Storage says the object does not exist', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))
    state.backend.signedUrlError = {
      name: 'StorageApiError',
      message: 'Object not found',
      status: 400,
      statusCode: '404',
    }

    const result = await audioUrl(OTHER_CAPTURE)

    expect(result.status).toBe(410)
    expect(result.body.audioStatus).toBe('missing')
    expect(result.body.missing).toBe(true)
    expect(state.backend.rows[0].audio_status).toBe('missing')

    // A second probe is idempotent: the row is no longer `present`, so the
    // route answers 409 with the same state and never touches Storage again.
    const again = await audioUrl(OTHER_CAPTURE)
    expect(again.status).toBe(409)
    expect(again.body.audioStatus).toBe('missing')
    expect(state.backend.rows[0].audio_status).toBe('missing')
    expect(
      state.backend.storageCalls.filter((call) => call.kind === 'signed-url'),
    ).toHaveLength(1)
  })

  it('leaves a present row alone when the mint fails transiently', async () => {
    const transient = [
      { name: 'StorageApiError', message: 'Internal Server Error', status: 500, statusCode: '500' },
      { name: 'StorageApiError', message: 'Service unavailable', status: 503, statusCode: '503' },
      { name: 'StorageApiError', message: 'permission denied', status: 403, statusCode: '403' },
      { name: 'StorageUnknownError', message: 'The operation was aborted due to timeout' },
    ]

    for (const error of transient) {
      state.backend.rows = [seedRow({ id: OTHER_CAPTURE, user_id: USER })]
      state.backend.storageCalls = []
      state.backend.signedUrlError = error

      const result = await audioUrl(OTHER_CAPTURE)

      expect(result.status, JSON.stringify(error)).toBe(503)
      expect(state.backend.rows[0].audio_status, JSON.stringify(error)).toBe('present')
      expect(result.body.audioStatus).toBeUndefined()
    }
  })

  it('refuses a row whose stored path is outside the caller’s prefix', async () => {
    state.backend.rows.push(
      seedRow({
        id: OTHER_CAPTURE,
        user_id: USER,
        audio_object_path: `${OTHER_USER}/${OTHER_CAPTURE}/source.webm`,
      }),
    )

    const result = await audioUrl(OTHER_CAPTURE)

    expect(result.status).toBe(500)
    expect(state.backend.storageCalls).toHaveLength(0)
  })
})

describe('PATCH /api/capture/[id]', () => {
  it('stores the user’s notation and gloss on their own capture', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const result = await patchCapture(OTHER_CAPTURE, {
      phoneticText: 'beh-rah-KHAH',
      annotation: 'a name I received',
      personalLexiconEntryId: null,
    })

    expect(result.status).toBe(200)
    const capture = result.body.capture as Record<string, unknown>
    const phonetic = capture.phonetic as Record<string, unknown>
    expect(phonetic.text).toBe('beh-rah-KHAH')
    expect(phonetic.syllables).toEqual(['beh', 'rah', 'khah'])
    expect(capture.annotation).toBe('a name I received')
    expect(state.backend.rows[0].phonetic_origin).toBe('manual')
    expectNoMeaningFields(result.body)
  })

  it('is a 404 for another user’s capture and does not write', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: OTHER_USER }))

    const result = await patchCapture(OTHER_CAPTURE, { annotation: 'mine now' })

    expect(result.status).toBe(404)
    expect(state.backend.rows[0].annotation).toBe('')
  })

  it('rejects an interpretive field and an invalid notation', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const leak = await patchCapture(OTHER_CAPTURE, { transcription: 'invented' })
    expect(leak.status).toBe(400)
    expect(String(leak.body.error)).toMatch(/does not transcribe or translate/)

    const badNotation = await patchCapture(OTHER_CAPTURE, { phoneticText: 'la2' })
    expect(badNotation.status).toBe(400)
    expect(state.backend.rows[0].phonetic_text).toBe('')
  })

  it('refuses an empty patch rather than writing an empty row', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const result = await patchCapture(OTHER_CAPTURE, {})

    expect(result.status).toBe(400)
  })

  it('reports a cross-owner lexicon link as a 400, not a 500', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))
    // The real database refuses this with 42501 from
    // voice_captures_assert_entry_owner; the route must translate it, not leak
    // a generic failure.
    state.backend.failWith = {
      code: '42501',
      message: 'personal_lexicon_entry_id must belong to the same user as the capture',
      operation: 'update',
    }

    const result = await patchCapture(OTHER_CAPTURE, {
      personalLexiconEntryId: '99999999-9999-4999-8999-999999999999',
    })

    expect(result.status).toBe(400)
    expect(String(result.body.error)).toMatch(/not yours/)
    expect(state.backend.rows[0].personal_lexicon_entry_id).toBeNull()
    expectNoMeaningFields(result.body)
  })
})

describe('DELETE /api/capture/[id]', () => {
  it('removes the object and then the row', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const result = await deleteCapture(OTHER_CAPTURE)

    expect(result.status).toBe(200)
    expect(result.body.deleted).toBe(true)
    expect(state.backend.removedPaths).toEqual([`${USER}/${OTHER_CAPTURE}/source.webm`])
    expect(state.backend.rows).toHaveLength(0)
    expectNoMeaningFields(result.body)
  })

  it('is a 404 for another user’s capture and removes nothing', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: OTHER_USER }))

    const result = await deleteCapture(OTHER_CAPTURE)

    expect(result.status).toBe(404)
    expect(state.backend.removedPaths).toHaveLength(0)
    expect(state.backend.rows).toHaveLength(1)
  })

  it('keeps the row when the object could not be removed', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const service = state.backend.serviceClient as {
      storage: { from: (bucket: string) => Record<string, unknown> }
    }
    const original = service.storage.from
    service.storage.from = (bucket: string) => ({
      ...original(bucket),
      remove: async () => ({ data: null, error: { message: 'storage unavailable' } }),
    })

    const result = await deleteCapture(OTHER_CAPTURE)

    expect(result.status).toBe(502)
    expect(state.backend.rows).toHaveLength(1)
  })
})

describe('the response contract across every route', () => {
  it('never returns an interpretive key from any handler', async () => {
    state.backend.rows.push(seedRow({ id: OTHER_CAPTURE, user_id: USER }))

    const results: HandlerResult[] = [
      await listCaptures(),
      await postCapture(validBody()),
      await getCapture(OTHER_CAPTURE),
      await patchCapture(OTHER_CAPTURE, { annotation: 'mine' }),
      await audioUrl(OTHER_CAPTURE),
      await finalizeCapture(OTHER_CAPTURE),
      await deleteCapture(OTHER_CAPTURE),
      await postCapture(validBody({ translation: 'no' })),
      await getCapture('not-a-uuid'),
    ]

    for (const result of results) {
      expectNoMeaningFields(result.body)
      expect(result.headers.get('cache-control')).toBe('private, no-store')
    }
  })
})
