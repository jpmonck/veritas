import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  words: [] as Row[],
  occurrences: [] as Row[],
  reads: [] as Array<{ table: string; like: string | null }>,
}))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly eqs: Array<[string, unknown]> = []
    private readonly ins: Array<[string, unknown[]]> = []
    private readonly likes: Array<[string, string]> = []
    private readonly notNull: string[] = []
    private limitN: number | null = null
    private rangeBounds: [number, number] | null = null

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    order(): this {
      return this
    }

    range(from: number, to: number): this {
      this.rangeBounds = [from, to]
      return this
    }

    limit(count: number): this {
      this.limitN = count
      return this
    }

    eq(column: string, value: unknown): this {
      this.eqs.push([column, value])
      return this
    }

    in(column: string, values: readonly unknown[]): this {
      this.ins.push([column, [...values]])
      return this
    }

    like(column: string, pattern: string): this {
      this.likes.push([column, pattern])
      return this
    }

    ilike(): this {
      return this
    }

    or(): this {
      return this
    }

    contains(): this {
      return this
    }

    not(column: string): this {
      this.notNull.push(column)
      return this
    }

    then<TResult1 = { data: Row[]; error: null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[]; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      state.reads.push({ table: this.table, like: this.likes[0]?.[1] ?? null })
      let rows = this.table === 'hebrew_words' ? [...state.words] : [...state.occurrences]
      for (const [column, value] of this.eqs) rows = rows.filter((row) => row[column] === value)
      for (const [column, values] of this.ins) rows = rows.filter((row) => values.includes(row[column]))
      for (const [column, pattern] of this.likes) {
        const needle = pattern.replace(/%/g, '')
        rows = rows.filter((row) => typeof row[column] === 'string' && (row[column] as string).includes(needle))
      }
      for (const column of this.notNull) rows = rows.filter((row) => row[column] != null)
      if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
      if (this.limitN !== null) rows = rows.slice(0, this.limitN)
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return {
    createClient: () => ({ from: (table: string) => new FakeQuery(table) }),
  }
})

function word(overrides: Row): Row {
  return {
    id: overrides.id,
    strongs_number: overrides.strongs_number,
    lemma: overrides.lemma,
    transliteration: overrides.transliteration,
    phonetic: '',
    definition: overrides.definition ?? '',
    part_of_speech: overrides.part_of_speech ?? 'noun',
    frequency: overrides.frequency ?? 0,
    semantic_domain: [],
    gender: null,
    grammatical_number: null,
    state: null,
    stem: null,
    conjugation: null,
    cognates: [],
    ...overrides,
  }
}

function occurrence(overrides: Row): Row {
  return {
    passage: '',
    book: '',
    chapter: null,
    verse: null,
    word_index: 1,
    form: '',
    morphological_code: null,
    ...overrides,
  }
}

state.words = [
  word({
    id: 'w-h7225',
    strongs_number: 'H7225',
    lemma: 'רֵאשִׁית',
    transliteration: 'reshit',
    definition: 'first: beginning; best',
    frequency: 51,
  }),
  word({
    id: 'w-h8064',
    strongs_number: 'H8064',
    lemma: 'שָׁמַיִם',
    transliteration: 'shamayim',
    definition: 'heavens',
    frequency: 421,
  }),
  word({
    id: 'w-h430',
    strongs_number: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    definition: 'God',
    frequency: 2600,
  }),
  word({
    id: 'w-h1254',
    strongs_number: 'H1254',
    lemma: 'בָּרָא',
    transliteration: 'bara',
    definition: 'to create',
    frequency: 1301,
    part_of_speech: 'verb',
  }),
]

state.occurrences = [
  occurrence({
    id: 'o-gen',
    hebrew_word_id: 'w-h7225',
    passage: 'Genesis 1:1',
    book: 'Genesis',
    chapter: 1,
    verse: 1,
    word_index: 1,
    form: 'בְּ/רֵאשִׁ֖ית',
    morphological_code: 'HR/Ncfsa',
  }),
  occurrence({
    id: 'o-sam',
    hebrew_word_id: 'w-h7225',
    passage: '1 Samuel 2:29',
    book: '1 Samuel',
    chapter: 2,
    verse: 29,
    word_index: 13,
    form: 'מֵ/רֵאשִׁ֛ית',
    morphological_code: 'HR/Ncfsc',
  }),
  occurrence({
    id: 'o-bare',
    hebrew_word_id: 'w-h7225',
    passage: 'Psalms 111:10',
    book: 'Psalms',
    chapter: 111,
    verse: 10,
    word_index: 1,
    form: 'רֵאשִׁ֖ית',
    morphological_code: 'HNcfsa',
  }),
  occurrence({
    id: 'o-heaven',
    hebrew_word_id: 'w-h8064',
    passage: 'Genesis 1:1',
    book: 'Genesis',
    chapter: 1,
    verse: 1,
    word_index: 5,
    form: 'הַ/שָּׁמַ֖יִם',
    morphological_code: 'HTd/Ncmpa',
  }),
]

beforeEach(() => {
  state.reads = []
})

async function search(q: string) {
  const { searchLexiconCatalog } = await import('@/lib/services/lexicon-catalog')
  const result = await searchLexiconCatalog({ language: 'hebrew', q })
  if (result.error) throw new Error(result.error)
  return result.words
}

describe('searchLexiconCatalog transliteration matching', () => {
  it('finds H7225 and shows the fused decomposition for `bereshit`', async () => {
    const [first] = await search('bereshit')
    expect(first.strongsNumber).toBe('H7225')
    expect(first.match).toMatchObject({
      kind: 'prefix',
      queryKey: 'bereshit',
      prefix: { strongsNumber: 'H9003', role: 'preposition', gloss: 'in', ambiguous: false },
      decomposition: { passage: 'Genesis 1:1', form: 'בְּ/רֵאשִׁ֖ית', codesAligned: true },
    })
    expect(first.match?.decomposition?.parts[0]).toMatchObject({
      name: 'preposition',
      strongsNumber: 'H9003',
    })
    expect(first.match?.decomposition?.parts[1]).toMatchObject({
      name: 'lexical core',
      strongsNumber: 'H7225',
    })
  })

  it('accepts the apostrophe form, the pointed form and capitalisation', async () => {
    for (const typed of ["b'reshit", 'bərēšîṯ', 'Bereshit', 'BƏRĒŠÎṮ']) {
      const [first] = await search(typed)
      expect(first?.strongsNumber, typed).toBe('H7225')
      expect(first?.match?.prefix.strongsNumber, typed).toBe('H9003')
    }
  })

  it('still finds the lexical core without the preposition', async () => {
    const [first] = await search('reshit')
    expect(first.strongsNumber).toBe('H7225')
    // A core match needs no decomposition claim.
    expect(first.match).toBeUndefined()
  })

  it('names the article when the query includes it, using the attested form', async () => {
    const [first] = await search('hashamayim')
    expect(first.strongsNumber).toBe('H8064')
    expect(first.match?.prefix).toMatchObject({ strongsNumber: 'H9009', role: 'article', gloss: 'the' })
    expect(first.match?.decomposition?.parts[0]).toMatchObject({
      name: 'article',
      gloss: 'the',
      strongsNumber: 'H9009',
      strongsSource: 'prefix-inventory',
    })
  })

  it('keeps English-text search and Strong’s-number search unchanged', async () => {
    const [gloss] = await search('beginning')
    expect(gloss.strongsNumber).toBe('H7225')
    expect(gloss.match).toBeUndefined()

    const [strongs] = await search('H430')
    expect(strongs.strongsNumber).toBe('H430')
    expect(strongs.match).toBeUndefined()
  })

  it('reads the stored occurrences in one batch per matching entry only', async () => {
    await search('bereshit')
    const occurrenceReads = state.reads.filter((read) => read.table === 'hebrew_occurrences')
    expect(occurrenceReads).toHaveLength(1)
    expect(occurrenceReads[0].like).toBe('%/%')
  })

  it('never leaves a cached catalogue entry carrying one query’s match', async () => {
    const withMatch = await search('bereshit')
    expect(withMatch[0].match).toBeDefined()
    const core = await search('reshit')
    expect(core[0].match).toBeUndefined()
  })

  it('does not invent a hit for an unrelated transliteration', async () => {
    expect(await search('zzzzzz')).toEqual([])
  })
})
