import { describe, expect, it } from 'vitest'
import { UniversalSearch } from '@/lib/services/universal-search'
import type {
  SearchScope,
  UniversalSearchRequest,
  UniversalSearchResult,
} from '@/lib/services/universal-search'

/**
 * `UniversalSearch` constructs a Supabase client in its constructor and every
 * fetch method calls a provider/AI. The ranking, scope mapping and similarity
 * maths are pure; borrow the prototype (no client is created).
 */
type SearchInternals = {
  mapScopeToSourceTypes(scope: SearchScope[]): string[]
  fuseResults(
    results: UniversalSearchResult[],
    request: UniversalSearchRequest,
  ): UniversalSearchResult[]
  cosineSimilarity(a: number[], b: number[]): number
  analyzeTemporalDevelopment(results: any[], query: string): Promise<{
    theme: string
    timeline: Array<{ period: string; texts: UniversalSearchResult[]; keyFigures: string[]; developments: string[] }>
    evolutionNotes: string
  }>
}

const internals = Object.create(UniversalSearch.prototype) as SearchInternals

function result(overrides: Partial<UniversalSearchResult> = {}): UniversalSearchResult {
  return {
    id: 'row-1',
    sourceName: 'TAGNT',
    sourceType: 'biblical',
    sourceLanguage: 'greek',
    textContent: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    passageReference: 'John 1:1',
    similarity: 0.8,
    ...overrides,
  }
}

const request: UniversalSearchRequest = {
  query: 'logos',
  searchScope: ['universal'],
}

describe('mapScopeToSourceTypes', () => {
  it('expands universal to every source type, in insertion order', () => {
    expect(internals.mapScopeToSourceTypes(['universal'])).toEqual([
      'biblical',
      'apocryphal',
      'church-fathers',
      'historical',
      'dead-sea-scrolls',
      'ancient-versions',
    ])
  })

  it('deduplicates overlapping scopes', () => {
    expect(internals.mapScopeToSourceTypes(['biblical', 'theological'])).toEqual([
      'biblical',
      'church-fathers',
    ])
  })

  it('returns no source types for no scope', () => {
    expect(internals.mapScopeToSourceTypes([])).toEqual([])
  })

  it('ignores an unknown scope rather than emitting undefined', () => {
    expect(internals.mapScopeToSourceTypes(['nonsense' as SearchScope])).toEqual([])
  })
})

describe('fuseResults', () => {
  it('collapses duplicates by source and passage, keeping the higher similarity', () => {
    const fused = internals.fuseResults(
      [
        result({ id: 'low', similarity: 0.5 }),
        result({ id: 'high', similarity: 0.9 }),
      ],
      request,
    )

    expect(fused).toHaveLength(1)
    expect(fused[0]?.id).toBe('high')
  })

  it('keeps the same source at a different passage', () => {
    const fused = internals.fuseResults(
      [
        result({ id: 'a', passageReference: 'John 1:1' }),
        result({ id: 'b', passageReference: 'John 1:2' }),
      ],
      request,
    )

    expect(fused.map((entry) => entry.id)).toEqual(['a', 'b'])
  })

  it('sorts by similarity, highest first', () => {
    const fused = internals.fuseResults(
      [
        result({ id: 'a', passageReference: 'A 1:1', similarity: 0.4 }),
        result({ id: 'b', passageReference: 'B 1:1', similarity: 0.9 }),
        result({ id: 'c', passageReference: 'C 1:1', similarity: 0.7 }),
      ],
      request,
    )

    expect(fused.map((entry) => entry.id)).toEqual(['b', 'c', 'a'])
  })

  it('boosts requested sources past a slightly higher unrequested result', () => {
    const fused = internals.fuseResults(
      [
        result({ id: 'unrequested', sourceName: 'Other', passageReference: 'A 1:1', similarity: 0.9 }),
        result({ id: 'preferred', sourceName: 'TAGNT', passageReference: 'B 1:1', similarity: 0.85 }),
      ],
      { ...request, sources: ['TAGNT'] },
    )

    // 0.85 * 1.1 = 0.935 > 0.9.
    expect(fused.map((entry) => entry.id)).toEqual(['preferred', 'unrequested'])
  })

  it('honours maxResults', () => {
    const many = Array.from({ length: 5 }, (_, index) =>
      result({ id: String(index), passageReference: `John 1:${index}`, similarity: index / 10 }),
    )

    expect(internals.fuseResults(many, { ...request, maxResults: 2 })).toHaveLength(2)
  })
})

describe('cosineSimilarity', () => {
  it('returns 1 for identical vectors', () => {
    expect(internals.cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1)
  })

  it('returns 0 for orthogonal vectors', () => {
    expect(internals.cosineSimilarity([1, 0], [0, 1])).toBe(0)
  })

  it('returns 0 for vectors of different dimensions', () => {
    expect(internals.cosineSimilarity([1, 0], [1, 0, 0])).toBe(0)
  })
})

describe('analyzeTemporalDevelopment', () => {
  it('groups rows by period, sorts BC before AD and keeps key figures', async () => {
    const analysis = await internals.analyzeTemporalDevelopment(
      [
        {
          id: 'ad',
          source_name: 'Apostolic Fathers',
          source_type: 'church-fathers',
          source_language: 'greek',
          text_content: 'The word of life',
          passage_reference: '1 John 1:1',
          similarity: 0.7,
          theological_tags: ['logos'],
          time_period: { start: 90, end: 110, era: 'AD' },
          author: 'Ignatius',
        },
        {
          id: 'bc',
          source_name: 'LXX',
          source_type: 'biblical',
          source_language: 'greek',
          text_content: 'In the beginning',
          passage_reference: 'Genesis 1:1',
          similarity: 0.8,
          theological_tags: ['logos'],
          time_period: { start: 250, end: 100, era: 'BC' },
          historical_context: { key_figures: ['Moses'] },
        },
      ],
      'logos',
    )

    expect(analysis.theme).toBe('logos')
    expect(analysis.timeline.map((period) => period.period)).toEqual(['250-100BC', '90-110AD'])
    expect(analysis.timeline[0]?.keyFigures).toEqual(['Moses'])
    expect(analysis.timeline[1]?.keyFigures).toEqual(['Ignatius'])
    expect(analysis.timeline[1]?.texts[0]).toMatchObject({
      id: 'ad',
      sourceName: 'Apostolic Fathers',
      passageReference: '1 John 1:1',
    })
    expect(analysis.evolutionNotes).toContain('2 periods')
  })

  it('marks rows without a time period as unknown and matches developments case-insensitively', async () => {
    const analysis = await internals.analyzeTemporalDevelopment(
      [
        {
          id: 'x',
          source_name: 'Unknown',
          source_type: 'historical',
          source_language: 'english',
          text_content: 'A long discussion of the Logos in later thought',
          passage_reference: null,
          similarity: 0.5,
          theological_tags: ['logos'],
        },
      ],
      'logos',
    )

    expect(analysis.timeline[0]?.period).toBe('unknown')
    expect(analysis.timeline[0]?.developments).toEqual([
      'A long discussion of the Logos in later thought...',
    ])
  })
})
