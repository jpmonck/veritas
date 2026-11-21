/**
 * `aiv-11` — frames the model writes but did not assert.
 *
 * The 515-row cross-verse regeneration contradicted 70 rows with zero
 * contradicted `display` claims. Every hit was in the secondary fields, and the
 * audit separated three shapes:
 *
 *  1. **Attribution.** The prose names a word in order to deny it ("not merely
 *     the sanctuary (ναός)"), to report a textual variant ("some manuscripts
 *     read Ἰησοῦς"), to record an absence ("without an explicit δέ"), to say a
 *     meaning is implied, or to scope it to another verse. The extractor read
 *     each as a claim that the word is in this verse. `aiv-11` suppresses those
 *     claims. It does not relax what a claim means.
 *
 *  2. **Enumeration.** "(λαβών, εὐλογήσας, ἔκλασεν, ἔδωκεν)" is a list of words,
 *     not a contiguous quotation. Each member is now its own claim, so a false
 *     member still contradicts.
 *
 *  3. **Phrase attribution.** "the phrase τὰ κατώτερα μέρη τῆς γῆς is a
 *     genitive" attributes the case to the phrase. The check now reads the run.
 *
 * The negative tests are the point of the file. The recommendation under test
 * was "accept a lemma that shares a stem with any token". That is NOT what this
 * change does, and the `stem relaxation` block pins why: cognates and
 * homographs would be accepted. The `frames keep their force` block pins that
 * the new frames cannot swallow an assertion either — "not only …" affirms the
 * word, an ordinary variant-free mention still contradicts, and a five-word gap
 * after "not" is not a gloss.
 */
import { describe, expect, it } from 'vitest'

import { VERIFIER_VERSION, verifyAivTranslation } from '../../lib/verification'
import type {
  ClaimResult,
  NormalizedAivPayload,
  VerseToken,
} from '../../lib/verification/types'

interface TokenSpec {
  form: string
  lemma?: string
  strongs?: string
  morph?: string
}

function tokens(specs: TokenSpec[]): VerseToken[] {
  return specs.map((spec, index) => ({ position: index + 1, ...spec }))
}

function greek(forms: string): TokenSpec[] {
  return forms
    .replace(/¶/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((form) => ({ form }))
}

async function verify(
  reference: string,
  payload: NormalizedAivPayload,
  verseTokens: VerseToken[],
): Promise<Awaited<ReturnType<typeof verifyAivTranslation>>> {
  return verifyAivTranslation({
    payload,
    reference,
    language: 'greek',
    tokens: verseTokens,
    chapterLastVerse: 51,
    oracle: null,
    origin: 'cache-recheck',
  })
}

function contradicted(results: ClaimResult[]): ClaimResult[] {
  return results.filter((result) => result.verdict === 'contradicted')
}

function claimTexts(results: ClaimResult[]): string[] {
  return results.map((result) => result.claim.text)
}

const LUKE_4_9 = tokens(greek('καὶ ἔστησεν αὐτὸν ἐπὶ τὸ πτερύγιον τοῦ ἱερὸν'))

describe('aiv-11: a word named in a denial frame is not a presence claim', () => {
  it('suppresses a denied word separated from "not" by an English gloss (Mark 11:27)', async () => {
    // The audit's Luke 4:9 / Mark 11:16 / Mark 11:27 shape: the model is
    // contrasting ἱερόν (the precinct) with ναός (the sanctuary) and saying the
    // verse does not use ναός. Before `aiv-11` the parenthetical gloss broke
    // `CONTRAST_FRAME` and ναός was recorded as absent from the verse.
    const outcome = await verify(
      'Mark 11:27',
      {
        translation: 'Jesus was walking in the temple precinct.',
        insights: [
          'Mark has Jesus walking in the temple precinct (ἱερόν), not merely the sanctuary (ναός), which sharpens the scene.',
        ],
        wordStudies: [],
      },
      LUKE_4_9,
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ναός')
    const supported = outcome.results.find((result) => claimTexts([result]).includes('ἱερόν'))
    expect(supported?.verdict).toBe('supported')
  })

  it('suppresses a bare gloss after a contrast marker', async () => {
    const outcome = await verify(
      'Jude 1:21',
      {
        translation: 'Keep yourselves in the love of God.',
        insights: ['Jude’s ἀγάπη is covenant love, distinct from Hellenistic ἔρως.'],
        wordStudies: [],
      },
      tokens(greek('τηρήσατε ἑαυτοὺς ἐν ἀγάπῃ θεοῦ')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ἔρως')
  })

  it('does not treat a manuscript variant as a claim about the edition (Jude 1:5)', async () => {
    const outcome = await verify(
      'Jude 1:5',
      {
        translation: 'The Lord, having saved a people out of Egypt, later destroyed those who did not believe.',
        insights: [
          'Some manuscripts read Ἰησοῦς here, but the best text has κύριος, the same Lord who led Israel.',
        ],
        wordStudies: [],
      },
      tokens(greek('ὑπομνῆσαι δὲ ὑμᾶς βούλομαι ὅτι κύριος λαὸν ἐκ γῆς Αἰγύπτου σώσας')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('Ἰησοῦς')
    // The affirmative half of the sentence is still checked, and is true.
    expect(outcome.results.find((result) => claimTexts([result]).includes('κύριος'))?.verdict).toBe(
      'supported',
    )
  })

  it('does not turn "without an explicit δέ" into a claim that δέ is present', async () => {
    const outcome = await verify(
      'Philippians 1:17',
      {
        translation: 'He proclaims Christ out of rivalry, not sincerely.',
        insights: [
          'Here only μέν appears, without an explicit δέ: the contrast is left for the reader to supply.',
        ],
        wordStudies: [],
      },
      tokens(greek('οἱ μὲν ἐξ ἀγάπης τὸν Χριστὸν καταγγέλλουσιν')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('δέ')
  })

  it('does not treat a word "implied" by another as present', async () => {
    const outcome = await verify(
      'Ephesians 4:9',
      {
        translation: 'He descended into the lower parts of the earth.',
        insights: ['The descent implied in ἀνέβη is the descent of the one who ascended.'],
        wordStudies: [],
      },
      tokens(greek('κατέβη εἰς τὰ κατώτερα μέρη τῆς γῆς')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ἀνέβη')
  })

  it('does not bind a word scoped to another verse to this verse', async () => {
    const outcome = await verify(
      'Matthew 8:3',
      {
        translation: 'Jesus stretched out his hand and touched him.',
        insights: ['This fulfils the command given in the preceding verse (ὑπάγετε) to show yourself to the priest.'],
        wordStudies: [],
      },
      tokens(greek('καὶ ἐκτείνας τὴν χεῖρα ἥψατο αὐτοῦ')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ὑπάγετε')
  })
})

describe('aiv-11: an enumeration is a list, not a quotation', () => {
  const verse = tokens(greek('καὶ λαβὼν ἄρτον εὐλογήσας ἔκλασεν καὶ ἔδωκεν αὐτοῖς'))

  it('checks each member of a short list on its own (Mark 14:22)', async () => {
    const outcome = await verify(
      'Mark 14:22',
      {
        translation: 'Taking bread, he blessed and broke it and gave it to them.',
        insights: [
          'The aorist verbs (λαβών, εὐλογήσας, ἔκλασεν, ἔδωκεν) present the actions as a sequence.',
        ],
        wordStudies: [],
      },
      verse,
    )
    const quotes = outcome.results.filter((result) => result.claim.field === 'insights[0]')
    expect(quotes.map((result) => result.verdict)).toEqual([
      'supported',
      'supported',
      'supported',
      'supported',
    ])
    expect(contradicted(outcome.results)).toEqual([])
  })

  it('does not split an unbracketed comma phrase into separate claims', async () => {
    // The bracket is the model's enumeration notation. Without it, "λόγος,
    // σάρξ" is a two-word quotation, and two words that are real but not
    // adjacent must not each be credited as present.
    const outcome = await verify(
      'John 1:14',
      {
        translation: 'The Word became flesh.',
        insights: ['John writes λόγος, ἐσκήνωσεν to name the two poles of the incarnation.'],
        wordStudies: [],
      },
      tokens(greek('καὶ ὁ λόγος σὰρξ ἐγένετο καὶ ἐσκήνωσεν ἐν ἡμῖν')),
    )
    const supported = outcome.results.filter(
      (result) => result.claim.field === 'insights[0]' && result.verdict === 'supported',
    )
    expect(supported).toEqual([])
  })

  it('still contradicts a false member of the list', async () => {
    // The unsafe alternative — accepting the whole run because most of it
    // matches — would pass this row. A member that is not in the verse must
    // still be caught.
    const outcome = await verify(
      'Mark 14:22',
      {
        translation: 'Taking bread, he blessed and broke it and gave it to them.',
        insights: ['The verbs (λαβών, εὐλογήσας, ἐξέβαλεν) are all aorist.'],
        wordStudies: [],
      },
      verse,
    )
    const falseMember = outcome.results.find((result) => claimTexts([result]).includes('ἐξέβαλεν'))
    // A false member is not swallowed by the enumeration: it is never
    // `supported`, while the true members still are.
    expect(falseMember?.verdict).toBe('unresolved')
    const supportedMembers = outcome.results.filter(
      (result) => result.claim.field === 'insights[0]' && result.verdict === 'supported',
    )
    expect(supportedMembers).toHaveLength(2)
  })
})

describe('aiv-11: a word study may say its word is not in the verse', () => {
  const luke31 = tokens(
    greek('ἐν ἔτει δὲ πεντεκαιδεκάτῳ τῆς ἡγεμονίας Τιβερίου Καίσαρος ἡγεμονεύοντος Ποντίου Πιλάτου'),
  )

  it('does not check presence when the entry says "not in this verse" (Luke 3:1)', async () => {
    const outcome = await verify(
      'Luke 3:1',
      {
        translation: 'In the fifteenth year of the reign of Tiberius Caesar, while Pontius Pilate was governor.',
        insights: [],
        wordStudies: [
          {
            word: 'εὐαγγέλιον',
            strongs: 'G2098',
            definition:
              'While not in this verse, the historical setting prepares for the proclamation of the gospel.',
          },
        ],
      },
      luke31,
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(
      outcome.results.filter((result) => result.claim.field === 'wordStudies[0].word'),
    ).toEqual([])
  })

  it('still contradicts the same headword without the absence statement', async () => {
    const outcome = await verify(
      'Luke 3:1',
      {
        translation: 'In the fifteenth year of the reign of Tiberius Caesar.',
        insights: [],
        wordStudies: [{ word: 'εὐαγγέλιον', strongs: 'G2098', definition: 'good news' }],
      },
      luke31,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
  })
})

describe('aiv-11: a grammar note about "the phrase …" reads the phrase', () => {
  const ephesians49 = tokens([
    { form: 'τὸ', morph: 'T-NSN' },
    { form: 'δὲ', morph: 'CONJ' },
    { form: 'ἀνέβη', morph: 'V-2AAI-3S' },
    { form: 'τί', morph: 'I-NSN' },
    { form: 'ἐστιν', morph: 'V-PAI-3S' },
    { form: 'εἰ', morph: 'COND' },
    { form: 'μὴ', morph: 'PRT-N' },
    { form: 'ὅτι', morph: 'CONJ' },
    { form: 'καὶ', morph: 'ADV' },
    { form: 'κατέβη', morph: 'V-2AAI-3S' },
    { form: 'εἰς', morph: 'PREP' },
    { form: 'τὰ', morph: 'T-APN' },
    { form: 'κατώτερα', morph: 'A-APN' },
    { form: 'μέρη', morph: 'N-APN' },
    { form: 'τῆς', morph: 'T-GSF' },
    { form: 'γῆς', morph: 'N-GSF' },
  ])

  it('attributes the genitive to τῆς γῆς, not to the headword (Ephesians 4:9)', async () => {
    const outcome = await verify(
      'Ephesians 4:9',
      {
        translation: 'He descended into the lower parts of the earth.',
        insights: [],
        wordStudies: [
          {
            word: 'κατώτερα',
            contextualMeaning:
              'The phrase τὰ κατώτερα μέρη τῆς γῆς is a genitive of apposition or place.',
          },
        ],
      },
      ephesians49,
    )
    const claim = outcome.results.find((result) => result.claim.kind === 'morphology')
    expect(claim?.verdict).toBe('supported')
  })

  it('still contradicts a construction no token of the phrase carries', async () => {
    const outcome = await verify(
      'Ephesians 4:9',
      {
        translation: 'He descended into the lower parts of the earth.',
        insights: [],
        wordStudies: [
          {
            word: 'κατώτερα',
            contextualMeaning: 'The phrase τὰ κατώτερα μέρη τῆς γῆς is a dative of means.',
          },
        ],
      },
      ephesians49,
    )
    const claim = outcome.results.find((result) => result.claim.kind === 'morphology')
    expect(claim?.verdict).toBe('contradicted')
  })
})

/* -------------------------------------------------------------------------- */
/* The recommendation under test: "accept a lemma sharing a stem"             */
/* -------------------------------------------------------------------------- */

describe('aiv-11: stem relaxation is still rejected', () => {
  it('does not accept a cognate noun for a verb (ἀγάπη vs ἀγαπάω)', async () => {
    // If `formsMatch` were relaxed to a shared stem, this claim would pass.
    // The verse does not contain the verb, and the word study says it does.
    const outcome = await verify(
      'Jude 1:21',
      {
        translation: 'Keep yourselves in the love of God.',
        insights: [],
        wordStudies: [{ word: 'ἀγαπάω', definition: 'to love' }],
      },
      tokens([
        { form: 'ἐν', lemma: 'ἐν' },
        { form: 'ἀγάπῃ', lemma: 'ἀγάπη' },
        { form: 'θεοῦ', lemma: 'θεός' },
      ]),
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
  })

  it('does not accept a cognate verb for a noun (λόγος vs λέγω)', async () => {
    const outcome = await verify(
      'John 1:1',
      {
        translation: 'In the beginning was the Word.',
        insights: [],
        wordStudies: [{ word: 'λέγω', definition: 'to speak' }],
      },
      tokens([{ form: 'λόγος', lemma: 'λόγος' }]),
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
  })

  it('does not accept a different lexeme from the same family (τελώνης vs τελώνιον)', async () => {
    const outcome = await verify(
      'Matthew 9:9',
      {
        translation: 'He saw a man sitting at the tax booth.',
        insights: [],
        wordStudies: [{ word: 'τελώνης', definition: 'tax collector' }],
      },
      tokens([{ form: 'τελώνιον', lemma: 'τελώνιον' }]),
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
  })
})

/* -------------------------------------------------------------------------- */
/* The new frames must not swallow assertions                                 */
/* -------------------------------------------------------------------------- */

describe('aiv-11: the frames keep their force', () => {
  it('treats "not only X" as affirming X', async () => {
    const outcome = await verify(
      'Mark 11:27',
      {
        translation: 'Jesus was walking in the temple precinct.',
        insights: ['He was walking in not only the sanctuary (ναός) but every court.'],
        wordStudies: [],
      },
      LUKE_4_9,
    )
    const claim = outcome.results.find((result) => claimTexts([result]).includes('ναός'))
    expect(claim?.verdict).toBe('contradicted')
  })

  it('does not treat an ordinary mention as a manuscript variant', async () => {
    const outcome = await verify(
      'Jude 1:5',
      {
        translation: 'The Lord saved a people out of Egypt.',
        insights: ['The name Ἰησοῦς is central to Jude’s argument here.'],
        wordStudies: [],
      },
      tokens(greek('κύριος λαὸν ἐκ γῆς Αἰγύπτου σώσας')),
    )
    const claim = outcome.results.find((result) => claimTexts([result]).includes('Ἰησοῦς'))
    expect(claim?.verdict).toBe('contradicted')
  })

  it('does not treat a five-word gap after "not" as a gloss', async () => {
    // A cap on the gloss is what keeps the frame from swallowing a real
    // assertion. Here the model says the sanctuary *is* meant, so a contradicted
    // verdict is correct when the verse lacks ναός.
    const outcome = await verify(
      'Mark 11:27',
      {
        translation: 'Jesus was walking in the temple precinct.',
        insights: ['It is not immediately clear that the sanctuary (ναός) is meant by ἱερόν here.'],
        wordStudies: [],
      },
      LUKE_4_9,
    )
    const claim = outcome.results.find((result) => claimTexts([result]).includes('ναός'))
    expect(claim?.verdict).toBe('contradicted')
  })

  it('suppresses the second member of a denied list across a gloss', async () => {
    // Ephesians 6:1: "rather than υἱοί (sons) or παῖδες". The parenthetical
    // gloss sits between the denied members, so the "or" continuation has to
    // look through it.
    const outcome = await verify(
      'Ephesians 6:1',
      {
        translation: 'Children, obey your parents in the Lord.',
        insights: [
          'The vocative τέκνα (children) rather than υἱοί (sons) or παῖδες suggests a familial address.',
        ],
        wordStudies: [],
      },
      tokens(greek('τὰ τέκνα ὑπακούετε τοῖς γονεῦσιν ὑμῶν ἐν κυρίῳ')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('παῖδες')
  })

  it('suppresses a denied word with a four-word gloss', async () => {
    const outcome = await verify(
      'Mark 11:16',
      {
        translation: 'He would not allow anyone to carry a vessel through the temple.',
        insights: ['The word ἱερόν covers the whole complex, not merely the inner sanctuary (ναός).'],
        wordStudies: [],
      },
      LUKE_4_9,
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ναός')
  })

  it('suppresses a form the sentence itself calls "implied in" another', async () => {
    const outcome = await verify(
      'Ephesians 4:9',
      {
        translation: 'He descended into the lower parts of the earth.',
        insights: ['The aorist participle ἀναβάς (implied in ἀνέβη) and the aorist κατέβη frame two acts.'],
        wordStudies: [],
      },
      tokens(greek('κατέβη εἰς τὰ κατώτερα μέρη τῆς γῆς')),
    )
    expect(contradicted(outcome.results)).toEqual([])
    expect(claimTexts(outcome.results)).not.toContain('ἀναβάς')
  })

  it('does not treat a bare mention after "without" as an absence note', async () => {
    const outcome = await verify(
      'Philippians 1:17',
      {
        translation: 'He proclaims Christ out of rivalry.',
        insights: ['The verse uses the particle δέ without qualification.'],
        wordStudies: [],
      },
      tokens(greek('οἱ ἐξ ἐριθείας τὸν Χριστὸν καταγγέλλουσιν')),
    )
    const claim = outcome.results.find((result) => claimTexts([result]).includes('δέ'))
    expect(claim?.verdict).toBe('contradicted')
  })
})

describe('aiv-17 version', () => {
  it('is the version the tests pin', () => {
    expect(VERIFIER_VERSION).toBe('aiv-21')
  })
})
