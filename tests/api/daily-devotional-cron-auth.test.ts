/**
 * The daily devotional cron previously failed open: with `CRON_SECRET` unset
 * it skipped the check entirely, and any caller could bypass it by sending an
 * `x-vercel-cron-secret` header. These tests pin the replacement:
 *
 *   - no secret  -> 503, no database work
 *   - bad token  -> 401
 *   - header-only "Vercel" claim -> 401
 *   - valid bearer -> the job runs
 *
 * Supabase, email and Bible services are fakes, so nothing leaves the process.
 */
import type { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  fromCalls: [] as string[],
  subscriptions: [] as Array<Record<string, unknown>>,
}))

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: () => ({
      from: (table: string) => {
        state.fromCalls.push(table)
        return {
          select: () => ({
            eq: () => Promise.resolve({ data: state.subscriptions, error: null }),
          }),
        }
      },
    }),
  }
})

vi.mock('@/lib/services/email-service', () => ({
  EmailService: class {
    async sendDevotionalEmail() {
      return { success: true }
    }
  },
}))

vi.mock('@/lib/services/bible-data-service', () => ({
  BibleDataService: class {},
}))

vi.mock('@/lib/services/devotional-scripture', () => ({
  devotionalScripturePrompt: () => '',
  devotionalScriptureSummary: () => null,
  fetchDevotionalScripture: async () => ({ ok: false, reason: 'not used in these tests' }),
}))

import { GET } from '@/app/api/cron/daily-devotional/route'

function request(headers: Record<string, string> = {}): NextRequest {
  return { headers: new Headers(headers) } as unknown as NextRequest
}

beforeEach(() => {
  delete process.env.CRON_SECRET
  // The route now also refuses to run with an unconfigured Supabase, so the
  // "valid bearer runs the job" case supplies the two variables it checks.
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key'
  state.fromCalls = []
  state.subscriptions = []
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  delete process.env.CRON_SECRET
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.SUPABASE_SERVICE_ROLE_KEY
})

describe('daily devotional cron authentication', () => {
  it('fails closed with 503 when CRON_SECRET is unset', async () => {
    const response = await GET(request())

    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({
      error: expect.stringContaining('CRON_SECRET'),
    })
    expect(state.fromCalls).toHaveLength(0)
  })

  it('treats an empty CRON_SECRET as unset', async () => {
    process.env.CRON_SECRET = ''

    const response = await GET(request({ authorization: 'Bearer ' }))

    expect(response.status).toBe(503)
    expect(state.fromCalls).toHaveLength(0)
  })

  it('rejects a wrong bearer token', async () => {
    process.env.CRON_SECRET = 'top-secret-value'

    const response = await GET(request({ authorization: 'Bearer top-secret-valuf' }))

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'Unauthorized' })
    expect(state.fromCalls).toHaveLength(0)
  })

  it('rejects a caller that only claims to be a Vercel cron', async () => {
    process.env.CRON_SECRET = 'top-secret-value'

    const response = await GET(request({ 'x-vercel-cron-secret': 'anything' }))

    expect(response.status).toBe(401)
    expect(state.fromCalls).toHaveLength(0)
  })

  it('runs the job for a valid bearer token', async () => {
    process.env.CRON_SECRET = 'top-secret-value'

    const response = await GET(request({ authorization: 'Bearer top-secret-value' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ success: true, sent: 0 })
    expect(state.fromCalls).toContain('devotional_subscriptions')
  })

  it('reports an unconfigured Supabase as 503, naming the variable', async () => {
    process.env.CRON_SECRET = 'top-secret-value'
    delete process.env.SUPABASE_SERVICE_ROLE_KEY

    const response = await GET(request({ authorization: 'Bearer top-secret-value' }))

    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({
      error: expect.stringContaining('SUPABASE_SERVICE_ROLE_KEY'),
    })
    expect(state.fromCalls).toHaveLength(0)
  })
})
