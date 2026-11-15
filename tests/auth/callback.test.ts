/**
 * What happens when a sign-in link comes back.
 *
 * The route used to answer `307 -> /` whatever happened: a valid code, an
 * expired code, a code from another browser, no code at all. A reader who
 * clicked a magic link was returned to a signed-out page with no explanation,
 * and nothing anywhere said the exchange had failed. These tests pin the two
 * things that make that impossible again — a failure is named and lands on
 * `/auth/error`, and `next` cannot leave the site.
 *
 * The exchange itself is mocked: minting a real session needs a live Supabase.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  exchange: vi.fn(),
  verify: vi.fn(),
  configured: true as boolean,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () =>
    state.configured
      ? {
          auth: {
            exchangeCodeForSession: state.exchange,
            verifyOtp: state.verify,
          },
        }
      : null,
}))

import { GET, safeNextPath } from '@/app/auth/callback/route'

function call(url: string): Promise<Response> {
  return GET(new Request(url))
}

function locationOf(response: Response): URL {
  return new URL(response.headers.get('location') ?? '')
}

beforeEach(() => {
  state.exchange.mockReset()
  state.verify.mockReset()
  state.exchange.mockResolvedValue({ error: null })
  state.verify.mockResolvedValue({ error: null })
  state.configured = true
})

describe('safeNextPath', () => {
  it('keeps a same-origin path', () => {
    expect(safeNextPath('/word-study')).toBe('/word-study')
    expect(safeNextPath('/lexicon/H7225?tab=analysis')).toBe('/lexicon/H7225?tab=analysis')
  })

  it('refuses every way off the site', () => {
    // `new URL('//evil.example', origin)` resolves to https://evil.example/.
    expect(safeNextPath('//evil.example')).toBe('/')
    // Several browsers normalise the backslash form to the same thing.
    expect(safeNextPath('/\\evil.example')).toBe('/')
    expect(safeNextPath('https://evil.example/x')).toBe('/')
    expect(safeNextPath('javascript:alert(1)')).toBe('/')
    expect(safeNextPath(null)).toBe('/')
  })

  it('strips control characters before deciding', () => {
    // A tab or newline before the host is enough to slip past a naive check.
    expect(safeNextPath('/\t/evil.example')).toBe('/')
    expect(safeNextPath('/\u0000/evil.example')).toBe('/')
  })
})

describe('GET /auth/callback', () => {
  it('exchanges a code and returns to next', async () => {
    const response = await call('http://localhost/auth/callback?code=abc&next=/word-study')

    expect(state.exchange).toHaveBeenCalledWith('abc')
    expect(response.status).toBe(307)
    expect(locationOf(response).pathname).toBe('/word-study')
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  it('ignores a next that points at another origin', async () => {
    const response = await call('http://localhost/auth/callback?code=abc&next=//evil.example')

    expect(locationOf(response).origin).toBe('http://localhost')
    expect(locationOf(response).pathname).toBe('/')
  })

  it('names a failed exchange instead of pretending it worked', async () => {
    state.exchange.mockResolvedValue({
      error: { message: 'Email link is invalid or has expired' },
    })

    const response = await call('http://localhost/auth/callback?code=abc')

    const target = locationOf(response)
    expect(target.pathname).toBe('/auth/error')
    expect(target.searchParams.get('reason')).toBe('link_expired')
  })

  it('reports a link opened in the browser that did not request it', async () => {
    state.exchange.mockResolvedValue({
      error: { message: 'invalid request: both auth code and code verifier should be non-empty' },
    })

    const response = await call('http://localhost/auth/callback?code=abc')

    expect(locationOf(response).searchParams.get('reason')).toBe('verifier_missing')
  })

  it('verifies a token_hash link, which needs no code verifier', async () => {
    const response = await call(
      'http://localhost/auth/callback?token_hash=xyz&type=magiclink&next=/word-study',
    )

    expect(state.verify).toHaveBeenCalledWith({ token_hash: 'xyz', type: 'magiclink' })
    expect(locationOf(response).pathname).toBe('/word-study')
  })

  it('rejects an unknown otp type rather than forwarding it', async () => {
    const response = await call('http://localhost/auth/callback?token_hash=xyz&type=not_a_type')

    expect(state.verify).not.toHaveBeenCalled()
    expect(locationOf(response).pathname).toBe('/auth/error')
  })

  it('surfaces the error Supabase sends instead of a code', async () => {
    const response = await call(
      'http://localhost/auth/callback?error=access_denied&error_description=Email+link+is+invalid+or+has+expired',
    )

    expect(locationOf(response).pathname).toBe('/auth/error')
    expect(locationOf(response).searchParams.get('reason')).toBe('link_expired')
  })

  it('treats a callback with no code and no token as a bad link', async () => {
    const response = await call('http://localhost/auth/callback')

    expect(state.exchange).not.toHaveBeenCalled()
    expect(locationOf(response).pathname).toBe('/auth/error')
    expect(locationOf(response).searchParams.get('reason')).toBe('link_invalid')
  })

  it('reports an unconfigured deployment rather than a 500', async () => {
    state.configured = false

    const response = await call('http://localhost/auth/callback?code=abc')

    expect(locationOf(response).pathname).toBe('/auth/error')
    expect(locationOf(response).searchParams.get('reason')).toBe('not_configured')
  })

  it('never puts the provider message in the URL', async () => {
    state.exchange.mockResolvedValue({
      error: { message: 'boom <script>alert(1)</script>' },
    })

    const response = await call('http://localhost/auth/callback?code=abc')

    expect(response.headers.get('location')).not.toContain('script')
  })
})
