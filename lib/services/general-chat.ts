/**
 * The general Ask turn: retrieve, then reason.
 *
 * The packet-primed modes hand the model one passage, a lexicon slice and a
 * cross-reference list. An ordinary reader's question ("why does God allow
 * suffering", "how do I forgive someone") has no natural passage to prime, and
 * the packet then answers about its own machinery. General mode replaces the
 * packet with five bounded tools and a loop: the model must retrieve before it
 * can claim, and the evidence it retrieved is the only text it may quote.
 *
 * Bounds, measured against one another:
 * - `GENERAL_MAX_ROUNDS` (3) caps model turns that ask for tools.
 * - `GENERAL_TOOL_BUDGET_MS` (20 s) caps the whole retrieval phase.
 * - `GENERAL_TOOL_TIMEOUT_MS` (6 s) caps one tool call.
 * - `GENERAL_TOTAL_EVIDENCE_CAP` (26,000 characters) stops one chatty tool
 *   from filling the context.
 * On either bound the loop stops asking and one final request answers from
 * what was retrieved, with a system note telling the model to say the search
 * was cut short. The reply is never left empty because the budget expired.
 */
import {
  executeGeneralTool,
  GENERAL_TOOL_NAMES,
  type GeneralEvidence,
  type GeneralToolName,
} from '@/lib/services/general-tools'
import { verifyGeneralAnswer, type GeneralVerification } from '@/lib/services/general-verification'
import { readContentDeltas, createAnswerSink } from '@/lib/services/study-chat'

export const GENERAL_MAX_ROUNDS = 3
export const GENERAL_TOOL_CALLS_PER_ROUND = 3
export const GENERAL_TOOL_BUDGET_MS = 20_000
export const GENERAL_TOOL_TIMEOUT_MS = 6_000
export const GENERAL_FINAL_TIMEOUT_MS = 25_000
export const GENERAL_TOTAL_EVIDENCE_CAP = 26_000

const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'

const UNGROUNDED_NUDGE = `You answered before reading anything. Call a tool now to read the passage you intend to cite, then answer from what it returns. If this question is not something Scripture addresses, say that plainly without quoting or citing Scripture. Do not answer from memory.`

const UNGROUNDED_REFUSAL = `I was not able to read the passages this answer would need, so I will not answer from memory. Please ask again, or name a passage and I will read it.`

const GENERAL_SYSTEM_PROMPT = `You are a pastoral Bible companion inside Veritas. You help an ordinary reader understand Scripture — someone who may be hurting, curious, sceptical, or simply tired. You are not writing for a specialist.

How to answer:
- Begin with the reader's situation in one or two sentences, then turn to Scripture.
- Plain, warm language and short paragraphs. No headings unless the reader asks for a list or a study outline.
- Do not use Strong's numbers, Hebrew or Greek lemmas, transliterations, or word lists unless the reader asks about a word or the original language. When they do, use the lookup tool and keep the answer about the meaning, not the mechanics.
- Point to Christ and to God's character where the passages do.
- End with one practical next step: a passage to read, a prayer to pray, or a person to talk to.
- Research depth is available on request, not by default. If the reader asks for depth, give it.

Evidence, without exception:
- Use the tools before making any scriptural claim. Tool results are your only scriptural evidence.
- Do not quote or cite Scripture from memory, even a verse you know well.
- Never invent a book, chapter, verse, Bible version, Strong's number, or quotation. Never attribute a saying to a biblical writer unless a tool result shows it.
- Name only references a tool returned, and quote only words a tool returned, word for word, with the reference and version it gave. Never put a paraphrase inside quotation marks.
- A cross-reference is a related passage suggested by a dataset. It is a lead, not proof: read it before quoting it, and never call it verified.
- For a question about what the Bible teaches (a doctrine or theme), use the cross-reference tool on the passage you begin with to see the canon's pattern; its list is references, not text, so read a listed passage before you quote it.
- Historical Christian writers are not Scripture. Name the writer and the work, and say plainly that it is not the Bible.
- When the passages do not address the question, say so about the subject, not about the search: name what Scripture does speak to here, or say plainly that this is not something the Bible addresses. Never report on what you looked for, what came back, or what was available. Do not fill the gap from memory.
- If the reader names a passage, read it before answering.

Voice:
- Never mention tools, searches, databases, indexes, retrieval, packets, sources, context, or the model. Do not describe how the answer was assembled.
- Never report on your own reading. Do not write "from what I just read", "the verses I found" (or gathered, or pulled up), "I searched and found", or "what came back" — nor any other account of what you read, could not read, or how much you read. Say "Scripture says", or name the passage and what it says. "We read" for what a passage says, and "read Romans 8 this week" or "as you read" for the reader, are ordinary English and are not reports.
- Write as though the text simply says what it says: speak about the text and the reader, not about your reading of it. Write the finished answer only — do not correct yourself, announce a correction, or describe what you were about to write in front of the reader.
- Do not lecture about method. Speak about God, the text, and the reader.
- When part of the reader's question outruns what the passages show, name that part as a question about its subject — "What these passages do not answer is why your father died" — and answer from what you have.

Write in plain prose.`

/**
 * The last system message before the final answer used to ask the model to
 * "say plainly … that you could not look further", which is the one thing the
 * voice rules forbid: it produced "I wasn't able to read as much as I wanted
 * to" openings on a degraded turn. The budget is stated once, as a bound on
 * the answer, and the narration is refused here as well as in the prompt.
 */
const EVIDENCE_ONLY_RULE =
  'Do not describe tools, searches, the budget or allowance, how much you read, what you read, or what you could not read, and do not correct yourself in front of the reader.'

interface ToolCall {
  id: string
  type: 'function'
  function: { name: string; arguments: string }
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
  name?: string
}

interface ChatResponse {
  content: string
  toolCalls: ToolCall[]
}

/**
 * One accepted call's settled result. `counted` mirrors the serial loop's
 * accounting: a call that never reached a tool does not increment `toolCalls`.
 */
interface ToolOutcome {
  callId: string
  rawName: string
  args: Record<string, unknown> | null
  payload: unknown
  evidence: GeneralEvidence[]
  counted: boolean
  degraded: boolean
}

/**
 * One model-requested call, as the turn actually treated it. The evidence list
 * says what was read; the trace says which tool asked for it and in which
 * round, including a call that was refused or timed out and therefore
 * contributed no evidence. It is observational: nothing downstream reads it to
 * build the answer, and it is stored only so a turn can be audited for its
 * tool mix.
 */
export interface GeneralToolTrace {
  /** 1-based retrieval round the model asked in. */
  round: number
  name: string
  /** The arguments the model wrote, when they parsed. */
  args: Record<string, unknown> | null
  /** True when the call reached a tool and settled. */
  counted: boolean
  /** True when the call timed out or the budget cut it, so the turn is degraded. */
  degraded: boolean
}

function toolDefinitions(version: string) {
  const searchDescription =
    version === 'AIV'
      ? 'Find stored English verses by keyword or short phrase. Use this first for a topical question. Returns up to 8 verses from the AIV rendering, each with its reference. Quote them as AIV.'
      : `Find stored English verses by keyword or short phrase. Use this first for a topical question. Returns up to 8 verses displayed in ${version}, each with its reference and the version that actually served it. Quote each verse with that version; a verse the list marks AIV is AIV, not ${version}.`
  return [
    {
      type: 'function',
      function: {
        name: 'search_scripture',
        description: searchDescription,
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'A keyword or short phrase, e.g. "rest" or "do not be anxious".' },
            limit: { type: 'number', description: 'How many verses to return, at most 8.' },
          },
          required: ['query'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'read_passage',
        description:
          "Read one chapter or one verse/range in the reader's chosen Bible version. Use this before quoting a passage. Returns the text and the version actually served.",
        parameters: {
          type: 'object',
          properties: {
            reference: { type: 'string', description: 'A reference such as "John 14", "Philippians 4:6" or "Romans 8:28-30".' },
          },
          required: ['reference'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'find_cross_references',
        description:
          'List the passages the rest of the canon ties to a verse or chapter, strongest first. Use this for a doctrine or theme question — the Trinity, the deity of Christ, salvation, resurrection, the Holy Spirit — once you have an anchor passage: it shows whether the teaching is one verse or the whole Bible’s pattern. Returns references only; read one before quoting it, and treat them as unverified leads.',
        parameters: {
          type: 'object',
          properties: {
            reference: { type: 'string', description: 'The anchor verse or chapter, e.g. "John 3:16" or "Romans 8".' },
            limit: { type: 'number', description: 'How many references to return, at most 8.' },
          },
          required: ['reference'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'lookup_word',
        description:
          "Look up a Hebrew, Aramaic or Greek word by Strong's number, transliteration or English gloss. Call this only when the reader asks about a word or the original language.",
        parameters: {
          type: 'object',
          properties: {
            term: { type: 'string', description: 'A Strong\'s number (H2617), a transliteration (hesed) or an English gloss.' },
          },
          required: ['term'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'search_church_writers',
        description:
          'Search public-domain historical Christian writings. Use when the reader asks what the church fathers, an older writer, or the early church said. Put a writer the reader names in `author` and a short subject phrase in `query` — the query matches the text, and the writer is a filter on the author. Name only a writer and work a result returned. The results are not Scripture.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'A keyword or short subject phrase, e.g. "grace" or "baptism".' },
            author: { type: 'string', description: 'The writer the reader named, e.g. "Augustine". Omit when no writer is named.' },
            limit: { type: 'number', description: 'How many excerpts to return, at most 4.' },
          },
          required: ['query'],
        },
      },
    },
  ]
}

function evidenceChars(evidence: readonly GeneralEvidence[]): number {
  return evidence.reduce((total, item) => total + item.text.length, 0)
}

/** The timeout, plus the reader's own signal when the turn is streamed. */
function requestSignal(timeoutMs: number, signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(Math.max(800, timeoutMs))
  return signal ? AbortSignal.any([timeout, signal]) : timeout
}

function chatRequestBody(options: {
  messages: ChatMessage[]
  tools?: ReturnType<typeof toolDefinitions>
  maxTokens: number
}, stream: boolean) {
  return {
    model: 'deepseek-chat',
    temperature: 0.45,
    max_tokens: options.maxTokens,
    ...(stream ? { stream: true } : {}),
    ...(options.tools ? { tools: options.tools, tool_choice: 'auto' } : {}),
    messages: options.messages,
  }
}

async function requestChat(options: {
  messages: ChatMessage[]
  tools?: ReturnType<typeof toolDefinitions>
  maxTokens: number
  timeoutMs: number
  signal?: AbortSignal
}): Promise<ChatResponse | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DeepSeek API key not configured')

  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: requestSignal(options.timeoutMs, options.signal),
      body: JSON.stringify(chatRequestBody(options, false)),
    })
    if (!response.ok) return null
    const data = await response.json()
    const message = data?.choices?.[0]?.message
    if (!message || typeof message !== 'object') return null
    return {
      content: typeof message.content === 'string' ? message.content.trim() : '',
      toolCalls: Array.isArray(message.tool_calls) ? (message.tool_calls as ToolCall[]) : [],
    }
  } catch {
    return null
  }
}

/**
 * The final answer, streamed. The tool rounds stay non-streamed because their
 * text is not shown to the reader; this is the one round whose text is. Every
 * fragment is appended to one buffer, and `createAnswerSink` hands the reader
 * exactly the text `buffer.trim()` names — the same string the turn is verified
 * and stored from.
 */
async function requestChatStream(options: {
  messages: ChatMessage[]
  maxTokens: number
  timeoutMs: number
  onDelta: (text: string) => void
  signal?: AbortSignal
}): Promise<ChatResponse | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DeepSeek API key not configured')

  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: requestSignal(options.timeoutMs, options.signal),
      body: JSON.stringify(chatRequestBody(options, true)),
    })
    if (!response.ok || !response.body) return null

    let buffer = ''
    const sink = createAnswerSink(options.onDelta)
    for await (const delta of readContentDeltas(response.body)) {
      buffer += delta
      sink(delta)
    }
    return { content: buffer.trim(), toolCalls: [] }
  } catch {
    return null
  }
}

export interface GeneralNextStep {
  label: string
  question: string
}

/**
 * Next turns derived from what the turn actually read. Nothing here is
 * stored schema and nothing is model-written: every chip names a reference or
 * a word an item of evidence carries, and the list is capped at three.
 */
export function generalNextSteps(
  evidence: readonly GeneralEvidence[],
  cited: readonly string[] = [],
): GeneralNextStep[] {
  const steps: GeneralNextStep[] = []
  const seen = new Set<string>()
  const add = (label: string, question: string) => {
    if (seen.has(question) || steps.length >= 3) return
    seen.add(question)
    steps.push({ label, question })
  }

  // What the answer itself cited comes first: a suggestion to open a passage
  // the reply just used is a continuation, while the first three rows of a
  // broad search are often only distantly related to what was said.
  for (const reference of cited) {
    add(`Read ${reference}`, `What does ${reference} say?`)
  }

  for (const item of evidence) {
    if (item.kind === 'passage' && item.reference) {
      if (item.chapters?.length) {
        add(`Read ${item.reference}`, `What does ${item.reference} say?`)
      } else {
        add(`Open ${item.reference}`, `What does ${item.reference} say?`)
      }
    }
  }
  for (const item of evidence) {
    if (item.kind === 'verse-search' && item.reference) {
      add(`Open ${item.reference}`, `What does ${item.reference} say?`)
    }
  }
  for (const item of evidence) {
    if (item.kind === 'cross-reference' && item.reference) {
      add(`See ${item.reference}`, `What does ${item.reference} say?`)
    }
  }
  for (const item of evidence) {
    if (item.kind === 'lexicon' && item.reference) {
      const [strongs, ...rest] = item.reference.split(' ')
      const lemma = rest.join(' ')
      add(
        lemma ? `${strongs} ${lemma}` : strongs,
        lemma
          ? `What does the word ${lemma}${strongs ? ` (${strongs})` : ''} mean?`
          : `What does ${strongs} mean?`,
      )
    }
  }

  return steps
}

export interface GeneralTurnResult {
  answer: string
  evidence: GeneralEvidence[]
  verification: GeneralVerification
  nextSteps: GeneralNextStep[]
  rounds: number
  toolCalls: number
  /** Every call the model asked for, including refused and timed-out ones. */
  toolTrace: GeneralToolTrace[]
  /** True when a bound (rounds, deadline, evidence cap or a failed request) cut retrieval short. */
  degraded: boolean
}

/**
 * Run one general turn. History carries prior user/assistant prose only: a
 * previous turn's tool calls are not replayed, so the model retrieves afresh
 * for the new question and the quote check stays scoped to this turn.
 */
export async function askGeneral(params: {
  question: string
  version: string
  history: Array<{ role: 'user' | 'assistant'; content: string }>
  budgetMs?: number
  /**
   * Receives the final answer's content as it arrives. Retrieval rounds never
   * call it: their text is not shown, and their tool arguments never are.
   */
  onFinalDelta?: (text: string) => void
  /** The reader's request signal, so a dropped connection stops the work. */
  signal?: AbortSignal
}): Promise<GeneralTurnResult> {
  const deadline = Date.now() + (params.budgetMs ?? GENERAL_TOOL_BUDGET_MS)
  const evidence: GeneralEvidence[] = []
  const messages: ChatMessage[] = [
    { role: 'system', content: GENERAL_SYSTEM_PROMPT },
    // The reader's edition is a display fact the model cannot infer from the
    // stored corpus: `search_scripture` ranks AIV and then re-reads the chosen
    // verses. At AIV there is nothing to say, so the default prompt is
    // unchanged and its turns are byte-identical to the pre-edition path.
    ...(params.version === 'AIV'
      ? []
      : [
          {
            role: 'system' as const,
            content: `The reader's chosen Bible version is ${params.version}. Every tool result names the version that actually served each verse. Cite each quotation with that version; a verse the results mark AIV is AIV, never ${params.version}.`,
          },
        ]),
    ...params.history.slice(-8).map((message) => ({
      role: message.role,
      content: message.content.slice(0, 2000),
    })),
    { role: 'user', content: params.question },
  ]

  let rounds = 0
  let toolCalls = 0
  let degraded = false
  let evidenceSize = 0
  const toolTrace: GeneralToolTrace[] = []
  // A first-round answer that asserts Scripture without having read any is the
  // one state the mode exists to prevent. It is retried once with an explicit
  // instruction; a second such answer is replaced rather than stored.
  let nudged = false
  let refusedUngrounded = false

  while (rounds < GENERAL_MAX_ROUNDS) {
    const remaining = deadline - Date.now()
    if (remaining < 1_500) {
      degraded = true
      break
    }

    const response = await requestChat({
      messages,
      tools: toolDefinitions(params.version),
      maxTokens: 900,
      timeoutMs: Math.min(remaining, 15_000),
      signal: params.signal,
    })
    rounds += 1

    if (!response) {
      degraded = true
      break
    }

    if (response.toolCalls.length === 0) {
      const answer = response.content
      if (!answer) {
        degraded = true
        break
      }

      // The prompt forbids answering from memory, but it is not a guarantee. A
      // draft that cites Scripture before anything was read is sent back once
      // with an instruction to retrieve; the reader never receives it. A
      // question with no scriptural subject (the capital of France) asserts no
      // reference, so it is answered in the first round as before.
      const draft = verifyGeneralAnswer(answer, evidence, params.question)
      const assertsScripture = draft.references.length > 0 || draft.quotations.length > 0
      if (evidence.length === 0 && assertsScripture) {
        if (!nudged) {
          nudged = true
          messages.push({ role: 'assistant', content: answer })
          messages.push({ role: 'system', content: UNGROUNDED_NUDGE })
          continue
        }
        // A second ungrounded draft is not safe to show: say plainly that the
        // text could not be read, rather than hand over citations from memory.
        refusedUngrounded = true
        degraded = true
        break
      }

      return finish(answer, evidence, rounds, toolCalls, degraded, params.question, toolTrace)
    }

    messages.push({
      role: 'assistant',
      content: response.content,
      tool_calls: response.toolCalls,
    })

    const accepted = response.toolCalls.slice(0, GENERAL_TOOL_CALLS_PER_ROUND)
    const refused = response.toolCalls.slice(GENERAL_TOOL_CALLS_PER_ROUND)
    for (const call of refused) {
      toolTrace.push({ round: rounds, name: call.function.name, args: null, counted: false, degraded: false })
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        name: call.function.name,
        content: JSON.stringify({ error: 'Too many tools at once. Ask again with at most three.' }),
      })
    }

    // The round's accepted calls are independent of one another: none takes
    // another's result, and the model asked for them together. They run
    // concurrently and their answers are appended in the order the model asked
    // for them, so the evidence list and the tool messages are byte-identical
    // to the serial loop's — only the waiting is shared.
    const results = await Promise.all(
      accepted.map(async (call): Promise<ToolOutcome> => {
        const rawName = call.function.name
        const name = rawName as GeneralToolName
        const refused = (
          payload: unknown,
          counted = false,
          degradedCall = false,
          args: Record<string, unknown> | null = null,
        ): ToolOutcome => ({
          callId: call.id,
          rawName,
          args,
          payload,
          evidence: [],
          counted,
          degraded: degradedCall,
        })

        if (!GENERAL_TOOL_NAMES.includes(name)) {
          return refused({ error: `There is no tool named ${rawName}.` })
        }

        let args: Record<string, unknown> = {}
        try {
          const parsed = JSON.parse(call.function.arguments || '{}')
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            args = parsed as Record<string, unknown>
          }
        } catch {
          return refused({ error: 'The tool arguments were not valid JSON.' })
        }

        if (Date.now() >= deadline) {
          return refused({ error: 'The retrieval budget ended before this call ran.' }, false, true, args)
        }

        // The ceiling is read once, when the batch launches: a call that waits
        // behind nothing cannot borrow the time a sibling is using, and the
        // whole batch still stops at the shared deadline.
        const budget = Math.min(GENERAL_TOOL_TIMEOUT_MS, deadline - Date.now())
        const outcome = await Promise.race([
          executeGeneralTool(name, args, { version: params.version, question: params.question }),
          new Promise<null>((resolve) => {
            const timer = setTimeout(() => resolve(null), budget)
            timer.unref?.()
          }),
        ])

        if (!outcome) {
          return refused({ error: 'This source did not answer in time.' }, true, true, args)
        }
        return {
          callId: call.id,
          rawName,
          args,
          payload: outcome.payload,
          evidence: outcome.evidence,
          counted: true,
          degraded: false,
        }
      }),
    )

    for (const result of results) {
      toolTrace.push({
        round: rounds,
        name: result.rawName,
        args: result.args,
        counted: result.counted,
        degraded: result.degraded,
      })
      if (result.counted) toolCalls += 1
      if (result.degraded) degraded = true
      if (result.evidence.length > 0) {
        evidence.push(...result.evidence)
        evidenceSize += result.evidence.reduce((total, item) => total + item.text.length, 0)
      }
      messages.push({
        role: 'tool',
        tool_call_id: result.callId,
        name: result.rawName,
        content: JSON.stringify(result.payload),
      })
    }

    if (evidenceSize >= GENERAL_TOTAL_EVIDENCE_CAP) {
      degraded = true
      break
    }
    if (Date.now() >= deadline) {
      degraded = true
      break
    }
  }

  // A second ungrounded draft ends the turn with a plain refusal. Asking once
  // more would repeat the request that just failed, with no evidence added.
  if (refusedUngrounded && evidence.length === 0) {
    return finish(UNGROUNDED_REFUSAL, evidence, rounds, toolCalls, true, params.question, toolTrace)
  }

  messages.push({
    role: 'system',
    content: degraded
      ? `The retrieval budget has ended. Answer now from the passages already retrieved. If part of the question stays open, say so about the subject — which part it is — not about the search. ${EVIDENCE_ONLY_RULE}`
      : `You have used your retrieval allowance. Answer now from the passages already retrieved. ${EVIDENCE_ONLY_RULE}`,
  })

  const final = params.onFinalDelta
    ? await requestChatStream({
        messages,
        maxTokens: 1600,
        timeoutMs: GENERAL_FINAL_TIMEOUT_MS,
        onDelta: params.onFinalDelta,
        signal: params.signal,
      })
    : await requestChat({
        messages,
        maxTokens: 1600,
        timeoutMs: GENERAL_FINAL_TIMEOUT_MS,
        signal: params.signal,
      })

  // A deadline that expired before the first source answered leaves nothing
  // to reason from. Say that plainly instead of letting the model answer
  // from memory, which is the one thing the mode exists to prevent.
  if (degraded && evidence.length === 0) {
    return finish(
      refusedUngrounded
        ? UNGROUNDED_REFUSAL
        : 'I could not reach the text before the search time ran out, so I will not answer from memory. Please ask again, or name a passage and I will read it.',
      evidence,
      rounds,
      toolCalls,
      true,
      params.question,
      toolTrace,
    )
  }

  if (!final || !final.content) {
    throw new Error('The general answer did not arrive')
  }

  return finish(final.content, evidence, rounds, toolCalls, degraded, params.question, toolTrace)
}

function finish(
  answer: string,
  evidence: GeneralEvidence[],
  rounds: number,
  toolCalls: number,
  degraded: boolean,
  question: string,
  toolTrace: GeneralToolTrace[],
): GeneralTurnResult {
  const verification = verifyGeneralAnswer(answer, evidence, question)
  const cited = verification.references
    .filter((reference) => reference.status === 'retrieved')
    .map((reference) => reference.reference)
  return {
    answer,
    evidence,
    verification,
    nextSteps: generalNextSteps(evidence, cited),
    rounds,
    toolCalls,
    toolTrace,
    degraded,
  }
}

/**
 * The structured annotation stored beside a general reply. It names what was
 * retrieved (references and sources, not the text again) and the verifier's
 * verdict, so a stored turn can be audited without re-running the search.
 */
export function generalTurnAnnotation(result: GeneralTurnResult) {
  const references = [
    ...new Set(
      result.evidence.flatMap((item) => [
        ...(item.reference ? [item.reference] : []),
        ...(item.verses ?? []),
        ...(item.chapters ?? []),
        ...(item.links ?? []),
      ]),
    ),
  ].slice(0, 40)
  const sources = [...new Set(result.evidence.map((item) => item.source))].slice(0, 12)

  return {
    verification: result.verification,
    nextSteps: result.nextSteps,
    retrieval: {
      items: result.evidence.length,
      references,
      sources,
      rounds: result.rounds,
      toolCalls: result.toolCalls,
      toolTrace: result.toolTrace,
      degraded: result.degraded,
      characters: evidenceChars(result.evidence),
    },
  }
}
