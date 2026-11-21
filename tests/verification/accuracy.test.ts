/**
 * Verifier accuracy (`aiv-3`).
 *
 * A quality audit of the 8 contradicted and 16 partial English AIV payloads
 * found that 6 of 9 contradicted claims were *verifier* defects, not model
 * errors: `citation-existence` was 24/24 supported corpus-wide and there were
 * zero wrong Strong's numbers, so English AIV has no hallucination failure mode
 * here. The single pattern was surface-form literalism — judging string
 * identity where the model made a factual claim.
 *
 * These tests pin the four corrections and, just as importantly, pin that the
 * two genuine model errors are still caught. A fix that made everything
 * `unresolved` would pass the first half and fail that one.
 */
import { describe, expect, it } from 'vitest'

import { VERIFIER_VERSION, reportIsCurrent, verifyAivTranslation } from '../../lib/verification'
import { applyPolicy } from '../../lib/verification/policy'
import type { Claim, NormalizedAivPayload, VerseToken } from '../../lib/verification/types'

/**
 * The G1492 lexicon definition exactly as `greek_words` stores it. It is the
 * evidence Fix 4 rests on: the corpus's own entry says the past tenses are
 * "borrowed from the equivalent … G3708 (ὁράω)".
 */
const G1492_DEFINITION =
  'used only in certain past tenses, the others being borrowed from the equivalent G3700 (ὀπτάνομαι) and G3708 (ὁράω); properly, to see (literally or figuratively); by implication, (in the perfect tense only) to know | KJV: be aware, behold, X can (+ not tell), consider, (have) know(-ledge), look (on), perceive, see, be sure, tell, understand, wish, wot | Derivation: a primary verb;'

interface TokenSpec {
  form: string
  lemma?: string
  strongs?: string
  definition?: string
}

function tokens(specs: TokenSpec[]): VerseToken[] {
  return specs.map((spec, index) => ({ position: index + 1, ...spec }))
}

/** `"a b c"` with the trailing paragraph mark the corpus appends removed. */
function greek(forms: string): TokenSpec[] {
  return forms
    .replace(/¶/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((form) => ({ form }))
}

/** Forms plus lemmas, in order, from `greek_occurrences` joined to `greek_words`. */
function greekWithLemmas(rows: Array<[string, string, string]>): TokenSpec[] {
  return rows.map(([form, lemma, strongs]) => ({ form: form.replace(/¶/g, ''), lemma, strongs }))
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

/* -------------------------------------------------------------------------- */
/* `aiv-6`: verification annotates; it never edits prose                      */
/* -------------------------------------------------------------------------- */

describe('verification never edits the prose', () => {
  it('returns the payload byte-identical when a claim is contradicted', async () => {
    // 1 Corinthians 16:9 read `(from +, 'in-work')` because the old policy
    // deleted the Greek words a mis-bound cross-reference contradicted. Under
    // `aiv-6` a contradiction is recorded and the prose is returned untouched.
    const stored: NormalizedAivPayload = {
      translation: 'Without him not even one thing came into being.',
      insights: ['John uses a double negative construction (χωρὶς οὐδέ) for emphatic negation.'],
      wordStudies: [{ word: 'χωρίς', definition: 'without, apart from' }],
    }
    const before = JSON.stringify(stored)
    const outcome = await verify('John 1:3', stored, tokens(greek('πάντα δι᾽ αὐτοῦ ἐγένετο')))
    expect(JSON.stringify(outcome.payload)).toBe(before)
    expect(outcome.report.stripped).toEqual([])
  })

  it('leaves an already-emptied bracket pair exactly as stored', async () => {
    // The pair is damage `07d70b1` already applied. `aiv-6` must not "repair"
    // it by editing the text again; the repair is the paid regeneration.
    const stored: NormalizedAivPayload = {
      translation: 'Without him not even one thing came into being.',
      insights: ['John uses a double negative construction () for emphatic negation.'],
      wordStudies: [{ word: 'χωρίς', definition: 'without, apart from' }],
    }
    const outcome = await verify('John 1:3', stored, tokens(greek('πάντα δι᾽ αὐτοῦ ἐγένετο')))
    expect(JSON.stringify(outcome.payload)).toBe(JSON.stringify(stored))
    expect((outcome.payload.insights as string[])[0]).toContain('()')
  })
})

/* -------------------------------------------------------------------------- */
/* Fix 3.1: an ellipsis citation is a quotation, not a lexical identity        */
/* -------------------------------------------------------------------------- */

describe('a discontinuous citation routes to the quote path', () => {
  const verse = tokens(greek('πάντα δι᾽ αὐτοῦ ἐγένετο καὶ χωρὶς αὐτοῦ ἐγένετο οὐδὲ ἓν ὃ γέγονεν'))

  it('resolves πάντα...χωρὶς as an ordered two-run citation', async () => {
    const outcome = await verify(
      'John 1:3',
      {
        translation: 'All things came into being through him.',
        insights: ['John writes πάντα...χωρὶς to bracket all of creation.'],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'insights[0]')
    expect(claim?.claim.kind).toBe('quote')
    expect(claim?.verdict).toBe('supported')
    expect(claim?.evidence).toContain('contiguous at token 1')
    expect(outcome.report.stripped).toEqual([])
  })

  it('never grades οὐ...ἀλλά as a lexical form (John 1:8)', async () => {
    // The verse writes οὐκ … ἀλλ᾽, so the runs are not identical strings. That
    // is a quotation convention, not a false claim: unresolved, and kept.
    const outcome = await verify(
      'John 1:8',
      {
        translation: 'He was not the light, but came to testify about the light.',
        insights: ["John's Gospel uses stark contrast (οὐ...ἀλλά) to create precise distinctions."],
        wordStudies: [],
      },
      tokens(greek('οὐκ ἦν ἐκεῖνος τὸ φῶς ἀλλ᾽ ἵνα μαρτυρήσῃ περὶ τοῦ φωτός')),
    )
    const claims = outcome.results.filter((result) => result.claim.field === 'insights[0]')
    expect(claims).toHaveLength(1)
    expect(claims[0].claim.kind).toBe('quote')
    expect(claims[0].verdict).toBe('unresolved')
    expect(outcome.report.stripped).toEqual([])
    expect((outcome.payload.insights as string[])[0]).toContain('(οὐ...ἀλλά)')
  })

  it('keeps a short in-order citation that skips verse words (John 1:3)', async () => {
    // The stored insight reads `double negative construction (χωρὶς οὐδέ)` for
    // χωρὶς αὐτοῦ ἐγένετο οὐδὲ. Both words are the verse's own, in order, so
    // the note names the construction; it is not a misquotation.
    const insight = 'John uses a double negative construction (χωρὶς οὐδέ) for emphatic negation.'
    const outcome = await verify(
      'John 1:3',
      { translation: 'Without him nothing came to be.', insights: [insight], wordStudies: [] },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'insights[0]')
    expect(claim?.claim.kind).toBe('quote')
    expect(claim?.verdict).toBe('unresolved')
    expect(claim?.evidence).toContain('not adjacently')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.payload.insights).toEqual([insight])
  })

  it('still contradicts a longer quotation that skips verse words', async () => {
    // The cap is three tokens. Four words that jump over half the verse are a
    // quotation, and it is wrong.
    const outcome = await verify(
      'John 1:3',
      {
        translation: 'Without him nothing came to be.',
        insights: ['John writes πάντα ἐγένετο χωρὶς ἓν as a single clause.'],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'insights[0]')
    expect(claim?.claim.kind).toBe('quote')
    expect(claim?.verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.map((record) => record.field)).toEqual(['insights[0]'])
    expect(outcome.payload.insights).toEqual([
      'John writes πάντα ἐγένετο χωρὶς ἓν as a single clause.',
    ])
  })

  it('still leaves an absent word in a bound quotation unresolved, not stripped', async () => {
    // The existing rule, unchanged: a phrase that is simply absent from the
    // verse under study may quote a passage the model did not cite, so it is
    // kept and reported unresolved rather than deleted from the prose.
    const outcome = await verify(
      'John 1:3',
      {
        translation: 'Without him nothing came to be.',
        insights: ['John uses χωρὶς ἀγάπη as a construction here.'],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'insights[0]')
    expect(claim?.verdict).toBe('unresolved')
    expect(outcome.report.stripped).toEqual([])
  })
})

/* -------------------------------------------------------------------------- */
/* Fix 3.2: a contrast is not an assertion of presence                        */
/* -------------------------------------------------------------------------- */

describe('a contrast framing produces no presence claim', () => {
  const verse = tokens(
    greekWithLemmas([
      ['ἐν', 'ἐν', 'G1722'],
      ['τῷ', 'ὁ', 'G3588'],
      ['κόσμῳ', 'κόσμος', 'G2889'],
      ['ἦν', 'εἰμί', 'G1510'],
      ['καὶ', 'καί', 'G2532'],
      ['ὁ', 'ὁ', 'G3588'],
      ['κόσμος', 'κόσμος', 'G2889'],
      ['δι᾽', 'διά', 'G1223'],
      ['αὐτοῦ', 'αὐτός', 'G846'],
      ['ἐγένετο', 'γίνομαι', 'G1096'],
      ['καὶ', 'καί', 'G2532'],
      ['ὁ', 'ὁ', 'G3588'],
      ['κόσμος', 'κόσμος', 'G2889'],
      ['αὐτὸν', 'αὐτός', 'G846'],
      ['οὐκ', 'οὐ', 'G3756'],
      ['ἔγνω', 'γινώσκω', 'G1097'],
    ]),
  )

  it('does not upgrade a word named after "rather than" (John 1:10)', async () => {
    const insight =
      "The use of γίνομαι (came into being) rather than κτίζω (created) suggests a focus on the Logos' ongoing creative agency rather than just initial creation."
    const outcome = await verify(
      'John 1:10',
      { translation: 'He was in the world, and the world came into being through him.', insights: [insight], wordStudies: [] },
      verse,
    )
    expect(outcome.results.some((result) => result.verdict === 'contradicted')).toBe(false)
    expect(outcome.payload.insights).toEqual([insight])
    // The presence claim that IS made is still checked and still supported.
    const presence = outcome.results.find(
      (result) => result.claim.kind === 'lexical' && 'form' in result.claim && result.claim.form === 'γίνομαι',
    )
    expect(presence?.verdict).toBe('supported')
  })

  it('does not suppress a word that is merely mentioned near a contrast word', async () => {
    // The frame has to END immediately before the span. "Unlike the Synoptics,
    // John uses …" mentions a contrast and then names a word that is present,
    // so the claim must survive.
    const outcome = await verify(
      'John 1:10',
      {
        translation: 'He was in the world.',
        insights: ['Unlike the Synoptics, John uses κτίζω for creation here.'],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find(
      (result) => result.claim.kind === 'lexical' && 'form' in result.claim && result.claim.form === 'κτίζω',
    )
    expect(claim?.verdict).toBe('contradicted')
  })

  it('still contradicts a bare absent word with no contrast framing', async () => {
    // The proof the suppression is not a blanket: the same word, the same
    // verse, no denial frame — still a contradiction and still stripped.
    const outcome = await verify(
      'John 1:10',
      {
        translation: 'He was in the world.',
        insights: ['The verb κτίζω is the theological centre of this verse.'],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find(
      (result) => result.claim.kind === 'lexical' && 'form' in result.claim && result.claim.form === 'κτίζω',
    )
    expect(claim?.verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.map((record) => record.note).join(' ')).toContain('κτίζω')
    expect(outcome.payload.insights).toEqual(['The verb κτίζω is the theological centre of this verse.'])
  })
})

/* -------------------------------------------------------------------------- */
/* `aiv-7`: a word-formation frame names a part, not a presence                */
/* -------------------------------------------------------------------------- */

describe('a word named as a component or a cognate produces no presence claim', () => {
  // John 1:10 as the oracle serves it.
  const john = tokens(
    greekWithLemmas([
      ['ἐν', 'ἐν', 'G1722'],
      ['τῷ', 'ὁ', 'G3588'],
      ['κόσμῳ', 'κόσμος', 'G2889'],
      ['ἦν', 'εἰμί', 'G1510'],
      ['καὶ', 'καί', 'G2532'],
      ['ὁ', 'ὁ', 'G3588'],
      ['κόσμος', 'κόσμος', 'G2889'],
      ['δι᾽', 'διά', 'G1223'],
      ['αὐτοῦ', 'αὐτός', 'G846'],
      ['ἐγένετο', 'γίνομαι', 'G1096'],
      ['καὶ', 'καί', 'G2532'],
      ['ὁ', 'ὁ', 'G3588'],
      ['κόσμος', 'κόσμος', 'G2889'],
      ['αὐτὸν', 'αὐτός', 'G846'],
      ['οὐκ', 'οὐ', 'G3756'],
      ['ἔγνω', 'γινώσκω', 'G1097'],
    ]),
  )
  // Acts 23:13's own noun. The insight explains how συνωμοσία was formed; it
  // does not say σύν or ὀμνύω is written in the verse.
  const conspiracy = tokens(
    greekWithLemmas([
      ['συνωμοσίαν', 'συνωμοσία', 'G4945'],
      ['ποιήσαντες', 'ποιέω', 'G4160'],
      ['οἱ', 'ὁ', 'G3588'],
      ['Ἰουδαῖοι', 'Ἰουδαῖος', 'G2453'],
    ]),
  )

  it('does not contradict the components of a compound (John 1:10 / Acts 23:13)', async () => {
    const insight =
      "The noun συνωμοσία (from σύν + ὀμνύω, 'to swear together') denotes a sworn conspiracy or oath-bound plot."
    const outcome = await verify(
      'Acts 23:13',
      { translation: 'And they formed a conspiracy.', insights: [insight], wordStudies: [] },
      conspiracy,
    )
    expect(outcome.results.some((result) => result.verdict === 'contradicted')).toBe(false)
    // The compound itself is asserted and still checked.
    const presence = outcome.results.find(
      (result) => result.claim.kind === 'lexical' && 'form' in result.claim && result.claim.form === 'συνωμοσία',
    )
    expect(presence?.verdict).toBe('supported')
    // Neither constituent yields a claim at all.
    const forms = outcome.results
      .filter((result) => 'form' in result.claim)
      .map((result) => (result.claim as { form?: string }).form)
    expect(forms).not.toContain('σύν')
    expect(forms).not.toContain('ὀμνύω')
    expect(outcome.payload.insights).toEqual([insight])
  })

  it('does not contradict a cognate named to explain the verse’s word', async () => {
    const insight =
      'The Septuagint employs the cognate κτίζω for the OT creation verb, which explains the choice of ἐγένετο here.'
    const outcome = await verify(
      'John 1:10',
      { translation: 'He was in the world.', insights: [insight], wordStudies: [] },
      john,
    )
    expect(outcome.results.some((result) => result.verdict === 'contradicted')).toBe(false)
    expect(outcome.payload.insights).toEqual([insight])
  })

  it('still contradicts a word that a "combines" sentence merely lists', async () => {
    // The proof the suppression is not a blanket: "combines" is not a
    // word-formation marker, so both named words are still presence claims.
    const outcome = await verify(
      'John 1:10',
      {
        translation: 'He was in the world.',
        insights: ['The passage combines δικαιοσύνη and εἰρήνη into one picture.'],
        wordStudies: [],
      },
      john,
    )
    const contradicted = outcome.results.filter((result) => result.verdict === 'contradicted')
    expect(contradicted.map((result) => (result.claim as { form?: string }).form).sort()).toEqual([
      'δικαιοσύνη',
      'εἰρήνη',
    ])
  })

  it('does not contradict a word denied by "chosen over"', async () => {
    const good = tokens(greekWithLemmas([['καλός', 'καλός', 'G2570']]))
    const insight = 'The adjective καλός (noble) is chosen over ἀγαθός (good): the shepherd is excellent, not merely upright.'
    const outcome = await verify(
      'John 10:11',
      { translation: 'I am the good shepherd.', insights: [insight], wordStudies: [] },
      good,
    )
    expect(outcome.results.some((result) => result.verdict === 'contradicted')).toBe(false)
    expect(outcome.payload.insights).toEqual([insight])
  })

  it('does not contradict a word a note distinguishes from the verse’s word', async () => {
    // Matthew 21:29's μεταμέλομαι note: "distinct from μετανοέω (repent)". The
    // second verb is named to deny it is the word used, exactly like "rather
    // than"; the verse does not contain it.
    const twoSons = tokens(
      greekWithLemmas([
        ['μεταμεληθεὶς', 'μεταμέλομαι', 'G3338'],
        ['ἀπῆλθεν', 'ἀπέρχομαι', 'G565'],
      ]),
    )
    const insight =
      'The Greek μεταμέλομαι (regret) is distinct from μετανοέω (repent); it denotes a change of feeling that issues in changed action.'
    const outcome = await verify(
      'Matthew 21:29',
      { translation: 'But he answered and said, I will not; but afterward he repented and went.', insights: [insight], wordStudies: [] },
      twoSons,
    )
    expect(outcome.results.some((result) => result.verdict === 'contradicted')).toBe(false)
    expect(outcome.payload.insights).toEqual([insight])
  })
})

/* -------------------------------------------------------------------------- */
/* Fix 4: a lexicographic convention is not a contradiction                   */
/* -------------------------------------------------------------------------- */

describe('a differently-recorded headword for the same verb', () => {
  const visionStudy = {
    word: 'ὁράω',
    definition: 'to see, perceive, experience',
    significance: 'Points to the transformative power of direct encounter.',
    semanticDomains: ['perception', 'experience'],
    transliteration: 'horaō',
    contextualMeaning: 'Not just visual observation but experiential understanding.',
  }

  it('grades ὁράω unresolved for John 1:46, where ἴδε is lemmatised εἴδω', async () => {
    const verse = tokens([
      ...greekWithLemmas([
        ['καὶ', 'καί', 'G2532'],
        ['εἶπεν', 'ἔπω', 'G2036'],
        ['αὐτῷ', 'αὐτός', 'G846'],
        ['Ναθαναήλ', 'Ναθαναήλ', 'G3482'],
        ['ἐκ', 'ἐκ', 'G1537'],
        ['Ναζαρὲτ', 'Ναζαρέθ', 'G3478'],
        ['δύναταί', 'δύναμαι', 'G1410'],
        ['τι', 'τὶς', 'G5100'],
        ['ἀγαθὸν', 'ἀγαθός', 'G18'],
        ['εἶναι', 'εἶναι', 'G1511'],
        ['λέγει', 'λέγω', 'G3004'],
        ['αὐτῷ', 'αὐτός', 'G846'],
        ['ὁ', 'ὁ', 'G3588'],
        ['Φίλιππος', 'Φίλιππος', 'G5376'],
        ['ἔρχου', 'ἔρχομαι', 'G2064'],
        ['καὶ', 'καί', 'G2532'],
      ]),
      { form: 'ἴδε', lemma: 'εἴδω', strongs: 'G1492', definition: G1492_DEFINITION },
    ])
    const outcome = await verify(
      'John 1:46',
      {
        translation: "Philip said to him, 'Come and see.'",
        insights: ['Philip invites personal encounter, not hearsay.'],
        wordStudies: [
          { word: 'ἀγαθός', definition: 'good, useful', transliteration: 'agathos' },
          { word: 'ἔρχομαι', definition: 'to come, go', transliteration: 'erchomai' },
          visionStudy,
        ],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[2].word')
    expect(claim?.verdict).toBe('unresolved')
    expect(claim?.evidence).toContain('εἴδω')
    // Unresolved means kept: the study is still shown, and nothing was removed.
    expect(outcome.payload.wordStudies).toHaveLength(3)
    expect(outcome.report.stripped).toEqual([])
  })

  it('grades ὁράω unresolved for John 1:47, where pos 1 Εἶδεν is lemmatised εἴδω', async () => {
    const verse = tokens([
      { form: 'Εἶδεν', lemma: 'εἴδω', strongs: 'G1492', definition: G1492_DEFINITION },
      ...greekWithLemmas([
        ['ὁ', 'ὁ', 'G3588'],
        ['Ἰησοῦς', 'Ἰησοῦς', 'G2424'],
        ['τὸν', 'ὁ', 'G3588'],
        ['Ναθαναὴλ', 'Ναθαναήλ', 'G3482'],
        ['ἐρχόμενον', 'ἔρχομαι', 'G2064'],
        ['πρὸς', 'πρός', 'G4314'],
        ['αὐτὸν', 'αὐτός', 'G846'],
        ['καὶ', 'καί', 'G2532'],
        ['λέγει', 'λέγω', 'G3004'],
        ['περὶ', 'περί', 'G4012'],
        ['αὐτοῦ', 'αὐτός', 'G846'],
        ['ἴδε', 'ἴδε', 'G2396'],
        ['ἀληθῶς', 'ἀληθῶς', 'G230'],
        ['Ἰσραηλίτης', 'Ἰσραηλίτης', 'G2475'],
        ['ἐν', 'ἐν', 'G1722'],
        ['ᾧ', 'ὅς', 'G3739'],
        ['δόλος', 'δόλος', 'G1388'],
        ['οὐκ', 'οὐ', 'G3756'],
        ['ἔστιν', 'εἰμί', 'G1510'],
      ]),
    ])
    const outcome = await verify(
      'John 1:47',
      {
        translation: 'Jesus saw Nathanael coming toward him.',
        insights: ['Jesus demonstrates supernatural knowledge.'],
        wordStudies: [
          { word: 'ἴδε', definition: 'See! Behold!' },
          { word: 'ἀληθῶς', definition: 'Truly' },
          { word: 'δόλος', definition: 'Deceit' },
          visionStudy,
        ],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[3].word')
    expect(claim?.verdict).toBe('unresolved')
    expect(outcome.payload.wordStudies).toHaveLength(4)
  })

  it('still contradicts a word the verse does not have', async () => {
    // Control: the equivalence rule must not rescue an invented word. ἀγάπη is
    // a real lemma, but no John 1:46 token's entry names it.
    const verse = tokens([{ form: 'ἴδε', lemma: 'εἴδω', strongs: 'G1492', definition: G1492_DEFINITION }])
    const outcome = await verify(
      'John 1:46',
      { translation: 'Come and see.', insights: [], wordStudies: [{ word: 'ἀγάπη', definition: 'love' }] },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
  })
})

/* -------------------------------------------------------------------------- */
/* Fix 2: a contradicted claim cannot vanish                                  */
/* -------------------------------------------------------------------------- */

describe('a contradicted claim always reaches the payload', () => {
  const JOHN_1_39 = tokens(
    greekWithLemmas([
      ['λέγει', 'λέγω', 'G3004'],
      ['αὐτοῖς', 'αὐτός', 'G846'],
      ['ἔρχεσθε', 'ἔρχομαι', 'G2064'],
      ['καὶ', 'καί', 'G2532'],
      ['ὄψεσθε', 'ὀπτάνομαι', 'G3700'],
      ['ἦλθαν', 'ἔρχομαι', 'G2064'],
      ['οὖν', 'οὖν', 'G3767'],
      ['καὶ', 'καί', 'G2532'],
      ['εἶδαν', 'εἴδω', 'G1492'],
      ['ποῦ', 'ποῦ', 'G4226'],
      ['μένει', 'μένω', 'G3306'],
      ['καὶ', 'καί', 'G2532'],
      ['παρ᾽', 'παρά', 'G3844'],
      ['αὐτῷ', 'αὐτός', 'G846'],
      ['ἔμειναν', 'μένω', 'G3306'],
      ['τὴν', 'ὁ', 'G3588'],
      ['ἡμέραν', 'ἡμέρα', 'G2250'],
      ['ἐκείνην', 'ἐκεῖνος', 'G1565'],
      ['ὥρα', 'ὥρα', 'G5610'],
      ['δέ', 'δέ', 'G1161'],
      ['ἦν', 'εἰμί', 'G1510'],
      ['ὡς', 'ὡς', 'G5613'],
      ['δεκάτη', 'δέκατος', 'G1182'],
    ]),
  )

  it('annotates the multi-word word of John 1:39 and leaves it on screen', async () => {
    const payload: NormalizedAivPayload = {
      translation: 'They came and saw where he was staying, and remained with him that day.',
      insights: ["The 'tenth hour' indicates they spent the rest of the day with Jesus."],
      wordStudies: [
        { word: 'εἶδαν', definition: 'they saw' },
        { word: 'ἔμειναν', definition: 'they remained' },
        { word: 'ὥρα δεκάτη', definition: 'tenth hour', transliteration: 'hōra dekatē' },
      ],
    }
    const outcome = await verify('John 1:39', payload, JOHN_1_39)
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[2].word')
    expect(claim?.claim.kind).toBe('quote')
    expect(claim?.verdict).toBe('contradicted')
    // Before `aiv-6` this claim produced `stripped: []` and `annotations: []`,
    // or deleted the study; now it is recorded and the prose is untouched.
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.some((record) => record.claimId === claim!.claim.id)).toBe(true)
    expect(outcome.payload.wordStudies).toHaveLength(3)
    expect(JSON.stringify(outcome.payload)).toBe(JSON.stringify(payload))
  })

  it('records an annotation when a contradicted claim cannot be located at all', () => {
    // The guard's last resort. A span-less claim is the shape John 1:39 had:
    // contradicted, but nothing the policy can edit. It must never be silent.
    const payload: NormalizedAivPayload = {
      translation: 'ok',
      insights: ['A note that mentions λόγος without a span.'],
      wordStudies: [],
    }
    const claim: Claim = {
      id: 'insights[0]#quote-occurrence:0',
      surface: 'aiv',
      kind: 'quote',
      field: 'insights[0]',
      text: 'λόγος',
      quote: 'λόγος',
      ref: null,
      bound: false,
      script: 'greek',
    }
    const outcome = applyPolicy(payload, [
      {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'occurrences',
        action: 'strip',
        evidence: 'test: the quotation is not in the verse',
      },
    ])
    expect(outcome.stripped).toEqual([])
    expect(outcome.annotations).toHaveLength(1)
    expect(outcome.annotations[0].note).toBe('test: the quotation is not in the verse')
    expect(outcome.payload).toBe(payload)
  })

  it('holds the invariant across the eight contradicted payload shapes', async () => {
    const payloads: Array<{ reference: string; payload: NormalizedAivPayload; tokens: VerseToken[] }> = [
      {
        reference: 'John 1:3',
        payload: {
          translation: 'Without him not even one thing came into being.',
          insights: ['John uses a double negative construction (χωρὶς οὐδέ) for emphatic negation.'],
          wordStudies: [{ word: 'χωρίς', definition: 'without' }],
        },
        tokens: tokens(greek('πάντα δι᾽ αὐτοῦ ἐγένετο καὶ χωρὶς αὐτοῦ ἐγένετο οὐδὲ ἓν ὃ γέγονεν')),
      },
      {
        reference: 'John 1:20',
        payload: {
          translation: 'He confessed and did not deny it.',
          insights: ['John confesses openly.'],
          wordStudies: [{ word: 'ὁμολόγησεν', definition: 'I confess, acknowledge' }],
        },
        tokens: tokens(
          greekWithLemmas([
            ['καὶ', 'καί', 'G2532'],
            ['ὡμολόγησεν', 'ὁμολογέω', 'G3670'],
            ['καὶ', 'καί', 'G2532'],
            ['οὐκ', 'οὐ', 'G3756'],
            ['ἠρνήσατο', 'ἀρνέομαι', 'G720'],
            ['καὶ', 'καί', 'G2532'],
            ['ὡμολόγησεν', 'ὁμολογέω', 'G3670'],
            ['ὅτι', 'ὅτι', 'G3754'],
            ['ἐγὼ', 'ἐγώ', 'G1473'],
            ['οὐκ', 'οὐ', 'G3756'],
            ['εἰμὶ', 'εἰμί', 'G1510'],
            ['ὁ', 'ὁ', 'G3588'],
            ['χριστός', 'Χριστός', 'G5547'],
          ]),
        ),
      },
      {
        reference: 'John 1:35',
        payload: {
          translation: 'John was standing with two of his disciples.',
          insights: ["John uses a genitive absolute ('τῶν αὐτοῦ...μαθητῶν') to stress the relationship."],
          wordStudies: [{ word: 'ἐπαύριον', definition: 'tomorrow, next day' }],
        },
        tokens: tokens(
          greekWithLemmas([
            ['Τῇ', 'ὁ', 'G3588'],
            ['ἐπαύριον', 'ἐπαύριον', 'G1887'],
            ['πάλιν', 'πάλιν', 'G3825'],
            ['εἱστήκει', 'ἵστημι', 'G2476'],
            ['ὁ', 'ὁ', 'G3588'],
            ['Ἰωάννης', 'Ἰωάννης', 'G2491'],
            ['καὶ', 'καί', 'G2532'],
            ['ἐκ', 'ἐκ', 'G1537'],
            ['τῶν', 'ὁ', 'G3588'],
            ['μαθητῶν', 'μαθητής', 'G3101'],
            ['αὐτοῦ', 'αὐτός', 'G846'],
            ['δύο', 'δύο', 'G1417'],
          ]),
        ),
      },
    ]

    for (const entry of payloads) {
      const outcome = await verify(entry.reference, entry.payload, entry.tokens)
      const acted = new Set([
        ...outcome.report.stripped.map((record) => record.claimId),
        ...outcome.report.annotations.map((record) => record.claimId),
      ])
      for (const result of outcome.results) {
        if (result.verdict !== 'contradicted') continue
        expect(
          acted.has(result.claim.id),
          `${entry.reference} ${result.claim.field} was contradicted with no strip and no annotation`,
        ).toBe(true)
      }
    }
  })
})

/* -------------------------------------------------------------------------- */
/* Fix 2b: a carried removal is provenance, not a permanent verdict           */
/* -------------------------------------------------------------------------- */

describe('a stale removal is re-adjudicated on the cached path', () => {
  const verseTokens = tokens(
    greekWithLemmas([
      ['καὶ', 'καί', 'G2532'],
      ['ὡμολόγησεν', 'ὁμολογέω', 'G3670'],
      ['καὶ', 'καί', 'G2532'],
      ['οὐκ', 'οὐ', 'G3756'],
      ['ἠρνήσατο', 'ἀρνέομαι', 'G720'],
      ['ὅτι', 'ὅτι', 'G3754'],
      ['ἐγὼ', 'ἐγώ', 'G1473'],
      ['οὐκ', 'οὐ', 'G3756'],
      ['εἰμὶ', 'εἰμί', 'G1510'],
      ['ὁ', 'ὁ', 'G3588'],
      ['χριστός', 'Χριστός', 'G5547'],
    ]),
  )

  it('retires a removal the current rules would not make, without restoring the text', async () => {
    // `aiv-2` recorded `οὐ...ἀλλά` as a contradicted lexical form. `aiv-3`
    // routes an ellipsis to the quote path, where the same text is not
    // contradicted. The removal already happened, so the record stays in
    // `stripped` as history and is annotated as retired — never restored — and
    // the row is not upgraded to `verified` over the gap.
    const record = {
      claimId: 'insights[0]#lexical-form:0',
      field: 'insights[0]',
      class: 'lexical-form' as const,
      reason: 'contradicted',
      evidence: 'aiv-2: οὐ...ἀλλά is not a form of any token',
      removed: 'οὐ...ἀλλά',
    }
    const outcome = await verifyAivTranslation({
      payload: {
        translation: 'He confessed and did not deny it.',
        insights: ['John answers the priests directly.'],
        wordStudies: [{ word: 'Χριστός', definition: 'Christ, anointed one' }],
      },
      reference: 'John 1:20',
      language: 'greek',
      tokens: verseTokens,
      chapterLastVerse: 51,
      oracle: null,
      origin: 'cache-recheck',
      prior: { stripped: [record] },
    })
    expect(outcome.report.stripped).toEqual([record])
    expect(outcome.report.strippedBy).toBeUndefined()
    expect(outcome.report.annotations).toHaveLength(1)
    expect(outcome.report.annotations[0].historical).toBe(true)
    expect(outcome.report.annotations[0].note).toContain('no longer holds a contradiction')
    expect(outcome.report.ledger?.retired).toBe(1)
    expect(outcome.report.ledger?.grade).toBe('partially_verified')
    expect(outcome.report.status).not.toBe('verified')
  })

  it('keeps a removal the current rules still contradict (John 1:20)', async () => {
    const record = {
      claimId: 'wordStudies[0].word#lexical-form:0',
      field: 'wordStudies[0].word',
      class: 'lexical-form',
      reason: 'contradicted',
      evidence: 'aiv-2: ὁμολόγησεν is not a form or lemma of any token in John 1:20',
      removed: JSON.stringify({ word: 'ὁμολόγησεν', definition: 'I confess, acknowledge' }),
    }
    const outcome = await verifyAivTranslation({
      payload: {
        translation: 'He confessed and did not deny it.',
        insights: ['John answers the priests directly.'],
        wordStudies: [{ word: 'Χριστός', definition: 'Christ, anointed one' }],
      },
      reference: 'John 1:20',
      language: 'greek',
      tokens: verseTokens,
      chapterLastVerse: 51,
      oracle: null,
      origin: 'cache-recheck',
      prior: { stripped: [record] },
    })
    expect(outcome.report.stripped).toEqual([record])
    expect(outcome.report.ledger?.grade).toBe('contradicted')
    expect(outcome.report.status).toBe('contradicted')
  })

  it('keeps a reversed-order quotation the current rules still contradict (John 1:35)', async () => {
    const record = {
      claimId: 'insights[2]#quote-occurrence:0',
      field: 'insights[2]',
      class: 'quote-occurrence',
      reason: 'contradicted',
      evidence: 'aiv-2: τῶν αὐτοῦ...μαθητῶν is out of order in John 1:35',
      removed: 'τῶν αὐτοῦ...μαθητῶν',
    }
    const outcome = await verifyAivTranslation({
      payload: {
        translation: 'John was standing with two of his disciples.',
        insights: ['John uses a genitive absolute to stress the relationship.'],
        wordStudies: [{ word: 'ἐπαύριον', definition: 'tomorrow, next day' }],
      },
      reference: 'John 1:35',
      language: 'greek',
      tokens: tokens(
        greekWithLemmas([
          ['Τῇ', 'ὁ', 'G3588'],
          ['ἐπαύριον', 'ἐπαύριον', 'G1887'],
          ['πάλιν', 'πάλιν', 'G3825'],
          ['εἱστήκει', 'ἵστημι', 'G2476'],
          ['ὁ', 'ὁ', 'G3588'],
          ['Ἰωάννης', 'Ἰωάννης', 'G2491'],
          ['καὶ', 'καί', 'G2532'],
          ['ἐκ', 'ἐκ', 'G1537'],
          ['τῶν', 'ὁ', 'G3588'],
          ['μαθητῶν', 'μαθητής', 'G3101'],
          ['αὐτοῦ', 'αὐτός', 'G846'],
          ['δύο', 'δύο', 'G1417'],
        ]),
      ),
      chapterLastVerse: 51,
      oracle: null,
      origin: 'cache-recheck',
      prior: { stripped: [record] },
    })
    expect(outcome.report.stripped).toEqual([record])
    expect(outcome.report.status).toBe('contradicted')
  })
})

/* -------------------------------------------------------------------------- */
/* The genuine model errors must still be caught                              */
/* -------------------------------------------------------------------------- */

describe('the two genuine model errors stay contradicted', () => {
  it('John 1:20: ὁμολόγησεν for ὡμολόγησεν (omicron for omega)', async () => {
    const verse = tokens(
      greekWithLemmas([
        ['καὶ', 'καί', 'G2532'],
        ['ὡμολόγησεν', 'ὁμολογέω', 'G3670'],
        ['καὶ', 'καί', 'G2532'],
        ['οὐκ', 'οὐ', 'G3756'],
        ['ἠρνήσατο', 'ἀρνέομαι', 'G720'],
        ['καὶ', 'καί', 'G2532'],
        ['ὡμολόγησεν', 'ὁμολογέω', 'G3670'],
        ['ὅτι', 'ὅτι', 'G3754'],
        ['ἐγὼ', 'ἐγώ', 'G1473'],
        ['οὐκ', 'οὐ', 'G3756'],
        ['εἰμὶ', 'εἰμί', 'G1510'],
        ['ὁ', 'ὁ', 'G3588'],
        ['χριστός', 'Χριστός', 'G5547'],
      ]),
    )
    const outcome = await verify(
      'John 1:20',
      {
        translation: 'He confessed and did not deny it.',
        insights: ['John answers the priests directly.'],
        wordStudies: [{ word: 'ὁμολόγησεν', definition: 'I confess, acknowledge, profess' }],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.field === 'wordStudies[0].word')
    expect(claim?.verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0]).toMatchObject({
      class: 'lexical-lemma',
      field: 'wordStudies[0].word',
    })
    expect(outcome.report.annotations[0].note).toContain('no token of John 1:20 carries it')
    expect(outcome.payload.wordStudies).toHaveLength(1)
  })

  it('John 1:35: τῶν αὐτοῦ...μαθητῶν reverses τῶν μαθητῶν αὐτοῦ', async () => {
    const verse = tokens(
      greekWithLemmas([
        ['Τῇ', 'ὁ', 'G3588'],
        ['ἐπαύριον', 'ἐπαύριον', 'G1887'],
        ['πάλιν', 'πάλιν', 'G3825'],
        ['εἱστήκει', 'ἵστημι', 'G2476'],
        ['ὁ', 'ὁ', 'G3588'],
        ['Ἰωάννης', 'Ἰωάννης', 'G2491'],
        ['καὶ', 'καί', 'G2532'],
        ['ἐκ', 'ἐκ', 'G1537'],
        ['τῶν', 'ὁ', 'G3588'],
        ['μαθητῶν', 'μαθητής', 'G3101'],
        ['αὐτοῦ', 'αὐτός', 'G846'],
        ['δύο', 'δύο', 'G1417'],
      ]),
    )
    const outcome = await verify(
      'John 1:35',
      {
        translation: 'John was standing with two of his disciples.',
        insights: ["John uses a genitive absolute ('τῶν αὐτοῦ...μαθητῶν') to stress the relationship."],
        wordStudies: [],
      },
      verse,
    )
    const claim = outcome.results.find((result) => result.claim.kind === 'quote')
    expect(claim?.verdict).toBe('contradicted')
    expect(claim?.evidence).toContain('out of order')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
  })
})

/* -------------------------------------------------------------------------- */
/* `aiv-9`: a construction name and an alternative headword are not misquotes  */
/* -------------------------------------------------------------------------- */

describe('aiv-9 extraction corrections', () => {
  it('reads an ellipsis-joined construction as unresolved, not out of order', async () => {
    // Hebrews 9:6 puts δέ in its first clause and μέν in its second, so the
    // model's "μέν…δέ" cannot be in verse order — and it is naming the
    // construction, not quoting the verse.
    const verse = tokens(
      greek('Τούτων δὲ οὕτως κατεσκευασμένων εἰς μὲν τὴν πρώτην σκηνὴν'),
    )
    const outcome = await verify(
      'Hebrews 9:6',
      {
        translation: 'These things being thus prepared, the priests enter.',
        insights: [
          'The genitive absolute sets the stage, followed by a μέν...δέ contrast in the next clause.',
        ],
        wordStudies: [],
      },
      verse,
    )
    const quote = outcome.results.find((result) => result.claim.kind === 'quote')
    expect(quote?.verdict).toBe('unresolved')
    expect(quote?.evidence).toContain('construction')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.filter((annotation) => annotation.check === 'sound')).toEqual([])
  })

  it('still contradicts a reordered quotation that carries no ellipsis', async () => {
    // John 8:51 writes θάνατον οὐ μὴ θεωρήσῃ; "θεωρήσῃ θάνατον" is a plain
    // quotation in the wrong order. Nothing about the model's text says it is
    // naming a construction, so the contradiction stands.
    const verse = tokens(greek('Ἀμὴν ἀμὴν λέγω ὑμῖν ἐάν τις τὸν ἐμὸν λόγον τηρήσῃ θάνατον οὐ μὴ θεωρήσῃ'))
    const outcome = await verify(
      'John 8:51',
      {
        translation: 'He will never see death.',
        insights: ["The phrase 'see death' (θεωρήσῃ θάνατον) uses θεωρέω of firsthand experience."],
        wordStudies: [],
      },
      verse,
    )
    const quote = outcome.results.find((result) => result.claim.kind === 'quote')
    expect(quote?.verdict).toBe('contradicted')
  })

  it('checks each slash-separated headword alternative on its own', async () => {
    // 2 Corinthians 3:10's verb has two forms, and the stored study lists both
    // in its headword. Read as one span, the pair "skipped" the τό between them.
    const verse = tokens(
      greekWithLemmas([
        ['καὶ', 'καί', 'G2532'],
        ['γὰρ', 'γάρ', 'G1063'],
        ['οὐ', 'οὐ', 'G3756'],
        ['δεδόξασται', 'δοξάζω', 'G1392'],
        ['τὸ', 'ὁ', 'G3588'],
        ['δεδοξασμένον', 'δοξάζω', 'G1392'],
        ['ἐν', 'ἐν', 'G1722'],
        ['τούτῳ', 'οὗτος', 'G3778'],
        ['τῷ', 'ὁ', 'G3588'],
        ['μέρει', 'μέρος', 'G3313'],
      ]),
    )
    const outcome = await verify(
      '2 Corinthians 3:10',
      {
        translation: 'What was glorious has no glory now in this respect.',
        insights: [],
        wordStudies: [{ word: 'δεδόξασται / δεδοξασμένον', definition: 'to glorify' }],
      },
      verse,
    )
    const words = outcome.results.filter((result) => result.claim.field === 'wordStudies[0].word')
    expect(words).toHaveLength(2)
    expect(words.map((result) => result.verdict)).toEqual(['supported', 'supported'])
    expect(outcome.report.stripped).toEqual([])
  })
})

/* -------------------------------------------------------------------------- */
/* The settled rules from `f143ba0` must not regress                           */
/* -------------------------------------------------------------------------- */

describe('the badge rules from f143ba0 still hold', () => {
  it('grades a payload with zero source-scope claims unverifiable', async () => {
    const outcome = await verify(
      'John 1:1',
      { translation: 'In the beginning was the Word.', insights: ['A pastoral remark.'], wordStudies: [] },
      tokens(greek('Ἐν ἀρχῇ ἦν ὁ λόγος')),
    )
    expect(outcome.report.status).toBe('unverifiable')
    expect(outcome.report.ledger?.grade).toBe('unverified')
  })

  it('reports the current verifier version, so every stored aiv-12 report is stale', () => {
    // `aiv-20` is the 2026-11-22 ruleset: the aiv-16/aiv-17 frame markers, the
    // concept/status/greeting/etymology/grammatical/cf. label classes, the
    // same-lemma acceptance for dictionary-form citations, and the spelled-out
    // other-verse scope ("in verse 8") and the typed transliteration scheme
    // fold. Reports stamped `aiv-12` … `aiv-20` came from earlier code states
    // and cannot be trusted. Staleness is
    // resolved by a re-check of the stored payload against stored oracle data,
    // never by a model call.
    expect(VERIFIER_VERSION).toBe('aiv-22')
    expect(reportIsCurrent({ verifierVersion: 'aiv-12', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-14', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-15', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-16', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-17', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-18', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-19', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-20', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-21', surface: 'aiv' })).toBe(false)
    expect(reportIsCurrent({ verifierVersion: 'aiv-22', surface: 'aiv' })).toBe(true)
  })
})

/* -------------------------------------------------------------------------- */
/* `aiv-10`: a phrase form is checked as a run, and a partial row names what  */
/* the oracle could not settle                                                */
/* -------------------------------------------------------------------------- */

describe('aiv-10: phrase forms and unresolved claims', () => {
  /** John 10:9 as `greek_occurrences` joined to `greek_words` gives it. */
  const john10_9 = (): VerseToken[] => [
    { form: 'ἐγώ', lemma: 'ἐγώ', strongs: 'G1473', transliteration: 'egō', morph: 'P-1NS' },
    { form: 'εἰμι', lemma: 'εἰμί', strongs: 'G1510', transliteration: 'eimi', morph: 'V-PAI-1S' },
    { form: 'ἡ', lemma: 'ὁ', strongs: 'G3588', transliteration: 'ho', morph: 'T-NSF' },
    { form: 'θύρα', lemma: 'θύρα', strongs: 'G2374', transliteration: 'thyra', morph: 'N-NSF' },
    { form: 'ἐγώ', lemma: 'ἐγώ', strongs: 'G1473', transliteration: 'egō', morph: 'P-1NS' },
    { form: 'εἰμι', lemma: 'εἰμί', strongs: 'G1510', transliteration: 'eimi', morph: 'V-PAI-1S' },
  ]

  it('supports the transliteration of a phrase the verse prints verbatim', async () => {
    // Before `aiv-10` this claim was `unresolved`: `tokensFor` compares a single
    // written form, so "ἐγώ εἰμι" was reported as absent from a verse whose
    // first two words are ἐγώ εἰμι, and the row was left `partially_verified`
    // by evidence that was false as written.
    const outcome = await verify(
      'John 10:9',
      {
        translation: 'I am the door.',
        insights: [],
        wordStudies: [{ word: 'ἐγώ εἰμι', transliteration: 'egō eimi' }],
      },
      john10_9(),
    )
    const result = outcome.results.find((entry) => entry.claim.id.includes('lexical-transliteration'))
    expect(result?.verdict).toBe('supported')
    expect(result?.evidence).toContain('ἐγώ εἰμι')
    expect(outcome.report.unresolvedClaims ?? []).toEqual([])
  })

  it('still reports a phrase the verse does not contain, truthfully', async () => {
    const outcome = await verify(
      'John 10:9',
      {
        translation: 'I am the door.',
        insights: [],
        wordStudies: [{ word: 'ἄρτος τῆς ζωῆς', transliteration: 'artos tēs zōēs' }],
      },
      john10_9(),
    )
    const result = outcome.results.find((entry) => entry.claim.id.includes('lexical-transliteration'))
    expect(result?.verdict).toBe('unresolved')
    expect(result?.evidence).toContain('is not in John 10:9')
  })

  it('records what could not be settled, without making it a contradiction', async () => {
    // An unresolved claim is the opposite of a contradiction: no evidence
    // either way. It explains a partial badge and must never hold one.
    const outcome = await verify(
      'John 10:9',
      {
        translation: 'I am the door.',
        insights: ['The same claim appears in Exodus 3:14, where God says ἐγώ εἰμι.'],
        wordStudies: [
          { word: 'θύρα', transliteration: 'thyra' },
          { word: 'ἄρτος τῆς ζωῆς', transliteration: 'artos tēs zōēs' },
        ],
      },
      john10_9(),
    )
    const ledger = outcome.report.ledger!
    expect(ledger.grade).toBe('partially_verified')
    expect(ledger.annotations ?? []).toEqual([])
    expect(ledger.unresolvedClaims?.length).toBeGreaterThan(0)
    for (const record of ledger.unresolvedClaims ?? []) {
      expect(record.note.length).toBeGreaterThan(0)
      expect(record.field.length).toBeGreaterThan(0)
    }
    // The per-category count names the kind of claim, not just the total.
    expect(ledger.unresolved).toBe(ledger.unresolvedClaims?.length)
    expect(
      Object.values(ledger.categories).reduce((sum, count) => sum + (count.unresolved ?? 0), 0),
    ).toBe(ledger.unresolved)
  })
})
