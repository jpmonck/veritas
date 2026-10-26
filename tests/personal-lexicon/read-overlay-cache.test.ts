/**
 * The important promise about caching.
 *
 * `BibleDataService` is long-lived: the reader's route owns one module-level
 * instance, so its `cache` is shared by every request that instance answers.
 * The personal overlay is applied in `withPersonalGlosses` after a read is
 * assembled, and the caches (`uw-<book>-<chapter>-<verse>`, `uw-chapter-*`,
 * cross-references, verses) are written by the core readers before that point.
 * These tests pin that boundary in both directions:
 *
 *   1. A cached core read that answers a personalised request stays core.
 *   2. A personalised read leaves nothing personal in the cache, so the next
 *      anonymous read on the same instance gets the core word again.
 *
 * The corpus is the in-memory Supabase fake; the personal layer is
 * `createFakeSupabase`. No network, no live database.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BibleDataService } from '@/lib/services/bible-data-service'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({ rows: {} as Record<string, Row[]> }))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(): this {
      return this
    }

    order(): this {
      return this
    }

    limit(): this {
      return this
    }

    range(): this {
      return this
    }

    private matching(): Row[] {
      return (state.rows[this.table] ?? []).filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      const rows = this.matching()
      return Promise.resolve({ data: rows, error: null, count: rows.length }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

const CORE_DEFINITION = 'word, speech, divine utterance, reason'
const PERSONAL_GLOSS = 'the Word (my note)'

const CORE_WORDS = [
  {
    word: 'λόγος',
    lemma: 'λόγος',
    originalLanguage: 'greek' as const,
    transliteration: 'logos',
    strongsNumber: 'G3056',
    definition: CORE_DEFINITION,
  },
]

function personalRow(): Row {
  return {
    id: 'personal-1',
    user_id: 'user-1',
    surface_form: 'λόγος',
    normalized_form: 'λογος',
    phonetic_key: '',
    language: 'greek',
    strongs_number: 'G3056',
    lemma: 'λόγος',
    gloss: PERSONAL_GLOSS,
    row_kind: 'gloss',
    suppressed_gloss: null,
    created_at: '2026-10-01T00:00:00.000Z',
    updated_at: '2026-10-01T00:00:00.000Z',
  }
}

/** The private surface this test needs in order to simulate a warmed cache. */
interface ServiceInternals {
  cache: Map<string, { data: unknown; timestamp: number; ttl: number }>
  DEFAULT_TTL: number
  ORIGINAL_LANG_TTL: number
  CROSSREF_TTL: number
  MAX_CACHE_SIZE: number
  greekTextBaseColumnMissing: boolean
  cleanupInterval: NodeJS.Timeout | null
  setCache: (cacheKey: string, data: unknown, ttl: number) => void
  getCached: <T>(cacheKey: string) => T | null
  parseReference: (reference: string) => { book: string; chapter: number; verse: number } | null
}

/**
 * `Object.create` skips the constructor (and its cleanup interval). The fields
 * the cache path reads are set explicitly, because the real constructor would
 * have done it.
 */
async function makeService(): Promise<BibleDataService> {
  const { BibleDataService: Service } = await import('@/lib/services/bible-data-service')
  const service = Object.create(Service.prototype) as BibleDataService
  const internals = service as unknown as ServiceInternals
  internals.cache = new Map()
  internals.greekTextBaseColumnMissing = false
  internals.DEFAULT_TTL = 60 * 60 * 1000
  internals.ORIGINAL_LANG_TTL = 24 * 60 * 60 * 1000
  internals.CROSSREF_TTL = 24 * 60 * 60 * 1000
  internals.MAX_CACHE_SIZE = 1000
  internals.cleanupInterval = null
  return service
}

function internalsOf(service: BibleDataService): ServiceInternals {
  return service as unknown as ServiceInternals
}

/** The key `fetchFromUnfoldingWord` writes; computed the way it computes it. */
function unfoldingWordCacheKey(service: BibleDataService): string {
  const parsed = internalsOf(service).parseReference('John 1:1')
  if (!parsed) throw new Error('the test reference must parse')
  return `uw-${parsed.book}-${parsed.chapter}-${parsed.verse}`
}

beforeEach(async () => {
  // No rows in the corpus tables: the read falls through to the external
  // fallback, which is the part of the service that caches.
  state.rows = {
    greek_occurrences: [],
    hebrew_occurrences: [],
    aramaic_occurrences: [],
  }
  const { resetPersonalLexiconTableCache } = await import('@/lib/services/personal-lexicon')
  resetPersonalLexiconTableCache()
})

describe('BibleDataService cache and the personal overlay', () => {
  it('does not write one user’s overlay into the cached core read', async () => {
    const service = await makeService()
    const key = unfoldingWordCacheKey(service)

    // A core read has already populated the shared cache.
    internalsOf(service).setCache(key, CORE_WORDS, 60_000)

    const { createFakeSupabase } = await import('./fake-supabase')
    const { client } = createFakeSupabase(() => ({ data: [personalRow()], error: null }))

    const personalised = await service.readOriginalLanguage('John 1:1', {
      personalLexicon: { client, userId: 'user-1' },
    })

    expect(personalised.words[0]?.definition).toBe(PERSONAL_GLOSS)
    expect(personalised.personalGlosses).toHaveLength(1)

    // The cache entry a later request will read is still the core word.
    const cached = internalsOf(service).getCached<typeof CORE_WORDS>(key)
    expect(cached?.[0]?.definition).toBe(CORE_DEFINITION)

    const anonymous = await service.readOriginalLanguage('John 1:1')
    expect(anonymous.words[0]?.definition).toBe(CORE_DEFINITION)
    expect(anonymous).not.toHaveProperty('personalGlosses')
  })

  it('leaves no personal text anywhere in the instance cache', async () => {
    const service = await makeService()
    internalsOf(service).setCache(unfoldingWordCacheKey(service), CORE_WORDS, 60_000)

    const { createFakeSupabase } = await import('./fake-supabase')
    const { client } = createFakeSupabase(() => ({ data: [personalRow()], error: null }))

    await service.readOriginalLanguage('John 1:1', {
      personalLexicon: { client, userId: 'user-1' },
    })

    const entries = Array.from(internalsOf(service).cache.entries())
    expect(entries.length).toBeGreaterThan(0)
    expect(JSON.stringify(entries)).not.toContain(PERSONAL_GLOSS)
  })

  it('gives each viewer their own overlay on the same shared instance', async () => {
    const service = await makeService()
    const { createFakeSupabase } = await import('./fake-supabase')
    const first = createFakeSupabase(() => ({ data: [personalRow()], error: null }))
    const second = createFakeSupabase(() => ({ data: [], error: null }))

    internalsOf(service).setCache(unfoldingWordCacheKey(service), CORE_WORDS, 60_000)

    const mine = await service.readOriginalLanguage('John 1:1', {
      personalLexicon: { client: first.client, userId: 'user-1' },
    })
    const theirs = await service.readOriginalLanguage('John 1:1', {
      personalLexicon: { client: second.client, userId: 'user-2' },
    })

    expect(mine.words[0]?.definition).toBe(PERSONAL_GLOSS)
    expect(theirs.words[0]?.definition).toBe(CORE_DEFINITION)
    expect(theirs).not.toHaveProperty('personalGlosses')
  })
})
