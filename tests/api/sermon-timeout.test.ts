import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'

/**
 * The sermon route fetches `deepseek-reasoner` for any duration of 30 minutes or
 * more. That call used to have no signal at all: a stalled socket held the
 * serverless invocation until the platform killed it, with no message and no
 * way to tell the failure from a 401. These tests pin the bound and the two
 * different answers — a timeout and a provider error — without a real socket.
 */

process.env.DEEPSEEK_API_KEY = 'test-key'

type RouteModule = typeof import('@/app/api/sermon/generate/route')
let POST: RouteModule['POST']
let SERMON_TIMEOUT_MS: number
let maxDuration: number

beforeAll(async () => {
  const routeModule = await import('@/app/api/sermon/generate/route')
  POST = routeModule.POST
  SERMON_TIMEOUT_MS = routeModule.SERMON_TIMEOUT_MS
  maxDuration = routeModule.maxDuration
})

beforeEach(() => {
  vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
    reference: 'John 3:16',
    text: 'For God so loved the world...',
    version: 'ESV',
  })
  vi.spyOn(BibleDataService.prototype, 'getOriginalLanguageData').mockResolvedValue([])
  vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue([])
  // Keep the optional sermon_runs write out of the test: no credentials.
  process.env.NEXT_PUBLIC_SUPABASE_URL = ''
  process.env.SUPABASE_SERVICE_ROLE_KEY = ''
})

afterEach(() => {
  vi.restoreAllMocks()
})

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

const REASONER_BODY = { passage: 'John 3:16', duration: '45', style: 'expository' }

describe('sermon route provider timeout', () => {
  it('keeps the budget inside the route maxDuration', () => {
    expect(SERMON_TIMEOUT_MS).toBeGreaterThanOrEqual(120_000)
    expect(SERMON_TIMEOUT_MS).toBeLessThan(maxDuration * 1_000)
  })

  it('bounds the provider call with an abort signal', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: '{"mainPoint":"x"}' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await POST(request(REASONER_BODY))

    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })

  it('answers 504 with a timeout message when the reasoner never replies', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new DOMException('The operation timed out.', 'TimeoutError'),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as {
      success: boolean
      code?: string
      error?: string
    }

    expect(response.status).toBe(504)
    expect(payload.success).toBe(false)
    expect(payload.code).toBe('timeout')
    expect(payload.error).toContain(`Sermon generation timed out after ${SERMON_TIMEOUT_MS / 1_000} seconds`)
    // The generic provider wording must not be what a timeout reader sees.
    expect(payload.error).not.toContain('DeepSeek error')
  })

  it('answers 504 when the provider stalls after sending headers', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => {
        throw new DOMException('The operation timed out.', 'TimeoutError')
      },
    } as unknown as Response)

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as { code?: string; error?: string }

    expect(response.status).toBe(504)
    expect(payload.code).toBe('timeout')
    expect(payload.error).toContain('timed out')
  })

  it('keeps a provider failure distinct from a timeout', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('unauthorized', { status: 401 }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as {
      success: boolean
      code?: string
      error?: string
    }

    expect(response.status).toBe(500)
    expect(payload.success).toBe(false)
    expect(payload.code).toBeUndefined()
    expect(payload.error).toContain('DeepSeek error: 401')
    expect(payload.error).not.toContain('timed out')
  })
})
