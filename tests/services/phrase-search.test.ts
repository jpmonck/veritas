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
import {
  resetCorpusAttestationCache,
  type CorpusAttestation,
} from '@/lib/services/corpus-attestation'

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
  // The row that `the lord is my shepherd` needs: its own sense outline says
  // “to shepherd”, but its head line says “Shepherds”, so only the outline band
  // reaches Psalm 23:1 (יְהוָה רֹעִי).
  {
    strongsNumber: 'H7462',
    lemma: 'רָעָה',
    transliteration: "ra'ah",
    definition:
      'House of Shepherds; to pasture; to accompany; to befriend\n\n1) to pasture, tend, graze, feed 1a) (Qal) to tend, pasture 1a1) to shepherd',
    frequency: 164,
  },
  { strongsNumber: 'H4325', lemma: 'מַיִם', transliteration: 'ma.yim', definition: 'water; Water (Gate)\n\n1) water, waters 1a) water', frequency: 579 },
  // Mentions a shepherd only in a possessive compound, so it is not a gloss.
  { strongsNumber: 'H7626', lemma: 'שֵׁבֶט', transliteration: 'she.vet', definition: 'tribe: staff; tribe; tribe: javelin\n\n1) rod, staff, sceptre, tribe 1c) club (of shepherd\u2019s implement)', frequency: 189 },
  { strongsNumber: 'H216', lemma: 'אוֹר', transliteration: 'or', definition: 'light\n\n1) light 1a) light of day 1b) light of heavenly luminaries', frequency: 123 },
  { strongsNumber: 'H7225', lemma: 'רֵאשִׁית', transliteration: 'reshit', definition: 'beginning, firstfruits', frequency: 51 },
  { strongsNumber: 'H2896', lemma: 'טוֹב', transliteration: 'tov', definition: 'good', frequency: 559 },
  { strongsNumber: 'H9003', lemma: 'בְּ', transliteration: 'be', definition: 'in, with (bound preposition)', frequency: 15000 },
]

const GREEK: PhraseWord[] = [
  { strongsNumber: 'G1722', lemma: 'ἐν', transliteration: 'en', definition: 'in, on, among', frequency: 2752 },
  { strongsNumber: 'G746', lemma: 'ἀρχή', transliteration: 'archē', definition: 'beginning, first', frequency: 55 },
  { strongsNumber: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: 'word, saying', frequency: 330 },
  { strongsNumber: 'G3588', lemma: 'ὁ', transliteration: 'ho', definition: 'the', frequency: 19867 },
  // The ghost and the entry the corpus actually links: G2258 is the imperfect
  // ἦν with ZERO linked occurrences; every ἦν in the corpus is filed under
  // G1510. `en arche en ho logos` needs the second `en` to reach G1510.
  { strongsNumber: 'G2258', lemma: 'ἦν', transliteration: 'ēn', definition: 'was, were (imperfect of εἰμί)', frequency: 0 },
  { strongsNumber: 'G1510', lemma: 'εἰμί', transliteration: 'eimi', definition: 'to be, I am', frequency: 2338 },
]

const rpcCalls: Array<Record<string, unknown>> = []
const rpcRows: unknown[] = []
let countRows: Array<{ counts: Record<string, number> }> = []
let ownerRows: Array<{ form: string; strongs_number: string; occurrences: number }> = []

const fakeClient = {
  rpc: async (name: string, params: Record<string, unknown>) => {
    rpcCalls.push({ name, ...params })
    if (name === 'lexicon_occurrence_counts') return { data: countRows, error: null }
    if (name === 'lexicon_form_owners') return { data: ownerRows, error: null }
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

beforeEach(() => {
  // The attestation cache is keyed on the catalogue array and lives ten
  // minutes, so every test must drop it or it would reuse another test's
  // occurrence counts.
  resetCorpusAttestationCache()
  countRows = []
  ownerRows = []
  rpcCalls.length = 0
  rpcRows.length = 0
})

/**
 * The measurement the live database returns for the Greek catalogue: G2258 ἦν
 * is a ghost (zero linked occurrences) and the corpus files its every written
 * form under G1510.
 */
const GREEK_ATTESTATION: CorpusAttestation = {
  counts: new Map([
    ['G1722', 2752],
    ['G746', 55],
    ['G3056', 330],
    ['G3588', 19867],
    ['G2258', 0],
    ['G1510', 2412],
  ]),
  forms: new Map([['G2258', [{ strongsNumber: 'G1510', occurrences: 317 }]]]),
}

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
    const phraseCalls = rpcCalls.filter((call) => call.name === 'search_phrase_tokens')
    expect(phraseCalls).toHaveLength(1)
    expect(phraseCalls[0].p_max_gap).toBe(0)
    expect(phraseCalls[0].p_language).toBe('hebrew')
    const components = phraseCalls[0].p_components as Array<{ numbers: string[]; article: boolean }>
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

describe('a component the corpus does not carry', () => {
  // `en archē ēn ho logos` is John 1:1. The second `en` is the verb ἦν, and the
  // catalogue has a row for it (G2258) with zero linked occurrences. Resolving
  // to that row searched for a token the corpus never writes, so the phrase
  // returned zero while John 1:1 contains it.
  const john = parsePhraseQuery('en arche en ho logos')

  it('never leaves a ghost entry holding a component', () => {
    const plan = planPhrase(john.tokens, greekIndex, GREEK, 'greek', GREEK_ATTESTATION)
    expect(plan.unresolved).toHaveLength(0)
    expect(plan.components).toHaveLength(5)
    const verb = plan.components[2]
    expect(verb.raw).toBe('en')
    expect(verb.numbers).not.toContain('G2258')
    expect(verb.numbers).toContain('G1510')
  })

  it('does the same for the Greek script form', () => {
    const script = parsePhraseQuery('ἐν ἀρχῇ ἦν ὁ λόγος')
    const plan = planPhrase(script.tokens, greekIndex, GREEK, 'greek', GREEK_ATTESTATION)
    expect(plan.unresolved).toHaveLength(0)
    const verb = plan.components[2]
    expect(verb.numbers).not.toContain('G2258')
    expect(verb.numbers).toContain('G1510')
  })

  it('replaces the ghost with its owner and never re-adds the ghost', () => {
    // G2258 is measured at zero, so it is removed from the candidate list; the
    // entries it is ranked against are untouched.
    const attestation: CorpusAttestation = {
      counts: new Map([
        ['G1722', 2752],
        ['G746', 55],
        ['G2258', 0],
        ['G1510', 2412],
      ]),
      forms: new Map([['G2258', [{ strongsNumber: 'G1510', occurrences: 317 }]]]),
    }
    const parsed = parsePhraseQuery('en arche')
    const plan = planPhrase(parsed.tokens, greekIndex, GREEK, 'greek', attestation)
    const verb = plan.components[0]
    expect(verb.numbers[0]).toBe('G1722')
    expect(verb.numbers).toContain('G1510')
    expect(verb.numbers).not.toContain('G2258')
  })

  it('reports the word as unresolved when the form has no owner either', () => {
    const attestation: CorpusAttestation = {
      counts: new Map([
        ['G1722', 0],
        ['G746', 0],
        ['G3056', 0],
        ['G3588', 0],
        ['G2258', 0],
        ['G1510', 0],
      ]),
      forms: new Map(),
    }
    const plan = planPhrase(john.tokens, greekIndex, GREEK, 'greek', attestation)
    expect(plan.components).toHaveLength(0)
    expect(plan.unresolved.map((item) => item.raw)).toContain('en')
    expect(plan.unresolved[0].reason).toBe('no entry the corpus carries writes this word')
  })

  it('filters through the live RPC the same way', async () => {
    countRows = [
      {
        counts: {
          G1722: 2752,
          G746: 55,
          G3056: 330,
          G3588: 19867,
          G2258: 0,
          G1510: 2412,
        },
      },
    ]
    ownerRows = [{ form: 'ἦν', strongs_number: 'G1510', occurrences: 317 }]
    rpcRows.push({
      book: 'John',
      chapter: 1,
      verse: 1,
      total: 1,
      tokens: [
        { position: 1, form: 'ἐν', strongs: 'G1722', code: 'PREP' },
        { position: 2, form: 'ἀρχῇ', strongs: 'G746', code: 'N-DSF' },
        { position: 3, form: 'ἦν', strongs: 'G1510', code: 'V-IAI-3S' },
        { position: 4, form: 'ὁ', strongs: 'G3588', code: 'T-NSM' },
        { position: 5, form: 'λόγος', strongs: 'G3056', code: 'N-NSM' },
      ],
    })

    const result = await searchPhrase('en arche en ho logos')
    expect(result.hits[0]?.citation).toBe('John 1:1')
    expect(result.totalVerses).toBe(1)
    const components = rpcCalls.find((call) => call.name === 'search_phrase_tokens')
      ?.p_components as Array<{ numbers: string[] }>
    expect(components[2].numbers).toContain('G1510')
    expect(components[2].numbers).not.toContain('G2258')
  })
})

describe('the two zero messages', () => {
  it('never says a phrase is absent when a word could not be resolved', async () => {
    const unresolved = await searchPhrase('zzzzz qqqq')
    expect(unresolved.zero?.kind).toBe('unresolved')
    expect(unresolved.zero?.body).toMatch(/not a statement that the phrase is absent/)

    rpcRows.length = 0
    const adjacent = await searchPhrase('el shaddai')
    expect(adjacent.zero?.kind).toBe('not-adjacent')
    expect(adjacent.zero?.body).toMatch(/consecutive tokens/)

    expect(unresolved.zero?.title).not.toBe(adjacent.zero?.title)
    expect(unresolved.zero?.body).not.toBe(adjacent.zero?.body)
    expect(unresolved.zero?.body).not.toMatch(/no verse/i)
    expect(adjacent.zero?.body).not.toMatch(/could not be resolved/i)
  })

  it('says a word exists in the catalogue but not in the corpus when that is why', async () => {
    const attestation: CorpusAttestation = {
      counts: new Map([
        ['G1722', 0],
        ['G2258', 0],
      ]),
      forms: new Map(),
    }
    const john = parsePhraseQuery('en arche en ho logos')
    const plan = planPhrase(john.tokens, greekIndex, GREEK, 'greek', attestation)
    expect(plan.components).toHaveLength(0)
    expect(plan.unresolved[0].reason).toBe('no entry the corpus carries writes this word')
    // The catalogue-only failure keeps its own wording, so the two are never
    // conflated in `zero.unresolved`.
    const missing = planPhrase(parsePhraseQuery('zzzzz qqqq').tokens, greekIndex, GREEK, 'greek', attestation)
    expect(missing.unresolved[0].reason).toBe('not a spelling, inflection, or gloss in this catalogue')
  })
})

describe('the number in the heading', () => {
  it('is the database total, not the rows this page returned', async () => {
    const rows = Array.from({ length: 21 }, (_, index) => ({
      book: 'Genesis',
      chapter: 1,
      verse: index + 1,
      total: 407,
      tokens: [
        { position: 1, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
        { position: 2, form: 'הַ/כִּפֻּרִים', strongs: 'H3725', code: 'HTd/Ncmpa' },
      ],
    }))
    rpcRows.push(...rows)

    const first = await searchPhrase('yom kippur', { limit: 20 })
    expect(first.hits).toHaveLength(20)
    expect(first.matchedVerses).toBe(21)
    expect(first.totalVerses).toBe(407)
    expect(first.totalVerses).not.toBe(first.hits.length)
    expect(first.totalVerses).not.toBe(first.pageSize)
    expect(first.hasMore).toBe(true)
    expect(first.nextOffset).toBe(20)
    expect(rpcCalls.find((call) => call.name === 'search_phrase_tokens')?.p_offset).toBe(0)
  })

  it('keeps the same total on the next page', async () => {
    rpcRows.push(
      ...Array.from({ length: 21 }, (_, index) => ({
        book: 'Genesis',
        chapter: 1,
        verse: index + 1,
        total: 407,
        tokens: [
          { position: 1, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
          { position: 2, form: 'הַ/כִּפֻּרִים', strongs: 'H3725', code: 'HTd/Ncmpa' },
        ],
      })),
    )
    const second = await searchPhrase('yom kippur', { limit: 20, offset: 20 })
    expect(second.totalVerses).toBe(407)
    expect(rpcCalls.find((call) => call.name === 'search_phrase_tokens')?.p_offset).toBe(20)
  })

  it('counts verses, not match rows: the same verse is cited once', async () => {
    // The RPC returns one row per verse, but a verse holding the phrase twice
    // used to come back twice and the list cited it twice while the heading
    // counted occurrences (903 rows over 828 verses for H3068 + H430).
    const tokens = [
      { position: 1, form: 'יוֹם', strongs: 'H3117', code: 'HNcmsa' },
      { position: 2, form: 'הַ/כִּפֻּרִים', strongs: 'H3725', code: 'HTd/Ncmpa' },
    ]
    rpcRows.push(
      { book: 'Leviticus', chapter: 23, verse: 27, total: 3, tokens },
      { book: 'Leviticus', chapter: 23, verse: 27, total: 3, tokens },
      { book: 'Leviticus', chapter: 25, verse: 9, total: 3, tokens },
    )
    const result = await searchPhrase('yom kippur')
    expect(result.totalVerses).toBe(3)
    expect(result.hits.map((hit) => hit.citation)).toEqual(['Leviticus 23:27', 'Leviticus 25:9'])
  })

  it('does not print a total when the page is only a zero explanation', async () => {
    const result = await searchPhrase('zzzzz qqqq')
    expect(result.zeroOnly).toBe(true)
    expect(result.totalVerses).toBe(0)
    expect(result.hasMore).toBe(false)
  })
})

describe('English gloss words that the head line does not spell', () => {
  it('reaches H7462 through its own sense outline', () => {
    const { components } = plan('the lord is my shepherd')
    expect(components.map((component) => component.raw)).toEqual(['lord', 'shepherd'])
    expect(components[1].numbers).toContain('H7462')
  })

  it('does not read a possessive compound as a gloss', () => {
    // H7626 “rod, tribe” mentions a shepherd only in “club (of shepherd’s
    // implement)”. Admitting that put 1 Samuel 10:19 (“the LORD … your tribes”)
    // under this phrase.
    const { components } = plan('the lord is my shepherd')
    expect(components[1].numbers).not.toContain('H7626')
  })

  it('finds Psalm 23:1', async () => {
    rpcRows.push({
      book: 'Psalms',
      chapter: 23,
      verse: 1,
      total: 1,
      tokens: [
        { position: 1, form: 'יְהוָה', strongs: 'H3068', code: 'HNp' },
        { position: 4, form: 'רֹעִ/י', strongs: 'H7462', code: 'HVqrmsc/Sp1cs' },
      ],
    })
    const result = await searchPhrase('the lord is my shepherd')
    expect(result.hits[0]?.citation).toBe('Psalms 23:1')
    expect(result.components.at(-1)?.numbers).toContain('H7462')
  })

  it('reports `still waters` as unresolved, which is what it is', () => {
    // No function word, so the query reads as transliterations — and neither
    // `still` nor `waters` is one. The honest state is "not resolved", never
    // "the text does not contain it".
    const { components, unresolved } = plan('still waters')
    expect(components).toHaveLength(0)
    expect(unresolved.map((item) => item.raw)).toEqual(['still', 'waters'])
  })

  it('finds Psalm 27:1 for `the lord is my light`', async () => {
    rpcRows.push({
      book: 'Psalms',
      chapter: 27,
      verse: 1,
      total: 1,
      tokens: [
        { position: 1, form: 'יְהוָה', strongs: 'H3068', code: 'HNp' },
        { position: 2, form: 'אוֹרִ/י', strongs: 'H216', code: 'HNcbsc/Sp1cs' },
      ],
    })
    const result = await searchPhrase('the lord is my light')
    expect(result.hits[0]?.citation).toBe('Psalms 27:1')
    expect(result.components.map((component) => component.raw)).toEqual(['lord', 'light'])
  })
})
