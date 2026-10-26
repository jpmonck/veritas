import { describe, expect, it } from 'vitest'

import {
  classifyEditionVerses,
  criticalTextOmissions,
  describeEditionOmission,
  editionNames,
  isNestleToken,
  splitEditionOmissions,
  type EditionTokenLike,
} from '@/scripts/lib/edition-versification'

const token = (
  verse: number,
  position: number,
  nestle: boolean,
  editions: string[],
  book = 'Matthew',
  chapter = 17,
): EditionTokenLike => ({ book, chapter, verse, position, nestle, editions })

describe('isNestleToken', () => {
  it('reads the loader’s two Nestle signals', () => {
    expect(isNestleToken('N', 'NA28+NA27+Tyn+SBL+WH+TR+Byz')).toBe(true)
    expect(isNestleToken('N(k)O', 'NA28+TR')).toBe(true)
    // 'K' with an NA28 edition in the editions column is still critical.
    expect(isNestleToken('K', 'NA28+TR')).toBe(true)
    expect(isNestleToken('K', 'TR+Byz')).toBe(false)
    expect(isNestleToken('KO', '')).toBe(false)
  })

  it('strips the variant marker from edition names', () => {
    expect(editionNames('NA28+Tyn«1+TR')).toEqual(['NA28', 'Tyn', 'TR'])
  })
})

describe('classifyEditionVerses', () => {
  const tokens: EditionTokenLike[] = [
    // A KJV-only verse: every token is TR, none is Nestle.
    token(21, 1, false, ['TR']),
    token(21, 2, false, ['TR']),
    // A verse every edition prints.
    token(22, 1, true, ['NA28', 'TR']),
    token(22, 2, true, ['NA27', 'TR']),
    // A verse with one TR-only position and one critical position is still in
    // the critical text: the edition does not omit the verse.
    token(23, 1, false, ['Byz']),
    token(23, 2, true, ['NA27']),
  ]

  it('classifies a verse by whether any token is critical', () => {
    const verses = classifyEditionVerses(tokens)
    expect(verses.get('Matthew|17|21')?.inCriticalText).toBe(false)
    expect(verses.get('Matthew|17|21')?.criticalTokens).toBe(0)
    expect(verses.get('Matthew|17|21')?.editions).toEqual(['TR'])
    expect(verses.get('Matthew|17|22')?.inCriticalText).toBe(true)
    expect(verses.get('Matthew|17|23')?.inCriticalText).toBe(true)
    expect(verses.get('Matthew|17|23')?.criticalEditions).toEqual(['NA27'])
  })

  it('derives the critical-text omissions without a reference list', () => {
    const omissions = criticalTextOmissions(tokens)
    expect([...omissions.keys()]).toEqual(['Matthew|17|21'])
    expect(omissions.get('Matthew|17|21')).toEqual({
      key: 'Matthew|17|21',
      book: 'Matthew',
      chapter: 17,
      verse: 21,
      reason: 'critical-text-omits',
      editions: ['TR'],
    })
    expect(describeEditionOmission(omissions.get('Matthew|17|21')!)).toContain(
      'edition omission, not missing data',
    )
  })
})

describe('splitEditionOmissions', () => {
  const omissions = criticalTextOmissions([
    token(21, 1, false, ['TR']),
    token(22, 1, true, ['NA28']),
  ])

  it('reclassifies only empty findings for an omitted verse', () => {
    const empty = { kind: 'empty', book: 'Matthew', chapter: 17, verse: 21 }
    const short = { kind: 'short', book: 'Matthew', chapter: 17, verse: 21 }
    const ordinaryMissing = { kind: 'empty', book: 'Matthew', chapter: 17, verse: 22 }

    const split = splitEditionOmissions([empty, short, ordinaryMissing], omissions)
    // `empty` is an edition omission; the `short` TR verse is still a defect.
    expect(split.omitted).toEqual([empty])
    expect(split.kept).toEqual([short, ordinaryMissing])
  })

  it('leaves findings alone when there is no derived omission', () => {
    const finding = { kind: 'empty', book: 'Matthew', chapter: 17, verse: 23 }
    const split = splitEditionOmissions([finding], omissions)
    expect(split.kept).toEqual([finding])
    expect(split.omitted).toEqual([])
  })
})
