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
import { elisionOnlyGaps, reorderedOverElisions, weakSegmentMatch } from '@/lib/verification/quote'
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
  // `aiv-15`. 2 Kings 12:21 writes the ketiv יוֹזָבָד, which the form index files
  // under H3107; the occurrence row is lemmatised as the qere יוֹזָכָר (H3108).
  { form: 'יוֹזָבָד', strongs: 'H3107', lemma: 'יוֹזָבָד', occurrences: 2 },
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
  // `aiv-15` Job 3. The stored verse writes the ketiv יוֹזָבָד; the occurrence
  // row is lemmatised as the qere יוֹזָכָר (H3108).
  '2 Kings 12:21': [
    token('וְ/יוֹזָבָ֣ד', 'H3108', 'יוֹזָכָר'),
    token('בֶּן', 'H1121', 'בֵּן'),
    token('שִׁמְעָת', 'H8100', 'שִׁמְעָת'),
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
  // `aiv-15` Job 1. Matthew 11:30 is the study verse; Matthew 23:4 is the
  // citation the word study prints after a gloss, where φορτία βαρέα occurs.
  'Matthew 11:30': [
    token('ὁ'),
    token('γάρ', 'G1063', 'γάρ'),
    token('ζυγός', 'G2218', 'ζυγός'),
    token('μου', 'G1473', 'ἐγώ'),
    token('χρηστός', 'G5543', 'χρηστός'),
    token('καὶ', 'G2532', 'καί'),
    token('τὸ'),
    token('φορτίον', 'G5413', 'φορτίον'),
    token('μου', 'G1473', 'ἐγώ'),
    token('ἐλαφρόν', 'G1645', 'ἐλαφρός'),
    token('ἐστιν', 'G1510', 'εἰμί'),
  ],
  'Matthew 23:4': [
    token('δεσμεύουσιν', 'G1195', 'δεσμεύω'),
    token('δὲ', 'G1161', 'δέ'),
    token('φορτία', 'G5413', 'φορτίον'),
    token('βαρέα', 'G926', 'βαρύς'),
    token('καὶ', 'G2532', 'καί'),
    token('ἐπιτιθέασιν', 'G2007', 'ἐπιτίθημι'),
  ],
  // `aiv-15` Job 1. Romans 3:21 opens the cited range 3:21–26 with the phrase
  // the insight quotes; 3:22 writes δικαιοσύνη δὲ θεοῦ.
  'Romans 3:22': [
    token('δικαιοσύνη', 'G1343', 'δικαιοσύνη'),
    token('δὲ', 'G1161', 'δέ'),
    token('θεοῦ', 'G2316', 'θεός'),
    token('διὰ', 'G1223', 'διά'),
    token('πίστεως', 'G4102', 'πίστις'),
  ],
  'Romans 3:21': [
    token('νυνὶ', 'G3570', 'νυνί'),
    token('δὲ', 'G1161', 'δέ'),
    token('χωρὶς', 'G5565', 'χωρίς'),
    token('νόμου', 'G3551', 'νόμος'),
    token('δικαιοσύνη', 'G1343', 'δικαιοσύνη'),
    token('θεοῦ', 'G2316', 'θεός'),
    token('πεφανέρωται', 'G5319', 'φανερόω'),
  ],
  // `aiv-15` Job 2: the study verse's own words, with only an elidable word
  // between them or the words reordered.
  'Acts 2:33': [
    token('τῇ'),
    token('δεξιᾷ', 'G1188', 'δεξιός'),
    token('οὖν', 'G3767', 'οὖν'),
    token('τοῦ'),
    token('θεοῦ', 'G2316', 'θεός'),
    token('ὑψωθεὶς', 'G5312', 'ὑψόω'),
  ],
  'Luke 9:58': [
    token('ὁ'),
    token('δὲ', 'G1161', 'δέ'),
    token('υἱὸς', 'G5207', 'υἱός'),
    token('τοῦ'),
    token('ἀνθρώπου', 'G444', 'ἄνθρωπος'),
    token('οὐκ', 'G3756', 'οὐ'),
    token('ἔχει', 'G2192', 'ἔχω'),
  ],
  'John 8:7': [
    token('πρῶτος', 'G4413', 'πρῶτος'),
    token('ἐπ’', 'G1909', 'ἐπί'),
    token('αὐτὴν', 'G846', 'αὐτός'),
    token('τὸν'),
    token('βαλέτω', 'G906', 'βάλλω'),
    token('λίθον', 'G3037', 'λίθος'),
  ],
  'Matthew 14:3': [
    token('καὶ', 'G2532', 'καί'),
    token('ἐν', 'G1722', 'ἐν'),
    token('τῇ'),
    token('φυλακῇ', 'G5438', 'φυλακή'),
    token('ἀπέθετο', 'G5087', 'ἀποτίθημι'),
  ],
  // Revelation 15:1 — the span skips ἐν τῷ οὐρανῷ, which is not elidable.
  'Revelation 15:1': [
    token('σημεῖον', 'G4592', 'σημεῖον'),
    token('ἐν', 'G1722', 'ἐν'),
    token('τῷ'),
    token('οὐρανῷ', 'G3772', 'οὐρανός'),
    token('μέγα', 'G3173', 'μέγας'),
    token('καὶ', 'G2532', 'καί'),
    token('θαυμαστόν', 'G2298', 'θαυμαστός'),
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

  it('matches a short Hebrew form exactly before applying the length floor', () => {
    // `aiv-15`. The exact comparison ran only after "the skeleton is under three
    // characters", so a short noun could never reach it. Nahum 2:7's הֻצַּב is
    // the joined consonants of the verse's הַ/צַּ֖ב and was reported as an
    // absent word. The floor itself is not lowered: a skeleton is still only
    // consulted at three characters or more.
    //
    // A suffixed short form (2 Kings 12:2's הוֹרָה against הוֹרָ֔/הוּ) is not
    // reached this way, because the corpus splits the final radical into the
    // suffix's segment. That case is resolved by a `lexicon_form_filings` row
    // instead — the corpus names the entry, which is the narrow form of the
    // rule and not a stem match.
    expect(weakSegmentMatch('hebrew', 'הֻצַּב', ['הַ/צַּ֖ב'])).toBe('הַ/צַּ֖ב')
    expect(weakSegmentMatch('hebrew', 'הוֹרָה', ['הוֹרָ֔/הוּ'])).toBeNull()
  })
})

describe('aiv-15 Job 1 — a citation is honoured on the evidence', () => {
  const studyOf = (significance: string) =>
    extractAivClaims(
      {
        translation: 'For my yoke is easy and my burden is light.',
        insights: [],
        wordStudies: [{ word: 'φορτίον', definition: 'burden', significance }],
      },
      { reference: 'Matthew 11:30', language: 'greek', verseForms: ['φορτίον'], promptLexicalLimit: 8 },
    )

  it('supports a quotation that occurs verbatim at the citation after a gloss', async () => {
    // The A4 frame rule still refuses to move the *binding* — prose sits between
    // the quotation and "(Matthew 23:4)" — and that is right: a parenthetical
    // can be a parallel. It is not right that the verifier then checks only
    // Matthew 11:30, which does not contain φορτία βαρέα, and calls the phrase
    // "possibly belonging to an uncited passage".
    const { claims } = studyOf(
      "Contrasts with the 'heavy burdens' (φορτία βαρέα) the Pharisees lay on others (Matthew 23:4); Jesus' burden is proportionate and bearable.",
    )
    const quote = claims.find(
      (claim): claim is Extract<Claim, { kind: 'quote' }> =>
        claim.kind === 'quote' && claim.text.includes('βαρέα'),
    )
    expect(quote).toBeDefined()
    expect(quote!.ref).toBe('Matthew 11:30')
    expect(quote!.candidateRefs?.map((candidate) => candidate.ref)).toContain('Matthew 23:4')
    const result = await judge('Matthew 11:30', 'greek', quote!)
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('Matthew 23:4')
  })

  it('searches every verse of a cited range', async () => {
    // The insight quotes δικαιοσύνη θεοῦ and then names "Romans 3:21–26". The
    // binder lands on the study verse, where δέ interrupts the phrase; 3:21,
    // the first verse of the cited range, prints it verbatim.
    const { claims } = extractAivClaims(
      {
        translation: 'The righteousness of God through faith in Jesus Christ for all who believe.',
        insights: [
          "The phrase 'righteousness of God' (δικαιοσύνη θεοῦ) carries a double semantic force: God's own covenant faithfulness and the status he gives. In Romans 3:21–26 Paul presents this righteousness as revealed apart from law.",
        ],
        wordStudies: [],
      },
      { reference: 'Romans 3:22', language: 'greek', verseForms: ['δικαιοσύνη'], promptLexicalLimit: 8 },
    )
    const quote = claims.find(
      (claim): claim is Extract<Claim, { kind: 'quote' }> =>
        claim.kind === 'quote' && claim.text.includes('θεοῦ'),
    )
    expect(quote).toBeDefined()
    expect(quote!.ref).toBe('Romans 3:22')
    const result = await judge('Romans 3:22', 'greek', quote!)
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('Romans 3:21')
  })

  it('does not verify a quotation the nearby citation does not contain', async () => {
    const claim: Claim = {
      id: 'insights[0]#quote-occurrence:0',
      surface: 'aiv',
      field: 'insights[0]',
      text: 'φορτία βαρέα',
      kind: 'quote',
      quote: 'φορτία βαρέα',
      ref: 'Matthew 11:30',
      bound: true,
      framed: true,
      script: 'greek',
      candidateRefs: [{ ref: 'Matthew 23:2' }],
    }
    const result = await judge('Matthew 11:30', 'greek', claim)
    expect(result.verdict).toBe('unresolved')
    expect(result.evidence).toContain('uncited passage')
  })
})

describe('aiv-15 Job 2 — an elided particle or a normalised order is not a contradiction', () => {
  it('withholds a contradiction when only a postpositive particle is elided', async () => {
    for (const [reference, quote, elided] of [
      ['Acts 2:33', 'τῇ δεξιᾷ τοῦ θεοῦ', 'ουν'],
      ['Luke 9:58', 'ὁ υἱὸς τοῦ ἀνθρώπου', 'δε'],
    ] as const) {
      const result = await judge(reference, 'greek', quoteClaim('insights[0]', reference, quote, 'greek'))
      expect(result.verdict, reference).toBe('unresolved')
      expect(result.check, reference).toBe('weak')
      expect(result.evidence, reference).toContain(elided)
    }
  })

  it('withholds a contradiction for the verse’s words in the model’s order', async () => {
    const john = await judge(
      'John 8:7',
      'greek',
      quoteClaim('insights[0]', 'John 8:7', 'τὸν λίθον βαλέτω', 'greek'),
    )
    expect(john.verdict).toBe('unresolved')
    expect(john.check).toBe('weak')

    // Matthew 14:3 moves the verb in front of its phrase; the only word between
    // them is the article τῇ.
    const matthew = await judge(
      'Matthew 14:3',
      'greek',
      quoteClaim('insights[0]', 'Matthew 14:3', 'ἀπέθετο ἐν φυλακῇ', 'greek'),
    )
    expect(matthew.verdict).toBe('unresolved')
    expect(matthew.evidence).toContain('τη')
  })

  it('still contradicts a span that skips a word with content', async () => {
    // ἐν τῷ οὐρανῷ is not a particle; a phrase that steps over it is a different
    // phrase, and Revelation 15:1's insight is contradicted as before.
    const result = await judge(
      'Revelation 15:1',
      'greek',
      quoteClaim('insights[0]', 'Revelation 15:1', 'σημεῖον μέγα καὶ θαυμαστόν', 'greek'),
    )
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('ουρανω')
  })

  it('keeps ἐκ outside the elidable set, so Ephesians 3:20 still fails', () => {
    // The boundary in one place: a preposition is content. `ἐκ` is absent from
    // Ephesians 3:20, and neither the elision rule nor the order rule may pass
    // over it.
    expect(elisionOnlyGaps(['εκ'], 'greek')).toBe(false)
    expect(elisionOnlyGaps(['ουν'], 'greek')).toBe(true)
    // The same assertion for the verb classes the form path rejects.
    expect(elisionOnlyGaps(['αγαπη'], 'greek')).toBe(false)
    expect(elisionOnlyGaps(['λογος'], 'greek')).toBe(false)
    const ephesians = [
      'τω',
      'δε',
      'δυναμενω',
      'υπερ',
      'παντα',
      'ποιησαι',
      'υπερεκπερισσοῦ'.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
    ]
    expect(reorderedOverElisions(['υπερ', 'παντα', 'εκ', 'ποιησαι'], ephesians, 'greek')).toBeNull()
    expect(reorderedOverElisions(['ποιησαι', 'υπερ', 'παντα'], ephesians, 'greek')).not.toBeNull()
  })
})

describe('aiv-15 Job 3 — ketiv/qere and short Hebrew forms', () => {
  it('sees the ketiv the verse writes where the row is lemmatised as the qere', async () => {
    // The prose names יוֹזָבָד, the consonants 2 Kings 12:21 prints. The form
    // index files that spelling under H3107 and the occurrence row carries the
    // qere reading יוֹזָכָר (H3108), so a Strong's+lemma comparison can only see
    // a mismatch. The written form is evidence for the claim, not for the
    // lexeme, so the grade is unresolved.
    const result = await judge(
      '2 Kings 12:21',
      'hebrew',
      {
        id: 'wordStudies[0].word#lexical-lemma:0',
        surface: 'aiv',
        field: 'wordStudies[0].word',
        text: 'יוֹזָבָד',
        kind: 'lexical',
        asserted: 'lexeme',
        verse: '2 Kings 12:21',
        language: 'hebrew',
        form: 'יוֹזָבָד',
      },
    )
    expect(result.verdict).toBe('unresolved')
    expect(result.check).toBe('weak')
    expect(result.evidence).toContain('ketiv/qere')
  })
})
