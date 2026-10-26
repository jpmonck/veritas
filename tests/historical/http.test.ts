import { describe, expect, it, vi } from 'vitest'

import { HttpClient, HttpError, type FetchLike, type HttpResponseLike } from '@/scripts/lib/ccel/http'

function response(status: number, body = 'body', headers?: Record<string, string>): HttpResponseLike {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    headers: { get: (name: string) => headers?.[name.toLowerCase()] ?? null },
    text: async () => body,
  }
}

describe('HttpClient', () => {
  it('retries 5xx with backoff and eventually succeeds', async () => {
    const calls: Array<{ url: string; init?: unknown }> = []
    const responses = [response(503), response(502), response(200, 'hello')]
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init })
      return responses.shift()!
    }
    const sleeps: number[] = []

    const client = new HttpClient({
      fetchImpl,
      maxRetries: 4,
      baseDelayMs: 100,
      minIntervalMs: 0,
      sleep: async (ms) => {
        sleeps.push(ms)
      },
      random: () => 0, // jitter factor 0.5
    })

    const result = await client.getText('https://example.test/a')
    expect(result.body).toBe('hello')
    expect(result.attempts).toBe(3)
    expect(calls).toHaveLength(3)
    expect(sleeps).toEqual([50, 100])
  })

  it('does not retry a 404', async () => {
    const fetchImpl = vi.fn(async () => response(404))
    const client = new HttpClient({ fetchImpl, maxRetries: 4, minIntervalMs: 0, sleep: async () => {} })

    await expect(client.getText('https://example.test/missing')).rejects.toMatchObject({
      name: 'HttpError',
      code: 'http_status',
      status: 404,
      attempts: 1,
    })
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('honours Retry-After on 429', async () => {
    const responses = [response(429, 'slow down', { 'retry-after': '2' }), response(200, 'ok')]
    const sleeps: number[] = []
    const client = new HttpClient({
      fetchImpl: async () => responses.shift()!,
      maxRetries: 2,
      minIntervalMs: 0,
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })

    await client.getText('https://example.test/limited')
    expect(sleeps).toEqual([2_000])
  })

  it('rejects an empty body without retrying', async () => {
    const fetchImpl = vi.fn(async () => response(200, '   '))
    const client = new HttpClient({ fetchImpl, maxRetries: 4, minIntervalMs: 0, sleep: async () => {} })

    await expect(client.getText('https://example.test/empty')).rejects.toMatchObject({ code: 'empty_response' })
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('spaces requests to the same host', async () => {
    let nowMs = 0
    const sleeps: number[] = []
    const client = new HttpClient({
      fetchImpl: async () => response(200, 'x'),
      minIntervalMs: 1_000,
      sleep: async (ms) => {
        sleeps.push(ms)
        nowMs += ms
      },
      now: () => new Date(nowMs),
    })

    await client.getText('https://example.test/one')
    nowMs += 250
    await client.getText('https://example.test/two')

    expect(sleeps).toEqual([750])
  })

  it('honours a host’s declared crawl delay over the global floor', async () => {
    // CCEL's robots.txt asks for Crawl-delay: 10 on any user agent; the global
    // default is 2 s. The larger interval must win — a per-host delay can only
    // slow the importer down, never speed it up.
    let nowMs = 0
    const sleeps: number[] = []
    const client = new HttpClient({
      fetchImpl: async () => response(200, 'x'),
      minIntervalMs: 2_000,
      sleep: async (ms) => {
        sleeps.push(ms)
        nowMs += ms
      },
      now: () => new Date(nowMs),
    })

    await client.getText('https://www.ccel.org/ccel/a/augustine/doctrine/cache/doctrine.txt')
    nowMs += 500
    await client.getText('https://www.ccel.org/ccel/a/augustine/enchiridion/cache/enchiridion.txt')

    expect(sleeps).toEqual([9_500])
  })

  it('does not slow a host that has no declared delay', async () => {
    let nowMs = 0
    const sleeps: number[] = []
    const client = new HttpClient({
      fetchImpl: async () => response(200, 'x'),
      minIntervalMs: 2_000,
      sleep: async (ms) => {
        sleeps.push(ms)
        nowMs += ms
      },
      now: () => new Date(nowMs),
    })

    await client.getText('https://www.gutenberg.org/files/3296/3296-0.txt')
    nowMs += 500
    await client.getText('https://www.gutenberg.org/files/131/131-0.txt')

    expect(sleeps).toEqual([1_500])
  })

  it('exhausts retries and reports the failure', async () => {
    const client = new HttpClient({
      fetchImpl: async () => response(500),
      maxRetries: 2,
      baseDelayMs: 1,
      minIntervalMs: 0,
      sleep: async () => {},
      random: () => 0,
    })

    const error = await client.getText('https://example.test/dead').catch((caught) => caught)
    expect(error).toBeInstanceOf(HttpError)
    expect(error.attempts).toBe(3)
    expect(error.code).toBe('network')
  })
})
