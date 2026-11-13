/**
 * Route boundary for GET /api/research/lexical-cross-references.
 *
 * Supabase is mocked at the module boundary, so the real route, the real
 * service and the real ranking run against `FakeSupabase`. Nothing here touches
 * the network.
 */
import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ client: null as unknown }))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => state.client,
}))

import { GET } from '@/app/api/research/lexical-cross-references/route'
import * as routeModule from '@/app/api/research/lexical-cross-references/route'
import {
  LEXICAL_CROSS_REFERENCE_PATH,
  LEXICAL_CROSS_REFERENCE_POLICY,
  isLexicalCrossReferenceRequest,
} from '@/app/api/research/lexical-cross-references/policy'
import { lexicalCrossReferenceService } from '@/lib/services/lexical-cross-references'
import { FakeSupabase } from './fake-supabase'
import { hebrewOccurrence, hebrewVerses, hebrewWord } from './fixtures'

const fake = new FakeSupabase()
state.client = fake

function request(query = ''): NextRequest {
  const url = new URL(`http://localhost${LEXICAL_CROSS_REFERENCE_PATH}${query}`)
  return {
    method: 'GET',
    url: url.toString(),
    nextUrl: url,
  } as unknown as NextRequest
}

function seedDefault(): void {
  fake.reset({
    hebrew_words: [hebrewWord('H7225')],
    hebrew_occurrences: hebrewVerses('Psalms', 119, 3, 'h-H7225'),
  })
}

beforeEach(() => {
  fake.reset()
  // The route uses the module-level singleton; without this its TTL cache would
  // leak a previous test's corpus into the next one.
  lexicalCrossReferenceService.clearCache()
})

describe('GET /api/research/lexical-cross-references', () => {
  it('returns ranked verses with a public cache header', async () => {
    seedDefault()

    const response = await GET(request('?strongs=H7225&limit=2'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toContain('s-maxage')
    expect(body.success).toBe(true)
    expect(body.status).toBe('ok')
    expect(body.verses).toHaveLength(2)
    expect(body.cap.returnedVerses).toBe(2)
    expect(body.cap.totalOccurrences).toBe(3)
  })

  it('rejects a mixed Greek/Hebrew request before querying anything', async () => {
    seedDefault()

    const response = await GET(request('?strongs=G3056,H7225'))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.success).toBe(false)
    expect(body.error).toContain('separate namespaces')
    expect(fake.queries).toHaveLength(0)
  })

  it('rejects the reference+position axis without an explicit language', async () => {
    seedDefault()

    const response = await GET(request('?reference=Genesis%201:1&position=3'))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toContain('explicit language')
  })

  it('rejects an out-of-range limit instead of silently clamping at the edge', async () => {
    seedDefault()

    const response = await GET(request('?strongs=H7225&limit=0'))
    expect(response.status).toBe(400)
  })

  it('maps occurrence_not_linked to 200: the search ran and the answer is "never linked"', async () => {
    fake.reset({
      hebrew_words: [hebrewWord('H7225')],
      hebrew_occurrences: [
        hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225'),
        hebrewOccurrence('Genesis', 1, 1, 3, null),
      ],
    })

    const response = await GET(request('?reference=Genesis%201:1&language=hebrew&position=3'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.status).toBe('occurrence_not_linked')
    expect(body.reason).toBe('hebrew_occurrence_without_link')
    expect(body.verses).toEqual([])
  })

  it('maps word_not_in_lexicon to 404 and does not cache the miss', async () => {
    fake.reset({ hebrew_words: [], hebrew_occurrences: [] })

    const response = await GET(request('?strongs=H9999&language=hebrew'))
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body.status).toBe('word_not_in_lexicon')
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })

  it('maps occurrence_not_found to 404', async () => {
    seedDefault()

    const response = await GET(request('?reference=Genesis%201:1&language=hebrew&position=9'))
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body.status).toBe('occurrence_not_found')
  })

  it('returns 503 instead of an empty 200 when the corpus is unavailable', async () => {
    seedDefault()
    fake.errors.hebrew_occurrences = 'connection reset by peer'

    const response = await GET(request('?strongs=H7225'))
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body.success).toBe(false)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })

  it('exports GET and nothing that would accept a write', () => {
    expect(typeof GET).toBe('function')
    const exported = routeModule as unknown as Record<string, unknown>
    expect(exported.POST).toBeUndefined()
    expect(exported.PUT).toBeUndefined()
    expect(exported.DELETE).toBeUndefined()
  })
})

describe('lexical cross-reference rate-limit policy', () => {
  it('classifies only GET/HEAD on its own path', () => {
    expect(isLexicalCrossReferenceRequest(LEXICAL_CROSS_REFERENCE_PATH, 'GET')).toBe(true)
    expect(isLexicalCrossReferenceRequest(LEXICAL_CROSS_REFERENCE_PATH, 'HEAD')).toBe(true)
    expect(isLexicalCrossReferenceRequest(LEXICAL_CROSS_REFERENCE_PATH, 'POST')).toBe(false)
    expect(isLexicalCrossReferenceRequest('/api/research/crossrefs', 'GET')).toBe(false)
  })

  it('is a durable policy with a per-IP day cap and a shared anonymous ceiling', () => {
    expect(LEXICAL_CROSS_REFERENCE_POLICY.name).toBe('lexical-cross-references')
    for (const rule of [
      LEXICAL_CROSS_REFERENCE_POLICY.anonymous,
      LEXICAL_CROSS_REFERENCE_POLICY.authenticated,
    ]) {
      expect(rule.perMinute).toBeGreaterThan(0)
      expect(rule.perDay).toBeGreaterThanOrEqual(rule.perMinute)
    }
    expect(LEXICAL_CROSS_REFERENCE_POLICY.anonymous.globalAnonymousPerDay).toBeGreaterThan(
      LEXICAL_CROSS_REFERENCE_POLICY.anonymous.perDay,
    )
    expect(LEXICAL_CROSS_REFERENCE_POLICY.authenticated.perDay).toBeGreaterThan(
      LEXICAL_CROSS_REFERENCE_POLICY.anonymous.perDay,
    )
  })
})
