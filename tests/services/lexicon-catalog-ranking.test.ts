import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LEXICON_RANK, rankLexiconEntry } from '@/lib/services/lexicon-ranking'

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
  // Rows shaped like the live corpus for the queries the prefix defect led:
  // a word whose own gloss IS the query, and the homophones and prefix
  // coincidences that used to outrank it.
  word('hebrew_words', { id: 'w-h8451', strongs_number: 'H8451', lemma: 'תּוֹרָה', transliteration: 'to.rah', phonetic: "to-raw'", definition: 'instruction\n\n1) law, direction, instruction 1a) instruction, direction (human or divine) Variants: - H8451 = ⇒ H8451 Strong\'s Definition: precept Usage: law.', frequency: 219 }),
  word('hebrew_words', { id: 'w-h3898', strongs_number: 'H3898', lemma: 'לָחַם', transliteration: 'la.cham', phonetic: "law-kham'", definition: 'to fight; to feed on\n\n1) to fight, do battle, make war 1a) (Qal) to fight Variants: - H3898 = ⇒ H3898 Usage: fight.', frequency: 177 }),
  word('hebrew_words', { id: 'w-h3618', strongs_number: 'H3618', lemma: 'כַּלָּה', transliteration: 'kal.lah', phonetic: "kal-law'", definition: 'daughter-in-law: bride; daughter-in-law', frequency: 34 }),
  word('hebrew_words', { id: 'w-h2403', strongs_number: 'H2403', lemma: 'חַטָּאת', transliteration: "chatta't", phonetic: 'khat-TAWT', definition: 'sin, sin offering, purification offering, miss the mark', frequency: 295 }),
  word('hebrew_words', { id: 'w-h5514', strongs_number: 'H5514', lemma: 'סִינַי', transliteration: 'si.nay', phonetic: "see-nah'-ee", definition: 'Sinai; (Wilderness of) Sinai\n\n§ Sinai = "thorny" the mountain Variants: - H5514 = ⇒ H5514 Usage: Sinai.', frequency: 35 }),
  word('hebrew_words', { id: 'w-h1121', strongs_number: 'H1121', lemma: 'בֵּן', transliteration: 'ben', phonetic: null, definition: 'son: child; Beno; son: descendant/people\n\n: child/son A man of the tribe of Levi § Beno = "his son" A sub-meaning of ben (בֵּן ": child" H1121) Variants: - H1121 = ⇒ H1121 Usage: son.', frequency: 4931 }),
  word('hebrew_words', { id: 'w-h6629', strongs_number: 'H6629', lemma: 'צֹאן', transliteration: 'tson', phonetic: 'tsone', definition: 'flock; Sheep (Gate)\n\n1) small cattle, sheep, sheep and goats, flock Variants: - H6629 = ⇒ H6629 Usage: flock.', frequency: 274 }),
  word('hebrew_words', { id: 'w-h3117', strongs_number: 'H3117', lemma: 'יוֹם', transliteration: 'yom', phonetic: null, definition: 'day; day: old; day: year; day: daily\n\n: day/when/time/period 1) day, time, year Variants: - H3117 = ⇒ H3117 Usage: day.', frequency: 2303 }),
  word('hebrew_words', { id: 'w-h1767', strongs_number: 'H1767', lemma: 'דַּי', transliteration: 'day', phonetic: 'dahee', definition: 'sufficiency\n\n1) sufficiency, enough 1a) enough Variants: - H1767 = ⇒ H1767 Usage: enough.', frequency: 39 }),
  word('hebrew_words', { id: 'w-h1285', strongs_number: 'H1285', lemma: 'בְּרִית', transliteration: 'berit', phonetic: 'beh-REET', definition: 'covenant, alliance, pact, agreement, contract', frequency: 286 }),
  word('hebrew_words', { id: 'w-h3068', strongs_number: 'H3068', lemma: 'יְהוָה', transliteration: 'YHWH', phonetic: 'yeh-ho-VAH', definition: 'LORD, Yahweh, the covenant name of God, I AM', frequency: 6523 }),
  word('hebrew_words', { id: 'w-h1', strongs_number: 'H1', lemma: 'אָב', transliteration: 'ab', phonetic: null, definition: 'father; (Huram)-abi; father of\n\n1) father of an individual 2) of God as father of his people Variants: - H1 = ⇒ H1 Usage: father.', frequency: 1213 }),
  word('hebrew_words', { id: 'w-h2', strongs_number: 'H2', lemma: 'אַב', transliteration: 'ab', phonetic: 'ab', definition: 'father\n\nfather Aramaic of av Variants: - H2 = in Aramaic of ⇒ H1G Usage: father.', frequency: 9 }),
  word('hebrew_words', { id: 'w-h29', strongs_number: 'H29', lemma: 'אֲבִיָּה', transliteration: 'a.viy.yah', phonetic: "ab-ee-yaw'", definition: 'Abijah; `his father`\n\nA man of the tribe of Levi Variants: - H29 = ⇒ H29 Usage: Abijah.', frequency: 25 }),
  // "said" is not H559's stored gloss — it stores "to say". This row is the
  // entry whose own KJV rendering list carries the word.
  word('hebrew_words', { id: 'w-h5002', strongs_number: 'H5002', lemma: 'נְאֻם', transliteration: 'ne.um', phonetic: "neh-oom'", definition: 'utterance\n\n1) utterance, declaration, revelation Variants: - H5002 = ⇒ H5002 Usage: (hath) said.', frequency: 376 }),
  word('hebrew_words', { id: 'w-h6666', strongs_number: 'H6666', lemma: 'צְדָקָה', transliteration: 'tzedaqah', phonetic: 'tse-daw-KAW', definition: 'righteousness, justice, righteousness, virtuousness, rightness', frequency: 159 }),
  // The short-spelling cluster. H1121 and H1323 are the exact spellings the
  // length gate demoted to last place; H3228/H3225 are the bracketed names that
  // were read as glosses of `ben`; H1122/H1123/H5847/H1247 are the homographs
  // that legitimately share the spelling and are ordered by frequency;
  // H3820/H1818/H1254 are common short transliterations; H772/H690/H6144/H6145
  // are the Aramaic cores that `b`+`ara` and `b`+`ar` used to compose onto.
  word('hebrew_words', { id: 'w-h1122', strongs_number: 'H1122', lemma: 'בֵּן', transliteration: 'ben', phonetic: null, definition: 'Ben\n\nA man of the tribe of Levi living at the time of Divided Monarchy, first mentioned at 1Ch.15.18; § Ben = "son" Variants: - H1122 = ⇒ H1122 Usage: Ben.', frequency: 1 }),
  word('hebrew_words', { id: 'w-h1123', strongs_number: 'H1123', lemma: 'בֵּן', transliteration: 'ben', phonetic: null, definition: 'son\n\nson Aramaic of ben Variants: - H1123 = in Aramaic of ⇒ H1121G Usage: son.', frequency: 1 }),
  word('hebrew_words', { id: 'w-h3228', strongs_number: 'H3228', lemma: 'יְמִינִי', transliteration: 'ye.mi.niy', phonetic: null, definition: '[Ben]jaminite; Jaminite\n\nSomeone descended from Benjamin, a Jaminite Variants: - H3228 = ⇒ H3228 Usage: Jaminite.', frequency: 2 }),
  word('hebrew_words', { id: 'w-h3225', strongs_number: 'H3225', lemma: 'יָמִין', transliteration: 'ya.min', phonetic: "yaw-meen'", definition: 'right; right: south; [Ben]jamin\n\n1) right, right hand, right side 1a) right hand Variants: - H3225 = ⇒ H3225 Usage: right.', frequency: 167 }),
  word('hebrew_words', { id: 'w-h1323', strongs_number: 'H1323', lemma: 'בַּת', transliteration: 'bat', phonetic: 'bath', definition: 'daughter; daughter: village\n\n1) daughter 1a) daughter, girl Also means: bat (בַּת ": village" H1323H) : village Variants: - H1323 = ⇒ H1323 Usage: daughter.', frequency: 587 }),
  word('hebrew_words', { id: 'w-h5847', strongs_number: 'H5847', lemma: 'עֲטַלֵּף', transliteration: 'a.tal.leph', phonetic: null, definition: 'bat\n\nbat Variants: - H5847 = ⇒ H5847 Usage: bat.', frequency: 3 }),
  word('hebrew_words', { id: 'w-h852', strongs_number: 'H852', lemma: 'אָת', transliteration: 'at', phonetic: null, definition: 'sign\n\nsign, miraculous signs, wonders Aramaic of ot Variants: - H852 = in Aramaic of ⇒ H226 Usage: sign.', frequency: 79 }),
  word('hebrew_words', { id: 'w-h1247', strongs_number: 'H1247', lemma: 'בַּר', transliteration: 'bar', phonetic: null, definition: 'son\n\nson Aramaic of ben Variants: - H1247 = in Aramaic of ⇒ H1121G Usage: son.', frequency: 8 }),
  word('hebrew_words', { id: 'w-h3820', strongs_number: 'H3820', lemma: 'לֵב', transliteration: 'lev', phonetic: 'labe', definition: 'heart; Leb\n\n1) inner man, mind, will, heart, understanding 1a) inner part, midst Variants: - H3820 = ⇒ H3820 Usage: heart.', frequency: 593 }),
  word('hebrew_words', { id: 'w-h1818', strongs_number: 'H1818', lemma: 'דָּם', transliteration: 'dam', phonetic: 'dawm', definition: 'blood\n\n1) blood 1a) of wine (fig.) Variants: - H1818 = ⇒ H1818 Usage: blood.', frequency: 361 }),
  word('hebrew_words', { id: 'w-h1254', strongs_number: 'H1254', lemma: 'בָּרָא', transliteration: 'bara', phonetic: "baw-raw'", definition: 'to create; to fatten\n\n1) to create, shape, form 1a) (Qal) to shape, fashion, create Variants: - H1254 = ⇒ H1254 Usage: create.', frequency: 55 }),
  word('hebrew_words', { id: 'w-h772', strongs_number: 'H772', lemma: 'אֲרַע', transliteration: 'a.ra', phonetic: null, definition: 'earth: soil; earth: inferior; earth: planet\n\n: soil earth, world, ground Aramaic of e.rets Variants: - H772 = in Aramaic of ⇒ H776 Usage: earth.', frequency: 21 }),
  word('hebrew_words', { id: 'w-h690', strongs_number: 'H690', lemma: 'אֲרָא', transliteration: 'a.ra', phonetic: null, definition: 'Ara\n\nA man of the tribe of Asher living at the time of Divided Monarchy, first mentioned at 1Ch.7.39; § Ara = "lion" Variants: - H690 = ⇒ H690 Usage: Ara.', frequency: 1 }),
  word('hebrew_words', { id: 'w-h6144', strongs_number: 'H6144', lemma: 'עָר', transliteration: 'ar', phonetic: null, definition: 'Ar\n\n§ Ar = "a city" a city of Moab Variants: - H6144 = ⇒ H6144 Usage: Ar.', frequency: 6 }),
  word('hebrew_words', { id: 'w-h6145', strongs_number: 'H6145', lemma: 'עָר', transliteration: 'ar', phonetic: null, definition: 'Ar\n\n§ Ar = "a city" a city of Moab, also a district Variants: - H6145 = ⇒ H6145 Usage: Ar.', frequency: 1 }),
]

state.tables.greek_words = [
  word('greek_words', { id: 'w-g3056', strongs_number: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: `something said (including the thought); by implication, a topic, also reasoning | KJV: account, cause, communication, doctrine, saying, speech, thing, word, work | Derivation: from G3004 (λέγω);`, frequency: 330 }),
  word('greek_words', { id: 'w-g746', strongs_number: 'G746', lemma: 'ἀρχή', transliteration: 'archē', definition: `(properly abstract) a commencement, or (concretely) chief | KJV: beginning, corner, first (estate), magistrate, power, principle, rule | Derivation: from G756 (ἄρχομαι);`, frequency: 55 }),
  word('greek_words', { id: 'w-g3055', strongs_number: 'G3055', lemma: 'λογισμός', transliteration: 'logismos', definition: `computation, reasoning | KJV: reason, mind | Derivation: from G3049 (λογίζομαι);`, frequency: 2 }),
]

state.tables.hebrew_occurrences = [
  { id: 'o-gen', hebrew_word_id: 'w-h7225', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 1, form: 'בְּ/רֵאשִׁ֖ית', morphological_code: 'HR/Ncfsa' },
  { id: 'o-heaven', hebrew_word_id: 'w-h8064', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 5, form: 'הַ/שָּׁמַ֖יִם', morphological_code: 'HTd/Ncmpa' },
  // H772's segmented form is three parts (preposition + core + the Aramaic
  // article written as a suffix), so it does not spell `b`+`ara`.
  { id: 'o-h772', hebrew_word_id: 'w-h772', passage: 'Daniel 7:23', book: 'Daniel', chapter: 7, verse: 23, word_index: 3, form: 'בְ/אַרְעָ֔/א', morphological_code: 'AR/Ncfsd/Td' },
  // H690's segmented form carries a conjunction, and no preposition at all.
  { id: 'o-h690', hebrew_word_id: 'w-h690', passage: '1 Chronicles 7:39', book: '1 Chronicles', chapter: 7, verse: 39, word_index: 2, form: 'וַ/אְרָֽא', morphological_code: 'HC/Np' },
  // H6144 is genuinely written with the preposition בְּ, so `bar` is attested.
  { id: 'o-h6144', hebrew_word_id: 'w-h6144', passage: 'Deuteronomy 2:29', book: 'Deuteronomy', chapter: 2, verse: 29, word_index: 3, form: 'בְּ/עָ֑ר', morphological_code: 'HR/Np' },
  // H6145's only segmented form ends in a pronoun suffix: `ar`+`ka`, not `bar`.
  { id: 'o-h6145', hebrew_word_id: 'w-h6145', passage: 'Ezra 4:8', book: 'Ezra', chapter: 4, verse: 8, word_index: 4, form: 'עָרֶֽ/ךָ', morphological_code: 'HNcmsc/Sp2ms' },
]

beforeEach(() => {
  state.tables.hebrew_occurrences = [
    { id: 'o-gen', hebrew_word_id: 'w-h7225', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 1, form: 'בְּ/רֵאשִׁ֖ית', morphological_code: 'HR/Ncfsa' },
    { id: 'o-heaven', hebrew_word_id: 'w-h8064', passage: 'Genesis 1:1', book: 'Genesis', chapter: 1, verse: 1, word_index: 5, form: 'הַ/שָּׁמַ֖יִם', morphological_code: 'HTd/Ncmpa' },
    { id: 'o-h772', hebrew_word_id: 'w-h772', passage: 'Daniel 7:23', book: 'Daniel', chapter: 7, verse: 23, word_index: 3, form: 'בְ/אַרְעָ֔/א', morphological_code: 'AR/Ncfsd/Td' },
    { id: 'o-h690', hebrew_word_id: 'w-h690', passage: '1 Chronicles 7:39', book: '1 Chronicles', chapter: 7, verse: 39, word_index: 2, form: 'וַ/אְרָֽא', morphological_code: 'HC/Np' },
    { id: 'o-h6144', hebrew_word_id: 'w-h6144', passage: 'Deuteronomy 2:29', book: 'Deuteronomy', chapter: 2, verse: 29, word_index: 3, form: 'בְּ/עָ֑ר', morphological_code: 'HR/Np' },
    { id: 'o-h6145', hebrew_word_id: 'w-h6145', passage: 'Ezra 4:8', book: 'Ezra', chapter: 4, verse: 8, word_index: 4, form: 'עָרֶֽ/ךָ', morphological_code: 'HNcmsc/Sp2ms' },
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

/**
 * The reported defect, query by query. Before the spelling band was split, a
 * stored sound key that merely STARTED WITH a three-letter query scored as
 * distance 0 and was promoted to the band that means "this is the spelling",
 * above every entry whose own gloss is the word. `law` returned H3898 "to
 * fight" and never H8451 at all.
 */
describe('searchLexiconCatalog: a partial spelling does not outrank a gloss', () => {
  it('finds the law in H8451, above the word that only starts like it', async () => {
    const hits = numbers(await search('law'))
    expect(hits).toContain('H8451')
    expect(hits.indexOf('H8451')).toBeLessThan(hits.indexOf('H3898'))
    // The reported leader was H3898 "to fight". It is a prefix coincidence of
    // its stored respelling `law-kham'`, not a match.
    expect(hits[0]).not.toBe('H3898')
    // And a hyphenated compound is one word, so `daughter-in-law` is not a hit.
    expect(hits).not.toContain('H3618')
  })

  it('puts H2403 chattat first for sin, not H5514 Sinai', async () => {
    const hits = numbers(await search('sin'))
    expect(hits[0]).toBe('H2403')
    expect(hits.indexOf('H5514')).toBeGreaterThan(0)
  })

  it('puts H1121 ben first for son, not H6629 tson', async () => {
    const hits = numbers(await search('son'))
    expect(hits[0]).toBe('H1121')
    expect(hits.indexOf('H6629')).toBeGreaterThan(0)
  })

  it('puts H3117 yom first for day, above its own transliteration homograph', async () => {
    const hits = numbers(await search('day'))
    expect(hits[0]).toBe('H3117')
    expect(hits.indexOf('H1767')).toBeGreaterThan(0)
  })

  it('puts H1285 berit first for covenant, above a later-term head mention', async () => {
    const hits = numbers(await search('covenant'))
    expect(hits[0]).toBe('H1285')
    expect(hits.indexOf('H3068')).toBeGreaterThan(0)
  })

  it('puts H1 first for father, then H2 above H29’s quoted “his father”', async () => {
    const hits = numbers(await search('father'))
    expect(hits[0]).toBe('H1')
    expect(hits.indexOf('H2')).toBeLessThan(hits.indexOf('H29'))
  })

  it('stops returning “righteousness” first for said', async () => {
    // H559 stores "to say"; it never contains "said", so ranking alone cannot
    // reach it. What ranking can do is stop a phonetic coincidence from leading
    // with an entry about righteousness. `said` → H559 needs stemming and is
    // recorded in docs/REMAINING_TASKS.md.
    const words = await search('said')
    expect(numbers(words)[0]).not.toBe('H6666')
    const top = words[0]
    expect(rankLexiconEntry(top, 'said').tier).toBeGreaterThan(LEXICON_RANK.spelling)
  })
})

/**
 * The regression this pins: the length gate on exact spellings. `ben` is
 * H1121's transliteration and one of the commonest words in the corpus; it came
 * back **last of twenty-five**, behind `[Ben]jaminite`, `[Ben]jamin` and a
 * decomposition of its own string (`b`+`en`). The invariant that replaces it:
 * no decomposition, prefix split or bracketed headword may outrank an exact
 * whole-form match.
 */
describe('searchLexiconCatalog: an exact spelling outranks every decomposition', () => {
  it('puts H1121 ben first for ben, and never surfaces a bracketed name', async () => {
    const hits = numbers(await search('ben'))
    expect(hits[0]).toBe('H1121')
    expect(hits).not.toContain('H3228')
    expect(hits).not.toContain('H3225')
    // The homograph is a real hit, ordered after the frequent entry.
    expect(hits.indexOf('H1122')).toBeGreaterThan(0)
  })

  it('puts H1323 bat first for bat, above the homograph and the animal', async () => {
    const hits = numbers(await search('bat'))
    expect(hits[0]).toBe('H1323')
    expect(hits.indexOf('H5847')).toBeGreaterThan(0)
    // H852 אָת "sign" was reached by reading `bat` as b+at.
    expect(hits).not.toContain('H852')
  })

  it('puts H3820 lev and H1818 dam first for their own spellings', async () => {
    expect(numbers(await search('lev'))[0]).toBe('H3820')
    expect(numbers(await search('dam'))[0]).toBe('H1818')
  })

  it('puts H1247 bar in the top three, and only names attested compositions', async () => {
    const hits = numbers(await search('bar'))
    expect(hits.indexOf('H1247')).toBeGreaterThanOrEqual(0)
    expect(hits.indexOf('H1247')).toBeLessThan(3)
    // `bar` = b + ar is written with the preposition at Deuteronomy 2:29.
    expect(hits.indexOf('H6144')).toBeGreaterThan(hits.indexOf('H1247'))
    // H6145's only segmented form ends in a pronoun suffix.
    expect(hits).not.toContain('H6145')
  })

  it('puts H1254 bara first, and does not fabricate b + ara', async () => {
    const hits = numbers(await search('bara'))
    expect(hits[0]).toBe('H1254')
    // H772 is stored with a genuine preposition (Daniel 7:23), but that token is
    // three parts; H690's form carries a conjunction. Neither spells `bara`.
    expect(hits).not.toContain('H772')
    expect(hits).not.toContain('H690')
  })

  it('never ranks a decomposition above an exact whole-form match', async () => {
    const exact: Array<[string, string]> = [
      ['ben', 'H1121'],
      ['bat', 'H1323'],
      ['lev', 'H3820'],
      ['dam', 'H1818'],
      ['bar', 'H1247'],
    ]
    for (const [query, number] of exact) {
      const words = await search(query)
      const index = words.findIndex((word) => word.strongsNumber === number)
      expect(index, `${query}: ${number} is missing`).toBeGreaterThanOrEqual(0)
      for (const [position, word] of words.entries()) {
        if (!word.match) continue
        expect(position, `${query}: ${word.strongsNumber} is a decomposition`).toBeGreaterThan(index)
        expect(word.match.kind).toBe('prefix')
      }
    }
  })

  it('cites only a morpheme number the cited passage carries', async () => {
    const [first] = await search('bar')
    expect(first.strongsNumber).toBe('H1247')
    // H1247 is the core, not a composition, so it carries no card at all.
    expect(first.match).toBeUndefined()

    const ar = (await search('bar')).find((word) => word.strongsNumber === 'H6144')
    expect(ar?.match?.prefix.strongsNumber).toBe('H9003')
    expect(ar?.match?.decomposition?.passage).toBe('Deuteronomy 2:29')
    // Every number the card names is a part of the passage it cites.
    const parts = ar?.match?.decomposition?.parts ?? []
    expect(parts.map((part) => part.surface)).toEqual(['בְּ', 'עָ֑ר'])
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
