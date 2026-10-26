/**
 * The shared viewer factory every personal-lexicon route uses.
 *
 * A signed-out reader must reach core text, never an error, so the factory has
 * to swallow every failure mode: no Supabase configuration, no request scope,
 * an unreadable cookie, and an auth error. Each of those must return `null`
 * rather than throw, because the caller treats `null` as "core only" and a
 * throw would become a 500 on a public route.
 *
 * A real signed-in session is not minted here; that would need a running
 * Supabase. The signed-in path is covered at the service layer in
 * display-wiring.test.ts.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest'

const state = vi.hoisted(() => ({
  client: null as unknown,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => state.client,
}))

describe('resolvePersonalLexiconViewer', () => {
  beforeEach(() => {
    state.client = null
    vi.resetModules()
  })

  it('returns null when Supabase is not configured', async () => {
    const { resolvePersonalLexiconViewer } = await import('@/lib/services/personal-lexicon-viewer')
    expect(await resolvePersonalLexiconViewer()).toBeNull()
  })

  it('returns null when the auth lookup errors', async () => {
    state.client = {
      auth: {
        getUser: async () => ({ data: { user: null }, error: new Error('no session') }),
      },
    }
    const { resolvePersonalLexiconViewer } = await import('@/lib/services/personal-lexicon-viewer')
    expect(await resolvePersonalLexiconViewer()).toBeNull()
  })

  it('returns null when the auth lookup throws', async () => {
    state.client = {
      auth: {
        getUser: async () => {
          throw new Error('socket hang up')
        },
      },
    }
    const { resolvePersonalLexiconViewer } = await import('@/lib/services/personal-lexicon-viewer')
    expect(await resolvePersonalLexiconViewer()).toBeNull()
  })

  it('returns the viewer for a real session', async () => {
    const client = {
      auth: {
        getUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }),
      },
    }
    state.client = client
    const { resolvePersonalLexiconViewer } = await import('@/lib/services/personal-lexicon-viewer')
    expect(await resolvePersonalLexiconViewer()).toEqual({ client, userId: 'user-1' })
  })
})
