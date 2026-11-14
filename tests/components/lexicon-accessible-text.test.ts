/**
 * A screen reader must not hear a word broken by its own plural suffix.
 *
 * `verse{singular ? '' : 's'}` renders the word and the suffix as two text
 * nodes. The DOM looks fine, but the accessibility tree exposes them apart and
 * assistive technology joins them with a space — "verse s", "token s" — and a
 * text node that begins with punctuation becomes "6 , max". These tests render
 * the real components and assert the accessible text is whole.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LexiconCorpusAnalysis } from '@/components/lexicon-corpus-analysis'
import { CorpusStatsSection } from '@/components/lexicon-reference-works'
import type {
  LexiconAramaicSummary,
  LexiconClusterAnalysis,
  LexiconCorpusStats,
} from '@/lib/services/lexicon-reference'

const PARAMETERS: LexiconClusterAnalysis['parameters'] = {
  language: 'hebrew',
  minTokens: 30,
  top: 120,
  minJoint: 2,
  k: 6,
  maxIterations: 50,
}

function clusterAnalysis(): LexiconClusterAnalysis {
  return {
    clusters: [
      {
        id: 1,
        label: 'H1 · H2 · H3',
        size: 11,
        members: Array.from({ length: 11 }, (_, index) => ({
          strongs: `H${index + 1}`,
          tokens: 100,
          verses: 10,
          weight: 1.5,
        })),
      },
    ],
    iterations: 50,
    unassigned: 0,
    vocabularySize: 11,
    parameters: PARAMETERS,
    vocabulary: [],
    pairCount: 55,
    corpusVerses: 4100,
    audit: 'select 1',
    algorithm: 'k-medoids, k=6, max 50 iterations.',
  }
}

function aramaic(mixedVerses: number, unlinked: number): LexiconAramaicSummary {
  return {
    hebrewTokens: 1000,
    aramaicTokens: 3000,
    aramaicVerses: 268,
    mixedVerses,
    corpusVerses: 4000,
    unlinkedAramaicTokens: unlinked,
  }
}

function renderAnalysis(value: LexiconAramaicSummary): string {
  return renderToStaticMarkup(
    createElement(LexiconCorpusAnalysis, {
      language: 'hebrew',
      clusters: clusterAnalysis(),
      outliers: { rows: [], audit: 'select 1' },
      aramaic: value,
      boundary: { verses: [], audit: 'select 1' },
    }),
  )
}

/** The split is a text-node boundary; React marks it with `<!-- -->` in markup. */
function splitWord(word: string): RegExp {
  return new RegExp(`${word}(\\s|<!-- -->)+s\\b`)
}

describe('LexiconCorpusAnalysis accessible text', () => {
  it('keeps plural nouns and the parameter list as single text nodes', () => {
    const html = renderAnalysis(aramaic(2, 97))

    expect(html).toContain('of which 2 verses also contain Hebrew')
    expect(html).toContain('A further 97 A-coded tokens are unlinked')
    expect(html).toMatch(/1 further member(?!s)/)
    expect(html).toContain('k = 6, max 50 iterations')

    expect(html).not.toMatch(splitWord('verse'))
    expect(html).not.toMatch(splitWord('token'))
    expect(html).not.toMatch(splitWord('member'))
    expect(html).not.toMatch(/6(\s|<!-- -->)+,/)
  })

  it('uses the singular form without splitting it', () => {
    const html = renderAnalysis(aramaic(1, 1))

    expect(html).toContain('of which 1 verse also contain Hebrew')
    expect(html).toContain('A further 1 A-coded token are unlinked')
    expect(html).not.toMatch(splitWord('verse'))
    expect(html).not.toMatch(splitWord('token'))
  })
})

describe('CorpusStatsSection accessible text', () => {
  function stats(overrides: Partial<LexiconCorpusStats> = {}): LexiconCorpusStats {
    return {
      totalTokens: 1234,
      totalVerses: 300,
      languages: { hebrew: 0, aramaic: 0, greek: 1234 },
      criticalTokens: 2,
      trOnlyTokens: 0,
      books: [
        { book: 'Matthew', count: 900 },
        { book: 'Mark', count: 200 },
        { book: 'Luke', count: 134 },
      ],
      forms: [],
      first: null,
      topBooks: [{ book: 'Matthew', count: 900 }],
      editions: [],
      audit: '',
      ...overrides,
    }
  }

  it('keeps "tokens" and "books" whole', () => {
    const html = renderToStaticMarkup(
      createElement(CorpusStatsSection, { stats: stats(), strongs: 'G3056' }),
    )

    expect(html).toContain('2 tokens in the critical-text stream')
    expect(html).toContain('· no Textus-Receptus-only tokens.')
    expect(html).toContain('and 2 other books')
    expect(html).not.toMatch(splitWord('token'))
    expect(html).not.toMatch(splitWord('book'))
  })

  it('uses singular forms without splitting them', () => {
    const html = renderToStaticMarkup(
      createElement(CorpusStatsSection, {
        stats: stats({
          criticalTokens: 1,
          trOnlyTokens: 5,
          books: [
            { book: 'Matthew', count: 900 },
            { book: 'Mark', count: 334 },
          ],
          topBooks: [{ book: 'Matthew', count: 900 }],
        }),
        strongs: 'G3056',
      }),
    )

    expect(html).toContain('1 token in the critical-text stream')
    expect(html).toContain('and 1 other book')
    expect(html).not.toMatch(splitWord('token'))
    expect(html).not.toMatch(splitWord('book'))
  })
})
