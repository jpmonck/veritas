/**
 * The second pass on the pastoral index: cue breadth, the other-directed gate
 * and two themes in one question.
 *
 * The first pass pinned the data shape and the single-theme contract in
 * `pastoral-index.test.ts`. This file pins the three additions that could
 * regress without a corpus read, and re-pins the twelve guards and controls
 * because the arm's value is that it leaves them alone.
 */
import { describe, expect, it } from 'vitest'
import {
  MAX_PASTORAL_THEMES,
  PASTORAL_THEMES,
  PASTORAL_TWO_THEME_VERSES,
  isOtherDirected,
  matchPastoralTheme,
  matchPastoralThemes,
  pastoralNote,
  pastoralSelection,
} from '@/lib/services/pastoral-index'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'

/**
 * The measured reader phrasings from audit §8 that now retrieve. Each was
 * probed against the live corpus through the packet probe, not just here.
 */
const WIDENED: Array<[string, string]> = [
  ["I am at my wit's end", 'despair'],
  ['It all feels like too much', 'collapse'],
  ["I can't take any more", 'collapse'],
  ['I feel empty', 'despair'],
  ['I feel numb', 'despair'],
  ['I am overwhelmed', 'panic'],
  ['I feel worthless', 'guilt'],
  ['I am ashamed of myself', 'guilt'],
  ['I am scared all the time', 'panic'],
  ['everything is falling apart', 'collapse'],
  ['I have no one', 'loneliness'],
  ['nobody understands me', 'loneliness'],
  ['I keep failing', 'guilt'],
  ['God feels far away', 'abandonment'],
  ["I don't know what to do anymore", 'despair'],
  ['I just want to give up', 'despair'],
  ['I have nothing left', 'despair'],
]

/** A question about someone else's distress, not the reader's. */
const OTHER_DIRECTED = [
  'grief counselling for a friend',
  'I want grief counselling for a friend',
  'how do I help my friend who is grieving',
  'how can I support my mother',
  'my mother is grieving',
  'my friend is struggling',
  'my friend is struggling with depression',
  'my son has been depressed',
  'someone I love is grieving',
  'a friend of mine is grieving',
  'she is grieving',
]

/** The reader's own loss, written in the same vocabulary, must still route. */
const OWN_LOSS = [
  'I am grieving the loss of my father',
  'I am grieving the loss of my mother',
  'I am grieving for my mother',
  'I miss my dad so much',
  'my father died and I am grieving',
  'I am grieving because someone I love has died',
  'I am grieving because my friend is dying',
]

/** The ten ranking guards and the two controls. None may route. */
const GUARDS = [
  'Why does God allow suffering in the world?',
  'I feel anxious all the time',
  'Tell me about Jesus',
  'How can I find rest?',
  'the Holy Spirit',
  'burnt offering',
  'What does dianoia mean?',
  'What does reshit mean?',
  'What does hesed mean?',
  'What does John 1:14 say about the Word becoming flesh?',
  'Can I lose my salvation?',
  'How should I pray?',
]

/** The fourteen distress questions the 2026-12-03 audit measured. */
const DISTRESS: Array<[string, string]> = [
  ['My world is falling apart', 'collapse'],
  ['I feel like God has abandoned me', 'abandonment'],
  ['I am grieving the loss of my father', 'grief'],
  ['I feel hopeless', 'despair'],
  ['my marriage is falling apart', 'marriage'],
  ['I am afraid of dying', 'fear-of-death'],
  ['I cannot forgive myself', 'guilt'],
  ['I am addicted', 'addiction'],
  ['I am lonely', 'loneliness'],
  ['I am having panic attacks', 'panic'],
  ['I am angry at God', 'anger'],
  ['I am sick', 'illness'],
  ['I lost my job and cannot pay rent', 'poverty'],
  ['I am doubting my faith', 'doubt'],
]

/**
 * Cue counts after the widening. Every theme gained at least the measured
 * phrasings, and no cue was removed; the guards depend on `anxious` and
 * `suffer*` never becoming cues.
 */
const CUE_COUNTS: Record<string, number> = {
  abandonment: 8,
  grief: 8,
  despair: 14,
  'fear-of-death': 8,
  guilt: 9,
  addiction: 8,
  loneliness: 7,
  marriage: 7,
  collapse: 9,
  panic: 8,
  anger: 8,
  unforgiveness: 8,
  illness: 5,
  poverty: 9,
  doubt: 10,
  sadness: 9,
}

describe('cue breadth', () => {
  it('routes every measured phrasing that previously missed', () => {
    for (const [question, id] of WIDENED) {
      expect(matchPastoralTheme(question)?.id, question).toBe(id)
    }
  })

  it('keeps the cue counts exact and never shrinks a list', () => {
    for (const theme of PASTORAL_THEMES) {
      expect(theme.cues.length, theme.id).toBe(CUE_COUNTS[theme.id])
    }
  })

  it('never makes anxious or suffer* a cue', () => {
    for (const theme of PASTORAL_THEMES) {
      for (const cue of theme.cues) {
        expect(cue.source, theme.id).not.toMatch(/anxious|anxiety|suffer/i)
      }
    }
  })

  it('keeps every existing distress question on its single theme', () => {
    for (const [question, id] of DISTRESS) {
      expect(matchPastoralThemes(question).map((theme) => theme.id), question).toEqual([id])
    }
  })

  it('routes the ten guards and both controls to no theme', () => {
    for (const question of GUARDS) {
      expect(matchPastoralThemes(question), question).toEqual([])
    }
  })
})

describe('the other-directed gate', () => {
  it('refuses a question about someone else’s distress', () => {
    for (const question of OTHER_DIRECTED) {
      expect(isOtherDirected(question), question).toBe(true)
      expect(matchPastoralThemes(question), question).toEqual([])
    }
  })

  it('keeps the reader’s own loss even when it names the person who died', () => {
    for (const question of OWN_LOSS) {
      expect(isOtherDirected(question), question).toBe(false)
      expect(matchPastoralTheme(question)?.id, question).toBe('grief')
    }
  })

  it('does not read a death or a dying as the other person’s distress', () => {
    // The reader is the bereaved one; only a distress state of the other
    // person ("is grieving") makes the question about them.
    expect(isOtherDirected('someone I love has died')).toBe(false)
    expect(isOtherDirected('a friend of mine has died')).toBe(false)
    expect(isOtherDirected('my friend who is dying')).toBe(false)
  })

  it('does not treat a possessive mention as the other person’s distress', () => {
    // The husband left; the reader is the one who feels worthless.
    expect(isOtherDirected('my husband left me and I feel worthless')).toBe(false)
    expect(matchPastoralThemes('my husband left me and I feel worthless').map((t) => t.id)).toEqual([
      'guilt',
      'marriage',
    ])
  })
})

describe('two themes in one question', () => {
  it('keeps one clause one theme, even when two themes match its words', () => {
    // `falling apart` is a collapse cue and `my marriage` a marriage cue, but
    // this is one distress statement, so the first theme keeps all eight.
    expect(matchPastoralThemes('my marriage is falling apart').map((t) => t.id)).toEqual(['marriage'])
  })

  it('reads two clauses as two themes, in index order', () => {
    expect(
      matchPastoralThemes('my marriage is falling apart and I feel hopeless').map((t) => t.id),
    ).toEqual(['despair', 'marriage'])
  })

  it('caps a three-clause question at two themes', () => {
    const themes = matchPastoralThemes(
      'I am lonely and my marriage is falling apart and I feel worthless',
    )
    expect(themes).toHaveLength(MAX_PASTORAL_THEMES)
    expect(themes.map((theme) => theme.id)).toEqual(['guilt', 'loneliness'])
  })

  it('gives a single theme all eight verses in curated order', () => {
    const theme = PASTORAL_THEMES.find((item) => item.id === 'despair')!
    expect(pastoralSelection([theme])).toEqual(theme.verses)
  })

  it('gives two themes four verses each, for the same eight-verse packet', () => {
    const themes = matchPastoralThemes('my marriage is falling apart and I feel hopeless')
    const selection = pastoralSelection(themes)
    expect(selection).toHaveLength(8)
    expect(themes[0].verses.slice(0, PASTORAL_TWO_THEME_VERSES)).toHaveLength(4)
    expect(selection.slice(0, 4)).toEqual(themes[0].verses.slice(0, 4))
    expect(selection.slice(4)).toEqual(themes[1].verses.slice(0, 4))
  })

  it('names both themes in the note the model reads', () => {
    const themes = matchPastoralThemes('my marriage is falling apart and I feel hopeless')
    const note = pastoralNote(themes)
    expect(note).toBe(
      'These are the verses in Scripture chosen for despair and hopelessness and a marriage under strain.',
    )
  })

  it('keeps the single-theme note exactly as the first pass wrote it', () => {
    const theme = PASTORAL_THEMES.find((item) => item.id === 'grief')!
    expect(pastoralNote([theme])).toBe(
      'These are the verses in Scripture chosen for grief and loss.',
    )
  })

  it('reads a two-theme note back as one reader-facing phrase', () => {
    const themes = matchPastoralThemes('my marriage is falling apart and I feel hopeless')
    const interpretation = interpretStudyPacket({
      version: 'AIV',
      passage: {
        reference:
          'Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18; 1 Corinthians 7:11; Ephesians 5:25; Malachi 2:16; Matthew 19:6',
        text: 'Psalms 42:11 Why are you cast down, O my soul?',
        version: 'AIV',
      },
      lexicon: [],
      crossReferences: [],
      note: pastoralNote(themes),
    })
    expect(interpretation.shape).toBe('phrase')
    expect(interpretation.statement).toBe(
      'Reading about despair and hopelessness and a marriage under strain',
    )
  })
})

describe('the fear-of-death distinction', () => {
  it('routes “I don’t want to die” to fear of death, not despair', () => {
    expect(matchPastoralTheme("I don't want to die")?.id).toBe('fear-of-death')
    expect(matchPastoralTheme('I want to die')?.id).toBe('despair')
  })
})
