import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/lexicon/word/route'
import type { CrossLanguageSearch } from '@/lib/services/lexicon-cross-language'
import type { LexiconEntry } from '@/lib/services/lexicon-catalog'

/**
 * `GET /api/lexicon/word` is the one request `/search` makes for a typed word.
 *
 * The cross-language read is the browser's own service; these tests stub it so
 * the route's contract is pinned without Supabase: one word is looked up with
 * the browser's default preference and a three-match cap, a phrase makes no
 * read at all, and a read failure is not returned as an empty success.
 */

const across = vi.hoisted(() => vi.fn())

vi.mock('@/lib/services/lexicon-cross-language', () => ({
  searchLexiconAcrossLanguages: across,
}))

function latin(): LexiconEntry {
  return {
    language: 'latin',
    strongsNumber: 'L11326',
    lemma: 'laudem',
    transliteration: 'laudem',
    phonetic: '',
    definition: '',
    partOfSpeech: 'noun',
    frequency: 45,
    semanticDomain: [],
    curated: false,
    latin: {
      form: 'laudem',
      readings: [
        {
          lemma: 'laus',
          partOfSpeech: 'noun',
          gloss: 'praise, glory',
          parse: 'accusative singular feminine',
          via: 'direct',
        },
      ],
      source: "Whitaker's Words",
      attribution: 'Public domain',
      licence: 'Public domain',
      sourceUrl: 'https://example.invalid',
    },
  }
}

function foundLatin(): CrossLanguageSearch {
  return {
    groups: [
      { language: 'greek', words: [] },
      { language: 'hebrew', words: [] },
      { language: 'aramaic', words: [] },
      { language: 'latin', words: [latin()] },
    ],
    searched: ['greek', 'hebrew', 'aramaic', 'latin'],
    failed: [],
    crossLanguage: true,
    otherLimit: 10,
  }
}

function request(query: string) {
  return GET(new NextRequest(`http://localhost/api/lexicon/word?q=${encodeURIComponent(query)}`))
}

beforeEach(() => {
  across.mockReset()
})

describe('a single typed word', () => {
  it('is looked up with the browser default and the pointer cap', async () => {
    across.mockResolvedValue(foundLatin())

    const response = await request('Laudem')
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.singleToken).toBe(true)
    expect(across).toHaveBeenCalledWith({ preferred: 'greek', q: 'Laudem', limit: 3 })
    expect(body.matches).toHaveLength(1)
    expect(body.matches[0]).toMatchObject({
      language: 'latin',
      strongsNumber: 'L11326',
      lemma: 'laudem',
      curated: false,
    })
    expect(body.matches[0].latin.gloss).toBe('praise, glory')
  })
})

describe('anything that is not one word', () => {
  it('makes no lexicon read and returns no matches', async () => {
    const response = await request('the good shepherd')
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.singleToken).toBe(false)
    expect(body.matches).toEqual([])
    expect(across).not.toHaveBeenCalled()
  })
})

describe('a failed read', () => {
  it('returns an error rather than an empty success', async () => {
    across.mockResolvedValue({
      groups: [{ language: 'greek', words: [] }],
      searched: ['greek'],
      failed: ['greek'],
      crossLanguage: false,
      otherLimit: 10,
      error: 'Supabase is not configured',
    } satisfies CrossLanguageSearch)

    const response = await request('love')
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body.success).toBe(false)
    expect(body.error).toBe('Supabase is not configured')
    expect(body.matches).toEqual([])
  })
})
