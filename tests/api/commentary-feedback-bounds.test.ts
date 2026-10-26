/**
 * Payload-bound regressions for `POST /api/commentary/feedback`.
 *
 * The route is deliberately anonymous, so the guards here are size and shape,
 * not identity: a body byte cap, a length cap on every string field, and a
 * structural limit on the caller-controlled `user_context` jsonb value. Every
 * rejected case must stop before the service-role insert.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  inserts: [] as Array<Record<string, unknown>>,
  insertError: null as unknown,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      insert: async (payload: Record<string, unknown>) => {
        state.inserts.push(payload)
        return { error: state.insertError }
      },
    }),
  }),
}))

type RouteModule = typeof import('@/app/api/commentary/feedback/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/commentary/feedback/route')
}

function request(
  body: unknown,
  options: { text?: string; contentLength?: number } = {},
): NextRequest {
  const text = options.text ?? JSON.stringify(body)
  const headers = new Headers()
  if (options.contentLength !== undefined) {
    headers.set('content-length', String(options.contentLength))
  }

  return {
    headers,
    body: null,
    text: async () => text,
  } as unknown as NextRequest
}

function validBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    commentaryId: 'commentary-1',
    passage: 'John 1:1',
    rating: 5,
    notes: '  Helpful  ',
    generationDate: '2026-10-26',
    userContext: { theme: 'logos', depth: 2 },
    ...overrides,
  }
}

beforeEach(() => {
  state.inserts = []
  state.insertError = null
})

describe('POST /api/commentary/feedback payload bounds', () => {
  it('inserts a valid, trimmed payload', async () => {
    const { POST } = await loadRoute()
    const response = await POST(request(validBody()))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ success: true })
    expect(state.inserts).toEqual([
      {
        commentary_id: 'commentary-1',
        passage: 'John 1:1',
        rating: 5,
        generation_date: '2026-10-26',
        notes: 'Helpful',
        user_context: { theme: 'logos', depth: 2 },
      },
    ])
  })

  it('rejects a body whose declared Content-Length exceeds the cap with 413', async () => {
    const { POST } = await loadRoute()
    const response = await POST(
      request(validBody(), { contentLength: 32 * 1024 }),
    )

    expect(response.status).toBe(413)
    expect(state.inserts).toEqual([])
  })

  it('rejects an oversized body without trusting Content-Length', async () => {
    const { POST } = await loadRoute()
    const response = await POST(
      request(null, { text: JSON.stringify(validBody({ notes: 'x'.repeat(20_000) })) }),
    )

    expect(response.status).toBe(413)
    expect(state.inserts).toEqual([])
  })

  it('rejects every oversized string field before the insert', async () => {
    const cases: Array<Record<string, unknown>> = [
      { commentaryId: 'c'.repeat(201) },
      { passage: 'p'.repeat(301) },
      { notes: 'n'.repeat(4001) },
      { generationDate: '2'.repeat(41) },
    ]

    const { POST } = await loadRoute()

    for (const overrides of cases) {
      const response = await POST(request(validBody(overrides)))
      expect(response.status, JSON.stringify(Object.keys(overrides))).toBe(400)
    }

    expect(state.inserts).toEqual([])
  })

  it('rejects userContext strings over the per-value cap', async () => {
    const { POST } = await loadRoute()
    const response = await POST(
      request(validBody({ userContext: { note: 'x'.repeat(501) } })),
    )

    expect(response.status).toBe(400)
    expect(state.inserts).toEqual([])
  })

  it('rejects a userContext with too many keys', async () => {
    const userContext: Record<string, unknown> = {}
    for (let i = 0; i < 51; i++) userContext[`k${i}`] = i

    const { POST } = await loadRoute()
    const response = await POST(request(validBody({ userContext })))

    expect(response.status).toBe(400)
    expect(state.inserts).toEqual([])
  })

  it('rejects a non-object userContext', async () => {
    const { POST } = await loadRoute()
    const response = await POST(request(validBody({ userContext: ['not', 'an', 'object'] })))

    expect(response.status).toBe(400)
    expect(state.inserts).toEqual([])
  })

  it('rejects invalid JSON and non-object bodies with 400', async () => {
    const { POST } = await loadRoute()

    const invalid = await POST(request(null, { text: '{not json' }))
    expect(invalid.status).toBe(400)

    const array = await POST(request([]))
    expect(array.status).toBe(400)

    expect(state.inserts).toEqual([])
  })

  it('rejects a non-numeric rating and an out-of-range rating', async () => {
    const { POST } = await loadRoute()

    const nonNumeric = await POST(request(validBody({ rating: 'five' })))
    expect(nonNumeric.status).toBe(400)

    const outOfRange = await POST(request(validBody({ rating: 6 })))
    expect(outOfRange.status).toBe(400)

    expect(state.inserts).toEqual([])
  })
})
