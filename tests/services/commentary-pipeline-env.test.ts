/**
 * The commentary pipeline is a writer, and it must not build an anon client.
 *
 * Since `20261124120000_privilege_hardening.sql`, `commentary_runs` grants
 * nothing to `anon` or `authenticated` (live ACL: `postgres`, `service_role`).
 * The previous `SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY`
 * fallback therefore did not degrade: it produced a client whose inserts fail
 * with an RLS/permission error in the middle of a commentary run.
 *
 * These tests pin the new behaviour: load fails, naming the variable, and the
 * anon key is never substituted. The existing content tests
 * (`tests/services/cross-reference-consumers.test.ts`) prove the rest of the
 * module still loads with the key present.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  calls: [] as Array<{ url: string; key: string }>,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: (url: string, key: string) => {
    state.calls.push({ url, key })
    return { from: () => ({}) }
  },
}))

// The context builder has its own client and is not what this file tests;
// stubbing it keeps `state.calls` to the pipeline's own construction.
vi.mock('@/lib/services/commentary-context-builder', () => ({
  CommentaryContextBuilder: class {
    async build() {
      throw new Error('not used')
    }
  },
}))

// The verifier is not under test either, and its module graph contains clients
// of its own. Stubbing it leaves exactly one `createClient` call: the
// pipeline's.
vi.mock('@/lib/verification', () => ({
  commentaryReportIsCurrent: () => false,
  createSupabaseOracle: () => null,
  tokensFromRouteWords: () => [],
  verifyCommentary: async () => ({ payload: {}, report: null }),
}))

// Pure helpers are imported from this module, but it also constructs its own
// client at load. Replace the whole module so only the pipeline's client is
// observed.
vi.mock('@/lib/services/bible-data-service', () => ({
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION: 'Mark unverified references as such.',
  formatCrossReferenceContext: () => '',
  orderCrossReferences: () => [],
}))

const SERVICE_KEY = 'service-key-for-test'
const ANON_KEY = 'test-anon-key'

function loadPipeline() {
  return import('@/lib/services/commentary-pipeline-service')
}

let originalServiceKey: string | undefined

beforeEach(() => {
  vi.resetModules()
  state.calls = []
  originalServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
})

afterEach(() => {
  if (originalServiceKey === undefined) {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
  } else {
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalServiceKey
  }
})

describe('commentary pipeline service-role configuration', () => {
  it('refuses to load without SUPABASE_SERVICE_ROLE_KEY, naming the variable', async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY

    await expect(loadPipeline()).rejects.toThrow(/SUPABASE_SERVICE_ROLE_KEY/)
    expect(state.calls).toHaveLength(0)
  })

  it('does not fall back to the anon key', async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = ANON_KEY

    await expect(loadPipeline()).rejects.toThrow(/SUPABASE_SERVICE_ROLE_KEY/)
    expect(state.calls.some((call) => call.key === ANON_KEY)).toBe(false)
    expect(state.calls).toHaveLength(0)
  })

  it('builds its client with the service key when it is set', async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = SERVICE_KEY

    const module = await loadPipeline()

    expect(module.commentaryPipeline).toBeTruthy()
    expect(state.calls).toEqual([
      { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: SERVICE_KEY },
    ])
  })
})
