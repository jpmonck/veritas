/**
 * The unresolved-word signal: what the lexicon says about a transliterated
 * token, and — just as important — what it refuses to say.
 *
 * These are pure tests over a fake catalogue. Nothing here reaches Supabase:
 * the resolver is separated from the cached catalogue fetch precisely so the
 * claim ("`mor` is H4753") can be asserted without a network round trip.
 */
import { describe, expect, it } from 'vitest'
import type { LexiconEntry } from '@/lib/services/lexicon-catalog'
import {
  BOX_LOOKUP_BUDGET_MS,
  BOX_LOOKUP_MAX_TOKENS,
  boxLatinTokens,
  buildLatinAliasIndex,
  describeLatinTokens,
  resolveLatinTokens,
} from '@/lib/translate-box/lexicon-signal'

function entry(overrides: Partial<LexiconEntry> & Pick<LexiconEntry, 'strongsNumber' | 'transliteration'>): LexiconEntry {
  return {
    language: 'hebrew',
    lemma: '',
    phonetic: '',
    definition: '',
    partOfSpeech: '',
    frequency: 0,
    semanticDomain: [],
    ...overrides,
  }
}

const MOR = entry({
  strongsNumber: 'H4753',
  lemma: 'מֹר',
  transliteration: 'mor',
  definition: 'myrrh\n\n1) myrrh 1a) an Arabian gum from the bark of a tree',
  frequency: 12,
})

const SHADDAI = entry({
  strongsNumber: 'H7706',
  lemma: 'שַׁדַּי',
  transliteration: 'shad.day',
  definition: 'Almighty\n\nShaddai, the Almighty (God)',
  frequency: 48,
})

/** Aramaic "to strive"; the corpus stores it dotted, as `she.dar`. */
const SHEDAR = entry({
  strongsNumber: 'H7712',
  lemma: 'שְׁדַר',
  transliteration: 'she.dar',
  definition: 'to strive\n\n(Ithpael) to struggle, strive',
  frequency: 1,
})

const UNSHEDAR = entry({
  strongsNumber: 'H793',
  lemma: 'אֶ֫שֶׁד',
  transliteration: 'e.shed',
  definition: 'slope',
  frequency: 1,
})

describe('tokens are the Latin words a reader typed', () => {
  it('splits on punctuation and drops fragments too short to be a claim', () => {
    expect(boxLatinTokens('shedar mor')).toEqual(['shedar', 'mor'])
    expect(boxLatinTokens('Shedar, mor.')).toEqual(['Shedar', 'mor'])
    expect(boxLatinTokens('a b mor')).toEqual(['mor'])
  })

  it('deduplicates the same word written twice', () => {
    expect(boxLatinTokens('mor mor Mor')).toEqual(['mor'])
  })

  it('ignores anything that is not Latin letters', () => {
    expect(boxLatinTokens('בְּרֵאשִׁית בָּרָא')).toEqual([])
    expect(boxLatinTokens('λόγος')).toEqual([])
    expect(boxLatinTokens('1234')).toEqual([])
  })
})

describe('a token either names an entry or it does not', () => {
  const index = buildLatinAliasIndex([MOR, SHADDAI, SHEDAR, UNSHEDAR])

  it('resolves the reported word: mor is H4753 "myrrh"', () => {
    const [reading] = resolveLatinTokens(['mor'], index, new Set())
    expect(reading?.resolved).toBe(true)
    expect(reading?.strongsNumber).toBe('H4753')
    expect(reading?.lemma).toBe('מֹר')
    // The gloss is the stored first line, not a model's summary.
    expect(reading?.gloss).toBe('myrrh')
  })

  it('reaches a dotted stored spelling through the documented equivalences', () => {
    // `shad.day` → `shadday` (the i/y spelling is a different transliteration
    // and is deliberately NOT treated as the same word) and `she.dar` →
    // `shedar` (a dot marks a syllable boundary, not a letter).
    expect(resolveLatinTokens(['shadday'], index, new Set())[0]?.strongsNumber).toBe('H7706')
    expect(resolveLatinTokens(['shedar'], index, new Set(['H7712']))[0]?.strongsNumber).toBe(
      'H7712',
    )
  })

  it('labels an entry the Aramaic table carries as Aramaic, and never guesses one', () => {
    const [shedar] = resolveLatinTokens(['shedar'], index, new Set(['H7712']))
    expect(shedar?.language).toBe('aramaic')
    const [mor] = resolveLatinTokens(['mor'], index, new Set(['H7712']))
    expect(mor?.language).toBe('hebrew')
  })

  it('reports a word the catalogue does not hold as unresolved', () => {
    const [shedar, mor] = resolveLatinTokens(['shedar', 'mor'], buildLatinAliasIndex([MOR]), new Set())
    expect(shedar).toEqual({
      token: 'shedar',
      resolved: false,
      strongsNumber: null,
      lemma: null,
      gloss: null,
      language: null,
    })
    expect(mor.resolved).toBe(true)
  })

  it('is an identity check, not a sound-alike guess', () => {
    // `sheddar` and `shedar` ARE the same spelling under the corpus's dagesh
    // rule, so that is a match. Different words are not.
    expect(resolveLatinTokens(['sheddar'], index, new Set())[0]?.resolved).toBe(true)
    expect(resolveLatinTokens(['sheder'], index, new Set())[0]?.resolved).toBe(false)
    // A different word that merely starts with the same letters is not a match.
    expect(resolveLatinTokens(['mori'], index, new Set())[0]?.resolved).toBe(false)
  })
})

describe('the check stays cheap and refuses questions it cannot answer', () => {
  it('asks nothing about a non-Latin script', async () => {
    expect(await describeLatinTokens('בְּרֵאשִׁית בָּרָא אֱלֹהִים')).toBeNull()
    expect(await describeLatinTokens('λόγος')).toBeNull()
  })

  it('asks nothing about a sentence', async () => {
    expect(await describeLatinTokens('one two three four five six seven')).toBeNull()
  })

  it('bounds both the token count and the wall-clock wait', () => {
    expect(BOX_LOOKUP_MAX_TOKENS).toBeLessThanOrEqual(6)
    // The catalogues are cached for ten minutes; a cold fetch was measured at
    // ~2 s, so a reader must never wait that long for a nicety.
    expect(BOX_LOOKUP_BUDGET_MS).toBeLessThanOrEqual(300)
  })
})
