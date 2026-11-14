import { describe, expect, it } from 'vitest'
import {
  LEXICON_RANK,
  compareRanked,
  matchingGlossRegion,
  rankLexiconEntry,
  splitGlossRegions,
  strongsNumberQuery,
  type RankableEntry,
} from '@/lib/services/lexicon-ranking'
import { phoneticDistance, soundKeyPrefix } from '@/lib/services/phonetic-match'

function entry(overrides: Partial<RankableEntry>): RankableEntry {
  return {
    strongsNumber: 'H1',
    lemma: 'אָב',
    transliteration: 'av',
    phonetic: '',
    definition: '',
    frequency: 0,
    ...overrides,
  }
}

/**
 * Stored shapes copied from the live corpus, not invented: the head gloss, the
 * numbered outline, and the reference apparatus are separate regions, and the
 * defect this scorer fixes comes from treating them as one blob.
 */
const DEFINITIONS = {
  h7225: `first: beginning; first: best

: beginning 1) first, beginning, best, chief 1a) beginning 1b) first 1c) chief 1d) choice part
Variants: - H7225G = ⇒ H7225G - H7225H = a Meaning of ⇒ H7225G Strong's Definition: first,firstfruit the, in place, time, order or rank Source: [object Object] Usage: beginning, chief(-est), first(-fruits, part, time), principal thing. BDB: . n.f beginning chief beginning a first b 1 , first chief 2`,
  h8462: `beginning

1) beginning, first 1a) the first time
Variants: - H8462 = ⇒ H8462 Strong's Definition: commencement,original a; relatively Source: [object Object] Usage: begin(-ning), first (time).`,
  h7221: `beginning

beginning time, early time Variants: - H7221 = ⇒ H7221 Strong's Definition: beginning a Source: [object Object] Usage: beginning.`,
  h7218: `head; prince; head: leader; head: top; head: first; head: group; head: count

: head 1) head, top, summit, upper part, chief, total, sum, height, front, beginning 1a) head (of man, animals) 1e) head, front, beginning
Variants: - H7218A = ⇒ H7218A Strong's Definition: head the Source: from an unused root apparently meaning to shake; Usage: band, beginning, captain, chief(-est place, man, things), company`,
  h1242: `morning

1) morning, break of day 1a) morning 1a4) of beginning of day 1a5) of bright joy after night of distress
Variants: - H1242 = ⇒ H1242 Strong's Definition: dawn,morning properly Source: [object Object] Usage: ( ) day, early, morning, morrow.`,
  h7223: `first; first: previous; first: chief

: first adj 1) first, primary, former 1a) former (of time)
Variants: - H7223G = ⇒ H7223G Strong's Definition: first , in place, time or rank Source: [object Object] Usage: ancestor, (that were) before(-time), beginning, eldest, first, fore(-father) (-most), former (thing), of old time, past.`,
  h251: `brother: male-sibling; brother: male-relative; brother: compatriot

: male-sibling 1) brother 1a) brother of same parents 1c) relative, kinship, same tribe
Variants: - H0251G = ⇒ H0251G - H0251H = a Meaning of ⇒ H0251G Strong's Definition: brother a(used in the widest sense) Source: a primitive word; Usage: another, brother(-ly); kindred, like, other. Compare also the proper names beginning with 'Ah-' or 'Ahi-'. BDB: 630. n.m brother`,
  h113: `lord

1) firm, strong, lord, master 1a) lord, master 1a1) reference to men
Variants: - H0113 = ⇒ H0113 Strong's Definition: sovereign,controller Usage: lord, master, owner. Compare also names beginning with 'Adoni-'. BDB: . n.m lord`,
  g3056: `something said (including the thought); by implication, a topic (subject of discourse), also reasoning (the mental faculty) | KJV: account, cause, communication, doctrine, saying, speech, thing, utterance, word, work | Derivation: from G3004 (λέγω);`,
  g746: `(properly abstract) a commencement, or (concretely) chief (in various applications of order, time, place, or rank) | KJV: beginning, corner, (at the, the) first (estate), magistrate, power, principality, principle, rule | Derivation: from G756 (ἄρχομαι);`,
}

describe('splitGlossRegions', () => {
  it('separates a Hebrew head gloss, numbered outline and apparatus', () => {
    const regions = splitGlossRegions(DEFINITIONS.h7225)
    expect(regions.head).toBe('first: beginning; first: best')
    expect(regions.outline).toContain('1) first, beginning')
    expect(regions.usage).toContain('beginning, chief(-est)')
    expect(regions.reference).toContain('Variants:')
    expect(regions.reference).not.toContain('first: beginning; first: best')
  })

  it('keeps a proper name’s prose out of the sense outline', () => {
    const regions = splitGlossRegions(`Jeroboam

A king of the Kingdom of Israel, idolatry was introduced at the beginning of his reign
Variants: - H3379G = ⇒ H3379G Strong's Definition: Jarobam Source: [object Object] Usage: Jeroboam.`)
    expect(regions.head).toBe('Jeroboam')
    expect(regions.outline).toBe('')
    expect(regions.reference).toContain('beginning of his reign')
  })

  it('reads the head of a Greek row that packs the field onto one line', () => {
    const regions = splitGlossRegions(DEFINITIONS.g746)
    expect(regions.head).toContain('a commencement')
    expect(regions.head).not.toContain('KJV:')
    expect(regions.usage).toContain('KJV: beginning')
    expect(regions.reference).toContain('Derivation:')
  })
})

describe('rankLexiconEntry', () => {
  it('ranks a head-gloss match above an outline match above the apparatus', () => {
    const query = 'beginning'
    const head = rankLexiconEntry(entry({ strongsNumber: 'H7225', definition: DEFINITIONS.h7225, frequency: 51 }), query)
    const outline = rankLexiconEntry(entry({ strongsNumber: 'H7218', definition: DEFINITIONS.h7218, frequency: 599 }), query)
    const apparatus = rankLexiconEntry(entry({ strongsNumber: 'H251', definition: DEFINITIONS.h251, frequency: 630 }), query)

    expect(head).toMatchObject({ tier: LEXICON_RANK.headSense, region: 'head' })
    expect(outline).toMatchObject({ tier: LEXICON_RANK.outlineSense, region: 'outline' })
    expect(apparatus).toMatchObject({ tier: LEXICON_RANK.referenceMention, region: 'reference' })
    // The point of the defect: the apparatus match is the most frequent word of
    // the three and still must not come first.
    expect(head.tier).toBeLessThan(outline.tier)
    expect(outline.tier).toBeLessThan(apparatus.tier)
  })

  it('puts a KJV/Usage rendering below the entry’s own senses', () => {
    const usage = rankLexiconEntry(entry({ strongsNumber: 'H7223', definition: DEFINITIONS.h7223 }), 'beginning')
    const head = rankLexiconEntry(entry({ strongsNumber: 'H7225', definition: DEFINITIONS.h7225 }), 'beginning')
    expect(usage).toMatchObject({ tier: LEXICON_RANK.usageSense, region: 'usage' })
    expect(usage.tier).toBeGreaterThan(head.tier)
  })

  it('does not score sense position within a gloss list', () => {
    // H7225 writes `first: beginning`; H7221 writes `beginning` alone. Both are
    // head-gloss matches, because the colon in this corpus qualifies a gloss
    // rather than ordering two senses.
    const secondary = rankLexiconEntry(entry({ strongsNumber: 'H7225', definition: DEFINITIONS.h7225 }), 'beginning')
    const primary = rankLexiconEntry(entry({ strongsNumber: 'H7221', definition: DEFINITIONS.h7221 }), 'beginning')
    expect(secondary.tier).toBe(LEXICON_RANK.headSense)
    expect(primary.tier).toBe(LEXICON_RANK.headSense)
  })

  it('matches whole gloss words, not substrings of them', () => {
    expect(matchingGlossRegion(DEFINITIONS.h1242, 'morn')).toBeNull()
    expect(matchingGlossRegion(DEFINITIONS.h1242, 'morning')).toBe('head')
    expect(matchingGlossRegion(DEFINITIONS.h1242, 'beginning')).toBe('outline')
  })

  it('treats a null phonetic column as no data, not as an empty-string match', () => {
    // Every Hebrew row stores phonetic NULL. Before this guard, a query with no
    // Latin letters folded to the empty key and compared equal to every one of
    // them, so a Hebrew lemma search returned the 40 most frequent words.
    const unpointed = rankLexiconEntry(
      entry({ strongsNumber: 'H413', lemma: 'אֶל', transliteration: 'el', phonetic: '' }),
      'ראשית',
    )
    expect(unpointed.tier).toBe(LEXICON_RANK.none)
  })

  it('finds a lemma typed in its own script, pointed or not', () => {
    const word = entry({ strongsNumber: 'H7225', lemma: 'רֵאשִׁית', transliteration: 'reshit' })
    expect(rankLexiconEntry(word, 'רֵאשִׁית').rule).toBe('lemma')
    expect(rankLexiconEntry(word, 'ראשית')).toMatchObject({ tier: LEXICON_RANK.spelling, rule: 'lemma consonants' })
  })

  it('never lets a Strong’s number reach the sound-key path', () => {
    // `soundKey` drops digits, so `H7225` folds to `h` and used to equal every
    // entry whose transliteration reads with a bare h.
    const prefixRow = entry({ strongsNumber: 'H9008', lemma: '/ה', transliteration: 'h', definition: '[?]' })
    expect(rankLexiconEntry(prefixRow, 'h7225').tier).toBe(LEXICON_RANK.none)
    // A single character is a letter browse, not a spelling of a word, so it
    // cannot turn into an exact match for every h-initial transliteration.
    expect(rankLexiconEntry(prefixRow, 'h').tier).toBe(LEXICON_RANK.none)
    expect(rankLexiconEntry(entry({ strongsNumber: 'H7225', definition: DEFINITIONS.h7225 }), 'h7225')).toMatchObject({
      tier: LEXICON_RANK.strongsNumber,
    })
  })

  it('keeps the spelling and phonetic paths for a guess that is not a number', () => {
    const word = entry({ strongsNumber: 'H2617', transliteration: 'hesed', definition: 'lovingkindness' })
    expect(rankLexiconEntry(word, 'chesed').rule).toBe('sound key')
    expect(rankLexiconEntry(word, 'hesed')).toMatchObject({ tier: LEXICON_RANK.spelling, rule: 'spelling' })

    const greek = entry({ strongsNumber: 'G3056', lemma: 'λόγος', transliteration: 'logos', definition: DEFINITIONS.g3056 })
    expect(rankLexiconEntry(greek, 'logoz').tier).toBe(LEXICON_RANK.phoneticNear)
    expect(rankLexiconEntry(greek, 'resh').tier).toBe(LEXICON_RANK.none)
  })

  it('keeps near-containment for a transliteration that merely contains the query', () => {
    const word = entry({ strongsNumber: 'H7225', transliteration: 'bereshit' })
    expect(rankLexiconEntry(word, 'reshit').rule).toBe('spelling partial')
  })

  it('does not treat a syllable-length prefix of a spelling as the spelling', () => {
    // `resh` is the first syllable of `reshit`, not the word. It is still a
    // useful hit, but it must not claim the band that means "this IS the
    // spelling".
    const word = entry({ strongsNumber: 'H7225', transliteration: 'reshit' })
    const explanation = rankLexiconEntry(word, 'resh')
    expect(explanation.tier).toBe(LEXICON_RANK.spellingPartial)
    expect(explanation.tier).toBeGreaterThan(LEXICON_RANK.spelling)
  })

  it('does not treat a prefix of a longer sound key as an exact match', () => {
    // The defect: `phoneticDistance` returned the edit budget — 0 for every key
    // of four letters or fewer — whenever the stored key merely STARTED WITH the
    // query key. `sed` is not a spelling of `tzedaqah`; `law` is not a spelling
    // of `law-kham'`.
    expect(phoneticDistance('sed', 'tzedaqah')).toBeNull()
    expect(phoneticDistance('law', "law-kham'")).toBeNull()
    expect(soundKeyPrefix('sed', 'tzedaqah')).toBe(true)

    const sadaka = entry({ strongsNumber: 'H6666', transliteration: 'tzedaqah', definition: 'righteousness' })
    const explanation = rankLexiconEntry(sadaka, 'said')
    expect(explanation.tier).toBe(LEXICON_RANK.spellingPartial)
    expect(explanation.rule).toBe('spelling partial')

    // And a real one-edit typo keeps its own band, below the prefix band.
    const logos = entry({ strongsNumber: 'G3056', transliteration: 'logos' })
    expect(rankLexiconEntry(logos, 'logoz').tier).toBe(LEXICON_RANK.phoneticNear)
    expect(LEXICON_RANK.phoneticNear).toBeGreaterThan(LEXICON_RANK.spellingPartial)
  })

  it('treats an exact transliteration and a principal gloss as one identity claim', () => {
    // `day` is H1767 דַּי's transliteration AND H3117 יוֹם's principal gloss.
    // Both are exact statements about what the reader typed, so neither is
    // preferred by the *length* of the string (the old gate sent H1767 to the
    // coincidence band and then had to hope the gloss won). They share the
    // identity band, and the corpus's own frequency decides: 2303 against 39.
    const suffices = entry({ strongsNumber: 'H1767', transliteration: 'day', definition: 'sufficiency', frequency: 39 })
    const yom = entry({ strongsNumber: 'H3117', transliteration: 'yom', definition: 'day; day: old; day: year', frequency: 2303 })
    expect(rankLexiconEntry(suffices, 'day').tier).toBe(LEXICON_RANK.identity)
    expect(rankLexiconEntry(yom, 'day').tier).toBe(LEXICON_RANK.identity)

    const ordered = [
      { rank: LEXICON_RANK.identity, word: suffices },
      { rank: LEXICON_RANK.identity, word: yom },
    ].sort(compareRanked)
    expect(ordered.map((item) => item.word.strongsNumber)).toEqual(['H3117', 'H1767'])
  })

  it('demotes a short sound coincidence, not a short spelling', () => {
    // `law` IS H3809 לָא's exact respelling (three letters) — a coincidence
    // between two short strings, so it sits below the entry whose own outline
    // sense is `law`. A *spelling* of three letters is not demoted: that is
    // H1121 `ben`'s exact transliteration, and `ben` is not an English word.
    const la = entry({ strongsNumber: 'H3809', lemma: 'לָא', transliteration: 'la', phonetic: 'law', definition: 'not' })
    expect(rankLexiconEntry(la, 'law').tier).toBe(LEXICON_RANK.spellingShort)

    const torah = entry({
      strongsNumber: 'H8451',
      transliteration: 'to.rah',
      definition: 'instruction\n\n1) law, direction, instruction 1a) instruction, direction (human or divine)',
      frequency: 219,
    })
    expect(rankLexiconEntry(torah, 'law').tier).toBe(LEXICON_RANK.outlineSense)
    expect(LEXICON_RANK.outlineSense).toBeLessThan(LEXICON_RANK.spellingShort)

    const ben = entry({ strongsNumber: 'H1121', transliteration: 'ben', definition: 'son: child', frequency: 4931 })
    expect(rankLexiconEntry(ben, 'ben')).toMatchObject({ tier: LEXICON_RANK.identity, rule: 'spelling' })
  })

  it('does not let a definition that merely mentions the spelling demote it', () => {
    // H1323's own entry says `Also means: bat (בַּת ": village" H1323H)`, and
    // H1121's says `A sub-meaning of ben (בֵּן …)`. Those are notes about the
    // word, filed with the reference apparatus. If that region decided the
    // tier, the exact spelling would rank below a note about itself.
    const bat = entry({
      strongsNumber: 'H1323',
      transliteration: 'bat',
      definition:
        'daughter; daughter: village\n\n1) daughter 1a) daughter, girl Also means: bat (בַּת ": village" H1323H) : village Variants: - H1323 = ⇒ H1323 Usage: daughter.',
      frequency: 587,
    })
    expect(rankLexiconEntry(bat, 'bat')).toMatchObject({ tier: LEXICON_RANK.identity, rule: 'spelling' })

    const ben = entry({
      strongsNumber: 'H1121',
      transliteration: 'ben',
      definition:
        'son: child; Beno\n\nA man of the tribe of Levi § Beno = "his son" A sub-meaning of ben (בֵּן ": child" H1121) Variants: - H1121 = ⇒ H1121 Usage: son.',
      frequency: 4931,
    })
    expect(rankLexiconEntry(ben, 'ben')).toMatchObject({ tier: LEXICON_RANK.identity, rule: 'spelling' })
  })

  it('ranks the head line’s principal gloss above a secondary head mention', () => {
    const abijah = entry({ strongsNumber: 'H29', definition: 'Abijah; `his father`' })
    const av = entry({ strongsNumber: 'H2', definition: 'father' })
    const yhwh = entry({ strongsNumber: 'H3068', definition: 'LORD, Yahweh, the covenant name of God, I AM' })
    const berit = entry({ strongsNumber: 'H1285', definition: 'covenant, alliance, pact, agreement, contract' })

    expect(rankLexiconEntry(av, 'father').tier).toBe(LEXICON_RANK.headSense)
    expect(rankLexiconEntry(abijah, 'father').tier).toBe(LEXICON_RANK.headMention)
    expect(rankLexiconEntry(berit, 'covenant').tier).toBe(LEXICON_RANK.headSense)
    expect(rankLexiconEntry(yhwh, 'covenant').tier).toBe(LEXICON_RANK.headMention)

    // H5869's head lists eight glosses; `eye: sin` is the sixth, not this
    // entry's principal gloss. H2403 leads with `sin`.
    const ayin = entry({ strongsNumber: 'H5869', definition: 'eye; Fountain (Gate); eye: seeing; eye: sin; spring' })
    const chattat = entry({ strongsNumber: 'H2403', definition: 'sin, sin offering, purification offering' })
    expect(rankLexiconEntry(ayin, 'sin').tier).toBe(LEXICON_RANK.headMention)
    expect(rankLexiconEntry(chattat, 'sin').tier).toBe(LEXICON_RANK.headSense)

    // A compound in the principal slot is not a bare gloss either:
    // `mercy seat` is one word's name, not the gloss of `mercy`.
    const kapporet = entry({ strongsNumber: 'H3727', definition: 'mercy seat' })
    expect(rankLexiconEntry(kapporet, 'mercy').tier).toBe(LEXICON_RANK.headMention)
  })

  it('treats a keyword/qualifier pair as one bare gloss', () => {
    // H7225 heads `first: beginning; first: best`. `beginning` is the qualifier
    // of a gloss pair, not prose, so it stays a bare gloss and the word that
    // begins the Bible still leads `beginning`.
    const bereshit = entry({ strongsNumber: 'H7225', definition: DEFINITIONS.h7225, frequency: 51 })
    expect(rankLexiconEntry(bereshit, 'beginning')).toMatchObject({
      tier: LEXICON_RANK.headSense,
      region: 'head',
    })
  })

  it('does not split a hyphenated compound into words that gloss its parts', () => {
    // `daughter-in-law` is not a gloss of `law`.
    const kallah = entry({ strongsNumber: 'H3618', definition: 'daughter-in-law: bride; daughter-in-law' })
    expect(rankLexiconEntry(kallah, 'law').tier).toBe(LEXICON_RANK.none)
    expect(matchingGlossRegion(kallah.definition, 'law')).toBeNull()
    expect(matchingGlossRegion(kallah.definition, 'daughter-in-law')).toBe('head')
  })

  it('does not read a bracketed headword as a gloss of its bracketed part', () => {
    // H3228 prints `[Ben]jaminite` and H3225 prints `[Ben]jamin`: the brackets
    // mark which part of the English name corresponds to the Hebrew element.
    // The name is one word, not a gloss of `ben`.
    expect(matchingGlossRegion('[Ben]jaminite; Jaminite', 'ben')).toBeNull()
    expect(matchingGlossRegion('right; right: south; [Ben]jamin', 'ben')).toBeNull()
    expect(matchingGlossRegion('[Ben]jaminite; Jaminite', 'benjaminite')).toBe('head')
    expect(matchingGlossRegion('right; [Ben]jamin', 'jamin')).toBeNull()

    // Brackets that annotate a whole gloss keep that gloss intact.
    expect(matchingGlossRegion('[Ben]jaminite', 'jaminite')).toBeNull()
    expect(matchingGlossRegion('a [wild] animal', 'wild')).toBe('head')
    expect(matchingGlossRegion('[the]', 'the')).toBe('head')
  })
})

describe('strongsNumberQuery', () => {
  it('recognises the forms a reader types', () => {
    expect(strongsNumberQuery('H7225')).toBe('H7225')
    expect(strongsNumberQuery('h7225')).toBe('H7225')
    expect(strongsNumberQuery('H07225')).toBe('H7225')
    expect(strongsNumberQuery(' g3056 ')).toBe('G3056')
    expect(strongsNumberQuery('A4430')).toBe('A4430')
  })

  it('leaves everything else to the fuzzy paths', () => {
    expect(strongsNumberQuery('7225')).toBeNull()
    expect(strongsNumberQuery('H')).toBeNull()
    expect(strongsNumberQuery('hesed')).toBeNull()
    expect(strongsNumberQuery('H7225G')).toBeNull()
  })
})

describe('compareRanked', () => {
  const ranked = (strongsNumber: string, frequency: number, rank: number = LEXICON_RANK.headSense) => ({
    rank,
    word: entry({ strongsNumber, frequency }),
  })

  it('orders by band, then frequency, then Strong’s number', () => {
    const items = [ranked('H3', 10), ranked('H1', 10), ranked('H2', 99), ranked('H7', 5, LEXICON_RANK.outlineSense)]
    const order = [...items].sort(compareRanked).map((item) => item.word.strongsNumber)
    expect(order).toEqual(['H2', 'H1', 'H3', 'H7'])
  })

  it('is a total order, so equal scores never reorder between runs', () => {
    // Same band, same frequency, same transliteration and lemma: only the
    // number differs. Shuffling the input must not change the output.
    const items = ['H9042', 'H9008', 'H9012', 'H9024'].map((strongsNumber) => ranked(strongsNumber, 0))
    const first = [...items].sort(compareRanked).map((item) => item.word.strongsNumber)
    const second = [...items].reverse().sort(compareRanked).map((item) => item.word.strongsNumber)
    expect(first).toEqual(['H9008', 'H9012', 'H9024', 'H9042'])
    expect(second).toEqual(first)
  })

  it('sorts the corpus’s own numbering numerically, not alphabetically', () => {
    expect(compareRanked(ranked('H999', 0), ranked('H10000', 0))).toBeLessThan(0)
  })
})
