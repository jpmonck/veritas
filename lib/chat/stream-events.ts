/**
 * The reader's half of `POST /api/chat`'s event stream.
 *
 * The server frames each event as
 *
 *     event: delta
 *     data: {"text":"..."}
 *     <blank line>
 *
 * and a chunk boundary can fall anywhere inside that frame — mid-`data:`,
 * mid-JSON, or between the two newlines that end it. This module only
 * reassembles frames; it applies no meaning to them. Keeping it out of the
 * component is what lets the contract be tested without a browser: in
 * particular, concatenating every `delta.text` is the text the server
 * verified, and the `final` event carries the row that was stored.
 */

export interface ChatStreamEvent {
  event: string
  data: unknown
}

/**
 * Consume as much of `buffer` as forms complete frames, returning the parsed
 * events and the incomplete tail to carry into the next chunk.
 *
 * A frame with no `data:` line is dropped: `: keepalive` comments and stray
 * blank lines are not events. A `data:` line whose payload is not JSON is
 * dropped rather than thrown, because one malformed frame must not discard the
 * text around it.
 */
export function parseChatStreamFrames(buffer: string): { events: ChatStreamEvent[]; rest: string } {
  // A CRLF-speaking intermediary still yields the same frames. Normalising here
  // is safe because it happens on the reassembled buffer, so a chunk boundary
  // between `\r` and `\n` is joined before the test.
  let rest = buffer.replace(/\r\n/g, '\n')
  const events: ChatStreamEvent[] = []

  while (true) {
    const boundary = rest.indexOf('\n\n')
    if (boundary < 0) break
    const frame = rest.slice(0, boundary)
    rest = rest.slice(boundary + 2)

    let event = 'message'
    const dataLines: string[] = []
    for (const line of frame.split('\n')) {
      if (!line || line.startsWith(':')) continue
      const colon = line.indexOf(':')
      const field = colon < 0 ? line : line.slice(0, colon)
      const value = colon < 0 ? '' : line.slice(colon + 1).replace(/^ /, '')
      if (field === 'event') event = value
      else if (field === 'data') dataLines.push(value)
    }

    if (dataLines.length === 0) continue
    let data: unknown
    try {
      data = JSON.parse(dataLines.join('\n'))
    } catch {
      continue
    }
    events.push({ event, data })
  }

  return { events, rest }
}

/**
 * A stateful feeder for a `ReadableStream` decoded as text. The callback runs
 * once per complete event, in order.
 */
export function createChatStreamFeeder(onEvent: (event: ChatStreamEvent) => void) {
  let pending = ''
  return (chunk: string) => {
    const parsed = parseChatStreamFrames(pending + chunk)
    pending = parsed.rest
    for (const event of parsed.events) onEvent(event)
  }
}
