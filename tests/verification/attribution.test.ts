/**
 * Regression tests for the three attribution defects the `07d70b1` audit found
 * in the `aiv-4` verifier (`aiv-5`).
 *
 * All three had the same shape: the check was sound on the parsing it was handed
 * but wrong about *which* text the parsing belonged to, so a true statement
 * about the verse was graded false. A wrong contradiction is worse than an
 * honest gap — it strips a quotation the reader should see and downgrades the
 * whole row — so each case asserts both directions: the attribution case is
 * unresolved, and a genuine contradiction of the same shape is still caught.
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '../../lib/verification/extract'
import { greekConstructions, morphCarriesConstruction } from '../../lib/verification/morphology'
import { verifyAivTranslation } from '../../lib/verification'
import type {
  ExtractionContext,
} from '../../lib/verification/extract'
import type { Language, NormalizedAivPayload, Oracle, VerseEvidence, VerseToken } from '../../lib/verification/types'

class StubOracle implements Oracle {
  constructor(private readonly verses: Record<string, VerseToken[]>) {}

  async verse(book: string, chapter: number, verse: number, language: Language): Promise<VerseEvidence | null> {
    const key = `${book} ${chapter}:${verse}`
    const tokens = this.verses[key]
    if (!tokens) return null
    return { reference: key, book, chapter, verse, language, tokens }
  }

  async chapterLastVerse(): Promise<number | null> {
    return 36
  }
}

const tokens = (rows: Array<[string, string]>): VerseToken[] =>
  rows.map(([form, morph], index) => ({ position: index + 1, form, morph }))

/** 1 Peter 5:6. */
const FIRST_PETER_5_6 = tokens([
  ['Ταπεινώθητε', 'V-APM-2P'],
  ['οὖν', 'CONJ'],
  ['ὑπὸ', 'PREP'],
  ['τὴν', 'T-ASF'],
  ['κραταιὰν', 'A-ASF'],
  ['χεῖρα', 'N-ASF'],
  ['τοῦ', 'T-GSM'],
  ['θεοῦ', 'N-GSM'],
  ['ἵνα', 'CONJ'],
  ['ὑμᾶς', 'P-2AP'],
  ['ὑψώσῃ', 'V-AAS-3S'],
  ['ἐν', 'PREP'],
  ['καιρῷ', 'N-DSM'],
])

/** Luke 14:11, the cross-reference the insight names. */
const LUKE_14_11 = tokens([
  ['ὅτι', 'CONJ'],
  ['πᾶς', 'A-NSM'],
  ['ὁ', 'T-NSM'],
  ['ὑψῶν', 'V-PAP-NSM'],
  ['ἑαυτὸν', 'F-3ASM'],
  ['ταπεινωθήσεται', 'V-FPI-3S'],
])

const ORACLE = new StubOracle({ '1 Peter 5:6': FIRST_PETER_5_6, 'Luke 14:11': LUKE_14_11 })

const CONTEXT: ExtractionContext = {
  reference: '1 Peter 5:6',
  language: 'greek',
  verseForms: FIRST_PETER_5_6.map((token) => token.form),
  promptLexicalLimit: 12,
}

async function verify(payload: NormalizedAivPayload) {
  return verifyAivTranslation({
    payload,
    reference: '1 Peter 5:6',
    language: 'greek',
    tokens: FIRST_PETER_5_6,
    chapterLastVerse: 14,
    oracle: ORACLE,
    origin: 'cache-recheck',
  })
}

function study(fields: Record<string, unknown>): Record<string, unknown> {
  return { transliteration: 'x', definition: 'a gloss', ...fields }
}

describe('aiv-5 greek parsing reads the case TAGNT actually wrote', () => {
  it('does not read the negative particle as a case', () => {
    // `PRT-N` starts with P and its second character is N; reading the chunk's
    // first character as a case produced "μή is parsed PRT-N (case
    // nominative)" in every stored annotation.
    expect(greekConstructions('PRT-N')).toEqual([])
    expect(greekConstructions('PREP')).toEqual([])
    expect(greekConstructions('CONJ')).toEqual([])
  })

  it('reads the case of a personal or demonstrative pronoun', () => {
    expect(greekConstructions('P-1AS')).toEqual(['greek.case.accusative'])
    expect(greekConstructions('P-2AP')).toEqual(['greek.case.accusative'])
    expect(greekConstructions('D-GPN')).toEqual(['greek.case.genitive'])
    expect(greekConstructions('I-ASN')).toEqual(['greek.case.accusative'])
    expect(greekConstructions('F-3ASM')).toEqual(['greek.case.accusative'])
  })

  it('still reads the ordinary nominal shapes', () => {
    expect(greekConstructions('N-NSF')).toEqual(['greek.case.nominative'])
    expect(greekConstructions('T-GSM')).toEqual(['greek.case.genitive'])
    expect(greekConstructions('V-PAP-NSM').sort()).toEqual(
      ['greek.case.nominative', 'greek.mood.participle', 'greek.tense.present', 'greek.voice.active'].sort(),
    )
  })

  it('separates what a parse can carry from what it says', () => {
    // A preposition never carries a case and an article never carries a mood.
    expect(morphCarriesConstruction('greek', 'PREP', 'greek.case.genitive')).toBe(false)
    expect(morphCarriesConstruction('greek', 'T-NSM', 'greek.mood.participle')).toBe(false)
    expect(morphCarriesConstruction('greek', 'N-NSM', 'greek.tense.present')).toBe(false)
    // But a verb does carry tense and mood, a participle carries case, an
    // article carries case, and a Hebrew verb carries its stem.
    expect(morphCarriesConstruction('greek', 'V-AAI-3S', 'greek.tense.perfect')).toBe(true)
    expect(morphCarriesConstruction('greek', 'V-PAP-NSM', 'greek.case.accusative')).toBe(true)
    expect(morphCarriesConstruction('greek', 'T-ASF', 'greek.case.genitive')).toBe(true)
    expect(morphCarriesConstruction('hebrew', 'HVqp3ms', 'hebrew.stem.piel')).toBe(true)
    expect(morphCarriesConstruction('hebrew', 'HNcmpa', 'hebrew.stem.piel')).toBe(false)
  })
})

describe('aiv-5 a grammar note about a construction is not a claim about the particle', () => {
  it('leaves "the article with the participle" unresolved instead of falsely annotating τὴν', async () => {
    const outcome = await verify({
      translation: 'Humble yourselves, therefore, under the mighty hand of God.',
      wordStudies: [
        study({
          word: 'τὴν',
          transliteration: 'tēn',
          definition: 'the',
          contextualMeaning: 'The article τὴν with the participle marks the substantive.',
          significance: 'It names the one who exalts himself.',
        }),
      ],
    })
    const morphology = outcome.results.filter((result) => result.claim.kind === 'morphology')
    expect(morphology.length).toBeGreaterThan(0)
    for (const result of morphology) {
      expect(result.verdict).toBe('unresolved')
      expect(result.action).toBe('keep')
      expect(result.evidence).toContain('describes the construction, not this token')
    }
    expect(outcome.report.annotations.filter((item) => item.class === 'morphology')).toEqual([])
    expect(outcome.report.stripped).toEqual([])
  })

  it('still contradicts a parse that could carry the wrong construction', async () => {
    // τὴν is an article, so a case claim about it is a claim it can carry: it
    // is accusative, not genitive. The capability gate must not swallow this.
    const outcome = await verify({
      translation: 'Humble yourselves under the mighty hand of God.',
      wordStudies: [
        study({
          word: 'τὴν',
          transliteration: 'tēn',
          definition: 'the',
          contextualMeaning: 'The genitive τὴν modifies χεῖρα.',
          significance: 'The hand is God’s.',
        }),
      ],
    })
    const morphology = outcome.results.filter((result) => result.claim.kind === 'morphology')
    expect(morphology.some((result) => result.verdict === 'contradicted')).toBe(true)
    expect(outcome.report.annotations.some((item) => item.class === 'morphology')).toBe(true)
    // Morphology annotates; it never strips a field.
    expect(outcome.report.stripped).toEqual([])
  })

  it('still contradicts a verb asserted in the wrong tense', async () => {
    const outcome = await verify({
      translation: 'That he may exalt you in due time.',
      wordStudies: [
        study({
          word: 'ὑψώσῃ',
          transliteration: 'hypsōsē',
          definition: 'he may exalt',
          contextualMeaning: 'The perfect tense of ὑψώσῃ marks a completed act.',
          significance: 'God lifts up.',
        }),
      ],
    })
    const morphology = outcome.results.filter((result) => result.claim.kind === 'morphology')
    expect(morphology.some((result) => result.verdict === 'contradicted')).toBe(true)
  })

  it('leaves a Hebrew noun asserted to be a verb stem unresolved', () => {
    const verse: VerseToken[] = [
      { position: 1, form: 'בָּרָא', morph: 'HVqp3ms' },
      { position: 2, form: 'אֱלֹהִים', morph: 'HNcmpa' },
    ]
    const claims = extractAivClaims(
      {
        translation: 'In the beginning God created.',
        wordStudies: [
          study({
            word: 'אֱלֹהִים',
            transliteration: 'elohim',
            definition: 'God',
            contextualMeaning: 'The piel אֱלֹהִים names the creator.',
            significance: 'God creates.',
          }),
        ],
      },
      {
        reference: 'Genesis 1:1',
        language: 'hebrew',
        verseForms: verse.map((token) => token.form),
        promptLexicalLimit: 12,
      },
    )
    const morphology = claims.claims.filter((claim) => claim.kind === 'morphology')
    expect(morphology.length).toBeGreaterThan(0)
    expect(morphology.every((claim) => claim.construction === 'hebrew.stem.piel')).toBe(true)
    expect(morphCarriesConstruction('hebrew', 'HNcmpa', 'hebrew.stem.piel')).toBe(false)
  })
})

describe('aiv-5 a quotation from the study verse is not a false citation', () => {
  const insight =
    'The same principle appears in Jesus’ teaching (cf. Luke 14:11), where the words "ἵνα ὑμᾶς ὑψώσῃ" give the purpose of the command.'

  it('does not strip a quotation that occurs in the verse under study', async () => {
    const outcome = await verify({ translation: 'Humble yourselves under God’s hand.', insights: [insight] })
    const quotes = outcome.results.filter((result) => result.claim.kind === 'quote')
    expect(quotes.length).toBe(1)
    expect(quotes[0].claim.kind === 'quote' && quotes[0].claim.ref).toBe('Luke 14:11')
    expect(quotes[0].claim.kind === 'quote' && quotes[0].claim.framed === true).toBe(false)
    expect(quotes[0].verdict).toBe('unresolved')
    expect(quotes[0].action).toBe('keep')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.ledger?.grade).not.toBe('contradicted')
  })

  it('still annotates a quotation the citation introduces as its source', async () => {
    const outcome = await verify({
      translation: 'Humble yourselves under God’s hand.',
      insights: ['Luke 14:11 reads "ἵνα ὑμᾶς ὑψώσῃ", giving the purpose of the command.'],
    })
    const quotes = outcome.results.filter((result) => result.claim.kind === 'quote')
    expect(quotes[0].claim.kind === 'quote' && quotes[0].claim.framed).toBe(true)
    expect(quotes[0].verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.map((record) => record.class)).toEqual(['quote-occurrence'])
    expect(outcome.report.annotations[0].note).toContain('Luke 14:11')
    expect(outcome.report.ledger?.grade).toBe('contradicted')
  })

  it('still annotates a quotation found in neither verse', async () => {
    const outcome = await verify({
      translation: 'Humble yourselves under God’s hand.',
      insights: ['Luke 14:11 says "ἀγάπη ἀγάπη" and the point is the same.'],
    })
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.map((record) => record.class)).toEqual(['quote-occurrence'])
    expect(outcome.report.ledger?.grade).toBe('contradicted')
    // The check rebuilds the claim against the cited verse, not the study verse.
    expect(outcome.report.annotations[0].note).toContain('Luke 14:11')
  })
})

describe('aiv-5 the verifier no longer grades its own annotations', () => {
  it('does not extract a claim from a [verifier: ...] note', () => {
    const claims = extractAivClaims(
      {
        translation: 'Humble yourselves under God’s hand.',
        wordStudies: [
          study({
            word: 'ὁ',
            transliteration: 'ho',
            definition: 'the',
            contextualMeaning:
              'The article ὁ marks the substantive. [verifier: ὁ is parsed T-NSM, not participle]',
            significance: 'It names the one who exalts himself.',
          }),
        ],
      },
      CONTEXT,
    )
    const morphology = claims.claims.filter((claim) => claim.kind === 'morphology')
    expect(morphology).toEqual([])
  })

  it('keeps extracting the model’s own sentence around the note', () => {
    const claims = extractAivClaims(
      {
        translation: 'Humble yourselves under God’s hand.',
        wordStudies: [
          study({
            word: 'ὑψώσῃ',
            transliteration: 'hypsōsē',
            definition: 'he may exalt',
            contextualMeaning:
              'The aorist subjunctive ὑψώσῃ states the purpose. [verifier: ὑψώσῃ is parsed V-AAS-3S (aorist subjunctive)]',
            significance: 'God lifts up.',
          }),
        ],
      },
      CONTEXT,
    )
    const morphology = claims.claims.filter((claim) => claim.kind === 'morphology')
    expect(morphology.map((claim) => claim.construction).sort()).toEqual([
      'greek.mood.subjunctive',
      'greek.tense.aorist',
    ])
  })

  it('does not read a stem written with a trailing hyphen as a form claim', () => {
    const claims = extractAivClaims(
      {
        translation: 'Humble yourselves under God’s hand.',
        insights: ['Both παρακαλῶ and παράκλησις come from the stem παρακαλ- and share the appeal idea.'],
      },
      CONTEXT,
    )
    expect(claims.claims.some((claim) => claim.kind === 'lexical' && claim.text.includes('παρακαλ-'))).toBe(false)
    expect(claims.claims.some((claim) => claim.kind === 'lexical' && claim.text === 'παρακαλ')).toBe(false)
  })
})
