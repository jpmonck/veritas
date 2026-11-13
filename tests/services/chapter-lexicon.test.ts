import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
  calls: [] as string[],
}))

vi.mock('@supabase/supabase-js', () => {
  const NOT_NULL = Symbol('not-null')

  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private inColumn: string | null = null
    private inValues: unknown[] = []
    private from = 0
    private to = 999

    constructor(private readonly table: string) {}

    select(): this {
      state.calls.push(this.table)
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.inColumn = column
      this.inValues = [...values]
      return this
    }

    not(column: string, operator: string, value: unknown): this {
      if (operator === 'is' && value === null) this.filters.push([column, NOT_NULL])
      return this
    }

    order(): this {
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
        rows = rows.filter((row) =>
          value === NOT_NULL ? row[column] !== null && row[column] !== undefined : row[column] === value,
        )
      }
      if (this.inColumn !== null) {
        rows = rows.filter((row) => this.inValues.includes(row[this.inColumn as string]))
      }
      return Promise.resolve({ data: rows.slice(this.from, this.to + 1), error: null }).then(
        onfulfilled,
        onrejected,
      )
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

const HEBREW_FORMS = [
  'אֱדַ֜יִן',
  'רְח֣וּם',
  'בְּעֵל',
  'טְעֵ֗ם',
  'וְ/שִׁמְשַׁי֙',
  'סָֽפְרָ֔/א',
  'וּ/שְׁאָ֖ר',
  'כְּנָוָתְ/ה֑וֹן',
  'דִּ֠ינָיֵ/א',
  'וַ/אֲפַרְסַתְכָיֵ֞/א',
  'טַרְפְּלָיֵ֣/א',
  'אֲפָֽרְסָיֵ֗/א',
  'ארכוי',
  'בָבְלָיֵ/א֙',
  'שֽׁוּשַׁנְכָיֵ֔/א',
  'ד/הוא',
  'עֵלְמָיֵֽ/א',
]

const ARAMAIC_POSITIONS = [1, 3, 4, 6, 7, 8, 16]

/**
 * One row of the canonical union. The view already contains both the Aramaic
 * rows and the Hebrew backfill, so the chapter test no longer needs two tables.
 */
function unionRow(position: number): Row {
  const primary = ARAMAIC_POSITIONS.includes(position)
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: HEBREW_FORMS[position - 1],
    context_window: HEBREW_FORMS.join(' '),
    origin: primary ? 'primary' : 'backfill',
    occurrence_id: `${primary ? 'a' : 'h'}-${position}`,
    strongs_number: `H${primary ? 7600 : 7300}${position}`,
    // Distinct per origin so the test can prove which lexicon the union row
    // carried.
    lemma: `${primary ? 'lemma-a' : 'lemma-h'}${position}`,
    definition: `${primary ? 'Aramaic' : 'Hebrew'} gloss ${position}`,
  }
}

beforeEach(() => {
  state.rows = {}
  state.calls = []
})

describe('getChapterLexicon Aramaic union', () => {
  it('renders all 17 words of Ezra 4:9 from the union alone', async () => {
    state.rows.aramaic_occurrence_union = HEBREW_FORMS.map((_, index) => unionRow(index + 1))

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Ezra', 4)
    const verse = chapter?.verses.find((entry) => entry.verse === 9)

    expect(verse).toBeDefined()
    expect(verse?.language).toBe('aramaic')
    expect(verse?.ordered).toBe(true)
    expect(verse?.words).toHaveLength(17)
    expect(verse?.words.map((word) => word.form)).toEqual(HEBREW_FORMS)
    expect(verse?.words.map((word) => word.origin)).toEqual(
      HEBREW_FORMS.map((_, index) =>
        ARAMAIC_POSITIONS.includes(index + 1) ? 'primary' : 'backfill',
      ),
    )
    // Every word is shown once; the old preference filter produced 7, and a
    // naive concatenation would produce 24.
    expect(new Set(verse?.words.map((word) => word.form)).size).toBe(17)
    // The word list came from the canonical view, not the partial derivative.
    expect(state.calls).toContain('aramaic_occurrence_union')
  })

  it('labels a backfilled word with the Hebrew lexicon the union carried', async () => {
    state.rows.aramaic_occurrence_union = HEBREW_FORMS.map((_, index) => unionRow(index + 1))

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Ezra', 4)
    const words = chapter?.verses.find((entry) => entry.verse === 9)?.words ?? []

    // Position 2 is absent from the Aramaic table, so the union filled it from
    // the Hebrew companion.
    expect(words[1]).toMatchObject({
      form: HEBREW_FORMS[1],
      lemma: 'lemma-h2',
      gloss: 'Hebrew gloss 2',
      strongsNumber: 'H73002',
      language: 'aramaic',
      origin: 'backfill',
    })

    // Position 1 exists in both; the Aramaic row wins at a shared position.
    expect(words[0]).toMatchObject({
      form: HEBREW_FORMS[0],
      lemma: 'lemma-a1',
      gloss: 'Aramaic gloss 1',
      strongsNumber: 'H76001',
      language: 'aramaic',
      origin: 'primary',
    })
  })
})

describe('getChapterLexicon Hebrew morphemes', () => {
  it('attaches the stored split to an occurrence with no hebrew_word_id', async () => {
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-1',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        form: 'בְּ/רֵאשִׁית',
        context_window: 'בְּ/רֵאשִׁית בָּרָא אֱלֹהִים',
        hebrew_word_id: null,
        hebrew_words: null,
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-1',
        morpheme_index: 2,
        surface: 'רֵאשִׁית',
        morph_code: 'HNcfsa',
        role: 'lexical',
        candidate_strongs: 'H7225',
        state: 'linked',
        hebrew_words: { strongs_number: 'H7225', lemma: 'רֵאשִׁית', definition: 'beginning' },
      },
      {
        occurrence_id: 'occ-1',
        morpheme_index: 1,
        surface: 'בְּ',
        morph_code: 'HR',
        role: 'preposition',
        candidate_strongs: 'H9003',
        state: 'linked',
        hebrew_words: { strongs_number: 'H9003', lemma: 'בְּ', definition: 'in' },
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Genesis', 1)
    const word = chapter?.verses[0]?.words[0]

    expect(word?.gloss).toBe('')
    expect(word?.morphemes?.map((morpheme) => morpheme.index)).toEqual([1, 2])
    expect(word?.morphemes?.map((morpheme) => morpheme.definition)).toEqual(['in', 'beginning'])
    expect(state.calls.filter((table) => table === 'hebrew_occurrence_morphemes')).toHaveLength(1)
  })
})
