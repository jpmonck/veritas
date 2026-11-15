/**
 * The server-side session refresh.
 *
 * `@supabase/ssr`'s server client is created with `autoRefreshToken: false`, so
 * `getUser()` only validates whatever access token the request carried. Nothing
 * in this app rotated that cookie before a route handler read it, which is why a
 * reader could be signed in in the navbar and still get `401 Sign in to use your
 * word study` an hour after signing in.
 *
 * These tests pin the two halves of the fix: the refresh runs exactly when there
 * is a session cookie to rotate (so anonymous reads stay free), and the rotated
 * cookie is written onto the response the proxy returns.
 */
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
}))

vi.mock('@supabase/ssr', () => ({
  createServerClient: mocks.createServerClient,
}))

import { hasSessionCookie, updateSession } from '@/lib/supabase/middleware'

function request(cookieNames: string[]): NextRequest {
  const store = cookieNames.map((name) => ({ name, value: 'stored' }))
  return {
    url: 'http://localhost/api/word-study',
    headers: new Headers(),
    cookies: {
      getAll: () => [...store],
      get: (name: string) => store.find((cookie) => cookie.name === name),
      set: (name: string, value: string) => {
        const existing = store.find((cookie) => cookie.name === name)
        if (existing) existing.value = value
        else store.push({ name, value })
      },
    },
  } as unknown as NextRequest
}

describe('hasSessionCookie', () => {
  it('recognises chunked session cookies', () => {
    expect(hasSessionCookie(request(['sb-abc-auth-token.0']))).toBe(true)
    expect(hasSessionCookie(request(['sb-abc-auth-token']))).toBe(true)
    expect(hasSessionCookie(request(['sb-abc-auth-token-code-verifier']))).toBe(true)
  })

  it('ignores unrelated cookies', () => {
    expect(hasSessionCookie(request(['locale', 'next-auth.session-token']))).toBe(false)
  })
})

beforeEach(() => {
  mocks.createServerClient.mockReset()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('updateSession', () => {
  it('does not touch Supabase when no session cookie is present', async () => {
    const result = await updateSession(request(['locale']))

    expect(mocks.createServerClient).not.toHaveBeenCalled()
    expect(result.userId).toBeNull()
    expect(result.response.cookies.getAll()).toHaveLength(0)
  })

  it('does not touch Supabase when the project is not configured', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')

    const result = await updateSession(request(['sb-abc-auth-token']))

    expect(mocks.createServerClient).not.toHaveBeenCalled()
    expect(result.userId).toBeNull()

    vi.unstubAllEnvs()
  })

  it('reports the user and keeps the rotated cookie on the response', async () => {
    mocks.createServerClient.mockImplementation(
      (_url: string, _key: string, options: { cookies: { setAll: Function } }) => ({
        auth: {
          getUser: async () => {
            // The SDK writes a fresh token while validating it.
            options.cookies.setAll([
              { name: 'sb-abc-auth-token', value: 'rotated', options: { path: '/' } },
            ])
            return { data: { user: { id: 'user-1' } }, error: null }
          },
        },
      }),
    )

    const result = await updateSession(request(['sb-abc-auth-token']))

    expect(result.userId).toBe('user-1')
    const written = result.response.cookies.get('sb-abc-auth-token')
    expect(written?.value).toBe('rotated')
  })

  it('reports no user for an expired session, without throwing', async () => {
    mocks.createServerClient.mockReturnValue({
      auth: {
        getUser: async () => ({ data: { user: null }, error: { message: 'token is expired' } }),
      },
    })

    const result = await updateSession(request(['sb-abc-auth-token']))

    expect(result.userId).toBeNull()
    expect(result.response).toBeInstanceOf(NextResponse)
  })

  it('swallows a transport failure so the request still reaches the route', async () => {
    mocks.createServerClient.mockReturnValue({
      auth: {
        getUser: async () => {
          throw new Error('fetch failed')
        },
      },
    })

    const result = await updateSession(request(['sb-abc-auth-token']))

    expect(result.userId).toBeNull()
  })
})
