/**
 * The semantic arm inside the topic packet.
 *
 * The contract the audit measured is enforced here:
 *
 * 1. **Inert without the key.** A question whose lexical packet is a mentions
 *    sweep still gets the lexical packet when `MISTRAL_API_KEY` is absent, and
 *    the vector store is never asked. This is the production state until an
 *    operator adds the key.
 * 2. **Residual-only with the key.** The arm runs for the reader's own
 *    experience when the lexical plan merged more than `SEMANTIC_SWEEP_CANDIDATES`
 *    candidates — a packet built from a word that common is a concordance
 *    listing. A pinned guard keeps its lexical packet, and so does a question
 *    with a normal-sized pool.
 * 3. **No empty band.** A question with no lexical candidate keeps today's
 *    answer (no passage); the arm was measured on that band and refused because
 *    it moved the §12 control `I am grateful`.
 * 4. **A floor miss falls through.** A neighbour below `SEMANTIC_FLOOR` is not
 *    a reading; the packet stays what it was.
 * 5. **The same downstream contract.** The chosen references go through the
 *    edition re-read and the same packing, so `version`, `versionVerses`,
 *    `aivFallbackVerses` and `mixedVersion` mean what they mean on the lexical
 *    path, and `hits` never exceeds the eight the passage displays.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  semanticRows: [] as Array<{ reference: string; similarity: number }>,
  rpcCalls: 0,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table: string) => {
      const terms: string[] = []
      let wanted: string[] | null = null
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'or', 'order', 'is', 'not']) {
        builder[method] = chain
      }
      builder.in = (column: string, values: string[]) => {
        if (column === 'reference') wanted = values
        return builder
      }
      builder.ilike = (column: string, pattern: string) => {
        if (column === 'translation') terms.push(pattern.replace(/^%|%$/g, ''))
        return builder
      }
      builder.limit = () => {
        if (table !== 'cached_translations') return Promise.resolve({ data: [], error: null })
        if (wanted) {
          return Promise.resolve({
            data: state.verses.filter((row) => wanted!.includes(row.reference)),
            error: null,
          })
        }
        return Promise.resolve({
          data: state.verses.filter((row) =>
            terms.every((term) => row.translation.toLowerCase().includes(term.toLowerCase())),
          ),
          error: null,
        })
      }
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    rpc: async (name: string) => {
      if (name !== 'search_similar_passages') return { data: null, error: { message: 'unknown rpc' } }
      state.rpcCalls += 1
      return {
        data: state.semanticRows.map((row) => ({
          passage: '',
          translation: 'AIV',
          similarity: row.similarity,
          thematic_tags: ['model:mistral-embed', `ref:${row.reference}`],
          book: null,
          chapter: null,
        })),
        error: null,
      }
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
}))

vi.mock('@/lib/services/bible-data-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/bible-data-service')>()
  return {
    ...actual,
    BibleDataService: class {
      getVerse = async (reference: string, version: string = 'ESV') => {
        const found = state.editionVerses[`${version}|${reference}`]
        return found ? { reference, text: found.text, version: found.version ?? version } : null
      }
      getVerses = async (references: string[], version: string = 'ESV') =>
        Promise.all(references.map((reference) => this.getVerse(reference, version)))
      getChapter = async () => null
      getOriginalLanguageData = async () => []
    },
  }
})

vi.mock('@/lib/services/chapter-lexicon', () => ({
  getChapterLexicon: async () => null,
}))

import {
  SEMANTIC_SWEEP_CANDIDATES,
  buildStudyPacket,
  shouldRunSemanticArm,
} from '@/lib/services/study-context'
import { SEMANTIC_FLOOR, SEMANTIC_VERSE_CAP } from '@/lib/services/semantic-embeddings'

const VERSE = (reference: string, translation: string) => ({ reference, translation, metadata: {} })

/**
 * A corpus whose every row prints `against`, so the wall question's lexical plan
 * merges as many candidates as the corpus holds. The reference shape is real
 * (`Psalms C:V`) and unique.
 */
function sweepCorpus(size: number) {
  return Array.from({ length: size }, (_, index) =>
    VERSE(
      `Psalms ${Math.floor(index / 100) + 1}:${(index % 100) + 1}`,
      `The nations rose up against the people, and the LORD was against them.`,
    ),
  )
}

const WALL = 'I am up against a wall'
const CANDIDATES = [
  { reference: 'Psalms 34:18', text: 'The LORD is near to those who have a broken heart.' },
  { reference: 'Psalms 46:1', text: 'God is our refuge and strength, a very present help in trouble.' },
  { reference: 'Isaiah 41:10', text: 'Do not be afraid, for I am with you. Do not be dismayed, for I am your God.' },
]

beforeEach(() => {
  state.verses = []
  state.editionVerses = {}
  state.semanticRows = []
  state.rpcCalls = 0
  delete process.env.MISTRAL_API_KEY
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      new Response(
        JSON.stringify({ data: [{ embedding: Array.from({ length: 1024 }, (_, index) => (index % 5) / 10) }] }),
        { status: 200 },
      ),
    ),
  )
})

afterEach(() => {
  delete process.env.MISTRAL_API_KEY
  vi.unstubAllGlobals()
})

describe('the gate', () => {
  it('never arms without the key, whatever the question or the pool', () => {
    expect(shouldRunSemanticArm(WALL, SEMANTIC_SWEEP_CANDIDATES + 500)).toBe(false)
    expect(shouldRunSemanticArm(WALL, 0)).toBe(false)
    expect(shouldRunSemanticArm('I feel anxious all the time', 0)).toBe(false)
  })

  it('arms only above the measured sweep floor', () => {
    process.env.MISTRAL_API_KEY = 'test-key'
    expect(shouldRunSemanticArm(WALL, SEMANTIC_SWEEP_CANDIDATES)).toBe(false)
    expect(shouldRunSemanticArm(WALL, SEMANTIC_SWEEP_CANDIDATES + 1)).toBe(true)
    // The measured bands, as run on 2026-12-04: the two wall idioms merge
    // 1,017 and 1,021; the highest first-person negative control merges 766.
    expect(shouldRunSemanticArm(WALL, 1017)).toBe(true)
    expect(shouldRunSemanticArm('My back is against the wall', 1021)).toBe(true)
    expect(shouldRunSemanticArm('I am reading about the fall of Jerusalem', 766)).toBe(false)
  })

  it('does not arm on an empty pool, the band it was refused on', () => {
    process.env.MISTRAL_API_KEY = 'test-key'
    expect(shouldRunSemanticArm('I am grateful', 0)).toBe(false)
    expect(shouldRunSemanticArm('I am out of options', 0)).toBe(false)
  })

  it('leaves a teaching question and a lexical question alone even when armed', () => {
    process.env.MISTRAL_API_KEY = 'test-key'
    expect(shouldRunSemanticArm('Why does God allow suffering in the world?', 4000)).toBe(false)
    expect(shouldRunSemanticArm('What does the Bible say about money?', 4000)).toBe(false)
    expect(shouldRunSemanticArm('What does dianoia mean?', 0)).toBe(false)
    // Someone else's distress is not the reader's.
    expect(shouldRunSemanticArm('my mother is grieving', 4000)).toBe(false)
  })
})

describe('the packet without the key', () => {
  it('keeps the mentions-sweep packet and never asks the store', async () => {
    state.verses = sweepCorpus(1_100)
    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.rpcCalls).toBe(0)
    // The sweep is still the sweep: the corpus's own references, ranked by the
    // lexical path, and the lexical note.
    expect(packet.passage?.reference?.startsWith('Psalms 1:1; ')).toBe(true)
    expect(packet.passage?.reference?.split('; ')).toHaveLength(8)
    expect(packet.note).toContain('that match')
  })

  it('keeps today’s empty answer for a question the lexical plan cannot answer', async () => {
    const packet = await buildStudyPacket('I am out of options', 'AIV', '', { mode: 'study' })
    expect(packet.passage).toBeNull()
    expect(state.rpcCalls).toBe(0)
  })
})

describe('the packet with the key', () => {
  beforeEach(() => {
    process.env.MISTRAL_API_KEY = 'test-key'
  })

  it('replaces a mentions sweep with the nearest stored verses', async () => {
    state.verses = [...sweepCorpus(1_100), ...CANDIDATES.map((verse) => VERSE(verse.reference, verse.text))]
    state.semanticRows = [
      { reference: 'Psalms 34:18', similarity: 0.79 },
      { reference: 'Psalms 46:1', similarity: 0.74 },
      { reference: 'Isaiah 41:10', similarity: 0.71 },
    ]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.rpcCalls).toBe(1)
    expect(packet.passage?.reference).toBe('Psalms 34:18; Psalms 46:1; Isaiah 41:10')
    expect(packet.passage?.version).toBe('AIV')
    expect(packet.note).toBe('These are the verses in Scripture chosen for your situation.')
    // `hits` is the displayed set, so the evidence the verifier traces is
    // exactly what the reader sees — not the 32-row candidate list.
    expect(packet.passage?.text.split('\n')).toHaveLength(3)
  })

  it('keeps the lexical packet for a pool under the sweep floor', async () => {
    state.verses = sweepCorpus(800)
    state.semanticRows = [{ reference: 'Psalms 34:18', similarity: 0.9 }]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.rpcCalls).toBe(0)
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
  })

  it('keeps the lexical packet for a pinned guard', async () => {
    state.verses = [
      VERSE('Philippians 4:6', 'In nothing be anxious, but in everything, by prayer let your requests be made known to God.'),
    ]
    state.semanticRows = [{ reference: 'Philippians 4:6', similarity: 0.9 }]

    const packet = await buildStudyPacket('I feel anxious all the time', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe('Philippians 4:6')
    expect(packet.note).toBe('These are the verses in Scripture that match for anxious.')
    expect(state.rpcCalls).toBe(0)
  })

  it('keeps today’s empty answer for a §12 control with no lexical candidate', async () => {
    const packet = await buildStudyPacket('I am grateful', 'AIV', '', { mode: 'study' })
    expect(packet.passage).toBeNull()
    expect(state.rpcCalls).toBe(0)
  })

  it('falls through to the lexical packet when the nearest neighbour is below the floor', async () => {
    state.verses = [...sweepCorpus(1_100), ...CANDIDATES.map((verse) => VERSE(verse.reference, verse.text))]
    state.semanticRows = [{ reference: 'Psalms 34:18', similarity: SEMANTIC_FLOOR - 0.05 }]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.rpcCalls).toBe(1)
    // The sweep is still what it was, never an emptied packet.
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
  })

  it('caps the displayed verses at eight even when the store returns more', async () => {
    state.verses = [...sweepCorpus(1_100), ...CANDIDATES.map((verse) => VERSE(verse.reference, verse.text))]
    state.semanticRows = [
      ...Array.from({ length: 20 }, (_, index) => ({ reference: `Psalms ${index + 1}:1`, similarity: 0.9 })),
    ]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.split('; ')).toHaveLength(SEMANTIC_VERSE_CAP)
    expect(packet.passage?.text.split('\n')).toHaveLength(SEMANTIC_VERSE_CAP)
  })

  it('re-reads the chosen verses in the reader’s edition and marks the fallback', async () => {
    state.verses = [...sweepCorpus(1_100), ...CANDIDATES.map((verse) => VERSE(verse.reference, verse.text))]
    state.semanticRows = [
      { reference: 'Psalms 34:18', similarity: 0.79 },
      { reference: 'Psalms 46:1', similarity: 0.74 },
    ]
    state.editionVerses['ESV|Psalms 34:18'] = { text: 'The LORD is near to the brokenhearted.' }

    const packet = await buildStudyPacket(WALL, 'ESV', '', { mode: 'study' })
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.aivFallbackVerses).toEqual(['Psalms 46:1'])
    expect(packet.passage?.mixedVersion).toBe(true)
    // The reference list is the ranking's, never the edition's.
    expect(packet.passage?.reference).toBe('Psalms 34:18; Psalms 46:1')
  })

  it('falls through when the corpus no longer prints any stored reference', async () => {
    state.verses = sweepCorpus(1_100)
    state.semanticRows = [
      { reference: 'Psalms 34:18', similarity: 0.79 },
      { reference: 'Psalms 46:1', similarity: 0.74 },
    ]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
  })
})
