/**
 * Route-level regressions for `POST /api/translate/text`.
 *
 * The endpoint is a machine-translation proxy billed to the DeepSeek key, so
 * the tests are about the fences, not the prose quality:
 *
 *   - an unauthenticated caller is refused with 401 by the ROUTE (a `curl` has
 *     to fail, not just the component hide itself), before the body is parsed;
 *   - a signed-in caller proceeds, and the quota is keyed on the user id, so one
 *     account exhausting it leaves another untouched;
 *   - the per-IP backstop still bounds unauthenticated attempts, then answers 429;
 *   - the 1,200-character cap is enforced here, on the server;
 *   - a warm cache hit never calls the provider;
 *   - a citation in the provider's reply never reaches the client;
 *   - a missing DEEPSEEK_API_KEY degrades honestly (503, names the key, no
 *     substituted text);
 *   - ancient-language free text is accepted, and its detection stays
 *     ambiguous at script level.
 *
 * Supabase is a fake: `@/lib/supabase/server` yields a controllable `user`, and
 * `@supabase/supabase-js` provides a cache row, an upsert recorder and an RPC
 * that fails unless a test opts into the durable path. Nothing leaves the
 * process.
 */
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface CacheRow {
  translation: string
  original_text?: string | null
  metadata: Record<string, unknown> | null
}

const state = vi.hoisted(() => ({
  cacheRow: null as CacheRow | null,
  upserts: [] as Array<Record<string, unknown>>,
  /** Bucket keys the route asked the durable limiter RPC to consume. */
  rpcCalls: [] as string[],
  /** When false the RPC fails, which is the documented degraded path. */
  durable: false,
  /** The session `createServerSupabaseClient().auth.getUser()` reports. */
  user: { id: 'user-1' } as { id: string } | null,
}))

// The lexicon signal reads the ten-minute cached catalogue. These route tests
// are about the response contract, so the signal is a canned value and the
// catalogue is never touched.
const lexicon = vi.hoisted(() => ({
  calls: 0,
  result: null as unknown,
}))

vi.mock('@/lib/translate-box/lexicon-signal', () => ({
  describeLatinTokens: async () => {
    lexicon.calls += 1
    return lexicon.result
  },
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: state.user }, error: null }),
    },
  }),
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
  BOX_UNCHANGED_LABEL,
  boxSourceDigest,
} from '@/lib/services/translate-box'

function request(body: Record<string, unknown>): NextRequest {
  return {
    json: async () => body,
    headers: new Headers(),
  } as unknown as NextRequest
}

function unreadableBody(): NextRequest {
  return {
    json: async () => {
      throw new Error('not JSON')
    },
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

const HELLO = { text: 'hello world', sourceLanguage: 'en', targetLanguage: 'fr' }

let providerFetch: ReturnType<typeof vi.fn>

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  state.cacheRow = null
  state.upserts = []
  state.rpcCalls = []
  state.durable = false
  state.user = { id: 'user-1' }
  lexicon.calls = 0
  lexicon.result = null
  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  providerFetch = vi.fn(async () => providerReply('Bonjour le monde.'))
  vi.stubGlobal('fetch', providerFetch)
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.DEEPSEEK_API_KEY
})

describe('the gate is the API', () => {
  it('answers 401 to an unauthenticated caller and never calls the provider', async () => {
    state.user = null

    const response = await POST(request(HELLO))
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body.success).toBe(false)
    expect(body.code).toBe('unauthenticated')
    expect(body.error).toMatch(/sign in/i)
    // The free surface is named, so a `curl` caller knows what still works.
    expect(body.error).toMatch(/reference/i)
    // Nothing to label: a refusal is not a machine translation.
    expect(body.machineGenerated).toBeUndefined()
    expect(body.label).toBeUndefined()
    expect(body.translation).toBeUndefined()
    expect(providerFetch).not.toHaveBeenCalled()
    expect(state.upserts).toEqual([])
    expect(response.headers.get('Cache-Control')).toContain('no-store')
  })

  it('refuses before it parses the body, so the gate does not depend on input', async () => {
    state.user = null

    const response = await POST(unreadableBody())
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body.code).toBe('unauthenticated')
  })

  it('bounds unauthenticated attempts with the per-IP backstop, then answers 429', async () => {
    state.user = null
    const { perMinute } = RATE_LIMIT_POLICIES.translateText.anonymous

    for (let attempt = 1; attempt <= perMinute; attempt += 1) {
      const response = await POST(request(HELLO))
      expect(response.status, `attempt ${attempt}`).toBe(401)
    }

    const denied = await POST(request(HELLO))
    const body = await denied.json()
    expect(denied.status).toBe(429)
    expect(body.success).toBe(false)
    expect(body.retryAfterSeconds).toBeGreaterThan(0)
    expect(denied.headers.get('Retry-After')).toBeTruthy()
    expect(providerFetch).not.toHaveBeenCalled()
  })

  it('lets a signed-in caller through', async () => {
    state.cacheRow = {
      translation: 'Bonjour le monde.',
      metadata: { sourceDigest: boxSourceDigest(HELLO.text) },
    }

    const response = await POST(request(HELLO))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.translation).toBe('Bonjour le monde.')
    expect(body.machineGenerated).toBe(true)
    expect(body.label).toBe(BOX_MACHINE_LABEL)
  })
})

describe('an echoed reply is a state, never a translation', () => {
  const SIGNAL = {
    checked: true,
    tokens: [
      {
        token: 'shedar',
        resolved: true,
        strongsNumber: 'H7712',
        lemma: 'שְׁדַר',
        gloss: 'to strive',
        language: 'aramaic',
      },
      {
        token: 'mor',
        resolved: true,
        strongsNumber: 'H4753',
        lemma: 'מֹר',
        gloss: 'myrrh',
        language: 'hebrew',
      },
    ],
  }

  it('marks an unchanged reply, relabels it, and records the state on the row', async () => {
    providerFetch = vi.fn(async () => providerReply('shedar mor'))
    vi.stubGlobal('fetch', providerFetch)
    lexicon.result = SIGNAL

    const response = await POST(
      request({ text: 'shedar mor', sourceLanguage: 'auto', targetLanguage: 'en' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.translation).toBe('shedar mor')
    expect(body.status).toBe('unchanged')
    expect(body.unchanged).toBe(true)
    // The reader is told what happened, not handed the input as a rendering.
    expect(body.label).toBe(BOX_UNCHANGED_LABEL)
    expect(body.label).not.toBe(BOX_MACHINE_LABEL)
    expect(body.label).toMatch(/unchanged/i)
    expect(body.label).toMatch(/not a translation/i)
    // The write carries the state too, so a cache hit cannot resurrect the echo
    // as a translation on a later request.
    expect(state.upserts[0]?.['metadata']).toMatchObject({ unchanged: true })
    expect(state.upserts[0]?.['translation']).toBe('shedar mor')
  })

  it('still says a real translation is a translation, and never asks the lexicon', async () => {
    const response = await POST(request(HELLO))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.status).toBe('translated')
    expect(body.unchanged).toBe(false)
    expect(body.label).toBe(BOX_MACHINE_LABEL)
    expect(body.lexicon).toBeUndefined()
    expect(lexicon.calls).toBe(0)
  })

  it('carries the lexicon reading beside an unchanged reply', async () => {
    providerFetch = vi.fn(async () => providerReply('shedar mor'))
    vi.stubGlobal('fetch', providerFetch)
    lexicon.result = SIGNAL

    const response = await POST(
      request({ text: 'shedar mor', sourceLanguage: 'auto', targetLanguage: 'en' }),
    )
    const body = await response.json()

    expect(body.lexicon.checked).toBe(true)
    const mor = body.lexicon.tokens.find(
      (token: { token: string }) => token.token === 'mor',
    )
    expect(mor.strongsNumber).toBe('H4753')
    expect(mor.gloss).toBe('myrrh')
    const shedar = body.lexicon.tokens.find(
      (token: { token: string }) => token.token === 'shedar',
    )
    expect(shedar.language).toBe('aramaic')
  })

  it('serves a cached row that is an echo as unchanged, without the provider', async () => {
    state.cacheRow = {
      translation: 'shedar mor',
      original_text: 'shedar mor',
      metadata: { sourceDigest: boxSourceDigest('shedar mor') },
    }

    const response = await POST(
      request({ text: 'shedar mor', sourceLanguage: 'auto', targetLanguage: 'en' }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.cached).toBe(true)
    expect(body.unchanged).toBe(true)
    expect(body.label).toBe(BOX_UNCHANGED_LABEL)
    expect(providerFetch).not.toHaveBeenCalled()
  })

  it('re-detects an unflagged echo stored before this contract existed', async () => {
    // No metadata flag and no `unchanged` column value: the row was written by
    // the old code that served echoes as translations.
    state.cacheRow = {
      translation: 'shedar mor',
      original_text: 'shedar mor',
      metadata: { sourceDigest: boxSourceDigest('shedar mor') },
    }

    const body = await (
      await POST(request({ text: 'shedar mor', sourceLanguage: 'auto', targetLanguage: 'en' }))
    ).json()

    expect(body.status).toBe('unchanged')
  })
})

describe('the quota is per user, not per IP', () => {
  it('keys the durable buckets on the user id and never on the IP', async () => {
    state.durable = true
    state.cacheRow = {
      translation: 'Bonjour le monde.',
      metadata: { sourceDigest: boxSourceDigest(HELLO.text) },
    }

    const response = await POST(request(HELLO))
    expect(response.status).toBe(200)

    expect(state.rpcCalls).toContain('translate-text:user:user-1:minute')
    expect(state.rpcCalls).toContain('translate-text:user:user-1:day')
    // A signed-in caller does not touch the anonymous IP buckets or their shared
    // daily ceiling.
    expect(state.rpcCalls.some((key) => key.includes(':ip:'))).toBe(false)
    expect(state.rpcCalls.some((key) => key.includes('global-anonymous'))).toBe(false)
  })

  it('trips the per-user limit and leaves a second account unaffected', async () => {
    const { perMinute, perDay } = RATE_LIMIT_POLICIES.translateText.authenticated
    expect(perMinute).toBeLessThanOrEqual(20)
    expect(perDay).toBeGreaterThanOrEqual(perMinute)

    state.cacheRow = {
      translation: 'Bonjour le monde.',
      metadata: { sourceDigest: boxSourceDigest(HELLO.text) },
    }

    for (let attempt = 1; attempt <= perMinute; attempt += 1) {
      const response = await POST(request(HELLO))
      expect(response.status, `attempt ${attempt}`).toBe(200)
    }

    const denied = await POST(request(HELLO))
    const body = await denied.json()
    expect(denied.status).toBe(429)
    expect(body.retryAfterSeconds).toBeGreaterThan(0)

    // A different account has its own buckets: the first account's usage is not
    // inherited, and two readers are not pooled into one quota.
    state.user = { id: 'user-2' }
    const other = await POST(request(HELLO))
    expect(other.status).toBe(200)
  })

  it('states the per-user quota in the policy table', () => {
    const policy = RATE_LIMIT_POLICIES.translateText
    expect(policy.authenticated.perMinute).toBe(20)
    expect(policy.authenticated.perDay).toBe(300)
    // The anonymous rule is a backstop for 401 probes, and stays small.
    expect(policy.anonymous.perMinute).toBeLessThan(policy.authenticated.perMinute)
    expect(policy.anonymous.perDay).toBeLessThan(policy.authenticated.perDay)
  })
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
