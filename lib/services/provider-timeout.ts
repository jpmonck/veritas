/**
 * One classification for "the provider never answered", shared by the two
 * long-form DeepSeek call sites (the sermon route and the commentary pipeline).
 *
 * A fetch with no signal is not a request: it is a wait. When the socket stalls
 * the invocation sits there until the platform kills it, and the reader sees the
 * generic "the connection keeps failing" with no cause and no retry. The idiom
 * is the one `lib/services/general-chat.ts` already uses — an explicit wall
 * budget passed to `AbortSignal.timeout()` into the provider call — so a stalled
 * turn fails at a time the handler chose, and the handler can still answer.
 *
 * The predicate is name-based on purpose. `AbortSignal.timeout()` rejects with a
 * `DOMException` named `TimeoutError`; some runtimes and fetch polyfills surface
 * the same abort as `AbortError`. Whether that object inherits from `Error` is a
 * runtime detail (Node's `DOMException` does, a browser's does not), so it is
 * not part of the test. A provider error, a 401 and a malformed body are none of
 * these names and must not be classified as a timeout.
 */
export function isProviderTimeout(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const name = (error as { name?: unknown }).name
  return name === 'TimeoutError' || name === 'AbortError'
}

/**
 * The signal handed to a provider fetch. The floor only guards against a caller
 * passing a nonsense budget; every real budget at the two sites is minutes.
 */
export function providerTimeoutSignal(timeoutMs: number): AbortSignal {
  return AbortSignal.timeout(Math.max(1_000, timeoutMs))
}

/**
 * The sentence a caller gets instead of a generic provider error. It names the
 * wall budget and says what was done, so a timeout is distinguishable from a
 * 401, an invalid JSON body and a normal answer that merely took a while.
 */
export function providerTimeoutMessage(label: string, timeoutMs: number): string {
  const seconds = Math.round(timeoutMs / 1_000)
  return `${label} timed out after ${seconds} seconds. The model did not answer in time, so the request was stopped rather than left waiting; nothing was generated. Please try again.`
}
