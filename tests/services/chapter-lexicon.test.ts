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

  it('carries the Aramaic lexicon part of speech beside the pronunciation', async () => {
    state.rows.aramaic_occurrence_union = [unionRow(1)]
    state.rows.aramaic_occurrences = [
      {
        id: 'a-1',
        aramaic_words: { transliteration: 'test', phonetic: 'test', part_of_speech: 'verb' },
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Ezra', 4)
    expect(chapter?.verses.find((entry) => entry.verse === 9)?.words[0]?.partOfSpeech).toBe('verb')
  })
})

describe('getChapterLexicon parts of speech', () => {
  it('carries the Hebrew lexicon part of speech with the entry', async () => {
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-1',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        form: 'בָּרָא',
        context_window: 'בָּרָא',
        hebrew_word_id: 'hw-1',
        hebrew_words: {
          strongs_number: 'H1254',
          lemma: 'בָּרָא',
          definition: 'create',
          part_of_speech: 'verb',
        },
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Genesis', 1)
    expect(chapter?.verses[0]?.words[0]?.partOfSpeech).toBe('verb')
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

    expect(word?.gloss).toBe('in beginning')
    expect(word?.morphemes?.map((morpheme) => morpheme.index)).toEqual([1, 2])
    expect(word?.morphemes?.map((morpheme) => morpheme.definition)).toEqual(['in', 'beginning'])
    expect(state.calls.filter((table) => table === 'hebrew_occurrence_morphemes')).toHaveLength(1)
  })

  it('attaches the split to an occurrence that is already linked, keeping the head gloss', async () => {
    // The shape Genesis 1:1 word 1 has after the linked backfill: the row is
    // linked to H7225 and carries the prefix child row. The reader must show
    // both — the head gloss and the part the head gloss does not mention. A
    // reader that keyed on `hebrew_word_id is null` would show only the gloss.
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-linked',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        form: 'בְּ/רֵאשִׁית',
        context_window: 'בְּ/רֵאשִׁית בָּרָא אֱלֹהִים',
        hebrew_word_id: 'word-h7225',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          phonetic: 'reshith',
          definition: 'the first, in place, time, order or rank',
        },
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-linked',
        morpheme_index: 1,
        surface: 'בְּ',
        morph_code: 'HR',
        role: 'preposition',
        candidate_strongs: 'H9003',
        state: 'linked',
        hebrew_words: { strongs_number: 'H9003', lemma: 'בְּ', definition: 'in/on/with' },
      },
      {
        occurrence_id: 'occ-linked',
        morpheme_index: 2,
        surface: 'רֵאשִׁית',
        morph_code: 'Ncfsa',
        role: 'lexical',
        candidate_strongs: null,
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          definition: 'the first, in place, time, order or rank',
        },
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const chapter = await getChapterLexicon('Genesis', 1)
    const word = chapter?.verses[0]?.words[0]

    expect(word?.strongsNumber).toBe('H7225')
    // The chip's head gloss is the six-word chapter scope; the component list
    // is what carries the whole entry for each part.
    expect(word?.gloss).toBe('the first, in place, time, order')
    expect(word?.morphemes?.map((morpheme) => morpheme.state)).toEqual(['linked', 'linked'])
    expect(word?.morphemes?.map((morpheme) => morpheme.surface)).toEqual(['בְּ', 'רֵאשִׁית'])
    expect(word?.morphemes?.map((morpheme) => morpheme.definition)).toEqual([
      'in/on/with',
      'the first, in place, time, order or rank',
    ])
  })

  it('serves each part’s head sense, not the stored lexicon apparatus', async () => {
    // The live rows Genesis 1:1 serves (2026-11-18). Before the fix the route
    // published "in/on/with\n\nPrefix beth: … Variants: - H9003 = ⇒ H9003" and
    // the article's "Prefix hé article: … Variants: - H9009 = ⇒ H9009".
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-live',
        book: 'Genesis',
        chapter: 1,
        verse: 1,
        word_index: 1,
        form: 'בְּ/רֵאשִׁ֖ית',
        context_window: 'בְּ/רֵאשִׁ֖ית בָּרָא אֱלֹהִים',
        hebrew_word_id: 'word-h7225',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          definition:
            'first: beginning; first: best\n\n: beginning 1) first, beginning, best, chief 1a) beginning Variants: - H7225G = ⇒ H7225G Strong\'s Definition: first,firstfruit Usage: beginning. BDB: n.f beginning base 912 full',
        },
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-live',
        morpheme_index: 1,
        surface: 'בְּ',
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
        occurrence_id: 'occ-live',
        morpheme_index: 2,
        surface: 'רֵאשִׁ֖ית',
        morph_code: 'Ncfsa',
        role: 'lexical',
        candidate_strongs: null,
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H7225',
          lemma: 'רֵאשִׁית',
          definition:
            'first: beginning; first: best\n\n: beginning 1) first, beginning, best, chief 1a) beginning Variants: - H7225G = ⇒ H7225G Strong\'s Definition: first,firstfruit Usage: beginning. BDB: n.f beginning base 912 full',
        },
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('Genesis', 1))?.verses[0]?.words[0]

    expect(word?.morphemes?.map((morpheme) => morpheme.definition)).toEqual([
      'in/on/with',
      'first: beginning',
    ])
    for (const morpheme of word?.morphemes ?? []) {
      expect(morpheme.definition ?? '').not.toMatch(/Variants|⇒|Strong's Definition|BDB:/)
    }
  })

  it('leaves an honest absence exactly as stored', async () => {
    // Daniel 2:9's `לִ֔/י`: the suffix has no numbered entry, so there is no
    // definition to normalise and the marker must survive untouched.
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-absence',
        book: 'Daniel',
        chapter: 2,
        verse: 9,
        word_index: 1,
        form: 'לִ֔/י',
        context_window: 'לִ֔/י אֱלָהָכוֹן',
        hebrew_word_id: null,
        hebrew_words: null,
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-absence',
        morpheme_index: 1,
        surface: 'לִ֔',
        morph_code: 'HR',
        role: 'preposition',
        candidate_strongs: 'H9005',
        state: 'linked',
        hebrew_words: {
          strongs_number: 'H9005',
          lemma: 'ל',
          definition: 'to/for\n\nPrefix lamed: to Variants: - H9005 = ⇒ H9005',
        },
      },
      {
        occurrence_id: 'occ-absence',
        morpheme_index: 2,
        surface: 'י',
        morph_code: 'Sp1cs',
        role: 'suffix',
        candidate_strongs: null,
        state: 'no_lexicon_entry',
        hebrew_words: null,
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('Daniel', 2))?.verses[0]?.words[0]

    expect(word?.morphemes?.map((morpheme) => morpheme.state)).toEqual([
      'linked',
      'no_lexicon_entry',
    ])
    expect(word?.morphemes?.map((morpheme) => morpheme.definition)).toEqual(['to/for', null])
    expect(word?.morphemes?.[1]?.strongsNumber).toBeNull()
    // The chain's own gloss is the composition of its parts, and the part the
    // lexicon does not number is a visible gap rather than a silent omission:
    // the reader is told which piece is missing, not that the word means
    // nothing.
    expect(word?.gloss).toBe('to/for —')
  })

  it('composes a chain whose every component has no entry into gaps, not a blank claim', async () => {
    // The shape a fully unknown Aramaic chain would have if neither part were
    // numbered. The word must still carry no gloss (there is nothing to say),
    // but the parts must survive so the card can name what the source split.
    state.rows.hebrew_occurrences = [
      {
        id: 'occ-unknown',
        book: 'Daniel',
        chapter: 6,
        verse: 17,
        word_index: 18,
        form: 'לֵ/הּ',
        context_window: 'לֵ/הּ֙ יִתְּבַח',
        hebrew_word_id: null,
        hebrew_words: null,
      },
    ]
    state.rows.hebrew_occurrence_morphemes = [
      {
        occurrence_id: 'occ-unknown',
        morpheme_index: 1,
        surface: 'לֵ',
        morph_code: 'ATo',
        role: 'object_marker',
        candidate_strongs: null,
        state: 'no_lexicon_entry',
        hebrew_words: null,
      },
      {
        occurrence_id: 'occ-unknown',
        morpheme_index: 2,
        surface: 'הּ',
        morph_code: 'Sp3ms',
        role: 'suffix_pronoun',
        candidate_strongs: null,
        state: 'no_lexicon_entry',
        hebrew_words: null,
      },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('Daniel', 6))?.verses[0]?.words[0]

    expect(word?.gloss).toBe('')
    expect(word?.morphemes).toHaveLength(2)
  })
})

/**
 * The definitions below are copied from `greek_words` on 2026-11-17. Before the
 * fix, `shortGloss` cut at the *first* `);` in the whole stored string, so every
 * one of these returned "" and the reader was told there was no gloss.
 */
describe('shortGloss Greek definitions', () => {
  it('reads the head sense of a record that closes on a "(…);" derivation', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    // G1161 δέ, 2,945 occurrences: 146 characters, so the closing ");" sat
    // inside the old 160-character window and the slice started past the end.
    expect(
      shortGloss(
        'but, and, etc. | KJV: also, and, but, moreover, now (often unexpressed in English) | Derivation: a primary particle (adversative or continuative);',
      ),
    ).toBe('but, and, etc.')
  })

  it('keeps a head whose own clause ends in "(…);" instead of publishing its tail', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    // The old cut landed here and published "by implication, a friend".
    expect(
      shortGloss(
        "a neighbour (as adjoining one's ground); by implication, a friend | KJV: neighbour",
      ),
    ).toBe("a neighbour (as adjoining one's ground)")
  })

  it('drops a leading derivation clause and keeps the sense that follows', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    expect(shortGloss('from G5316 (φαίνω); to lighten (figuratively) | KJV: shine')).toBe(
      'to lighten (figuratively)',
    )
  })

  it('publishes the head of a short record whose tail was cut, not an empty string', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    // G3588 ὁ, 149 characters. Six words stop inside "(sometimes", and half a
    // bracket is dropped, leaving the sense the reader needs.
    expect(
      shortGloss(
        'the (sometimes to be supplied, at others omitted, in English idiom) | KJV: the, this, that, one, he, she, it, etc | Derivation: the definite article;',
      ),
    ).toBe('the')
  })

  it('never returns an empty gloss for a non-empty definition', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    for (const definition of [
      'but, and, etc. | KJV: also, and, but | Derivation: a primary particle;',
      'Jesus (i.e. Jehoshua), the name of our Lord | KJV: Jesus | Derivation: of Hebrew origin (H03091);',
      'and, also, even, so then, too, etc. | KJV: and, also, both | Derivation: apparently a primary particle;',
    ]) {
      expect(shortGloss(definition).length).toBeGreaterThan(0)
    }
  })
})

describe('fullGloss', () => {
  const BROTHER =
    'a brother (literally or figuratively) near or remote (much like G1 (Α)) | KJV: brother | Derivation: from G1 (Α) (as a connective particle) and (the womb);'

  it('keeps the whole head sense where the six-word cut stops mid-phrase', async () => {
    const { fullGloss, shortGloss } = await import('@/lib/services/chapter-lexicon')

    // G80 ἀδελφός. The chip's six-word budget stops at "near", which reads as a
    // machine error; the card must carry the sense to its own boundary.
    expect(shortGloss(BROTHER)).toBe('a brother (literally or figuratively) near')
    expect(fullGloss(BROTHER)).toBe(
      'a brother (literally or figuratively) near or remote (much like G1 (Α))',
    )
  })

  it('obeys the same field, clause and bracket boundaries as the chip gloss', async () => {
    const { fullGloss } = await import('@/lib/services/chapter-lexicon')

    // Never past the first `|` field, never into the KJV or derivation fields.
    expect(
      fullGloss(
        'but, and, etc. | KJV: also, and, but, moreover, now (often unexpressed in English) | Derivation: a primary particle (adversative or continuative);',
      ),
    ).toBe('but, and, etc.')
    // Never half a parenthesis, and never the tail of a clause the six-word cut
    // used to publish.
    expect(
      fullGloss("a neighbour (as adjoining one's ground); by implication, a friend | KJV: neighbour"),
    ).toBe("a neighbour (as adjoining one's ground)")
    expect(fullGloss('from G5316 (φαίνω); to lighten (figuratively) | KJV: shine')).toBe(
      'to lighten (figuratively)',
    )
    expect(fullGloss('')).toBe('')
  })
})

describe('apparatus stored inside the head line', () => {
  // A minority of records write the whole entry on one line, so reading the
  // head *line* was not enough: the card published the cognate note, the
  // cross-reference and the Strong's/BDB fields. Census 2026-11-18: 13 of
  // 8,724 Hebrew rows; no Greek or Aramaic row.
  const OBJECT_MARKER =
    '[Obj.]\n\nsign of the definite direct object, not translated in English but generally preceding and indicating the accusative Aramaic equivalent: yat (יָת "whom" H3487) Variants: - H0853 = ⇒ H0853 Strong\'s Definition: self,even,namely properly,(but generally used to point out more definitely the object of a verb or preposition,or) Usage: [as such unrepresented in English]. BDB: the, prefixed as a rule only to nouns that are mark of the accusative definite base 84 root I'

  it('cuts the card gloss at the first apparatus clause on the head line', async () => {
    const { fullGloss, shortGloss } = await import('@/lib/services/chapter-lexicon')

    // H853 אֵת — 464 characters were served as the hover card's gloss.
    expect(fullGloss(OBJECT_MARKER)).toBe(
      'sign of the definite direct object, not translated in English but generally preceding and indicating the accusative',
    )
    // The chip already stopped at six words, so it read correctly before and
    // must not move now.
    expect(shortGloss(OBJECT_MARKER)).toBe('sign of the definite direct object')
  })

  it('cuts a part record’s Variants tail from the card gloss', async () => {
    const { fullGloss } = await import('@/lib/services/chapter-lexicon')

    expect(
      fullGloss('[the]\n\nPrefix hé article: "the" for a subject, not object Variants: - H9009 = ⇒ H9009'),
    ).toBe('Prefix hé article: "the" for a subject, not object')
  })

  it('stops the chip where it used to publish the literal word "Variants"', async () => {
    const { shortGloss } = await import('@/lib/services/chapter-lexicon')

    // H9014 / H9011 / H9015 / H9016 put the marker inside the six-word budget,
    // so the chip itself read "… links words Variants: -".
    expect(shortGloss('Punctuation Maqqef: links words Variants: - H9014 = ⇒ H9014')).toBe(
      'Punctuation Maqqef: links words',
    )
    expect(shortGloss('Suffix hé – directional: "towards" Variants: - H9011 = ⇒ H9011')).toBe(
      'Suffix hé – directional: "towards"',
    )
  })

  it('falls through to the sense when the head line opens with apparatus', async () => {
    const { fullGloss } = await import('@/lib/services/chapter-lexicon')

    expect(fullGloss('Variants: - H9003 = ⇒ H9003\n\nin/on/with')).toBe('in/on/with')
  })

  it('publishes the stored text rather than a blank when apparatus is all it has', async () => {
    const { fullGloss } = await import('@/lib/services/chapter-lexicon')

    // No such row exists (0 of 15,064), but the failure mode to avoid is a
    // blank card beside a real Strong's number, not the apparatus itself.
    expect(fullGloss('Variants: - H9003 = ⇒ H9003').length).toBeGreaterThan(0)
  })
})

describe('morphemeGloss', () => {
  // These definitions are the live `hebrew_words` rows Genesis 1:1 serves, as
  // the chapter and verse-unit routes read them on 2026-11-18.
  it('cuts the cross-reference tail from the prefix’s head sense', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    expect(
      morphemeGloss('in/on/with\n\nPrefix beth: in, among, with, Variants: - H9003 = ⇒ H9003'),
    ).toBe('in/on/with')
  })

  it('stops at the head line instead of the repeated sub-senses and Strong’s dump', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    const definition =
      'first: beginning; first: best\n\n: beginning 1) first, beginning, best, chief 1a) beginning 1b) first 1c) chief 1d) choice part Also means: re.shit (רֵאשִׁית ": best" H7225H) : best 1) first, beginning, best, chief 1a) beginning 1b) first 1c) chief 1d) choice part Variants: - H7225G = ⇒ H7225G - H7225H = a Meaning of ⇒ H7225G Strong\'s Definition: first,firstfruit the, in place, time, order or rank (specifically, a) Usage: beginning, chief(-est), first(-fruits, part, time), principal thing. BDB: ., n.f beginning chief beginning a first b 1 , first chief 2 base 912 full'

    expect(morphemeGloss(definition)).toBe('first: beginning')
  })

  it('skips a bracketed note and keeps the morphology line without its variants', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    // The article prefix's first line is "[the]", a BDB note rather than a
    // gloss; the line under it is the record's own description.
    expect(
      morphemeGloss('[the]\n\nPrefix hé article: "the" for a subject, not object Variants: - H9009 = ⇒ H9009'),
    ).toBe('Prefix hé article: "the" for a subject, not object')
  })

  it('drops an Aramaic-equivalent and Strong’s/BDB tail that follows the head line', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    expect(
      morphemeGloss(
        'heaven\n\n1) heaven, heavens, sky 1a) visible heavens, sky Aramaic equivalent: sha.ma.yin (שָׁמַ֫יִן "heaven" H8065) Variants: - H8064 = ⇒ H8064 Strong\'s Definition: sky,aloft Usage: air, × astrologer. BDB: only pl.421',
      ),
    ).toBe('heaven')
  })

  it('publishes no apparatus token for any of the chapter’s shapes', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    for (const definition of [
      'and\n\nConjunctive vav - i.e. followed by prefix, suffix or non-verb (conjunctive) (‘and/but’) Variants: - H9002 = ⇒ H9002',
      'him\n\nPersonal object pronoun - suffix for propositions and verbs without an object: 3rd person masculine singular Variants: - H9033 = ⇒ H9033',
      'appointed time, season, meeting, festival, assembly',
    ]) {
      const gloss = morphemeGloss(definition)
      expect(gloss.length).toBeGreaterThan(0)
      expect(gloss).not.toMatch(/Variants|⇒|Strong's Definition|BDB:/)
    }
  })

  it('never blanks a part whose head is genuinely thin', async () => {
    const { morphemeGloss } = await import('@/lib/services/chapter-lexicon')

    // H4723: the head is a place name; the record really is that thin.
    expect(morphemeGloss('Kue; hope; collection\n\n§ (CLBL) Kue, a place in Cilicia')).toBe('Kue')
    expect(morphemeGloss('')).toBe('')
  })
})

describe('composeMorphemeGloss', () => {
  const part = (index: number, definition: string | null, state = 'linked', role = 'preposition') => ({
    index,
    role,
    state,
    definition,
  })

  it('reads a fully known chain as its parts in order', async () => {
    const { composeMorphemeGloss } = await import('@/lib/services/chapter-lexicon')

    // Daniel 2:4's `לִ֑/י` once its parts resolve: H9005 "to/for" + H9030 "me".
    expect(composeMorphemeGloss([part(1, 'to/for'), part(2, 'me', 'linked', 'suffix_pronoun')])).toBe(
      'to/for me',
    )
    // Stored out of order on purpose: composition is positional, not row order.
    expect(composeMorphemeGloss([part(2, 'me'), part(1, 'to/for')])).toBe('to/for me')
    expect(
      composeMorphemeGloss([
        part(1, 'and', 'linked', 'conjunction'),
        part(2, 'to/for'),
        part(3, 'them', 'linked', 'suffix_pronoun'),
      ]),
    ).toBe('and to/for them')
  })

  it('names the gap in a half-known chain instead of dropping the part', async () => {
    const { composeMorphemeGloss } = await import('@/lib/services/chapter-lexicon')

    // The live Daniel 2:9 `לִ֔/י`: the preposition resolves, the suffix does not.
    expect(composeMorphemeGloss([part(1, 'to/for'), part(2, null, 'no_lexicon_entry')])).toBe(
      'to/for —',
    )
    // The live Daniel 6:17 `לֵ/הּ`: the object marker has no row, the suffix does.
    expect(
      composeMorphemeGloss([
        part(1, null, 'no_lexicon_entry', 'object_marker'),
        part(2, 'him', 'linked', 'suffix_pronoun'),
      ]),
    ).toBe('— him')
    // A part with an empty definition is as absent as one with no row, and must
    // not collapse into a double space.
    expect(composeMorphemeGloss([part(1, 'to/for'), part(2, '  ')])).toBe('to/for —')
  })

  it('composes an all-unknown chain to gaps, never to an empty string', async () => {
    const { composeMorphemeGloss, morphemesCarryGloss } = await import(
      '@/lib/services/chapter-lexicon'
    )

    const unknown = [part(1, null, 'no_lexicon_entry'), part(2, null, 'unresolved')]
    expect(composeMorphemeGloss(unknown)).toBe('— —')
    // ...but that is not a gloss, so no caller may publish it as one.
    expect(morphemesCarryGloss(unknown)).toBe(false)
    // No parts at all is the one case that composes to ''.
    expect(composeMorphemeGloss([])).toBe('')
    expect(morphemesCarryGloss([])).toBe(false)
  })
})

describe('headGlossIsFragment', () => {
  it('flags a field label, a mid-clause start, a tail and an absence', async () => {
    const { headGlossIsFragment } = await import('@/lib/services/chapter-lexicon')

    // G1473 ἐγώ stores its sense inside the derivation field; the head reads
    // "KJV: I, me".
    expect(headGlossIsFragment('KJV: I, me')).toBe(true)
    // G2316 θεός starts at the tail of the clause.
    expect(headGlossIsFragment('figuratively, a magistrate')).toBe(true)
    expect(headGlossIsFragment('')).toBe(true)
  })

  it('accepts a head that is a sense in its own right', async () => {
    const { headGlossIsFragment } = await import('@/lib/services/chapter-lexicon')

    expect(headGlossIsFragment('but, and, etc.')).toBe(false)
    expect(headGlossIsFragment('I, me')).toBe(false)
  })
})

describe('getChapterLexicon Greek reference gloss', () => {
  function greekRow(overrides: Row = {}): Row {
    return {
      book: 'John',
      chapter: 1,
      verse: 1,
      position: 1,
      form: 'ἐγώ',
      context_window: 'κἀγὼ εἶπον',
      text_base: 'na',
      greek_words: {
        strongs_number: 'G1473',
        lemma: 'ἐγώ',
        transliteration: 'egō',
        definition:
          'KJV: I, me | Derivation: a primary pronoun of the first person I (only expressed when emphatic)',
      },
      ...overrides,
    }
  }

  it('serves the curated TBESG gloss when the stored head is a fragment', async () => {
    state.rows.greek_occurrences = [greekRow()]
    state.rows.lexicon_reference_entries = [
      { source_id: 'tbesg', strongs_number: 'G1473', gloss: 'I/we', source_order: 0 },
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('John', 1))?.verses[0]?.words[0]

    expect(word?.gloss).toBe('I/we')
    expect(word?.glossSource).toBe('tbesg')
    expect(state.calls.filter((table) => table === 'lexicon_reference_entries')).toHaveLength(1)
  })

  it('reads no reference work when every stored head is intact', async () => {
    state.rows.greek_occurrences = [
      greekRow({
        form: 'δέ',
        greek_words: {
          strongs_number: 'G1161',
          lemma: 'δέ',
          transliteration: 'de',
          definition:
            'but, and, etc. | KJV: also, and, but, moreover, now | Derivation: a primary particle (adversative or continuative);',
        },
      }),
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('John', 1))?.verses[0]?.words[0]

    expect(word?.gloss).toBe('but, and, etc.')
    expect(word?.glossSource).toBeUndefined()
    expect(state.calls).not.toContain('lexicon_reference_entries')
  })

  it('leaves the stored fragment in place when no reference gloss exists', async () => {
    // Inventing a gloss is worse than admitting the record is thin: the word is
    // still a fragment, but nothing is fabricated on its behalf.
    state.rows.greek_occurrences = [
      greekRow({
        greek_words: {
          strongs_number: 'G9999',
          lemma: 'ἄγνωστος',
          transliteration: 'agnōstos',
          definition: 'KJV: unknown',
        },
      }),
    ]

    const { getChapterLexicon } = await import('@/lib/services/chapter-lexicon')
    const word = (await getChapterLexicon('John', 1))?.verses[0]?.words[0]

    expect(word?.gloss).toBe('KJV: unknown')
    expect(word?.glossSource).toBeUndefined()
  })
})
