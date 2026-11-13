/**
 * Bounded-concurrency `map`.
 *
 * `Promise.all(items.map(fn))` fires every call at once. That is the right
 * default, but not for rate-limited providers: the ESV API allows 1,000
 * requests per hour and answers a burst of 21 parallel verse fetches with 429s,
 * which the caller's `.catch(() => null)` then silently converts into missing
 * data. Chunking through a small worker pool keeps the parallelism (so latency
 * stays near one round trip) without the burst.
 *
 * Order is preserved and every item is settled before this resolves. A rejection
 * propagates only after in-flight work drains, so no orphaned promise outlives
 * the call.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (items.length === 0) return []

  const width = Math.max(1, Math.min(Math.trunc(limit) || 1, items.length))
  const results = new Array<R>(items.length)
  let next = 0
  let failure: unknown

  const worker = async (): Promise<void> => {
    while (!failure) {
      const index = next++
      if (index >= items.length) return
      try {
        results[index] = await fn(items[index], index)
      } catch (error) {
        // Record the first failure and stop scheduling. In-flight calls are
        // allowed to settle, but a failing provider must not be hammered with
        // the rest of the queue.
        failure ??= error
      }
    }
  }

  // `Promise.all` would reject the moment one worker fails, returning while
  // the others are still calling the provider. Awaiting the workers first
  // means the error surfaces with no work still outstanding.
  await Promise.all(Array.from({ length: width }, () => worker()))
  if (failure) throw failure

  return results
}
