/**
 * The classifier arm inside the topic packet.
 *
 * The contract the audit measured is enforced here:
 *
 * 1. **Inert without the key.** A question whose lexical pool is empty keeps
 *    today's answer (no passage) and the provider is never called.
 * 2. **The structural gate.** The arm runs only for the reader's own
 *    experience, only outside the two hard guards, only when the curated arm
 *    missed, and only at the two measured ends of the pool — no/trivial
 *    candidates or a mentions sweep. A pinned question in the healthy band is
 *    never sent, and the two §12 controls that sit in the thin band
 *    (`I am grateful`, `We are singing Psalm 23`) are refused by shape.
 * 3. **Fail-open.** `none`, an unknown label, a failed call and an empty
 *    curated read all leave the lexical packet (or today's empty answer)
 *    exactly as it was.
 * 4. **The same downstream contract.** A chosen theme's verses are read by
 *    reference, then take the same edition re-read and packing the cue arm
 *    takes, so `version`, `verseVersions`, `aivFallbackVerses` and
 *    `mixedVersion` mean what they mean on the lexical path, and `hits` never
 *    exceeds the eight the passage displays.
 * 5. **The label never reaches the reader.** The note is the curated theme's
 *    reader-facing note; no classifier text or reason is stored as prose.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  classifier: {} as Record<string, string>,
  classifierCalls: [] as string[],
  classifierMode: 'reply' as 'reply' | 'hang' | 'fail',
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
    rpc: async () => ({ data: [], error: null }),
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
        return found ? { reference, text: found.text, version: found.version ?? version } : null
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

import {
  CLASSIFIER_SWEEP_CANDIDATES,
  CLASSIFIER_THIN_CANDIDATES,
  buildStudyPacket,
  shouldRunClassifierArm,
} from '@/lib/services/study-context'
import { ALL_PASTORAL_THEMES, PASTORAL_TWO_THEME_VERSES } from '@/lib/services/pastoral-index'
import { resetClassifierCache } from '@/lib/services/pastoral-classifier'

const VERSE = (reference: string, translation: string) => ({ reference, translation, metadata: {} })

const DESPAIR = ALL_PASTORAL_THEMES.find((theme) => theme.id === 'despair')!
const COLLAPSE = ALL_PASTORAL_THEMES.find((theme) => theme.id === 'collapse')!

/** The theme's own curated verses, stored so the by-reference read can find them. */
function curatedCorpus(theme: typeof DESPAIR) {
  return theme.verses.map((verse) => VERSE(verse.reference, `${verse.quote} and the rest of the verse.`))
}

/** A corpus whose every row prints `against`, so the wall question's plan sweeps. */
function sweepCorpus(size: number) {
  return Array.from({ length: size }, (_, index) =>
    VERSE(
      `Psalms ${Math.floor(index / 100) + 1}:${(index % 100) + 1}`,
      `The nations rose up against the people, and the LORD was against them.`,
    ),
  )
}

const WALL = 'I am up against a wall'
const EMPTY = 'I am at the end of my tether'

beforeEach(() => {
  state.verses = []
  state.editionVerses = {}
  state.classifier = {}
  state.classifierCalls = []
  state.classifierMode = 'reply'
  delete process.env.DEEPSEEK_API_KEY
  resetClassifierCache()
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (String(url).includes('api.deepseek.com')) {
        const question = JSON.parse(String(init.body)).messages[1].content as string
        state.classifierCalls.push(question)
        if (state.classifierMode === 'fail') return new Response('nope', { status: 500 })
        if (state.classifierMode === 'hang') {
          return new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
          })
        }
        const theme = state.classifier[question] ?? 'none'
        return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ theme }) } }] }), {
          status: 200,
        })
      }
      return new Response(
        JSON.stringify({ data: [{ embedding: Array.from({ length: 1024 }, (_, index) => (index % 5) / 10) }] }),
        { status: 200 },
      )
    }),
  )
})

afterEach(() => {
  delete process.env.DEEPSEEK_API_KEY
  vi.unstubAllGlobals()
})

describe('the gate', () => {
  it('never arms without the key, whatever the question or the pool', () => {
    expect(shouldRunClassifierArm(EMPTY, 0)).toBe(false)
    expect(shouldRunClassifierArm(WALL, 1_100)).toBe(false)
  })

  it('arms at the two measured ends only', () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    expect(shouldRunClassifierArm(EMPTY, CLASSIFIER_THIN_CANDIDATES)).toBe(true)
    // The measured bands: the pinned maximum is 766, the nearest residual 917.
    expect(shouldRunClassifierArm(WALL, CLASSIFIER_SWEEP_CANDIDATES)).toBe(false)
    expect(shouldRunClassifierArm(WALL, 917)).toBe(true)
    expect(shouldRunClassifierArm(WALL, 1_043)).toBe(true)
    expect(shouldRunClassifierArm('I am studying Romans', 6)).toBe(false)
    expect(shouldRunClassifierArm('I am writing an essay on Job', 38)).toBe(false)
  })

  it('refuses a teaching question, a word-study question and another person’s distress', () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    expect(shouldRunClassifierArm('Why does God allow suffering in the world?', 0)).toBe(false)
    expect(shouldRunClassifierArm('What does dianoia mean?', 0)).toBe(false)
    expect(shouldRunClassifierArm('My friend is struggling', 2)).toBe(false)
    expect(shouldRunClassifierArm('my mother is grieving', 0)).toBe(false)
  })

  it('refuses the §12 controls that sit in the thin band by shape', () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    // Both are pinned questions with an empty pool; the prompt also says
    // `none`, but the gate keeps them out without asking.
    expect(shouldRunClassifierArm('I am grateful', 0)).toBe(false)
    expect(shouldRunClassifierArm('We are singing Psalm 23', 0)).toBe(false)
    // A text-or-task request is not a distress disclosure, even first-person.
    expect(shouldRunClassifierArm('I am writing about broken pottery', 1)).toBe(false)
    expect(shouldRunClassifierArm('I am researching drowning in ancient literature', 0)).toBe(false)
    // Measured 2026-12-04: these two also land inside the thin band by count and
    // are refused only by shape (a word-study cue; a non-first-person question),
    // so the count cut alone would admit them.
    expect(shouldRunClassifierArm('What is the meaning of the parable of the sower?', 0)).toBe(false)
    expect(shouldRunClassifierArm('Explain the doctrine of justification by faith', 3)).toBe(false)
  })
})

describe('the packet', () => {
  it('keeps today’s empty answer without the key and never calls the provider', async () => {
    const packet = await buildStudyPacket(EMPTY, 'AIV', '', { mode: 'study' })
    expect(packet.passage).toBeNull()
    expect(state.classifierCalls).toHaveLength(0)
  })

  it('serves the curated theme when the pool is empty', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[EMPTY] = 'despair'
    state.verses = curatedCorpus(DESPAIR)

    const packet = await buildStudyPacket(EMPTY, 'AIV', '', { mode: 'study' })
    expect(state.classifierCalls).toEqual([EMPTY])
    expect(packet.passage?.reference).toBe(DESPAIR.verses.map((verse) => verse.reference).join('; '))
    expect(packet.passage?.version).toBe('AIV')
    expect(packet.note).toBe('These are the verses in Scripture chosen for despair and hopelessness.')
    // The label is not prose: the displayed text is exactly the curated verses.
    expect(packet.passage?.text.split('\n')).toEqual(
      DESPAIR.verses.map((verse) => `${verse.reference} ${verse.quote} and the rest of the verse.`),
    )
  })

  it('serves the curated theme when the pool is a mentions sweep', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[WALL] = 'collapse'
    state.verses = [...sweepCorpus(1_100), ...curatedCorpus(COLLAPSE)]

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.classifierCalls).toEqual([WALL])
    expect(packet.passage?.reference).toBe(COLLAPSE.verses.map((verse) => verse.reference).join('; '))
    expect(packet.note).toContain('a life that feels like it is falling apart')
  })

  it('leaves the lexical packet alone on `none`', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[WALL] = 'none'
    state.verses = sweepCorpus(1_100)

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(state.classifierCalls).toEqual([WALL])
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
    expect(packet.note).toContain('that match')
  })

  it('leaves the lexical packet alone on an unknown label or a failed call', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[WALL] = 'theodicy'
    state.verses = sweepCorpus(1_100)

    let packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)

    state.classifierMode = 'fail'
    packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
  })

  it('falls through when the call outlives its ceiling', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifierMode = 'hang'
    state.verses = sweepCorpus(1_100)

    const packet = await buildStudyPacket(WALL, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.startsWith('Psalms 1:1')).toBe(true)
  }, 10_000)

  it('falls through when the corpus no longer prints the curated references', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[EMPTY] = 'despair'
    state.verses = []

    const packet = await buildStudyPacket(EMPTY, 'AIV', '', { mode: 'study' })
    expect(packet.passage).toBeNull()
  })

  it('re-reads the curated verses in the reader’s edition and marks the fallback', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[EMPTY] = 'despair'
    state.verses = curatedCorpus(DESPAIR)
    state.editionVerses[`ESV|${DESPAIR.verses[0].reference}`] = { text: 'Why are you cast down, O my soul?' }

    const packet = await buildStudyPacket(EMPTY, 'ESV', '', { mode: 'study' })
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.reference).toBe(DESPAIR.verses.map((verse) => verse.reference).join('; '))
    expect(packet.passage?.aivFallbackVerses).toEqual(
      DESPAIR.verses.slice(1).map((verse) => verse.reference),
    )
    expect(packet.passage?.mixedVersion).toBe(true)
    expect(packet.passage?.verseVersions?.[0]).toEqual({
      reference: DESPAIR.verses[0].reference,
      version: 'ESV',
      fallback: false,
    })
  })

  it('never exceeds the eight displayed verses on a two-theme-sized theme', async () => {
    process.env.DEEPSEEK_API_KEY = 'test-key'
    state.classifier[EMPTY] = 'despair'
    state.verses = curatedCorpus(DESPAIR)

    const packet = await buildStudyPacket(EMPTY, 'AIV', '', { mode: 'study' })
    expect(packet.passage?.reference?.split('; ')).toHaveLength(8)
    expect(packet.passage?.text.split('\n')).toHaveLength(8)
    // The cue arm's two-theme split is not used by the classifier: one theme
    // gives all eight curated verses.
    expect(PASTORAL_TWO_THEME_VERSES).toBe(4)
  })
})
