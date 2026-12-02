/**
 * The model service's streaming path, offline.
 *
 * The invariant this file exists for: the text the reader watches arrive, the
 * text the verifier checks and the text the route stores are one string. The
 * stream accumulates fragments into a buffer and returns `buffer.trim()`;
 * `readContentDeltas` is fed the same wire in one chunk and one character at a
 * time. Both must resolve to the single-shot answer for the same request.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { askDeepSeek, askDeepSeekStream, createAnswerSink, readContentDeltas } from '@/lib/services/study-chat'
import type { StudyPacket } from '@/lib/services/study-context'

const PACKET: StudyPacket = {
  version: 'ESV',
  passage: { reference: 'John 1:14', text: 'And the Word became flesh and dwelt among us.', version: 'ESV' },
  lexicon: [],
  crossReferences: [],
  note: null,
}

const ANSWER = 'The Word became flesh (John 1:14, ESV).\n\nThat is the claim the passage makes.'

function sseFrame(content: string): string {
  return `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`
}

function sseBody(pieces: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      for (const piece of pieces) controller.enqueue(encoder.encode(piece))
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })
}

describe('streamed study completion', () => {
  const bodies: Array<Record<string, unknown>> = []

  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    bodies.length = 0
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.DEEPSEEK_API_KEY
  })

  function stubFetch(kind: 'stream' | 'json', pieces: string[]) {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        bodies.push(JSON.parse(String(init.body)))
        if (kind === 'stream') {
          return new Response(sseBody(pieces), {
            status: 200,
            headers: { 'content-type': 'text/event-stream' },
          })
        }
        return new Response(
          JSON.stringify({ choices: [{ message: { content: ANSWER } }] }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        )
      }),
    )
  }

  it('resolves to the single-shot answer and streams exactly that text', async () => {
    stubFetch('json', [])
    const single = await askDeepSeek({
      mode: 'study',
      question: 'What does John 1:14 say?',
      packet: PACKET,
      history: [],
    })

    const pieces = ['The Word ', 'became flesh ', '(John 1:14, ESV).', '\n\nThat is the claim ', 'the passage makes.']
    stubFetch('stream', pieces.map(sseFrame))
    const deltas: string[] = []
    const streamed = await askDeepSeekStream({
      mode: 'study',
      question: 'What does John 1:14 say?',
      packet: PACKET,
      history: [],
      onDelta: (text) => deltas.push(text),
    })

    expect(streamed).toBe(single)
    expect(deltas.join('')).toBe(streamed)
    // Only the transport differs: the prompt, packet, temperature and cap do not.
    const [jsonBody, streamBody] = bodies
    expect(streamBody).toMatchObject({ ...jsonBody, stream: true })
    expect(streamBody.messages).toEqual(jsonBody.messages)
  })

  it('reassembles deltas split at every character boundary', async () => {
    const wire = ['The Word ', 'became flesh ', 'and dwelt among us.'].map(sseFrame).join('')
    for (let size = 1; size <= 9; size += 1) {
      const pieces: string[] = []
      for (let at = 0; at < wire.length; at += size) pieces.push(wire.slice(at, at + size))
      vi.stubGlobal('fetch', vi.fn(async () => new Response(sseBody(pieces), { status: 200 })))
      const deltas: string[] = []
      const answer = await askDeepSeekStream({
        mode: 'study',
        question: 'What does John 1:14 say?',
        packet: PACKET,
        history: [],
        onDelta: (text) => deltas.push(text),
      })
      expect(answer).toBe('The Word became flesh and dwelt among us.')
      expect(deltas.join('')).toBe(answer)
    }
  })

  it('yields nothing from an empty or malformed body rather than corrupting the text', async () => {
    const encoder = new TextEncoder()
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"choices":[{"delta":{}}]}\n\n'))
        controller.enqueue(encoder.encode('data: not-json\n\n'))
        controller.enqueue(encoder.encode(': keepalive\n\n'))
        controller.close()
      },
    })
    const deltas: string[] = []
    for await (const delta of readContentDeltas(body)) deltas.push(delta)
    expect(deltas).toEqual([])
  })

  it('refuses an empty stream instead of storing a blank answer', async () => {
    stubFetch('stream', ['\n', '   \n'])
    await expect(
      askDeepSeekStream({
        mode: 'study',
        question: 'What does John 1:14 say?',
        packet: PACKET,
        history: [],
        onDelta: () => {},
      }),
    ).rejects.toThrow('empty answer')
  })

  /**
   * The trim is not cosmetic: a completion that opens or closes with a newline
   * is stored without it, and the reader must not be shown text the stored turn
   * does not contain. Every character the sink emits is a character of
   * `text.trim()`, in order, whatever the fragment boundary.
   */
  it('streams exactly the trimmed answer when the completion pads whitespace', async () => {
    const padded = `\n\n  ${ANSWER} \n\n`
    for (const pieces of [[padded], [...padded], padded.match(/[\s\S]{1,5}/g) ?? []]) {
      stubFetch('stream', pieces.map(sseFrame))
      const deltas: string[] = []
      const answer = await askDeepSeekStream({
        mode: 'study',
        question: 'What does John 1:14 say?',
        packet: PACKET,
        history: [],
        onDelta: (text) => deltas.push(text),
      })
      expect(answer).toBe(ANSWER)
      expect(deltas.join('')).toBe(answer)
    }
  })

  it('never emits whitespace the trimmed answer does not contain', () => {
    for (const text of ['  leading and trailing  ', '\n\nbody\n\n', 'one\ntwo\n', ' a ']) {
      for (let size = 1; size <= text.length; size += 1) {
        const emitted: string[] = []
        const sink = createAnswerSink((part) => emitted.push(part))
        for (let at = 0; at < text.length; at += size) sink(text.slice(at, at + size))
        expect(emitted.join('')).toBe(text.trim())
      }
    }
  })
})
