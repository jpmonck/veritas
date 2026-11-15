/**
 * Route-level regressions for `POST /api/translate/text`.
 *
 * The endpoint is an unauthenticated machine-translation proxy billed to the
 * DeepSeek key, so the tests are about the fences, not the prose quality:
 *
 *   - the 1,200-character cap is enforced here, on the server;
 *   - the durable quota trips and answers 429 with `Retry-After`;
 *   - a warm cache hit never calls the provider;
 *   - a citation in the provider's reply never reaches the client;
 *   - a missing DEEPSEEK_API_KEY degrades honestly (503, names the key, no
 *     substituted text);
 *   - ancient-language free text is accepted, and its detection stays
 *     ambiguous at script level.
 *
 * Supabase is a fake (read row + upsert recorder + an RPC that fails so the
 * limiter uses its documented in-memory fallback). `fetch` is replaced per
 * test; nothing leaves the process.
 */
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface CacheRow {
  translation: string
  metadata: Record<string, unknown> | null
}

const state = vi.hoisted(() => ({
  cacheRow: null as CacheRow | null,
  upserts: [] as Array<Record<string, unknown>>,
  /** Bucket keys the route asked the durable limiter RPC to consume. */
  rpcCalls: [] as string[],
  /** When false the RPC fails, which is the documented degraded path. */
  durable: false,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    select(): this {
      return this
    }
    eq(): this {
      return this
    }
    limit(): this {
      return this
    }
    async maybeSingle() {
      return { data: state.cacheRow, error: null }
    }
    async upsert(payload: Record<string, unknown>) {
      state.upserts.push(payload)
      return { error: null }
    }
  }

  return {
    createClient: () => ({
      from: () => new FakeQuery(),
      rpc: async (_fn: string, args: Record<string, unknown>) => {
        const key = String(args.p_bucket_key ?? '')
        if (!state.durable) {
          return { data: null, error: new Error('rpc unavailable in tests') }
        }
        state.rpcCalls.push(key)
        return {
          data: [
            {
              allowed: true,
              remaining: 1,
              reset_at: new Date(Date.now() + 60_000).toISOString(),
            },
          ],
          error: null,
        }
      },
    }),
  }
})

import { __resetRateLimitMemoryForTests } from '@/lib/rate-limit/limiter'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { POST } from '@/app/api/translate/text/route'
import {
  BOX_MACHINE_LABEL,
  BOX_MAX_CHARS,
  boxSourceDigest,
} from '@/lib/services/translate-box'

function request(body: Record<string, unknown>): NextRequest {
  return {
    json: async () => body,
    headers: new Headers(),
  } as unknown as NextRequest
}

function providerReply(translation: string) {
  return {
    ok: true,
    json: async () => ({
      choices: [{ message: { content: JSON.stringify({ translation }) } }],
    }),
  } as unknown as Response
}

let providerFetch: ReturnType<typeof vi.fn>

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  state.cacheRow = null
  state.upserts = []
  state.rpcCalls = []
  state.durable = false
  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  providerFetch = vi.fn(async () => providerReply('Bonjour le monde.'))
  vi.stubGlobal('fetch', providerFetch)
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.DEEPSEEK_API_KEY
})

describe('cost fences', () => {
  it('rejects an over-length paste with the stated limit and never calls the provider', async () => {
    const response = await POST(
      request({ text: 'a'.repeat(BOX_MAX_CHARS + 1), sourceLanguage: 'auto', targetLanguage: 'en' }),
    )
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.success).toBe(false)
    expect(body.code).toBe('too-long')
    expect(body.error).toContain('1,200')
    expect(body.limit).toBe(BOX_MAX_CHARS)
    expect(providerFetch).not.toHaveBeenCalled()
  })

  it('consumes the durable quota, not only the per-instance memory brake', async () => {
    state.durable = true
    state.cacheRow = {
      translation: 'Bonjour le monde.',
      metadata: { sourceDigest: boxSourceDigest('hello world') },
    }

    const response = await POST(
      request({ text: 'hello world', sourceLanguage: 'en', targetLanguage: 'fr' }),
    )
    expect(response.status).toBe(200)

    // `consumePolicy` silently degrades unless the caller passes a client; this
    // asserts the route actually reaches the shared RPC with its own buckets.
    expect(state.rpcCalls.some((key) => key.startsWith('translate-text:'))).toBe(true)
    expect(state.rpcCalls.some((key) => key.endsWith(':minute'))).toBe(true)
    expect(state.rpcCalls.some((key) => key.endsWith(':day'))).toBe(true)
  })

  it('trips the durable quota and returns 429 with Retry-After', async () => {
    expect(RATE_LIMIT_POLICIES.translateText.anonymous.perMinute).toBe(6)
    expect(RATE_LIMIT_POLICIES.translateText.anonymous.perDay).toBe(60)

    const text = 'The Lord is my shepherd.'
    // A warm cache keeps this test about the quota, not the provider.
    state.cacheRow = {
      translation: 'Le Seigneur est mon berger.',
      metadata: { sourceDigest: boxSourceDigest(text) },
    }

    for (let attempt = 1; attempt <= 6; attempt += 1) {
      const response = await POST(
        request({ text, sourceLanguage: 'en', targetLanguage: 'fr' }),
      )
      expect(response.status, `attempt ${attempt}`).toBe(200)
    }

    const denied = await POST(request({ text, sourceLanguage: 'en', targetLanguage: 'fr' }))
    const body = await denied.json()
    expect(denied.status).toBe(429)
    expect(body.success).toBe(false)
    expect(body.retryAfterSeconds).toBeGreaterThan(0)
    expect(denied.headers.get('Retry-After')).toBeTruthy()
  })
})

describe('cache', () => {
  it('serves an identical repeat from the cache without calling the provider', async () => {
    const text = 'The Lord is my shepherd.'
    state.cacheRow = {
      translation: 'Le Seigneur est mon berger.',
      metadata: { sourceDigest: boxSourceDigest(text) },
    }

    const response = await POST(request({ text, sourceLanguage: 'en', targetLanguage: 'fr' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(body.translation).toBe('Le Seigneur est mon berger.')
    expect(body.machineGenerated).toBe(true)
    expect(body.label).toBe(BOX_MACHINE_LABEL)
    expect(providerFetch).not.toHaveBeenCalled()
  })

  it('ignores a row whose stored digest is not this text', async () => {
    state.cacheRow = {
      translation: 'A translation of something else.',
      metadata: { sourceDigest: 'f'.repeat(32) },
    }

    const response = await POST(
      request({ text: 'The Lord is my shepherd.', sourceLanguage: 'en', targetLanguage: 'fr' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(false)
    expect(providerFetch).toHaveBeenCalledTimes(1)
    expect(state.upserts.length).toBe(1)
  })
})

describe('honesty fences', () => {
  it('never returns a chapter:verse citation, even when the provider adds one', async () => {
    providerFetch = vi.fn(async () =>
      providerReply('For God so loved the world. John 3:16'),
    )
    vi.stubGlobal('fetch', providerFetch)

    const response = await POST(
      request({ text: 'For God so loved the world.', sourceLanguage: 'en', targetLanguage: 'fr' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.translation).not.toMatch(/\d{1,3}:\d{1,3}/)
    expect(body.citationsRemoved).toBe(1)
    expect(body.translation).toBe('For God so loved the world.')
  })

  it('accepts a Hebrew clause and labels the detection as Hebrew OR Aramaic', async () => {
    providerFetch = vi.fn(async () => providerReply('In the beginning God created.'))
    vi.stubGlobal('fetch', providerFetch)

    const response = await POST(
      request({
        text: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
        sourceLanguage: 'auto',
        targetLanguage: 'en',
      }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.translation).toBe('In the beginning God created.')
    expect(body.source.detected.family).toBe('hebrew-aramaic')
    expect(body.source.detected.ambiguous).toBe(true)
    expect(body.source.detected.candidates).toEqual(['hebrew', 'aramaic'])
    // The box never emits a reference, so nothing in the payload is one.
    expect(JSON.stringify(body.translation)).not.toMatch(/\d{1,3}:\d{1,3}/)
  })

  it('never claims a single language for Latin-script text', async () => {
    const response = await POST(
      request({ text: 'Au commencement, Dieu créa.', sourceLanguage: 'auto', targetLanguage: 'es' }),
    )
    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.source.detected.family).toBe('latin-script')
    expect(body.source.detected.ambiguous).toBe(true)
  })

  it('degrades honestly when DEEPSEEK_API_KEY is absent', async () => {
    delete process.env.DEEPSEEK_API_KEY

    const response = await POST(
      request({ text: 'hello', sourceLanguage: 'en', targetLanguage: 'fr' }),
    )
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body.success).toBe(false)
    expect(body.code).toBe('missing-key')
    expect(body.error).toContain('DEEPSEEK_API_KEY')
    expect(body.translation).toBeUndefined()
    expect(providerFetch).not.toHaveBeenCalled()
  })
})
