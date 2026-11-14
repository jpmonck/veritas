/**
 * WEB and KJV must be one provider call for a whole chapter. The old
 * bible-api.com path made one call per verse, and on 2026-11-14 that provider
 * answered 429 to everything, so this module is now the reader's source for
 * both editions.
 *
 * These tests use an injected `fetchImpl`: no network, and the exact URL and
 * call count are observable.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  fetchPublicDomainChapter,
  fetchPublicDomainVerse,
  helloaoVerseText,
} from '@/lib/services/public-domain-english'

function payload(verses: Array<{ verse: number; content: unknown[] }>) {
  return {
    translation: { id: 'ENGWEBP' },
    chapter: {
      content: [
        { type: 'heading', content: ['The Word'] },
        ...verses.map((verse) => ({ type: 'verse', number: verse.verse, content: verse.content })),
      ],
    },
  }
}

function fakeFetch(body: unknown, status = 200) {
  return vi.fn(async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    }),
  ) as unknown as typeof fetch & { mock: { calls: unknown[][] } }
}

describe('helloaoVerseText', () => {
  it('joins text runs, collapses whitespace and drops footnotes', () => {
    expect(
      helloaoVerseText([
        'He was changed',
        { noteId: 50 },
        'before them.',
        { text: '  His face shone  ' },
      ]),
    ).toBe('He was changed before them. His face shone')
  })

  it('returns an empty string for no content', () => {
    expect(helloaoVerseText(undefined)).toBe('')
  })
})

describe('fetchPublicDomainChapter', () => {
  it('uses the WEB document and makes exactly one request for a chapter', async () => {
    const fetchImpl = fakeFetch(
      payload([
        { verse: 2, content: ['Second.'] },
        { verse: 1, content: ['First.'] },
      ]),
    )

    const verses = await fetchPublicDomainChapter('John 1', 'WEB', { fetchImpl })

    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/ENGWEBP/JHN/1.json',
    )
    // Sorted, with headings ignored.
    expect(verses).toEqual([
      { verse: 1, text: 'First.' },
      { verse: 2, text: 'Second.' },
    ])
  })

  it('uses the KJV document', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['In the beginning.'] }]))
    await fetchPublicDomainChapter('Genesis 1', 'KJV', { fetchImpl })
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/eng_kjv/GEN/1.json',
    )
  })

  it('reads a verse reference as one chapter call', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['Text.'] }]))
    await fetchPublicDomainChapter('John 1:1', 'WEB', { fetchImpl })
    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(String(fetchImpl.mock.calls[0][0])).toContain('/JHN/1.json')
  })

  it('returns null on a provider error instead of an empty chapter', async () => {
    const fetchImpl = fakeFetch({ error: 'Retry later' }, 429)
    expect(await fetchPublicDomainChapter('John 1', 'WEB', { fetchImpl })).toBeNull()
  })

  it('returns null for an unknown book without calling the provider', async () => {
    const fetchImpl = fakeFetch({})
    expect(await fetchPublicDomainChapter('Hezekiah 1', 'WEB', { fetchImpl })).toBeNull()
    expect(fetchImpl.mock.calls).toHaveLength(0)
  })
})

describe('fetchPublicDomainVerse', () => {
  it('picks the verse out of the same single chapter document', async () => {
    const fetchImpl = fakeFetch(
      payload([
        { verse: 1, content: ['First.'] },
        { verse: 2, content: ['Second.'] },
      ]),
    )
    const verse = await fetchPublicDomainVerse('John 1:2', 'KJV', { fetchImpl })
    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(verse).toEqual({ reference: 'John 1:2', text: 'Second.', version: 'KJV' })
  })

  it('returns null for a verse the document does not contain', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['First.'] }]))
    expect(await fetchPublicDomainVerse('John 1:2', 'WEB', { fetchImpl })).toBeNull()
  })
})
