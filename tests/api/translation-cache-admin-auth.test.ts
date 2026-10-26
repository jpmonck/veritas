/**
 * Authorization regressions for the global translation-cache routes.
 *
 * The old check was only `if (!user)`: any registered account could wipe the
 * shared cache or spend LLM money regenerating it. These tests pin the
 * allowlist contract:
 *
 *   - no session                      -> 401
 *   - signed in but not allowlisted   -> 403 (not 401)
 *   - signed in with allowlist unset  -> 403 (fail closed)
 *   - allowlisted admin               -> reaches the route's work
 */
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ADMIN_ID = 'admin-user'
const REGULAR_ID = 'regular-user'

const state = vi.hoisted(() => ({
  user: null as { id: string } | null,
  authError: null as unknown,
  deletedIds: [] as string[],
  deleteError: null as unknown,
  regenerateRow: null as Record<string, unknown> | null,
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({
        data: { user: state.user },
        error: state.authError,
      }),
    },
  }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      delete: () => {
        const chain: any = {
          in: async (_column: string, ids: string[]) => {
            state.deletedIds.push(...ids)
            return { error: state.deleteError }
          },
          eq: async (_column: string, id: string) => {
            state.deletedIds.push(id)
            return { error: state.deleteError }
          },
        }
        return chain
      },
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: state.regenerateRow,
            error: null,
          }),
        }),
      }),
    }),
  }),
}))

type PurgeModule = typeof import('@/app/api/admin/translation-cache/purge/route')
type RegenerateModule = typeof import('@/app/api/admin/translation-cache/regenerate/route')

async function loadPurge(): Promise<PurgeModule> {
  vi.resetModules()
  return import('@/app/api/admin/translation-cache/purge/route')
}

async function loadRegenerate(): Promise<RegenerateModule> {
  vi.resetModules()
  return import('@/app/api/admin/translation-cache/regenerate/route')
}

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

beforeEach(() => {
  state.user = null
  state.authError = null
  state.deletedIds = []
  state.deleteError = null
  state.regenerateRow = null
  vi.stubEnv('ADMIN_USER_IDS', ADMIN_ID)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('POST /api/admin/translation-cache/purge', () => {
  it('rejects an anonymous caller with 401 and deletes nothing', async () => {
    const { POST } = await loadPurge()
    const response = await POST(request({ ids: ['cache-1'] }))

    expect(response.status).toBe(401)
    expect(state.deletedIds).toEqual([])
  })

  it('rejects a signed-in non-admin with 403 and deletes nothing', async () => {
    state.user = { id: REGULAR_ID }

    const { POST } = await loadPurge()
    const response = await POST(request({ ids: ['cache-1'] }))
    const body = await response.json()

    expect(response.status).toBe(403)
    expect(body).toMatchObject({ success: false, error: 'Forbidden' })
    expect(state.deletedIds).toEqual([])
  })

  it('fails closed when ADMIN_USER_IDS is unset or empty', async () => {
    for (const allowlist of ['', '   ,  ']) {
      vi.stubEnv('ADMIN_USER_IDS', allowlist)
      state.user = { id: REGULAR_ID }
      state.deletedIds = []

      const { POST } = await loadPurge()
      const response = await POST(request({ ids: ['cache-1'] }))

      expect(response.status).toBe(403)
      expect(state.deletedIds).toEqual([])
    }
  })

  it('allows an allowlisted admin to purge', async () => {
    state.user = { id: ADMIN_ID }

    const { POST } = await loadPurge()
    const response = await POST(request({ ids: ['cache-1', 'cache-2'] }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toMatchObject({ success: true, deleted: 2 })
    expect(state.deletedIds).toEqual(['cache-1', 'cache-2'])
  })
})

describe('POST /api/admin/translation-cache/regenerate', () => {
  it('rejects an anonymous caller with 401', async () => {
    const { POST } = await loadRegenerate()
    const response = await POST(request({ id: 'cache-1' }))

    expect(response.status).toBe(401)
  })

  it('rejects a signed-in non-admin with 403 before any cache read', async () => {
    state.user = { id: REGULAR_ID }

    const { POST } = await loadRegenerate()
    const response = await POST(request({ id: 'cache-1' }))
    const body = await response.json()

    expect(response.status).toBe(403)
    expect(body).toMatchObject({ success: false, error: 'Forbidden' })
  })

  it('lets an allowlisted admin through to the route logic', async () => {
    state.user = { id: ADMIN_ID }
    state.regenerateRow = null // admin passes auth, then the id is unknown

    const { POST } = await loadRegenerate()
    const response = await POST(request({ id: 'missing-cache' }))

    expect(response.status).toBe(404)
  })
})
