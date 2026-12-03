/**
 * General mode's retrieval round runs its calls together.
 *
 * The loop used to await each accepted call in turn, so a round that asked for
 * two sources paid for both reads end to end. The calls are independent — none
 * consumes another's result — so they now run concurrently and their answers
 * are appended in the order the model asked for them. These tests pin both
 * halves: the shared wait, and the byte-identical message and evidence order.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  /** Per-call delay and evidence text, keyed by the call's query. */
  delays: new Map<string, number>(),
  order: [] as string[],
  /** Padding added to each evidence item, to force the evidence cap. */
  evidencePadding: 0,
}))

vi.mock('@/lib/services/general-tools', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/general-tools')>()
  return {
    ...actual,
    executeGeneralTool: async (name: string, args: Record<string, unknown>) => {
      const key = String(args.query ?? args.reference ?? name)
      state.order.push(key)
      await new Promise((resolve) => setTimeout(resolve, state.delays.get(key) ?? 10))
      const text = key + 'x'.repeat(state.evidencePadding)
      const base = { kind: 'verse-search' as const, reference: key, source: 'AIV', text }
      return {
        payload: { results: [key], query: key },
        evidence: [base, { ...base, reference: `${key}-second` }],
      }
    },
  }
})

function toolCall(id: string, query: string): Record<string, unknown> {
  return { id, type: 'function', function: { name: 'search_scripture', arguments: JSON.stringify({ query }) } }
}

const toolCallMessage = (calls: Array<Record<string, unknown>>) => ({
  choices: [
    {
      message: {
        content: '',
        tool_calls: calls,
      },
    },
  ],
})

const answerMessage = (content: string) => ({ choices: [{ message: { content } }] })

let requests: Array<{ messages: Array<{ role: string; name?: string; tool_call_id?: string; content: string }> }>

beforeEach(() => {
  process.env.DEEPSEEK_API_KEY = 'test-key'
  state.delays.clear()
  state.order.length = 0
  state.evidencePadding = 0
  requests = []
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.DEEPSEEK_API_KEY
})

function stubModel(responses: unknown[]) {
  let index = 0
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(String(init.body)))
      const body = responses[Math.min(index, responses.length - 1)]
      index += 1
      return new Response(JSON.stringify(body), { status: 200 })
    }),
  )
}

describe('general retrieval rounds', () => {
  it('runs a round’s calls concurrently and keeps their order', async () => {
    state.delays.set('alpha', 160)
    state.delays.set('beta', 40)
    stubModel([
      toolCallMessage([toolCall('call-a', 'alpha'), toolCall('call-b', 'beta')]),
      answerMessage('An answer.'),
    ])

    const { askGeneral, generalTurnAnnotation } = await import('@/lib/services/general-chat')
    const started = Date.now()
    const result = await askGeneral({ question: 'what does the Bible say?', version: 'ESV', history: [] })
    const elapsed = Date.now() - started

    // Serial would be ~320 ms of tool wait; together it is ~160 ms.
    expect(elapsed).toBeLessThan(300)
    expect(result.answer).toBe('An answer.')
    expect(result.toolCalls).toBe(2)

    // The tool messages reach the model in call order, whatever order the
    // reads finished in, so the prompt is identical to the serial loop's.
    const toolMessages = requests[1].messages.filter((message) => message.role === 'tool')
    expect(toolMessages.map((message) => message.tool_call_id)).toEqual(['call-a', 'call-b'])
    expect(toolMessages.map((message) => JSON.parse(message.content).query)).toEqual(['alpha', 'beta'])

    // Evidence is appended in the same order: each call contributes two items.
    expect(result.evidence.map((item) => item.reference)).toEqual([
      'alpha',
      'alpha-second',
      'beta',
      'beta-second',
    ])

    // The trace names the tool, the round and the model's arguments, so a
    // stored turn can be audited for its tool mix without re-running it.
    expect(result.toolTrace).toEqual([
      { round: 1, name: 'search_scripture', args: { query: 'alpha' }, counted: true, degraded: false },
      { round: 1, name: 'search_scripture', args: { query: 'beta' }, counted: true, degraded: false },
    ])
    expect(generalTurnAnnotation(result).retrieval.toolTrace).toEqual(result.toolTrace)
  })

  it('sends back a first-round answer that cites Scripture before reading', async () => {
    stubModel([
      answerMessage('John 3:16 says, “For God so loved the world,” and that is the whole gospel.'),
      toolCallMessage([toolCall('call-a', 'alpha')]),
      answerMessage('An answer from what was read.'),
    ])

    const { askGeneral } = await import('@/lib/services/general-chat')
    const result = await askGeneral({ question: 'How do I read the Bible?', version: 'ESV', history: [] })

    expect(requests).toHaveLength(3)
    const nudge = requests[1].messages.find(
      (message) => message.role === 'system' && message.content.includes('Call a tool now'),
    )
    expect(nudge).toBeTruthy()
    // The ungrounded draft is not the turn's answer; the retrieved read is.
    expect(result.answer).toBe('An answer from what was read.')
    expect(result.toolCalls).toBe(1)
    expect(result.evidence).toHaveLength(2)
  })

  it('answers a question with no scriptural subject in the first round', async () => {
    stubModel([answerMessage('The capital of France is Paris. That is not a question about Scripture.')])

    const { askGeneral } = await import('@/lib/services/general-chat')
    const result = await askGeneral({ question: 'What is the capital of France?', version: 'ESV', history: [] })

    expect(requests).toHaveLength(1)
    expect(result.rounds).toBe(1)
    expect(result.toolCalls).toBe(0)
    expect(result.answer).toContain('Paris')
  })

  it('answers a refused tool in its own slot without dropping a sibling', async () => {
    const known = toolCall('call-a', 'alpha')
    const unknown = {
      id: 'call-x',
      type: 'function',
      function: { name: 'no_such_tool', arguments: '{}' },
    }
    stubModel([toolCallMessage([known, unknown]), answerMessage('An answer.')])

    const { askGeneral } = await import('@/lib/services/general-chat')
    const result = await askGeneral({ question: 'anything', version: 'ESV', history: [] })

    const toolMessages = requests[1].messages.filter((message) => message.role === 'tool')
    expect(toolMessages.map((message) => message.tool_call_id)).toEqual(['call-a', 'call-x'])
    expect(toolMessages[1].content).toContain('no_such_tool')
    // Only the call that reached a tool is counted.
    expect(result.toolCalls).toBe(1)
    expect(result.toolTrace).toEqual([
      { round: 1, name: 'search_scripture', args: { query: 'alpha' }, counted: true, degraded: false },
      { round: 1, name: 'no_such_tool', args: null, counted: false, degraded: false },
    ])
  })

  it('does not ask a budgeted turn to report what it could not read', async () => {
    // 30,000 characters from one call crosses the 26,000-character evidence
    // cap, so the turn ends its retrieval early and takes the degraded branch.
    state.evidencePadding = 30_000
    stubModel([toolCallMessage([toolCall('call-a', 'alpha')]), answerMessage('An answer from what was read.')])

    const { askGeneral } = await import('@/lib/services/general-chat')
    const result = await askGeneral({ question: 'Why does God allow suffering?', version: 'ESV', history: [] })

    expect(result.degraded).toBe(true)
    const finalSystem = requests[1].messages.filter((message) => message.role === 'system').at(-1)
    expect(finalSystem?.content).toContain('how much you read')
    expect(finalSystem?.content).toContain('what you could not read')
    expect(finalSystem?.content).toContain('do not correct yourself')
    // The old line asked for the narration the voice rules forbid.
    expect(finalSystem?.content).not.toContain('could not look further')
  })

  it('makes the cross-reference and fathers moments concrete in the prompt', async () => {
    stubModel([answerMessage('The capital of France is Paris.')])

    const { askGeneral } = await import('@/lib/services/general-chat')
    await askGeneral({ question: 'What is the Trinity?', version: 'ESV', history: [] })

    const body = requests[0] as unknown as {
      tools: Array<{ function: { name: string; description: string } }>
      messages: Array<{ role: string; content: string }>
    }
    const cross = body.tools.find((tool) => tool.function.name === 'find_cross_references')
    const fathers = body.tools.find((tool) => tool.function.name === 'search_church_writers')
    expect(cross?.function.description).toContain('doctrine or theme')
    expect(cross?.function.description).toContain('whole Bible’s pattern')
    expect(fathers?.function.description).toContain('the writer is a filter on the author')
    const system = body.messages.find((message) => message.role === 'system')?.content ?? ''
    expect(system).toContain('For a question about what the Bible teaches')
  })

  it('names the reading-narration register by shape without forbidding ordinary “read”', async () => {
    stubModel([answerMessage('The capital of France is Paris.')])

    const { askGeneral } = await import('@/lib/services/general-chat')
    await askGeneral({ question: 'What is the Trinity?', version: 'ESV', history: [] })

    const system =
      requests[0].messages.find((message) => message.role === 'system')?.content ?? ''
    // The register the row is about, named as it occurs in real replies rather
    // than as an abstraction the model can reinterpret.
    expect(system).toContain('Never report on your own reading')
    for (const shape of [
      'from what I just read',
      'the verses I found',
      'what came back',
    ]) {
      expect(system).toContain(shape)
    }
    expect(system).not.toContain('If you had to stop before reading everything you wanted')
    // Drafting meta-commentary ("I started to quote … and shouldn't have") is
    // the same machinery in a different register.
    expect(system).toContain('do not correct yourself')
    // The legitimate uses are named as allowed, so the rule cannot harden into
    // "never say read": the text idiom, a reading instruction, a second-person
    // invitation, and the prompt's own request for a passage to read.
    expect(system).toContain('We read')
    expect(system).toContain('read Romans 8 this week')
    expect(system).toContain('as you read')
    expect(system).toContain('a passage to read')
  })

  it('returns a reply that uses “read” legitimately without rewriting it', async () => {
    // Four legitimate uses: the text idiom ("we read"), an imperative reading
    // instruction, a second-person invitation, and the verb in an
    // interpretation. Nothing in the turn may alter one character of them, and
    // the reading instruction is not a citation, so nothing is checked.
    const reply =
      'In the creation account we read that God rested on the seventh day. Read Exodus 20:8–11 slowly this week, and as you read, notice who the command protects. I read the Sabbath here as a gift before it is a rule.'
    stubModel([answerMessage(reply)])

    const { askGeneral } = await import('@/lib/services/general-chat')
    const result = await askGeneral({ question: 'What does the Bible say about rest?', version: 'AIV', history: [] })

    expect(result.answer).toBe(reply)
    expect(result.verification.status).toBe('verified')
    expect(result.verification.checked).toEqual({ references: 0, quotations: 0 })
    // One model call: no hidden rewrite round, no second draft.
    expect(requests).toHaveLength(1)
  })
})
