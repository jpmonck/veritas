import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(() => ({ tag: 'shared-client' })),
}))

vi.mock('@supabase/supabase-js', () => ({ createClient }))

import { resetSeoCorpusClientForTests, seoCorpusClient } from '@/lib/seo/corpus-client'

/**
 * The four SEO readers used to build a client each, so a sitemap build opened
 * one connection per helper. These tests pin the shared behaviour: nothing is
 * built at import, the second caller gets the first client, the URL and key
 * precedence is the one `study-context` established in `32a4fcd`, and a
 * missing configuration still answers `null` instead of throwing.
 */
function clearCredentialEnv() {
  vi.stubEnv('SUPABASE_URL', '')
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')
}

describe('seoCorpusClient', () => {
  beforeEach(() => {
    resetSeoCorpusClientForTests()
    createClient.mockClear()
    clearCredentialEnv()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('builds nothing at import and returns null without credentials', () => {
    expect(createClient).not.toHaveBeenCalled()
    expect(seoCorpusClient()).toBeNull()
    expect(createClient).not.toHaveBeenCalled()
  })

  it('creates one client and hands every later caller the same one', () => {
    vi.stubEnv('SUPABASE_URL', 'https://corpus.example.test')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key')

    const first = seoCorpusClient()
    const second = seoCorpusClient()

    expect(first).not.toBeNull()
    expect(second).toBe(first)
    expect(createClient).toHaveBeenCalledTimes(1)
    expect(createClient).toHaveBeenCalledWith('https://corpus.example.test', 'service-key', {
      auth: { persistSession: false },
    })
  })

  it('prefers SUPABASE_URL to NEXT_PUBLIC_SUPABASE_URL', () => {
    vi.stubEnv('SUPABASE_URL', 'https://server.example.test')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://public.example.test')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key')

    seoCorpusClient()

    expect(createClient).toHaveBeenCalledWith('https://server.example.test', 'anon-key', {
      auth: { persistSession: false },
    })
  })

  it('prefers the service-role key to the anon key', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://public.example.test')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-key')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key')

    seoCorpusClient()

    expect(createClient).toHaveBeenCalledWith('https://public.example.test', 'service-key', {
      auth: { persistSession: false },
    })
  })
})
