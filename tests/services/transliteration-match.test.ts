import { describe, expect, it } from 'vitest'
import {
  attestedComposition,
  decomposeFusedForm,
  describeDecomposition,
  foldTransliteration,
  HEBREW_BOUND_PREFIXES,
  matchPrefixedKey,
  prefixedTransliterationKeys,
} from '@/lib/services/transliteration-match'

describe('foldTransliteration', () => {
  it('folds every spelling a reader types for Genesis 1:1’s first token to one key', () => {
    for (const typed of ['bereshit', 'bərēšîṯ', 'Bereshit', 'Bərēšîṯ', 'berěšit']) {
      expect(foldTransliteration(typed), typed).toBe('bereshit')
    }
  })

  it('folds the apostrophe spelling to the bare-prefix key', () => {
    // The apostrophe marks the morpheme boundary, so folding removes it and
    // leaves the prefix unwritten with its vowel: `breshit`, the key the
    // bare-prefix composition produces. Both keys reach H7225.
    expect(foldTransliteration("b'reshit")).toBe('breshit')
    expect(matchPrefixedKey('reshit', 'breshit')?.prefix.strongsNumber).toBe('H9003')
  })

  it('keeps the lexical core distinct from the fused spelling', () => {
    expect(foldTransliteration('reshit')).toBe('reshit')
    expect(foldTransliteration('rēʾšît')).toBe('reshit')
    expect(foldTransliteration('reshit')).not.toBe(foldTransliteration('bereshit'))
  })

  it('removes apostrophes, quotes, spaces, slashes and dots', () => {
    expect(foldTransliteration("be'reshit")).toBe('bereshit')
    expect(foldTransliteration('be reshit')).toBe('bereshit')
    expect(foldTransliteration('bə/rē.šîṯ')).toBe('bereshit')
    expect(foldTransliteration('  Bərēšîṯ  ')).toBe('bereshit')
  })

  it('maps š to sh rather than losing the h', () => {
    // NFD alone would strip the caron and leave "s"; the documented order
    // expands š before decomposition so this stays two letters.
    expect(foldTransliteration('šālôm')).toBe('shalom')
  })
})

describe('matchPrefixedKey', () => {
  it('reaches H7225 from the vocalised and the bare prefixed spelling', () => {
    expect(matchPrefixedKey('reshit', 'bereshit')?.prefix.strongsNumber).toBe('H9003')
    expect(matchPrefixedKey('reshit', 'breshit')?.prefix.strongsNumber).toBe('H9003')
  })

  it('does not match the core alone', () => {
    expect(matchPrefixedKey('reshit', 'reshit')).toBeNull()
  })

  it('does not match an unrelated transliteration', () => {
    expect(matchPrefixedKey('reshit', 'bara')).toBeNull()
    expect(matchPrefixedKey('', 'bereshit')).toBeNull()
  })

  it('marks the article/interrogative key as ambiguous', () => {
    const match = matchPrefixedKey('shamayim', 'hashamayim')
    expect(match?.prefix.strongsNumber).toBe('H9009')
    expect(match?.prefix.role).toBe('article')
    expect(match?.ambiguous).toBe(true)
    expect(match?.candidates).toEqual(['H9009', 'H9008'])
  })

  it('generates both readings for every prefix in the inventory', () => {
    const keys = prefixedTransliterationKeys('reshit').map((item) => item.key)
    expect(keys).toContain('bereshit')
    expect(keys).toContain('breshit')
    expect(keys).toContain('hareshit')
    expect(keys).toContain('vareshit')
    expect(keys).toContain('vereshit')
  })
})

describe('decomposeFusedForm', () => {
  it('names Genesis 1:1’s preposition and keeps the core as H7225', () => {
    const decomposition = decomposeFusedForm({
      form: 'בְּ/רֵאשִׁ֖ית',
      morphologicalCode: 'HR/Ncfsa',
      coreStrongsNumber: 'H7225',
    })

    expect(decomposition).not.toBeNull()
    expect(decomposition?.codesAligned).toBe(true)
    expect(decomposition?.parts).toHaveLength(2)
    expect(decomposition?.parts[0]).toMatchObject({
      surface: 'בְּ',
      kind: 'prefix',
      role: 'preposition',
      name: 'preposition',
      gloss: 'in',
      strongsNumber: 'H9003',
      strongsSource: 'prefix-inventory',
    })
    expect(decomposition?.parts[1]).toMatchObject({
      surface: 'רֵאשִׁ֖ית',
      kind: 'core',
      name: 'lexical core',
      strongsNumber: 'H7225',
      strongsSource: 'entry',
    })
  })

  it('names the article distinctly from the preposition', () => {
    const decomposition = decomposeFusedForm({
      form: 'הַ/שָּׁמַ֖יִם',
      morphologicalCode: 'HTd/Ncmpa',
      coreStrongsNumber: 'H8064',
    })
    const [article, core] = decomposition?.parts ?? []
    expect(article).toMatchObject({
      role: 'article',
      name: 'article',
      gloss: 'the',
      strongsNumber: 'H9009',
    })
    expect(core).toMatchObject({ name: 'lexical core', strongsNumber: 'H8064' })
    expect(article.name).not.toBe('connector')
  })

  it('names a conjunction and the direct-object marker, never a generic connector', () => {
    const decomposition = decomposeFusedForm({
      form: 'וְ/אֵ֥ת',
      morphologicalCode: 'HC/To',
      coreStrongsNumber: 'H853',
    })
    const [conjunction, core] = decomposition?.parts ?? []
    expect(conjunction).toMatchObject({
      role: 'conjunction',
      name: 'conjunction',
      gloss: 'and',
      strongsNumber: 'H9002',
    })
    expect(core).toMatchObject({
      role: 'object_marker',
      name: 'direct-object marker',
      strongsNumber: 'H853',
      strongsSource: 'entry',
    })

    const names = (decomposition?.parts ?? []).map((part) => part.name)
    expect(new Set(names).size).toBe(names.length)
    expect(names).not.toContain('connector')
  })

  it('flags an article contracted into the same written segment (stored code Rd)', () => {
    const decomposition = decomposeFusedForm({
      form: 'לָ/רֵאשִׁ֣ית',
      morphologicalCode: 'HRd/Ncfsa',
      coreStrongsNumber: 'H7225',
    })
    expect(decomposition?.parts[0]).toMatchObject({ role: 'preposition', strongsNumber: 'H9005' })
    expect(decomposition?.parts[0].note).toContain('article is contracted')
  })

  it('refuses to assign roles when the code does not segment the form the same way', () => {
    const decomposition = decomposeFusedForm({
      form: 'בְּ/רֵאשִׁ֖ית',
      morphologicalCode: 'HR',
      coreStrongsNumber: 'H7225',
    })
    expect(decomposition?.codesAligned).toBe(false)
    expect(decomposition?.parts.every((part) => part.strongsNumber === null)).toBe(true)
    expect(decomposition?.parts.every((part) => part.kind === 'unknown')).toBe(true)
  })

  it('returns null for an unsegmented form', () => {
    expect(
      decomposeFusedForm({ form: 'רֵאשִׁ֖ית', morphologicalCode: 'HNcfsa', coreStrongsNumber: 'H7225' }),
    ).toBeNull()
  })

  it('does not give an Aramaic suffix article the Hebrew article number', () => {
    const decomposition = decomposeFusedForm({
      form: 'מַלְכָּ֕/א',
      morphologicalCode: 'ANcmsd/Td',
      coreStrongsNumber: 'H4430',
      language: 'aramaic',
    })
    const article = decomposition?.parts[1]
    expect(article?.kind).toBe('suffix')
    expect(article?.name).toBe('article (suffix)')
    expect(article?.strongsNumber).toBeNull()
  })
})

describe('describeDecomposition', () => {
  it('attributes the hit to the lexical core and names the extra bound morpheme', () => {
    const decomposition = decomposeFusedForm({
      form: 'בְּ/רֵאשִׁ֖ית',
      morphologicalCode: 'HR/Ncfsa',
      coreStrongsNumber: 'H7225',
    })
    const sentence = describeDecomposition(decomposition!, {
      strongsNumber: 'H7225',
      lemma: 'רֵאשִׁית',
    })
    expect(sentence).toContain('lexical entry H7225 רֵאשִׁית')
    expect(sentence).toContain('preposition בְּ')
    expect(sentence).toContain('“in”')
    expect(sentence).toContain('H9003')
    expect(sentence).toContain('not part of this headword')
    expect(sentence).not.toContain('connector')
  })

  it('never claims a bound part for a form that is not fused', () => {
    const decomposition = decomposeFusedForm({
      form: 'בְּ/רֵאשִׁ֖ית',
      morphologicalCode: 'HR/Ncfsa',
      coreStrongsNumber: 'H7225',
    })
    const sentence = describeDecomposition(
      { ...decomposition!, parts: [decomposition!.parts[1]] },
      { strongsNumber: 'H7225', lemma: 'רֵאשִׁית' },
    )
    expect(sentence).toContain('not stored as a fused form')
  })
})

/**
 * Composition alone is not evidence. `bara` composes as `b` + `ara` onto H772
 * "earth", but the corpus never writes that two-part token: Daniel 7:23 has
 * three parts (the Aramaic article is a suffix), and H690's only segmented form
 * carries a conjunction. A card may only be built on a form the corpus writes.
 */
describe('attestedComposition', () => {
  const daniel = decomposeFusedForm({
    form: 'בְ/אַרְעָ֔/א',
    morphologicalCode: 'AR/Ncfsd/Td',
    coreStrongsNumber: 'H772',
  })
  const ara = decomposeFusedForm({
    form: 'וַ/אְרָֽא',
    morphologicalCode: 'HC/Np',
    coreStrongsNumber: 'H690',
  })
  const ar = decomposeFusedForm({
    form: 'בְּ/עָ֑ר',
    morphologicalCode: 'HR/Np',
    coreStrongsNumber: 'H6144',
  })
  const suffix = decomposeFusedForm({
    form: 'עָרֶֽ/ךָ',
    morphologicalCode: 'HNcmsc/Sp2ms',
    coreStrongsNumber: 'H6145',
  })
  const genesis = decomposeFusedForm({
    form: 'בְּ/רֵאשִׁ֖ית',
    morphologicalCode: 'HR/Ncfsa',
    coreStrongsNumber: 'H7225',
  })

  it('accepts a two-part form whose prefix number the typed key implies', () => {
    expect(attestedComposition(genesis, ['H9003'])).toBe(true)
    expect(attestedComposition(ar, ['H9003'])).toBe(true)
  })

  it('rejects a form with a third bound part', () => {
    // `bə` + `ar` + `a`, not `bara`.
    expect(daniel?.parts).toHaveLength(3)
    expect(attestedComposition(daniel, ['H9003'])).toBe(false)
  })

  it('rejects a form whose bound part is a conjunction, not the typed prefix', () => {
    expect(attestedComposition(ara, ['H9003'])).toBe(false)
  })

  it('rejects a form whose second part is a pronoun suffix', () => {
    expect(attestedComposition(suffix, ['H9003'])).toBe(false)
  })

  it('rejects a prefix number the typed key cannot produce', () => {
    // Jeremiah 10:11 carries H9006 "from"; a card must not name H9003.
    const jeremiah = decomposeFusedForm({
      form: 'מֵֽ/אַרְעָ֛/א',
      morphologicalCode: 'AR/Ncfsd/Td',
      coreStrongsNumber: 'H772',
    })
    expect(attestedComposition(jeremiah, ['H9003'])).toBe(false)
    expect(attestedComposition(null, ['H9003'])).toBe(false)
    // A code that does not line up with the written parts assigns no roles.
    const misaligned = decomposeFusedForm({
      form: 'בְּ/עָ֑ר',
      morphologicalCode: 'HR',
      coreStrongsNumber: 'H6144',
    })
    expect(attestedComposition(misaligned, ['H9003'])).toBe(false)
  })
})

describe('HEBREW_BOUND_PREFIXES', () => {
  it('uses the corpus’s own separate numbers and names no generic connector', () => {
    const byNumber = new Map(HEBREW_BOUND_PREFIXES.map((prefix) => [prefix.strongsNumber, prefix]))
    expect(byNumber.get('H9003')).toMatchObject({ role: 'preposition', label: 'preposition בְּ', gloss: 'in' })
    expect(byNumber.get('H9009')).toMatchObject({ role: 'article', label: 'article הַ', gloss: 'the' })
    expect(byNumber.get('H9002')).toMatchObject({ role: 'conjunction', label: 'conjunction וְ', gloss: 'and' })
    expect(HEBREW_BOUND_PREFIXES.some((prefix) => /connector/i.test(prefix.label))).toBe(false)
  })
})
