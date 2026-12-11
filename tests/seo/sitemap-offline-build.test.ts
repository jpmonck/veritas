import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The offline-build escape hatch, and the production contract it must not
 * weaken.
 *
 * `/sitemap.xml` is an ISR route, so `npm run build` prerenders it and reads the
 * corpus. In production a failed source read must throw: a short document must
 * never be published (AGENTS.md, "sitemap determinism"). CI's build job has an
 * unreachable Supabase by design and its artifact is discarded, so it sets
 * `SITEMAP_OFFLINE_BUILD=1` to turn that throw into a loud omission.
 *
 * These tests pin both halves. The fake client always fails the way an offline
 * build does, so the difference between `rejects` and `resolves` is exactly the
 * flag.
 */
vi.mock('next/cache', () => ({
  // `lexiconBrowsePaths` reads through `unstable_cache`; a passthrough keeps the
  // test on the read-failure path instead of Next's missing-data-cache error.
  unstable_cache: (fn: (...args: never[]) => unknown) => fn,
}))

vi.mock('@/lib/seo/corpus-client', () => ({
  seoCorpusClient: () => {
    const builder: Record<string, unknown> = {}
    for (const method of ['select', 'not', 'or', 'eq', 'gt', 'order']) {
      builder[method] = () => builder
    }
    const page = { data: null, error: { message: 'TypeError: fetch failed' } }
    const terminal = () => ({ then: (resolve: (value: unknown) => void) => resolve(page) })
    builder.range = terminal
    builder.limit = terminal
    return { from: () => builder }
  },
}))

import { lexiconBrowsePaths } from '@/lib/seo/lexicon-ranges'
import {
  lexiconRoutes,
  libraryCorpusRoutes,
  librarySectionRoutes,
} from '@/lib/seo/sitemap-sources'

const FLAG = 'SITEMAP_OFFLINE_BUILD'

describe('the sitemap offline-build escape hatch', () => {
  beforeEach(() => {
    delete process.env[FLAG]
  })

  afterEach(() => {
    delete process.env[FLAG]
    vi.restoreAllMocks()
  })

  it('throws on a failed read when the flag is unset, so production stays complete', async () => {
    await expect(libraryCorpusRoutes()).rejects.toThrow(
      /could not read historical_texts \(works\): TypeError: fetch failed/,
    )
    await expect(librarySectionRoutes()).rejects.toThrow(
      /could not read historical_texts \(sections\): TypeError: fetch failed/,
    )
    await expect(lexiconRoutes()).rejects.toThrow(
      /could not read greek_words: TypeError: fetch failed/,
    )
    await expect(lexiconBrowsePaths()).rejects.toThrow(
      /could not read the hebrew lexicon ids/,
    )
  })

  it('does not accept a truthy value other than 1', async () => {
    process.env[FLAG] = 'true'
    await expect(libraryCorpusRoutes()).rejects.toThrow(/could not read historical_texts/)
  })

  it('omits unreadable sources and logs loudly when the flag is 1', async () => {
    process.env[FLAG] = '1'
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(libraryCorpusRoutes()).resolves.toEqual([])
    await expect(librarySectionRoutes()).resolves.toEqual([])

    const browse = await lexiconBrowsePaths()
    // The local Latin set still contributes its windows; the two DB languages
    // keep their hub (always emitted) but contribute no window URLs, so the
    // sitemap does not advertise ranges the failed read could not build.
    expect(browse).toContain('/lexicon/latin')
    expect(browse).toContain('/lexicon/hebrew')
    expect(browse).toContain('/lexicon/greek')
    expect(browse.some((path) => /^\/lexicon\/hebrew\/\d+$/.test(path))).toBe(false)
    expect(browse.some((path) => /^\/lexicon\/greek\/\d+$/.test(path))).toBe(false)

    const lexicon = await lexiconRoutes()
    expect(lexicon.length).toBeGreaterThan(0)
    expect(lexicon.every((route) => route.path.startsWith('/lexicon/L'))).toBe(true)

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Sitemap: OFFLINE BUILD'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('must never be set in production'),
    )
  })
})
