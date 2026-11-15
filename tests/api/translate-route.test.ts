/**
 * Route-level regressions for `app/api/translate/route.ts`.
 *
 * The file serves two contracts and only one of them costs money:
 *
 *   - `GET` is the reference-based layered view. It serves public-domain
 *     published editions and never calls the provider, so it MUST stay
 *     anonymous: a signed-out `curl` gets the payload, and no session is even
 *     looked up.
 *   - `POST` is the legacy free-text door to the same provider. It is a
 *     signed-in feature like `POST /api/translate/text`, and that is enforced
 *     HERE: an unauthenticated caller is refused with 401 before the body is
 *     parsed, whatever a client happens to render.
 *
 * The tests also pin the cleanup: the dead `components/translate-free-text.tsx`
 * and its `translate.freeText.*` keys are gone, and nothing still refers to
 * them. A deleted component that is still imported would be a build failure,
 * but the grep is what proves the deletion was complete rather than lucky.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  /** The session `createServerSupabaseClient().auth.getUser()` reports. */
  user: { id: 'user-1' } as { id: string } | null,
  /** Bucket keys the durable limiter RPC was asked to consume. */
  rpcCalls: [] as string[],
  durable: false,
  /** `translateVerse` calls, so the GET can be shown not to gate itself. */
  viewCalls: 0,
  viewResult: null as unknown,
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: state.user }, error: null }),
    },
  }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
      upsert: async () => ({ error: null }),
    }),
    rpc: async (_fn: string, args: Record<string, unknown>) => {
      const key = String(args.p_bucket_key ?? '')
      if (!state.durable) {
        return { data: null, error: new Error('rpc unavailable in tests') }
      }
      state.rpcCalls.push(key)
      return {
        data: [
          {
            allowed: true,
            remaining: 1,
            reset_at: new Date(Date.now() + 60_000).toISOString(),
          },
        ],
        error: null,
      }
    },
  }),
}))

const provider = vi.hoisted(() =>
  vi.fn(async () => ({
    ok: true,
    text: 'Bonjour le monde.',
    provider: 'deepseek',
    model: 'deepseek-chat',
    cached: false,
    latencyMs: 12,
  })),
)

vi.mock('@/lib/services/machine-translation', () => ({
  freeTextCacheKey: (text: string) => `free:${text}`,
  translateWithProvider: provider,
}))

vi.mock('@/lib/services/translate-view', () => ({
  translateVerse: async () => {
    state.viewCalls += 1
    return state.viewResult
  },
}))

import { __resetRateLimitMemoryForTests } from '@/lib/rate-limit/limiter'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { __resetBoxRateLimitClient } from '@/lib/translate-box/rate-limit'
import { GET, POST } from '@/app/api/translate/route'

function getUrl(query: string): NextRequest {
  return {
    nextUrl: { searchParams: new URLSearchParams(query) },
    headers: new Headers(),
  } as unknown as NextRequest
}

function postBody(body: Record<string, unknown>): NextRequest {
  return {
    json: async () => body,
    headers: new Headers(),
  } as unknown as NextRequest
}

function unreadableBody(): NextRequest {
  return {
    json: async () => {
      throw new Error('not JSON')
    },
    headers: new Headers(),
  } as unknown as NextRequest
}

const HELLO = { text: 'hello world', sourceLanguage: 'en', targetLanguage: 'fr' }

beforeEach(() => {
  __resetRateLimitMemoryForTests()
  __resetBoxRateLimitClient()
  state.user = { id: 'user-1' }
  state.rpcCalls = []
  state.durable = false
  state.viewCalls = 0
  state.viewResult = {
    ok: true,
    payload: {
      reference: 'Genesis 1:1',
      target: 'zh-Hant',
      layers: { published: '起初，上帝創造天地。' },
      diagnostics: { publishedServed: true },
    },
  }
  provider.mockClear()
  delete process.env.SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.SUPABASE_SERVICE_ROLE_KEY
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('POST is signed-in only', () => {
  it('answers 401 to an unauthenticated caller and never reaches the provider', async () => {
    state.user = null

    const response = await POST(postBody(HELLO))
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body.success).toBe(false)
    expect(body.code).toBe('unauthenticated')
    expect(body.error).toMatch(/sign in/i)
    // The honest shape names the free surface and labels nothing as machine text.
    expect(body.error).toMatch(/reference/i)
    expect(body.machineGenerated).toBeUndefined()
    expect(provider).not.toHaveBeenCalled()
    expect(response.headers.get('Cache-Control')).toContain('no-store')
    expect(response.headers.get('Cache-Control')).toContain('private')
    expect(response.headers.get('Vary')).toBe('Cookie')
  })

  it('refuses before it parses the body, so the gate does not depend on input', async () => {
    state.user = null

    const response = await POST(unreadableBody())

    expect(response.status).toBe(401)
    expect((await response.json()).code).toBe('unauthenticated')
    expect(provider).not.toHaveBeenCalled()
  })

  it('bounds unauthenticated attempts with the per-IP backstop, then answers 429', async () => {
    state.user = null
    const { perMinute } = RATE_LIMIT_POLICIES.translateText.anonymous

    for (let attempt = 1; attempt <= perMinute; attempt += 1) {
      const response = await POST(postBody(HELLO))
      expect(response.status, `attempt ${attempt}`).toBe(401)
    }

    const denied = await POST(postBody(HELLO))
    expect(denied.status).toBe(429)
    expect(denied.headers.get('Retry-After')).toBeTruthy()
    expect(provider).not.toHaveBeenCalled()
  })

  it('lets a signed-in caller through, labelled machine-generated', async () => {
    const response = await POST(postBody(HELLO))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.translation).toBe('Bonjour le monde.')
    expect(body.machineGenerated).toBe(true)
    expect(provider).toHaveBeenCalledTimes(1)
  })

  it('keys the durable quota on the user id, not the IP', async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'
    __resetBoxRateLimitClient()
    state.durable = true

    const response = await POST(postBody(HELLO))

    expect(response.status).toBe(200)
    // The same policy the box uses, so the two free-text doors share one budget
    // instead of doubling one account's spend.
    expect(RATE_LIMIT_POLICIES.translateText.name).toBe('translate-text')
    expect(state.rpcCalls).toContain('translate-text:user:user-1:minute')
    expect(state.rpcCalls.some((key) => key.includes(':ip:'))).toBe(false)
  })
})

describe('GET stays anonymous', () => {
  it('serves the reference view to a signed-out caller without a session lookup', async () => {
    state.user = null

    const response = await GET(getUrl('reference=Genesis 1:1&target=zh-Hant'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.layers.published).toBe('起初，上帝創造天地。')
    expect(state.viewCalls).toBe(1)
    expect(provider).not.toHaveBeenCalled()
  })

  it('serves it even when Supabase reports no user, and caches an edition', async () => {
    state.user = null

    const response = await GET(getUrl('reference=Genesis 1:1&target=zh-Hant'))

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toContain('public')
    expect(response.headers.get('Vary')).toBeNull()
  })
})

describe('the deletion left nothing behind', () => {
  const ROOT = process.cwd()
  const SCANNED = ['app', 'components', 'lib']

  function walk(dir: string): string[] {
    const absolute = join(ROOT, dir)
    const files: string[] = []
    for (const entry of readdirSync(absolute)) {
      const path = join(absolute, entry)
      if (statSync(path).isDirectory()) {
        if (entry === 'node_modules' || entry === '.next') continue
        files.push(...walk(join(dir, entry)))
      } else if (/\.(ts|tsx)$/.test(entry)) {
        files.push(path)
      }
    }
    return files
  }

  it('has no file importing the deleted component', () => {
    const imported = /(?:from\s*|import\s*\()\s*['"][^'"]*translate-free-text/
    const rendered = /<TranslateFreeText[\s/>]/
    const offenders = SCANNED.flatMap(walk).filter((file) => {
      const contents = readFileSync(file, 'utf8')
      return imported.test(contents) || rendered.test(contents)
    })
    expect(offenders).toEqual([])
  })

  it('has no orphaned translate.freeText.* key in any locale', () => {
    const locales = join(ROOT, 'locales')
    for (const language of readdirSync(locales)) {
      const file = join(locales, language, 'translate.json')
      const contents = readFileSync(file, 'utf8')
      expect(contents, language).not.toContain('translate.freeText.')
    }
  })
})
