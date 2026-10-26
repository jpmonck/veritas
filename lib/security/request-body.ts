/**
 * Bounded JSON body reading for unauthenticated routes.
 *
 * `request.json()` and `request.text()` buffer the whole body before the route
 * can reject it, so a client can force the server to allocate an arbitrary
 * amount of memory before the payload is validated. This helper enforces a
 * byte cap up front from `Content-Length` and again while consuming the stream,
 * so a chunked body (or a lying `Content-Length`) is stopped at the limit.
 */

export class RequestBodyTooLargeError extends Error {
  constructor(readonly maxBytes: number) {
    super(`Request body exceeds ${maxBytes} bytes`)
    this.name = 'RequestBodyTooLargeError'
  }
}

export class InvalidJsonBodyError extends Error {
  constructor(message = 'Request body is not valid JSON') {
    super(message)
    this.name = 'InvalidJsonBodyError'
  }
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function utf8Length(value: string): number {
  return encoder.encode(value).byteLength
}

function declaredLength(request: Request): number | null {
  const raw = request.headers?.get?.('content-length')
  if (!raw) return null
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

async function readBoundedText(request: Request, maxBytes: number): Promise<string> {
  const body = request.body

  if (!body) {
    // Test doubles and pre-buffered requests may not expose a stream.
    const text = await request.text()
    if (utf8Length(text) > maxBytes) throw new RequestBodyTooLargeError(maxBytes)
    return text
  }

  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue

      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined)
        throw new RequestBodyTooLargeError(maxBytes)
      }
      chunks.push(value)
    }
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // The stream may already be cancelled/locked by the error path.
    }
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return decoder.decode(merged)
}

/**
 * Read and parse a JSON body, rejecting anything larger than `maxBytes`.
 *
 * Throws `RequestBodyTooLargeError` (map to 413) or `InvalidJsonBodyError`
 * (map to 400). The parsed value is `unknown` on purpose: callers must validate
 * its shape before using it.
 */
export async function readBoundedJsonBody(
  request: Request,
  maxBytes: number,
): Promise<unknown> {
  const declared = declaredLength(request)
  if (declared !== null && declared > maxBytes) {
    throw new RequestBodyTooLargeError(maxBytes)
  }

  const text = await readBoundedText(request, maxBytes)
  if (text.trim().length === 0) {
    throw new InvalidJsonBodyError('Request body is empty')
  }

  try {
    return JSON.parse(text)
  } catch {
    throw new InvalidJsonBodyError()
  }
}
