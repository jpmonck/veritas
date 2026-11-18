import { readFileSync } from 'fs'
import { join } from 'path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import corpus from '../fixtures/lexicon-search-corpus.json'
import {
  COMMON_ENGLISH_WORDS,
  HEARD_RULES,
  compareHeardCandidates,
  describeHeardRules,
  heardBudget,
  heardCost,
  heardKey,
  heardKeyDistance,
  looksLikeEnglishWord,
  soundsLikePrefix,
  stateForCandidates,
  type HeardRuleId,
} from '@/lib/services/heard-word'
import { phoneticDistance, soundKey, soundKeyPrefix } from '@/lib/services/phonetic-match'
import { LEXICON_RANK, rankLexiconEntry } from '@/lib/services/lexicon-ranking'
import type { LexiconEntry, LexiconLanguage } from '@/lib/services/lexicon-catalog'

/**
 * The heard-word surface: sound, not meaning.
 *
 * Two kinds of assertion live here and they are deliberately separate.
 *
 *  · **The tolerance table** — one positive and one negative case per phonetic
 *    rule, so a rule that stops working, or starts matching everything, names
 *    itself in the failure.
 *  · **The separation** — the four honesty states are distinct values, the
 *    meaning group cannot be reached by a sound coincidence, Latin is labelled
 *    as an attested form and not as a gloss, and an ordinary English word is
 *    never presented as a confident transcription.
 *
 * The round-7 guard at the bottom is the one that matters most: nothing in this
 * file may move `law` / `sin` / `son` / `day` in the single-word search.
 */

type Row = Record<string, unknown>

/**
 * The catalogue the mocked loader returns.
 *
 * `vi.hoisted` keeps the map alive for the module factory, which runs before
 * the test module body: the rows are snake_case as they come out of Postgres,
 * and the loader's job is to hand back `LexiconEntry` objects, so the mapping
 * has to happen here rather than in the factory.
 */
const state = vi.hoisted(() => {
  const rows = {} as Record<string, Array<Record<string, unknown>>>
  const map = (language: string, row: Record<string, unknown>) => ({
    language,
    strongsNumber: String(row.strongs_number ?? ''),
    lemma: String(row.lemma ?? ''),
    transliteration: String(row.transliteration ?? ''),
    phonetic: String(row.phonetic ?? ''),
    definition: String(row.definition ?? ''),
    partOfSpeech: String(row.part_of_speech ?? ''),
    frequency: typeof row.frequency === 'number' ? row.frequency : 0,
    semanticDomain: [] as string[],
  })
  return {
    rows,
    catalog(language: string) {
      return (rows[language] ?? []).map((row) => map(language, row))
    },
  }
})

vi.mock('@/lib/services/lexicon-catalog', () => ({
  loadCatalogForHeardWord: async (language: string) => state.catalog(language),
}))

/**
 * The Latin path scans the real 46k-form Vulgate vocabulary, so a test that
 * asks for `auto` pays that scan. The default 5s budget is not enough when the
 * machine is also running a build.
 */
vi.setConfig({ testTimeout: 30_000 })

/**
 * The two barak homographs the shared fixture does not carry. These are the
 * stored rows, copied from `hebrew_words` (definitions trimmed after the first
 * sense so the fixture stays readable).
 */
const BARAK_ROWS: Row[] = [
  {
    strongs_number: 'H1300',
    lemma: 'בָּרַק',
    transliteration: 'ba.raq',
    phonetic: "baw-rawk'",
    definition: 'to use lightning; lightning\n\nto flash (with lightning) 1) lightning',
    part_of_speech: 'verb',
    frequency: 21,
  },
  {
    strongs_number: 'H1301',
    lemma: 'בָּרָק',
    transliteration: 'ba.raq',
    phonetic: "baw-rawk'",
    definition:
      'Barak\n\nA man living before Israel’s Monarchy, first mentioned at Jdg.4.6; son of: Abinoam (H0042)',
    part_of_speech: 'noun',
    frequency: 13,
  },
]

/** The one Aramaic row the corpus has under an H number: מֶ֫לֶךְ H4430. */
const ARAMAIC_ROWS: Row[] = (corpus.hebrew_words as Row[]).filter(
  (row) => row.strongs_number === 'H4430',
)

beforeEach(() => {
  // Assigned in place: `state.catalog` closes over this object, so replacing it
  // would leave the loader reading the empty original.
  state.rows.hebrew = [...(corpus.hebrew_words as Row[]), ...BARAK_ROWS]
  state.rows.greek = corpus.greek_words as Row[]
  state.rows.aramaic = ARAMAIC_ROWS
})

function rowFor(strongsNumber: string): Row {
  const row = [...(corpus.hebrew_words as Row[]), ...BARAK_ROWS].find(
    (item) => item.strongs_number === strongsNumber,
  )
  if (!row) throw new Error(`fixture has no ${strongsNumber}`)
  return row
}

async function lookup(q: string, language = 'auto') {
  const { lookupHeardWord } = await import('@/lib/services/heard-word-search')
  return lookupHeardWord({ q, language })
}

/* ---------------------------------------------------------------------------
 * 1. The tolerance table
 * ------------------------------------------------------------------------- */

interface RuleCase {
  rule: HeardRuleId
  /** A spelling and a stored pronunciation that this rule makes identical. */
  pair: [string, string]
  /** A pair in the same language that must NOT be called the same word. */
  negative: [string, string]
}

const RULE_CASES: readonly RuleCase[] = [
  {
    rule: 'aspiration',
    pair: ['chesed', 'kheh-SED'],
    negative: ['chesed', 'qodesh'],
  },
  {
    rule: 'labial',
    pair: ['davar', 'dabar'],
    negative: ['davar', 'kavod'],
  },
  {
    rule: 'sibilant',
    pair: ['shalom', 'salom'],
    negative: ['shalom', 'kavod'],
  },
  {
    rule: 'velar',
    pair: ['qodesh', 'kodesh'],
    negative: ['qodesh', 'chesed'],
  },
  {
    rule: 'dental',
    pair: ['brit', 'brith'],
    negative: ['brit', 'barak'],
  },
  {
    rule: 'affricate',
    pair: ['tsedaqah', 'tzedakah'],
    negative: ['tsedaqah', 'torah'],
  },
  {
    rule: 'labiodental',
    pair: ['ephraim', 'efraim'],
    negative: ['ephraim', 'elohim'],
  },
  {
    rule: 'vowel',
    pair: ['agape', 'agapi'],
    negative: ['agape', 'pistis'],
  },
  {
    rule: 'doubling',
    pair: ['halleluya', 'haleluya'],
    negative: ['hallelujah', 'halal'],
  },
  {
    rule: 'glide',
    pair: ['yeshua', 'jesua'],
    negative: ['yeshua', 'yehuda'],
  },
]

describe('heard-word: every phonetic rule reconciles its spellings and nothing else', () => {
  for (const { rule, pair, negative } of RULE_CASES) {
    it(`${rule}: ${pair[0]} = ${pair[1]}`, () => {
      expect(heardCost(pair[0], pair[1])).toBe(0)
      expect(describeHeardRules(pair[0], pair[1])).toContain(rule)
    })

    it(`${rule}: ${negative[0]} is not ${negative[1]}`, () => {
      // Either out of budget, or inside it but not at identity: a rule cannot
      // turn a different word into the same sound.
      const cost = heardCost(negative[0], negative[1])
      expect(cost === null || cost > 0, `${negative.join(' / ')} cost ${cost}`).toBe(true)
    })
  }

  it('does not name a rule the pair never used', () => {
    const rules = describeHeardRules('torah', 'tora')
    expect(rules).not.toContain('sibilant')
    expect(rules).not.toContain('labiodental')
    expect(rules).toContain('aspiration')
  })

  it('keeps the table and the weights auditable', () => {
    expect(HEARD_RULES.map((entry) => entry.id).sort()).toEqual(
      RULE_CASES.map((entry) => entry.rule).sort(),
    )
    for (const entry of HEARD_RULES) {
      expect(entry.spellings.length).toBeGreaterThan(0)
      expect(['free', 'close', 'loose']).toContain(entry.weight)
    }
  })

  it('grows its budget with the word and caps it', () => {
    expect(heardBudget(3)).toBeCloseTo(1, 5)
    expect(heardBudget(7)).toBeCloseTo(2.4, 5)
    expect(heardBudget(20)).toBe(2.4)
  })
})

describe('heard-word: the extra layer is where the tolerance lives', () => {
  it('folds vowels that the shared sound key deliberately keeps apart', () => {
    expect(soundKey('agape')).not.toBe(soundKey('agapi'))
    expect(heardKey('agape')).toBe(heardKey('agapi'))
    // The single-word search keeps its own answer for the same pair.
    expect(phoneticDistance('agapi', 'agape')).toBe(1)
  })

  it('is a pure edit distance: a prefix is not distance zero', () => {
    expect(heardKeyDistance(heardKey('sed'), heardKey('sedaka'))).toBeNull()
    expect(heardKeyDistance(heardKey('law'), heardKey('law-kham'))).toBeNull()
    // The weaker prefix fact is available, but separately and labelled.
    expect(soundsLikePrefix('sed', 'sedaka')).toBe(true)
    expect(soundsLikePrefix('son', 'tsone')).toBe(true)
    // `son`/`tsone` is inside the budget on this surface (one vowel), which is
    // exactly why the English guard exists: it is capped, not hidden.
    expect(heardKeyDistance(heardKey('son'), heardKey('tsone'))).toBe(0.35)
  })
})

/* ---------------------------------------------------------------------------
 * 2. The barak ambiguity
 * ------------------------------------------------------------------------- */

describe('heard-word: an ambiguous sound returns every reading', () => {
  it('barak finds bless (H1288), lightning (H1300) and the name Barak (H1301)', async () => {
    const payload = await lookup('barak', 'hebrew')
    const numbers = payload.phonetic.groups
      .flatMap((group) => group.candidates)
      .map((candidate) => candidate.strongsNumber)
    expect(numbers).toEqual(expect.arrayContaining(['H1288', 'H1300', 'H1301']))

    const three = payload.phonetic.groups
      .flatMap((group) => group.candidates)
      .filter((candidate) => ['H1288', 'H1300', 'H1301'].includes(candidate.strongsNumber))
    for (const candidate of three) {
      expect(candidate.confidence, candidate.strongsNumber).toBe('exact')
      expect(candidate.band).toBe(0)
    }
    // Frequency decides the order, not a winner: the bless sense is commonest.
    expect(three[0]?.strongsNumber).toBe('H1288')
    expect(payload.phonetic.state).toBe('match')
  })

  it('says weak rather than picking a winner when nothing clears the floor', () => {
    expect(stateForCandidates([])).toBe('none')
    expect(stateForCandidates([{ band: 3 }])).toBe('weak')
    expect(stateForCandidates([{ band: 3 }, { band: 2 }])).toBe('match')
  })
})

/* ---------------------------------------------------------------------------
 * 3. The four honesty states
 * ------------------------------------------------------------------------- */

describe('heard-word: the four states are distinct and reachable', () => {
  it('match', async () => {
    const payload = await lookup('haris', 'greek')
    expect(payload.phonetic.state).toBe('match')
    expect(payload.phonetic.groups[0]?.candidates[0]?.strongsNumber).toBe('G5485')
    expect(payload.phonetic.groups[0]?.candidates[0]?.rules).toContain('aspiration')
  })

  it('weak', async () => {
    const payload = await lookup('love', 'hebrew')
    expect(payload.phonetic.state).toBe('weak')
  })

  it('none', async () => {
    const payload = await lookup('qqzzxx', 'hebrew')
    expect(payload.phonetic.state).toBe('none')
    expect(payload.phonetic.groups.every((group) => group.candidates.length === 0)).toBe(true)
  })

  it('unresolved, with a reason that is not a claim about the Bible', async () => {
    const tooShort = await lookup('ab', 'hebrew')
    expect(tooShort.phonetic.state).toBe('unresolved')
    expect(tooShort.phonetic.reason).toBe('too-short')

    const wrongScript = await lookup('λόγος', 'greek')
    expect(wrongScript.phonetic.state).toBe('unresolved')
    expect(wrongScript.phonetic.reason).toBe('not-latin-script')

    const shortReason = await lookup('qx', 'hebrew')
    expect(shortReason.phonetic.reason).toBe('too-short')
    expect(shortReason.semantic.candidates).toEqual([])
  })

  it('says no resemblance when the fold leaves nothing to score', async () => {
    // Four typed letters, but the fold collapses `zzzz` to one symbol. That is
    // not "too short" — the reader did type four letters — and it is not "not
    // in the Bible" either.
    const payload = await lookup('zzzz', 'hebrew')
    expect(payload.phonetic.state).toBe('none')
    expect(payload.phonetic.reason).toBeUndefined()
    expect(payload.key).toBe('s')
  })

  it('never phrases a miss as “not in the Bible”', () => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), 'locales/en/translate.json'), 'utf8'),
    ) as Record<string, string>
    const body = messages['translate.heard.none.body']!
    expect(body).toBeTruthy()
    // The claim is about the lexicon, and the disclaimer is explicit: a miss
    // here says nothing about whether the word exists outside this corpus.
    expect(body).toContain('No lexicon entry resembles that sound')
    expect(body).toContain('does not mean the word is not in the Bible')
    expect(body).not.toMatch(/^this word is not in the bible/i)
  })
})

/* ---------------------------------------------------------------------------
 * 4. Sound is not meaning
 * ------------------------------------------------------------------------- */

describe('heard-word: the meaning group and the sound group never merge', () => {
  it('“grace” is a meaning match, not a confident sound match', async () => {
    const payload = await lookup('grace', 'greek')
    expect(payload.semantic.candidates.map((candidate) => candidate.strongsNumber)).toContain('G5485')
    // The sound group is capped by the English guard, so it cannot claim it.
    for (const group of payload.phonetic.groups) {
      for (const candidate of group.candidates) expect(candidate.band).toBe(3)
    }
  })

  it('“haris” is a sound match with no meaning group at all', async () => {
    const payload = await lookup('haris', 'greek')
    expect(payload.semantic.candidates).toEqual([])
    expect(payload.semantic.state).toBe('none')
  })

  it('a meaning match never comes from a spelling or sound coincidence', async () => {
    // `torah` is the entry's spelling; it is not its gloss. The meaning group
    // only accepts a gloss match, so it must not list H8451 for `torah`.
    const payload = await lookup('torah', 'hebrew')
    expect(payload.semantic.candidates.map((candidate) => candidate.strongsNumber)).not.toContain('H8451')
  })
})

/* ---------------------------------------------------------------------------
 * 5. The English-word guard
 * ------------------------------------------------------------------------- */

describe('heard-word: ordinary English words are never confident transcriptions', () => {
  for (const word of ['love', 'day', 'son', 'grace', 'law', 'sin']) {
    it(`${word}: never a confident transcription`, async () => {
      const payload = await lookup(word, 'auto')
      expect(payload.looksLikeEnglish).toBe(true)
      expect(payload.phonetic.state).not.toBe('match')
      const phonetic = payload.phonetic.groups.flatMap((group) => group.candidates)
      for (const candidate of phonetic) expect(candidate.band, candidate.strongsNumber).toBe(3)
      if (word === 'day') {
        // `day` folds to two symbols, which is below the scoring floor: the
        // sound group says `no resemblance` (true), and the meaning group still
        // answers, which is what the reader almost certainly wanted.
        expect(payload.phonetic.state).toBe('none')
        expect(payload.semantic.candidates.map((candidate) => candidate.strongsNumber)).toContain('H3117')
      }
    })
  }

  it('does not treat a transliteration as English', () => {
    for (const word of ['chesed', 'haris', 'barak', 'torah', 'elohim', 'qodesh', 'verbum']) {
      expect(looksLikeEnglishWord(word), word).toBe(false)
    }
    expect(COMMON_ENGLISH_WORDS.has('love')).toBe(true)
  })

  it('“son” still finds the sound, it is only labelled weak', async () => {
    const payload = await lookup('son', 'hebrew')
    const numbers = payload.phonetic.groups.flatMap((group) =>
      group.candidates.map((candidate) => candidate.strongsNumber),
    )
    // H6629 tson sounds the same; the guard caps it, it does not hide it.
    expect(numbers).toContain('H6629')
  })
})

/* ---------------------------------------------------------------------------
 * 6. Latin is attested forms, not a lexicon
 * ------------------------------------------------------------------------- */

describe('heard-word: Latin is labelled as attested Vulgate forms', () => {
  it('matches forms and claims no gloss and no Strong’s number', async () => {
    const payload = await lookup('verbum', 'latin')
    const latin = payload.phonetic.latin
    expect(latin, 'no Latin group').toBeTruthy()
    expect(latin!.candidates.length).toBeGreaterThan(0)
    const top = latin!.candidates[0]!
    expect(top.form.toLowerCase()).toBe('verbum')
    expect(top.confidence).toBe('exact')
    expect('strongsNumber' in top).toBe(false)
    expect('gloss' in top).toBe(false)
    expect('lemma' in top).toBe(false)
  })

  it('says the meaning group cannot exist for Latin', async () => {
    const payload = await lookup('gratia', 'latin')
    expect(payload.semantic.state).toBe('unavailable')
    expect(payload.semantic.latinHasNoLexicon).toBe(true)
    expect(payload.semantic.candidates).toEqual([])
    expect(payload.phonetic.groups).toEqual([])
  })

  it('finds an inflected form of a curated entry without inventing a count', async () => {
    const payload = await lookup('verbo', 'latin')
    const match = payload.phonetic.latin?.candidates.find(
      (candidate) => candidate.form.toLowerCase() === 'verbo',
    )
    expect(match, 'verbo is attested at Hebrews 1:3 in the curated entry').toBeTruthy()
    expect(match!.frequency).toBeNull()
    expect(match!.example).toBeTruthy()
  })

  it('auto mode labels Latin separately from the lexicon languages', async () => {
    const payload = await lookup('lux', 'auto')
    expect(payload.phonetic.latin?.candidates.some((candidate) => candidate.form.toLowerCase() === 'lux')).toBe(true)
    const lexicon = payload.phonetic.groups.flatMap((group) => group.candidates)
    for (const candidate of lexicon) expect(['hebrew', 'aramaic', 'greek']).toContain(candidate.language)
  })
})

/* ---------------------------------------------------------------------------
 * 7. Aramaic is labelled by the corpus's own table
 * ------------------------------------------------------------------------- */

describe('heard-word: an Aramaic entry is labelled Aramaic and links to its own entry', () => {
  it('labels H4430 Aramaic and keeps the Aramaic language hint on the link', async () => {
    const payload = await lookup('melek', 'aramaic')
    const group = payload.phonetic.groups.find((item) => item.language === 'aramaic')
    expect(group).toBeTruthy()
    const melch = group!.candidates.find((candidate) => candidate.strongsNumber === 'H4430')
    expect(melch, 'H4430 is not reachable as Aramaic').toBeTruthy()
    expect(melch!.language).toBe('aramaic')
    expect(melch!.href).toBe('/lexicon/H4430?language=aramaic')
  })

  it('does not list the same number twice as Hebrew and Aramaic', async () => {
    const payload = await lookup('melek', 'auto')
    const all = payload.phonetic.groups.flatMap((group) => group.candidates)
    const numbers = all.map((candidate) => candidate.strongsNumber)
    expect(new Set(numbers).size).toBe(numbers.length)
  })
})

/* ---------------------------------------------------------------------------
 * 8. Round-7 guard: the single-word search is untouched
 * ------------------------------------------------------------------------- */

describe('heard-word: the round-7 single-word bands are unchanged', () => {
  const entry = (strongsNumber: string): LexiconEntry => {
    const found = (state.catalog('hebrew') as LexiconEntry[]).find(
      (item) => item.strongsNumber === strongsNumber,
    )
    if (!found) throw new Error(`catalogue has no ${strongsNumber}`)
    return found
  }

  it('keeps the band numbers the round-7 fix moved to', () => {
    expect(LEXICON_RANK.spellingPartial).toBe(8)
    expect(LEXICON_RANK.phoneticNear).toBe(9)
    expect(LEXICON_RANK.identity).toBe(1)
  })

  it('keeps phoneticDistance a pure edit distance', () => {
    expect(phoneticDistance('sed', 'sedaka')).toBeNull()
    expect(phoneticDistance('son', 'tsone')).toBeNull()
    expect(phoneticDistance('law', 'law-kham’')).toBeNull()
    expect(soundKeyPrefix('sed', 'sedaka')).toBe(true)
  })

  it('does not promote the stored respelling “law” above the entry that glosses it', () => {
    const la = entry('H3809')
    const law = rankLexiconEntry(la, 'law')
    expect(law.rule).toBe('respelling')
    expect(law.tier).toBe(LEXICON_RANK.spellingShort)
    expect(law.tier).toBeGreaterThan(LEXICON_RANK.headSense)

    const torah = entry('H8451')
    expect(rankLexiconEntry(torah, 'law').tier).toBe(LEXICON_RANK.outlineSense)
  })

  it('keeps sin / son / day on their principal-gloss band', () => {
    expect(rankLexiconEntry(entry('H2403'), 'sin').tier).toBe(LEXICON_RANK.headSense)
    expect(rankLexiconEntry(entry('H1121'), 'son').tier).toBe(LEXICON_RANK.headSense)
    expect(rankLexiconEntry(entry('H3117'), 'day').tier).toBe(LEXICON_RANK.headSense)
  })

  it('does not let the heard-word layer leak into the ranking module', () => {
    // The ranks above are produced from the *shared* fold plus the documented
    // bands. If the heard-word layer were used there, `agapi` would score as an
    // identity spelling of `agape` instead of one phonetic edit away.
    expect(rankLexiconEntry(entry('H157'), 'agape').rule).not.toBe('spelling')
  })
})

/* ---------------------------------------------------------------------------
 * 9. Localisation
 * ------------------------------------------------------------------------- */

describe('heard-word: the copy exists in all five locales', () => {
  const locales = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
  const read = (locale: string): Record<string, string> =>
    JSON.parse(readFileSync(join(process.cwd(), `locales/${locale}/translate.json`), 'utf8')) as Record<
      string,
      string
    >

  it('has every heard-word key in every locale', () => {
    const english = read('en')
    const keys = Object.keys(english).filter((key) => key.startsWith('translate.heard.'))
    expect(keys.length).toBeGreaterThan(30)
    for (const locale of locales) {
      const messages = read(locale)
      for (const key of keys) expect(messages[key], `${locale} ${key}`).toBeTruthy()
    }
  })

  it('writes genuine Traditional Chinese for zh-Hant', () => {
    const simplified = read('zh')
    const traditional = read('zh-Hant')
    expect(traditional['translate.heard.title']).not.toBe(simplified['translate.heard.title'])
    // Traditional forms that Simplified does not use.
    expect(traditional['translate.heard.hint']).toContain('讀音')
    expect(traditional['translate.heard.group.latinNote']).toContain('詞典')
    expect(traditional['translate.heard.footnote']).toContain('候選')
  })

  it('describes Latin by lemma in every locale, never as a language with no lexicon', () => {
    const notes = Object.fromEntries(
      locales.map((locale) => [locale, read(locale)['translate.heard.group.latinNote'] ?? '']),
    ) as Record<(typeof locales)[number], string>
    // Hover cards are read by lemma, so the note must say so rather than deny
    // the lexicon exists. It must stay true with the flag off, which is why it
    // describes how Latin is read and scopes the no-gloss claim to this list.
    expect(notes.en).toContain('lemma')
    expect(notes.es).toContain('lema')
    expect(notes.fr).toContain('lemme')
    expect(notes.zh).toContain('词目')
    expect(notes['zh-Hant']).toContain('詞目')
    for (const locale of locales) {
      expect(notes[locale], locale).not.toMatch(/no lexicon|没有词典|沒有詞典|ni lexique|no tiene léxico/)
      expect(notes[locale], locale).toContain('Strong')
    }
  })

  it('names Whitaker’s Words in the page’s gloss-source note', () => {
    for (const locale of locales) {
      expect(read(locale)['translate.lexiconNote'] ?? '', locale).toContain('Whitaker')
    }
  })
})

/* ---------------------------------------------------------------------------
 * 10. The API contract
 * ------------------------------------------------------------------------- */

describe('heard-word: the payload a client receives', () => {
  it('keeps the two groups in separate fields', async () => {
    const payload = await lookup('grace', 'auto')
    expect(payload).toHaveProperty('phonetic')
    expect(payload).toHaveProperty('semantic')
    const phonetic = payload.phonetic.groups.flatMap((group) => group.candidates)
    const semantic = payload.semantic.candidates
    const phoneticNumbers = new Set(phonetic.map((candidate) => candidate.strongsNumber))
    for (const candidate of semantic) {
      // A number may appear in both groups — `grace` is both a gloss of G5485
      // and a sound coincidence — but only because two separate questions were
      // asked, never because one list was sorted against the other.
      expect(candidate.href.startsWith('/lexicon/')).toBe(true)
    }
    expect(phoneticNumbers.size).toBeGreaterThan(0)
  })

  it('reports the work it did', async () => {
    const payload = await lookup('khesed', 'hebrew')
    expect(payload.diagnostics.scanned).toBeGreaterThan(300)
    expect(payload.diagnostics.latencyMs).toBeGreaterThanOrEqual(0)
    expect(payload.key).toBe(heardKey('khesed'))
  })

  it('orders candidates by band, then cost, then frequency', () => {
    const row = (frequency: number, band: number, cost: number, strongsNumber: string) => ({
      band,
      cost,
      entry: { frequency, strongsNumber },
    })
    const sorted = [row(1, 2, 0, 'H3'), row(9, 0, 1, 'H2'), row(5, 1, 0, 'H1')].sort(
      compareHeardCandidates,
    )
    expect(sorted.map((item) => item.entry.strongsNumber)).toEqual(['H2', 'H1', 'H3'])
  })
})
