import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The sitemap's corpus readers page `historical_texts` because PostgREST caps a
 * response at the project's max-rows setting. Two things must hold, and only a
 * fake client can prove them offline:
 *
 *  - every page is read, so a 10,440-row table yields 10,440 rows and not the
 *    first 1,000 (the shape of a silent 90 % truncation);
 *  - a failed page rejects instead of `return []`, because an empty list
 *    publishes a valid-looking sitemap missing a whole source. Measured
 *    2026-12-03: exactly that shape dropped the eight frequency URLs and made a
 *    29,148 `<loc>` render on a tree whose real count is 29,156.
 */
type Page = { data?: unknown[]; error?: { message: string } | null }

const state = vi.hoisted(() => ({
  pages: new Map<number, Page>(),
  ranges: [] as Array<[number, number]>,
  configured: true,
}))

function fakeClient() {
  return {
    from: () => {
      const builder: Record<string, unknown> = {}
      for (const method of ['select', 'not', 'or', 'eq', 'gt', 'order']) {
        builder[method] = () => builder
      }
      // `range` is the terminal call the readers await.
      builder.range = (from: number, to: number) => {
        state.ranges.push([from, to])
        const page = state.pages.get(from) ?? { data: [], error: null }
        return { then: (resolve: (value: Page) => void) => resolve(page) }
      }
      return builder
    },
  }
}

vi.mock('@/lib/seo/corpus-client', () => ({
  seoCorpusClient: () => (state.configured ? fakeClient() : null),
}))

import { libraryCorpusRoutes, librarySectionRoutes } from '@/lib/seo/sitemap-sources'

function sectionRow(chapter: number) {
  return {
    author: 'Thomas Aquinas',
    work_title: 'Summa Theologiae',
    book_number: 0,
    chapter_number: chapter,
    section_number: 0,
    updated_at: '2026-11-25T00:00:00.000Z',
  }
}

function workRow(index: number) {
  return { author: 'Augustine of Hippo', work_title: `Work ${index}`, updated_at: null }
}

describe('the sitemap corpus readers', () => {
  beforeEach(() => {
    state.pages.clear()
    state.ranges.length = 0
    state.configured = true
  })

  it('reads every page of historical_texts, not the PostgREST-capped first one', async () => {
    const firstPage = Array.from({ length: 1000 }, (_, index) => sectionRow(index + 1))
    state.pages.set(0, { data: firstPage })
    state.pages.set(1000, { data: [sectionRow(5001), sectionRow(5002)] })

    const routes = await librarySectionRoutes()

    expect(state.ranges).toEqual([
      [0, 999],
      [1000, 1999],
    ])
    expect(routes).toHaveLength(1002)
  })

  it('stops after a short page rather than asking for an empty one', async () => {
    state.pages.set(0, { data: [sectionRow(1), sectionRow(2), sectionRow(3)] })

    const routes = await librarySectionRoutes()

    expect(state.ranges).toEqual([[0, 999]])
    expect(routes).toHaveLength(3)
  })

  it('rejects when a later page fails instead of returning the pages it already read', async () => {
    state.pages.set(0, { data: Array.from({ length: 1000 }, (_, index) => sectionRow(index + 1)) })
    state.pages.set(1000, { error: { message: 'canceling statement due to statement timeout' } })

    await expect(librarySectionRoutes()).rejects.toThrow(
      /could not read historical_texts \(sections\): canceling statement/,
    )
  })

  it('rejects when the work/author read fails, because 121 URLs would vanish', async () => {
    state.pages.set(0, { error: { message: 'connection reset' } })

    await expect(libraryCorpusRoutes()).rejects.toThrow(
      /could not read historical_texts \(works\): connection reset/,
    )
  })

  it('reads both pages of the work/author read and counts each work and author once', async () => {
    state.pages.set(0, { data: Array.from({ length: 1000 }, (_, index) => workRow(index + 1)) })
    state.pages.set(1000, { data: [workRow(1001), workRow(1002)] })

    const routes = await libraryCorpusRoutes()

    expect(state.ranges).toEqual([
      [0, 999],
      [1000, 1999],
    ])
    // 1,002 works and one shared author.
    expect(routes).toHaveLength(1003)
  })

  it('still skips the corpus when Supabase is not configured, rather than throwing', async () => {
    // The early return is a development mode, not a read failure, so the
    // readers keep it. Pinned here so the loud-failure change does not take it.
    state.configured = false
    await expect(librarySectionRoutes()).resolves.toEqual([])
    await expect(libraryCorpusRoutes()).resolves.toEqual([])
    expect(state.ranges).toEqual([])
  })
})
