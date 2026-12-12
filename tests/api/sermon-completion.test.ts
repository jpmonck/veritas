import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'

/**
 * A 200 from DeepSeek is not a sermon. `deepseek-reasoner` spends the output
 * budget on reasoning tokens before it writes any content, so a long sermon can
 * come back empty or as JSON cut off at `finish_reason: 'length'`. The route used
 * to parse that, fall back to `fallbackMainPoint`, and answer `success: true`
 * around an empty manuscript. These tests pin the failure it now reports, while
 * keeping the normal success path and the 504 timeout contract from 5de0fa8
 * unchanged.
 */

process.env.DEEPSEEK_API_KEY = 'test-key'

type RouteModule = typeof import('@/app/api/sermon/generate/route')
let POST: RouteModule['POST']
let SERMON_TIMEOUT_MS: number

beforeAll(async () => {
  const routeModule = await import('@/app/api/sermon/generate/route')
  POST = routeModule.POST
  SERMON_TIMEOUT_MS = routeModule.SERMON_TIMEOUT_MS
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

function completion(choice: Record<string, unknown>): Response {
  return new Response(JSON.stringify({ choices: [choice] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

interface FailurePayload {
  success: boolean
  code?: string
  error?: string
  sermon?: unknown
}

describe('sermon route completion guards', () => {
  it('fails when finish_reason is length and content is empty', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      completion({ finish_reason: 'length', message: { content: '' } }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as FailurePayload

    expect(response.status).toBe(500)
    expect(payload.success).toBe(false)
    expect(payload.sermon).toBeUndefined()
    expect(payload.code).toBeUndefined()
    expect(payload.error).toContain('finish_reason: "length"')
    expect(payload.error).toContain('output token limit')
    expect(payload.error).toContain('wrote no content at all')
    // A truncated completion is not a timeout.
    expect(payload.code).not.toBe('timeout')
  })

  it('fails and says the JSON was cut off when finish_reason is length', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      completion({
        finish_reason: 'length',
        message: { content: '{"mainPoint":"God is love","sermonManuscript":"The Lord is my' },
      }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as FailurePayload

    expect(response.status).toBe(500)
    expect(payload.success).toBe(false)
    expect(payload.sermon).toBeUndefined()
    expect(payload.error).toContain('cut off before the JSON closed')
    expect(payload.error).not.toContain('timed out')
  })

  it('fails and names the reasoning pass when it consumed the budget', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      completion({
        finish_reason: 'length',
        message: { content: '', reasoning_content: 'The passage teaches...' },
      }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as FailurePayload

    expect(response.status).toBe(500)
    expect(payload.success).toBe(false)
    expect(payload.sermon).toBeUndefined()
    expect(payload.error).toContain('reasoning pass consumed the whole output budget')
    expect(payload.error).toContain('deepseek-reasoner')
    expect(payload.error).not.toContain('timed out')
  })

  it('fails on an empty completion with no explanatory finish_reason', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      completion({ finish_reason: 'stop', message: { content: '   ' } }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as FailurePayload

    expect(response.status).toBe(500)
    expect(payload.success).toBe(false)
    expect(payload.sermon).toBeUndefined()
    expect(payload.error).toContain('empty completion')
    expect(payload.code).toBeUndefined()
  })

  it('leaves the normal success path unchanged', async () => {
    const manuscript = 'Grace and peace. This is a complete sermon manuscript.'
    const content = JSON.stringify({
      mainPoint: 'God loved the world',
      sermonManuscript: manuscript,
    })
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      completion({ finish_reason: 'stop', message: { content } }),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as {
      success: boolean
      sermon?: { mainPoint?: string; manuscript?: string }
    }

    expect(response.status).toBe(200)
    expect(payload.success).toBe(true)
    expect(payload.sermon?.manuscript).toBe(manuscript)
    expect(payload.sermon?.mainPoint).toBe('God loved the world')
  })

  it('keeps a genuine timeout at 504 with code timeout', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new DOMException('The operation timed out.', 'TimeoutError'),
    )

    const response = await POST(request(REASONER_BODY))
    const payload = (await response.json()) as FailurePayload

    expect(response.status).toBe(504)
    expect(payload.success).toBe(false)
    expect(payload.code).toBe('timeout')
    expect(payload.error).toContain(
      `Sermon generation timed out after ${SERMON_TIMEOUT_MS / 1_000} seconds`,
    )
  })
})
