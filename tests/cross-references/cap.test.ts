/**
 * The cap is not just a LIMIT: it has to say what it dropped, and it has to
 * know whether the ranking saw the whole corpus or only a window.
 *
 * These tests pin both numbers. The fake PostgREST returns `count` as the
 * filtered total before the limit, like `Prefer: count=exact` does, so a
 * service that confused the page size with the corpus would fail here.
 */
import { describe, expect, it } from 'vitest'
import { LexicalCrossReferenceService } from '@/lib/services/lexical-cross-references'
import { FakeSupabase } from './fake-supabase'
import { hebrewVerses, hebrewWord } from './fixtures'

function client(occurrences: ReturnType<typeof hebrewVerses>) {
  return new FakeSupabase({
    hebrew_words: [hebrewWord('H7225', { frequency: 51 })],
    hebrew_occurrences: occurrences,
  })
}

describe('lexical cross-reference cap', () => {
  it('returns the limit, reports the total, and calls the whole corpus ranked', async () => {
    const fake = client(hebrewVerses('Psalms', 119, 120, 'h-H7225'))
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['H7225'], limit: 50 })

    expect(result.status).toBe('ok')
    expect(result.verses).toHaveLength(50)
    expect(result.cap).toMatchObject({
      requestedLimit: 50,
      effectiveLimit: 50,
      returnedVerses: 50,
      candidateVerses: 120,
      candidateOccurrences: 120,
      candidateWindow: 400,
      totalOccurrences: 120,
      completeCandidateSet: true,
      truncated: true,
    })
    expect(result.cap.message).toContain('Showing 50 of 120 verses')
    expect(result.cap.message).toContain('the whole 120-token corpus')
    expect(result.cap.message).toContain('50-verse limit')
  })

  it('does not claim a corpus-wide ranking when the window cut the corpus off', async () => {
    const fake = client(hebrewVerses('Psalms', 119, 5_000, 'h-H7225'))
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['H7225'], limit: 50 })

    expect(result.cap).toMatchObject({
      candidateWindow: 400,
      candidateOccurrences: 400,
      totalOccurrences: 5_000,
      completeCandidateSet: false,
      truncated: true,
    })
    expect(result.cap.message).toContain('5,000 tokens')
    expect(result.cap.message).toContain('first 400 tokens')
    expect(result.cap.message).toContain('ranked window')
    expect(result.cap.message).toContain('not a corpus-wide top 50')
    expect(result.cap.message).toContain('Pass `book`')
  })

  it('reports nothing capped when the result fits', async () => {
    const fake = client(hebrewVerses('Psalms', 119, 10, 'h-H7225'))
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['H7225'], limit: 50 })

    expect(result.verses).toHaveLength(10)
    expect(result.cap.truncated).toBe(false)
    expect(result.cap.completeCandidateSet).toBe(true)
    expect(result.cap.message).toBeNull()
  })

  it('clamps the limit to 1..100 and reports the effective limit', async () => {
    const fake = client(hebrewVerses('Psalms', 119, 250, 'h-H7225'))
    const service = new LexicalCrossReferenceService({ client: fake })

    const high = await service.lookup({ strongsNumbers: ['H7225'], limit: 1_000 })
    expect(high.cap.effectiveLimit).toBe(100)
    expect(high.verses).toHaveLength(100)

    const low = await service.lookup({ strongsNumbers: ['H7225'], limit: 0 })
    expect(low.cap.effectiveLimit).toBe(1)
    expect(low.verses).toHaveLength(1)
  })

  it('counts with count=exact and filters the window by book when asked', async () => {
    const fake = client([
      ...hebrewVerses('Psalms', 119, 5, 'h-H7225'),
      ...hebrewVerses('Genesis', 1, 3, 'h-H7225'),
    ])
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({
      strongsNumbers: ['H7225'],
      language: 'hebrew',
      book: 'Genesis',
    })

    const occurrenceQuery = fake.queries.find((query) => query.table === 'hebrew_occurrences')
    expect(occurrenceQuery?.countRequested).toBe(true)
    expect(occurrenceQuery?.filters).toContainEqual({
      op: 'eq',
      column: 'book',
      values: ['Genesis'],
    })
    expect(result.cap.totalOccurrences).toBe(3)
  })

  it('serves an identical request from the TTL cache without querying again', async () => {
    let clock = 1_000_000
    const fake = client(hebrewVerses('Psalms', 119, 10, 'h-H7225'))
    const service = new LexicalCrossReferenceService({ client: fake, now: () => clock })

    const first = await service.lookup({ strongsNumbers: ['H7225'], limit: 10 })
    expect(first.meta.cached).toBe(false)
    const queriesAfterFirst = fake.queries.length

    const second = await service.lookup({ strongsNumbers: ['H7225'], limit: 10 })
    expect(second.meta.cached).toBe(true)
    expect(fake.queries.length).toBe(queriesAfterFirst)

    // The TTL is 30 minutes; a fresh request after that must not be served from
    // the old cache entry.
    clock += 30 * 60 * 1_000 + 1
    const third = await service.lookup({ strongsNumbers: ['H7225'], limit: 10 })
    expect(third.meta.cached).toBe(false)
    expect(fake.queries.length).toBeGreaterThan(queriesAfterFirst)
  })
})
