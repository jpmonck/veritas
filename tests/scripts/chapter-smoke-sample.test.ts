/**
 * The smoke sample is a contract, not a list of favourites.
 *
 * The production script derives every expected number from the measured count
 * table, but three things could silently weaken it:
 *
 *   1. the duplicated edition constant drifting from `PASSAGE_VERSION`;
 *   2. a `knownHard` fallback number drifting from the table (then the script
 *      would pass a page that is actually short, or fail a healthy one);
 *   3. a slug that no longer resolves to its book (`song-of-songs`).
 *
 * These assertions keep the canary honest without touching the network.
 */
import { describe, expect, it } from 'vitest'

import { PASSAGE_VERSION } from '@/lib/services/chapter-passage'
import { passageSlug, resolvePassageBook } from '@/lib/bible/passage-route'
import {
  CHAPTER_SMOKE_SAMPLE,
  SMOKE_PASSAGE_VERSION,
  caseLabel,
  chapterExpectation,
} from '../../scripts/lib/chapter-smoke-sample'

describe('the chapter smoke sample', () => {
  it('uses the same edition as the server-rendered page', () => {
    expect(SMOKE_PASSAGE_VERSION).toBe(PASSAGE_VERSION)
  })

  it('has a resolvable slug and book name for every case', () => {
    for (const entry of CHAPTER_SMOKE_SAMPLE) {
      const book = resolvePassageBook(entry.slug)
      expect(book, entry.slug).not.toBeNull()
      expect(book!.name).toBe(entry.book)
      expect(passageSlug(book!)).toBe(entry.slug)
      expect(entry.chapter).toBeGreaterThan(0)
      expect(entry.chapter).toBeLessThanOrEqual(book!.chapters)
    }
  })

  it('pins every known-hard count to the measured table', () => {
    // The fallback is only used if the table returns null, but a wrong number
    // here is a wrong expectation in the one branch that cannot be derived.
    for (const entry of CHAPTER_SMOKE_SAMPLE) {
      if (entry.knownHard === undefined) continue
      const expectation = chapterExpectation(entry)
      expect(expectation.printedNumbers.length, caseLabel(entry)).toBe(entry.knownHard)
    }
  })

  it('keeps the ESV and WEB ranges distinct where the editions differ', () => {
    const romans = CHAPTER_SMOKE_SAMPLE.find((entry) => caseLabel(entry) === 'romans/14')!
    const romansExpectation = chapterExpectation(romans)
    expect(romansExpectation.printedNumbers).toHaveLength(23)
    expect(romansExpectation.aivNumbers).toHaveLength(26)

    const thirdJohn = CHAPTER_SMOKE_SAMPLE.find((entry) => caseLabel(entry) === '3-john/1')!
    const thirdJohnExpectation = chapterExpectation(thirdJohn)
    expect(thirdJohnExpectation.printedNumbers).toHaveLength(15)
    expect(thirdJohnExpectation.aivNumbers).toHaveLength(14)
  })

  it('requests a contiguous, non-empty verse list for every case', () => {
    for (const entry of CHAPTER_SMOKE_SAMPLE) {
      const { printedNumbers, aivNumbers, webNumbers } = chapterExpectation(entry)
      for (const [name, numbers] of [
        ['printed', printedNumbers],
        ['aiv', aivNumbers],
        ['web', webNumbers],
      ] as const) {
        expect(numbers.length, `${caseLabel(entry)} ${name}`).toBeGreaterThan(0)
        expect(new Set(numbers).size, `${caseLabel(entry)} ${name}`).toBe(numbers.length)
        expect(numbers, `${caseLabel(entry)} ${name}`).toEqual(
          [...numbers].sort((left, right) => left - right),
        )
      }
    }
  })

  it('contains the two incident chapters', () => {
    const labels = CHAPTER_SMOKE_SAMPLE.map(caseLabel)
    // `aa2a706` truncated Matthew 26; `9146e20` blanked a long chapter read.
    expect(labels).toContain('matthew/26')
    expect(labels).toContain('psalms/119')
  })
})
