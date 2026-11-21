/**
 * `aiv-22` — an ellipsis in a word-study headword is a range delimiter.
 *
 * Sixteen `contradicted` rows carried a `wordStudies[N].word` such as
 * `מִן...עַד`, `יָצָא...בּוֹא` or `כֹּה...כֹּה`. The extractor read the whole
 * string, dots included, as one surface, so the written-form index answered
 * "no written form" and a true range was graded contradicted.
 *
 * The fix follows the existing slash rule (`aiv-9`/`aiv-13`): the delimiter
 * names two words, each is checked separately, and a side that is a bound
 * morpheme is notation rather than a claim. The negative half is the point of
 * this file: an absent side still contradicts, so the notation cannot hide a
 * wrong member.
 */
import { describe, expect, it } from 'vitest'

import { VERIFIER_VERSION, verifyAivTranslation } from '../../lib/verification'
import type { NormalizedAivPayload, VerseToken } from '../../lib/verification/types'

function hebrew(specs: Array<{ form: string; lemma?: string; strongs?: string }>): VerseToken[] {
  return specs.map((spec, index) => ({ position: index + 1, ...spec }))
}

const RANGE_VERSE = hebrew([
  { form: 'מִן', lemma: 'מִן', strongs: 'H4480' },
  { form: 'הַנָּהָר', lemma: 'נָהָר', strongs: 'H5104' },
  { form: 'עַד', lemma: 'עַד', strongs: 'H5704' },
  { form: 'הָאָרֶץ', lemma: 'אֶרֶץ', strongs: 'H776' },
])

async function verify(
  payload: NormalizedAivPayload,
  tokens: VerseToken[] = RANGE_VERSE,
): Promise<Awaited<ReturnType<typeof verifyAivTranslation>>> {
  return verifyAivTranslation({
    payload,
    reference: '1 Chronicles 13:5',
    language: 'hebrew',
    tokens,
    chapterLastVerse: 14,
    oracle: null,
    origin: 'cache-recheck',
  })
}

function studyWord(word: string): NormalizedAivPayload {
  return {
    translation: 'David gathered all Israel from the river to the land.',
    wordStudies: [
      {
        word,
        definition: 'a range',
        significance: 'The range marks the whole territory.',
        transliteration: 'min ad',
      },
    ],
  }
}

describe('aiv-22 — a range headword names its words, not one pseudo-token', () => {
  it('splits both sides and supports each one', async () => {
    const outcome = await verify(studyWord('מִן...עַד'))
    const texts = outcome.results.map((result) => result.claim.text)
    expect(texts).not.toContain('מִן...עַד')
    expect(texts).toContain('מִן')
    expect(texts).toContain('עַד')
    expect(outcome.results.filter((result) => result.verdict === 'contradicted')).toEqual([])
  })

  it('still contradicts an absent side of the range', async () => {
    const outcome = await verify(studyWord('מִן...בָּבֶל'))
    const red = outcome.results.filter((result) => result.verdict === 'contradicted')
    expect(red.map((result) => result.claim.text)).toContain('בָּבֶל')
    // The present side is still checked and supported.
    expect(outcome.results.find((result) => result.claim.text === 'מִן')?.verdict).toBe('supported')
  })

  it('does not assert a bare bound-morpheme side', async () => {
    const outcome = await verify(studyWord('וֹ...וְ'))
    expect(outcome.results.map((result) => result.claim.text)).not.toContain('וֹ...וְ')
    expect(outcome.results.map((result) => result.claim.text)).not.toContain('וֹ')
    expect(outcome.results.map((result) => result.claim.text)).not.toContain('וְ')
    expect(outcome.results.filter((result) => result.verdict === 'contradicted')).toEqual([])
  })

  it('keeps the version receipt', () => {
    expect(VERIFIER_VERSION).toBe('aiv-22')
  })
})
