import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MockInstance } from 'vitest'
import type { NextRequest } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { SERMON_DURATION_VALUES } from '@/lib/sermon/options'

/**
 * A sermon manuscript sized by duration needs an output budget sized by the same
 * duration. The route used to ask for 9,000 words at 60 minutes while sending no
 * `max_tokens` at all, so the provider's default ceiling cut the sermon off and
 * the completion guard from `a66dabd` reported it honestly — but the request was
 * never achievable. These tests pin the budget that makes it achievable:
 *
 *   - the cap sent is the one the sizing function derives, for every duration;
 *   - the reasoner's cap is its content envelope plus a flat reasoning
 *     allowance, not a multiple of the envelope (a multiplier is the defect
 *     measured on 2026-12-12: a 30-minute run spent its whole 15,840-token cap
 *     deliberating and wrote nothing);
 *   - the allowance covers that measured trace and the cap it produces is still
 *     reachable inside `SERMON_TIMEOUT_MS` at the slowest measured rate;
 *   - the 15-minute `deepseek-chat` path, which has no reasoning pass, keeps its
 *     content-envelope cap;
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
let sermonReasoningAllowance: RouteModule['sermonReasoningAllowance']
let deepseekMaxOutputTokens: RouteModule['deepseekMaxOutputTokens']
let SERMON_TOKENS_PER_WORD: number
let SERMON_ENVELOPE_ALLOWANCE: number
let SERMON_REASONER_REASONING_ALLOWANCE: number
let SERMON_TIMEOUT_MS: number
let DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS: number
let DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS: number
let DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS: number
/**
 * The shared options module's accepted-values tuple. Not a copy: the route
 * builds its request schema from this same tuple, so every duration the API
 * accepts is automatically covered by the cap-versus-timeout assertions below.
 */
let SERMON_DURATIONS: typeof SERMON_DURATION_VALUES

beforeAll(async () => {
  const routeModule = await import('@/app/api/sermon/generate/route')
  POST = routeModule.POST
  planSermonBudget = routeModule.planSermonBudget
  sermonTokensForWords = routeModule.sermonTokensForWords
  sermonPromptRange = routeModule.sermonPromptRange
  sermonModelFor = routeModule.sermonModelFor
  sermonReasoningAllowance = routeModule.sermonReasoningAllowance
  deepseekMaxOutputTokens = routeModule.deepseekMaxOutputTokens
  SERMON_TOKENS_PER_WORD = routeModule.SERMON_TOKENS_PER_WORD
  SERMON_ENVELOPE_ALLOWANCE = routeModule.SERMON_ENVELOPE_ALLOWANCE
  SERMON_REASONER_REASONING_ALLOWANCE = routeModule.SERMON_REASONER_REASONING_ALLOWANCE
  SERMON_TIMEOUT_MS = routeModule.SERMON_TIMEOUT_MS
  DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS
  DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS
  DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS = routeModule.DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS
  SERMON_DURATIONS = SERMON_DURATION_VALUES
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

/**
 * The slowest output rate measured on 2026-12-12 (run 2: 15,840 reasoning
 * tokens in 92.6 s). The timeout check uses the slowest rate on purpose: a cap
 * that is only reachable at the average rate is not reachable.
 */
const SLOWEST_MEASURED_TOKENS_PER_SECOND = 171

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
 * The manuscript-plus-envelope tokens `words` need, independent of the route's
 * `sermonTokensForWords`: the ceiling the prompt asks for is what must fit.
 */
function contentEnvelope(words: number): number {
  return Math.ceil(words * SERMON_TOKENS_PER_WORD * (1 + SERMON_ENVELOPE_ALLOWANCE))
}

/**
 * Tokens `words` need inside a cap: the content envelope plus — for the
 * reasoner — the flat deliberation allowance. Written from the route's exported
 * constants rather than from its sizing helper, so the consistency assertion is
 * an independent check.
 */
function tokensNeeded(words: number, model: string): number {
  const reasoning = model === 'deepseek-reasoner' ? SERMON_REASONER_REASONING_ALLOWANCE : 0
  return contentEnvelope(words) + reasoning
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

    for (const minutes of SERMON_DURATIONS.map(Number)) {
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
    // Content envelopes: 9,900 words is the top of the 60-minute prompt's range
    // (9,000 + 10%), × 4/3 = 13,200 manuscript tokens, × 1.2 for the JSON
    // envelope = 15,840. The reasoner caps add the flat 24,000 allowance:
    //   15 min chat            3,960
    //   30 min reasoner  7,920 + 24,000 = 31,920
    //   45 min reasoner 11,880 + 24,000 = 35,880
    //   60 min reasoner 15,840 + 24,000 = 39,840
    // These values are unchanged by the measured 393,216 ceiling, which is
    // ~10× the largest — a future change to the allowance or the ceiling must
    // deliberately re-derive them.
    expect(planSermonBudget(15).maxTokens).toBe(3_960)
    expect(planSermonBudget(30).maxTokens).toBe(31_920)
    expect(planSermonBudget(45).maxTokens).toBe(35_880)
    expect(planSermonBudget(60).maxTokens).toBe(39_840)
  })

  it('adds a flat reasoning allowance instead of multiplying the content envelope', () => {
    for (const minutes of [30, 45, 60]) {
      const plan = planSermonBudget(minutes)
      const words = sermonPromptRange(plan.targetWords).ceiling
      const envelope = contentEnvelope(words)

      expect(plan.maxTokens).toBe(envelope + SERMON_REASONER_REASONING_ALLOWANCE)
      // The defect was tying deliberation to manuscript length: the cap was
      // twice the envelope, which a 30-minute run consumed entirely before
      // writing anything. The cap must never be the envelope × 2.
      expect(plan.maxTokens).not.toBe(envelope * 2)
      expect(plan.maxTokens).toBeGreaterThan(envelope)
    }

    // The 15-minute chat path has no reasoning pass, so it carries no allowance.
    const chat = planSermonBudget(15)
    expect(sermonReasoningAllowance('deepseek-chat')).toBe(0)
    expect(chat.maxTokens).toBe(contentEnvelope(sermonPromptRange(chat.targetWords).ceiling))
  })

  it('gives the 30-minute cap room for the measured reasoning trace', () => {
    // Measured 2026-12-12, run 2: `deepseek-reasoner` spent all 15,840 tokens of
    // the old 30-minute cap on `reasoning_content`, wrote no content, and was
    // still deliberating when the provider stopped it (`finish_reason:
    // 'length'`). That trace is a floor — the true need is unknown and larger.
    // The flat allowance must exceed it outright, not merely match it, and the
    // resulting cap must be strictly greater than that trace.
    expect(SERMON_REASONER_REASONING_ALLOWANCE).toBeGreaterThan(15_840)
    expect(planSermonBudget(30).maxTokens).toBeGreaterThan(24_000)
    expect(planSermonBudget(30).maxTokens).toBeGreaterThan(15_840)
  })

  it('keeps every cap reachable inside the timeout at the slowest measured rate', () => {
    // A cap the model cannot finish producing before the abort is a truncation
    // by another name. Worst case is the whole cap emitted at the slowest rate
    // observed (171 tokens/second), against the route's own 240 s budget.
    //
    // `SERMON_DURATIONS` is the shared options module's derived value tuple,
    // and the request schema's Zod enum is built from the same tuple, so this
    // loop covers every duration the API accepts. That is the binding: adding
    // a duration to the module without re-deriving the allowance or raising
    // `SERMON_TIMEOUT_MS` fails here as soon as its cap takes longer than
    // 240 s to emit (a 90-minute setting, for instance, sizes to 47,760
    // tokens ≈ 279 s), instead of shipping a cap the request can never finish.
    // The list must stay imported, never re-typed in this file.
    for (const duration of SERMON_DURATIONS) {
      const cap = planSermonBudget(Number(duration)).maxTokens
      const worstCaseSeconds = cap / SLOWEST_MEASURED_TOKENS_PER_SECOND
      expect(worstCaseSeconds).toBeLessThanOrEqual(SERMON_TIMEOUT_MS / 1_000)
    }

    // Spelled out for the largest cap, so a future allowance change shows the
    // arithmetic rather than a bare inequality.
    const largest = planSermonBudget(60).maxTokens
    expect(largest).toBe(39_840)
    expect(largest / SLOWEST_MEASURED_TOKENS_PER_SECOND).toBeLessThanOrEqual(240)
  })

  it("binds that list to the schema's own accepted durations", async () => {
    // The loop above only covers every duration if the list it reads is the
    // schema's. This proves the link: a duration outside the shared module's
    // tuple is rejected by `POST` itself, so the tuple is what the parser
    // accepts rather than a second hand-maintained copy. (The acceptance
    // direction is covered by the `sendFor` loops below, which send each
    // listed duration through `POST` and require a 200.)
    const omitted = '17'
    expect(SERMON_DURATIONS as readonly string[]).not.toContain(omitted)
    // The route logs the ZodError before answering 400; that line is expected.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const rejected = await POST(request({ passage: 'John 3:16', duration: omitted }))
    expect(rejected.status).toBe(400)
    expect(((await rejected.json()) as { error?: string }).error).toBe('Invalid request')
  })

  it('sends the planned max_tokens and model in the DeepSeek request body', async () => {
    for (const duration of SERMON_DURATIONS) {
      const expected = planSermonBudget(Number(duration))
      const sent = await sendFor(duration)

      expect(sent.model).toBe(expected.model)
      expect(sent.max_tokens).toBe(expected.maxTokens)
      // The cap must be a real, positive number — not omitted as it once was.
      expect(typeof sent.max_tokens).toBe('number')
      expect(sent.max_tokens).toBeGreaterThan(0)
    }
  })

  it('sends no reasoning allowance on the 15-minute chat path', async () => {
    const sent = await sendFor('15')
    const prompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''
    const range = promptWordRange(prompt)

    expect(sent.model).toBe('deepseek-chat')
    expect(sent.max_tokens).toBe(3_960)
    expect(sent.max_tokens).toBe(contentEnvelope(range.ceiling))
    expect(sent.max_tokens).toBeLessThan(4_000)
  })

  it('never asks the provider for more than its measured maximum output', async () => {
    for (const duration of SERMON_DURATIONS) {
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
    for (const duration of SERMON_DURATIONS) {
      const sent = await sendFor(duration)
      const prompt = sent.messages.find((message) => message.role === 'user')?.content ?? ''
      const range = promptWordRange(prompt)

      expect(tokensNeeded(range.floor, sent.model)).toBeLessThanOrEqual(sent.max_tokens as number)
      expect(tokensNeeded(range.ceiling, sent.model)).toBeLessThanOrEqual(sent.max_tokens as number)
    }
  })

  it('reduces the word target when the provider ceiling cannot serve the duration', () => {
    // 2,000 minutes asks for 300,000 words; the top of the prompt's range is
    // 330,000 words ≈ 528,000 manuscript tokens plus the 24,000 reasoning
    // allowance, which exceeds the measured 393,216 ceiling. The prompt must ask
    // for what the cap permits rather than demanding the impossible and failing
    // at `finish_reason: 'length'`.
    const plan = planSermonBudget(2_000)

    expect(plan.reduced).toBe(true)
    expect(plan.requestedWords).toBe(300_000)
    expect(plan.targetWords).toBeLessThan(plan.requestedWords)
    expect(plan.maxTokens).toBe(plan.providerMaxOutputTokens)
    expect(sermonTokensForWords(plan.targetWords, plan.model)).toBeLessThanOrEqual(plan.maxTokens)
  })
})
