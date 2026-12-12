import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MockInstance } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'

/**
 * The route built a complete prompt and then sent a different one.
 *
 * `userPrompt` carries the word-count instruction and the passage context;
 * `augmentedPrompt` adds `contextAddendum` (the lexical summary and the
 * cross-testament concept focus) and `responseFormat` (the JSON schema the
 * parser expects). The request sent `userPrompt`, so the model was never asked
 * for JSON and every `safeParseSermonResponse` returned `null`: `outline`,
 * `congregationalHandout` and `discussionGuide` were null on every sermon, and
 * the route degraded to prose through its fallback.
 *
 * These tests read the body actually handed to `fetch`, so no network or
 * database is needed. The first two fail on the pre-fix tree by construction.
 * The last two pin the parser's two outcomes: a JSON reply fills the structured
 * sections, and a prose reply (schema ignored) still leaves a usable sermon —
 * the degradation that hid this defect must survive the fix.
 */

process.env.DEEPSEEK_API_KEY = 'test-key'

type RouteModule = typeof import('@/app/api/sermon/generate/route')
let POST: RouteModule['POST']

beforeAll(async () => {
  const routeModule = await import('@/app/api/sermon/generate/route')
  POST = routeModule.POST
})

let fetchSpy: MockInstance<typeof globalThis.fetch>

const ORIGINAL_LANGUAGE_ROW = {
  word: 'λόγος',
  lemma: 'λόγος',
  transliteration: 'logos',
  strongsNumber: 'G3056',
  originalLanguage: 'greek' as const,
  definition: 'word, speech, message',
}

beforeEach(() => {
  vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
    reference: 'John 3:16',
    text: 'For God so loved the world...',
    version: 'ESV',
  })
  vi.spyOn(BibleDataService.prototype, 'getOriginalLanguageData').mockResolvedValue([])
  vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue([])
  fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => proseCompletion())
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

const REQUEST_BODY = { passage: 'John 3:16', duration: '45', style: 'expository' }

function completion(content: string): Response {
  return new Response(
    JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
}

function proseCompletion(): Response {
  return completion(
    'Main Point: God loved the world\n\nGrace and peace. This is a complete sermon manuscript.',
  )
}

async function sentUserMessage(): Promise<string> {
  const response = await POST(request(REQUEST_BODY))
  expect(response.status).toBe(200)
  expect(fetchSpy).toHaveBeenCalledTimes(1)

  const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
  const body = JSON.parse(String(init?.body)) as {
    messages: Array<{ role: string; content: string }>
  }
  const userMessage = body.messages.find((message) => message.role === 'user')
  if (!userMessage) {
    throw new Error('the request carried no user message')
  }
  return userMessage.content
}

describe('sermon prompt is sent in full', () => {
  it('sends the JSON response schema in the user message', async () => {
    const content = await sentUserMessage()

    // The distinctive fragment the parser needs. `userPrompt` alone never
    // carries it, so this is the assertion that fails on the pre-fix tree.
    expect(content).toContain('"sermonManuscript": string')
    expect(content).toContain('Respond ONLY with valid JSON')
    // The schema asks for the three sections that were always null.
    expect(content).toContain('"congregationalHandout"')
    expect(content).toContain('"discussionGuide"')
  })

  it('sends the lexical context addendum when the passage has original-language data', async () => {
    vi.mocked(BibleDataService.prototype.getOriginalLanguageData).mockResolvedValue([
      ORIGINAL_LANGUAGE_ROW,
    ])

    const content = await sentUserMessage()

    expect(content).toContain('LEXICAL INTELLIGENCE (integrate these insights explicitly):')
    expect(content).toContain("Strong's G3056")
    expect(content).toContain('Definition: word, speech, message')
  })

  it('fills the structured sections when the reply is valid JSON', async () => {
    const manuscript = 'Grace and peace. This is a complete sermon manuscript.'
    fetchSpy.mockImplementation(async () =>
      completion(
        JSON.stringify({
          mainPoint: 'God loved the world',
          sermonManuscript: manuscript,
          outline: {
            title: 'God So Loved',
            introduction: 'An opening',
            points: [{ title: 'Love', summary: 'God loves', scriptureSupport: ['John 3:16'] }],
            applications: ['Believe'],
            conclusion: 'A closing',
          },
          congregationalHandout: {
            summary: 'God loves the world',
            keyTakeaways: ['He gave his Son'],
            memoryVerse: 'John 3:16',
            reflectionQuestions: ['Do you believe?'],
          },
          discussionGuide: {
            focus: 'The love of God',
            icebreaker: 'A gift you gave',
            discussionQuestions: ['Why the world?'],
            prayerFocus: 'Gratitude',
          },
        }),
      ),
    )

    const response = await POST(request(REQUEST_BODY))
    const payload = (await response.json()) as {
      success: boolean
      sermon?: {
        manuscript?: string
        outline?: { title?: string } | null
        congregationalHandout?: { memoryVerse?: string } | null
        discussionGuide?: { focus?: string } | null
      }
    }

    expect(response.status).toBe(200)
    expect(payload.success).toBe(true)
    expect(payload.sermon?.manuscript).toBe(manuscript)
    expect(payload.sermon?.outline?.title).toBe('God So Loved')
    expect(payload.sermon?.congregationalHandout?.memoryVerse).toBe('John 3:16')
    expect(payload.sermon?.discussionGuide?.focus).toBe('The love of God')
  })

  it('still answers with a usable sermon when the reply ignores the schema', async () => {
    const prose =
      'Main Point: God loved the world\n\nGrace and peace. This is a complete sermon manuscript.'
    fetchSpy.mockImplementation(async () => completion(prose))

    const response = await POST(request(REQUEST_BODY))
    const payload = (await response.json()) as {
      success: boolean
      sermon?: {
        manuscript?: string
        mainPoint?: string
        outline?: unknown
        congregationalHandout?: unknown
        discussionGuide?: unknown
      }
    }

    expect(response.status).toBe(200)
    expect(payload.success).toBe(true)
    expect(payload.sermon?.manuscript).toBe(prose)
    expect(payload.sermon?.mainPoint).toBe('God loved the world')
    expect(payload.sermon?.outline).toBeNull()
    expect(payload.sermon?.congregationalHandout).toBeNull()
    expect(payload.sermon?.discussionGuide).toBeNull()
  })
})
