import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  rows: {} as Record<string, Row[]>,
}))

vi.mock('@supabase/supabase-js', () => {
  const NOT_NULL = Symbol('not-null')

  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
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

    not(column: string, operator: string, value: unknown): this {
      if (operator === 'is' && value === null) this.filters.push([column, NOT_NULL])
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

function hebrewRow(position: number): Row {
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: HEBREW_FORMS[position - 1],
    context_window: HEBREW_FORMS.join(' '),
    hebrew_words: {
      lemma: `lemma-h${position}`,
      transliteration: `translit-h${position}`,
      phonetic: '',
      strongs_number: `H${7300 + position}`,
      definition: `Hebrew gloss ${position}`,
    },
  }
}

function aramaicRow(position: number): Row {
  return {
    book: 'Ezra',
    chapter: 4,
    verse: 9,
    word_index: position,
    form: HEBREW_FORMS[position - 1],
    context_window: HEBREW_FORMS.join(' '),
    aramaic_words: {
      lemma: `lemma-a${position}`,
      transliteration: `translit-a${position}`,
      phonetic: '',
      strongs_number: `H${7600 + position}`,
      // Distinct from the Hebrew definition so the test can prove which
      // lexicon the winning row used.
      definition: `Aramaic gloss ${position}`,
    },
  }
}

beforeEach(() => {
  state.rows = {}
})

describe('getChapterLexicon Aramaic union', () => {
  it('renders all 17 words of Ezra 4:9 when the Aramaic table holds 7', async () => {
    state.rows.aramaic_occurrences = ARAMAIC_POSITIONS.map(aramaicRow)
    state.rows.hebrew_occurrences = HEBREW_FORMS.map((_, index) => hebrewRow(index + 1))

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
  })

  it('resolves a backfilled word against the Hebrew lexicon, not the Aramaic one', async () => {
    state.rows.aramaic_occurrences = ARAMAIC_POSITIONS.map(aramaicRow)
    state.rows.hebrew_occurrences = HEBREW_FORMS.map((_, index) => hebrewRow(index + 1))

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Ezra', 4)
    const words = chapter?.verses.find((entry) => entry.verse === 9)?.words ?? []

    // Position 2 is absent from the Aramaic table, so its row is Hebrew.
    expect(words[1]).toMatchObject({
      form: HEBREW_FORMS[1],
      lemma: 'lemma-h2',
      gloss: 'Hebrew gloss 2',
      strongsNumber: 'H7302',
      language: 'aramaic',
      origin: 'backfill',
    })

    // Position 1 exists in both; the Aramaic row wins at a shared position.
    expect(words[0]).toMatchObject({
      form: HEBREW_FORMS[0],
      lemma: 'lemma-a1',
      gloss: 'Aramaic gloss 1',
      strongsNumber: 'H7601',
      language: 'aramaic',
      origin: 'primary',
    })
  })
})
