/**
 * Plain sadness: the sixteenth cued theme.
 *
 * The 2026-12-07 census recorded that `I am sad`, `when I am sad` and
 * `I feel sad all the time` matched no cued theme, so they reached the comfort
 * set through `classifierTopicPassage` — a bounded model round — and that
 * `psalms for when I am sad` took the lexical plan because `sad` is under the
 * selector's length cut. A `sadness` theme closes both.
 *
 * Two things are pinned here, because a cue is a gate in both directions:
 *
 * 1. The three measured questions reach `sadness` by cue, not by model.
 * 2. The narrow cues do not reach `down to Egypt`, `low in the ground` or
 *    `I am grateful`, and the narrower themes keep their own questions
 *    (`I am grieving`, `I feel hopeless`, `I feel abandoned`).
 *
 * The corpus claim (that each verse prints its `quote`) is checked against the
 * live table by `scripts/verify-pastoral-index.ts`; this suite pins the routing
 * and the entry's shape.
 */
import { describe, expect, it } from 'vitest'
import {
  PASTORAL_THEMES,
  isComfortDisclosure,
  matchPastoralTheme,
  matchPastoralThemes,
  pastoralNote,
  pastoralSelection,
} from '@/lib/services/pastoral-index'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'

const SADNESS_QUESTIONS = ['I am sad', 'when I am sad', 'I feel sad all the time']

/** A cue is a reader shape, so the questions that must not fire are real ones. */
const NON_FIRING = [
  // The bare adjectives the cues deliberately do not use.
  'down to Egypt',
  'low in the ground',
  'I am grateful',
  // A third-person question that prints the same words.
  'Why was Satan cast down from heaven?',
  'What does the Bible say about sadness?',
  // The fiscal, locative and non-feeling senses the feeling frame does not exclude.
  'I am low on cash',
  'I am down to my last dollar',
  'I am down for that',
  'the walls came down',
]

/** A narrower theme keeps its question, in match order, with sadness added. */
const NARROWER: Array<[string, string]> = [
  ['I am grieving', 'grief'],
  ['I feel hopeless', 'despair'],
  ['I feel abandoned', 'abandonment'],
  ['I am sad about my marriage', 'marriage'],
  ['I am sad because I lost my job', 'poverty'],
]

function theme(id: string) {
  return PASTORAL_THEMES.find((item) => item.id === id)
}

describe('the sadness theme', () => {
  it('exists once, last, with nine cues and eight verses', () => {
    const sadness = theme('sadness')
    expect(sadness).toBeDefined()
    expect(sadness!.cues).toHaveLength(9)
    expect(sadness!.verses).toHaveLength(8)
    expect(PASTORAL_THEMES[PASTORAL_THEMES.length - 1]!.id).toBe('sadness')
    expect(PASTORAL_THEMES.filter((item) => item.id === 'sadness')).toHaveLength(1)
  })

  it('is dominated by the Psalms, in the order a pastor would read them', () => {
    expect(theme('sadness')!.verses.map((verse) => verse.reference)).toEqual([
      'Psalms 42:11',
      'Psalms 43:5',
      'Psalms 34:18',
      'Psalms 55:22',
      'Psalms 23:4',
      'Psalms 46:1',
      'Matthew 11:28',
      '2 Corinthians 4:8',
    ])
    const psalms = theme('sadness')!.verses.filter((verse) => verse.reference.startsWith('Psalms '))
    expect(psalms).toHaveLength(6)
  })

  it('carries a non-empty, unique quote for every verse', () => {
    const quotes = theme('sadness')!.verses.map((verse) => verse.quote)
    for (const quote of quotes) expect(quote.trim()).not.toBe('')
    expect(new Set(quotes).size).toBe(quotes.length)
  })

  it('names the distress in the note the packet carries', () => {
    expect(pastoralNote([theme('sadness')!])).toBe(
      'These are the verses in Scripture chosen for sadness and discouragement.',
    )
  })

  it('reads back as one reader-facing phrase', () => {
    const interpretation = interpretStudyPacket({
      version: 'AIV',
      passage: {
        reference: 'Psalms 42:11; Psalms 43:5',
        text: 'Psalms 42:11 Why are you cast down, O my soul?',
        version: 'AIV',
      },
      lexicon: [],
      crossReferences: [],
      note: pastoralNote([theme('sadness')!]),
    })
    expect(interpretation.shape).toBe('phrase')
    expect(interpretation.statement).toBe('Reading about sadness and discouragement')
  })
})

describe('routing plain sadness', () => {
  it('routes the three measured questions to sadness, by cue', () => {
    for (const question of SADNESS_QUESTIONS) {
      expect(matchPastoralThemes(question).map((item) => item.id), question).toEqual(['sadness'])
      // The shape gate is not the route: a cued theme answers, and the
      // fallback is never consulted. Pinned so a future edit cannot move
      // plain sadness back onto the classifier's `heavy heart` shape.
      expect(isComfortDisclosure(question), question).toBe(false)
    }
  })

  it('routes the narrow spellings the cues were written for', () => {
    for (const question of [
      'I am unhappy',
      'I feel down',
      'I feel so low',
      'I feel very low',
      'I feel really down',
      'I am feeling blue',
      'I am heavy hearted',
      'I am heartbroken',
      'I am discouraged',
      'I have a broken heart',
      'I am cast down',
      'I feel down in the dumps',
    ]) {
      expect(matchPastoralTheme(question)?.id, question).toBe('sadness')
    }
  })

  it('matches the one-word spelling “downcast”', () => {
    // `\bcast down\b` does not match `downcast`; the cue lists both spellings.
    for (const question of ['I am downcast', 'I am feeling downcast', 'I am deeply downcast']) {
      expect(matchPastoralTheme(question)?.id, question).toBe('sadness')
    }
  })

  it('accepts the “a bit” qualifier before down, low and blue', () => {
    for (const question of [
      'I feel a bit down',
      'I am feeling a bit blue',
      'I am a bit low',
      'I am feeling a bit down',
    ]) {
      expect(matchPastoralTheme(question)?.id, question).toBe('sadness')
    }
  })

  it('keeps the fiscal and locative guard when the qualifier is present', () => {
    // The qualifier widening must not tunnel through the `(?! on|to|for|of)`
    // guard that the census measured the narrowing for.
    for (const question of [
      'I am a bit low on cash',
      'I am a bit down to my last dollar',
      'I am a bit down for that',
    ]) {
      expect(matchPastoralThemes(question), question).toEqual([])
    }
  })

  it('still refuses the bodily “down to” idiom, the recorded trade', () => {
    // The census measured `down to my last dollar` as the fiscal hijack and
    // never measured `down to my bones`, so the `to` guard was kept rather
    // than guessed at. Pinned as the documented trade, not as wished-for
    // behaviour: closing it needs its own over-fire measurement first.
    expect(matchPastoralThemes('I feel down to my bones')).toEqual([])
  })

  it('does not fire on a bare adjective, a positive state, or a teaching question', () => {
    for (const question of NON_FIRING) {
      expect(matchPastoralThemes(question), question).toEqual([])
    }
  })

  it('leaves every narrower theme its own question', () => {
    for (const [question, id] of NARROWER) {
      expect(matchPastoralThemes(question).map((item) => item.id), question).toEqual([id])
    }
  })

  it('gives a question that names both a wider theme and sadness two themes', () => {
    // Explicitly not a regression: two statements are two themes by design,
    // and sadness is last so the narrower theme still leads.
    expect(matchPastoralThemes('I am lonely and I feel sad').map((item) => item.id)).toEqual([
      'loneliness',
      'sadness',
    ])
    // The census's own guard keeps its two-theme classification.
    expect(matchPastoralThemes('I feel sad and lonely').map((item) => item.id)).toEqual([
      'loneliness',
      'sadness',
    ])
  })

  it('keeps the sadness set at eight whole verses when it is the only theme', () => {
    expect(pastoralSelection([theme('sadness')!])).toEqual(theme('sadness')!.verses)
  })
})
