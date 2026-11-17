/**
 * The single-verse detail payload's gloss.
 *
 * `GET /api/bible/verse-unit` serves the lazily read token with richer fields
 * than the chapter payload, and that token's `gloss` is what
 * `lib/bible/word-study-token.ts` stores on a saved study. The stored
 * `greek_words.definition` is a field dump (`| KJV: … | Derivation: …`), so the
 * detail path used to publish that apparatus as the gloss — one string of
 * pipes and etymology — while `fullGloss` beside it was the clean head.
 *
 * These tests drive the real service with a fake Supabase client, so they pin
 * the payload both fields receive rather than a helper in isolation. The
 * lexicon read is mocked at `@supabase/supabase-js`; the translation read is
 * offline (the service already treats a provider failure as "no translation").
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private inFilter: { column: string; values: unknown[] } | null = null
    private readonly notNullColumns: string[] = []
    private orderings: Array<{ column: string; ascending: boolean }> = []
    private from = 0
    private to = 999

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.inFilter = { column, values: [...values] }
      return this
    }

    /** `not(column, 'is', null)` — the reader uses it to skip unpositioned rows. */
    not(column: string, operator: string, value: unknown): this {
      if (operator === 'is' && value === null) this.notNullColumns.push(column)
      return this
    }

    order(column: string, options?: { ascending?: boolean }): this {
      this.orderings.push({ column, ascending: options?.ascending ?? true })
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

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      let rows = [...(state.rows[this.table] ?? [])]
      for (const [column, value] of this.filters) {
        rows = rows.filter((row) => row[column] === value)
      }
      if (this.inFilter) {
        const { column, values } = this.inFilter
        rows = rows.filter((row) => values.includes(row[column]))
      }
      for (const column of this.notNullColumns) {
        rows = rows.filter((row) => row[column] !== null && row[column] !== undefined)
      }
      for (const { column, ascending } of this.orderings) {
        rows.sort(
          (left, right) => (Number(left[column] ?? 0) - Number(right[column] ?? 0)) * (ascending ? 1 : -1),
        )
      }
      return Promise.resolve({ data: rows.slice(this.from, this.to + 1), error: null }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return {
    createClient: () => ({
      from: (table: string) => new FakeQuery(table),
      auth: {},
    }),
  }
})

// The service reads an English verse for the translation line. It treats a
// provider failure as "no translation"; this keeps the test offline.
vi.mock('@/lib/services/bible-data-service', () => ({
  BibleDataService: class {
    async getVerse(): Promise<never> {
      throw new Error('offline test')
    }
  },
}))

function greekRow(
  position: number,
  form: string,
  definition: string,
  strongs: string,
  chapter = 1,
  verse = 41,
  book = 'John',
): Row {
  return {
    book,
    chapter,
    verse,
    position,
    form,
    morphological_code: 'V-PAI-3S',
    context_window: form,
    text_base: 'na',
    greek_words: {
      lemma: form,
      transliteration: 'x',
      strongs_number: strongs,
      definition,
    },
  }
}

async function readTokens(book: 'John' | 'Romans', chapter: number, verse: number) {
  const { getVerseUnit } = await import('@/lib/services/verse-unit')
  const unit = await getVerseUnit(
    {
      book: {
        name: book,
        testament: 'new',
      } as never,
      chapter,
      verse,
    },
    'ESV',
  )
  return unit.source.tokens
}

async function readHebrewTokens(book: string, chapter: number, verse: number) {
  const { getVerseUnit } = await import('@/lib/services/verse-unit')
  const unit = await getVerseUnit(
    {
      book: {
        name: book,
        testament: 'old',
      } as never,
      chapter,
      verse,
    },
    'ESV',
  )
  return unit.source.tokens
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role'
  state.rows = {}
})

describe('single-verse detail gloss', () => {
  it('publishes the head sense, never the stored | KJV: / Derivation: apparatus', async () => {
    // The live G2147 record, which is what John 1:41 served.
    state.rows.greek_occurrences = [
      greekRow(
        1,
        'εὑρίσκω',
        'to find (literally or figuratively) | KJV: find, get, obtain, perceive, see | Derivation: a prolonged form of a primary , which (together with another cognate form) is used for it in all the tenses except the present and imperfect;',
        'G2147',
      ),
    ]

    const [token] = await readTokens('John', 1, 41)

    expect(token.gloss).toBe('to find (literally or figuratively)')
    expect(token.fullGloss).toBe(token.gloss)
    expect(token.gloss).not.toContain('|')
    expect(token.gloss).not.toContain('KJV')
    expect(token.gloss).not.toContain('Derivation')
  })

  it('recovers a head sense that opens with a derivation clause', async () => {
    state.rows.greek_occurrences = [
      greekRow(
        1,
        'φαίνω',
        'from G5316 (φαίνω); to lighten (figuratively) | KJV: shine | Derivation: a primary verb;',
        'G5316',
      ),
    ]

    const [token] = await readTokens('John', 1, 41)

    expect(token.gloss).toBe('to lighten (figuratively)')
    expect(token.fullGloss).toBe('to lighten (figuratively)')
  })

  it('keeps the whole sense, unbounded by the chapter’s six-word cut', async () => {
    // G80: the chapter chip stops at "…near"; the detail payload must not.
    state.rows.greek_occurrences = [
      greekRow(
        1,
        'ἀδελφός',
        'a brother (literally or figuratively) near or remote (much like G1 (Α)) | KJV: brother | Derivation: from G1 (Α) (as a connective particle) and (the womb);',
        'G80',
        1,
        40,
      ),
    ]

    const [token] = await readTokens('John', 1, 40)

    expect(token.gloss).toBe(
      'a brother (literally or figuratively) near or remote (much like G1 (Α))',
    )
    expect(token.fullGloss).toBe(token.gloss)
  })

  it('falls back to the curated reference reading when the stored head is a fragment', async () => {
    // G1473 stores its sense in the derivation field; the head is "KJV: I, me".
    state.rows.greek_occurrences = [
      greekRow(1, 'ἐγώ', 'KJV: I, me', 'G1473'),
    ]
    state.rows.lexicon_reference_entries = [
      { strongs_number: 'G1473', gloss: 'I, me, my, etc.', source_order: 0, source_id: 'tbesg' },
    ]

    const [token] = await readTokens('John', 1, 41)

    expect(token.gloss).toBe('I, me, my, etc.')
    expect(token.fullGloss).toBe('I, me, my, etc.')
    expect(token.glossSource).toBe('tbesg')
  })

  it('leaves a fragment standing when the reference work has no reading', async () => {
    state.rows.greek_occurrences = [
      greekRow(1, 'ἐγώ', 'KJV: I, me', 'G1473'),
    ]

    const [token] = await readTokens('John', 1, 41)

    // Nothing invented, nothing blanked: the stored fragment is what exists.
    expect(token.gloss).toBe('KJV: I, me')
    expect(token.fullGloss).toBe('KJV: I, me')
    expect(token.glossSource).toBeUndefined()
  })
})

describe('single-verse detail morphemes', () => {
  it('carries the stored parts for a linked occurrence, beside its gloss', async () => {
    // Genesis 1:1 word 1 after the linked backfill: `hebrew_word_id` is set
    // (H7225) *and* the prefix child row exists. The detail payload is what the
    // hover card renders, so it must contain both.
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-gen11',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        position: 1,
        form: 'בְּ/רֵאשִׁית',
        morphological_code: 'HR/Ncfsa',
        context_window: 'בְּ/רֵאשִׁית בָּרָא אֱלֹהִים',
        hebrew_word_id: 'word-h7225',
        hebrew_words: {
          lemma: 'רֵאשִׁית',
          transliteration: 'reshith',
          strongs_number: 'H7225',
          definition: 'the first, in place, time, order or rank',
        },
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-gen11',
        morpheme_index: 1,
        surface: 'בְּ',
        morph_code: 'HR',
        role: 'preposition',
        candidate_strongs: 'H9003',
        state: 'linked',
        hebrew_words: { strongs_number: 'H9003', lemma: 'בְּ', definition: 'in/on/with' },
      },
      {
        occurrence_id: 'occ-gen11',
        morpheme_index: 2,
        surface: 'רֵאשִׁית',
        morph_code: 'Ncfsa',
        role: 'lexical',
        candidate_strongs: null,
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          definition: 'the first, in place, time, order or rank',
        },
      },
    ]

    const [token] = await readHebrewTokens('Genesis', 1, 1)

    expect(token.strongs).toBe('H7225')
    expect((token.gloss ?? '').length).toBeGreaterThan(0)
    expect(token.morphemes?.map((morpheme) => morpheme.surface)).toEqual(['בְּ', 'רֵאשִׁית'])
    expect(token.morphemes?.map((morpheme) => morpheme.definition)).toEqual([
      'in/on/with',
      'the first, in place, time, order or rank',
    ])
  })

  it('serves the head sense of each part, not the stored apparatus tail', async () => {
    // The live `hebrew_words` rows Genesis 1:1 serves. The card renders this
    // field verbatim, so the route must not hand it "Variants: - H9003 = ⇒
    // H9003" or the repeated "1) … 1a) …" dump.
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-live-detail',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        position: 1,
        form: 'בְּ/רֵאשִׁית',
        morphological_code: 'HR/Ncfsa',
        context_window: 'בְּ/רֵאשִׁית בָּרָא אֱלֹהִים',
        hebrew_word_id: 'word-h7225',
        hebrew_words: {
          lemma: 'רֵאשִׁית',
          transliteration: 'reshith',
          strongs_number: 'H7225',
          definition:
            'first: beginning; first: best\n\n: beginning 1) first, beginning, best, chief Also means: re.shit Variants: - H7225G = ⇒ H7225G Strong\'s Definition: first,firstfruit Usage: beginning. BDB: n.f beginning',
        },
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-live-detail',
        morpheme_index: 1,
        surface: 'בְּ',
        morph_code: 'HR',
        role: 'preposition',
        candidate_strongs: 'H9003',
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H9003',
          lemma: '/ב',
          definition: 'in/on/with\n\nPrefix beth: in, among, with, Variants: - H9003 = ⇒ H9003',
        },
      },
      {
        occurrence_id: 'occ-live-detail',
        morpheme_index: 2,
        surface: 'רֵאשִׁית',
        morph_code: 'Ncfsa',
        role: 'lexical',
        candidate_strongs: null,
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          definition:
            'first: beginning; first: best\n\n: beginning 1) first, beginning, best, chief Also means: re.shit Variants: - H7225G = ⇒ H7225G Strong\'s Definition: first,firstfruit Usage: beginning. BDB: n.f beginning',
        },
      },
    ]

    const [token] = await readHebrewTokens('Genesis', 1, 1)

    expect(token.morphemes?.map((morpheme) => morpheme.definition)).toEqual([
      'in/on/with',
      'first: beginning',
    ])
    for (const morpheme of token.morphemes ?? []) {
      expect(morpheme.definition ?? '').not.toMatch(/Variants|⇒|Strong's Definition|BDB:/)
    }
  })
})
