/**
 * Unit-level checks: extraction, the severity policy, and equivalence with the
 * judgement the repo already accumulated in `scripts/lib/`.
 *
 * The equivalence tests exist because `lib/verification/quote.ts` and
 * `lib/verification/morphology.ts` restate ~30-line primitives rather than
 * importing `scripts/lib/fidelity-audit.ts` (which pulls `node:fs` and the TAGNT
 * parser into the request bundle) and `scripts/lib/curriculum-morphology.ts`
 * (which pulls all four courses). A silent fork of either would let the runtime
 * checker and the offline gates disagree; these tests make that a failure.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '../../lib/verification/extract'
import { constructionsForMorph } from '../../lib/verification/morphology'
import { applyPolicy } from '../../lib/verification/policy'
import { analyseQuote, contiguousOffset, minimalInteriorGaps, scriptSpans } from '../../lib/verification/quote'
import { extractCitations } from '../../lib/verification/references'
import { normaliseStrongs } from '../../lib/verification/strongs'
import { transliterateForm, transliterationKey } from '../../lib/verification/transliterate'
import { verifyAivTranslation } from '../../lib/verification'
import type { NormalizedAivPayload } from '../../lib/verification/types'
import {
  contiguousOffset as auditContiguousOffset,
  minimalInteriorGaps as auditMinimalInteriorGaps,
} from '../../scripts/lib/fidelity-audit'
import {
  greekConstructions as curriculumGreek,
  hebrewConstructions as curriculumHebrew,
} from '../../scripts/lib/curriculum-morphology'

import { loadFixtures } from './harness'
import { RecordedOracle } from './oracle'

/** Deterministic PRNG so a failure is reproducible from the seed. */
function random(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('quote matcher equivalence with fidelity-audit', () => {
  it('returns the same contiguous offset and the same minimal gaps', () => {
    const next = random(42)
    const alphabet = ['α', 'β', 'γ', 'δ', 'ε', 'ζ']
    for (let caseIndex = 0; caseIndex < 500; caseIndex += 1) {
      const haystack = Array.from({ length: Math.floor(next() * 12) }, () => alphabet[Math.floor(next() * alphabet.length)])
      const needle = Array.from({ length: 1 + Math.floor(next() * 5) }, () => alphabet[Math.floor(next() * alphabet.length)])
      expect(contiguousOffset(haystack, needle), `hay=${haystack} needle=${needle}`).toEqual(
        auditContiguousOffset(haystack, needle),
      )
      expect(minimalInteriorGaps(haystack, needle), `hay=${haystack} needle=${needle}`).toEqual(
        auditMinimalInteriorGaps(haystack, needle),
      )
    }
  })

  it('classifies a dropped word and a scrambled quotation', () => {
    const verse = ['εν', 'αρχη', 'ην', 'ο', 'λογοσ']
    expect(analyseQuote('Ἐν ἀρχῇ ἦν λόγος', 'greek', verse)).toMatchObject({
      status: 'dropped',
      dropped: ['ο'],
      offset: 0,
    })
    expect(analyseQuote('ἦν ὁ λόγος ἐν ἀρχῇ', 'greek', verse).status).toBe('scrambled')
    expect(analyseQuote('Ἐν ἀρχῇ ἦν ὁ λόγος', 'greek', verse).status).toBe('contiguous')
    expect(analyseQuote('ἀγάπη', 'greek', verse).status).toBe('outside')
  })
})

describe('morphology mapping equivalence with curriculum-morphology', () => {
  it('agrees for every code the recorded oracle carries', () => {
    const snapshot = JSON.parse(
      readFileSync(fileURLToPath(new URL('../fixtures/runtime-oracle.json', import.meta.url)), 'utf8'),
    ) as { verses: Record<string, { language: 'greek' | 'hebrew' | 'aramaic'; tokens: { morph?: string }[] }> }
    let compared = 0
    for (const verse of Object.values(snapshot.verses)) {
      for (const token of verse.tokens) {
        if (!token.morph) continue
        const mine = constructionsForMorph(verse.language, token.morph).sort()
        const theirs =
          verse.language === 'greek' ? curriculumGreek(token.morph).sort() : curriculumHebrew(token.morph, verse.language).sort()
        expect(mine, `${verse.language} ${token.morph}`).toEqual(theirs)
        compared += 1
      }
    }
    expect(compared).toBeGreaterThan(50)
  })

  it('agrees for the codes the fixtures assert', () => {
    const samples: Array<[string, string]> = [
      ['greek', 'V-IAI-3S'],
      ['greek', 'V-PPP-NPM'],
      ['greek', 'V-AAI-3S'],
      ['greek', 'N-NSM'],
      ['greek', 'V-PAP-NSM'],
      ['hebrew', 'HVqp3ms'],
      ['hebrew', 'HVpi3ms'],
      ['hebrew', 'HNcmsa'],
      ['aramaic', 'AVqrmsa'],
      ['aramaic', 'AVqp3ms'],
      ['aramaic', 'AVhp3ms'],
    ]
    for (const [language, morph] of samples) {
      const typed = language as 'greek' | 'hebrew' | 'aramaic'
      const mine = constructionsForMorph(typed, morph).sort()
      const theirs = typed === 'greek' ? curriculumGreek(morph).sort() : curriculumHebrew(morph, typed).sort()
      expect(mine, `${language} ${morph}`).toEqual(theirs)
    }
  })
})

describe('extraction', () => {
  it('finds only original-language spans inside prose', () => {
    const spans = scriptSpans('λόγος (G3056) means word, while בָּרָא is Hebrew.')
    expect(spans.map((span) => span.text)).toEqual(['λόγος', 'בָּרָא'])
    expect(spans.map((span) => span.script)).toEqual(['greek', 'hebrew'])
  })

  it('parses a citation but not a session number', () => {
    const ok = extractCitations('See Isaiah 53:5 for the image.')
    expect(ok).toHaveLength(1)
    expect(ok[0]).toMatchObject({ book: 'Isaiah', chapter: 53, verse: 5, knownBook: true })
    expect(extractCitations('Session 2:4 covered this.')).toHaveLength(0)
  })

  it('treats a near-miss book as a misspelled canonical book', () => {
    const [near] = extractCitations('See Isiah 53:5.')
    expect(near).toMatchObject({ book: 'Isaiah', assertedBook: 'Isiah', knownBook: false, nearBook: 'Isaiah' })
  })

  it('keeps a book number outside the citation phrase', () => {
    // `aiv-9`: the pattern admits 1–3, so "4 Ezra 7:77" used to match "Ezra
    // 7:77" and be contradicted because canonical Ezra 7 ends at verse 28. The
    // model never cited canonical Ezra.
    const [ezra] = extractCitations('cf. Tobit 4:8–9; 4 Ezra 7:77')
    expect(ezra).toMatchObject({ assertedBook: 'Tobit', knownBook: true })
    const [fourth] = extractCitations('cf. 4 Ezra 7:77')
    expect(fourth).toMatchObject({ assertedBook: '4 Ezra', knownBook: false })
    expect(fourth?.book).not.toBe('Ezra 7:77')
    // "2 Macc 3:3" keeps its numeral in the diagnostic instead of "Macc".
    const [macc] = extractCitations('cf. 2 Macc 3:3')
    expect(macc).toMatchObject({ assertedBook: '2 Macc', knownBook: false })
    // Numbered canonical books are unaffected, inside and outside the pattern.
    expect(extractCitations('in 1 Corinthians 13:4')[0]).toMatchObject({
      book: '1 Corinthians',
      assertedBook: '1 Corinthians',
      knownBook: true,
    })
  })

  it('normalises Strong\'s numbers without dropping disambiguation letters', () => {
    expect(normaliseStrongs('G 3056')).toBe('G3056')
    expect(normaliseStrongs('g03056')).toBe('G3056')
    expect(normaliseStrongs('H1254A')).toBe('H1254A')
    expect(normaliseStrongs('nonsense')).toBe('')
  })

  it('translates an inflected form independently of the lexicon row', () => {
    expect(transliterationKey(transliterateForm('greek', 'δικαιούμενοι')!)).toBe('dikaioumenoi')
    expect(transliterationKey(transliterateForm('hebrew', 'בָּרָא')!)).toBe('bara')
    expect(transliterationKey(transliterateForm('aramaic', 'חָזֵה')!)).toBe('hazeh')
  })

  it('flags a JSON echo but not a translation that quotes Greek', () => {
    const base = {
      reference: 'John 1:1',
      language: 'greek' as const,
      verseForms: ['λόγος'],
      promptLexicalLimit: 12,
    }
    const json = extractAivClaims(
      { translation: '{"translation":"In the beginning","insights":[]}', insights: [], wordStudies: [] },
      base,
    )
    expect(json.claims.filter((claim) => claim.kind === 'display')).toMatchObject([
      { kind: 'display', defect: 'json-echo' },
    ])
    const prose = extractAivClaims(
      { translation: 'In the beginning was the Word (λόγος).', insights: [], wordStudies: [] },
      base,
    )
    const proseDisplay = prose.claims.find((claim) => claim.kind === 'display')
    expect(proseDisplay?.kind).toBe('display')
    expect(proseDisplay && 'defect' in proseDisplay ? proseDisplay.defect : undefined).toBeUndefined()
  })
})

describe('severity policy', () => {
  const oracle = new RecordedOracle()

  async function verify(fixtureId: string) {
    const fixture = loadFixtures().find((entry) => entry.id === fixtureId)
    if (!fixture) throw new Error(`missing fixture ${fixtureId}`)
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyAivTranslation({
      payload: fixture.payload,
      reference: fixture.reference,
      language: fixture.language,
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'cache-recheck',
    })
    return outcome
  }

  it('annotates the contradicted quotation and leaves the sentence readable', async () => {
    const outcome = await verify('john-1-1-dropped-word')
    const insights = outcome.payload.insights as string[]
    expect(insights[0]).toContain('λόγος')
    expect(insights[0]).toContain('John 1:1 opens with')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0]).toMatchObject({
      class: 'quote-occurrence',
      field: 'insights[0]',
    })
  })

  it('annotates a wrong Strong\'s number and leaves the model text in place', async () => {
    const outcome = await verify('john-1-1-wrong-strongs')
    const studies = outcome.payload.wordStudies as Array<Record<string, unknown>>
    expect(studies[0].word).toBe('λόγος (G2316)')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0]).toMatchObject({ class: 'lexical-strongs' })
    expect(outcome.report.annotations[0].note).toContain('G3056')
  })

  it('annotates an absent lexeme instead of dropping the study', async () => {
    // `aiv-12`: a word study's header names the entry, so the claim is about
    // the lexeme. ἀγάπη resolves to G26, which John 1:1 does not carry.
    const outcome = await verify('john-1-1-absent-form')
    expect(outcome.payload.wordStudies).toHaveLength(1)
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0].class).toBe('lexical-lemma')
  })

  it('annotates a wrong morphology instead of deleting it', async () => {
    const outcome = await verify('john-1-1-aorist')
    const studies = outcome.payload.wordStudies as Array<Record<string, unknown>>
    expect(studies[0].contextualMeaning).not.toContain('[verifier:')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0].class).toBe('morphology')
    expect(outcome.report.annotations[0].note).toContain('not aorist')
  })

  it('never touches a sense claim', async () => {
    const outcome = await verify('john-1-1-clean')
    const sense = outcome.results.filter((result) => result.claim.kind === 'sense')
    expect(sense.length).toBeGreaterThan(0)
    for (const result of sense) {
      expect(result.verdict).toBe('unverifiable')
      expect(result.action).toBe('keep')
    }
  })

  it('blocks a JSON echo without editing anything', async () => {
    const outcome = await verify('john-1-1-json-echo')
    expect(outcome.report.blocked).toBeDefined()
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toEqual([])
  })

  it('annotates an out-of-range citation and leaves the insight intact', async () => {
    const outcome = await verify('john-1-1-out-of-range')
    expect(outcome.payload.insights).toHaveLength(1)
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations[0]).toMatchObject({ class: 'citation-existence', field: 'insights[0]' })
  })

  it('does not add a verifier note to a clean payload', async () => {
    const outcome = await verify('john-1-1-clean')
    const payload = JSON.stringify(outcome.payload)
    expect(payload).not.toContain('[verifier:')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toEqual([])
  })

  it('does not verify a Greek quotation at a combined coordinate', async () => {
    // 2 Corinthians 13:13 is the tail of stored 13:12. The route's own tokens
    // for the verse under study are therefore the whole combined row, without
    // a flag. Re-deriving the shape must leave the claim unresolved instead of
    // confirming words English places in 13:12 against a citation to 13:13.
    const tokens = [
      { position: 6, form: 'Ἀσπάζονται' },
      { position: 7, form: 'ὑμᾶς' },
      { position: 8, form: 'οἱ' },
      { position: 9, form: 'ἅγιοι' },
      { position: 10, form: 'πάντες' },
    ]
    const outcome = await verifyAivTranslation({
      payload: {
        translation: 'Paul closes with a greeting.',
        insights: ['He writes, "Ἀσπάζονται ὑμᾶς οἱ ἅγιοι πάντες" (2 Corinthians 13:13).'],
        wordStudies: [],
      },
      reference: '2 Corinthians 13:13',
      language: 'greek',
      tokens,
      chapterLastVerse: 14,
      oracle: null,
      origin: 'cache-recheck',
    })
    const quote = outcome.results.find((result) => result.claim.kind === 'quote')
    expect(quote?.verdict).toBe('unresolved')
    expect(quote?.evidence).toContain('not a one-to-one coordinate')
    expect(outcome.report.stripped).toEqual([])
  })
})

describe('policy application never edits the payload', () => {
  it('records both contradictions and leaves the sentence byte-identical', () => {
    const sentence = 'α word, β word, γ word.'
    const payload: NormalizedAivPayload = {
      translation: 'ok',
      insights: [sentence],
    }
    const claim = (id: string, letter: string) => ({
      id,
      surface: 'aiv' as const,
      kind: 'quote' as const,
      field: 'insights[0]',
      text: letter,
      span: [sentence.indexOf(letter), sentence.indexOf(letter) + 1] as [number, number],
      quote: letter,
      ref: null,
      bound: false,
      script: 'greek' as const,
    })
    // Two contradictions on one field: both are annotated, neither edits.
    const outcome = applyPolicy(payload, [
      { claim: claim('a', 'α'), verdict: 'contradicted', check: 'sound', oracle: 'occurrences', action: 'strip', evidence: 'test' },
      { claim: claim('b', 'γ'), verdict: 'contradicted', check: 'sound', oracle: 'occurrences', action: 'strip', evidence: 'test' },
    ])
    expect((outcome.payload.insights as string[])[0]).toBe(sentence)
    expect(outcome.payload).toBe(payload)
    expect(outcome.annotations.map((record) => record.claimId)).toEqual(['a', 'b'])
  })
})
