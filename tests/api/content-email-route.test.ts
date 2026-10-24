/**
 * `POST /api/content/email` and `POST /api/content/email-series` generate
 * devotional email copy from a topic. They never fetch Scripture text and have
 * no translation field, so the previous audit's "silently discards
 * `verse.version`" concern does not apply — but the model was left free to
 * reproduce verse wording from memory with nothing to check it against.
 *
 * These tests pin the honesty instruction that replaces that gap: no quotation,
 * no edition attribution, references only.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ prompts: [] as Array<{ system: string; user: string }> }))

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

function mockDeepSeek(content = 'Generated copy.'): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      const payload = JSON.parse(String(init?.body)) as {
        messages: Array<{ role: string; content: string }>
      }
      state.prompts.push({
        system: payload.messages.find((message) => message.role === 'system')?.content ?? '',
        user: payload.messages.find((message) => message.role === 'user')?.content ?? '',
      })

      return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }),
  )
}

beforeEach(() => {
  // `content-engine` reads the key at module load, so each test re-imports.
  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  state.prompts = []
})

describe('POST /api/content/email scripture honesty', () => {
  it('forbids quotations and named-translation attribution on a devotional email', async () => {
    mockDeepSeek()

    vi.resetModules()
    const { POST } = await import('@/app/api/content/email/route')
    const response = await POST(request({ topic: 'grace', type: 'devotional' }))
    const body = await response.json()

    expect(body.success).toBe(true)
    const system = state.prompts[0]!.system
    expect(system).toContain('No Scripture text has been retrieved')
    expect(system).toContain('Do not print verse quotations')
    expect(system).toContain('ESV, NIV, NASB, KJV, CSB, NLT')
    expect(system).toContain('Name passages by reference only')
  })
})

describe('POST /api/content/email-series scripture honesty', () => {
  it('carries the same constraint on a devotional series', async () => {
    mockDeepSeek('Email 1\nSubject: Day one')

    vi.resetModules()
    const { POST } = await import('@/app/api/content/email-series/route')
    const response = await POST(
      request({ topic: 'hope', seriesType: 'devotional', numberOfEmails: 3 }),
    )
    const body = await response.json()

    expect(body.success).toBe(true)
    expect(state.prompts[0]!.system).toContain('No Scripture text has been retrieved')
    expect(state.prompts[0]!.system).toContain('do not attribute wording to any named translation')
  })
})
