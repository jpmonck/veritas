import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { guardApiRequest, rateLimitResponse } from '@/lib/rate-limit/guard'
import {
  __resetRateLimitMemoryForTests,
  type RateLimitRpcClient,
} from '@/lib/rate-limit/limiter'

const NOW = Date.UTC(2026, 0, 5, 12, 0, 0)

function request(
  path: string,
  method = 'POST',
  headers: Record<string, string> = {},
): NextRequest {
  const url = `http://localhost${path}`
  return {
    method,
    url,
    nextUrl: new URL(url),
    headers: new Headers(headers),
  } as unknown as NextRequest
}

function allowingClient(): {
  client: RateLimitRpcClient
  keys: () => string[]
  calls: Array<Record<string, unknown>>
} {
  const calls: Array<Record<string, unknown>> = []
  return {
    calls,
    client: {
      rpc: async (_fn, args) => {
        calls.push(args)
        return {
          data: [
            {
              allowed: true,
              remaining: 5,
              reset_at: new Date(NOW + 60_000).toISOString(),
            },
          ],
          error: null,
        }
      },
    },
    keys: () => calls.map((args) => String(args.p_bucket_key)),
  }
}

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('guardApiRequest', () => {
  it('allows anonymous callers up to the policy quota and then returns 429', async () => {
    const options = {
      policyName: 'contentGeneration' as const,
      client: null,
      now: NOW,
    }

    for (let i = 0; i < 20; i++) {
      const denial = await guardApiRequest(
        request('/api/content/email', 'POST', { 'x-forwarded-for': '203.0.113.7' }),
        options,
      )
      expect(denial, `request ${i + 1}`).toBeNull()
    }

    const denial = await guardApiRequest(
      request('/api/content/email', 'POST', { 'x-forwarded-for': '203.0.113.7' }),
      options,
    )

    expect(denial).not.toBeNull()
    expect(denial!.status).toBe(429)
    expect(denial!.headers.get('Retry-After')).toBe('60')
    const body = await denial!.json()
    expect(body).toMatchObject({ success: false, error: 'Too many requests' })
    expect(body.retryAfterSeconds).toBe(60)
  })

  it('does not impose a durable policy on a public read', async () => {
    const denial = await guardApiRequest(
      request('/api/bible/verse?reference=John+1:1', 'GET', {
        'x-forwarded-for': '203.0.113.7',
      }),
      { client: null, now: NOW },
    )

    expect(denial).toBeNull()
  })

  it('keys a signed-in caller by user id and skips the anonymous ceiling', async () => {
    const fake = allowingClient()

    const denial = await guardApiRequest(
      request('/api/voice/generate', 'POST', {
        'x-forwarded-for': '203.0.113.7',
        authorization: 'Bearer token',
      }),
      {
        policyName: 'voiceGeneration',
        userId: 'user-1',
        client: fake.client,
        now: NOW,
      },
    )

    expect(denial).toBeNull()
    const keys = fake.keys()
    expect(keys).toContain('voice-generation:user:user-1:minute')
    expect(keys).toContain('voice-generation:user:user-1:day')
    expect(keys.some((key) => key.includes('203.0.113.7'))).toBe(false)
    expect(keys.some((key) => key.includes('global-anonymous'))).toBe(false)
  })

  it('keys an anonymous caller by a hashed IP and adds the shared ceiling', async () => {
    const fake = allowingClient()

    const denial = await guardApiRequest(
      request('/api/voice/generate', 'POST', { 'x-forwarded-for': '203.0.113.7' }),
      {
        policyName: 'voiceGeneration',
        userId: null,
        client: fake.client,
        now: NOW,
      },
    )

    expect(denial).toBeNull()
    const keys = fake.keys()
    expect(keys.some((key) => key.startsWith('voice-generation:ip:'))).toBe(true)
    expect(keys.some((key) => key.endsWith(':global-anonymous:day'))).toBe(true)
    expect(keys.some((key) => key.includes('203.0.113.7'))).toBe(false)
  })

  it('still rejects a public read after the per-IP burst brake trips', async () => {
    const req = () =>
      request('/api/health', 'GET', { 'x-forwarded-for': '203.0.113.9' })

    for (let i = 0; i < 300; i++) {
      expect(await guardApiRequest(req(), { client: null, now: NOW })).toBeNull()
    }

    const denial = await guardApiRequest(req(), { client: null, now: NOW })
    expect(denial?.status).toBe(429)
    expect(await denial!.json()).toMatchObject({
      success: false,
      error: 'Too many requests',
      message: expect.stringContaining('the API'),
    })
  })
})

describe('rateLimitResponse', () => {
  it('uses the app error shape, 429 status, and Retry-After', async () => {
    const response = rateLimitResponse(
      {
        allowed: false,
        limit: 5,
        remaining: 0,
        resetAt: new Date(NOW + 30_000),
        retryAfterSeconds: 30,
        degraded: false,
      },
      'text-to-speech',
    )

    expect(response.status).toBe(429)
    expect(response.headers.get('Retry-After')).toBe('30')
    expect(await response.json()).toMatchObject({
      success: false,
      error: 'Too many requests',
      message: expect.stringContaining('text-to-speech'),
    })
  })
})
