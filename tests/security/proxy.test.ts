import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  guardApiRequest: vi.fn(),
  createServerClient: vi.fn(),
}))

vi.mock('@/lib/rate-limit/guard', () => ({
  guardApiRequest: mocks.guardApiRequest,
}))

vi.mock('@supabase/ssr', () => ({
  createServerClient: mocks.createServerClient,
}))

import { config, proxy } from '@/proxy'

function request(
  path: string,
  method = 'POST',
  sessionCookie = true,
): NextRequest {
  const url = `http://localhost${path}`
  return {
    method,
    url,
    nextUrl: new URL(url),
    headers: new Headers({ 'x-forwarded-for': '203.0.113.7' }),
    cookies: {
      getAll: () =>
        sessionCookie ? [{ name: 'sb-test-auth-token', value: 'session' }] : [],
    },
  } as unknown as NextRequest
}

function sessionClient(userId: string | null, error: unknown = null) {
  return {
    auth: {
      getUser: async () => ({ data: { user: userId ? { id: userId } : null }, error }),
    },
  }
}

beforeEach(() => {
  mocks.guardApiRequest.mockReset()
  mocks.createServerClient.mockReset()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('proxy', () => {
  it('is scoped to /api and runs on the Node proxy path', () => {
    expect(config.matcher).toBe('/api/:path*')
  })

  it('does not look up a session for an anonymous public read', async () => {
    mocks.guardApiRequest.mockResolvedValue(null)

    const response = await proxy(request('/api/bible/verse', 'GET', false))

    expect(response.status).toBe(200)
    expect(mocks.createServerClient).not.toHaveBeenCalled()
    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: null,
      userId: null,
    })
  })

  it('refreshes the session for a guarded route that has no spend policy', async () => {
    // `/api/word-study` is authenticated but carries no durable quota, so the
    // policy table alone would never refresh its cookie — the reader would get
    // a 401 an hour after signing in while the navbar still said signed in.
    mocks.createServerClient.mockReturnValue(sessionClient('user-1'))
    mocks.guardApiRequest.mockResolvedValue(null)

    await proxy(request('/api/word-study', 'GET'))

    expect(mocks.createServerClient).toHaveBeenCalled()
    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: null,
      userId: 'user-1',
    })
  })

  it('passes the authenticated user id to the durable policy guard', async () => {
    mocks.createServerClient.mockReturnValue(sessionClient('user-1'))
    mocks.guardApiRequest.mockResolvedValue(null)

    const response = await proxy(request('/api/content/email'))

    expect(response.status).toBe(200)
    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: 'contentGeneration',
      userId: 'user-1',
    })
  })

  it('skips the Supabase auth round trip when no session cookie exists', async () => {
    mocks.guardApiRequest.mockResolvedValue(null)

    await proxy(request('/api/voice/generate', 'POST', false))

    expect(mocks.createServerClient).not.toHaveBeenCalled()
    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: 'voiceGeneration',
      userId: null,
    })
  })

  it('applies the dedicated cross-reference policy on the automatic mount', async () => {
    // `/search?tab=crossrefs` fetches this route after hydration, so the policy
    // has to be resolved by pathname/method here, before the handler runs.
    mocks.guardApiRequest.mockResolvedValue(null)

    await proxy(request('/api/research/crossrefs', 'POST', false))

    expect(mocks.createServerClient).not.toHaveBeenCalled()
    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: 'researchCrossrefs',
      userId: null,
    })
  })

  it('keeps the shared research bucket for the research orchestrator', async () => {
    mocks.guardApiRequest.mockResolvedValue(null)

    await proxy(request('/api/research', 'POST', false))

    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: 'researchAi',
      userId: null,
    })
  })

  it('treats a failed session lookup as anonymous', async () => {
    mocks.createServerClient.mockReturnValue(sessionClient(null, { message: 'expired' }))
    mocks.guardApiRequest.mockResolvedValue(null)

    await proxy(request('/api/voice/generate'))

    expect(mocks.guardApiRequest).toHaveBeenCalledWith(expect.anything(), {
      policyName: 'voiceGeneration',
      userId: null,
    })
  })

  it('returns the guard 429 instead of calling the route', async () => {
    mocks.createServerClient.mockReturnValue(sessionClient('user-1'))
    const denial = NextResponse.json(
      { success: false, error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': '30' } },
    )
    mocks.guardApiRequest.mockResolvedValue(denial)

    const response = await proxy(request('/api/voice/generate'))

    expect(response.status).toBe(429)
    expect(response.headers.get('Retry-After')).toBe('30')
  })
})
