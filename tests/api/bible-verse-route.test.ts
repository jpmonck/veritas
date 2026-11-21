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
  options: [] as Array<{ skipPrimary?: boolean } | undefined>,
}))

// The route spends a durable quota before a per-verse chapter may fan out.
// Replacing the limiter keeps these tests offline and lets one test prove the
// refusal happens before any provider call.
const limitState = vi.hoisted(() => ({ allowed: true }))

vi.mock('@/lib/rate-limit/limiter', () => {
  const decision = () => ({
    allowed: limitState.allowed,
    limit: 30,
    remaining: limitState.allowed ? 1 : 0,
    resetAt: new Date('2026-01-01T00:00:00Z'),
    retryAfterSeconds: limitState.allowed ? 0 : 60,
    degraded: false,
  })
  return {
    consumePolicy: async () => decision(),
    consumeBuckets: async () => decision(),
    consumeGlobalBurst: () => decision(),
    consumeMemoryBucket: () => decision(),
  }
})

vi.mock('@/lib/services/bible-data-service', () => {
  class BibleDataService {
    async getVerseResult(
      reference: string,
      _version?: string,
      options?: { skipPrimary?: boolean },
    ): Promise<Outcome> {
      state.calls.push(reference)
      state.options.push(options)
      return state.results.get(reference) ?? { ok: false, reason: 'absent' }
    }

    async getVerse(): Promise<null> {
      return null
    }
  }

  return { BibleDataService }
})

vi.mock('@/lib/services/vulgate', () => ({
  fetchVulgateChapter: async () => [{ verse: 1, text: 'In principio erat Verbum' }],
  fetchVulgateVerse: async () => null,
  fetchVulgatePsalmChapter: async () => null,
}))

vi.mock('@/lib/services/public-domain-english', () => ({
  // Feed the one-document chapter read from the same table `serve()` fills, so
  // the NASB/CSB completeness cases still exercise the real route logic.
  fetchPublicDomainPsalmChapter: async (chapter: number) => {
    const { vulgatePsalmPlan, vulgatePsalmVerseSources } = await import(
      '@/lib/bible/vulgate-versification'
    )
    const plan = vulgatePsalmPlan(chapter, 'DRA')
    if (!plan) return null
    const anySource = plan.sources.some((range) => {
      for (let verse = range.verseFrom; verse <= range.verseTo; verse++) {
        if (state.results.has(`Psalms ${range.chapter}:${verse}`)) return true
      }
      return false
    })
    if (!anySource) return null
    const verses: Array<{ verse: number; text: string; sources: unknown[] }> = []
    const missing: number[] = []
    for (let verse = 1; verse <= plan.verseCount; verse++) {
      const sources = vulgatePsalmVerseSources(plan, verse) ?? []
      const parts = sources.map((source) =>
        state.results.get(`Psalms ${source.chapter}:${source.verse}`),
      )
      if (parts.length === 0 || parts.some((part) => !part?.ok)) {
        missing.push(verse)
        continue
      }
      verses.push({
        verse,
        text: parts.map((part) => (part!.ok ? part!.verse.text : '')).join(' '),
        sources,
      })
    }
    return {
      englishChapter: chapter,
      edition: 'DRA',
      verses,
      titles: [],
      missing,
      complete: missing.length === 0,
    }
  },
  fetchPublicDomainChapter: async (reference: string) => {
    const prefix = `${reference}:`
    const rows: Array<{ verse: number; text: string }> = []
    for (const [key, outcome] of state.results) {
      if (!key.startsWith(prefix) || !outcome.ok) continue
      rows.push({ verse: Number(key.slice(prefix.length)), text: outcome.verse.text })
    }
    return rows.length > 0 ? rows.sort((left, right) => left.verse - right.verse) : null
  },
}))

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
  state.options = []
  limitState.allowed = true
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

  it('does not re-ask the ESV provider once per verse after its chapter read failed', async () => {
    // Without ESV_API_KEY the direct chapter read has no text to serve. The
    // per-verse loop must ask for the fallback only; a repeated ESV attempt per
    // verse is how a 75-verse chapter became a 17-second request.
    serve('Matthew', 26, [1, 2], 'WEB')

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('Matthew 26', 'ESV'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.verses).toHaveLength(2)
    expect(state.options.length).toBeGreaterThan(0)
    for (const options of state.options) {
      expect(options).toEqual({ skipPrimary: true })
    }
  })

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

  it('refuses a per-verse chapter before touching a provider when quota is spent', async () => {
    // AIV is still assembled one verse at a time on this route. The refusal
    // must happen before the first model call, not after it.
    limitState.allowed = false

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('Psalms 119', 'AIV'))

    expect(response.status).toBe(429)
    expect(state.calls).toEqual([])
  })

  it('refuses an edition code it does not serve instead of fanning out a typo', async () => {
    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('John 1', 'KJ'))

    expect(response.status).toBe(400)
    expect(state.calls).toEqual([])
  })

  it('does not spend the fan-out quota on a one-call edition', async () => {
    // VUL is one helloao request per chapter. Even when the fan-out decision
    // would deny, a Latin chapter must still load.
    limitState.allowed = false

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('John 1', 'VUL'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.verses).toHaveLength(1)
    expect(body.version).toBe('VUL')
  })

  it('serves DRA Psalms 23 from Vulgate 22 and discloses both numbers', async () => {
    // Vulgate Psalm 22 is the Good Shepherd. Psalm 23 in the Vulgate is the
    // earth-is-the-Lord's psalm, which is exactly the text this test must not
    // see under the "Psalms 23" reference.
    serve('Psalms', 22, Array.from({ length: 6 }, (_, i) => i + 1), 'DRA')

    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('Psalms 23', 'DRA'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.reference).toBe('Psalms 23')
    expect(body.complete).toBe(true)
    expect(body.verses[0].text).toBe('DRA Psalms 22:1')
    expect(body.versification).toMatchObject({
      edition: 'DRA',
      englishChapter: 23,
      sourceChapters: [22],
      sourceLabel: '22',
      renumbered: true,
    })
  })

  it('refuses an unreadable DRA psalm instead of falling back to the English chapter', async () => {
    const { POST } = await loadRoute()
    const response = await POST(chapterRequest('Psalms 23', 'DRA'))
    const body = await response.json()

    // No `Psalms 22` rows were served, so the Vulgate chapter cannot be read.
    // The route must refuse, not return the provider's chapter 23 (the
    // earth-is-the-Lord's psalm) under the "Psalms 23" reference.
    expect(response.status).toBe(503)
    expect(body.success).toBe(false)
    expect(body.error).toContain('Psalms 23')
    expect(body.verses).toBeUndefined()
  })
})
