import { describe, expect, it } from 'vitest'
import { greekInflectedSpellings } from '@/lib/services/greek-inflection'
import { hebrewCoreAliasKeys, hebrewPluralSpellings } from '@/lib/services/transliteration-match'

/**
 * Both folds are spelling claims about one entry, so the tests here are about
 * what each one *refuses* as much as what it produces.
 */
describe('Greek case endings: generated from the lemma, matched exactly', () => {
  const forms = (lemma: string) => greekInflectedSpellings(lemma)

  it('writes the genitive of the second declension', () => {
    expect(forms('theos')).toContain('theou')
    expect(forms('christos')).toContain('christou')
    expect(forms('kyrios')).toContain('kyriou')
    expect(forms('logos')).toContain('logou')
    expect(forms('doulos')).toContain('doulou')
  })

  it('writes the syncopated genitive of a liquid stem', () => {
    expect(forms('pater')).toContain('patros')
    expect(forms('soter')).toContain('soteros')
  })

  it('writes the -mat- stem of a -ma neuter', () => {
    expect(forms('soma')).toContain('somatos')
    expect(forms('pneuma')).toContain('pneumatos')
  })

  it('writes the third-declension genitives of -is stems', () => {
    expect(forms('pistis')).toContain('pisteos')
    expect(forms('charis')).toContain('charitos')
    expect(forms('elpis')).toContain('elpidos')
  })

  it('writes the contracted -ou of a -ous stem', () => {
    expect(forms('iesous')).toContain('iesou')
  })

  it('refuses to delete an ending into a stem', () => {
    // The reader's `nom` must stay a sound-alike band guess, not a spelling of
    // nomos: nothing generates `nom`, because `-os` is replaced, never removed.
    expect(forms('nomos')).not.toContain('nom')
    expect(forms('nomos')).toContain('nomou')
    // Short lemmas are left alone: a two-letter paradigm cell is a coincidence.
    expect(forms('os')).toEqual([])
  })

  it('never claims a form from a different lemma', () => {
    expect(forms('theos')).not.toContain('theatron')
    expect(forms('logos')).not.toContain('logion')
    expect(forms('pater')).not.toContain('patris')
  })
})

describe('Hebrew core spellings: elision and the construct plural', () => {
  it('elides one first vowel and no more', () => {
    expect(hebrewCoreAliasKeys('berit')).toContain('brit')
    expect(hebrewCoreAliasKeys('kavod')).toContain('kvod')
    expect(hebrewCoreAliasKeys('davar')).toContain('dvar')
    expect(hebrewCoreAliasKeys('shalom')).toContain('shlom')
    // A second elision would produce a consonant skeleton (`bn`), which round 5
    // refused because it makes `kol` a neighbour of `kalah`.
    expect(hebrewCoreAliasKeys('berit')).not.toContain('brt')
  })

  it('writes the construct plural of an absolute plural and of a singular core', () => {
    expect(hebrewCoreAliasKeys('shnayim')).toContain('shnei')
    expect(hebrewCoreAliasKeys('elohim')).toContain('elohei')
    expect(hebrewCoreAliasKeys('ben')).toContain('bnei')
  })

  it('does not invent a stem change it cannot derive', () => {
    // `bayit` → `batei` changes the stem vowel. The rule refuses to guess.
    expect(hebrewCoreAliasKeys('bayit')).not.toContain('batei')
  })
})

describe('Hebrew plurals: the ending attaches to the canonical key only', () => {
  it('writes the plural of a final-a noun with -ot in place of the a', () => {
    // סֻכָּה → סֻכּוֹת, שָׁבוּעַ → שָׁבוּעוֹת, תּוֹרָה → תּוֹרוֹת.
    expect(hebrewPluralSpellings('suk.kah')).toContain('sukot')
    expect(hebrewPluralSpellings('sha.vu.a')).toContain('shabuot')
    expect(hebrewPluralSpellings('to.rah')).toContain('torot')
    expect(hebrewPluralSpellings('mits.vah')).toContain('mitsbot')
  })

  it('writes the -im plural of a singular key', () => {
    expect(hebrewPluralSpellings('chay')).toContain('chayim')
    // The canonical key has already applied bet/vet (`davar` → `dabar`), so the
    // plural is `dabarim`; no vowel alternation is invented on top.
    expect(hebrewPluralSpellings('davar')).toContain('dabarim')
  })

  it('never builds a plural on a literal or pausal fallback', () => {
    // הֶאָח “Aha!” is stored `he.ach`: the pausal fold `haach` plus `-ot` is the
    // reader's `ha'achot` (“the sisters”). Only the canonical `heak` is used.
    const keys = hebrewPluralSpellings('he.ach')
    expect(keys).toContain('heakot')
    expect(keys).not.toContain('haachot')
    expect(keys).not.toContain('heachot')
  })

  it('refuses a key too short to be a word', () => {
    expect(hebrewPluralSpellings('os')).toEqual([])
    expect(hebrewPluralSpellings('')).toEqual([])
  })
})
