/**
 * Unit tests for the Turnstile verification helper.
 *
 * The important regression is the fail-closed one: an unset
 * `TURNSTILE_SECRET_KEY` must refuse signup in production, not silently wave
 * every caller through. In development it may bypass, but only with a warning.
 *
 * Everything is offline: `fetchImpl` is always injected.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  TURNSTILE_MAX_TOKEN_LENGTH,
  TURNSTILE_SECRET_ENV,
  TURNSTILE_VERIFY_URL,
  __resetTurnstileWarningForTests,
  verifyTurnstile,
} from '@/lib/security/turnstile'

const SECRET = 'turnstile-test-secret'
const TOKEN = 'turnstile-test-token'
const IP = '203.0.113.7'

function jsonResponse(payload: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => payload,
  } as unknown as Response
}

function fetchReturning(payload: unknown, ok = true) {
  return vi.fn(async () => jsonResponse(payload, ok))
}

beforeEach(() => {
  __resetTurnstileWarningForTests()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('verifyTurnstile', () => {
  it('rejects a missing token without calling Cloudflare', async () => {
    const fetchImpl = fetchReturning({ success: true })

    const result = await verifyTurnstile({ secret: SECRET, token: '', fetchImpl })

    expect(result).toMatchObject({ ok: false, reason: 'missing-token' })
    if (!result.ok) expect(result.message).toMatch(/bot check/i)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('rejects an invalid token when Cloudflare says success is false', async () => {
    const fetchImpl = fetchReturning({
      success: false,
      'error-codes': ['invalid-input-response'],
    })

    const result = await verifyTurnstile({ secret: SECRET, token: TOKEN, fetchImpl })

    expect(result).toMatchObject({ ok: false, reason: 'invalid' })
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('uses the same caller-facing message for missing and invalid tokens', async () => {
    const missing = await verifyTurnstile({ secret: SECRET, token: '' })
    const invalid = await verifyTurnstile({
      secret: SECRET,
      token: TOKEN,
      fetchImpl: fetchReturning({ success: false }),
    })

    expect(missing.ok).toBe(false)
    expect(invalid.ok).toBe(false)
    if (!missing.ok && !invalid.ok) {
      expect(missing.message).toBe(invalid.message)
    }
  })

  it('proceeds when Cloudflare verifies the token, forwarding secret, token and IP', async () => {
    const fetchImpl = fetchReturning({ success: true })

    const result = await verifyTurnstile({
      secret: SECRET,
      token: TOKEN,
      remoteIp: IP,
      fetchImpl,
    })

    expect(result).toMatchObject({ ok: true, bypassed: false })

    expect(fetchImpl).toHaveBeenCalledTimes(1)
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(TURNSTILE_VERIFY_URL)
    expect(init.method).toBe('POST')
    const body = init.body as URLSearchParams
    expect(body.get('secret')).toBe(SECRET)
    expect(body.get('response')).toBe(TOKEN)
    expect(body.get('remoteip')).toBe(IP)
  })

  it('omits remoteip when no client IP is available', async () => {
    const fetchImpl = fetchReturning({ success: true })

    await verifyTurnstile({ secret: SECRET, token: TOKEN, fetchImpl })

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect((init.body as URLSearchParams).has('remoteip')).toBe(false)
  })

  it('refuses in production when TURNSTILE_SECRET_KEY is unset', async () => {
    vi.stubEnv(TURNSTILE_SECRET_ENV, '')
    vi.stubEnv('NODE_ENV', 'production')
    const fetchImpl = fetchReturning({ success: true })

    const result = await verifyTurnstile({ token: TOKEN, fetchImpl })

    expect(result).toMatchObject({ ok: false, reason: 'not-configured' })
    expect(fetchImpl).not.toHaveBeenCalled()
    expect(console.warn).not.toHaveBeenCalled()
  })

  it('refuses in production when the secret is only whitespace', async () => {
    const result = await verifyTurnstile({
      secret: '   ',
      nodeEnv: 'production',
      token: TOKEN,
    })

    expect(result).toMatchObject({ ok: false, reason: 'not-configured' })
  })

  it('warns once and proceeds outside production when the secret is unset', async () => {
    vi.stubEnv(TURNSTILE_SECRET_ENV, '')
    vi.stubEnv('NODE_ENV', 'development')
    const fetchImpl = fetchReturning({ success: true })

    const first = await verifyTurnstile({ token: TOKEN, fetchImpl })
    const second = await verifyTurnstile({ token: TOKEN, fetchImpl })

    expect(first).toMatchObject({ ok: true, bypassed: true })
    expect(second).toMatchObject({ ok: true, bypassed: true })
    expect(fetchImpl).not.toHaveBeenCalled()

    expect(console.warn).toHaveBeenCalledTimes(1)
    expect(String(vi.mocked(console.warn).mock.calls[0][0])).toContain(TURNSTILE_SECRET_ENV)
  })

  it('fails closed when Cloudflare is unreachable', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('network down')
    })

    const result = await verifyTurnstile({ secret: SECRET, token: TOKEN, fetchImpl })

    expect(result).toMatchObject({ ok: false, reason: 'unavailable' })
  })

  it('fails closed on a non-2xx Cloudflare response', async () => {
    const result = await verifyTurnstile({
      secret: SECRET,
      token: TOKEN,
      fetchImpl: vi.fn(async () => jsonResponse({}, false, 500)),
    })

    expect(result).toMatchObject({ ok: false, reason: 'unavailable' })
  })

  it('fails closed when Cloudflare returns unreadable JSON', async () => {
    const result = await verifyTurnstile({
      secret: SECRET,
      token: TOKEN,
      fetchImpl: vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error('not json')
        },
      })) as unknown as typeof fetch,
    })

    expect(result).toMatchObject({ ok: false, reason: 'unavailable' })
  })

  it('rejects an oversized token without forwarding it', async () => {
    const fetchImpl = fetchReturning({ success: true })

    const result = await verifyTurnstile({
      secret: SECRET,
      token: 'x'.repeat(TURNSTILE_MAX_TOKEN_LENGTH + 1),
      fetchImpl,
    })

    expect(result).toMatchObject({ ok: false, reason: 'invalid' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
