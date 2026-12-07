/**
 * The pastoral index and the arm it feeds.
 *
 * Three properties are pinned here, because each is one a later change could
 * quietly break:
 *
 * 1. The data is self-consistent — stable ids, at most eight verses per theme,
 *    no reference twice inside a theme, and every theme reachable by at least
 *    one cue sentence. The corpus claim itself (that each verse prints its
 *    quote) is checked against the live table by
 *    `scripts/verify-pastoral-index.ts`, which a unit test cannot do.
 * 2. The routing is the contract: the nine distress questions in the audit
 *    route to their theme, and every ranking guard and control routes to
 *    `null`. A guard that started routing would move a packet the repo has
 *    measured byte-for-byte, which is the one thing this arm must not do.
 * 3. The packet is the curated list, in curated order, through the same edition
 *    re-read as the lexical path — and a failed curated read leaves the
 *    lexical path untouched.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  failsCuratedRead: false,
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table: string) => {
      const terms: string[] = []
      let wanted: string[] | null = null
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'or', 'order', 'is', 'not']) {
        builder[method] = chain
      }
      builder.in = (column: string, values: string[]) => {
        if (column === 'reference') wanted = values
        return builder
      }
      builder.ilike = (column: string, pattern: string) => {
        if (column === 'translation') terms.push(pattern.replace(/^%|%$/g, ''))
        return builder
      }
      builder.limit = () => {
        if (table !== 'cached_translations') return Promise.resolve({ data: [], error: null })
        if (wanted) {
          if (state.failsCuratedRead) return Promise.resolve({ data: null, error: { message: 'boom' } })
          return Promise.resolve({
            data: state.verses.filter((row) => wanted!.includes(row.reference)),
            error: null,
          })
        }
        return Promise.resolve({
          data: state.verses.filter((row) =>
            terms.every((term) => row.translation.toLowerCase().includes(term.toLowerCase())),
          ),
          error: null,
        })
      }
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
}))

vi.mock('@/lib/services/bible-data-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/bible-data-service')>()
  return {
    ...actual,
    BibleDataService: class {
      getVerse = async (reference: string, version: string = 'ESV') => {
        const found = state.editionVerses[`${version}|${reference}`]
        return found
          ? { reference, text: found.text, version: found.version ?? version }
          : null
      }
      getVerses = async (references: string[], version: string = 'ESV') =>
        Promise.all(references.map((reference) => this.getVerse(reference, version)))
      getChapter = async () => null
      getOriginalLanguageData = async () => []
    },
  }
})

vi.mock('@/lib/services/chapter-lexicon', () => ({
  getChapterLexicon: async () => null,
}))

import { buildStudyPacket, type StudyPacket } from '@/lib/services/study-context'
import {
  GENERAL_COMFORT_THEME,
  PASTORAL_THEMES,
  PASTORAL_THEME_IDS,
  matchPastoralTheme,
  pastoralNote,
} from '@/lib/services/pastoral-index'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'

const VERSE = (reference: string, translation: string) => ({
  reference,
  translation,
  metadata: {},
})

/**
 * The nine questions the 2026-12-03 audit measured, and the theme each must
 * reach. `abandonment` is included with the batch because the baseline for it
 * was the worst of the set (`like` was the anchor).
 */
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

beforeEach(() => {
  state.verses = []
  state.editionVerses = {}
  state.failsCuratedRead = false
})

describe('the pastoral index data', () => {
  it('has stable unique ids and no more than eight verses per theme', () => {
    expect(new Set(PASTORAL_THEME_IDS).size).toBe(PASTORAL_THEMES.length)
    for (const theme of PASTORAL_THEMES) {
      expect(theme.verses.length, theme.id).toBeGreaterThan(0)
      expect(theme.verses.length, theme.id).toBeLessThanOrEqual(8)
      expect(theme.cues.length, theme.id).toBeGreaterThan(0)
    }
  })

  it('does not repeat a reference inside a theme', () => {
    for (const theme of PASTORAL_THEMES) {
      const references = theme.verses.map((verse) => verse.reference)
      expect(new Set(references).size, theme.id).toBe(references.length)
      for (const verse of theme.verses) expect(verse.quote.trim(), verse.reference).not.toBe('')
    }
  })

  it('leaves no theme unreachable by its own cues', () => {
    // Each theme carries a sample sentence a reader would type. If a cue list
    // is edited until nothing matches, the theme becomes dead data and this
    // fails instead of silently never firing.
    const samples: Record<string, string> = {
      abandonment: 'I feel like God has abandoned me',
      grief: 'I am grieving the loss of my father',
      despair: 'I feel hopeless',
      'fear-of-death': 'I am afraid of dying',
      guilt: 'I cannot forgive myself',
      addiction: 'I am addicted',
      loneliness: 'I am lonely',
      marriage: 'my marriage is falling apart',
      collapse: 'My world is falling apart',
      panic: 'I am having panic attacks',
      anger: 'I am angry at God',
      unforgiveness: 'I cannot forgive them for what they did',
      illness: 'I am sick',
      poverty: 'I lost my job and cannot pay rent',
      doubt: 'I am doubting my faith',
      sadness: 'I am sad',
    }
    for (const theme of PASTORAL_THEMES) {
      expect(matchPastoralTheme(samples[theme.id])?.id, theme.id).toBe(theme.id)
    }
  })
})

describe('routing', () => {
  it('routes each measured distress question to its theme', () => {
    for (const [question, id] of DISTRESS) {
      expect(matchPastoralTheme(question)?.id, question).toBe(id)
    }
  })

  it('never routes a ranking guard or a control', () => {
    for (const question of GUARDS) {
      expect(matchPastoralTheme(question), question).toBeNull()
    }
  })

  it('answers only the reader’s own distress, not a question about distress', () => {
    // Same vocabulary, third person: a teaching question, not a pastoral one.
    expect(matchPastoralTheme('What does the Bible say about hopelessness?')).toBeNull()
    expect(matchPastoralTheme('Why do people feel abandoned?')).toBeNull()
    expect(matchPastoralTheme('I feel hopeless')).not.toBeNull()
  })
})

describe('the packet', () => {
  it('is the curated list, in curated order', async () => {
    const theme = PASTORAL_THEMES.find((item) => item.id === 'despair')!
    state.verses = theme.verses.map((verse) => VERSE(verse.reference, verse.quote))

    const packet = await buildStudyPacket('I feel hopeless', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe(theme.verses.map((verse) => verse.reference).join('; '))
    expect(packet.note).toBe(pastoralNote([theme]))
    expect(packet.passage?.version).toBe('AIV')
  })

  it('re-reads the curated verses in the reader’s edition and marks a missing one', async () => {
    const theme = PASTORAL_THEMES.find((item) => item.id === 'despair')!
    state.verses = theme.verses.map((verse) => VERSE(verse.reference, verse.quote))
    // Every verse answers ESV except the third, which is the missing-verse case.
    for (const [index, verse] of theme.verses.entries()) {
      if (index === 2) continue
      state.editionVerses[`ESV|${verse.reference}`] = { text: `ESV text for ${verse.reference}` }
    }

    const packet = await buildStudyPacket('I feel hopeless', 'ESV', '', { mode: 'study' })
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.aivFallbackVerses).toEqual([theme.verses[2].reference])
    expect(packet.passage?.mixedVersion).toBe(true)
    // The reference list never changes with the edition.
    expect(packet.passage?.reference).toBe(theme.verses.map((verse) => verse.reference).join('; '))
  })

  it('falls back to the lexical path when the curated read fails', async () => {
    // A lexical fallback exists for `hopeless`: one stored verse prints it.
    state.verses = [VERSE('Isaiah 57:10', 'You grew weary in your many ways, yet you did not say, "It is hopeless."')]
    state.failsCuratedRead = true

    const packet = await buildStudyPacket('I feel hopeless', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe('Isaiah 57:10')
    expect(packet.note).toBe('These are the verses in Scripture that match for hopeless.')
  })
})

describe('the comfort fallback packet', () => {
  it('packs the general-comfort theme for a shape-only distress', async () => {
    state.verses = GENERAL_COMFORT_THEME.verses.map((verse) => VERSE(verse.reference, verse.quote))

    const packet = await buildStudyPacket('I am at my limit', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe(
      GENERAL_COMFORT_THEME.verses.map((verse) => verse.reference).join('; '),
    )
    expect(packet.note).toBe(pastoralNote([GENERAL_COMFORT_THEME]))
    expect(packet.passage?.version).toBe('AIV')
  })

  it('re-reads the comfort verses in the reader’s edition and marks a missing one', async () => {
    state.verses = GENERAL_COMFORT_THEME.verses.map((verse) => VERSE(verse.reference, verse.quote))
    for (const [index, verse] of GENERAL_COMFORT_THEME.verses.entries()) {
      if (index === 4) continue
      state.editionVerses[`ESV|${verse.reference}`] = { text: `ESV text for ${verse.reference}` }
    }

    const packet = await buildStudyPacket('I am at my limit', 'ESV', '', { mode: 'study' })
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.aivFallbackVerses).toEqual([GENERAL_COMFORT_THEME.verses[4].reference])
    expect(packet.passage?.mixedVersion).toBe(true)
    expect(packet.passage?.reference).toBe(
      GENERAL_COMFORT_THEME.verses.map((verse) => verse.reference).join('; '),
    )
  })

  it('falls through to the lexical plan when the comfort read fails', async () => {
    // `limit` is a lexical term, so the fallback is observable here.
    state.verses = [VERSE('Psalms 119:96', 'I have seen a limit to all perfection, but your commandment is exceedingly broad.')]
    state.failsCuratedRead = true

    const packet = await buildStudyPacket('I am at my limit', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe('Psalms 119:96')
    expect(packet.note).toBe('These are the verses in Scripture that match for limit.')
  })
})

describe('plain sadness', () => {
  const sadness = () => PASTORAL_THEMES.find((item) => item.id === 'sadness')!

  it('packs the curated sadness list for a bare “I am sad”', async () => {
    state.verses = sadness().verses.map((verse) => VERSE(verse.reference, verse.quote))

    const packet = await buildStudyPacket('I am sad', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe(
      sadness()
        .verses.map((verse) => verse.reference)
        .join('; '),
    )
    expect(packet.note).toBe(pastoralNote([sadness()]))
    expect(packet.passage?.version).toBe('AIV')
  })

  it('outranks a book-title subject: “psalms for when I am sad” is the sadness set', async () => {
    // The lexical row `psalms` would anchor on is present, so this proves the
    // pastoral arm answers before the plan rather than after a lexical miss.
    state.verses = [
      ...sadness().verses.map((verse) => VERSE(verse.reference, verse.quote)),
      VERSE(
        'Ephesians 5:19',
        'speaking to one another in psalms and hymns and spiritual songs, singing and making melody',
      ),
    ]

    const packet = await buildStudyPacket('psalms for when I am sad', 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe(
      sadness()
        .verses.map((verse) => verse.reference)
        .join('; '),
    )
    expect(packet.note).toBe(pastoralNote([sadness()]))
    expect(packet.passage?.reference?.startsWith('Psalms 42:11')).toBe(true)
  })

  it('falls through to the lexical plan when the curated read fails', async () => {
    // `discouraged` is a sadness cue and `future` is a lexical term, so a
    // failed curated read is observable as the lexical packet.
    state.verses = [
      VERSE(
        'Jeremiah 29:11',
        'For I know the plans I have for you, declares the LORD, plans for your welfare and not for evil, to give you a future and a hope.',
      ),
    ]
    state.failsCuratedRead = true

    const packet = await buildStudyPacket('I am discouraged about the future', 'AIV', '', {
      mode: 'study',
    })
    expect(packet.passage?.reference).toBe('Jeremiah 29:11')
    expect(packet.note).toBe('These are the verses in Scripture that match for future.')
  })
})

describe('the reader-facing chip', () => {
  it('says what the verses were chosen for, not what word they matched', () => {
    const packet: StudyPacket = {
      version: 'AIV',
      passage: {
        reference: 'Psalms 42:11; Psalms 43:5',
        text: 'Psalms 42:11 Why are you cast down, O my soul?',
        version: 'AIV',
      },
      lexicon: [],
      crossReferences: [],
      note: pastoralNote([PASTORAL_THEMES.find((theme) => theme.id === 'despair')!]),
    }
    const interpretation = interpretStudyPacket(packet)
    expect(interpretation.shape).toBe('phrase')
    expect(interpretation.statement).toBe('Reading about despair and hopelessness')
    expect(interpretation.parts[0]?.label).toBe('despair and hopelessness')
  })
})
