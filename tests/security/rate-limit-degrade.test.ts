import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Regression coverage for the proxy's durable rate limiter.
 *
 * Two defects kept every proxy-guarded request on the per-instance in-memory
 * fallback in production while the per-route limiter (which passes an explicit
 * client) wrote real rows:
 *
 *  1. `consumeBuckets` selected the fallback whenever the `client` KEY was
 *     present, even when its value was `undefined`. `guardApiRequest` and
 *     `consumePolicy` always forward the key, so the service-role client was
 *     never resolved on the proxy path.
 *  2. The RPC error was re-wrapped as `new Error(String(error))`, which turned a
 *     PostgrestError into `[object Object]` before the one warning that is ever
 *     emitted, so the log could not distinguish a missing migration from a bad
 *     key from a network failure.
 */

const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }))

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }))

import type { NextRequest } from 'next/server'
import { guardApiRequest } from '@/lib/rate-limit/guard'
import {
  __resetRateLimitMemoryForTests,
  consumeBuckets,
  consumePolicy,
  type RateLimitRpcClient,
} from '@/lib/rate-limit/limiter'
import type { RateLimitPolicy } from '@/lib/rate-limit/policies'

const NOW = Date.UTC(2026, 0, 5, 12, 0, 0)

const policy: RateLimitPolicy = {
  name: 'test-policy',
  description: 'test',
  anonymous: { perMinute: 5, perDay: 20, globalAnonymousPerDay: 2 },
  authenticated: { perMinute: 10, perDay: 100 },
}

interface RecordedRpc {
  fn: string
  args: Record<string, unknown>
}

function durableClient(): { client: RateLimitRpcClient; calls: RecordedRpc[] } {
  const calls: RecordedRpc[] = []
  return {
    calls,
    client: {
      rpc: async (fn, args) => {
        calls.push({ fn, args })
        return {
          data: [
            {
              allowed: true,
              remaining: 4,
              reset_at: new Date(NOW + 60_000).toISOString(),
            },
          ],
          error: null,
        }
      },
    },
  }
}

function request(path: string, method = 'POST'): NextRequest {
  const url = `http://localhost${path}`
  return {
    method,
    url,
    nextUrl: new URL(url),
    headers: new Headers({ 'x-forwarded-for': '203.0.113.7' }),
  } as unknown as NextRequest
}

let warned: string[] = []

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  createClientMock.mockReset()
  warned = []
  vi.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
    warned.push(args.map((arg) => String(arg)).join(' '))
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('durable client resolution', () => {
  it('consumePolicy resolves the service-role client when the caller omits one', async () => {
    const { client, calls } = durableClient()
    createClientMock.mockReturnValue(client)

    const decision = await consumePolicy(policy, 'test-policy:ip:abc', {
      authenticated: false,
      now: NOW,
    })

    // The proxy path: `guardApiRequest` forwards `client: undefined`.
    expect(createClientMock).toHaveBeenCalledTimes(1)
    expect(decision.degraded).toBe(false)
    expect(calls).toHaveLength(3)
    expect(calls.map((call) => call.args.p_bucket_key)).toEqual([
      'test-policy:ip:abc:minute',
      'test-policy:ip:abc:day',
      'test-policy:global-anonymous:day',
    ])
    expect(warned).toEqual([])
  })

  it('treats an explicit undefined client as "resolve it yourself"', async () => {
    const { client, calls } = durableClient()
    createClientMock.mockReturnValue(client)

    const decision = await consumeBuckets(
      [{ key: 'p:ip:abc:minute', limit: 5, windowSeconds: 60 }],
      { client: undefined, now: NOW },
    )

    expect(decision.degraded).toBe(false)
    expect(calls).toHaveLength(1)
  })

  it('guardApiRequest (the proxy path) uses the durable limiter and stays quiet', async () => {
    const { client, calls } = durableClient()
    createClientMock.mockReturnValue(client)

    const denial = await guardApiRequest(request('/api/translation/ai'), {
      policyName: 'translationAi',
      now: NOW,
    })

    expect(denial).toBeNull()
    expect(createClientMock).toHaveBeenCalledTimes(1)
    const keys = calls.map((call) => String(call.args.p_bucket_key))
    expect(keys.some((key) => key.startsWith('translation-ai:ip:'))).toBe(true)
    expect(keys.some((key) => key.endsWith(':day'))).toBe(true)
    expect(warned).toEqual([])
  })

  it('still honours an explicit null client as the in-memory fallback', async () => {
    const denial = await guardApiRequest(request('/api/translation/ai'), {
      policyName: 'translationAi',
      client: null,
      now: NOW,
    })

    expect(denial).toBeNull()
    expect(createClientMock).not.toHaveBeenCalled()
  })
})

describe('degraded warning', () => {
  it('carries the underlying Postgres error code and message, once', async () => {
    const client: RateLimitRpcClient = {
      rpc: async () => ({
        data: null,
        error: {
          code: '42P01',
          message: 'relation "api_rate_limits" does not exist',
          details: null,
          hint: null,
        },
      }),
    }

    const decision = await consumeBuckets(
      [{ key: 'p:ip:abc:minute', limit: 2, windowSeconds: 60 }],
      { client, now: NOW },
    )

    expect(decision.degraded).toBe(true)
    expect(warned).toHaveLength(1)
    expect(warned[0]).toContain('42P01')
    expect(warned[0]).toContain('api_rate_limits')
    expect(warned[0]).toContain('rate_limit_degraded')

    // One warning per instance, not per request.
    await consumeBuckets(
      [{ key: 'p:ip:abc:day', limit: 2, windowSeconds: 86_400 }],
      { client, now: NOW },
    )
    expect(warned).toHaveLength(1)
  })

  it('names a missing service-role configuration instead of a generic string', async () => {
    const url = process.env.SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    delete process.env.SUPABASE_URL
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    __resetRateLimitMemoryForTests()

    try {
      const decision = await consumeBuckets(
        [{ key: 'p:ip:abc:minute', limit: 2, windowSeconds: 60 }],
        { now: NOW },
      )

      expect(decision.degraded).toBe(true)
      expect(createClientMock).not.toHaveBeenCalled()
      expect(warned[0]).toContain('SUPABASE_SERVICE_ROLE_KEY')
    } finally {
      if (url === undefined) delete process.env.SUPABASE_URL
      else process.env.SUPABASE_URL = url
      if (key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY
      else process.env.SUPABASE_SERVICE_ROLE_KEY = key
      __resetRateLimitMemoryForTests()
    }
  })
})
