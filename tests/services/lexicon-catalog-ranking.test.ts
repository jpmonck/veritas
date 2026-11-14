import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * End-to-end ranking through the catalogue search path, against a fixture of
 * stored rows shaped like the live corpus. The defect this pins: searching
 * `beginning` returned H251 "brother" first because its entry mentions "the
 * proper names beginning with 'Ah-'", and H7225 only ninth because everything
 * matched the same blob and frequency broke the tie.
 */

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({
  tables: {
    hebrew_words: [] as Row[],
    greek_words: [] as Row[],
    hebrew_occurrences: [] as Row[],
    greek_occurrences: [] as Row[],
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
        rows = rows.filter((row) => typeof row[column] === 'string' && (row[column] as string).includes(needle))
      }
      for (const column of this.notNull) rows = rows.filter((row) => row[column] != null)
      if (this.rangeBounds) rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1)
      if (this.limitN !== null) rows = rows.slice(0, this.limitN)
      return Promise.resolve({ data: rows, error: null }).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: (table: string) => new FakeQuery(table) }) }
})

const DEFINITIONS = {
  h7225: `first: beginning; first: best

: beginning 1) first, beginning, best, chief 1a) beginning 1b) first 1c) chief 1d) choice part
Variants: - H7225G = ⇒ H7225G - H7225H = a Meaning of ⇒ H7225G Strong's Definition: first,firstfruit the Source: [object Object] Usage: beginning, chief(-est), first(-fruits, part, time), principal thing.`,
  h8462: `beginning

1) beginning, first 1a) the first time
Variants: - H8462 = ⇒ H8462 Strong's Definition: commencement Source: [object Object] Usage: begin(-ning), first (time).`,
  h7218: `head; prince; head: leader; head: top; head: first; head: group; head: count

: head 1) head, top, summit, upper part, chief, total, sum, height, front, beginning 1a) head (of man, animals)
Variants: - H7218A = ⇒ H7218A Strong's Definition: head the Source: from an unused root; Usage: band, beginning, captain, chief, company.`,
  h7223: `first; first: previous; first: chief

: first adj 1) first, primary, former 1a) former (of time)
Variants: - H7223G = ⇒ H7223G Strong's Definition: first Source: [object Object] Usage: ancestor, (that were) before(-time), beginning, eldest, first, former (thing), past.`,
  h251: `brother: male-sibling; brother: male-relative; brother: compatriot

: male-sibling 1) brother 1a) brother of same parents 1c) relative, kinship, same tribe
Variants: - H0251G = ⇒ H0251G - H0251H = a Meaning of ⇒ H0251G Strong's Definition: brother a(used in the widest sense) Source: a primitive word; Usage: another, brother(-ly); kindred, like, other. Compare also the proper names beginning with 'Ah-' or 'Ahi-'.`,
  h113: `lord

1) firm, strong, lord, master 1a) lord, master
Variants: - H0113 = ⇒ H0113 Strong's Definition: sovereign,controller Usage: lord, master, owner. Compare also names beginning with 'Adoni-'.`,
  h8064: `heavens

1) heaven, heavens, sky 1a) visible heavens
Variants: - H8064 = ⇒ H8064 Strong's Definition: heaven Source: from an unused root; Usage: air, × astrologer, heaven(-s).`,
}

function word(table: 'hebrew_words' | 'greek_words', overrides: Row): Row {
  return {
    id: overrides.id,
    strongs_number: overrides.strongs_number,
    lemma: overrides.lemma ?? '',
    transliteration: overrides.transliteration ?? '',
    phonetic: overrides.phonetic ?? null,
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
  }
}

state.tables.hebrew_words = [
  word('hebrew_words', { id: 'w-h251', strongs_number: 'H251', lemma: 'אָח', transliteration: 'ach', phonetic: "awkh", definition: DEFINITIONS.h251, frequency: 630 }),
  word('hebrew_words', { id: 'w-h7218', strongs_number: 'H7218', lemma: 'רֹאשׁ', transliteration: 'rosh', phonetic: 'roshe', definition: DEFINITIONS.h7218, frequency: 599 }),
  word('hebrew_words', { id: 'w-h113', strongs_number: 'H113', lemma: 'אָדוֹן', transliteration: 'a.don', phonetic: "aw-done'", definition: DEFINITIONS.h113, frequency: 328 }),
  word('hebrew_words', { id: 'w-h7223', strongs_number: 'H7223', lemma: 'רִאשׁוֹן', transliteration: 'ri.shon', phonetic: "ree-shone'", definition: DEFINITIONS.h7223, frequency: 182 }),
  word('hebrew_words', { id: 'w-h7225', strongs_number: 'H7225', lemma: 'רֵאשִׁית', transliteration: 'reshit', phonetic: null, definition: DEFINITIONS.h7225, frequency: 51 }),
  word('hebrew_words', { id: 'w-h8462', strongs_number: 'H8462', lemma: 'תְּחִלָּה', transliteration: 'te.chil.lah', phonetic: null, definition: DEFINITIONS.h8462, frequency: 22 }),
  word('hebrew_words', { id: 'w-h8064', strongs_number: 'H8064', lemma: 'שָׁמַיִם', transliteration: 'shamayim', phonetic: null, definition: DEFINITIONS.h8064, frequency: 421 }),
  // The bound-prefix inventory: transliteration `h`, no phonetic. It used to
  // "exactly match" every query by sound key.
  word('hebrew_words', { id: 'w-h9008', strongs_number: 'H9008', lemma: '/ה', transliteration: 'h', phonetic: null, definition: '[?]', frequency: 0 }),
  word('hebrew_words', { id: 'w-h9012', strongs_number: 'H9012', lemma: 'ה/', transliteration: 'h', phonetic: null, definition: '[emph.?]', frequency: 0 }),
]

state.tables.greek_words = [
  word('greek_words', { id: 'w-g3056', strongs_number: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: `something said (including the thought); by implication, a topic, also reasoning | KJV: account, cause, communication, doctrine, saying, speech, thing, word, work | Derivation: from G3004 (λέγω);`, frequency: 330 }),
  word('greek_words', { id: 'w-g746', strongs_number: 'G746', lemma: 'ἀρχή', transliteration: 'archē', definition: `(properly abstract) a commencement, or (concretely) chief | KJV: beginning, corner, first (estate), magistrate, power, principle, rule | Derivation: from G756 (ἄρχομαι);`, frequency: 55 }),
  word('greek_words', { id: 'w-g3055', strongs_number: 'G3055', lemma: 'λογισμός', transliteration: 'logismos', definition: `computation, reasoning | KJV: reason, mind | Derivation: from G3049 (λογίζομαι);`, frequency: 2 }),
]

state.tables.hebrew_occurrences = [
  { id: 'o-gen', hebrew_word_id: 'w-h7225', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 1, form: 'בְּ/רֵאשִׁ֖ית', morphological_code: 'HR/Ncfsa' },
  { id: 'o-heaven', hebrew_word_id: 'w-h8064', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 5, form: 'הַ/שָּׁמַ֖יִם', morphological_code: 'HTd/Ncmpa' },
]

beforeEach(() => {
  state.tables.hebrew_occurrences = [
    { id: 'o-gen', hebrew_word_id: 'w-h7225', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 1, form: 'בְּ/רֵאשִׁ֖ית', morphological_code: 'HR/Ncfsa' },
    { id: 'o-heaven', hebrew_word_id: 'w-h8064', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 5, form: 'הַ/שָּׁמַ֖יִם', morphological_code: 'HTd/Ncmpa' },
  ]
})

async function search(q: string, language: 'hebrew' | 'greek' = 'hebrew') {
  const { searchLexiconCatalog } = await import('@/lib/services/lexicon-catalog')
  const result = await searchLexiconCatalog({ language, q, limit: 40 })
  if (result.error) throw new Error(result.error)
  return result.words
}

const numbers = (words: Array<{ strongsNumber: string }>) => words.map((word) => word.strongsNumber)

describe('searchLexiconCatalog relevance ranking', () => {
  it('puts the word that means “beginning” first and the prose mention last', async () => {
    const words = await search('beginning')
    expect(numbers(words)[0]).toBe('H7225')
    // The whole rank order, spelled out: head gloss, then outline, then the
    // KJV/Usage rendering, then entries that merely mention the word.
    expect(numbers(words)).toEqual(['H7225', 'H8462', 'H7218', 'H7223', 'H251', 'H113'])
    expect(words[0].strongsNumber).toBe('H7225')
    expect(numbers(words).indexOf('H251')).toBeGreaterThan(numbers(words).indexOf('H7225'))
  })

  it('keeps the hit set, so a fixed order does not cost a result', async () => {
    // Six of the nine fixture rows mention the word; none may disappear.
    expect(await search('beginning')).toHaveLength(6)
  })

  it('puts the entry whose head gloss is the word above a more frequent word that only lists it in an outline', async () => {
    const words = await search('beginning')
    const head = numbers(words).indexOf('H7225')
    const outline = numbers(words).indexOf('H7218')
    expect(head).toBeLessThan(outline)
  })

  it('is deterministic: identical queries return the same order', async () => {
    const first = await search('beginning')
    const second = await search('beginning')
    expect(numbers(second)).toEqual(numbers(first))
  })

  it('keeps pages disjoint and in order', async () => {
    const { searchLexiconCatalog } = await import('@/lib/services/lexicon-catalog')
    const page = async (offset: number) => {
      const result = await searchLexiconCatalog({ language: 'hebrew', q: 'beginning', offset, limit: 3 })
      return numbers(result.words)
    }
    const [first, second] = [await page(0), await page(3)]
    expect(first).toHaveLength(3)
    expect(first.filter((number) => second.includes(number))).toEqual([])
  })
})

describe('searchLexiconCatalog exact Strong’s numbers', () => {
  it('returns exactly one row for H7225 and appends no phonetic neighbours', async () => {
    const words = await search('H7225')
    expect(numbers(words)).toEqual(['H7225'])
    expect(words[0].match).toBeUndefined()
  })

  it('accepts the lower-case and zero-padded spellings of the same number', async () => {
    expect(numbers(await search('h7225'))).toEqual(['H7225'])
    expect(numbers(await search('H07225'))).toEqual(['H7225'])
  })

  it('returns exactly one row for a Greek number', async () => {
    expect(numbers(await search('G3056', 'greek'))).toEqual(['G3056'])
  })

  it('returns one row for a number that is a bound prefix, not the whole inventory', async () => {
    expect(numbers(await search('H9008'))).toEqual(['H9008'])
  })

  it('returns nothing for a well-formed number no row carries', async () => {
    expect(await search('H99999')).toEqual([])
  })
})

describe('searchLexiconCatalog transliteration parity', () => {
  it('finds H7225 from the fused spellings and names the preposition', async () => {
    for (const typed of ['bereshit', "b'reshit", 'bərēšîṯ', 'Bereshit']) {
      const [first] = await search(typed)
      expect(first?.strongsNumber, typed).toBe('H7225')
      expect(first?.match?.prefix.strongsNumber, typed).toBe('H9003')
    }
  })

  it('still finds the lexical core without the preposition', async () => {
    const [first] = await search('reshit')
    expect(first.strongsNumber).toBe('H7225')
    expect(first.match).toBeUndefined()
  })

  it('names the article when the query includes it', async () => {
    const [first] = await search('hashamayim')
    expect(first.strongsNumber).toBe('H8064')
    expect(first.match?.prefix).toMatchObject({ strongsNumber: 'H9009', role: 'article' })
  })

  it('keeps a one-edit typo working', async () => {
    const [first] = await search('logoz', 'greek')
    expect(first.strongsNumber).toBe('G3056')
  })
})

describe('searchLexiconCatalog Original-script queries', () => {
  it('finds a Hebrew lemma instead of every word with a null phonetic', async () => {
    // Before the empty-key guard this returned all rows ordered by frequency.
    expect(numbers(await search('רֵאשִׁית'))).toEqual(['H7225'])
    expect(numbers(await search('ראשית'))).toEqual(['H7225'])
  })

  it('finds a Greek lemma', async () => {
    expect(numbers(await search('λόγος', 'greek'))).toEqual(['G3056'])
  })

  it('returns nothing rather than lookalikes for a lemma the catalogue lacks', async () => {
    expect(await search('חֲבַקּוּק')).toEqual([])
  })
})
