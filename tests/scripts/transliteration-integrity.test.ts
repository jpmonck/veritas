import { describe, expect, it } from 'vitest'

import {
  classifyTransliteration,
  foldTransliteration,
  hebrewConsonants,
  indexMultiwordPhrases,
  lemmaWordCorresponds,
  wordsCorrespond,
} from '../../scripts/lib/transliteration-integrity'

const PSALM_23_1 =
  'מִזְמוֹר לְדָוִד יְהוָה רֹעִי לֹא אֶחְסָר'
const PSALM_23_1_EXPECTED = 'mizmôr lədāwīd/ yhwh rōʿīy/ lōʾ ʾeḥsār'
const ZECHARIAH_10_3 =
  'עַל הָרֹעִים חָרָה אַפִּי וְעַל הָעַתּוּדִים אֶפְקֹד כִּי פָקַד יְהוָה צְבָאוֹת אֶת עֶדְרוֹ אֶת בֵּית יְהוּדָה'
const ZECHARIAH_10_3_EXPECTED =
  'ʿal hārōʿîm ḥārâ ʾappî wəʿal hāʿattûdîm ʾepqōd kî pāqad yhwh ṣəbāʾôt ʾet ʿedrô ʾet bêt yəhûdâ'
const SECOND_KINGS_10_12 =
  'וַיָּקָם וַיָּבֹא וַיֵּלֶךְ שֹׁמְרוֹן הוּא בֵּית עֵקֶד הָרֹעִים בַּדָּרֶךְ'
const SECOND_KINGS_10_12_EXPECTED =
  'wayyāqom wayyābōʾ wayyēlek šōmərôn hûʾ bêt ʿeqed hārōʿîm baddārek'
const OBED_EDOM = 'וְעֹבֵד אֱדֹם בָּנִים'
const OBED_EDOM_EXPECTED = 'wəʿōbēd ʾĕdōm bānîm'
const FIRST_CHRONICLES_5_6 =
  'בְּאֵרָה בְנוֹ אֲשֶׁר הֶגְלָה תִּלְּגַת פִּלְנְאֶסֶר מֶלֶךְ אַשּׁוּר'
const FIRST_CHRONICLES_5_6_EXPECTED = 'bəʾērâ bənô ʾăšer heglâ tilləgat pilnəʾeser melek ʾaššûr'

const phrases = indexMultiwordPhrases([
  {
    strongsNumber: 'H1044',
    language: 'hebrew',
    lemma: 'בֵּית־עֵקֶד הָרֹעִים',
    transliteration: 'bet-e.qed ha.ro.im',
  },
  { strongsNumber: 'H1035', language: 'hebrew', lemma: 'בֵּית לֶחֶם', transliteration: 'bet le.chem' },
  { strongsNumber: 'H5654', language: 'hebrew', lemma: 'עֹבֵד אֱדֹם', transliteration: 'o.ved e.dom' },
  { strongsNumber: 'H8407', language: 'hebrew', lemma: 'תִּגְלַת פִּלְאֶסֶר', transliteration: 'tig.lat pil.e.ser' },
])

function row(originalText: string, transliteration: string, language = 'hebrew') {
  return {
    id: 'row',
    reference: 'Test 1:1',
    source_language: language,
    original_text: originalText,
    transliteration,
  }
}

describe('foldTransliteration', () => {
  it('ignores marks, case and punctuation', () => {
    expect(foldTransliteration('Mizmôr  lədāwīd/')).toBe('mizmor ledawid')
    expect(foldTransliteration('bet-e.qed')).toBe('bet e qed')
  })
})

describe('hebrewConsonants', () => {
  it('keeps letters and drops points and accents', () => {
    expect(hebrewConsonants('בֵּית־עֵקֶד')).toBe('bytqd')
    expect(hebrewConsonants('הָרֹעִים')).toBe('hrym')
  })
})

describe('wordsCorrespond', () => {
  it('does not let a prefix stand in for a proper noun', () => {
    // The permissive first draft matched `b` (the preposition) to `byt`
    // (Beth), which silently excused twenty contaminated rows.
    expect(wordsCorrespond('בֵּית', 'בְּ')).toBe(false)
    expect(wordsCorrespond('עֵקֶד', 'קָדִים')).toBe(false)
  })

  it('accepts a defective spelling of the same name', () => {
    expect(wordsCorrespond('אֱדֹם', 'אֱדוֹם')).toBe(true)
    expect(wordsCorrespond('הַיְשִׁמֹת', 'הַיְשִׁימוֹת')).toBe(true)
  })

  it('reads the lexicon kaf digraph as a kaf, not a het', () => {
    // `me.lekh` -> mlkh would stop matching the academic `melek` and turn every
    // Ebed-melech into a reported contamination.
    expect(wordsCorrespond('me.lekh', 'melek')).toBe(true)
    expect(wordsCorrespond('cha.ser', 'ḥāsēr')).toBe(true)
  })
})

describe('lemmaWordCorresponds', () => {
  it('tolerates the Bible’s own spelling of a foreign name', () => {
    expect(lemmaWordCorresponds('תִּגְלַת', 'תִּלְּגַת')).toBe(true)
    expect(lemmaWordCorresponds('פִּלְאֶסֶר', 'פִּלְנְאֶסֶר')).toBe(true)
    expect(lemmaWordCorresponds('הַצְּבָיִם', 'צְבָיִים')).toBe(true)
  })

  it('refuses the short-word multiset trap', () => {
    // בית (bt) and טוב (tb) share a multiset. If that excused the phrase, every
    // Beth-eked contamination would pass.
    expect(lemmaWordCorresponds('בֵּית', 'טוֹב')).toBe(false)
    expect(lemmaWordCorresponds('הָרֹעִים', 'רֹעִי')).toBe(false)
  })
})

describe('classifyTransliteration', () => {
  it('calls a value that equals the app transliteration exact', () => {
    const result = classifyTransliteration(row(PSALM_23_1, PSALM_23_1_EXPECTED), PSALM_23_1_EXPECTED, phrases)
    expect(result.verdict).toBe('exact')
  })

  it('treats the legacy dotted scheme as drift, not contamination', () => {
    const result = classifyTransliteration(row(PSALM_23_1, 'miz.mor david YHWH ro.i lo e.ch.sar'), PSALM_23_1_EXPECTED, phrases)
    expect(result.verdict).toBe('scheme-drift')
    expect(result.foreign).toHaveLength(0)
  })

  it('flags Beth-eked in Psalm 23:1', () => {
    const result = classifyTransliteration(
      row(PSALM_23_1, 'miz.mor david YHWH bet-e.qed ha.ro.im lo cha.ser'),
      PSALM_23_1_EXPECTED,
      phrases,
    )
    expect(result.verdict).toBe('contaminated')
    expect(result.foreign.map((hit) => hit.strongsNumber)).toContain('H1044')
  })

  it('does not flag Beth-eked in 2 Kings 10:12, where the verse writes it', () => {
    const result = classifyTransliteration(
      row(SECOND_KINGS_10_12, 'qum bo ya.lakh sho.me.ron hu bet-e.qed ha.ro.im derech'),
      SECOND_KINGS_10_12_EXPECTED,
      phrases,
    )
    expect(result.verdict).toBe('scheme-drift')
    expect(result.foreign).toHaveLength(0)
  })

  it('flags a phrase whose words are present but not as a run', () => {
    // Zechariah 10:3 has both הרועים and בית, but never Beth-eked. Multiset
    // presence is not evidence; the run is.
    const result = classifyTransliteration(
      row(ZECHARIAH_10_3, 'al bet-e.qed ha.ro.im cha.rah aph'),
      ZECHARIAH_10_3_EXPECTED,
      phrases,
    )
    expect(result.verdict).toBe('contaminated')
  })

  it('accepts a multiword name the verse actually writes', () => {
    const result = classifyTransliteration(
      row(OBED_EDOM, 'o.ved e.dom o.ved e.dom ben'),
      OBED_EDOM_EXPECTED,
      phrases,
    )
    expect(result.verdict).toBe('scheme-drift')
    expect(result.foreign).toHaveLength(0)
  })

  it('does not flag a name the verse spells differently', () => {
    // 1 Chronicles 5:6 writes Tilgath-pilneser; the lexicon has
    // Tiglath-pileser. Same person, and the verse is what the row is about.
    const result = classifyTransliteration(
      row(FIRST_CHRONICLES_5_6, 'be.e.rah ben a.sher ga.lah tig.lat pil.e.ser melekh ash.shur'),
      FIRST_CHRONICLES_5_6_EXPECTED,
      phrases,
    )
    expect(result.verdict).toBe('scheme-drift')
    expect(result.foreign).toHaveLength(0)
  })

  it('reports an absent transliteration', () => {
    expect(classifyTransliteration(row(PSALM_23_1, ''), PSALM_23_1_EXPECTED, phrases).verdict).toBe('absent')
  })

  it('refuses to judge a row whose text is in another language', () => {
    expect(classifyTransliteration(row('Ἐν ἀρχῇ ἦν ὁ λόγος', 'en arche'), 'en arkhē', phrases).verdict).toBe(
      'unclassifiable',
    )
  })
})
