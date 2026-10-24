/**
 * Route-level regressions for chapter completeness in
 * `app/api/bible/verse/route.ts`.
 *
 * Defect: for ESV/NASB/CSB the expected verse count was not applied, so a
 * provider that withheld a contiguous tail of two or more verses read as the
 * end of the chapter and the response said `complete: true`.
 *
 * Everything here is offline. `BibleDataService` is replaced with a recording
 * fake, and the ESV direct-chapter path is disabled by clearing its API key so
 * the verse-by-verse loop is exercised.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Outcome =
  | { ok: true; verse: { text: string; version: string } }
  | { ok: false; reason: 'absent' | 'transient' }

const state = vi.hoisted(() => ({
  results: new Map<string, Outcome>(),
  calls: [] as string[],
}))

vi.mock('@/lib/services/bible-data-service', () => {
  class BibleDataService {
    async getVerseResult(reference: string): Promise<Outcome> {
      state.calls.push(reference)
      return state.results.get(reference) ?? { ok: false, reason: 'absent' }
    }

    async getVerse(): Promise<null> {
      return null
    }
  }

  return { BibleDataService }
})

type RouteModule = typeof import('@/app/api/bible/verse/route')

async function loadRoute(): Promise<RouteModule> {
  vi.resetModules()
  return import('@/app/api/bible/verse/route')
}

function chapterRequest(reference: string, version: string): NextRequest {
  return {
    json: async () => ({ reference, version }),
    nextUrl: { searchParams: new URLSearchParams() },
  } as unknown as NextRequest
}

/** Verse numbers are the source of truth; the text only has to be usable. */
function serve(book: string, chapter: number, verses: Iterable<number>, version: string): void {
  for (const verse of verses) {
    state.results.set(`${book} ${chapter}:${verse}`, {
      ok: true,
      verse: { text: `${version} ${book} ${chapter}:${verse}`, version },
    })
  }
}

beforeEach(() => {
  state.results.clear()
  state.calls = []
  // Force the verse-by-verse loop: the direct ESV chapter path would otherwise
  // hit the network when a developer has ESV_API_KEY in their shell.
  delete process.env.ESV_API_KEY
})

describe('POST /api/bible/verse chapter completeness', () => {
  it.each(['ESV', 'NASB', 'CSB'])(
    'does not call a %s chapter complete when a contiguous tail is withheld',
    async (version) => {
      // John 17 has 26 verses in English Protestant numbering. The provider
      // serves 24 and then answers "no such verse" for the last two. Without a
      // known expected end the old loop treated that as the end of the chapter.
      serve('John', 17, Array.from({ length: 24 }, (_, i) => i + 1), version)

      const { POST } = await loadRoute()
      const response = await POST(chapterRequest('John 17', version))
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.complete).toBe(false)
      expect(body.missing).toEqual([25, 26])
      expect(body.expectedVerses).toBe(26)
      expect(body.verses).toHaveLength(24)
    },
  )

  it('skips an ESV critical-text omission instead of reporting it missing', async () => {
    // The ESV prints Matthew 17:1-20 and 17:22-27; verse 21 is a footnote.
    serve(
      'Matthew',
      17,
      [...Array.from({ length: 20 }, (_, i) => i + 1), ...Array.from({ length: 6 }, (_, i) => i + 22)],
      'ESV',
    )

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('Matthew 17', 'ESV'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.complete).toBe(true)
    expect(body.missing).toEqual([])
    expect(body.verses).toHaveLength(26)
  })

  it('uses the ESV 3 John count, not the WEB count', async () => {
    // 3 John has 15 verses in the ESV and 14 in WEB. Stopping at 14 would drop
    // the peace greeting and still call the chapter complete.
    serve('3 John', 1, Array.from({ length: 15 }, (_, i) => i + 1), 'ESV')

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('3 John 1', 'ESV'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.complete).toBe(true)
    expect(body.expectedVerses).toBe(15)
    expect(body.verses).toHaveLength(15)
    expect(state.calls).not.toContain('3 John 1:16')
  })
})
