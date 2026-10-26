/**
 * Display wiring for the personal lexicon.
 *
 * These tests pin the three promises of the overlay:
 *
 *   1. With a viewer whose personal rows answer, the reader sees the personal
 *      gloss first, tagged with the layer that answered, and the core text is
 *      still available unmerged.
 *   2. With no viewer, every payload is unchanged — no `personal` key, no
 *      replaced definition. The strongest form of that assertion is a
 *      JSON-equality check against the same read with a viewer whose table is
 *      absent, because it catches a stray field as well as a changed value.
 *   3. With a missing personal table, the read degrades to core-only and the
 *      cached-absence flag is actually reached (one failed lookup, not one per
 *      request, and no 500).
 *
 * The corpus client is a recording fake, as in
 * tests/services/bible-data-service-text-base.test.ts; the personal client is
 * `createFakeSupabase` from this folder. Nothing here touches the network.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createFakeSupabase, type FakeSupabaseResult } from './fake-supabase'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({ rows: {} as Record<string, Row[]> }))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private from = 0
    private to = 999
    private counting = false

    constructor(private readonly table: string) {}

    select(_columns?: string, options?: { count?: string; head?: boolean }): this {
      if (options?.count) this.counting = true
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(): this {
      return this
    }

    order(): this {
      return this
    }

    in(): this {
      return this
    }

    limit(count: number): this {
      this.to = Math.max(count - 1, 0)
      return this
    }

    range(from: number, to: number): this {
      this.from = from
      this.to = to
      return this
    }

    returns(): this {
      return this
    }

    maybeSingle(): Promise<{ data: Row | null; error: null }> {
      const rows = this.matching()
      return Promise.resolve({ data: rows[0] ?? null, error: null })
    }

    single(): Promise<{ data: Row | null; error: null }> {
      return this.maybeSingle()
    }

    private matching(): Row[] {
      return (state.rows[this.table] ?? []).filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      const rows = this.matching()
      if (this.counting) {
        return Promise.resolve({ data: null, error: null, count: rows.length }).then(
          onfulfilled,
          onrejected,
        )
      }
      return Promise.resolve({
        data: rows.slice(this.from, this.to + 1),
        error: null,
        count: rows.length,
      }).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

const CORE_DEFINITION = 'word, speech, divine utterance, reason'
const PERSONAL_GLOSS = 'the Word (my note)'

function greekWord(overrides: Row = {}): Row {
  return {
    id: 'w-logos',
    strongs_number: 'G3056',
    lemma: 'λόγος',
    transliteration: 'logos',
    phonetic: 'LOG-os',
    definition: CORE_DEFINITION,
    part_of_speech: 'Noun',
    frequency: 330,
    semantic_domain: [],
    gender: 'masculine',
    grammatical_case: 'nominative',
    grammatical_number: 'singular',
    tense: '',
    voice: '',
    mood: '',
    person: '',
    cognates: [],
    ...overrides,
  }
}

/** One Greek token, with the lexicon row it resolves through. */
function greekOccurrence(
  position: number,
  form: string,
  word: { strongs: string; lemma: string; definition: string },
): Row {
  return {
    book: 'John',
    chapter: 1,
    verse: 1,
    position,
    form,
    context_window: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    text_base: 'na',
    greek_word_id: `w-${word.strongs}`,
    greek_words: {
      lemma: word.lemma,
      transliteration: word.lemma,
      phonetic: '',
      strongs_number: word.strongs,
      definition: word.definition,
      part_of_speech: 'Noun',
      semantic_domain: [],
      frequency: 1,
    },
  }
}

function johnChapterRows(): Row[] {
  return [
    greekOccurrence(1, 'Ἐν', { strongs: 'G1722', lemma: 'ἐν', definition: 'in, among, with' }),
    greekOccurrence(2, 'ἀρχῇ', {
      strongs: 'G746',
      lemma: 'ἀρχή',
      definition: 'beginning, origin, first cause',
    }),
    greekOccurrence(3, 'λόγος', {
      strongs: 'G3056',
      lemma: 'λόγος',
      definition: CORE_DEFINITION,
    }),
  ]
}

function personalRow(overrides: Row = {}): Row {
  return {
    id: 'personal-1',
    user_id: 'user-1',
    surface_form: 'λόγος',
    normalized_form: 'λογος',
    phonetic_key: '',
    language: 'greek',
    strongs_number: 'G3056',
    lemma: 'λόγος',
    gloss: PERSONAL_GLOSS,
    row_kind: 'gloss',
    suppressed_gloss: null,
    created_at: '2026-10-01T00:00:00.000Z',
    updated_at: '2026-10-01T00:00:00.000Z',
    ...overrides,
  }
}

function viewerWith(rows: Row[]) {
  const fake = createFakeSupabase(() => ({ data: rows, error: null }))
  return { viewer: { client: fake.client, userId: 'user-1' }, calls: fake.calls }
}

function missingTableViewer() {
  const result: FakeSupabaseResult = {
    data: null,
    error: {
      code: '42P01',
      message: 'relation "public.personal_lexicon_entries" does not exist',
    },
  }
  const fake = createFakeSupabase(() => result)
  return { viewer: { client: fake.client, userId: 'user-1' }, calls: fake.calls }
}

beforeEach(async () => {
  state.rows = {
    greek_words: [greekWord()],
    hebrew_words: [],
    aramaic_words: [],
    greek_occurrences: [],
  }
  const { resetPersonalLexiconTableCache } = await import('@/lib/services/personal-lexicon')
  resetPersonalLexiconTableCache()
})

describe('getLexiconEntry with a viewer', () => {
  it('shows the personal gloss and tags the layer, keeping core unmerged', async () => {
    const { getLexiconEntry } = await import('@/lib/services/lexicon-catalog')
    const { viewer } = viewerWith([personalRow()])

    const entry = await getLexiconEntry('G3056', 'greek', viewer)

    expect(entry?.definition).toBe(PERSONAL_GLOSS)
    expect(entry?.personal).toMatchObject({
      layer: 'personal',
      coreDefinition: CORE_DEFINITION,
      suppressedSenses: [],
    })
    expect(entry?.personal?.personalEntryIds).toEqual(['personal-1'])
  })

  it('is unchanged without a viewer (no personal key, core definition)', async () => {
    const { getLexiconEntry } = await import('@/lib/services/lexicon-catalog')

    const withoutViewer = await getLexiconEntry('G3056', 'greek')
    const withUnaffectedViewer = await getLexiconEntry('G3056', 'greek', viewerWith([]).viewer)
    const missingTable = await getLexiconEntry('G3056', 'greek', missingTableViewer().viewer)

    expect(withoutViewer?.definition).toBe(CORE_DEFINITION)
    expect(withoutViewer).not.toHaveProperty('personal')
    expect(JSON.stringify(withoutViewer)).toBe(JSON.stringify(withUnaffectedViewer))
    expect(JSON.stringify(withoutViewer)).toBe(JSON.stringify(missingTable))
  })

  it('removes a suppressed sense and says it was suppressed', async () => {
    const { getLexiconEntry } = await import('@/lib/services/lexicon-catalog')
    const { viewer } = viewerWith([
      personalRow({
        id: 'suppression-1',
        gloss: null,
        row_kind: 'suppression',
        suppressed_gloss: CORE_DEFINITION,
      }),
    ])

    const entry = await getLexiconEntry('G3056', 'greek', viewer)

    expect(entry?.definition).toBe('')
    expect(entry?.personal?.layer).toBe('suppression')
    expect(entry?.personal?.suppressedSenses).toEqual([CORE_DEFINITION])
    expect(entry?.personal?.suppressionEntryIds).toEqual(['suppression-1'])
  })

  it('degrades to core-only on a missing table and pays for it once', async () => {
    const { getLexiconEntry } = await import('@/lib/services/lexicon-catalog')
    const { isPersonalLexiconTableMissingForProcess } = await import(
      '@/lib/services/personal-lexicon'
    )
    const { viewer, calls } = missingTableViewer()

    const first = await getLexiconEntry('G3056', 'greek', viewer)
    const second = await getLexiconEntry('G3056', 'greek', viewer)

    expect(first?.definition).toBe(CORE_DEFINITION)
    expect(first).not.toHaveProperty('personal')
    expect(second).not.toHaveProperty('personal')
    expect(isPersonalLexiconTableMissingForProcess()).toBe(true)
    expect(calls).toHaveLength(1)
  })

  it('does not turn a real personal-layer failure into a 500', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { getLexiconEntry } = await import('@/lib/services/lexicon-catalog')
    const { client } = createFakeSupabase(() => ({
      data: null,
      error: { code: '42501', message: 'permission denied for table personal_lexicon_entries' },
    }))

    const entry = await getLexiconEntry('G3056', 'greek', { client, userId: 'user-1' })

    // The authoritative read still answers; the failure is reported, not
    // disguised as an absent table and not surfaced as an error to a reader.
    expect(entry?.definition).toBe(CORE_DEFINITION)
    expect(entry).not.toHaveProperty('personal')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('getChapterLexicon with a viewer', () => {
  beforeEach(() => {
    state.rows.greek_occurrences = johnChapterRows()
  })

  it('resolves the matching word through the personal layer without merging text', async () => {
    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const { viewer } = viewerWith([personalRow()])

    const chapter = await getChapterLexicon('John', 1, viewer)
    const words = chapter?.verses[0]?.words ?? []
    const logos = words.find((word) => word.strongsNumber === 'G3056')
    const beginning = words.find((word) => word.strongsNumber === 'G746')

    expect(words).toHaveLength(3)
    expect(logos?.gloss).toBe(PERSONAL_GLOSS)
    expect(logos?.personal).toMatchObject({ layer: 'personal' })
    expect(logos?.personal?.coreGloss).not.toBe(PERSONAL_GLOSS)
    // A word this user did not touch is untouched and carries no attribution,
    // so one personal row cannot repaint a whole chapter.
    expect(beginning?.gloss).toBe('beginning, origin, first cause')
    expect(beginning).not.toHaveProperty('personal')
  })

  it('marks a suppressed core gloss instead of silently swapping it', async () => {
    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const { viewer } = viewerWith([
      personalRow({
        id: 'suppression-1',
        gloss: null,
        row_kind: 'suppression',
        // No sense text: the suppression names the whole entry, so every core
        // sense of G3056 is hidden regardless of the display cut.
        suppressed_gloss: null,
      }),
    ])

    const chapter = await getChapterLexicon('John', 1, viewer)
    const logos = (chapter?.verses[0]?.words ?? []).find((word) => word.strongsNumber === 'G3056')

    expect(logos?.gloss).toBe('')
    expect(logos?.personal?.layer).toBe('suppression')
    expect(logos?.personal?.suppressedCoreGlosses).toHaveLength(1)
  })

  it('is byte-identical without a viewer', async () => {
    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')

    const withoutViewer = await getChapterLexicon('John', 1)
    const unaffected = await getChapterLexicon('John', 1, viewerWith([]).viewer)
    const missingTable = await getChapterLexicon('John', 1, missingTableViewer().viewer)

    expect(JSON.stringify(withoutViewer)).toBe(JSON.stringify(unaffected))
    expect(JSON.stringify(withoutViewer)).toBe(JSON.stringify(missingTable))
    expect(JSON.stringify(withoutViewer)).not.toContain('personal')
  })

  it('degrades to core-only when the personal table is absent', async () => {
    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const { isPersonalLexiconTableMissingForProcess } = await import(
      '@/lib/services/personal-lexicon'
    )
    const { viewer, calls } = missingTableViewer()

    const chapter = await getChapterLexicon('John', 1, viewer)

    expect(chapter?.verses[0]?.words.every((word) => word.personal === undefined)).toBe(true)
    expect(isPersonalLexiconTableMissingForProcess()).toBe(true)
    expect(calls).toHaveLength(1)
  })
})

describe('BibleDataService.readOriginalLanguage with a viewer', () => {
  beforeEach(() => {
    state.rows.greek_occurrences = johnChapterRows()
  })

  async function service() {
    const { BibleDataService } = await import('@/lib/services/bible-data-service')
    // `Object.create` skips the cache-cleanup interval; the public read path
    // does not depend on the constructor.
    return Object.create(BibleDataService.prototype) as InstanceType<typeof BibleDataService>
  }

  it('answers with the personal gloss and records the layer by index', async () => {
    const reading = await (await service()).readOriginalLanguage('John 1:1', {
      personalLexicon: viewerWith([personalRow()]).viewer,
    })

    expect(reading.words).toHaveLength(3)
    const logosIndex = reading.words.findIndex((word) => word.strongsNumber === 'G3056')
    expect(reading.words[logosIndex]?.definition).toBe(PERSONAL_GLOSS)
    const overlay = reading.personalGlosses?.find((item) => item.index === logosIndex)
    expect(overlay?.resolution).toMatchObject({
      layer: 'personal',
      coreGloss: CORE_DEFINITION,
    })
    expect(reading.personalGlosses).toHaveLength(1)
  })

  it('is unchanged without a viewer, including a viewer with an absent table', async () => {
    const plain = await (await service()).readOriginalLanguage('John 1:1')
    const absent = await (await service()).readOriginalLanguage('John 1:1', {
      personalLexicon: missingTableViewer().viewer,
    })

    expect(plain).not.toHaveProperty('personalGlosses')
    expect(JSON.stringify(plain)).toBe(JSON.stringify(absent))
    expect(plain.words.every((word) => word.definition !== PERSONAL_GLOSS)).toBe(true)
  })
})
