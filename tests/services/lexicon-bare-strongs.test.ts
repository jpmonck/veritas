import { describe, expect, it, vi } from 'vitest'

import { bareStrongsNumber } from '@/lib/lexicon/query'

/**
 * A bare Strong's numeral is a number lookup, not a word lookup.
 *
 * The defect this pins: typing `430` returned nothing at all. `strongsNumberQuery`
 * required a language letter, so a bare numeral fell through to the fuzzy
 * ranker, where `soundKey('430')` folds the digits away; and the cross-language
 * rule sent a numeral to the selected language only. Strong's counts Hebrew,
 * Greek and Aramaic separately, so `430` genuinely names two words (H430
 * אֱלֹהִים and G430 ἀνέχομαι). The honest answer shows both, each under its own
 * language, and says why — picking one would be the same class of guess the
 * Greek-only default was.
 *
 * The rows below are shaped like the live corpus. `H431` and `G431` are present
 * on purpose: a numeral must be an exact id lookup, never a fuzzy neighbour.
 */

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  tables: {
    hebrew_words: [] as Row[],
    greek_words: [] as Row[],
    aramaic_words: [] as Row[],
    hebrew_occurrences: [] as Row[],
    greek_occurrences: [] as Row[],
    aramaic_occurrences: [] as Row[],
  } as Record<string, Row[]>,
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
      let rows = [...(state.tables[this.table] ?? [])]
      for (const [column, value] of this.eqs) rows = rows.filter((row) => row[column] === value)
      for (const [column, values] of this.ins) rows = rows.filter((row) => values.includes(row[column]))
      for (const [column, pattern] of this.likes) {
        const needle = pattern.replace(/%/g, '')
        rows = rows.filter(
          (row) => typeof row[column] === 'string' && (row[column] as string).includes(needle),
        )
      }
      for (const column of this.notNull) rows = rows.filter((row) => row[column] != null)
      if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
      if (this.limitN !== null) rows = rows.slice(0, this.limitN)
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

function word(table: string, row: Record<string, unknown>): Row {
  return {
    id: `${table}-${row.strongs_number}`,
    transliteration: '',
    phonetic: null,
    definition: '',
    part_of_speech: '',
    frequency: 1,
    semantic_domain: null,
    ...row,
  }
}

state.tables.hebrew_words = [
  word('hebrew_words', { strongs_number: 'H430', lemma: 'אֱלֹהִים', transliteration: 'elohim', definition: 'God', frequency: 2600 }),
  word('hebrew_words', { strongs_number: 'H431', lemma: 'אֱלוֹהַּ', transliteration: 'eloah', definition: 'god', frequency: 57 }),
  word('hebrew_words', { strongs_number: 'H26', lemma: 'אֲבִיגַיִל', transliteration: 'avigayil', definition: 'Abigail', frequency: 17 }),
  word('hebrew_words', { strongs_number: 'H3056', lemma: 'יַהְדַּי', transliteration: 'yahday', definition: 'Jahdai', frequency: 1 }),
  word('hebrew_words', { strongs_number: 'H4430', lemma: 'מֶלֶךְ', transliteration: 'melekh', definition: 'king', frequency: 180 }),
]

state.tables.greek_words = [
  word('greek_words', { strongs_number: 'G430', lemma: 'ἀνέχομαι', transliteration: 'anechomai', definition: 'to endure', frequency: 15 }),
  word('greek_words', { strongs_number: 'G431', lemma: 'ἀνεψιός', transliteration: 'anepsios', definition: 'cousin', frequency: 1 }),
  word('greek_words', { strongs_number: 'G26', lemma: 'ἀγάπη', transliteration: 'agape', definition: 'love', frequency: 116 }),
  word('greek_words', { strongs_number: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: 'word', frequency: 330 }),
  word('greek_words', { strongs_number: 'G4430', lemma: 'πτῶμα', transliteration: 'ptoma', definition: 'a corpse', frequency: 4 }),
]

// Aramaic rows are filed under the Hebrew numbering, so `4430` reaches this
// one through the Aramaic lookup and through Hebrew — two entries, one number.
state.tables.aramaic_words = [
  word('aramaic_words', { strongs_number: 'H4430', lemma: 'מֶלֶךְ', transliteration: 'melekh', definition: 'king', frequency: 180 }),
]

async function across(q: string, preferred: 'greek' | 'hebrew' | 'aramaic' | 'latin' = 'greek') {
  const { searchLexiconAcrossLanguages } = await import('@/lib/services/lexicon-cross-language')
  return searchLexiconAcrossLanguages({ preferred, q, limit: 5 })
}

function found(outcome: Awaited<ReturnType<typeof across>>) {
  return outcome.groups
    .filter((group) => group.words.length > 0)
    .map((group) => ({
      language: group.language,
      ids: group.words.map((word) => word.strongsNumber),
    }))
}

describe('bareStrongsNumber', () => {
  it('accepts one to five digits and canonicalises leading zeros', () => {
    expect(bareStrongsNumber('430')).toBe('430')
    expect(bareStrongsNumber('26')).toBe('26')
    expect(bareStrongsNumber(' 3056 ')).toBe('3056')
    expect(bareStrongsNumber('11326')).toBe('11326')
    expect(bareStrongsNumber('99999')).toBe('99999')
    expect(bareStrongsNumber('0430')).toBe('430')
  })

  it('leaves a lettered number to strongsNumberQuery', () => {
    expect(bareStrongsNumber('H430')).toBeNull()
    expect(bareStrongsNumber('G26')).toBeNull()
    expect(bareStrongsNumber('A4430')).toBeNull()
    expect(bareStrongsNumber('L11326')).toBeNull()
  })

  it('refuses a word, a phrase, punctuation and a sixth digit', () => {
    expect(bareStrongsNumber('hesed')).toBeNull()
    expect(bareStrongsNumber('strongs 430')).toBeNull()
    expect(bareStrongsNumber('43 0')).toBeNull()
    expect(bareStrongsNumber('4-30')).toBeNull()
    expect(bareStrongsNumber('430000')).toBeNull()
    expect(bareStrongsNumber('')).toBeNull()
  })
})

describe('the languages a bare numeral is read in', () => {
  it('reads every numbered corpus and never Latin', async () => {
    const { candidateSearchLanguages } = await import('@/lib/services/lexicon-cross-language')
    expect(candidateSearchLanguages('greek', '430')).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(candidateSearchLanguages('hebrew', '430')).toEqual(['hebrew', 'greek', 'aramaic'])
    // Latin has no Strong's numbers. Selecting it does not add it to a numeral
    // read, and does not lead the read either.
    expect(candidateSearchLanguages('latin', '430')).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(candidateSearchLanguages('greek', '430')).not.toContain('latin')
  })
})

describe('a numeral returns every word it names, one per numbering', () => {
  it('430 returns H430 and G430, selected language first', async () => {
    const outcome = await across('430')
    expect(outcome.searched).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(found(outcome)).toEqual([
      { language: 'greek', ids: ['G430'] },
      { language: 'hebrew', ids: ['H430'] },
    ])
    expect(outcome.crossLanguage).toBe(true)
    expect(outcome.failed).toEqual([])
    expect(outcome.error).toBeUndefined()
  })

  it('430 never returns a fuzzy neighbour', async () => {
    const ids = (await across('430')).groups.flatMap((group) =>
      group.words.map((word) => word.strongsNumber),
    )
    expect(ids).toEqual(['G430', 'H430'])
    expect(ids).not.toContain('H431')
    expect(ids).not.toContain('G431')
  })

  it('26 and 3056 each name a Greek and a Hebrew word', async () => {
    expect(found(await across('26'))).toEqual([
      { language: 'greek', ids: ['G26'] },
      { language: 'hebrew', ids: ['H26'] },
    ])
    expect(found(await across('3056'))).toEqual([
      { language: 'greek', ids: ['G3056'] },
      { language: 'hebrew', ids: ['H3056'] },
    ])
  })

  it('4430 collides in three numberings, and all three are returned', async () => {
    const outcome = await across('4430')
    expect(found(outcome)).toEqual([
      { language: 'greek', ids: ['G4430'] },
      { language: 'hebrew', ids: ['H4430'] },
      { language: 'aramaic', ids: ['H4430'] },
    ])
    // The Aramaic row links its own address; the Hebrew row the plain one.
    expect(outcome.groups.find((group) => group.language === 'aramaic')!.words[0].language).toBe(
      'aramaic',
    )
  })

  it('a number no row carries is an empty miss naming the languages read', async () => {
    const outcome = await across('99999')
    expect(found(outcome)).toEqual([])
    expect(outcome.searched).toEqual(['greek', 'hebrew', 'aramaic'])
    expect(outcome.failed).toEqual([])
    expect(outcome.error).toBeUndefined()
  })

  it('does not reach the Latin corpus even when L11326 exists', async () => {
    // `11326` is the numeral of the Latin form `laudem`, but Latin has no
    // Strong's numbers, so the numeral names nothing.
    const outcome = await across('11326', 'latin')
    expect(found(outcome)).toEqual([])
    expect(outcome.searched).not.toContain('latin')
  })
})

describe('the lettered path and the multi-word gate are unchanged', () => {
  it('H430 still names only the Hebrew row', async () => {
    const outcome = await across('H430')
    expect(found(outcome)).toEqual([{ language: 'hebrew', ids: ['H430'] }])
    expect(outcome.groups.flatMap((group) => group.words.map((word) => word.strongsNumber))).not.toContain(
      'G430',
    )
  })

  it('a phrase is not a numeral and does not return the number', async () => {
    const { isSingleWordQuery } = await import('@/lib/lexicon/query')
    expect(isSingleWordQuery('strongs 430')).toBe(false)
    expect(found(await across('strongs 430'))).toEqual([])
  })
})

describe('the API surfaces', () => {
  it('GET /api/lexicon serves both words for q=430, grouped by language', async () => {
    const { NextRequest } = await import('next/server')
    const { GET } = await import('@/app/api/lexicon/route')
    const response = await GET(new NextRequest('http://localhost/api/lexicon?q=430'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.words.map((word: { strongsNumber: string }) => word.strongsNumber)).toEqual(['G430'])
    expect(body.searched).toEqual(['greek', 'hebrew', 'aramaic'])
    const groups = body.groups as Array<{ language: string; words: Array<{ strongsNumber: string }> }>
    expect(groups.find((group) => group.language === 'hebrew')!.words[0].strongsNumber).toBe('H430')
  })

  it('GET /api/lexicon/word keeps both matches for 430 and all three for 4430', async () => {
    const { NextRequest } = await import('next/server')
    const { GET } = await import('@/app/api/lexicon/word/route')

    const two = await (await GET(new NextRequest('http://localhost/api/lexicon/word?q=430'))).json()
    expect(two.matches.map((match: { strongsNumber: string }) => match.strongsNumber)).toEqual([
      'G430',
      'H430',
    ])

    const three = await (await GET(new NextRequest('http://localhost/api/lexicon/word?q=4430'))).json()
    expect(
      three.matches.map((match: { strongsNumber: string; language: string }) => [
        match.language,
        match.strongsNumber,
      ]),
    ).toEqual([
      ['greek', 'G4430'],
      ['hebrew', 'H4430'],
      ['aramaic', 'H4430'],
    ])
  })
})
