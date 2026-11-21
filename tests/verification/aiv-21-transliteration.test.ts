/**
 * `aiv-21`: a different transliteration scheme is not a different word.
 *
 * The class is 115 `contradicted` rows that carry a
 * `wordStudies[N].transliteration` annotation. A transliteration annotation is
 * `weak`, so it never holds a badge by itself; each of those rows is red for a
 * sound class (`lexical-lemma`, `quote-occurrence` or `lexical-form`). The
 * annotation is a reader-facing explanation, and the asserted strings were the
 * same form under another scheme: spirantised `b`/`v`, `k`/`kh`/`ch`,
 * `p`/`f`, `ts`/`s`, `q`/`k`, a silent final he, or Greek `y`/`ou` for
 * upsilon. The old check compared the two strings byte for byte.
 *
 * The fold in `lib/verification/transliterate.ts` is **typed and positional**:
 * it expands only documented scheme spellings, keeps each ambiguity as a
 * separate alternative, and requires the consonant readings to agree position
 * by position in order. It is not a stem, a bag of letters or an edit-distance
 * threshold. The negative half of this file is what proves that: every
 * protected wrong form still fails, including the vowel-only pairs
 * (`ἀγαπάω`/`ἀγάπῃ`, `τίθειται`/`τέθειται`) that a looser fold would accept.
 */
import { describe, expect, it } from 'vitest'

import { compareTransliterations } from '@/lib/verification/transliterate'
import type { Language, LexicalClaim, VerseEvidence, VerseToken } from '@/lib/verification/types'
import { verifyClaims } from '@/lib/verification/verify'

/* -------------------------------------------------------------------------- */
/* The fold itself                                                            */
/* -------------------------------------------------------------------------- */

describe('aiv-21 — documented scheme differences match', () => {
  const hebrew: Array<[string, string]> = [
    // bgadkfat spirantisation: the same letter written b/v, p/f, k/kh.
    ['rav', 'rab'],
    ['yivnon', 'yibnon'],
    ['matsreph', 'masrep'],
    // chet written ch by one scheme and h by the other.
    ['luchot', 'luhot'],
    ['melech', 'melek'],
    ['batachti', 'batahti'],
    ['nicham', 'niham'],
    // tsade written ts and s; shin written sh and s.
    ['tsavvareinu', 'sawwarenu'],
    ['shloshét', 'sloset'],
    // qof written q and k.
    ['qāvaṣ', 'qabas'],
    // a silent final he.
    ['nakah', 'naka'],
    ['tovah', 'toba'],
    ['yaphah', 'yapa'],
    // a single epenthetic vowel the scheme may or may not write.
    ['uqerovai', 'uqrobay'],
    ['gedolah', 'gdola'],
    ['hineni', 'hinni'],
    // A dagesh forte written doubled by one scheme and single by the other.
    ['hinneni', 'hineni'],
  ]
  for (const [asserted, candidate] of hebrew) {
    it(`${asserted} / ${candidate}`, () => {
      expect(compareTransliterations(asserted, [candidate], 'hebrew')).toBe('match')
    })
  }

  const greek: Array<[string, string]> = [
    // upsilon written y and omicron-upsilon written ou.
    ['hupestrepsan', 'hypestrepsan'],
    ['ouranou', 'ouranoy'],
    ['hupodeigmata', 'hypodeigmata'],
    // nasal spellings: γγ/γκ vs ng/nk.
    ['eggizō', 'engizo'],
    ['anagkaion', 'anankaion'],
    // rough breathing on rho and the doubled rho.
    ['parrēsian', 'parrhesian'],
    ['erripsan', 'errhipsan'],
    // vowel length marks and the sigma/theta ordering.
    ['euēngelishtē', 'euengelisthe'],
    ['proskunēson', 'proskyneson'],
  ]
  for (const [asserted, candidate] of greek) {
    it(`${asserted} / ${candidate}`, () => {
      expect(compareTransliterations(asserted, [candidate], 'greek')).toBe('match')
    })
  }
})

describe('aiv-21 — a vocalisation difference is not adjudicable in Hebrew', () => {
  it('keeps the lemma’s vocalisation ambiguous (qedoshim / qadosh)', () => {
    // Zechariah 14:5: the verse’s form is plural and pointed; the corpus files
    // the lemma’s transliteration, which vocalises the same consonants
    // differently. That is not a false claim.
    expect(compareTransliterations('qedoshim', ['qadosh', 'qdsym'], 'hebrew')).toBe('scheme-variant')
  })

  it('does not call a vowel-quality difference a match (bosh / bush)', () => {
    expect(compareTransliterations('bosh', ['bush'], 'hebrew')).toBe('scheme-variant')
  })

  it('is strict for Greek: a substituted vowel is a different form', () => {
    expect(compareTransliterations('diakonēsen', ['diekonesen'], 'greek')).toBe('mismatch')
  })
})

/* -------------------------------------------------------------------------- */
/* The protected wrong forms still fail                                       */
/* -------------------------------------------------------------------------- */

describe('aiv-21 — the protected wrong forms are never a match', () => {
  const protectedPairs: Array<[string, string, Language]> = [
    // The named safety bar: a shared stem must not make the noun the verb.
    ['agapaō', 'agapē', 'greek'],
    ['legō', 'logos', 'greek'],
    ['telōnēs', 'telōnion', 'greek'],
    // Only the second vowel differs (i/e); Greek does not fold it.
    ['titheite', 'tetheite', 'greek'],
    ['pharmakon', 'pharmakos', 'greek'],
    // Hebrew vowel-only pairs: also not a match.
    ['davar', 'dever', 'hebrew'],
    ['shalom', 'shelam', 'hebrew'],
    // A different consonant in the same position.
    ['bayit', 'barit', 'hebrew'],
    // The one live pair that really is misspelled: rayonay ends in yod, and the
    // asserted string ends in l.
    ["ra'yonal", 'rayonay', 'hebrew'],
    // A silent final he and a dagesh-forte reduction may not be composed: the
    // first would drop the he of חָנָה and the second the final nun of חָנָן.
    ['chanah', 'chanan', 'hebrew'],
    // The same composition, in the live 1 Kings 4:9 claim: `chanah` for
    // חָנָן loses its final nun and must not be folded away.
    ['elon bet chanah', 'elonbetchanan', 'hebrew'],
    // A final kaf is not a silent he: `melech` ends in ך, not ה, and the `ch`
    // digraph must not license dropping the last consonant.
    ['melech', 'mele', 'hebrew'],
  ]
  for (const [left, right, language] of protectedPairs) {
    it(`${left} is not ${right}`, () => {
      expect(compareTransliterations(left, [right], language)).not.toBe('match')
    })
  }
})

/* -------------------------------------------------------------------------- */
/* End to end through the verifier                                            */
/* -------------------------------------------------------------------------- */

const HEBREW_TOKENS: Record<string, VerseToken[]> = {
  '1 Samuel 15:7': [{ form: 'נָכָה', lemma: 'נָכָה', strongs: 'H5221', transliteration: 'nakhah' }],
  // Unpointed in the corpus: the deterministic transliteration carries only
  // consonants, so the asserted vocalisation cannot be adjudicated.
  'Zechariah 14:5': [{ form: 'קדשים', lemma: 'קָדוֹשׁ', strongs: 'H6918', transliteration: 'qadosh' }],
  'Daniel 7:28': [{ form: 'רַעְיוֹנַי', lemma: 'רַעְיוֹן', strongs: 'H7476', transliteration: 'rayonay' }],
  // The vowel-only protected pair, in the corpus’s own pointed form.
  'Jude 1:21': [{ form: 'ἀγάπῃ', lemma: 'ἀγάπη', strongs: 'G26', transliteration: 'agapē' }],
}

function tokensFor(reference: string): VerseToken[] {
  return HEBREW_TOKENS[reference] ?? []
}

function transliterationClaim(
  reference: string,
  form: string,
  transliteration: string,
  language: Language,
): LexicalClaim {
  return {
    id: 'wordStudies[0]#lexical-transliteration:0',
    surface: 'aiv',
    field: 'wordStudies[0].transliteration',
    text: transliteration,
    kind: 'lexical',
    asserted: 'transliteration',
    verse: reference,
    language,
    form,
    transliteration,
  }
}

async function judge(claim: LexicalClaim, language: Language) {
  const tokens = tokensFor(claim.verse)
  const { results } = await verifyClaims([claim], {
    reference: claim.verse,
    language,
    tokens,
    oracle: {
      async verse(book, chapter, verse, language): Promise<VerseEvidence | null> {
        const reference = `${book} ${chapter}:${verse}`
        const verseTokens = tokensFor(reference)
        if (!verseTokens.length) return null
        return { reference, book, chapter, verse, language, tokens: verseTokens }
      },
      async chapterLastVerse() {
        return null
      },
    },
  })
  expect(results).toHaveLength(1)
  return results[0]
}

describe('aiv-21 — the verifier closes the scheme class without opening a hole', () => {
  it('supports nakah for the verse’s נָכָה', async () => {
    const result = await judge(transliterationClaim('1 Samuel 15:7', 'נָכָה', 'nakah', 'hebrew'), 'hebrew')
    expect(result.verdict).toBe('supported')
    expect(result.check).toBe('weak')
  })

  it('leaves an unpointed oracle unresolved rather than red (qedoshim / qdsym)', async () => {
    const result = await judge(
      transliterationClaim('Zechariah 14:5', 'קדשים', 'qedoshim', 'hebrew'),
      'hebrew',
    )
    expect(result.verdict).toBe('unresolved')
    expect(result.action).toBe('keep')
    expect(result.evidence).toContain('different vocalisation')
  })

  it('still contradicts a wrong final consonant (ra’yonal / rayonay)', async () => {
    const result = await judge(transliterationClaim('Daniel 7:28', 'רַעְיוֹנַי', "ra'yonal", 'hebrew'), 'hebrew')
    expect(result.verdict).toBe('contradicted')
    expect(result.action).toBe('annotate')
  })

  it('still contradicts ἀγαπάω for the verse’s ἀγάπῃ through the transliteration path', async () => {
    const result = await judge(transliterationClaim('Jude 1:21', 'ἀγάπῃ', 'agapaō', 'greek'), 'greek')
    expect(result.verdict).toBe('contradicted')
  })
})
