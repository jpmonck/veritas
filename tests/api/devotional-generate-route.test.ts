/**
 * `POST /api/devotional/generate` used to call `bibleService.getVerse(ref)` with
 * no version at all, so the ESV default was attempted for every request and a
 * missing `ESV_API_KEY` quietly produced WEB text that the generated devotional
 * then presented as the requested edition.
 *
 * These tests pin the fix: the request may name an edition (ESV is the stated
 * default), the served edition is read back from `verse.version`, the prompt
 * carries it, and the payload reports it. Everything is offline — the Bible
 * service and DeepSeek are both replaced.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface ServedVerse {
  text: string
  version: string
}

const state = vi.hoisted(() => ({
  verse: null as ServedVerse | null,
  calls: [] as Array<[string, string | undefined]>,
  prompts: [] as string[],
}))

vi.mock('@/lib/services/bible-data-service', () => {
  class BibleDataService {
    async getVerse(reference: string, version?: string): Promise<ServedVerse | null> {
      state.calls.push([reference, version])
      return state.verse
    }
  }

  return { BibleDataService }
})

type RouteModule = typeof import('@/app/api/devotional/generate/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/devotional/generate/route')
}

function request(body: Record<string, unknown>): NextRequest {
  return { json: async () => body } as unknown as NextRequest
}

/** Replace DeepSeek and record the user prompt the route sent. */
function mockDeepSeek(content = 'A devotional body.'): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      const payload = JSON.parse(String(init?.body)) as {
        messages: Array<{ role: string; content: string }>
      }
      state.prompts.push(payload.messages.find((message) => message.role === 'user')?.content ?? '')

      return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }),
  )
}

beforeEach(() => {
  // The route reads the key when the module is imported.
  process.env.DEEPSEEK_API_KEY = 'test-deepseek-key'
  state.verse = null
  state.calls = []
  state.prompts = []
})

describe('POST /api/devotional/generate provenance', () => {
  it('asks for the requested edition and reports the WEB stand-in that was served', async () => {
    state.verse = { text: 'For God so loved the world.', version: 'NASB*' }
    mockDeepSeek()

    const { POST } = await loadRoute()
    const response = await POST(request({ passage: 'John 3:16', version: 'NASB' }))
    const body = await response.json()

    expect(state.calls).toEqual([['John 3:16', 'NASB']])
    expect(body.devotional.scripture).toMatchObject({
      requestedVersion: 'NASB',
      servedVersion: 'NASB*',
      label: 'WEB',
    })
    expect(body.devotional.scripture.notice).toContain('not NASB')
    expect(state.prompts[0]).toContain('served edition: the WEB (World English Bible)')
    expect(state.prompts[0]).toContain('do not label the text NASB')
  })

  it('defaults to ESV and discloses the WEB fallback instead of implying ESV', async () => {
    state.verse = { text: 'For God so loved the world.', version: 'WEB' }
    mockDeepSeek()

    const { POST } = await loadRoute()
    const response = await POST(request({ passage: 'John 3:16' }))
    const body = await response.json()

    // The old code passed no version at all; the documented default is ESV.
    expect(state.calls).toEqual([['John 3:16', 'ESV']])
    expect(body.devotional.scripture.requestedVersion).toBe('ESV')
    expect(body.devotional.scripture.label).toBe('WEB')
    expect(state.prompts[0]).toContain('The ESV provider did not serve this passage')
  })

  it('continues without Scripture and forbids a quotation when the fetch fails', async () => {
    state.verse = null
    mockDeepSeek()

    const { POST } = await loadRoute()
    const response = await POST(request({ passage: 'John 3:16', version: 'KJV' }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.devotional.scripture).toBeNull()
    expect(state.prompts[0]).toContain('NO SCRIPTURE TEXT WAS RETRIEVED')
    expect(state.prompts[0]).toContain('Do not quote, paraphrase, or reconstruct any verse text')
  })

  it('never claims an edition for a topic-only devotional', async () => {
    mockDeepSeek()

    const { POST } = await loadRoute()
    const response = await POST(request({ topic: 'grace' }))
    const body = await response.json()

    expect(state.calls).toEqual([])
    expect(body.devotional.scripture).toBeNull()
    expect(state.prompts[0]).toContain('NO SCRIPTURE TEXT WAS RETRIEVED')
  })

  it('rejects an edition the service cannot request', async () => {
    mockDeepSeek()

    const { POST } = await loadRoute()
    const response = await POST(request({ passage: 'John 3:16', version: 'NOT_A_BIBLE' }))

    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })
})
