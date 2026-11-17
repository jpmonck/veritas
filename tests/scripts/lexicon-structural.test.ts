import { describe, expect, it } from 'vitest'

import {
  hasLexicalLetters,
  lemmaCoverage,
  referenceAgrees,
  sameLetters,
  tokenWords,
  wordCorresponds,
} from '../../scripts/lib/lexicon-structural'

/**
 * Calibration for the structural audit. Each case is a defect the audit must
 * find or a false positive it must not repeat; the comments say which.
 */

describe('tokenWords', () => {
  it('splits the corpus clitic and maqaf separators', () => {
    expect(tokenWords('hebrew', 'לְ/בֵ֥ית')).toEqual(['לְ', 'בֵ֥ית'])
    expect(tokenWords('hebrew', 'בֵּית־עֵקֶד')).toEqual(['בֵּית', 'עֵקֶד'])
  })

  it('keeps Greek letters instead of stripping them as non-Hebrew', () => {
    expect(tokenWords('greek', 'λόγος, λόγου')).toEqual(['λόγος', 'λόγου'])
  })

  it('does not treat Strong’s punctuation pseudo-entries as lexemes', () => {
    expect(hasLexicalLetters('א/')).toBe(true)
    expect(hasLexicalLetters('-')).toBe(false)
    expect(hasLexicalLetters('|')).toBe(false)
  })
})

describe('wordCorresponds', () => {
  it('matches a Hebrew form that differs only by pointing', () => {
    expect(wordCorresponds('בֵּית', 'בֵּ֣ית')).toBe(true)
  })

  it('matches an inflected plural to its absolute lemma', () => {
    expect(wordCorresponds('בָּצָל', 'בְּצָלִ֖ים')).toBe(true)
    expect(wordCorresponds('בַּעֲלָה', 'בַּעֲלַ֣ת')).toBe(true)
  })

  it('does not let a preposition stand for a compound name', () => {
    expect(wordCorresponds('בֵּית', 'בְּ')).toBe(false)
    expect(wordCorresponds('עֵקֶד', 'בְּ')).toBe(false)
  })

  it('rejects the H1113 misfiling: spoil/plunder is not Belshazzar', () => {
    expect(wordCorresponds('בִּזְבָּז', 'בֵּלְשַׁאצַּ֣ר')).toBe(false)
  })

  it('rejects the H5868 misfiling: cohabitation is not Ayam', () => {
    expect(wordCorresponds('עוֹנָה', 'בַּ/עְיָ֣ם')).toBe(false)
  })

  it('folds Greek accents and matches inflected Greek', () => {
    expect(wordCorresponds('τούτῳ', 'τούτῳ')).toBe(true)
    expect(wordCorresponds('λόγος', 'λόγῳ')).toBe(true)
    expect(wordCorresponds('λόγος', 'λόγον')).toBe(true)
  })

  it('matches an all-guttural lemma whose consonant skeleton is empty (H636 אָע)', () => {
    // The skeleton drops א and ע as silent, so both sides used to compare as ''
    // and fail even against themselves. Bare letters are exact, not permissive.
    expect(wordCorresponds('אָע', 'אָ֣ע')).toBe(true)
    expect(wordCorresponds('אָע', 'אָע֙')).toBe(true)
    expect(wordCorresponds('אָע', 'אָעָא')).toBe(false)
  })
})

describe('lemmaCoverage', () => {
  it('covers a compound name split across two corpus tokens (H1027)', () => {
    expect(lemmaCoverage('hebrew', 'בֵּית הָרָם', ['בֵּ֣ית', 'הָרָם֩'])).toBe(1)
  })

  it('does not cover a compound name with only one half present', () => {
    expect(lemmaCoverage('hebrew', 'בֵּית הָרָם', ['בֵּ֣ית'])).toBe(0.5)
  })

  it('does not cover the corrupted H7462 lemma from רעה forms', () => {
    expect(lemmaCoverage('hebrew', 'בֵּית־עֵקֶד', ['רֹעֶה', 'רָעוּ', 'וְרָעוּ'])).toBe(0)
  })

  it('covers the repaired H7462 lemma', () => {
    expect(lemmaCoverage('hebrew', 'רָעָה', ['רֹעֶה', 'רָעוּ', 'וְרָעוּ'])).toBe(1)
  })

  it('covers H636 אָע from the Ezra forms, determined state included', () => {
    expect(lemmaCoverage('aramaic', 'אָע', ['אָעָ֥/א', 'אָ֣ע', 'אָע֙', 'וְ/אָ֖ע', 'אָעָ֣/א'])).toBe(1)
  })
})

describe('sameLetters', () => {
  it('ignores vocalisation but not letters', () => {
    expect(sameLetters('בֵּלְשַׁאצַּר', 'בֵּלְשַׁאצַּר')).toBe(true)
    expect(sameLetters('אָע', 'אָעָא')).toBe(false)
    expect(sameLetters('', '')).toBe(false)
  })
})

describe('referenceAgrees', () => {
  it('accepts the number’s own headword', () => {
    expect(referenceAgrees('hebrew', 'רָעָה', ['רָעָה', 'רֹעִי'])).toBe(true)
  })

  it('rejects Elijah on H450, whose headword is Eliada', () => {
    expect(referenceAgrees('aramaic', 'אֶלְיָהוּ', ['אֶלְיָדָע'])).toBe(false)
  })

  it('rejects bizbaz on H1113, whose headword is Belshazzar', () => {
    expect(referenceAgrees('aramaic', 'בִּזְבָּז', ['בֵּלְשַׁאצַּר', 'בֵּלְשַׁאצַּר'])).toBe(false)
  })

  it('rejects atha on H783, whose headword is Artaxerxes', () => {
    expect(referenceAgrees('aramaic', 'אֲתָה', ['אַרְתַּחְשַׁשְׁתָּא'])).toBe(false)
  })
})
