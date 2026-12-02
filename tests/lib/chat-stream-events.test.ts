/**
 * The client half of the Ask event stream.
 *
 * A chunk boundary can land anywhere, so these tests feed the same frames one
 * character at a time as well as whole. The contract they pin is the one the
 * server relies on: every `delta` text concatenates to the answer, and the
 * `final` event carries the row that was stored.
 */
import { describe, expect, it } from 'vitest'
import { createChatStreamFeeder, parseChatStreamFrames } from '@/lib/chat/stream-events'

function frame(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

describe('chat stream frames', () => {
  it('parses whole frames and leaves a partial tail', () => {
    const input = frame('delta', { text: 'Hello' }) + 'event: delta\ndata: {"te'
    const { events, rest } = parseChatStreamFrames(input)
    expect(events).toEqual([{ event: 'delta', data: { text: 'Hello' } }])
    expect(rest).toBe('event: delta\ndata: {"te')
  })

  it('reassembles a frame split at every possible byte boundary', () => {
    const answer = 'Grace and peace to you.'
    const wire =
      frame('delta', { text: 'Grace and ' }) +
      frame('delta', { text: 'peace to you.' }) +
      frame('final', { success: true, content: answer })

    for (let size = 1; size <= wire.length; size += 1) {
      const seen: string[] = []
      const outcome: { final: { content?: string } | null } = { final: null }
      const feed = createChatStreamFeeder((event) => {
        if (event.event === 'delta') seen.push((event.data as { text: string }).text)
        if (event.event === 'final') outcome.final = event.data as { content?: string }
      })
      for (let at = 0; at < wire.length; at += size) feed(wire.slice(at, at + size))

      expect(seen.join('')).toBe(answer)
      expect(outcome.final?.content).toBe(answer)
    }
  })

  it('accepts CRLF frames from a rewriting intermediary', () => {
    const wire = 'event: delta\r\ndata: {"text":"line one"}\r\n\r\n'
    const seen: string[] = []
    const feed = createChatStreamFeeder((event) => seen.push((event.data as { text: string }).text))
    feed(wire)
    expect(seen).toEqual(['line one'])
  })

  it('drops a keepalive comment and a malformed data line without losing the rest', () => {
    const wire = ': keepalive\n\n' + 'event: delta\ndata: {oops\n\n' + frame('delta', { text: 'kept' })
    const { events } = parseChatStreamFrames(wire)
    expect(events).toEqual([{ event: 'delta', data: { text: 'kept' } }])
  })
})
