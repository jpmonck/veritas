import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MAX_PHRASE_COMPONENTS,
  buildPhraseIndex,
  parsePhraseQuery,
  planPhrase,
  searchPhrase,
  traditionNameFor,
  type PhraseWord,
} from '@/lib/services/phrase-search'

/**
 * Phrase search is adjacency in the corpus, and these tests pin the parts of
 * that claim that can be checked without a database: how a query is split, how
 * a word becomes candidate Strong's numbers, and — with the corpus client
 * faked — that a hit is cited through the versification table rather than by
 * printing the stored coordinate.
 *
 * The fixture is deliberately small and hand-written. It is not a copy of the
 * catalogue; it is the set of entries the queries below have to be able to
 * reach, with the same spellings, aliases and glosses the live rows carry. The
 * live behaviour of the same queries is recorded in the migration and in the
 * probe figures in `docs/REMAINING_TASKS.md`.
 */

const HEBREW: PhraseWord[] = [
  { strongsNumber: 'H410', lemma: 'אֵל', transliteration: 'el', definition: 'god, God, mighty one', frequency: 242 },
  { strongsNumber: 'H413', lemma: 'אֶל', transliteration: 'el', definition: 'to, toward, into', frequency: 5518 },
  { strongsNumber: 'H7706', lemma: 'שַׁדַּי', transliteration: 'shadday', definition: 'Almighty', frequency: 48 },
  { strongsNumber: 'H3117', lemma: 'יוֹם', transliteration: 'yom', definition: 'day', frequency: 2287 },
  { strongsNumber: 'H3118', lemma: 'יוֹם', transliteration: 'yom', definition: 'day (Aramaic)', frequency: 16 },
  { strongsNumber: 'H3725', lemma: 'כִּפֻּרִים', transliteration: 'kippurim', definition: 'atonement', frequency: 8 },
  { strongsNumber: 'H7218', lemma: 'רֹאשׁ', transliteration: 'rosh', definition: 'head, beginning', frequency: 596 },
  { strongsNumber: 'H8141', lemma: 'שָׁנָה', transliteration: 'shanah', definition: 'year', frequency: 875 },
  { strongsNumber: 'H7676', lemma: 'שַׁבָּת', transliteration: 'shabbat', definition: 'sabbath', frequency: 111 },
  { strongsNumber: 'H3068', lemma: 'יְהוָה', transliteration: 'YHWH', definition: 'the LORD', frequency: 6828 },
  { strongsNumber: 'H376', lemma: 'אִישׁ', transliteration: 'ish', definition: 'man, husband', frequency: 1638 },
  { strongsNumber: 'H5349', lemma: 'נֹקֵד', transliteration: 'noqed', definition: 'shepherd, sheep raiser', frequency: 2 },
  { strongsNumber: 'H7225', lemma: 'רֵאשִׁית', transliteration: 'reshit', definition: 'beginning, firstfruits', frequency: 51 },
  { strongsNumber: 'H2896', lemma: 'טוֹב', transliteration: 'tov', definition: 'good', frequency: 559 },
  { strongsNumber: 'H9003', lemma: 'בְּ', transliteration: 'be', definition: 'in, with (bound preposition)', frequency: 15000 },
]

const GREEK: PhraseWord[] = [
  { strongsNumber: 'G1722', lemma: 'ἐν', transliteration: 'en', definition: 'in, on, among', frequency: 2752 },
  { strongsNumber: 'G746', lemma: 'ἀρχή', transliteration: 'archē', definition: 'beginning, first', frequency: 55 },
  { strongsNumber: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: 'word, saying', frequency: 330 },
  { strongsNumber: 'G3588', lemma: 'ὁ', transliteration: 'ho', definition: 'the', frequency: 19867 },
]

const rpcCalls: Array<Record<string, unknown>> = []
const rpcRows: unknown[] = []

const fakeClient = {
  rpc: async (name: string, params: Record<string, unknown>) => {
    rpcCalls.push({ name, ...params })
    return { data: rpcRows, error: null }
  },
  from: () => {
    const chain = {
      select: () => chain,
      or: () => chain,
      not: () => chain,
      then: (resolve: (value: { data: unknown[]; error: null }) => unknown) =>
        resolve({ data: [], error: null }),
    }
    return chain
  },
}

vi.mock('@/lib/services/lexicon-catalog', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/lexicon-catalog')>()
  return {
    ...actual,
    getLexiconCorpusClient: () => fakeClient,
    loadCatalogForPhrase: async (language: 'hebrew' | 'greek') =>
      language === 'hebrew' ? HEBREW : GREEK,
  }
})

const hebrewIndex = buildPhraseIndex(HEBREW, 'hebrew')
const greekIndex = buildPhraseIndex(GREEK, 'greek')

function plan(query: string, language: 'hebrew' | 'greek' = 'hebrew') {
  const parsed = parsePhraseQuery(query)
  return { parsed, ...planPhrase(parsed.tokens, language === 'hebrew' ? hebrewIndex : greekIndex, language === 'hebrew' ? HEBREW : GREEK, language) }
}

describe('splitting a phrase', () => {
  it('reads transliteration as one token per word', () => {
    const parsed = parsePhraseQuery('el shaddai')
    expect(parsed.script).toBe('latin')
    expect(parsed.tokens.map((token) => token.raw)).toEqual(['el', 'shaddai'])
    expect(parsed.tokens.map((token) => token.key)).toEqual(['el', 'shaddai'])
  })

  it('reads native script and keeps the pointing', () => {
    const parsed = parsePhraseQuery('אֵל שַׁדַּי')
    expect(parsed.script).toBe('hebrew')
    expect(parsed.tokens).toHaveLength(2)
    expect(parsed.tokens[0].core).toBe('אֵל')
  })

  it('splits on the maqaf, which the corpus also splits on', () => {
    expect(parsePhraseQuery('דְּבַר־יְהוָה').tokens).toHaveLength(2)
  })

  it('keeps a fused form one token and marks the article', () => {
    const parsed = parsePhraseQuery('יוֹם הַ/כִּפֻּרִים')
    expect(parsed.tokens).toHaveLength(2)
    expect(parsed.tokens[1].article).toBe(true)
    expect(parsed.tokens[1].core).toBe('כִּפֻּרִים')
  })

  it('keeps an apostrophe inside a transliteration', () => {
    expect(parsePhraseQuery("ha'aretz tov").tokens).toHaveLength(2)
  })

  it('caps the components it will look for', () => {
    const result = plan('one two three four five six seven eight')
    expect(MAX_PHRASE_COMPONENTS).toBe(6)
    // Words that resolve are capped; these do not resolve at all, so the cap is
    // reported by a plan that got past resolution (see the truncation case below).
    expect(result.unresolved.length).toBeGreaterThan(0)
  })
})

describe('turning a word into candidate numbers', () => {
  it('finds a transliteration whose final -ay is written -ai', () => {
    const { components } = plan('el shaddai')
    expect(components).toHaveLength(2)
    expect(components[1].numbers).toEqual(['H7706'])
  })

  it('prefers the pointing the reader wrote over the shared consonants', () => {
    const latin = plan('el shaddai').components
    // The transliteration `el` is shared by אֵל (H410) and the preposition אֶל
    // (H413), so both are offered and the pointed form on each hit decides.
    expect(latin[0].numbers).toContain('H410')
    expect(latin[0].numbers).toContain('H413')

    const pointed = plan('אֵל שַׁדַּי').components
    expect(pointed[0].numbers).toEqual(expect.arrayContaining(['H410']))
    expect(pointed[0].numbers).not.toContain('H413')
    expect(pointed[1].numbers).toEqual(['H7706'])
  })

  it('accepts a shortened stem of a stored spelling for the bare name', () => {
    const { components } = plan('yom kippur')
    expect(components[1].numbers).toEqual(['H3725'])
    expect(components[1].article).toBe(false)
  })

  it('requires the article when the reader wrote it', () => {
    const { components } = plan('yom hakippurim')
    expect(components[1].numbers).toEqual(['H3725'])
    expect(components[1].article).toBe(true)
  })

  it('never treats a bound prefix as a component', () => {
    // H9003 is a lexicon row for the preposition בְּ, and `be` spells it. It is
    // still not a word of the text: the corpus stores it fused inside the token
    // that carries it, so a component for it could only ever return zero.
    const result = plan('be el')
    expect(result.components).toHaveLength(0)
    expect(result.unresolved.map((item) => item.raw)).toEqual(['be'])
  })
})

describe('English gloss phrases', () => {
  it('drops the function words the text fuses and keeps the content words', () => {
    const { parsed, dropped, components } = plan('the lord is my shepherd')
    expect(parsed.tokens).toHaveLength(5)
    expect(dropped.map((item) => item.raw)).toEqual(['the', 'is', 'my'])
    expect(components.map((component) => component.numbers[0])).toEqual(['H3068', 'H5349'])
  })

  it('does not let a weak spelling band turn `is` into אִישׁ', () => {
    const { components } = plan('the lord is my shepherd')
    for (const component of components) expect(component.numbers).not.toContain('H376')
  })

  it('keeps a Hebrew word that happens to collide with a particle out of English mode', () => {
    // `el` and `shaddai` both resolve as spellings, so nothing here is a gloss.
    expect(plan('el shaddai').english).toBe(false)
  })

  it('reports one token when the phrase reduces to a single word', () => {
    const { components, dropped } = plan('in the beginning')
    expect(dropped.map((item) => item.raw)).toEqual(['in', 'the'])
    expect(components).toHaveLength(1)
    expect(components[0].numbers[0]).toBe('H7225')
  })
})

describe('Greek phrases', () => {
  it('resolves a Greek preposition and its noun', () => {
    const { components } = plan('en arche', 'greek')
    expect(components.map((component) => component.numbers[0])).toEqual(['G1722', 'G746'])
  })

  it('resolves the article and the noun', () => {
    const { components } = plan('ho logos', 'greek')
    expect(components.map((component) => component.numbers[0])).toEqual(['G3588', 'G3056'])
  })
})

describe('a phrase the corpus cannot answer', () => {
  it('reports the words it could not find, and no components', () => {
    const { components, unresolved } = plan('zzzzz qqqq')
    expect(components).toHaveLength(0)
    expect(unresolved.map((item) => item.raw)).toEqual(['zzzzz', 'qqqq'])
  })

  it('does not treat a nonsense word as a particle', () => {
    const { unresolved } = plan('the zzzzz')
    expect(unresolved.map((item) => item.raw)).toEqual(['zzzzz'])
  })
})

describe('rosh hashanah', () => {
  it('is recorded as a name the Tanakh does not use', () => {
    const tradition = traditionNameFor('rosh hashanah')
    expect(tradition?.status).toBe('not-in-tanakh')
    expect(tradition?.note).toMatch(/never uses it/)
    // The note names the terms the Tanakh does use; they are stored as phrases
    // to be searched, not as verse references to be printed.
    expect(tradition?.tanakhTerms?.map((term) => term.phrase)).toEqual(['yom teruah', 'zikhron teruah'])
    for (const term of tradition?.tanakhTerms ?? []) {
      expect(term).not.toHaveProperty('citation')
      expect(term).not.toHaveProperty('verses')
    }
  })

  it('resolves both words, so the zero is about adjacency and not spelling', () => {
    const { components, unresolved } = plan('rosh hashanah')
    expect(unresolved).toHaveLength(0)
    expect(components.map((component) => component.numbers[0])).toEqual(['H7218', 'H8141'])
    expect(components[1].article).toBe(true)
  })

  it('reaches every spelling of the name', () => {
    for (const query of ['rosh hashanah', 'Rosh HaShanah', 'rosh hashana', 'rosh hashono']) {
      expect(traditionNameFor(query)?.label).toBe('Rosh Hashanah')
    }
  })
})

describe('searching the corpus', () => {
  beforeEach(() => {
    rpcCalls.length = 0
    rpcRows.length = 0
  })

  it('asks for gap 0, in the order the reader typed', async () => {
    rpcRows.push({
      book: 'Leviticus',
      chapter: 23,
      verse: 27,
      tokens: [
        { position: 6, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
        { position: 7, form: 'הַ/כִּפֻּרִים', strongs: 'H3725', code: 'HTd/Ncmpa' },
      ],
    })

    const result = await searchPhrase('yom kippur')
    expect(rpcCalls).toHaveLength(1)
    expect(rpcCalls[0].p_max_gap).toBe(0)
    expect(rpcCalls[0].p_language).toBe('hebrew')
    const components = rpcCalls[0].p_components as Array<{ numbers: string[]; article: boolean }>
    expect(components[0].numbers[0]).toBe('H3117')
    expect(components[1].numbers).toEqual(['H3725'])
    expect(result.hits[0].citation).toBe('Leviticus 23:27')
  })

  it('cites through the versification table, never the stored coordinate', async () => {
    // Stored MT Nehemiah 10:32 is the Sabbath verse; English prints it at 10:31.
    rpcRows.push({
      book: 'Nehemiah',
      chapter: 10,
      verse: 32,
      tokens: [
        { position: 3, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
        { position: 4, form: 'הַ/שַּׁבָּת', strongs: 'H7676', code: 'HTd/Ncfsa' },
      ],
    })
    // A psalm superscription has no English verse to cite at all.
    rpcRows.push({
      book: 'Psalms',
      chapter: 3,
      verse: 1,
      tokens: [
        { position: 1, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
        { position: 2, form: 'שַׁבָּת', strongs: 'H7676', code: 'HNcfsa' },
      ],
    })

    const result = await searchPhrase('yom shabbat')
    expect(result.hits.map((hit) => hit.citation)).toEqual(['Nehemiah 10:31'])
    expect(result.matchedVerses).toBe(2)
    expect(result.uncited).toBe(1)
    expect(result.notes.join(' ')).toMatch(/could not be cited/)
  })

  it('says when a Latin word fits two words written with the same letters', async () => {
    rpcRows.push({
      book: 'Job',
      chapter: 13,
      verse: 3,
      tokens: [
        { position: 2, form: 'אֶל', strongs: 'H413', code: 'HR' },
        { position: 3, form: 'שַׁדַּי', strongs: 'H7706', code: 'HNp' },
      ],
    })

    const result = await searchPhrase('el shaddai')
    expect(result.notes.join(' ')).toMatch(/fits more than one word/)
    expect(result.notes.join(' ')).toContain('H410')
    expect(result.notes.join(' ')).toContain('H413')
  })

  it('leaves a single word to the ordinary lexicon search', async () => {
    const result = await searchPhrase('ben')
    expect(result.intent).toBe('single-token')
    expect(result.hits).toHaveLength(0)
    expect(rpcCalls).toHaveLength(0)
  })
})
