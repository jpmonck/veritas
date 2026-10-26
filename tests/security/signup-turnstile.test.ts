/**
 * CAPTCHA enforcement for `POST /api/auth/signup`.
 *
 * The contract these tests pin:
 *
 *   - a missing token                         -> 400, no user created
 *   - a token Cloudflare rejects              -> 400, no user created
 *   - a token Cloudflare accepts              -> verification THEN createUser
 *   - production with no TURNSTILE_SECRET_KEY -> 503, no user created
 *   - development with no secret              -> one warning, signup proceeds
 *   - the signup rate-limit policy trips      -> 429, no user created
 *
 * Everything is offline: `fetch` is replaced and the Supabase admin client is a
 * fake that records `createUser` calls and their order relative to verification.
 */
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'

const EMAIL = 'Person@Example.com'
const PASSWORD = 'correct horse battery staple'
const TOKEN = 'turnstile-token-abc'
const SECRET = 'turnstile-test-secret'
const IP = '203.0.113.7'

const state = vi.hoisted(() => ({
  createUserCalls: [] as Array<Record<string, unknown>>,
  createUserError: null as null | { message: string; code?: string },
  order: [] as string[],
  verifyCalls: [] as Array<{ url: string; init: RequestInit }>,
  guardCalls: [] as unknown[],
  guardDenial: null as unknown,
}))

vi.mock('@/lib/rate-limit/guard', () => ({
  guardApiRequest: async (_request: unknown, options: unknown) => {
    state.guardCalls.push(options)
    return state.guardDenial
  },
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      admin: {
        createUser: async (args: Record<string, unknown>) => {
          state.order.push('createUser')
          state.createUserCalls.push(args)
          if (state.createUserError) {
            return { data: { user: null }, error: state.createUserError }
          }
          return { data: { user: { id: 'created-user' } }, error: null }
        },
        generateLink: async () => ({
          data: { user: null },
          error: { message: 'not found' },
        }),
        updateUserById: async () => ({ error: null }),
      },
    },
  }),
}))

type RouteModule = typeof import('@/app/api/auth/signup/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/auth/signup/route')
}

function signupRequest(
  body: Record<string, unknown>,
  ip: string = IP,
): NextRequest {
  const url = 'http://localhost/api/auth/signup'
  return {
    method: 'POST',
    url,
    nextUrl: new URL(url),
    headers: new Headers({ 'x-forwarded-for': ip }),
    json: async () => body,
  } as unknown as NextRequest
}

function stubCloudflare(payload: unknown, ok = true) {
  const fetchMock = vi.fn(async (url: unknown, init: unknown) => {
    state.order.push('verify')
    state.verifyCalls.push({ url: String(url), init: init as RequestInit })
    return {
      ok,
      status: ok ? 200 : 500,
      json: async () => payload,
    }
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  state.createUserCalls = []
  state.createUserError = null
  state.order = []
  state.verifyCalls = []
  state.guardCalls = []
  state.guardDenial = null

  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('TURNSTILE_SECRET_KEY', SECRET)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('POST /api/auth/signup CAPTCHA', () => {
  it('rejects a missing token with 400 and creates no user', async () => {
    const fetchMock = stubCloudflare({ success: true })
    const { POST } = await loadRoute()

    const response = await POST(signupRequest({ email: EMAIL, password: PASSWORD }))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body).toMatchObject({ success: false })
    expect(body.error).toMatch(/bot check/i)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.createUserCalls).toEqual([])
  })

  it('rejects a token Cloudflare marks invalid with 400 and creates no user', async () => {
    const fetchMock = stubCloudflare({ success: false, 'error-codes': ['invalid-input-response'] })
    const { POST } = await loadRoute()

    const response = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD, turnstileToken: TOKEN }),
    )
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body).toMatchObject({ success: false })
    expect(body.error).toMatch(/bot check/i)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(state.createUserCalls).toEqual([])
  })

  it('verifies first, then creates the user, forwarding the secret, token and IP', async () => {
    stubCloudflare({ success: true })
    const { POST } = await loadRoute()

    const response = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD, turnstileToken: TOKEN }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toMatchObject({ success: true })

    // Verification completed before the only user-creation call.
    expect(state.order).toEqual(['verify', 'createUser'])
    expect(state.createUserCalls).toEqual([
      {
        email: 'person@example.com',
        password: PASSWORD,
        email_confirm: true,
      },
    ])

    expect(state.verifyCalls).toHaveLength(1)
    const params = state.verifyCalls[0].init.body as URLSearchParams
    expect(params.get('secret')).toBe(SECRET)
    expect(params.get('response')).toBe(TOKEN)
    expect(params.get('remoteip')).toBe(IP)
  })

  it('refuses in production when the secret is unset, without a network call or user', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    const fetchMock = stubCloudflare({ success: true })
    const { POST } = await loadRoute()

    const response = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD, turnstileToken: TOKEN }),
    )
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body).toMatchObject({ success: false })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.createUserCalls).toEqual([])
    expect(console.warn).not.toHaveBeenCalled()
  })

  it('warns once and lets signup proceed outside production when the secret is unset', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    const fetchMock = stubCloudflare({ success: true })
    const { POST } = await loadRoute()

    const firstResponse = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD }),
    )
    expect(firstResponse.status).toBe(200)

    // A second request must not warn again (process-wide latch).
    const secondResponse = await POST(
      signupRequest({ email: 'second@example.com', password: PASSWORD }),
    )
    expect(secondResponse.status).toBe(200)

    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.createUserCalls).toHaveLength(2)
    expect(console.warn).toHaveBeenCalledTimes(1)
    expect(String(vi.mocked(console.warn).mock.calls[0][0])).toContain(
      'TURNSTILE_SECRET_KEY',
    )
  })

  it('returns the rate-limit 429 before touching the body or creating a user', async () => {
    state.guardDenial = NextResponse.json(
      { success: false, error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': '30' } },
    )
    const fetchMock = stubCloudflare({ success: true })
    const { POST } = await loadRoute()

    const response = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD, turnstileToken: TOKEN }),
    )

    expect(response.status).toBe(429)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.createUserCalls).toEqual([])
    // The route asked for the signup policy, so the CAPTCHA is not the only control.
    expect(state.guardCalls).toEqual([{ policyName: 'signup' }])
  })

  it('fails closed with 503 when Cloudflare is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      }),
    )
    const { POST } = await loadRoute()

    const response = await POST(
      signupRequest({ email: EMAIL, password: PASSWORD, turnstileToken: TOKEN }),
    )

    expect(response.status).toBe(503)
    expect(state.createUserCalls).toEqual([])
  })
})

describe('signup rate-limit policy', () => {
  it('exists in the shared policy table with a low per-IP ceiling', () => {
    const policy = RATE_LIMIT_POLICIES.signup

    expect(policy.name).toBe('signup')
    expect(policy.anonymous.perMinute).toBeGreaterThan(0)
    expect(policy.anonymous.perMinute).toBeLessThanOrEqual(5)
    expect(policy.anonymous.perDay).toBeGreaterThanOrEqual(policy.anonymous.perMinute)
    expect(policy.anonymous.perDay).toBeLessThanOrEqual(20)
    expect(policy.anonymous.globalAnonymousPerDay).toBeGreaterThan(0)
  })
})
