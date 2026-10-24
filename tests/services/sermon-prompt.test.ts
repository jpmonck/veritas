import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService, crossReferencesFromRows } from '@/lib/services/bible-data-service'
import { john316Rows, mixedProvenanceRows } from '@/tests/fixtures/cross-references'

/**
 * The sermon route is a prompt path: cross references reach the model as text,
 * so the verified/unverified policy has to be applied there rather than left to
 * the reader's judgement. `fetch` is replaced with a recorder, so the test can
 * assert the exact prompt text sent to DeepSeek without a network call.
 */

const originalEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
}

process.env.DEEPSEEK_API_KEY = 'test-key'

type RouteModule = typeof import('@/app/api/sermon/generate/route')
let POST: RouteModule['POST']

beforeAll(async () => {
  ;({ POST } = await import('@/app/api/sermon/generate/route'))
})

// Keep the optional sermon_runs write out of the test: no credentials.
beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = ''
  process.env.SUPABASE_SERVICE_ROLE_KEY = ''
})

afterEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = originalEnv.NEXT_PUBLIC_SUPABASE_URL
  process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnv.SUPABASE_SERVICE_ROLE_KEY
})

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

function section(prompt: string, header: string): string {
  const start = prompt.indexOf(header)
  if (start === -1) return ''
  const rest = prompt.slice(start + header.length)
  const end = rest.indexOf('\n\n')
  return end === -1 ? rest : rest.slice(0, end)
}

describe('sermon prompt cross-reference policy', () => {
  it('separates unverified leads from verified evidence in the model prompt', async () => {
    vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(BibleDataService.prototype, 'getOriginalLanguageData').mockResolvedValue([])
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows(john316Rows),
    )

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '{"mainPoint":"God loved the world","sermonManuscript":"For God so loved the world."}',
              },
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    // Keep the optional sermon_runs write out of the test: no credentials.
    process.env.NEXT_PUBLIC_SUPABASE_URL = ''
    process.env.SUPABASE_SERVICE_ROLE_KEY = ''

    const response = await POST(
      request({ passage: 'John 3:16', duration: '15', style: 'expository', audience: 'general' }),
    )
    const payload = (await response.json()) as { success: boolean }

    expect(payload.success).toBe(true)
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
    const sent = JSON.parse(String(init?.body)) as {
      messages: Array<{ role: string; content: string }>
    }
    const userPrompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''

    expect(userPrompt).toContain('CROSS REFERENCES (verified):')
    expect(section(userPrompt, 'CROSS REFERENCES (verified):').trim()).toBe('(none)')
    expect(
      section(userPrompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):'),
    ).toContain('[unverified] john 3:17')
    expect(userPrompt).toContain('not established evidence')
  })

  it('renders verified rows as evidence and does not mark them', async () => {
    vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(BibleDataService.prototype, 'getOriginalLanguageData').mockResolvedValue([])
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows(mixedProvenanceRows),
    )

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: '{}' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    process.env.NEXT_PUBLIC_SUPABASE_URL = ''
    process.env.SUPABASE_SERVICE_ROLE_KEY = ''

    await POST(request({ passage: 'John 3:16', duration: '15' }))

    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
    const sent = JSON.parse(String(init?.body)) as {
      messages: Array<{ role: string; content: string }>
    }
    const userPrompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''

    expect(section(userPrompt, 'CROSS REFERENCES (verified):')).toContain('1 John 4:9')
    expect(section(userPrompt, 'CROSS REFERENCES (verified):')).not.toContain('[unverified]')
    expect(
      section(userPrompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):'),
    ).toContain('[unverified] John 3:36')
  })
})
