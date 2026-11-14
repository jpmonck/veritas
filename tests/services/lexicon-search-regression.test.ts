import { beforeEach, describe, expect, it, vi } from 'vitest'
import corpus from '../fixtures/lexicon-search-corpus.json'
import type { RankableEntry } from '@/lib/services/lexicon-ranking'

/**
 * The canonical guard for lexicon search.
 *
 * Every round of ranking fixes so far has repaired the reported queries and
 * broken something adjacent, because each round tested only its own defect.
 * This file is the single table those rounds were missing: one row per query
 * that has ever been fixed, with the entry it must return and the exact
 * position it must occupy. It is not a benchmark of what the ranking "roughly"
 * does — a row that moves by one place fails.
 *
 * The corpus in `tests/fixtures/lexicon-search-corpus.json` is copied verbatim
 * from the live catalogue (`hebrew_words`, `greek_words`, the attested
 * `hebrew_occurrences` forms) for the entries these queries can reach. Because
 * the fixture holds every row that outranks each expected entry, the position
 * asserted here is the position production returns. The numbers in
 * `capturedPositions` were recorded at capture time and are not read by the
 * assertions; they are there so a future reader can tell when the fixture
 * drifts from the live corpus.
 *
 * Why a table and not one `it` per query: a single failing row names the query
 * and both positions, and adding a case is one line. The additional describes
 * below pin the structural invariants that a position table cannot express —
 * which entries must be absent, and that no decomposition is ever ranked above
 * an exact whole-form match.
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

function loadCorpus(): void {
  state.tables.hebrew_words = corpus.hebrew_words as Row[]
  state.tables.greek_words = corpus.greek_words as Row[]
  state.tables.hebrew_occurrences = corpus.hebrew_occurrences as Row[]
  state.tables.greek_occurrences = []
  state.tables.aramaic_words = []
  state.tables.aramaic_occurrences = []
}

beforeEach(loadCorpus)

async function search(language: 'hebrew' | 'greek', q: string, limit = 80) {
  const { searchLexiconCatalog } = await import('@/lib/services/lexicon-catalog')
  const result = await searchLexiconCatalog({ language, q, limit })
  if (result.error) throw new Error(result.error)
  return result.words
}

const numbers = (words: Array<{ strongsNumber: string }>) => words.map((word) => word.strongsNumber)

interface PinnedCase {
  language: 'hebrew' | 'greek'
  query: string
  /** The entry the reader is after. */
  entry: string
  /** Exact 1-based position in the full result list. */
  position: number
  /** What defect this row pins, in the round it was fixed. */
  note: string
}

/**
 * Every query fixed in rounds dd14418, 7db165f, f645038 and this one. Keep it
 * append-only: a row may be re-positioned only when the ranking genuinely
 * improves, never deleted to make a change pass.
 */
const PINNED: readonly PinnedCase[] = [
  // --- dd14418: rank a hit by which part of the entry it matched ---
  { language: 'hebrew', query: 'beginning', entry: 'H7225', position: 1, note: 'head gloss, not “the proper names beginning with Ah-”' },
  { language: 'hebrew', query: 'light', entry: 'H216', position: 1, note: 'head gloss, not a prose mention' },
  { language: 'hebrew', query: 'father', entry: 'H1', position: 1, note: 'head gloss; H29 quotes “his father”' },
  { language: 'hebrew', query: 'sin', entry: 'H2403', position: 1, note: 'H5514 Sinai is a mention' },
  { language: 'hebrew', query: 'son', entry: 'H1121', position: 1, note: 'H6629 tson is a sound coincidence' },
  { language: 'hebrew', query: 'day', entry: 'H3117', position: 1, note: 'beat its own transliteration homograph H1767' },
  { language: 'hebrew', query: 'covenant', entry: 'H1285', position: 1, note: 'H3068 mentions the covenant in its head line' },
  { language: 'hebrew', query: 'law', entry: 'H8451', position: 5, note: 'H1881/H1882 gloss law; H5674/H4941 carry it in their outlines' },
  { language: 'hebrew', query: 'earth', entry: 'H776', position: 4, note: 'head is “land”; earth is in the outline' },
  { language: 'hebrew', query: 'create', entry: 'H1254', position: 2, note: 'H1254 stores “to create”; another entry leads' },
  { language: 'hebrew', query: 'love', entry: 'H157', position: 3, note: 'documented: the head gloss “love” of H157 is not the only one' },
  { language: 'hebrew', query: 'mercy', entry: 'H2617', position: 1, note: 'head gloss list' },
  { language: 'hebrew', query: 'peace', entry: 'H7965', position: 1, note: 'head gloss list' },

  // --- 7db165f: a prefix of a sound key is not the spelling of the word ---
  { language: 'hebrew', query: 'law', entry: 'H8451', position: 5, note: 'H3898 law-kham no longer leads' },

  // --- f645038 / 9dde0fd: exact spelling at any length; attested composition ---
  { language: 'hebrew', query: 'ben', entry: 'H1121', position: 1, note: 'exact spelling, not [Ben]jaminite' },
  { language: 'hebrew', query: 'bat', entry: 'H1323', position: 1, note: 'exact spelling, not the animal H5847' },
  { language: 'hebrew', query: 'lev', entry: 'H3820', position: 1, note: 'short exact spelling' },
  { language: 'hebrew', query: 'dam', entry: 'H1818', position: 1, note: 'short exact spelling' },
  { language: 'hebrew', query: 'bara', entry: 'H1254', position: 1, note: 'H772 b+ara is three parts, so unattested' },
  { language: 'hebrew', query: 'bar', entry: 'H1247', position: 3, note: 'exact spelling; attested H6144 composition below it' },
  { language: 'hebrew', query: 'kol', entry: 'H3605', position: 1, note: 'exact spelling' },
  { language: 'hebrew', query: 'yam', entry: 'H3220', position: 1, note: 'exact spelling' },
  { language: 'hebrew', query: 'etz', entry: 'H6086', position: 1, note: 'stored ets, one letter away' },
  { language: 'hebrew', query: 'chesed', entry: 'H2617', position: 1, note: 'sound-key spelling of hesed' },
  { language: 'hebrew', query: 'torah', entry: 'H8451', position: 1, note: 'exact spelling of to.rah' },
  { language: 'hebrew', query: 'shalom', entry: 'H7965', position: 1, note: 'exact spelling of sha.lom' },
  { language: 'hebrew', query: 'elohim', entry: 'H430', position: 1, note: 'exact spelling' },
  { language: 'hebrew', query: 'yom', entry: 'H3117', position: 1, note: 'exact spelling' },
  { language: 'hebrew', query: 'reshit', entry: 'H7225', position: 1, note: 'lexical core without a prefix' },
  { language: 'hebrew', query: 'bereshit', entry: 'H7225', position: 1, note: 'fused form, attested at Genesis 1:1' },
  { language: 'hebrew', query: "b'reshit", entry: 'H7225', position: 1, note: 'apostrophe spelling of the same token' },
  { language: 'hebrew', query: 'bərēšîṯ', entry: 'H7225', position: 1, note: 'pointed transliteration of the same token' },
  { language: 'hebrew', query: 'Bereshit', entry: 'H7225', position: 1, note: 'capitalised spelling of the same token' },
  { language: 'hebrew', query: 'hashamayim', entry: 'H8064', position: 1, note: 'article + core, attested at Genesis 1:1' },
  { language: 'hebrew', query: 'H7225', entry: 'H7225', position: 1, note: 'the number itself' },
  { language: 'hebrew', query: 'H430', entry: 'H430', position: 1, note: 'the number itself' },
  { language: 'hebrew', query: 'H1254', entry: 'H1254', position: 1, note: 'the number itself' },
  { language: 'greek', query: 'logos', entry: 'G3056', position: 1, note: 'exact transliteration' },
  { language: 'greek', query: 'agape', entry: 'G26', position: 1, note: 'exact transliteration' },
  { language: 'greek', query: 'charis', entry: 'G5485', position: 1, note: 'accented transliteration' },
  { language: 'greek', query: 'λόγος', entry: 'G3056', position: 1, note: 'lemma in its own script' },
  { language: 'greek', query: 'logoz', entry: 'G3056', position: 1, note: 'one-edit typo' },
  { language: 'greek', query: 'G3056', entry: 'G3056', position: 1, note: 'the number itself' },

  // --- this round, Greek: the KJV/Usage rendering list is the gloss list ---
  { language: 'greek', query: 'god', entry: 'G2316', position: 1, note: 'theos renders “God”; head prose mentions it in passing' },
  { language: 'greek', query: 'light', entry: 'G5457', position: 2, note: 'phos renders “light”; G1645 elaphros glosses “light (in weight)” and keeps the leading-gloss band' },
  { language: 'greek', query: 'christ', entry: 'G5547', position: 1, note: 'Christos is the rendering, not prose' },
  { language: 'greek', query: 'fear', entry: 'G5401', position: 3, note: 'phobos ranks behind G5399 phobeo (“fear”, 95) and the one-word head G6015 deos (“fear”)' },
  { language: 'greek', query: 'word', entry: 'G3056', position: 1, note: 'logos renders “word”; “bring word” is a phrase, not a gloss' },
  { language: 'greek', query: 'holy', entry: 'G40', position: 1, note: 'hagios renders “holy”' },
  { language: 'greek', query: 'faith', entry: 'G4102', position: 1, note: 'pistis renders “faith”' },
  { language: 'greek', query: 'grace', entry: 'G5485', position: 1, note: 'charis renders “grace”' },
  { language: 'greek', query: 'love', entry: 'G26', position: 1, note: 'agape opens with the bare gloss “love”, above the KJV item in thelo’s long list' },
  { language: 'greek', query: 'life', entry: 'G2222', position: 1, note: 'zoe opens with the bare gloss “life”, above pneuma’s KJV mention' },

  // --- this round, Hebrew: contracted article/preposition spellings ---
  { language: 'hebrew', query: "ha'aretz", entry: 'H776', position: 1, note: 'tz spelling of the core, article attested' },
  { language: 'hebrew', query: 'haeretz', entry: 'H776', position: 1, note: 'same token without the apostrophe' },
  { language: 'hebrew', query: "ba'aretz", entry: 'H776', position: 1, note: 'contracted ba + article' },
  { language: 'hebrew', query: "la'aretz", entry: 'H776', position: 1, note: 'contracted la + article' },
  { language: 'hebrew', query: "veha'aretz", entry: 'H776', position: 1, note: 'two-part prefix chain ve + article' },
  { language: 'hebrew', query: "meha'aretz", entry: 'H776', position: 1, note: 'two-part prefix chain me + article' },
  { language: 'hebrew', query: 'batorah', entry: 'H8451', position: 1, note: 'contracted ba + torah' },
  { language: 'hebrew', query: 'latorah', entry: 'H8451', position: 1, note: 'contracted la + torah' },
  { language: 'hebrew', query: 'lishlom', entry: 'H7965', position: 1, note: 'li + elided core vowel (shlom)' },
  { language: 'hebrew', query: 'leyhudah', entry: 'H3063', position: 1, note: 'le + elided core vowel (yhudah)' },
  { language: 'hebrew', query: 'halayla', entry: 'H3915', position: 1, note: 'article + layla' },
  { language: 'hebrew', query: 'bashabbat', entry: 'H7676', position: 1, note: 'contracted ba + shabbat' },
  { language: 'hebrew', query: "ha'adam", entry: 'H120', position: 1, note: 'article + adam; a vowel sequence is not a doubled consonant' },

  // --- this round, Hebrew: transliteration-convention homographs ---
  { language: 'hebrew', query: 'av', entry: 'H1', position: 1, note: 'bet/vet: ab and av are one letter; frequency decides' },
  { language: 'hebrew', query: 'chayim', entry: 'H2416', position: 1, note: 'plural of the stored singular chay' },
  { language: 'hebrew', query: 'melech', entry: 'H4428', position: 1, note: 'kaf: melech and melek are one letter' },
  { language: 'hebrew', query: 'chava', entry: 'H2332', position: 7, note: 'three entries share the spelling; the more frequent ones lead honestly' },
  { language: 'hebrew', query: 'mitzvah', entry: 'H4687', position: 1, note: 'tsadi: tz and ts are one letter (mitsvah)' },
  { language: 'hebrew', query: 'ruach', entry: 'H7307', position: 1, note: 'final chet written ch; word-final kh/ch folds to k' },
  { language: 'hebrew', query: 'koach', entry: 'H3581', position: 1, note: 'same final-chet convention' },
  { language: 'hebrew', query: 'derech', entry: 'H1870', position: 1, note: 'final kaf written ch; the fold reaches the stored derek' },
  { language: 'hebrew', query: 'mashiach', entry: 'H4899', position: 1, note: 'final chet written ch' },
  { language: 'hebrew', query: 'noach', entry: 'H5146', position: 1, note: 'final chet written ch' },

  // --- round 6, Greek: the reader types the case ending the corpus cites ---
  // The corpus stores the lemma (`theos`, `patēr`); a reader meets `theou`,
  // `patros` in the text. These are the documented case endings of *this*
  // lemma, generated from the entry and matched exactly (see
  // `lib/services/greek-inflection.ts`) — never a fuzzy `the*` sweep.
  { language: 'greek', query: 'theou', entry: 'G2316', position: 1, note: 'genitive of theos (-ou)' },
  { language: 'greek', query: 'christou', entry: 'G5547', position: 1, note: 'genitive of Christos (-ou)' },
  { language: 'greek', query: 'kyriou', entry: 'G2962', position: 1, note: 'genitive of kyrios (-ou)' },
  { language: 'greek', query: 'patros', entry: 'G3962', position: 1, note: 'genitive of patēr (-ros)' },
  { language: 'greek', query: 'iesou', entry: 'G2424', position: 1, note: 'genitive of Iēsous (-ou)' },
  { language: 'greek', query: 'logou', entry: 'G3056', position: 1, note: 'genitive of logos (-ou)' },
  { language: 'greek', query: 'pisteos', entry: 'G4102', position: 1, note: 'genitive of pistis (-eōs)' },
  { language: 'greek', query: 'charitos', entry: 'G5485', position: 1, note: 'genitive of charis (-itos)' },
  { language: 'greek', query: 'somatos', entry: 'G4983', position: 1, note: 'genitive of sōma (-matos)' },
  { language: 'greek', query: 'geneos', entry: 'G1085', position: 1, note: 'genitive of genos (-eos)' },
  { language: 'greek', query: 'teleos', entry: 'G5056', position: 1, note: 'genitive of telos (-eos)' },
  { language: 'greek', query: 'pneumatos', entry: 'G4151', position: 1, note: 'genitive of pneuma (-matos)' },
  { language: 'greek', query: 'anthropou', entry: 'G444', position: 1, note: 'genitive of anthrōpos (-ou)' },
  { language: 'greek', query: 'doulou', entry: 'G1401', position: 1, note: 'genitive of doulos (-ou)' },
  { language: 'greek', query: 'truth', entry: 'G225', position: 1, note: 'alētheia opens with the bare gloss' },
  { language: 'greek', query: 'day', entry: 'G2250', position: 1, note: 'hēmera opens with the bare gloss' },
  { language: 'greek', query: 'spirit', entry: 'G4151', position: 1, note: 'pneuma renders spirit' },

  // --- round 6, Hebrew: the construct / elided spelling of a core ---
  // The lexicon stores the absolute singular; a reader meets the construct
  // (`brit`, `bnei`, `kvod`, `dvar`) and types it. Generated from the entry's
  // own core keys (`hebrewCoreAliasKeys`), matched exactly, and reporting no
  // bound morpheme because the reader typed no prefix.
  { language: 'hebrew', query: 'brit', entry: 'H1285', position: 1, note: 'elided core of berit (berit → brit)' },
  { language: 'hebrew', query: 'bnei', entry: 'H1121', position: 1, note: 'construct plural of ben (ben → bnei)' },
  { language: 'hebrew', query: 'kvod', entry: 'H3519', position: 1, note: 'elided core of kavod (kavod → kvod)' },
  { language: 'hebrew', query: 'dvar', entry: 'H1697', position: 1, note: 'elided core of davar (davar → dvar)' },
  { language: 'hebrew', query: 'devar', entry: 'H1697', position: 2, note: 'pausal a/e of davar; H3810 stores the phrase “lo devar”' },
  { language: 'hebrew', query: 'shnei', entry: 'H8147', position: 1, note: 'construct of shnayim (shnayim → shnei)' },
  { language: 'hebrew', query: 'torat', entry: 'H8451', position: 1, note: 'construct of torah' },
  { language: 'hebrew', query: 'beit', entry: 'H1004', position: 1, note: 'construct spelling of bayit' },

  // --- round 7, Hebrew: the plural of a feminine / final-a noun ---
  // The corpus stores the singular (`suk.kah`, `sha.vu.a`); the reader meets
  // the plural (סֻכּוֹת, שָׁבוּעוֹת). The ending is attached to the entry's
  // canonical key only (`hebrewPluralSpellings`), never to a literal or pausal
  // fallback — that fallback is how הֶאָח “Aha!” once answered `ha'achot`.
  { language: 'hebrew', query: 'sukkot', entry: 'H5521', position: 1, note: 'plural of sukkah (-a → -ot), above the literal place-name H5523' },
  { language: 'hebrew', query: 'shavuot', entry: 'H7620', position: 1, note: 'plural of shavua (-a → -ot)' },
] as const

describe('lexicon search: the canonical position table', () => {
  for (const item of PINNED) {
    it(`${item.language} ${JSON.stringify(item.query)} -> ${item.entry} #${item.position} (${item.note})`, async () => {
      const words = await search(item.language, item.query)
      const position = words.findIndex((word) => word.strongsNumber === item.entry)
      expect(
        position,
        `${item.entry} is absent from ${words.length} rows: ${numbers(words).slice(0, 12).join(', ')}`,
      ).toBe(item.position - 1)
    })
  }
})

describe('lexicon search: entries that must not surface', () => {
  it('does not compose b + ara onto H772 or H690', async () => {
    const hits = numbers(await search('hebrew', 'bara'))
    expect(hits).not.toContain('H772')
    expect(hits).not.toContain('H690')
  })

  it('does not reach the bracketed names from ben, or a prefix split from bat', async () => {
    const ben = numbers(await search('hebrew', 'ben'))
    expect(ben).not.toContain('H3228')
    expect(ben).not.toContain('H3225')
    expect(numbers(await search('hebrew', 'bat'))).not.toContain('H852')
    expect(numbers(await search('hebrew', 'bar'))).not.toContain('H6145')
  })

  it('returns nothing for nonsense', async () => {
    expect(await search('hebrew', 'zzzzz')).toEqual([])
    expect(await search('hebrew', 'qqq')).toEqual([])
    expect(await search('greek', 'zzzzz')).toEqual([])
    expect(await search('greek', 'qqq')).toEqual([])
  })
})

describe('lexicon search: an exact Strong’s number names exactly one row', () => {
  for (const [language, query] of [
    ['hebrew', 'H7225'],
    ['hebrew', 'h7225'],
    ['hebrew', 'H9008'],
    ['greek', 'G3056'],
  ] as const) {
    it(`${language} ${query}`, async () => {
      expect(numbers(await search(language, query))).toHaveLength(1)
    })
  }
})

describe('lexicon search: fused spellings keep their attested decomposition', () => {
  it('finds H7225 from every spelling of bereshit and names H9003 from Genesis 1:1', async () => {
    for (const typed of ['bereshit', "b'reshit", 'bərēšîṯ', 'Bereshit']) {
      const words = await search('hebrew', typed)
      expect(words[0]?.strongsNumber, typed).toBe('H7225')
      expect(words[0]?.match?.prefix.strongsNumber, typed).toBe('H9003')
      expect(words[0]?.match?.decomposition?.passage, typed).toBe('Genesis 1:1')
    }
  })

  it('leaves the lexical core alone when the reader did not type the prefix', async () => {
    const [first] = await search('hebrew', 'reshit')
    expect(first.strongsNumber).toBe('H7225')
    expect(first.match).toBeUndefined()
  })

  it('names the article H9009 for hashamayim', async () => {
    const [first] = await search('hebrew', 'hashamayim')
    expect(first.strongsNumber).toBe('H8064')
    expect(first.match?.prefix.strongsNumber).toBe('H9009')
    expect(first.match?.decomposition?.passage).toBeTruthy()
  })
})

describe('lexicon search: a contracted spelling cites only morphemes the form carries', () => {
  const contracted: ReadonlyArray<[string, string, string]> = [
    ["ba'aretz", 'H776', 'H9003'],
    ["la'aretz", 'H776', 'H9005'],
    ["veha'aretz", 'H776', 'H9009'],
    ["meha'aretz", 'H776', 'H9009'],
    ['batorah', 'H8451', 'H9003'],
    ['latorah', 'H8451', 'H9005'],
    ['lishlom', 'H7965', 'H9005'],
    ['bashabbat', 'H7676', 'H9003'],
  ]

  for (const [query, entry, morpheme] of contracted) {
    it(`${query}: ${entry} is reached through ${morpheme}, which the cited form contains`, async () => {
      const [first] = await search('hebrew', query)
      expect(first.strongsNumber).toBe(entry)
      expect(first.match?.kind).toBe('prefix')
      expect(first.match?.prefix.strongsNumber).toBe(morpheme)
      const decomposition = first.match?.decomposition
      expect(decomposition?.passage, `${query} cites no passage`).toBeTruthy()
      const parts = decomposition?.parts ?? []
      expect(
        parts.map((part) => part.strongsNumber),
        `${query} names a morpheme the cited form does not carry`,
      ).toContain(morpheme)
      expect(parts.map((part) => part.strongsNumber)).toContain(entry)
    })
  }
})

describe('lexicon search: a card never cites the stored numbering as the reader’s', () => {
  it('cites Nehemiah 10:31, not the stored 10:32, for bashabbat', async () => {
    const [first] = await search('hebrew', 'bashabbat')
    expect(first.strongsNumber).toBe('H7676')
    const decomposition = first.match?.decomposition
    expect(decomposition?.passage).toBe('Nehemiah 10:31')
    // The stored coordinate is MT 10:32. English Nehemiah 10:32 is the
    // temple-tax verse and does not contain שַׁבָּת; 10:31 is the Sabbath verse.
    expect(decomposition?.passage).not.toBe('Nehemiah 10:32')
  })
})

describe('lexicon search: a plural ending never claims a different lemma', () => {
  it('does not answer “the sisters” with הֶאָח “Aha!”', async () => {
    const words = await search('hebrew', "ha'achot")
    const { rankLexiconEntry, LEXICON_RANK } = await import('@/lib/services/lexicon-ranking')
    const aha = words.find((word) => word.strongsNumber === 'H1889')
    // The defect: the pausal fold of `he.ach` is `haach`, and the plural `-ot`
    // turned it into the query. It is not a spelling of “Aha!” at any band.
    expect(aha, 'H1889 was reached from ha’achot').toBeUndefined()
    const word = {
      strongsNumber: 'H1889',
      lemma: 'הֶאָח',
      transliteration: 'he.ach',
      phonetic: "heh-awkh'",
      definition: 'Aha!',
      frequency: 12,
    }
    expect(rankLexiconEntry(word, "ha'achot").tier).toBe(LEXICON_RANK.none)
    // The sister is still reachable by her own spelling.
    expect(numbers(await search('hebrew', 'achot'))[0]).toBe('H269')
    // And no article + אחות token exists in the MT, so H269 is not invented.
    expect(numbers(words)).not.toContain('H269')
  })

  it('keeps the plural of the canonical key (chayim, mitsvot, torot)', async () => {
    expect(numbers(await search('hebrew', 'chayim'))[0]).toBe('H2416')
    expect(numbers(await search('hebrew', 'mitsvot'))[0]).toBe('H4687')
    expect(numbers(await search('hebrew', 'torot'))[0]).toBe('H8451')
    expect(numbers(await search('hebrew', 'sukkot'))[0]).toBe('H5521')
    expect(numbers(await search('hebrew', 'shavuot'))[0]).toBe('H7620')
  })
})

describe('lexicon search: a convention alias never outranks a literal spelling', () => {
  it('puts the literal spelling at or above the alias of a letter ambiguity', async () => {
    const { rankLexiconEntry, LEXICON_RANK } = await import('@/lib/services/lexicon-ranking')
    const literal = {
      strongsNumber: 'H9997',
      lemma: 'לֵב',
      transliteration: 'lev',
      phonetic: '',
      definition: 'heart',
      frequency: 10,
    }
    const alias = {
      strongsNumber: 'H9998',
      lemma: 'לֵב',
      transliteration: 'leb',
      phonetic: '',
      definition: 'heart',
      frequency: 10,
    }
    expect(rankLexiconEntry(literal, 'lev').tier).toBeLessThan(LEXICON_RANK.prefixed)
    expect(rankLexiconEntry(alias, 'lev').alias).toBe(true)
    expect(rankLexiconEntry(literal, 'lev').tier).toBeLessThanOrEqual(rankLexiconEntry(alias, 'lev').tier)
  })
})

describe('lexicon search: no decomposition outranks an exact whole-form match', () => {
  const exact: ReadonlyArray<[string, string]> = [
    ['ben', 'H1121'],
    ['bat', 'H1323'],
    ['lev', 'H3820'],
    ['dam', 'H1818'],
    ['bar', 'H1247'],
    ['bara', 'H1254'],
  ]

  for (const [query, entry] of exact) {
    if (!entry) continue
    it(`${query}: ${entry} beats every prefixed reading`, async () => {
      const words = await search('hebrew', query)
      const index = words.findIndex((word) => word.strongsNumber === entry)
      expect(index).toBeGreaterThanOrEqual(0)
      for (const [position, word] of words.entries()) {
        if (!word.match) continue
        expect(position, `${word.strongsNumber} is a decomposition`).toBeGreaterThan(index)
      }
    })
  }
})

/**
 * The Greek ordering is structural, not positional, so it is asserted on the
 * scorer directly with the corpus's own rows. A position table would only say
 * where an entry landed in one fixture; these say *why* an entry outranks
 * another, which is what a later round must not silently invert.
 */
describe('lexicon search: Greek glosses are read from the field that carries them', () => {
  async function rank(entry: RankableEntry, query: string) {
    const { rankLexiconEntry } = await import('@/lib/services/lexicon-ranking')
    return rankLexiconEntry(entry, query)
  }

  const greek = (
    strongsNumber: string,
    transliteration: string,
    frequency: number,
    definition: string,
  ) => ({ strongsNumber, lemma: 'λ', transliteration, phonetic: '', definition, frequency })

  it('ranks an exact rendering-list item above a paraphrase mention of the word', async () => {
    // G2316 has no “God” in its head at all; the word is in the KJV list.
    const theos = greek(
      'G2316',
      'theos',
      1317,
      'figuratively, a magistrate; by Hebraism, very | KJV: X exceeding, God, god(-ly, -ward) | Derivation: of uncertain affinity; a deity, especially (with G3588 (ὁ)) the supreme Divinity;',
    )
    // G4151 mentions “God” mid-sentence in its head prose.
    const pneuma = greek(
      'G4151',
      'pneuma',
      379,
      'a current of air, i.e. breath (blast) or a breeze; by analogy or figuratively, a spirit, i.e. (human) the rational soul, (by implication) vital principle, mental disposition, etc., or (superhuman) an angel, demon, or (divine) God, Christ’s spirit, the Holy Spirit | KJV: ghost, life, spirit(-ual, -ually), mind | Derivation: from G4154 (πνέω);',
    )
    expect((await rank(theos, 'god')).tier).toBeLessThan((await rank(pneuma, 'god')).tier)
  })

  it('keeps a leading bare gloss above the rendering list (love, fire, life)', async () => {
    const agape = greek('G26', 'agape', 116, 'love, i.e. affection or benevolence; specially (plural) a love-feast | KJV: (feast of) charity(-ably), dear, love | Derivation: from G25 (ἀγαπάω);')
    const thelo = greek('G2309', 'thelō', 208, 'to determine (as an active option from subjective impulse), i.e. choose or prefer; by implication, to wish | KJV: desire, be disposed (forward), intend, list, love, mean, please, have rather, (be) will (have, -ling, - ling(-ly)) | Derivation: apparently strengthened from the alternate form of G138 (αἱρέομαι);')
    expect((await rank(agape, 'love')).tier).toBeLessThan((await rank(thelo, 'love')).tier)

    const pur = greek('G4442', 'pur', 71, '"fire" (literally or figuratively, specially, lightning) | KJV: fiery, fire | Derivation: a primary word;')
    const phos = greek('G5457', 'phōs', 73, 'compare G5316 (φαίνω), G5346 (φημί)); luminousness (in the widest application, natural or artificial, abstract or concrete, literal or figurative) | KJV: fire, light | Derivation: from an obsolete (to shine or make manifest, especially by rays;')
    expect((await rank(pur, 'fire')).tier).toBeLessThan((await rank(phos, 'fire')).tier)

    const zoe = greek('G2222', 'zoe', 135, 'life (literally or figuratively) | KJV: life(-time) | Derivation: from G2198 (ζάω);')
    expect((await rank(zoe, 'life')).tier).toBeLessThan((await rank(pneumaLike('life'), 'life')).tier)
  })

  function pneumaLike(query: string) {
    return greek(
      'G4151',
      'pneuma',
      379,
      `a current of air, i.e. breath or breeze; by analogy or figuratively, a spirit, or (divine) God, Christ’s spirit, the Holy Spirit | KJV: ghost, ${query}, spirit(-ual, -ually), mind | Derivation: from G4154 (πνέω);`,
    )
  }

  it('does not read a phrase head as a bare leading gloss', async () => {
    const phraseHeads: ReadonlyArray<[string, string, string]> = [
      ['G2241', 'my God | KJV: Eli | Derivation: of Hebrew origin (H0410 with pronominal suffix);', 'god'],
      ['G2031', 'a word | KJV: X say | Derivation: from G2036 (ἔπω);', 'word'],
      ['G5487', 'to grace, i.e. indue with special honor | KJV: make accepted, be highly favoured | Derivation: from G5485 (χάρις);', 'grace'],
      ['G1719', 'in fear, i.e. alarmed | KJV: affrighted, afraid, tremble | Derivation: from G1722 (ἐν) and G5401 (φόβος);', 'fear'],
      ['G3962', 'a "father" (literally or figuratively, near or more remote) | KJV: father, parent | Derivation: apparently a primary word;', 'father'],
    ]
    for (const [strongsNumber, definition, query] of phraseHeads) {
      const row = greek(strongsNumber, 'x', 1, definition)
      const { LEXICON_RANK } = await import('@/lib/services/lexicon-ranking')
      expect((await rank(row, query)).tier, `${strongsNumber} was read as a principal gloss`).toBeGreaterThan(
        LEXICON_RANK.identity,
      )
    }
  })
})

describe('lexicon search: a convention alias is a spelling, not a fuzzy neighbour', () => {
  it('reaches the singular lemma from its plural spelling only through a real plural ending', async () => {
    const { rankLexiconEntry, LEXICON_RANK } = await import('@/lib/services/lexicon-ranking')
    const chay = {
      strongsNumber: 'H2416',
      lemma: 'חַי',
      transliteration: 'chay',
      phonetic: "khah'-ee",
      definition: 'alive; living thing; life',
      frequency: 500,
    }
    expect(rankLexiconEntry(chay, 'chayim').alias).toBe(true)
    expect(rankLexiconEntry(chay, 'chayim').tier).toBe(LEXICON_RANK.identity)
    // A bare prefix of the lemma is not a plural spelling.
    expect(rankLexiconEntry(chay, 'chay').alias).toBeUndefined()
    expect(rankLexiconEntry(chay, 'cha').tier).toBeGreaterThan(LEXICON_RANK.identity)
  })

  it('does not fold every ch into h (chesed is not hesed by spelling alone)', async () => {
    const { rankLexiconEntry } = await import('@/lib/services/lexicon-ranking')
    const chesed = {
      strongsNumber: 'H2617',
      lemma: 'חֶסֶד',
      transliteration: 'che.sed',
      phonetic: 'kheh’-sed',
      definition: 'mercy; kindness',
      frequency: 248,
    }
    // The corpus stores hesed as a sound key, so this is the sound path, not an
    // identity alias. The convention layer must not claim `ch` = `h`.
    expect(rankLexiconEntry(chesed, 'hesed').alias).toBeUndefined()
    expect(rankLexiconEntry(chesed, 'hesed').rule).not.toBe('spelling alias')
  })
})

describe('lexicon search: a two-letter English word is a sound-alike, not a spelling', () => {
  it('does not read the shin of esh as a final ה', async () => {
    const { rankLexiconEntry, LEXICON_RANK } = await import('@/lib/services/lexicon-ranking')
    const esh = {
      strongsNumber: 'H784',
      lemma: 'אֵשׁ',
      transliteration: 'esh',
      phonetic: 'aysh',
      definition: 'fire',
      frequency: 379,
    }
    // `esh` folds to `esh`: the `h` belongs to the shin, so `es`/`as` are not
    // spellings of “fire” and must not sit in the identity band with it.
    expect(rankLexiconEntry(esh, 'esh').tier).toBe(LEXICON_RANK.identity)
    expect(rankLexiconEntry(esh, 'es').tier).toBeGreaterThan(LEXICON_RANK.identity)
    expect(rankLexiconEntry(esh, 'as').tier).toBeGreaterThan(LEXICON_RANK.identity)
    // A real final ה is still dropped: torah/tora remain one spelling.
    const torah = {
      strongsNumber: 'H8451',
      lemma: 'תּוֹרָה',
      transliteration: 'to.rah',
      phonetic: 'to-raw’',
      definition: 'law',
      frequency: 219,
    }
    expect(rankLexiconEntry(torah, 'tora').tier).toBe(LEXICON_RANK.identity)
  })
})

describe('lexicon search: an unattested article composition is not invented', () => {
  it('does not claim H269 for ha’achot: no stored article + אחות token exists', async () => {
    const hits = numbers(await search('hebrew', "ha'achot"))
    expect(hits).not.toContain('H269')
  })
})
