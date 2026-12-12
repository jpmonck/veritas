/**
 * The commentary pipeline's provider call: a bounded wall budget, and a
 * completion the reasoning pass consumed reported as a failure.
 *
 * Measured production behaviour, recorded in
 * `tests/fixtures/commentary-claims.jsonl`: with `deepseek-reasoner` all 1,800
 * output tokens were reasoning tokens, `content` was empty and `finish_reason`
 * was `length`. Before this file existed, that empty content parsed as `{}`,
 * failed the schema, was caught by the pipeline's own fallback, and left the
 * reader with the seed template and a `status: 'completed'` row — a
 * success-shaped answer to a failure. The cap and the model are out of scope and
 * unchanged; only the reporting is.
 *
 * Everything is stubbed: no database, no socket, no credentials beyond the
 * placeholder values the module needs to load.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
process.env.DEEPSEEK_API_KEY = 'test-key'

// A chainable PostgREST stand-in: reads find nothing, writes return one id.
vi.mock('@supabase/supabase-js', () => {
  const builder: Record<string, unknown> = {}
  builder.select = () => builder
  builder.eq = () => builder
  builder.order = () => builder
  builder.limit = () => builder
  builder.insert = () => builder
  builder.update = () => builder
  builder.maybeSingle = async () => ({ data: null, error: null })
  builder.single = async () => ({ data: { id: 'run-1' }, error: null })
  return { createClient: () => ({ from: () => builder }) }
})

// The context builder is not what this file tests.
vi.mock('@/lib/services/commentary-context-builder', () => ({
  CommentaryContextBuilder: class {
    async build(reference: string) {
      return {
        hash: 'context-hash',
        generatedAt: new Date().toISOString(),
        sources: [],
        context: {
          reference,
          scope: 'verse',
          lexicalHighlights: [],
          crossReferences: [],
          originalLanguage: [],
        },
      }
    }
  },
}))

// The verifier is a pass-through here; its own behaviour has its own tests.
vi.mock('@/lib/verification', () => {
  const report = {
    status: 'clean',
    byClass: {},
    claimsEvaluated: 0,
    independent: 0,
    echo: 0,
    stripped: [],
    annotations: [],
    warnings: [],
  }
  return {
    commentaryReportIsCurrent: () => false,
    createSupabaseOracle: () => null,
    tokensFromRouteWords: () => [],
    verifyCommentary: async (input: { payload: unknown }) => ({ payload: input.payload, report }),
  }
})

// Imported for its constants only; the real module constructs a client.
vi.mock('@/lib/services/bible-data-service', () => ({
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION: 'Mark unverified references as such.',
  formatCrossReferenceContext: () => '',
  orderCrossReferences: () => [],
}))

type PipelineModule = typeof import('@/lib/services/commentary-pipeline-service')
let pipeline: PipelineModule['commentaryPipeline']
let COMMENTARY_TIMEOUT_MS: PipelineModule['COMMENTARY_TIMEOUT_MS']
let CommentaryProviderTimeoutError: PipelineModule['CommentaryProviderTimeoutError']
let CommentaryCompletionError: PipelineModule['CommentaryCompletionError']

beforeAll(async () => {
  const pipelineModule = await import('@/lib/services/commentary-pipeline-service')
  pipeline = pipelineModule.commentaryPipeline
  COMMENTARY_TIMEOUT_MS = pipelineModule.COMMENTARY_TIMEOUT_MS
  CommentaryProviderTimeoutError = pipelineModule.CommentaryProviderTimeoutError
  CommentaryCompletionError = pipelineModule.CommentaryCompletionError
})

beforeEach(() => {
  vi.restoreAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

function generate() {
  return pipeline.generate({ reference: 'John 1:1', force: true })
}

describe('commentary pipeline provider completion', () => {
  it('reports an empty reasoner completion as a consumed output budget, not a draft', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: 'length',
              message: {
                content: '',
                reasoning_content: 'the reasoning pass never reached an answer',
              },
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const failure = await generate().catch((error: unknown) => error)

    expect(failure).toBeInstanceOf(CommentaryCompletionError)
    expect((failure as Error).message).toContain('1800-token output budget was exhausted')
    expect((failure as Error).message).toContain('reasoning tokens count against that budget')
    expect((failure as Error).message).toContain('finish_reason: "length"')

    // The call is bounded even when the provider answers.
    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit | undefined
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })

  it('reports a truncated completion the same way', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: 'length',
              message: { content: '{"pastoralCommentary": "In the beginning was' },
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const failure = await generate().catch((error: unknown) => error)

    expect(failure).toBeInstanceOf(CommentaryCompletionError)
    expect((failure as Error).message).toContain('cut off before the JSON closed')
  })

  it('reports an empty message with no finish_reason as a failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: '   ' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    const failure = await generate().catch((error: unknown) => error)

    expect(failure).toBeInstanceOf(CommentaryCompletionError)
    expect((failure as Error).message).toContain('empty message')
  })

  it('answers a stalled provider with a named timeout, not the seed draft', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new DOMException('The operation timed out.', 'TimeoutError'),
    )

    const failure = await generate().catch((error: unknown) => error)

    expect(failure).toBeInstanceOf(CommentaryProviderTimeoutError)
    expect((failure as { code?: string }).code).toBe('timeout')
    expect((failure as Error).message).toContain(
      `Commentary generation timed out after ${COMMENTARY_TIMEOUT_MS / 1_000} seconds`,
    )
    expect((failure as Error).message).not.toContain('DeepSeek commentary request failed')
  })

  it('keeps the seed draft for a provider error that is not a timeout', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('unauthorized', { status: 401 }),
    )

    const result = await generate()

    expect(result.commentary.pastoralCommentary).toContain('provisional commentary')
    expect((result.commentary.risks ?? []).join(' ')).toContain('fallback commentary')
  })

  it('keeps the seed draft for a transient network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'))

    const result = await generate()

    expect((result.commentary.risks ?? []).join(' ')).toContain('fallback commentary')
  })
})
