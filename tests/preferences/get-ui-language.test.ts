import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Next.js 16 made `cookies()` and `headers()` async. These tests pin the
 * precedence contract without a database: profile preference > cookie >
 * Accept-Language > `en`, and any failure falls back to the detected value.
 */
const state = vi.hoisted(() => ({
  cookieLocale: undefined as string | undefined,
  acceptLanguage: undefined as string | undefined,
  user: null as { id: string } | null,
  profile: null as { preferred_ui_language: string | null } | null,
  profileError: null as { message: string } | null,
  supabaseMissing: false,
  userError: null as { message: string } | null,
}))

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'locale' && state.cookieLocale !== undefined
        ? { value: state.cookieLocale }
        : undefined,
  }),
  headers: async () => ({
    get: (name: string) => (name === 'accept-language' ? state.acceptLanguage ?? null : null),
  }),
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => {
    if (state.supabaseMissing) return null
    return {
      auth: {
        getUser: async () => ({ data: { user: state.user }, error: state.userError }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: state.profile, error: state.profileError }),
          }),
        }),
      }),
    }
  },
}))

import { getServerPreferredUiLanguage } from '@/lib/preferences/get-ui-language'

beforeEach(() => {
  state.cookieLocale = undefined
  state.acceptLanguage = undefined
  state.user = null
  state.profile = null
  state.profileError = null
  state.supabaseMissing = false
  state.userError = null
})

describe('getServerPreferredUiLanguage', () => {
  it('defaults to English with no cookie, header or user', async () => {
    await expect(getServerPreferredUiLanguage()).resolves.toBe('en')
  })

  it('uses the locale cookie', async () => {
    state.cookieLocale = 'fr'
    await expect(getServerPreferredUiLanguage()).resolves.toBe('fr')
  })

  it('falls back to the first Accept-Language tag when the cookie is unsupported', async () => {
    state.cookieLocale = 'de'
    state.acceptLanguage = 'es-MX,es;q=0.9,en;q=0.8'
    await expect(getServerPreferredUiLanguage()).resolves.toBe('es')
  })

  it('normalizes the case of an Accept-Language tag', async () => {
    state.acceptLanguage = 'ZH-CN'
    await expect(getServerPreferredUiLanguage()).resolves.toBe('zh')
  })

  it('prefers the signed-in user profile over the cookie', async () => {
    state.cookieLocale = 'fr'
    state.user = { id: 'user-1' }
    state.profile = { preferred_ui_language: 'es' }
    await expect(getServerPreferredUiLanguage()).resolves.toBe('es')
  })

  it('lowercases an upper-case stored preference', async () => {
    state.user = { id: 'user-1' }
    state.profile = { preferred_ui_language: 'ES' }
    await expect(getServerPreferredUiLanguage()).resolves.toBe('es')
  })

  it('normalizes an unsupported stored preference to English', async () => {
    state.cookieLocale = 'fr'
    state.user = { id: 'user-1' }
    state.profile = { preferred_ui_language: 'de' }
    await expect(getServerPreferredUiLanguage()).resolves.toBe('en')
  })

  it('falls back when the profile lookup errors', async () => {
    state.cookieLocale = 'fr'
    state.user = { id: 'user-1' }
    state.profileError = { message: 'permission denied' }
    await expect(getServerPreferredUiLanguage()).resolves.toBe('fr')
  })

  it('falls back when Supabase is not configured', async () => {
    state.acceptLanguage = 'es'
    state.supabaseMissing = true
    await expect(getServerPreferredUiLanguage()).resolves.toBe('es')
  })

  it('falls back when the user is not signed in', async () => {
    state.cookieLocale = 'zh'
    state.user = null
    await expect(getServerPreferredUiLanguage()).resolves.toBe('zh')
  })
})
