import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * `/sitemap.xml` derives the eight `/lexicon/frequency` URLs from
 * `loadLexiconIndex`, which is cached through `unstable_cache`. That function
 * needs Next's incremental cache and throws `Invariant: incrementalCache
 * missing` when it is rendered outside a build — a measurement script, a test,
 * a static export. Measured 2026-12-03: the throw was swallowed by the sitemap,
 * eight URLs disappeared and the render reported 29,148 instead of 29,156.
 *
 * The fallback must compute the same list uncached, and must not swallow real
 * read errors, which are the ones a page has to surface.
 */
const state = vi.hoisted(() => ({
  cacheError: 'Invariant: incrementalCache missing in unstable_cache async function readIndex(limit){…}',
}))

vi.mock('next/cache', () => ({
  unstable_cache: () => async () => {
    throw new Error(state.cacheError)
  },
}))

vi.mock('@/lib/seo/corpus-client', () => ({
  seoCorpusClient: () => ({
    from: (table: string) => {
      const rows =
        table === 'greek_words'
          ? [{ strongs_number: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: 'word', frequency: 330 }]
          : table === 'aramaic_words'
            ? [{ strongs_number: 'H1005', lemma: 'בַּיִת', transliteration: 'bayit', definition: 'house', frequency: 40 }]
            : [{ strongs_number: 'H430', lemma: 'אֱלֹהִים', transliteration: 'elohim', definition: 'God', frequency: 2600 }]
      const builder: Record<string, unknown> = {}
      for (const method of ['select', 'gt', 'order']) builder[method] = () => builder
      builder.limit = () => ({ then: (resolve: (value: unknown) => void) => resolve({ data: rows, error: null }) })
      return builder
    },
  }),
}))

import { loadLexiconIndex } from '@/lib/seo/lexicon-index'

describe('loadLexiconIndex without a Next data cache', () => {
  beforeEach(() => {
    state.cacheError = 'Invariant: incrementalCache missing in unstable_cache async function readIndex(limit){…}'
  })

  it('computes the list uncached instead of losing every frequency URL', async () => {
    const groups = await loadLexiconIndex(500)

    expect(groups.map((group) => group.language)).toEqual(['hebrew', 'greek', 'aramaic', 'latin'])
    expect(groups.find((group) => group.language === 'greek')?.entries[0]?.strongsNumber).toBe('G3056')
  })

  it('still propagates a real read error', async () => {
    state.cacheError = 'postgrest: connection refused'

    await expect(loadLexiconIndex(500)).rejects.toThrow('postgrest: connection refused')
  })
})
