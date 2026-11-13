/**
 * Ranking tests for `rankLexicalCandidates`.
 *
 * The three tiers are lexicographic and each test isolates exactly one of them,
 * so a regression tells you which tier moved:
 *   1. shared-word rarity (1/sqrt(frequency))
 *   2. repetition inside the verse
 *   3. canonical order
 */
import { describe, expect, it } from 'vitest'
import { rankLexicalCandidates } from '@/lib/services/lexical-cross-references'

const rarity = new Map([
  ['H1', 1], // hapax-like
  ['H2', 0.01], // article-like
  ['H9', 0.5],
])

function candidate(
  book: string,
  chapter: number,
  verse: number,
  occurrences: number,
  sharedWords: string[],
) {
  return { book, chapter, verse, occurrences, sharedWords }
}

describe('rankLexicalCandidates', () => {
  it('ranks a shared rare word above a shared common word, even when the common word repeats', () => {
    const ranked = rankLexicalCandidates(
      [
        candidate('Genesis', 1, 2, 5, ['H2']), // common word, five times
        candidate('Genesis', 1, 1, 1, ['H1']), // rare word, once
      ],
      rarity,
    )

    expect(ranked.map((verse) => verse.reference)).toEqual(['Genesis 1:1', 'Genesis 1:2'])
    expect(ranked[0]!.rarityScore).toBe(1)
    expect(ranked[1]!.rarityScore).toBe(0.01)
  })

  it('sums the rarity of every shared word, so two moderate words can outrank one rare one', () => {
    const ranked = rankLexicalCandidates(
      [
        candidate('Genesis', 1, 1, 1, ['H9', 'H9']), // duplicate word, must not double-count
        candidate('Genesis', 1, 2, 1, ['H9', 'H2']),
      ],
      rarity,
    )

    expect(ranked.map((verse) => verse.reference)).toEqual(['Genesis 1:2', 'Genesis 1:1'])
    expect(ranked[0]!.rarityScore).toBeCloseTo(0.51, 6)
    expect(ranked[1]!.rarityScore).toBeCloseTo(0.5, 6)
  })

  it('breaks equal-rarity ties by repetition before canonical order', () => {
    const ranked = rankLexicalCandidates(
      [
        candidate('Genesis', 1, 1, 1, ['H1']),
        candidate('Exodus', 40, 1, 3, ['H1']),
      ],
      rarity,
    )

    expect(ranked.map((verse) => verse.reference)).toEqual(['Exodus 40:1', 'Genesis 1:1'])
    expect(ranked[0]!.occurrences).toBe(3)
  })

  it('breaks full ties in canonical order, not alphabetical order', () => {
    const ranked = rankLexicalCandidates(
      [
        candidate('Matthew', 1, 1, 1, ['H1']),
        candidate('Psalms', 1, 1, 1, ['H1']),
        candidate('Genesis', 1, 1, 1, ['H1']),
        candidate('Exodus', 1, 1, 1, ['H1']),
      ],
      rarity,
    )

    expect(ranked.map((verse) => verse.book)).toEqual(['Genesis', 'Exodus', 'Psalms', 'Matthew'])
  })

  it('sorts an unknown book name last but deterministically', () => {
    const ranked = rankLexicalCandidates(
      [
        candidate('Not A Book', 1, 1, 1, ['H1']),
        candidate('Genesis', 1, 1, 1, ['H1']),
      ],
      rarity,
    )

    expect(ranked.map((verse) => verse.book)).toEqual(['Genesis', 'Not A Book'])
  })

  it('uses the neutral 0.5 weight when a word has no frequency rather than pretending it is a hapax', () => {
    const ranked = rankLexicalCandidates(
      [candidate('Genesis', 1, 1, 1, ['H404']), candidate('Genesis', 1, 2, 1, ['H2'])],
      rarity,
    )

    expect(ranked[0]!.sharedWords).toEqual(['H404'])
    expect(ranked[0]!.rarityScore).toBe(0.5)
  })

  it('does not mutate the caller’s candidate array', () => {
    const input = [candidate('Matthew', 1, 1, 1, ['H1']), candidate('Genesis', 1, 1, 1, ['H1'])]
    rankLexicalCandidates(input, rarity)
    expect(input.map((verse) => verse.book)).toEqual(['Matthew', 'Genesis'])
  })
})
