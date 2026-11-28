/**
 * A chapter read goes through the memoised helloao document.
 *
 * Defect (measured 2026-11-28): `fetchPublicDomainVerse` requires a `:verse`
 * suffix, so `getVerse('John 1', 'KJV')` returned null without a request and
 * `buildStudyPacket` fell through to bible-api.com, which has no memo. Two
 * turns about John 1 therefore read the chapter twice. `getChapter` is the
 * path the study packet now uses; these tests stub the network and count
 * requests.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { clearPublicDomainChapterCache } from '@/lib/services/public-domain-english'

function payload(verses: Array<{ verse: number; text: string }>) {
  return {
    chapter: {
      content: [
        { type: 'heading', content: ['The Word'] },
        ...verses.map((verse) => ({ type: 'verse', number: verse.verse, content: [verse.text] })),
      ],
    },
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

interface Fake {
  fetch: typeof fetch
  calls: string[]
}

function fakeFetch(handler: (url: string) => Response | Promise<Response>): Fake {
  const calls: string[] = []
  const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    calls.push(url)
    return handler(url)
  }) as unknown as typeof fetch
  return { fetch: fetchImpl, calls }
}

const services: BibleDataService[] = []

function service(): BibleDataService {
  const created = new BibleDataService()
  services.push(created)
  return created
}

beforeEach(() => {
  clearPublicDomainChapterCache()
})

afterEach(() => {
  vi.unstubAllGlobals()
  for (const created of services.splice(0)) {
    clearInterval((created as unknown as { cleanupInterval?: NodeJS.Timeout }).cleanupInterval)
  }
})

describe('getChapter reads the memoised public-domain document', () => {
  it('makes one helloao request for two KJV reads and sorts the verses', async () => {
    const fake = fakeFetch(() =>
      json(
        payload([
          { verse: 2, text: 'Second.' },
          { verse: 1, text: 'First.' },
        ]),
      ),
    )
    vi.stubGlobal('fetch', fake.fetch)
    const bible = service()

    const first = await bible.getChapter('John 1', 'KJV')
    const second = await bible.getChapter('John 1', 'KJV')

    expect(fake.calls).toEqual(['https://bible.helloao.org/api/eng_kjv/JHN/1.json'])
    expect(first).toEqual([
      { verse: 1, text: 'First.' },
      { verse: 2, text: 'Second.' },
    ])
    expect(second).toEqual(first)
  })

  it('returns the same verse text the verse-by-verse reads return', async () => {
    const fake = fakeFetch(() =>
      json(
        payload([
          { verse: 1, text: 'First.' },
          { verse: 2, text: 'Second.' },
          { verse: 3, text: 'Third.' },
        ]),
      ),
    )
    vi.stubGlobal('fetch', fake.fetch)
    const bible = service()

    const chapter = await bible.getChapter('John 1', 'WEB')
    const verses: string[] = []
    for (let verse = 1; verse <= 3; verse++) {
      const one = await bible.getVerse(`John 1:${verse}`, 'WEB')
      verses.push(`${one!.reference} ${one!.text}`)
    }

    expect(chapter!.map(({ verse, text }) => `John 1:${verse} ${text}`)).toEqual(verses)
    // The chapter read plus three verse reads share one document.
    expect(fake.calls).toHaveLength(1)
  })

  it('serves NASB from the WEB document', async () => {
    const fake = fakeFetch(() => json(payload([{ verse: 1, text: 'First.' }])))
    vi.stubGlobal('fetch', fake.fetch)

    const chapter = await service().getChapter('John 1', 'NASB')

    expect(fake.calls[0]).toBe('https://bible.helloao.org/api/ENGWEBP/JHN/1.json')
    expect(chapter).toEqual([{ verse: 1, text: 'First.' }])
  })

  it('uses the Douay-Rheims document for DRA', async () => {
    const fake = fakeFetch(() => json(payload([{ verse: 1, text: 'In the beginning.' }])))
    vi.stubGlobal('fetch', fake.fetch)

    const chapter = await service().getChapter('John 1', 'DRA')

    expect(fake.calls[0]).toBe('https://bible.helloao.org/api/eng_dra/JHN/1.json')
    expect(chapter).toEqual([{ verse: 1, text: 'In the beginning.' }])
  })

  it('does not send a range or a verse through the single-chapter fetcher', async () => {
    const fake = fakeFetch((url) => {
      if (url.includes('helloao')) return json(payload([{ verse: 1, text: 'First.' }]))
      return json({ error: 'no range' }, 404)
    })
    vi.stubGlobal('fetch', fake.fetch)

    const bible = service()
    expect(await bible.getChapter('John 1-3', 'KJV')).toBeNull()
    expect(await bible.getChapter('John 1,3', 'KJV')).toBeNull()
    expect(await bible.getChapter('John 1:1', 'KJV')).toBeNull()
    expect(fake.calls).toHaveLength(0)
  })

  it('leaves editions without a helloao document to their own chain', async () => {
    const fake = fakeFetch(() => json({}, 500))
    vi.stubGlobal('fetch', fake.fetch)

    expect(await service().getChapter('John 1', 'ESV')).toBeNull()
    expect(await service().getChapter('John 1', 'VUL')).toBeNull()
    expect(fake.calls).toHaveLength(0)
  })

  it('still serves the chapter from bible-api when helloao fails', async () => {
    const fake = fakeFetch((url) => {
      if (url.includes('helloao')) return json({ error: 'Retry later' }, 500)
      return json({ reference: 'John 1', text: 'Legacy chapter text.' })
    })
    vi.stubGlobal('fetch', fake.fetch)

    const bible = service()
    // The chapter document miss is not the end of the read: the study packet's
    // `getVerse` step still has its own provider chain.
    expect(await bible.getChapter('John 1', 'KJV')).toBeNull()
    const verse = await bible.getVerse('John 1', 'KJV')

    expect(verse?.text).toBe('Legacy chapter text.')
    expect(verse?.version).toBe('KJV')
    expect(fake.calls[0]).toContain('helloao')
    expect(fake.calls[1]).toContain('bible-api.com')
  })
})
