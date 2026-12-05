/**
 * A bounded memo for pure string folds.
 *
 * `soundKey` and `foldTransliteration` are pure functions of one short string,
 * and a ranking pass asks for the same stored spellings on every row of every
 * query. Their cache is the same shape: a `Map` capped at a fixed size, with
 * insertion-order eviction, and an over-long input folded but never held.
 *
 * Two properties are load-bearing and live here rather than in a caller:
 *
 *   · A miss past the cap still returns the computed value. The cap only
 *     decides what is remembered, never what is answered.
 *   · Nothing is evicted by time and nothing is invalidated. A pure fold never
 *     changes its answer, so a hit is always the value a miss would compute.
 */

export interface StringMemo {
  /** The folded value, computed once per distinct input. */
  fold(value: string): string
  /** Test/diagnostic view of what is held. */
  size(): number
  /** Drop every entry. Exported for tests and operational resets. */
  clear(): void
}

export function createStringMemo(options: {
  limit: number
  maxLength: number
  compute: (value: string) => string
}): StringMemo {
  const { limit, maxLength, compute } = options
  const cache = new Map<string, string>()

  return {
    fold(value: string): string {
      const cached = cache.get(value)
      if (cached !== undefined) return cached

      const folded = compute(value)
      if (value.length <= maxLength) {
        if (cache.size >= limit) {
          const oldest = cache.keys().next()
          if (!oldest.done) cache.delete(oldest.value)
        }
        cache.set(value, folded)
      }
      return folded
    },
    size(): number {
      return cache.size
    },
    clear(): void {
      cache.clear()
    },
  }
}
