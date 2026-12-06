import { describe, expect, it } from 'vitest'

import { matchOriginalLanguageWord } from '@/lib/services/lexical-word-match'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'

/**
 * John 1:14 in the Greek the reader's source line carries, as the API returns
 * it (`POST /api/research/original-language` at `d048663`), with definitions
 * trimmed to the Strong's text the matcher reads.
 *
 * The English the research panel displays is the ESV: "And the Word became
 * flesh and dwelt among us, and we have seen his glory, glory as of the only
 * Son from the Father, full of grace and truth." Its tokens and indices are the
 * ones the click handler sends. Before this module, clicking the seventh token
 * ("dwelt", index 6) answered λόγος G3056 — a word the reader did not click.
 */
const JOHN_1_14: OriginalLanguageWord[] = [
  { word: 'καὶ', originalLanguage: 'greek', transliteration: 'kai', strongsNumber: 'G2532', definition: 'and, also, even, so then, too, etc.; often used in connection (or composition) with other particles or small words' },
  { word: 'ὁ', originalLanguage: 'greek', transliteration: 'ho', strongsNumber: 'G3588', definition: 'the (sometimes to be supplied, at others omitted, in English idiom)' },
  { word: 'λόγος', originalLanguage: 'greek', transliteration: 'logos', strongsNumber: 'G3056', definition: 'something said (including the thought); by implication, a topic (subject of discourse), also reasoning (the mental faculty) or motive; specially, (with the article in John) the Divine Expression | KJV: account, cause, communication, doctrine, fame, intent, matter, mouth, preaching, question, reason, say(-ing), speech, talk, thing, utterance, word, work' },
  { word: 'σὰρξ', originalLanguage: 'greek', transliteration: 'sarx', strongsNumber: 'G4561', definition: 'flesh (as stripped of the skin), i.e. (strictly) the meat of an animal' },
  { word: 'ἐγένετο', originalLanguage: 'greek', transliteration: 'ginomai', strongsNumber: 'G1096', definition: 'to cause to be ("gen"-erate), i.e. (reflexively) to become (come into being)' },
  { word: 'καὶ', originalLanguage: 'greek', transliteration: 'kai', strongsNumber: 'G2532', definition: 'and, also, even, so then, too, etc.; often used in connection (or composition) with other particles or small words' },
  { word: 'ἐσκήνωσεν', originalLanguage: 'greek', transliteration: 'skēnoō', strongsNumber: 'G4637', definition: 'to tent or encamp, i.e. (figuratively) to occupy (as a mansion) or (specially), to reside (as God did in the Tabernacle)' },
  { word: 'ἐν', originalLanguage: 'greek', transliteration: 'en', strongsNumber: 'G1722', definition: '"in," at, (up-)on, by, etc.' },
  { word: 'ἡμῖν', originalLanguage: 'greek', transliteration: 'me', strongsNumber: 'G3427', definition: 'me' },
  { word: 'καὶ', originalLanguage: 'greek', transliteration: 'kai', strongsNumber: 'G2532', definition: 'and, also, even, so then, too, etc.' },
  { word: 'ἐθεασάμεθα', originalLanguage: 'greek', transliteration: 'theaomai', strongsNumber: 'G2300', definition: 'to look closely at, i.e. (by implication) perceive (literally or figuratively); by extension to visit | KJV: behold, look (upon), see' },
  { word: 'τὴν', originalLanguage: 'greek', transliteration: 'ho', strongsNumber: 'G3588', definition: 'the (sometimes to be supplied, at others omitted, in English idiom)' },
  { word: 'δόξαν', originalLanguage: 'greek', transliteration: 'doxa', strongsNumber: 'G1391', definition: 'glory (as very apparent), in a wide application (literal or figurative, objective or subjective)' },
  { word: 'αὐτοῦ', originalLanguage: 'greek', transliteration: 'autos', strongsNumber: 'G846', definition: 'the reflexive pronoun self, used (alone or in the comparative) of the third person' },
  { word: 'δόξαν', originalLanguage: 'greek', transliteration: 'doxa', strongsNumber: 'G1391', definition: 'glory (as very apparent), in a wide application' },
  { word: 'ὡς', originalLanguage: 'greek', transliteration: 'hōs', strongsNumber: 'G5613', definition: 'which how, i.e. in that manner (very variously used)' },
  { word: 'μονογενοῦς', originalLanguage: 'greek', transliteration: 'monogenēs', strongsNumber: 'G3439', definition: 'only-born, i.e. sole' },
  { word: 'παρὰ', originalLanguage: 'greek', transliteration: 'para', strongsNumber: 'G3844', definition: 'properly, near; i.e. (with genitive case) from beside (literally or figuratively)' },
  { word: 'πατρός', originalLanguage: 'greek', transliteration: 'patēr', strongsNumber: 'G3962', definition: 'a "father" (literally or figuratively, near or more remote)' },
  { word: 'πλήρης', originalLanguage: 'greek', transliteration: 'plērēs', strongsNumber: 'G4134', definition: 'replete, or covered over; by analogy, complete | KJV: full' },
  { word: 'χάριτος', originalLanguage: 'greek', transliteration: 'charis', strongsNumber: 'G5485', definition: 'graciousness (as gratifying), of manner or act; abstractly or concretely, the divine influence upon the heart | KJV: grace' },
  { word: 'καὶ', originalLanguage: 'greek', transliteration: 'kai', strongsNumber: 'G2532', definition: 'and, also, even, so then, too, etc.' },
  { word: 'ἀληθείας', originalLanguage: 'greek', transliteration: 'alētheia', strongsNumber: 'G225', definition: 'truth' },
]

function strongs(word: string, position?: number): string | undefined {
  return matchOriginalLanguageWord(word, JOHN_1_14, position)?.strongsNumber
}

describe('a clicked English word names one original-language entry', () => {
  it('resolves the words whose gloss the entry carries', () => {
    expect(strongs('Word', 2)).toBe('G3056')
    expect(strongs('flesh', 4)).toBe('G4561')
    expect(strongs('glory', 14)).toBe('G1391')
    expect(strongs('grace', 26)).toBe('G5485')
    expect(strongs('truth', 28)).toBe('G225')
    expect(strongs('Father', 23)).toBe('G3962')
    expect(strongs('only', 19)).toBe('G3439')
    expect(strongs('full', 24)).toBe('G4134')
  })

  it('uses the position as a hint, not as the answer', () => {
    // "Word" is the third English token and the third Greek token.
    expect(strongs('Word', 0)).toBe('G3056')
    // A position outside the verse still resolves from the text.
    expect(strongs('logos', 999)).toBe('G3056')
  })

  it('returns nothing rather than another word’s entry', () => {
    // Each of these answered a different word at `d048663`; the panel's
    // "No lexical data available" is the honest answer.
    expect(strongs('dwelt', 6)).toBeUndefined()
    expect(strongs('became', 3)).toBeUndefined()
    expect(strongs('seen', 12)).toBeUndefined()
    expect(strongs('us', 8)).toBeUndefined()
    expect(strongs('among', 7)).toBeUndefined()
  })

  it('does not hand a function word whatever entry mentions it', () => {
    // "the" is an article, so the article's entry is right wherever it appears;
    // it must not be ἐθεασάμεθα ("behold"), which the old position scan picked.
    expect(strongs('the', 18)).toBe('G3588')
    expect(strongs('have', 11)).toBeUndefined()
  })

  it('never returns a candidate from a different verse’s vocabulary', () => {
    expect(strongs('xyzzy')).toBeUndefined()
    expect(matchOriginalLanguageWord('', JOHN_1_14)).toBeNull()
    expect(matchOriginalLanguageWord('Word', [])).toBeNull()
  })
})
