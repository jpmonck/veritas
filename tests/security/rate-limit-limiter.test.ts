import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  __resetRateLimitMemoryForTests,
  consumeBuckets,
  consumeGlobalBurst,
  consumeMemoryBucket,
  consumePolicy,
  type RateLimitRpcClient,
} from '@/lib/rate-limit/limiter'
import type { RateLimitPolicy } from '@/lib/rate-limit/policies'

const NOW = Date.UTC(2026, 0, 5, 12, 0, 0)

interface RecordedRpc {
  fn: string
  args: Record<string, unknown>
}

function fakeClient(
  reply: (args: Record<string, unknown>) => {
    allowed: boolean
    remaining?: number
    reset_at?: string
  },
): { client: RateLimitRpcClient; calls: RecordedRpc[] } {
  const calls: RecordedRpc[] = []

  return {
    calls,
    client: {
      rpc: async (fn, args) => {
        calls.push({ fn, args })
        const result = reply(args)
        return {
          data: [
            {
              allowed: result.allowed,
              remaining: result.remaining ?? (result.allowed ? 9 : 0),
              reset_at: result.reset_at ?? new Date(NOW + 60_000).toISOString(),
            },
          ],
          error: null,
        }
      },
    },
  }
}

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('in-memory fallback bucket', () => {
  it('allows exactly the limit and reports the reset in the future', () => {
    expect(consumeMemoryBucket('k', 2, 60, NOW).allowed).toBe(true)
    expect(consumeMemoryBucket('k', 2, 60, NOW).allowed).toBe(true)

    const denied = consumeMemoryBucket('k', 2, 60, NOW)
    expect(denied.allowed).toBe(false)
    expect(denied.remaining).toBe(0)
    expect(denied.resetAt.getTime()).toBe(NOW + 60_000)
    expect(denied.retryAfterSeconds).toBe(60)
    expect(denied.degraded).toBe(true)
  })

  it('starts a new count in the next fixed window', () => {
    consumeMemoryBucket('k', 1, 60, NOW)
    expect(consumeMemoryBucket('k', 1, 60, NOW).allowed).toBe(false)
    expect(consumeMemoryBucket('k', 1, 60, NOW + 60_000).allowed).toBe(true)
  })
})

describe('durable buckets', () => {
  it('calls the RPC once per bucket with the configured limit and window', async () => {
    const { client, calls } = fakeClient(() => ({ allowed: true, remaining: 7 }))

    const decision = await consumeBuckets(
      [
        { key: 'p:user:u1:minute', limit: 10, windowSeconds: 60 },
        { key: 'p:user:u1:day', limit: 100, windowSeconds: 86_400 },
      ],
      { client, now: NOW },
    )

    expect(decision.allowed).toBe(true)
    expect(decision.degraded).toBe(false)
    expect(calls).toHaveLength(2)
    expect(calls[0]!.fn).toBe('consume_api_rate_limit')
    expect(calls[0]!.args).toEqual({
      p_bucket_key: 'p:user:u1:minute',
      p_limit: 10,
      p_window_seconds: 60,
    })
    expect(calls[1]!.args).toEqual({
      p_bucket_key: 'p:user:u1:day',
      p_limit: 100,
      p_window_seconds: 86_400,
    })
  })

  it('denies when any bucket is exhausted and reports the latest reset', async () => {
    const { client } = fakeClient((args) =>
      String(args.p_bucket_key).endsWith(':day')
        ? {
            allowed: false,
            remaining: 0,
            reset_at: new Date(NOW + 3_600_000).toISOString(),
          }
        : { allowed: true, remaining: 2 },
    )

    const decision = await consumeBuckets(
      [
        { key: 'p:user:u1:minute', limit: 10, windowSeconds: 60 },
        { key: 'p:user:u1:day', limit: 100, windowSeconds: 86_400 },
      ],
      { client, now: NOW },
    )

    expect(decision.allowed).toBe(false)
    expect(decision.retryAfterSeconds).toBe(3600)
    expect(decision.resetAt.getTime()).toBe(NOW + 3_600_000)
  })

  it('falls back to the per-instance counter when the RPC throws', async () => {
    const client: RateLimitRpcClient = {
      rpc: async () => {
        throw new Error('database unavailable')
      },
    }
    const specs = [{ key: 'p:ip:abc:minute', limit: 2, windowSeconds: 60 }]

    expect((await consumeBuckets(specs, { client, now: NOW })).allowed).toBe(true)
    expect((await consumeBuckets(specs, { client, now: NOW })).allowed).toBe(true)

    const denied = await consumeBuckets(specs, { client, now: NOW })
    expect(denied.allowed).toBe(false)
    expect(denied.degraded).toBe(true)
  })
})

describe('policy buckets', () => {
  const policy: RateLimitPolicy = {
    name: 'test-policy',
    description: 'test',
    anonymous: { perMinute: 5, perDay: 20, globalAnonymousPerDay: 2 },
    authenticated: { perMinute: 10, perDay: 100 },
  }

  it('adds the shared anonymous ceiling on top of the per-IP buckets', async () => {
    const identity = 'test-policy:ip:abc'

    expect(
      (await consumePolicy(policy, identity, { authenticated: false, client: null, now: NOW }))
        .allowed,
    ).toBe(true)
    expect(
      (await consumePolicy(policy, identity, { authenticated: false, client: null, now: NOW }))
        .allowed,
    ).toBe(true)

    const denied = await consumePolicy(policy, identity, {
      authenticated: false,
      client: null,
      now: NOW,
    })
    expect(denied.allowed).toBe(false)
  })

  it('does not apply the anonymous ceiling to a signed-in caller', async () => {
    const { client, calls } = fakeClient(() => ({ allowed: true }))
    const identity = 'test-policy:user:u1'

    for (let i = 0; i < 3; i++) {
      expect(
        (await consumePolicy(policy, identity, {
          authenticated: true,
          client,
          now: NOW,
        })).allowed,
      ).toBe(true)
    }

    const keys = calls.map((call) => String(call.args.p_bucket_key))
    expect(keys.every((key) => key.startsWith('test-policy:user:u1:'))).toBe(true)
    expect(keys.some((key) => key.includes('global-anonymous'))).toBe(false)
  })
})

describe('global burst brake', () => {
  it('is per IP and denies the request after the configured burst', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7' })

    for (let i = 0; i < 300; i++) {
      expect(consumeGlobalBurst(headers, NOW).allowed).toBe(true)
    }

    const denied = consumeGlobalBurst(headers, NOW)
    expect(denied.allowed).toBe(false)
    expect(denied.retryAfterSeconds).toBe(60)

    const other = new Headers({ 'x-forwarded-for': '203.0.113.8' })
    expect(consumeGlobalBurst(other, NOW).allowed).toBe(true)
  })
})
