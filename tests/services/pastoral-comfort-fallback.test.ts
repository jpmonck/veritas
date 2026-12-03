/**
 * The general-comfort fallback: a first-person distress disclosure that names
 * no cued theme retrieves the comfort packet by shape, not by enumeration.
 *
 * Three properties are pinned here, each one a later change could quietly
 * break:
 *
 * 1. The shape gate recognises out-of-cue distress paraphrases without
 *    hijacking a legitimate non-distress question. The positive battery is
 *    twenty phrasings that missed before this fallback; the negative battery
 *    is twenty questions that must not take the comfort packet, each keeping
 *    its measured behaviour.
 * 2. Precedence is structural: a cued theme still wins even when the same
 *    question also carries a comfort shape, because the fallback is appended
 *    only after every cued theme missed.
 * 3. The invariant that keeps the two hardest guards on the lexical path is
 *    unchanged: `anxious`, `anxiety` and `suffer*` are absent from the comfort
 *    cues exactly as they are from the fifteen cued themes.
 */
import { describe, expect, it } from 'vitest'
import {
  ALL_PASTORAL_THEMES,
  GENERAL_COMFORT_THEME,
  PASTORAL_THEME_IDS,
  isComfortDisclosure,
  isOtherDirected,
  matchPastoralTheme,
  matchPastoralThemes,
} from '@/lib/services/pastoral-index'

/**
 * Twenty out-of-cue distress paraphrases that returned a lexical packet (or no
 * passage) before the fallback. Every one must now reach `comfort`.
 */
const OUT_OF_CUE: string[] = [
  'I am at my limit',
  'I cannot do this anymore',
  'I feel so alone in this',
  "I don't see a way forward",
  'I am broken',
  "I feel like I'm drowning",
  'I am exhausted by everything',
  'my heart is heavy',
  'I feel lost',
  'I am hurting',
  'I cannot stop crying',
  'I feel dead inside',
  'nothing helps',
  'I am struggling so much',
  'I feel so much pain',
  'I have been crushed',
  'I am barely holding on',
  'I feel like a failure',
  'I am worn out',
  'My life is a mess',
]

/**
 * Two more of the battery already carried a cued theme before the fallback.
 * They stay on it: a named distress wins, and the point of this file is that
 * the fallback does not steal it.
 */
const ALREADY_CUED: Array<[string, string]> = [
  ['I am at the end of my rope', 'despair'],
  ['I am scared', 'panic'],
]

/**
 * The negative-control battery. `expected` is the measured behaviour: `[]`
 * means no theme (the lexical plan keeps whatever it returned), and `doubt`
 * is a cued theme the question already reached before this pass.
 */
const NEGATIVE: Array<[string, string[]]> = [
  ['Why does God allow suffering in the world?', []],
  ['I feel anxious all the time', []],
  ['I am studying Romans', []],
  ['I am reading about the fall of Jerusalem', []],
  ['I have a question about the Trinity', []],
  ['What does the Bible say about anxiety?', []],
  ['I am a pastor preparing a sermon', []],
  ['We are singing Psalm 23', []],
  ["I don't understand predestination", []],
  ['grief counselling for a friend', []],
  ['My friend is struggling', []],
  ['How do I forgive someone?', []],
  ['I am writing an essay on Job', []],
  ['I am happy today', []],
  ['I love this passage', []],
  ['I feel called to ministry', []],
  ['I am grateful', []],
  ['I doubt that Paul wrote Hebrews', ['doubt']],
  ['I wonder what the Bible says about money', []],
  ['I want to learn Greek', []],
]

/**
 * Legitimate non-distress questions the gate must refuse. These are the
 * false-positive probes that rejected the wider shape candidates; they are
 * pinned so a future loosening of a cue fails here rather than in production.
 */
const NON_DISTRESS = [
  'I am writing about broken pottery',
  'I am studying the fall of Rome',
  'I am reading about pain in the ancient world',
  'I am researching drowning in ancient literature',
  'I am preparing a sermon on grief',
  'I am writing an essay on the book of Job',
  'I have a question about the Holy Spirit',
  'I am reading about the crushed olives in the parable',
  'I am learning about the exile',
  'I am writing about the exile, and the psalms speak of pain',
  'We are singing a lament',
  'I am happy today',
  'I am grateful for my church',
  'I love this passage',
  'I feel called to ministry',
  'I wonder what the Bible says about money',
  'I am a pastor preparing a sermon',
  'I am studying Romans',
  'I have a question about the Trinity',
  'I am reading about the fall of Jerusalem',
  'I am writing a paper on lament',
  'I am leading a Bible study on suffering',
  'I am teaching a class on the psalms',
  'I am looking for a commentary on Job',
  'I am memorising Psalm 23',
  // `nothing helps` is a disclosure only when it ends the clause; the same
  // words introducing an object are a study question.
  'nothing helps the argument in chapter 3',
]

describe('the general-comfort theme data', () => {
  it('is a real theme with eight distinct, quoted verses', () => {
    expect(GENERAL_COMFORT_THEME.id).toBe('comfort')
    expect(GENERAL_COMFORT_THEME.verses).toHaveLength(8)
    const references = GENERAL_COMFORT_THEME.verses.map((verse) => verse.reference)
    expect(new Set(references).size).toBe(references.length)
    for (const verse of GENERAL_COMFORT_THEME.verses) {
      expect(verse.quote.trim(), verse.reference).not.toBe('')
    }
    expect(ALL_PASTORAL_THEMES).toHaveLength(PASTORAL_THEME_IDS.length + 1)
  })

  it('never makes anxious, anxiety or suffer* a comfort cue', () => {
    for (const cue of GENERAL_COMFORT_THEME.cues) {
      expect(cue.source).not.toMatch(/anxious|anxiety|suffer/i)
    }
  })
})

describe('the positive battery', () => {
  it('routes every out-of-cue distress paraphrase to the comfort theme', () => {
    expect(OUT_OF_CUE).toHaveLength(20)
    for (const question of OUT_OF_CUE) {
      expect(isComfortDisclosure(question), question).toBe(true)
      expect(matchPastoralTheme(question)?.id, question).toBe('comfort')
    }
  })

  it('leaves a phrase that already carried a cued theme on that theme', () => {
    for (const [question, id] of ALREADY_CUED) {
      expect(matchPastoralTheme(question)?.id, question).toBe(id)
    }
  })
})

describe('the negative-control battery', () => {
  it('never sends a non-distress question to the comfort theme', () => {
    expect(NEGATIVE).toHaveLength(20)
    for (const [question, expected] of NEGATIVE) {
      expect(isComfortDisclosure(question), question).toBe(false)
      expect(matchPastoralThemes(question).map((theme) => theme.id), question).toEqual(expected)
    }
  })

  it('keeps the two hardest guards byte-identical on the arm', () => {
    // The theodicy question is third-person and the anxiety guard's word is
    // deliberately absent; neither can route, by construction.
    expect(matchPastoralThemes('Why does God allow suffering in the world?')).toEqual([])
    expect(matchPastoralThemes('I feel anxious all the time')).toEqual([])
  })

  it('still refuses a question about someone else’s distress', () => {
    expect(isOtherDirected('grief counselling for a friend')).toBe(true)
    expect(isOtherDirected('My friend is struggling')).toBe(true)
    expect(matchPastoralThemes('grief counselling for a friend')).toEqual([])
    expect(matchPastoralThemes('My friend is struggling')).toEqual([])
  })
})

describe('the shape gate', () => {
  it('refuses every legitimate non-distress question', () => {
    for (const question of NON_DISTRESS) {
      expect(isComfortDisclosure(question), question).toBe(false)
    }
  })

  it('binds the affect to the frame, so a topic object does not fire it', () => {
    // The rejected shapes matched a pronoun plus a negative word anywhere.
    // These print both but are about the object, not the reader's state.
    expect(isComfortDisclosure('I am writing about broken pottery')).toBe(false)
    expect(isComfortDisclosure('I am reading about pain in the ancient world')).toBe(false)
    expect(isComfortDisclosure('I am researching drowning in ancient literature')).toBe(false)
    expect(isComfortDisclosure('I am writing about the exile, and the psalms speak of pain')).toBe(false)
  })

  it('accepts the tight predicate forms the rejected wide shapes could not separate', () => {
    expect(isComfortDisclosure('I am broken')).toBe(true)
    expect(isComfortDisclosure('my heart is heavy')).toBe(true)
    expect(isComfortDisclosure('nothing helps')).toBe(true)
    expect(isComfortDisclosure('I have been crushed')).toBe(true)
  })
})

describe('precedence', () => {
  it('does not append comfort when a cued theme already matched another clause', () => {
    expect(
      matchPastoralThemes('my marriage is falling apart and I am at my limit').map((theme) => theme.id),
    ).toEqual(['marriage'])
  })

  it('fires only on a miss, not beside a cued theme', () => {
    expect(
      matchPastoralThemes('I feel hopeless and I am at my limit').map((theme) => theme.id),
    ).toEqual(['despair'])
  })
})
