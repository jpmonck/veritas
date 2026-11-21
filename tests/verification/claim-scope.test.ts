/**
 * The claim-scoped apparatus fix (`aiv-4`).
 *
 * The failure these pin: John 1:34's stored `original_text` prints the SBLGNT
 * variant `⸀ἐκλεκτὸς` where `greek_occurrences` pos. 9 prints `υἱὸς` (G5207).
 * The prompt showed the model ἐκλεκτός, the model translated and studied it,
 * and the verifier then contradicted the model for repeating the one source it
 * had been given. No verifier change can repair a *scrambled* row — that is a
 * data defect — but this one is a source disagreement, and the verifier must
 * not call it a falsehood.
 *
 * The rule is deliberately narrow. It fires only when the asserted text is
 * absent from the occurrence rows AND written in the supplied text. A word in
 * neither source is still a contradiction, and an apparatus mark by itself
 * changes nothing.
 */
import { describe, expect, it } from 'vitest'

import {
  reportIsCurrent,
  stripApparatusMarkers,
  VERIFIER_VERSION,
  verifyAivTranslation,
} from '@/lib/verification'
import { greekTokens, normalizeGreek } from '@/scripts/lib/scripture-normalize'
import type { NormalizedAivPayload, VerseToken } from '@/lib/verification/types'

type Row = [form: string, strongs: string, lemma: string, morph: string]

function tokens(rows: Row[]): VerseToken[] {
  return rows.map(([form, strongs, lemma, morph], index) => ({
    position: index + 1,
    form,
    strongs,
    lemma,
    morph,
  }))
}

/** `greek_occurrences` John 1:20, positions 1..13. */
const JOHN_1_20 = tokens([
  ['καὶ', 'G2532', 'καί', 'CONJ'],
  ['ὡμολόγησεν', 'G3670', 'ὁμολογέω', 'V-AAI-3S'],
  ['καὶ', 'G2532', 'καί', 'CONJ'],
  ['οὐκ', 'G3756', 'οὐ', 'PRT-N'],
  ['ἠρνήσατο', 'G720', 'ἀρνέομαι', 'V-ADI-3S'],
  ['καὶ', 'G2532', 'καί', 'CONJ'],
  ['ὡμολόγησεν', 'G3670', 'ὁμολογέω', 'V-AAI-3S'],
  ['ὅτι', 'G3754', 'ὅτι', 'CONJ'],
  ['ἐγὼ', 'G1473', 'ἐγώ', 'P-1NS'],
  ['οὐκ', 'G3756', 'οὐ', 'PRT-N'],
  ['εἰμὶ', 'G1510', 'εἰμί', 'V-PAI-1S'],
  ['ὁ', 'G3588', 'ὁ', 'T-NSM'],
  ['χριστός.¶', 'G5547', 'Χριστός', 'N-NSM-T'],
])

/** `greek_occurrences` John 1:34, positions 1..11. Pos. 9 is `υἱὸς` (G5207). */
const JOHN_1_34 = tokens([
  ['κἀγὼ', 'G2532', 'καί', 'P-1NS'],
  ['ἑώρακα', 'G3708', 'ὁράω', 'V-RAI-1S'],
  ['καὶ', 'G2532', 'καί', 'CONJ'],
  ['μεμαρτύρηκα', 'G3140', 'μαρτυρέω', 'V-RAI-1S'],
  ['ὅτι', 'G3754', 'ὅτι', 'CONJ'],
  ['οὗτός', 'G3778', 'οὗτος', 'D-NSM'],
  ['ἐστιν', 'G1510', 'εἰμί', 'V-PAI-3S'],
  ['ὁ', 'G3588', 'ὁ', 'T-NSM'],
  ['υἱὸς', 'G5207', 'υἱός', 'N-NSM'],
  ['τοῦ', 'G3588', 'ὁ', 'T-GSM'],
  ['θεοῦ.¶', 'G2316', 'θεός', 'N-GSM-T'],
])

/** `greek_occurrences` John 1:35, positions 1..12. */
const JOHN_1_35 = tokens([
  ['Τῇ', 'G3588', 'ὁ', 'T-DSF'],
  ['ἐπαύριον', 'G1887', 'ἐπαύριον', 'ADV'],
  ['πάλιν', 'G3825', 'πάλιν', 'ADV'],
  ['εἱστήκει', 'G2476', 'ἵστημι', 'V-LAI-3S'],
  ['ὁ', 'G3588', 'ὁ', 'T-NSM'],
  ['Ἰωάννης', 'G2491', 'Ἰωάννης', 'N-NSM-P'],
  ['καὶ', 'G2532', 'καί', 'CONJ'],
  ['ἐκ', 'G1537', 'ἐκ', 'PREP'],
  ['τῶν', 'G3588', 'ὁ', 'T-GPM'],
  ['μαθητῶν', 'G3101', 'μαθητής', 'N-GPM'],
  ['αὐτοῦ', 'G846', 'αὐτός', 'P-GSM'],
  ['δύο', 'G1417', 'δύο', 'A-NUI'],
])

/** The stored `original_text` of John 1:34 (`cached_translations`, aiv-2 row). */
const JOHN_1_34_SUPPLIED = 'ἑώρακα ὅτι κἀγὼ θεοῦ μεμαρτύρηκα οὗτός ἐστιν τοῦ ⸀ἐκλεκτὸς καὶ'
/** The stored `original_text` of John 1:20; note ὡμολόγησεν, with omega. */
const JOHN_1_20_SUPPLIED = 'καὶ ὡμολόγησεν καὶ οὐκ ἠρνήσατο καὶ ὡμολόγησεν ὅτι ἐγὼ οὐκ εἰμὶ ὁ χριστός.¶'
/** The stored `original_text` of John 1:35. */
const JOHN_1_35_SUPPLIED = 'Τῇ ἐπαύριον πάλιν εἱστήκει ὁ Ἰωάννης καὶ ἐκ τῶν μαθητῶν αὐτοῦ δύο'

interface PayloadInput {
  translation: string
  insights: string[]
  wordStudies: Array<Record<string, unknown>>
}

function payload(input: PayloadInput): NormalizedAivPayload {
  return {
    translation: input.translation,
    insights: input.insights,
    wordStudies: input.wordStudies,
  }
}

const STUDY_TAIL = {
  definition: 'a stored study',
  significance: 'a stored significance',
  semanticDomains: ['stored'],
  contextualMeaning: 'a stored meaning',
}

/**
 * A payload one word study asserts. The other claims are deliberately absent so
 * the verdict under test is the only lexical-form result in the report.
 */
function asserting(word: string, extraWords: string[] = []): NormalizedAivPayload {
  return payload({
    translation: 'I have seen and I testify.',
    insights: [],
    wordStudies: [
      { word, ...STUDY_TAIL },
      ...extraWords.map((entry) => ({ word: entry, ...STUDY_TAIL })),
    ],
  })
}

async function run(options: {
  reference: string
  tokens: VerseToken[]
  payload: NormalizedAivPayload
  suppliedText?: string
  prior?: { stripped?: unknown; annotations?: unknown }
}) {
  return verifyAivTranslation({
    payload: options.payload,
    reference: options.reference,
    language: 'greek',
    tokens: options.tokens,
    chapterLastVerse: 51,
    oracle: null,
    origin: 'cache-recheck',
    ...(options.suppliedText ? { suppliedText: options.suppliedText } : {}),
    ...(options.prior ? { prior: options.prior } : {}),
  })
}

describe('apparatus markers in the supplied text', () => {
  it('tokenises a marker-prefixed word to the bare word', () => {
    expect(stripApparatusMarkers('⸀ἐκλεκτὸς')).toBe('ἐκλεκτὸς')
    expect(greekTokens(stripApparatusMarkers('⸀ἐκλεκτὸς'))).toEqual(['εκλεκτοσ'])
    // The stored text prints the grave and a final sigma; the word study asserts
    // the acute. Only the comparison fold equates them, which is why the marker
    // must be removed before folding rather than compared literally.
    expect(greekTokens(stripApparatusMarkers('⸀ἐκλεκτὸς'))).toEqual(greekTokens('ἐκλεκτός'))
  })

  it('handles a bracketed span without joining or losing words', () => {
    expect(greekTokens(stripApparatusMarkers('⸂Ἐγὼ καὶ εἰμὶ⸃'))).toEqual(
      greekTokens('Ἐγὼ καὶ εἰμὶ'),
    )
    expect(normalizeGreek(stripApparatusMarkers('⸂Ἐγὼ καὶ εἰμὶ⸃'))).toBe('εγω και ειμι')
  })
})

describe('a claim that repeats the supplied text', () => {
  it('is unresolved when the word is in the supplied text and absent from the index', async () => {
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἐκλεκτός'),
      suppliedText: JOHN_1_34_SUPPLIED,
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('unresolved')
    expect(result?.oracle).toBe('supplied')
    expect(result?.action).toBe('keep')
    // The note describes a disagreement between our sources, and says the
    // translation was given that text — it must not say the model erred.
    expect(result?.evidence).toContain('the source text this translation was given prints it as ⸀ἐκλεκτὸς')
    expect(result?.evidence).toContain('unresolved rather than false')
    expect(result?.evidence).not.toMatch(/invent|in error|not a form or lemma/)
    expect(outcome.report.stripped).toEqual([])
  })

  it('stays contradicted when the word is in neither the index nor the supplied text', async () => {
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἀγάπη'),
      suppliedText: JOHN_1_34_SUPPLIED,
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('contradicted')
    expect(result?.action).toBe('strip')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
  })

  it('does not downgrade a word the index does contain, marker or not', async () => {
    // The supplied text carries apparatus marks, but υἱός is a real token of
    // the verse: a marker must not, on its own, withhold anything.
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('υἱός'),
      suppliedText: 'κἀγὼ ἑώρακα καὶ μεμαρτύρηκα ὅτι οὗτός ἐστιν ὁ ⸀υἱὸς τοῦ θεοῦ',
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('supported')
    expect(outcome.report.stripped).toEqual([])
  })

  it('behaves exactly as before when no supplied text is passed', async () => {
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἐκλεκτός'),
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
  })

  it('does not excuse a word asserted against a verse whose text we did not supply', async () => {
    // ἐκλεκτός is not in John 1:35's row either, and John 1:35's supplied text
    // does not print it: only the verse under study's own text can excuse an
    // absence, so this stays a contradiction.
    const outcome = await run({
      reference: 'John 1:35',
      tokens: JOHN_1_35,
      payload: asserting('ἐκλεκτός'),
      suppliedText: JOHN_1_35_SUPPLIED,
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('contradicted')
  })
})

describe('the three stored John 1 rows', () => {
  it('John 1:20 stays contradicted: the word is in neither source', async () => {
    const outcome = await run({
      reference: 'John 1:20',
      tokens: JOHN_1_20,
      payload: asserting('ὁμολόγησεν'),
      suppliedText: JOHN_1_20_SUPPLIED,
    })
    const result = outcome.results.find((entry) => entry.claim.field === 'wordStudies[0].word')
    expect(result?.verdict).toBe('contradicted')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
    // ... and unchanged when the text is not passed at all.
    const withoutText = await run({
      reference: 'John 1:20',
      tokens: JOHN_1_20,
      payload: asserting('ὁμολόγησεν'),
    })
    expect(withoutText.report.annotations).toHaveLength(1)
  })

  it('John 1:35 stays contradicted: reversed order, words present', async () => {
    const outcome = await run({
      reference: 'John 1:35',
      tokens: JOHN_1_35,
      payload: asserting('ἐπαύριον', []),
      suppliedText: JOHN_1_35_SUPPLIED,
      prior: { stripped: [{ class: 'quote-occurrence', field: 'insights[2]', claimId: 'insights[2]#quote-occurrence:0', removed: 'τῶν αὐτοῦ...μαθητῶν' }] },
    })
    const retained = outcome.report.stripped.filter((record) => record.claimId === 'insights[2]#quote-occurrence:0')
    expect(retained).toHaveLength(1)
    expect(outcome.report.status).toBe('contradicted')
  })

  it('John 1:34 becomes non-contradicted and retires its removals', async () => {
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἑώρακα', ['μαρτυρέω', 'θεός']),
      suppliedText: JOHN_1_34_SUPPLIED,
      prior: {
        stripped: [
          { class: 'lexical-form', field: 'insights[0]', reason: 'contradicted', claimId: 'insights[0]#lexical-form:2', removed: 'ἐκλεκτός' },
          {
            class: 'lexical-form',
            field: 'wordStudies[2].word',
            reason: 'contradicted',
            claimId: 'wordStudies[2]#lexical-form:0',
            removed: JSON.stringify({ word: 'ἐκλεκτός', definition: 'chosen, elect, selected' }),
          },
        ],
      },
    })
    expect(outcome.report.stripped).toHaveLength(2)
    expect(outcome.report.status).not.toBe('contradicted')
    // The removals already happened; they are recorded, not restored.
    expect(outcome.report.annotations).toHaveLength(2)
    for (const annotation of outcome.report.annotations) {
      expect(annotation.historical).toBe(true)
      expect(annotation.note).toContain('removal already happened')
    }
  })

  it('John 1:34 is contradicted without the supplied text, which is the defect it fixes', async () => {
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἑώρακα', ['μαρτυρέω', 'θεός']),
      prior: {
        stripped: [
          { class: 'lexical-form', field: 'insights[0]', reason: 'contradicted', claimId: 'insights[0]#lexical-form:2', removed: 'ἐκλεκτός' },
        ],
      },
    })
    expect(outcome.report.status).toBe('contradicted')
    expect(outcome.report.stripped).toHaveLength(1)
  })
})

describe('cost guard: a version bump must not buy a generation', () => {
  it('marks an aiv-3 report stale and re-checks it with no network at all', async () => {
    const stored = {
      verifierVersion: 'aiv-3',
      surface: 'aiv',
      status: 'contradicted',
      stripped: [{ class: 'lexical-form', field: 'wordStudies[2].word', removed: 'ἐκλεκτός' }],
      annotations: [],
    }
    expect(VERIFIER_VERSION).toBe('aiv-21')
    expect(reportIsCurrent(stored)).toBe(false)

    // Any HTTP request at all fails this test: the stale path is a re-check of
    // stored payload against stored oracle data. A DeepSeek call here would
    // cost one generation per row across 29,372 English rows.
    const original = globalThis.fetch
    const contacted: string[] = []
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      contacted.push(url)
      throw new Error(`network disabled in this test: ${url}`)
    }) as typeof fetch
    let outcome: Awaited<ReturnType<typeof verifyAivTranslation>> | null = null
    try {
      outcome = await run({
        reference: 'John 1:34',
        tokens: JOHN_1_34,
        payload: asserting('ἑώρακα', ['μαρτυρέω', 'θεός']),
        suppliedText: JOHN_1_34_SUPPLIED,
        prior: { stripped: stored.stripped },
      })
    } finally {
      globalThis.fetch = original
    }
    expect(contacted).toEqual([])
    expect(contacted.filter((url) => !/\.supabase\.co/.test(url))).toEqual([])
    expect(outcome?.report.verifierVersion).toBe('aiv-21')
  })
})

/**
 * `aiv-8`: a stored annotation is a verdict, and a verdict belongs to the rules
 * that reached it.
 *
 * The cached path carries the prior report into a re-check so that `stripped`
 * history survives. It used to carry every annotation forward unchanged too, and
 * a live `sound` annotation is enough to make a ledger `contradicted` — so a
 * rule fix that stopped extracting a claim changed nothing for a row that
 * already held the annotation. Re-grading 440 `aiv-6` rows under `aiv-7` moved
 * the distribution by zero. These pin the retirement that fixes it.
 */
describe('a carried annotation is re-adjudicated, not trusted (aiv-8)', () => {
  it('retires a stored annotation the current rules no longer reach', async () => {
    const claimId = 'wordStudies[1].word#lexical-form:σύν'
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἑώρακα'),
      prior: {
        annotations: [
          {
            claimId,
            field: 'wordStudies[1].word',
            class: 'lexical-form',
            note: 'σύν is not in John 1:34',
            check: 'sound',
          },
        ],
      },
    })
    // The claim is not extracted any more, so it may not keep the row
    // contradicted; the record stays as history instead of being deleted.
    expect(outcome.report.status).not.toBe('contradicted')
    expect(outcome.report.ledger?.grade).not.toBe('contradicted')
    const carried = outcome.report.annotations?.find((annotation) => annotation.claimId === claimId)
    expect(carried?.historical).toBe(true)
    expect(carried?.check).toBe('weak')
  })

  it('keeps a contradiction the current rules still reach, exactly once', async () => {
    const first = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἀγάπη'),
    })
    expect(first.report.status).toBe('contradicted')
    const live = (first.report.annotations ?? []).filter((annotation) => !annotation.historical)
    expect(live.length).toBeGreaterThan(0)

    const second = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἀγάπη'),
      prior: { annotations: first.report.annotations },
    })
    expect(second.report.status).toBe('contradicted')
    for (const annotation of live) {
      const matching = (second.report.annotations ?? []).filter(
        (candidate) => candidate.claimId === annotation.claimId,
      )
      expect(matching).toHaveLength(1)
      expect(matching[0]?.historical).toBeUndefined()
    }
  })

  it('keeps a historical record historical instead of laundering it live', async () => {
    const claimId = 'insights[0]#quote-occurrence:0'
    const outcome = await run({
      reference: 'John 1:34',
      tokens: JOHN_1_34,
      payload: asserting('ἑώρακα'),
      prior: {
        annotations: [
          {
            claimId,
            field: 'insights[0]',
            class: 'quote-occurrence',
            note: 'an earlier verifier removed this quotation',
            check: 'weak',
            historical: true,
          },
        ],
      },
    })
    const carried = outcome.report.annotations?.find((annotation) => annotation.claimId === claimId)
    expect(carried?.historical).toBe(true)
    expect(outcome.report.status).not.toBe('contradicted')
  })
})
