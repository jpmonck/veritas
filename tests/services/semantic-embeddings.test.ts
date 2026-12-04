/**
 * The semantic arm's provider side: the two calls, the floor, and the fail-open
 * contract.
 *
 * What is pinned here is what a later edit could quietly break:
 *
 * 1. **Dormant without the key.** `semanticArmEnabled()` is false and
 *    `embedQuestion` returns `null` without touching the network, so a keyless
 *    deployment cannot pay a millisecond or a request for this arm.
 * 2. **Fail-open.** A provider error, a timeout, a malformed payload and a
 *    vector of the wrong width all return `null` rather than an empty list, so
 *    the caller falls through to the lexical packet instead of emptying it.
 * 3. **The floor and the reference filter.** A row below `SEMANTIC_FLOOR`, a row
 *    without exactly one `ref:` tag, a row from another model and a duplicate
 *    reference are all dropped; the surviving order is the store's cosine
 *    order.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  SEMANTIC_FLOOR,
  embedQuestion,
  isReferenceShaped,
  isSemanticVector,
  resetSemanticQuestionCache,
  searchSimilarReferences,
  selectSemanticReferences,
  semanticArmEnabled,
} from '@/lib/services/semantic-embeddings'

const VECTOR = () => Array.from({ length: 1024 }, (_, index) => (index % 7) / 10)

const row = (reference: string, similarity: number) => ({ reference, similarity })

const rpcState = vi.hoisted(() => ({
  calls: [] as Array<{ name: string; args: Record<string, unknown> }>,
  rows: [] as Array<{ reference?: unknown; similarity?: unknown; translation?: unknown }>,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    rpc: async (name: string, args: Record<string, unknown>) => {
      rpcState.calls.push({ name, args })
      return { data: rpcState.rows, error: null }
    },
  }),
}))

beforeEach(() => {
  resetSemanticQuestionCache()
  delete process.env.MISTRAL_API_KEY
  delete process.env.SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.SUPABASE_SERVICE_ROLE_KEY
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the dormant contract', () => {
  it('is off without the key and never calls the provider', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    expect(semanticArmEnabled()).toBe(false)
    await expect(embedQuestion('I am up against a wall')).resolves.toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('is on when the key is present', () => {
    process.env.MISTRAL_API_KEY = 'test-key'
    expect(semanticArmEnabled()).toBe(true)
  })

  it('has no vector-store answer without a Supabase configuration', async () => {
    process.env.MISTRAL_API_KEY = 'test-key'
    await expect(searchSimilarReferences(VECTOR())).resolves.toBeNull()
  })
})

describe('the embedding call', () => {
  beforeEach(() => {
    process.env.MISTRAL_API_KEY = 'test-key'
  })

  it('returns the vector and caches the question', async () => {
    const fetchSpy = vi.fn(async () =>
      new Response(JSON.stringify({ data: [{ embedding: VECTOR() }] }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchSpy)

    const first = await embedQuestion('I am at the end of my tether')
    expect(first).toHaveLength(1024)
    await embedQuestion('I am at the end of my tether')
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('returns null on a provider error, a malformed payload and a short vector', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 500 })))
    await expect(embedQuestion('I am done')).resolves.toBeNull()

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: [] }), { status: 200 })))
    await expect(embedQuestion('I am done')).resolves.toBeNull()

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ data: [{ embedding: [1, 2, 3] }] }), { status: 200 })),
    )
    await expect(embedQuestion('I am done')).resolves.toBeNull()
  })

  it('returns null when the request throws or is aborted', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('network'))))
    await expect(embedQuestion('I am through')).resolves.toBeNull()
  })
})

describe('the reference shape', () => {
  it('accepts the shapes the store writes', () => {
    for (const reference of ['Genesis 1:1', '1 Kings 13:2', 'Song Of Songs 7:8', 'Psalms 34:18', '3 John 1:2']) {
      expect(isReferenceShaped(reference), reference).toBe(true)
    }
  })

  it('rejects prose, an empty reference and a bare book', () => {
    for (const value of ['', 'In the beginning', 'Genesis', 'Genesis 1', 'genesis 1:1', 'Genesis 1:1 and more']) {
      expect(isReferenceShaped(value), value).toBe(false)
    }
  })
})

describe('the floor and the selection', () => {
  it('orders nearest first, drops rows below the floor, and de-duplicates', () => {
    const picked = selectSemanticReferences([
      row('Psalms 34:18', 0.81),
      row('Isaiah 41:10', SEMANTIC_FLOOR),
      row('Psalms 34:18', 0.79),
      row('Matthew 11:28', 0.7),
      row('Psalms 46:1', SEMANTIC_FLOOR - 0.0001),
    ])
    expect(picked.map((item) => item.reference)).toEqual(['Psalms 34:18', 'Matthew 11:28', 'Isaiah 41:10'])
  })

  it('sorts an out-of-order answer and breaks a near-tie by reference', () => {
    const picked = selectSemanticReferences([
      row('Job 17:1', 0.682456),
      row('Psalms 56:9', 0.682879),
      row('Job 19:8', 0.682655),
      row('Psalms 21:12', 0.682456),
    ])
    expect(picked.map((item) => item.reference)).toEqual(['Psalms 56:9', 'Job 19:8', 'Job 17:1', 'Psalms 21:12'])
  })

  it('caps at the packet’s eight and ignores a row without a reference', () => {
    const rows = Array.from({ length: 11 }, (_, index) => row(`Psalms ${index + 1}:1`, 0.9 - index / 100))
    rows.push({ similarity: 0.95 } as never)
    rows.push({ reference: 'not a verse', similarity: 0.99 })
    expect(selectSemanticReferences(rows)).toHaveLength(8)
  })
})

describe('the vector store read', () => {
  beforeEach(() => {
    process.env.MISTRAL_API_KEY = 'test-key'
    process.env.SUPABASE_URL = 'http://localhost'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
    rpcState.calls.length = 0
    rpcState.rows = []
  })

  it('calls the model-filtered RPC and keeps only AIV rows with a real reference', async () => {
    rpcState.rows = [
      { reference: 'Psalms 34:18', similarity: 0.8, translation: 'AIV' },
      { reference: 'Psalms 46:1', similarity: 0.75, translation: 'WEB' },
      { reference: 'not a verse', similarity: 0.7, translation: 'AIV' },
    ]

    const picked = await searchSimilarReferences(VECTOR())
    expect(rpcState.calls).toHaveLength(1)
    expect(rpcState.calls[0].name).toBe('search_similar_verse_references')
    expect(rpcState.calls[0].args.match_model).toBe('mistral-embed')
    expect(rpcState.calls[0].args.match_threshold).toBe(SEMANTIC_FLOOR)
    expect(picked?.map((item) => item.reference)).toEqual(['Psalms 34:18'])
  })
})

describe('the vector shape', () => {
  it('accepts exactly 1024 finite numbers', () => {
    expect(isSemanticVector(VECTOR())).toBe(true)
    expect(isSemanticVector([1, 2, 3])).toBe(false)
    expect(isSemanticVector(null)).toBe(false)
    expect(isSemanticVector(VECTOR().map((value, index) => (index === 5 ? Number.NaN : value)))).toBe(false)
  })
})
