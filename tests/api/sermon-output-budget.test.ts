import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MockInstance } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'

/**
 * A sermon manuscript sized by duration needs an output budget sized by the same
 * duration. The route used to ask for 9,000 words at 60 minutes while sending no
 * `max_tokens` at all, so the provider's default ceiling cut the sermon off and
 * the completion guard from `a66dabd` reported it honestly — but the request was
 * never achievable. These tests pin the budget that makes it achievable:
 *
 *   - the cap sent is the one the sizing function derives, for every duration;
 *   - the cap never exceeds the chosen model's measured maximum output;
 *   - the word range the prompt demands fits inside the cap that is sent;
 *   - a duration the ceiling cannot serve reduces the word target instead of
 *     leaving the prompt demanding text the cap forbids.
 *
 * `fetch` is a recorder, so no network or credentials are needed.
 */

process.env.DEEPSEEK_API_KEY = 'test-key'

type RouteModule = typeof import('@/app/api/sermon/generate/route')
let POST: RouteModule['POST']
let planSermonBudget: RouteModule['planSermonBudget']
let sermonTokensForWords: RouteModule['sermonTokensForWords']
let sermonPromptRange: RouteModule['sermonPromptRange']
let sermonModelFor: RouteModule['sermonModelFor']
let deepseekMaxOutputTokens: RouteModule['deepseekMaxOutputTokens']
let SERMON_TOKENS_PER_WORD: number
let SERMON_ENVELOPE_ALLOWANCE: number
let SERMON_REASONER_REASONING_MULTIPLIER: number
let DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS: number
let DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS: number
let DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS: number

beforeAll(async () => {
  const routeModule = await import('@/app/api/sermon/generate/route')
  POST = routeModule.POST
  planSermonBudget = routeModule.planSermonBudget
  sermonTokensForWords = routeModule.sermonTokensForWords
  sermonPromptRange = routeModule.sermonPromptRange
  sermonModelFor = routeModule.sermonModelFor
  deepseekMaxOutputTokens = routeModule.deepseekMaxOutputTokens
  SERMON_TOKENS_PER_WORD = routeModule.SERMON_TOKENS_PER_WORD
  SERMON_ENVELOPE_ALLOWANCE = routeModule.SERMON_ENVELOPE_ALLOWANCE
  SERMON_REASONER_REASONING_MULTIPLIER = routeModule.SERMON_REASONER_REASONING_MULTIPLIER
  DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS
  DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS
  DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS
})

let fetchSpy: MockInstance<typeof globalThis.fetch>

beforeEach(() => {
  vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
    reference: 'John 3:16',
    text: 'For God so loved the world...',
    version: 'ESV',
  })
  vi.spyOn(BibleDataService.prototype, 'getOriginalLanguageData').mockResolvedValue([])
  vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue([])
  // A fresh Response per call: a Response body can only be read once.
  fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => successfulCompletion())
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

const DURATIONS = ['15', '30', '45', '60'] as const

function successfulCompletion(): Response {
  return new Response(
    JSON.stringify({
      choices: [
        {
          finish_reason: 'stop',
          message: {
            content: JSON.stringify({
              mainPoint: 'God loved the world',
              sermonManuscript: 'Grace and peace. This is a complete sermon manuscript.',
            }),
          },
        },
      ],
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
}

interface SentBody {
  model: string
  max_tokens?: number
  messages: Array<{ role: string; content: string }>
}

async function sendFor(duration: string): Promise<SentBody> {
  fetchSpy.mockClear()

  const response = await POST(
    request({ passage: 'John 3:16', duration, style: 'expository' }),
  )
  expect(response.status).toBe(200)
  expect(fetchSpy).toHaveBeenCalledTimes(1)

  const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
  return JSON.parse(String(init?.body)) as SentBody
}

/** The word range the prompt states: "MUST be between X and Y words". */
function promptWordRange(prompt: string): { floor: number; ceiling: number } {
  const match = prompt.match(/MUST be between (\d+) and (\d+) words/)
  if (!match) {
    throw new Error('the sermon prompt no longer states a word range')
  }
  return { floor: Number(match[1]), ceiling: Number(match[2]) }
}

/**
 * Tokens `words` need inside a cap: manuscript tokens, the JSON envelope that
 * carries the manuscript, and — for the reasoner — the deliberation pass.
 * Written from the route's exported multipliers rather than from its sizing
 * helper, so the consistency assertion is an independent check.
 */
function tokensNeeded(words: number, model: string): number {
  const reasoning = model === 'deepseek-reasoner' ? SERMON_REASONER_REASONING_MULTIPLIER : 1
  return Math.ceil(words * SERMON_TOKENS_PER_WORD * (1 + SERMON_ENVELOPE_ALLOWANCE) * reasoning)
}

describe('sermon output budget sizing', () => {
  it('pins the provider maximum measured from /models at 393,216 for both aliases', () => {
    // `GET https://api.deepseek.com/models` on 2026-12-12 reports
    // `max_output_tokens: 393216`, and both aliases resolve to `deepseek-flash`.
    // The constants used to be 8,192 / 65,536 from an API reference this
    // endpoint does not enforce; a future edit that reintroduces a stale
    // ceiling must fail here.
    expect(DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS).toBe(393_216)
    expect(DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS).toBe(393_216)
    expect(deepseekMaxOutputTokens('deepseek-chat')).toBe(393_216)
    expect(deepseekMaxOutputTokens('deepseek-reasoner')).toBe(393_216)
  })

  it('pins the measured 8,192 default that an omitted max_tokens falls back to', () => {
    // Measured 2026-12-12: no `max_tokens` plus a 20,000-word prompt returned
    // `finish_reason: 'length'` at `completion_tokens: 8192`. This is the
    // ceiling the explicit cap exists to escape, so it is pinned, not used.
    expect(DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS).toBe(8_192)
  })

  it('sizes the cap from the duration and keeps it under the provider maximum', () => {
    expect(planSermonBudget(15)).toMatchObject({
      model: 'deepseek-chat',
      requestedWords: 2_250,
      targetWords: 2_250,
      reduced: false,
    })
    expect(planSermonBudget(30)).toMatchObject({
      model: 'deepseek-reasoner',
      requestedWords: 4_500,
      targetWords: 4_500,
      reduced: false,
    })
    expect(planSermonBudget(45)).toMatchObject({
      model: 'deepseek-reasoner',
      requestedWords: 6_750,
      targetWords: 6_750,
      reduced: false,
    })
    expect(planSermonBudget(60)).toMatchObject({
      model: 'deepseek-reasoner',
      requestedWords: 9_000,
      targetWords: 9_000,
      reduced: false,
    })

    for (const minutes of [15, 30, 45, 60]) {
      const plan = planSermonBudget(minutes)
      expect(plan.model).toBe(sermonModelFor(minutes))
      expect(plan.maxTokens).toBe(
        sermonTokensForWords(sermonPromptRange(plan.targetWords).ceiling, plan.model),
      )
      // 393,216 is far above every cap below, so the clamp is inert: no
      // supported duration has its word target reduced or its cap truncated.
      expect(plan.reduced).toBe(false)
      expect(plan.maxTokens).toBeLessThan(plan.providerMaxOutputTokens)
      expect(plan.maxTokens).toBeLessThanOrEqual(deepseekMaxOutputTokens(plan.model))
    }
  })

  it('pins the cap table those rules produce', () => {
    // 60 minutes: 9,900 words is the top of the prompt's range (9,000 + 10%),
    // × 4/3 = 13,200 manuscript tokens, × 1.2 envelope × 2 reasoning = 31,680.
    // These values are unchanged by the measured 393,216 ceiling, which is
    // ~12× the largest — a future change to the multipliers or the ceiling
    // must deliberately re-derive them.
    expect(planSermonBudget(15).maxTokens).toBe(3_960)
    expect(planSermonBudget(30).maxTokens).toBe(15_840)
    expect(planSermonBudget(45).maxTokens).toBe(23_760)
    expect(planSermonBudget(60).maxTokens).toBe(31_680)
  })

  it('sends the planned max_tokens and model in the DeepSeek request body', async () => {
    for (const duration of DURATIONS) {
      const expected = planSermonBudget(Number(duration))
      const sent = await sendFor(duration)

      expect(sent.model).toBe(expected.model)
      expect(sent.max_tokens).toBe(expected.maxTokens)
      // The cap must be a real, positive number — not omitted as it once was.
      expect(typeof sent.max_tokens).toBe('number')
      expect(sent.max_tokens).toBeGreaterThan(0)
    }
  })

  it('never asks the provider for more than its measured maximum output', async () => {
    for (const duration of DURATIONS) {
      const sent = await sendFor(duration)
      const model = sent.model as 'deepseek-chat' | 'deepseek-reasoner'
      expect(sent.max_tokens).toBeLessThanOrEqual(deepseekMaxOutputTokens(model))
    }
  })

  it('a 60-minute request asks for words its cap can deliver', async () => {
    const sent = await sendFor('60')
    const cap = sent.max_tokens
    expect(typeof cap).toBe('number')

    const prompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''
    const range = promptWordRange(prompt)

    // The prompt asks for at least `floor` words. Write and reason about that
    // floor must fit inside the cap that was actually sent. This is the check
    // that would have failed before the fix: the prompt demanded 9,000 words
    // while no budget capable of delivering them was requested.
    expect(range.floor).toBeGreaterThan(8_000)
    expect(tokensNeeded(range.floor, sent.model)).toBeLessThanOrEqual(cap as number)
    // And the stated ceiling, not just the floor, must fit as well.
    expect(tokensNeeded(range.ceiling, sent.model)).toBeLessThanOrEqual(cap as number)
  })

  it('every duration prompt asks for words its cap can deliver', async () => {
    for (const duration of DURATIONS) {
      const sent = await sendFor(duration)
      const prompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''
      const range = promptWordRange(prompt)

      expect(tokensNeeded(range.floor, sent.model)).toBeLessThanOrEqual(sent.max_tokens as number)
      expect(tokensNeeded(range.ceiling, sent.model)).toBeLessThanOrEqual(sent.max_tokens as number)
    }
  })

  it('reduces the word target when the provider ceiling cannot serve the duration', () => {
    // 1,000 minutes asks for 150,000 words; the top of the prompt's range is
    // 165,000 words ≈ 528,000 tokens with the envelope and reasoning pass,
    // which exceeds the measured 393,216 ceiling. The prompt must ask for what
    // the cap permits rather than demanding the impossible and failing at
    // `finish_reason: 'length'`.
    const plan = planSermonBudget(1_000)

    expect(plan.reduced).toBe(true)
    expect(plan.requestedWords).toBe(150_000)
    expect(plan.targetWords).toBeLessThan(plan.requestedWords)
    expect(plan.maxTokens).toBe(plan.providerMaxOutputTokens)
    expect(sermonTokensForWords(plan.targetWords, plan.model)).toBeLessThanOrEqual(plan.maxTokens)
  })
})
