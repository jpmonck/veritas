/**
 * `aiv-14`: the extractor and frame gaps the 2026-11-17 full-canon warm exposed.
 *
 * `docs/audits/2026-11-17-contradiction-triage.md` measured 101 of 116
 * `contradicted` rows as extractor or frame defects rather than wrong prose.
 * The fixes are graded here so they cannot be read as blanket leniency:
 *
 *   - A1: a Hebrew clitic, suffix or acrostic letter is a morpheme, not a word;
 *   - A3: a denied, variant, absent or compared word is named, not asserted;
 *   - A4: a construction's ellipsis may join runs longer than one word;
 *   - A5: "Hebrew 60:7" names a language, not the book of Hebrews;
 *   - A2: a form the verse carries only with a clitic is unresolved, and the
 *     two conditions that make it so are the corpus's own filing, never a stem.
 *
 * The counterexamples the earlier audits rejected stay contradicted, and they
 * are re-asserted here because every one of these paths runs through the same
 * `formScopedToStudyVerse` code.
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '@/lib/verification/extract'
import { extractCitations } from '@/lib/verification/references'
import { weakSegmentMatch } from '@/lib/verification/quote'
import type {
  Claim,
  Language,
  LemmaLookup,
  Oracle,
  VerseEvidence,
  VerseToken,
} from '@/lib/verification/types'
import { verifyClaims } from '@/lib/verification/verify'

function token(form: string, strongs?: string, lemma?: string): VerseToken {
  return { form, ...(strongs ? { strongs } : {}), ...(lemma ? { lemma } : {}) }
}

/**
 * The corpus's form→entry index, frozen, as `lexicon_forms_for` answers it for
 * the forms these tests name. A form absent from this table is absent from the
 * corpus, which is what the Hebrew short-form cases turn on.
 */
const HEBREW_INDEX: Array<{ form: string; strongs: string; lemma: string; occurrences: number }> = [
  // Psalms 7:9's וּכְתֻמִּי is H8537 תֹּם.
  { form: 'תֻּמִּי', strongs: 'H8537', lemma: 'תֹּם', occurrences: 4 },
]

const HEBREW_VERSES: Record<string, VerseToken[]> = {
  // Psalms 42:7 — the study verse, carrying the wave word with its suffix.
  'Psalms 42:7': [
    token('תְּהוֹם', 'H8415', 'תְּהוֹם'),
    token('אֶל', 'H413', 'אֶל'),
    token('קוֹרֵא', 'H7121', 'קָרָא'),
    token('לְ/קוֹל', 'H6963', 'קוֹל'),
    token('צִנּוֹרֶי/ךָ', 'H6794', 'צִנּוֹר'),
    token('מִשְׁבָּרֶי/ךָ', 'H4867', 'מִשְׁבָּר'),
    token('וְ/גַלֶּי/ךָ', 'H1530', 'גַּל'),
    token('עָלַי', 'H5921', 'עַל'),
    token('עָבָרוּ', 'H5674', 'עָבַר'),
  ],
  // Psalms 69:2 — the comparison citation the insight names; it does not
  // carry the wave word, which is what makes the binding wrong.
  'Psalms 69:2': [
    token('תְּהוֹם', 'H8415', 'תְּהוֹם'),
    token('מַיִם', 'H4325', 'מַיִם'),
    token('בָּאוּ', 'H935', 'בּוֹא'),
  ],
  // Psalms 7:8 — the study verse; it does not carry H8537.
  'Psalms 7:8': [
    token('יְהוָה', 'H3068', 'יְהֹוָה'),
    token('עַמִּים', 'H5971', 'עַם'),
  ],
  // Psalms 7:9 — the adjacent verse that carries it.
  'Psalms 7:9': [
    token('וְ/כְתֻמִּי', 'H8537', 'תֹּם'),
    token('עָלַי', 'H5921', 'עַל'),
  ],
}

const GREEK_VERSES: Record<string, VerseToken[]> = {
  // Jude 1:21 — the noun ἀγάπῃ (G26), not the verb ἀγαπάω (G25).
  'Jude 1:21': [
    token('ἑαυτοὺς', 'G1438', 'ἑαυτοῦ'),
    token('ἐν', 'G1722', 'ἐν'),
    token('ἀγάπῃ', 'G26', 'ἀγάπη'),
    token('θεοῦ', 'G2316', 'θεός'),
  ],
  // Luke 4:40 — τὰς χεῖρας ἐπιτιθεὶς, which the insight prints fronted.
  'Luke 4:40': [
    token('ἑνὶ', 'G1520', 'εἷς'),
    token('ἑκάστῳ', 'G1538', 'ἕκαστος'),
    token('αὐτῶν', 'G846', 'αὐτός'),
    token('τὰς'),
    token('χεῖρας', 'G5495', 'χείρ'),
    token('ἐπιτιθεὶς', 'G2007', 'ἐπιτίθημι'),
    token('ἐθεράπευεν', 'G2323', 'θεραπεύω'),
  ],
  // John 1:35 — τῶν μαθητῶν αὐτοῦ, which a scattered ellipsis span reverses.
  'John 1:35': [
    token('τῶν'),
    token('μαθητῶν', 'G3101', 'μαθητής'),
    token('αὐτοῦ', 'G846', 'αὐτός'),
  ],
  // Mark 15:47 — τέθειται, never τίθειται.
  'Mark 15:47': [
    token('ἐθεώρουν', 'G2334', 'θεωρέω'),
    token('ποῦ', 'G4226', 'ποῦ'),
    token('τέθειται', 'G5087', 'τίθημι'),
  ],
}

const GREEK_INDEX: Array<{ form: string; strongs: string; lemma: string; occurrences: number }> = [
  { form: 'ἀγαπάω', strongs: 'G25', lemma: 'ἀγαπάω', occurrences: 143 },
]

function oracleFor(language: Language): Oracle {
  return {
    async verse(book, chapter, verse, verseLanguage): Promise<VerseEvidence | null> {
      const reference = `${book} ${chapter}:${verse}`
      const table = verseLanguage === 'greek' ? GREEK_VERSES : HEBREW_VERSES
      const tokens = table[reference]
      if (!tokens) return null
      return { reference, book, chapter, verse, language: verseLanguage, tokens }
    },
    async chapterLastVerse() {
      return null
    },
    async lemmatise(forms: string[], l): Promise<LemmaLookup[]> {
      if (l !== language) return []
      const index = language === 'greek' ? GREEK_INDEX : HEBREW_INDEX
      return forms.flatMap((form) => {
        const row = index.find((entry) => entry.form === form)
        // A form the corpus files under nothing yields no row at all.
        if (!row) return []
        return [{ form, strongs: row.strongs, lemma: row.lemma, occurrences: row.occurrences }]
      })
    },
  }
}

function formClaim(id: string, verse: string, form: string, language: Language): Claim {
  return {
    id: `${id}#lexical-form:0`,
    surface: 'aiv',
    field: id,
    text: form,
    kind: 'lexical',
    asserted: 'form',
    verse,
    language,
    form,
  }
}

function quoteClaim(id: string, verse: string, quote: string, language: Language): Claim {
  return {
    id: `${id}#quote-occurrence:0`,
    surface: 'aiv',
    field: id,
    text: quote,
    kind: 'quote',
    quote,
    ref: verse,
    bound: true,
    framed: true,
    script: language === 'greek' ? 'greek' : 'hebrew',
  }
}

async function judge(reference: string, language: Language, claim: Claim) {
  const tokens = (language === 'greek' ? GREEK_VERSES : HEBREW_VERSES)[reference]
  const { results } = await verifyClaims([claim], {
    reference,
    language,
    tokens,
    oracle: oracleFor(language),
  })
  expect(results).toHaveLength(1)
  return results[0]
}

function extract(insight: string, reference: string, language: Language, verseForms: string[]) {
  return extractAivClaims(
    { translation: '', insights: [insight], wordStudies: [] },
    { reference, language, verseForms, promptLexicalLimit: 8 },
  )
}

describe('aiv-14 A1 — a Hebrew morpheme is not a word', () => {
  it('does not read the prefixed preposition בְּ as a word claim', () => {
    const { claims } = extract(
      'The prefixed preposition בְּ marks the instrument: "with" or "by".',
      'Psalms 42:7',
      'hebrew',
      ['תְּהוֹם'],
    )
    expect(claims.filter((claim) => claim.kind === 'lexical')).toEqual([])
  })

  it('does not read a suffix morpheme or an acrostic letter as a word claim', () => {
    for (const insight of [
      'The 3ms suffix ־ו on the verb marks the object.',
      'The psalm is acrostic: each line begins with a successive letter, here א.',
    ]) {
      const { claims } = extract(insight, 'Psalms 42:7', 'hebrew', ['תְּהוֹם'])
      expect(claims.filter((claim) => claim.kind === 'lexical')).toEqual([])
    }
  })

  it('still reads a real Hebrew word in the same sentence as a form claim', () => {
    const { claims } = extract(
      'The noun צִנּוֹר (waterfall) pictures the deluge.',
      'Psalms 42:7',
      'hebrew',
      ['צִנּוֹרֶי/ךָ'],
    )
    expect(claims.some((claim) => claim.kind === 'lexical')).toBe(true)
  })
})

describe('aiv-14 A3 — denial, variant and absence frames', () => {
  it('does not assert a denied quotation', () => {
    const { claims } = extract(
      'The verse does not say ὁ θεὸς εἷς ἐστιν; it keeps the Shema’s words in a different order.',
      'Mark 12:32',
      'greek',
      ['θεός'],
    )
    expect(claims.filter((claim) => claim.kind === 'quote')).toEqual([])
  })

  it('does not assert a word named only as a textual variant', () => {
    const { claims } = extract(
      'A textual variant reads υἱὸς where the SBLGNT prints ἐκλεκτός.',
      'John 1:34',
      'greek',
      ['ἐκλεκτός'],
    )
    expect(claims.filter((claim) => claim.kind === 'lexical')).toEqual([])
  })

  it('does not assert a word the prose declares absent from the source text', () => {
    const { claims } = extract(
      'There is no ἀγάπη in the greek text, though the idea is present.',
      'John 21:15',
      'greek',
      ['ἀγαπάω'],
    )
    expect(claims.filter((claim) => claim.kind === 'lexical')).toEqual([])
  })
})

describe('aiv-14 A4 — a construction may join runs longer than one word', () => {
  it('withholds a contradiction when each run is a reordered contiguous phrase', async () => {
    const result = await judge(
      'Luke 4:40',
      'greek',
      quoteClaim('insights[0]', 'Luke 4:40', 'ἑνὶ ἑκάστῳ... ἐπιτιθεὶς τὰς χεῖρας', 'greek'),
    )
    expect(result.verdict).toBe('unresolved')
    expect(result.evidence).toContain('names a construction')
  })

  it('keeps a scattered ellipsis span contradicted', async () => {
    // τῶν αὐτοῦ...μαθητῶν is not a reordering of a contiguous phrase: the verse
    // writes τῶν μαθητῶν αὐτοῦ, so the words are scattered across it.
    const result = await judge(
      'John 1:35',
      'greek',
      quoteClaim('insights[0]', 'John 1:35', 'τῶν αὐτοῦ...μαθητῶν', 'greek'),
    )
    expect(result.verdict).toBe('contradicted')
  })
})

describe('aiv-14 A5 — a language label is not a book', () => {
  it('does not read "Hebrew 60:7" as the book of Hebrews', () => {
    const citations = extractCitations('The Hebrew 60:7 reads נָשָׂא.')
    expect(citations.some((citation) => /hebrews/i.test(citation.book))).toBe(false)
  })

  it('still reads a real Hebrews citation', () => {
    const citations = extractCitations('as Hebrews 11:1 says')
    expect(citations.some((citation) => /hebrews/i.test(citation.book))).toBe(true)
  })
})

describe('aiv-14 A2 — a form the study verse carries only with a clitic', () => {
  it('scopes a form claim to the study verse when the corpus files it under nothing', async () => {
    // The insight is bound to Psalms 69:2 (its comparison citation), but the
    // word is the study verse's own מִשְׁבָּרֶיךָ. The index has no entry for the
    // absolute plural, so the identity test is the clitic-tolerant comparison —
    // and the grade is unresolved, never supported.
    const result = await judge(
      'Psalms 42:7',
      'hebrew',
      formClaim('insights[2]', 'Psalms 69:2', 'מִשְׁבָּרִים', 'hebrew'),
    )
    expect(result.verdict).toBe('unresolved')
    expect(result.check).toBe('weak')
    expect(result.evidence).toContain('Psalms 42:7')
    expect(result.evidence).toContain('once clitics are ignored')
  })

  it('offers the adjacent verse for a versification shift, as unresolved', async () => {
    // Psalms 7:8 does not carry H8537; 7:9 does. Hebrew numbering shifts by one
    // against the English in the Psalms, so the claim is not a fabrication.
    const result = await judge(
      'Psalms 7:8',
      'hebrew',
      formClaim('insights[1]', 'Psalms 7:8', 'תֻּמִּי', 'hebrew'),
    )
    expect(result.verdict).toBe('unresolved')
    expect(result.evidence).toContain('another versification')
  })

  it('rejects ἀγαπάω (G25) against the verse’s ἀγάπῃ (G26) through the same path', async () => {
    const result = await judge(
      'Jude 1:21',
      'greek',
      formClaim('insights[0]', 'Jude 1:21', 'ἀγαπάω', 'greek'),
    )
    expect(result.verdict).toBe('contradicted')
    expect(result.check).toBe('sound')
  })

  it('rejects τίθειται where the verse prints τέθειται', async () => {
    const result = await judge(
      'Mark 15:47',
      'greek',
      formClaim('insights[0]', 'Mark 15:47', 'τίθειται', 'greek'),
    )
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('Mark 15:47')
  })
})

describe('aiv-14 weakSegmentMatch', () => {
  it('joins the occurrence row’s morpheme split before comparing', () => {
    // Nehemiah 4:4 stores the word as וּ/תְנֵ֥/ם; the final radical is its own
    // segment. Comparing only the segments misses the word.
    expect(weakSegmentMatch('hebrew', 'תְּנֵם', ['וּ/תְנֵ֥/ם'])).toBe('וּ/תְנֵ֥/ם')
  })

  it('sees a plural ending as morphology, not a different word', () => {
    expect(weakSegmentMatch('hebrew', 'מִשְׁבָּרִים', ['מִשְׁבָּרֶ֥י/ךָ'])).not.toBeNull()
  })

  it('still refuses a two-consonant skeleton', () => {
    // נוּחַ reduces to נח; two radical letters are not enough to identify a word.
    expect(weakSegmentMatch('hebrew', 'נוּחַ', ['וַ/יַּנַּח'])).toBeNull()
  })

  it('compares Greek segments exactly, so a misspelling never matches', () => {
    expect(weakSegmentMatch('greek', 'τίθειται', ['τέθειται'])).toBeNull()
    expect(weakSegmentMatch('greek', 'ἀγαπάω', ['ἀγάπῃ'])).toBeNull()
  })
})
