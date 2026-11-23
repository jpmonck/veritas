import { describe, expect, it } from 'vitest'

import { isOriginalEnglish } from '@/lib/library/catalog'
import {
  NOT_STATED_IN_SOURCE,
  ORIGINAL_ENGLISH_LABEL,
  translatorCredit,
} from '@/lib/historical/provenance'

describe('translator credit', () => {
  it('prints the edition\'s own translator verbatim', () => {
    expect(translatorCredit('Rev. John Owen', false)).toEqual({
      kind: 'named',
      label: 'Rev. John Owen',
    })
  })

  it('treats NULL, empty and the sentinel as "the edition named nobody"', () => {
    for (const value of [null, undefined, '', '   ', NOT_STATED_IN_SOURCE, 'Not Stated In Source']) {
      expect(translatorCredit(value, false)).toEqual({
        kind: 'unstated',
        label: NOT_STATED_IN_SOURCE,
      })
    }
  })

  it('presents an English original as a language fact, not a missing translator', () => {
    expect(translatorCredit(NOT_STATED_IN_SOURCE, true)).toEqual({
      kind: 'original',
      label: ORIGINAL_ENGLISH_LABEL,
    })
    // A work that does have a named translator is never relabelled, even if
    // the catalogue accidentally marks it as an original.
    expect(translatorCredit('Albert C. Outler', true)).toEqual({
      kind: 'named',
      label: 'Albert C. Outler',
    })
  })
})

describe('original-English catalogue', () => {
  it('recognises the English originals the corpus stores', () => {
    expect(isOriginalEnglish('John Henry Newman', 'Apologia pro Vita Sua')).toBe(true)
    expect(isOriginalEnglish('John Bunyan', 'The Pilgrim\u2019s Progress')).toBe(true)
    expect(isOriginalEnglish('John Bunyan', "The Pilgrim's Progress")).toBe(true)
    expect(isOriginalEnglish('Jonathan Edwards', 'Sinners in the Hands of an Angry God')).toBe(true)
  })

  it('does not mistake a translation for an original', () => {
    expect(isOriginalEnglish('Augustine of Hippo', 'City of God')).toBe(false)
    expect(isOriginalEnglish('John Calvin', 'Institutes of the Christian Religion')).toBe(false)
    expect(isOriginalEnglish('Thomas Aquinas', 'Summa Theologica')).toBe(false)
  })
})
