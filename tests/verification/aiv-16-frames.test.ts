/**
 * `aiv-16`: what the 2026-11-18 triage of the 219 `contradicted` rows found.
 *
 * Two changes, both of which can only withhold a contradiction:
 *
 *   - B1: a citation of a work outside the canon is unadjudicable, not false;
 *   - B2: the frame markers the batch exposed ("compounded from", "the same
 *     root", "distinguishing it from", "contrasts with", "implied from", "the
 *     previous verse's", "the surrounding verses", "the concept of",
 *     "wordplay on", "prefixed", "negating", "which would be").
 *
 * The negative invariants are re-asserted at the bottom. The triage measured
 * roughly forty rows where the prose cites an inflected or plural form and the
 * verse prints another, and it declined the one rule that would close them — a
 * Greek stem match — for the same reason `aiv-12` declined it: it would also
 * accept ἀγαπάω for ἀγάπῃ and hide τίθειται for τέθειται.
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '@/lib/verification/extract'
import { extractCitations, isExtraCanonicalWork } from '@/lib/verification/references'
import type {
  CitationClaim,
  Claim,
  Language,
  LemmaLookup,
  Oracle,
  QuoteClaim,
  VerseEvidence,
  VerseToken,
} from '@/lib/verification/types'
import { verifyClaims } from '@/lib/verification/verify'

function token(form: string, strongs?: string, lemma?: string): VerseToken {
  return { form, ...(strongs ? { strongs } : {}), ...(lemma ? { lemma } : {}) }
}

const GREEK_VERSES: Record<string, VerseToken[]> = {
  // Jude 1:21 — ἀγάπῃ (G26), never ἀγαπάω.
  'Jude 1:21': [
    token('ἑαυτοὺς', 'G1438', 'ἑαυτοῦ'),
    token('ἐν', 'G1722', 'ἐν'),
    token('ἀγάπῃ', 'G26', 'ἀγάπη'),
    token('θεοῦ', 'G2316', 'θεός'),
  ],
  // John 1:1 — λόγος (G3056), never λέγω.
  'John 1:1': [
    token('Ἐν', 'G1722', 'ἐν'),
    token('ἀρχῇ', 'G746', 'ἀρχή'),
    token('ἦν', 'G1510', 'εἰμί'),
    token('ὁ'),
    token('λόγος', 'G3056', 'λόγος'),
  ],
  // Matthew 9:9 — the tax office (τελώνιον, G5058), not the collector.
  'Matthew 9:9': [
    token('ἐπὶ', 'G1909', 'ἐπί'),
    token('τὸ'),
    token('τελώνιον', 'G5058', 'τελώνιον'),
  ],
  // Mark 15:47 — τέθειται, never τίθειται.
  'Mark 15:47': [
    token('ἐθεώρουν', 'G2334', 'θεωρέω'),
    token('ποῦ', 'G4226', 'ποῦ'),
    token('τέθειται', 'G5087', 'τίθημι'),
  ],
  // Ephesians 3:20 — the verse has no ἐκ, and the elision rule must not add one.
  'Ephesians 3:20': [
    token('τῷ', 'G3588', 'ὁ'),
    token('δὲ', 'G1161', 'δέ'),
    token('δυναμένῳ', 'G1410', 'δύναμαι'),
    token('ὑπὲρ', 'G5228', 'ὑπέρ'),
    token('πάντα', 'G3956', 'πᾶς'),
    token('ποιῆσαι', 'G4160', 'ποιέω'),
    token('ὑπερεκπερισσοῦ', 'G5233', 'ὑπερεκπερισσῶς'),
  ],
}

const GREEK_INDEX: Array<{ form: string; strongs: string; lemma: string; occurrences: number }> = [
  { form: 'ἀγαπάω', strongs: 'G25', lemma: 'ἀγαπάω', occurrences: 143 },
  { form: 'λέγω', strongs: 'G3004', lemma: 'λέγω', occurrences: 1333 },
  { form: 'τελώνης', strongs: 'G5057', lemma: 'τελώνης', occurrences: 22 },
]

function oracleFor(language: Language): Oracle {
  return {
    async verse(book, chapter, verse, verseLanguage): Promise<VerseEvidence | null> {
      const reference = `${book} ${chapter}:${verse}`
      const tokens = verseLanguage === 'greek' ? GREEK_VERSES[reference] : undefined
      if (!tokens) return null
      return { reference, book, chapter, verse, language: verseLanguage, tokens }
    },
    async chapterLastVerse() {
      return null
    },
    async lemmatise(forms: string[], l): Promise<LemmaLookup[]> {
      if (l !== language) return []
      return forms.flatMap((form) => {
        const row = GREEK_INDEX.find((entry) => entry.form === form)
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

function quoteClaim(id: string, verse: string, quote: string, language: Language, mode?: 'verbatim' | 'paraphrase'): QuoteClaim {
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
    ...(mode ? { mode } : {}),
  }
}

function citationClaim(assertedBook: string, book: string, nearBook?: string): CitationClaim {
  return {
    id: 'insights[1]#citation-existence:0',
    surface: 'aiv',
    field: 'insights[1]',
    text: assertedBook,
    kind: 'citation',
    book,
    chapter: 21,
    verse: 23,
    bookUnknown: true,
    assertedBook,
    ...(nearBook ? { nearBook } : {}),
    raw: `${assertedBook} 21:23`,
  }
}

async function judge(reference: string, language: Language, claim: Claim) {
  const tokens = (language === 'greek' ? GREEK_VERSES : GREEK_VERSES)[reference] ?? []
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

function lexicalOf(insight: string, reference: string, verseForms: string[] = ['πνευματικός'], language: Language = 'greek') {
  return extract(insight, reference, language, verseForms).claims.filter((claim) => claim.kind === 'lexical')
}

/** The original-language forms a field's lexical claims name. */
function formsOf(claims: Claim[]): string[] {
  return claims.map((claim) => (claim as Extract<Claim, { kind: 'lexical' }>).form ?? '')
}

describe('aiv-16 B1 — a work outside the canon is not a false citation', () => {
  it('recognises the extra-canonical titles the prose cites', () => {
    for (const title of ['2 Baruch', '2 Macc', '1 Macc', '4 Ezra', 'Avot', '1 Enoch', 'Jubilees']) {
      expect(isExtraCanonicalWork(title)).toBe(true)
    }
    for (const title of ['Isaiah', 'Ezra', 'Baruch', 'Hebrews', '1 Corinthians', 'Mark']) {
      expect(isExtraCanonicalWork(title)).toBe(false)
    }
  })

  it('reads a numbered extra-canonical title from prose intact', () => {
    const citations = extractCitations('as 2 Baruch 21:23 and 4 Ezra 7:77 both say')
    expect(citations.map((citation) => citation.assertedBook)).toContain('2 Baruch')
    expect(citations.map((citation) => citation.assertedBook)).toContain('4 Ezra')
    expect(citations.every((citation) => citation.knownBook === false)).toBe(true)
  })

  it('withholds a contradiction for an extra-canonical citation', async () => {
    const result = await judge('1 John 5:20', 'greek', citationClaim('2 Baruch', 'Baruch', 'Baruch'))
    expect(result.verdict).toBe('unresolved')
    expect(result.check).toBe('weak')
    expect(result.evidence).toContain('outside the biblical canon')
  })

  it('still contradicts a misspelt canonical book', async () => {
    const result = await judge('1 John 5:20', 'greek', citationClaim('Isiah', 'Isaiah', 'Isaiah'))
    expect(result.verdict).toBe('contradicted')
    expect(result.check).toBe('sound')
  })
})

describe('aiv-16 B2 — markers that name a word without asserting it', () => {
  it('does not assert the components of a compound ("compounded from")', () => {
    const claims = lexicalOf(
      'The verb καταστρηνιάω is a hapax legomenon, compounded from κατά (intensifying) and στρηνιάω ("to live luxuriously").',
      '1 Timothy 5:11',
      ['καταστρηνιάσωσιν'],
    )
    expect(formsOf(claims)).toEqual(['καταστρηνιάω'])
  })

  it('does not assert a word named as a root', () => {
    expect(
      formsOf(lexicalOf('The term רַעְיָתִי is a feminine noun from the root רעה, emphasizing companionship.', 'Song Of Songs 2:13', ['רַעְיָתִי'], 'hebrew')),
    ).toEqual(['רַעְיָתִי'])
    expect(
      formsOf(lexicalOf('The pairing uses two nouns from the same root שׁמם to intensify the judgment.', 'Ezekiel 35:3', ['שְׁמָמָה'], 'hebrew')),
    ).toEqual([])
    expect(
      formsOf(lexicalOf('The compound συγκοινωνήσαντες carries the root κοινωνία (fellowship).', 'Philippians 4:14', ['συγκοινωνήσαντες'])),
    ).toEqual(['συγκοινωνήσαντες'])
  })

  it('does not assert a word named as the counterpart in a contrast', () => {
    expect(
      lexicalOf('Paul contrasts the πνευματικός (the Spirit-led person) with the ψυχικός of the previous verse.', '1 Corinthians 2:15'),
    ).toEqual([])
    expect(
      lexicalOf(
        'The verb μετασχηματίζονται denotes outward appearance rather than inner essence, distinguishing it from μεταμορφόω (transformation of nature).',
        '2 Corinthians 11:15',
        ['μετασχηματίζονται'],
      ),
    ).toEqual([])
  })

  it('does not assert a word named as a concept or ideal', () => {
    expect(
      lexicalOf('The wordplay draws on the Hellenistic civic concept of the δῆμος (people, homeland).', '2 Corinthians 5:6', ['ἐνδημοῦντες']),
    ).toEqual([])
    expect(
      lexicalOf('The phrase reflects the Hellenistic virtue of φιλανθρωπία, a humane benevolence.', 'Acts 27:3', ['φιλανθρώπως']),
    ).toEqual([])
  })

  it('does not assert a word named as a pun, prefix or negation', () => {
    expect(
      formsOf(lexicalOf('The term κατατομή is a deliberate, ironic wordplay on περιτομή (circumcision).', 'Philippians 3:2', ['κατατομήν'])),
    ).toEqual(['κατατομή'])
    expect(formsOf(lexicalOf('The prefixed ἀπό intensifies the notion of rendering what is due.', 'Romans 2:6', ['ἀποδώσει']))).toEqual([])
    expect(
      formsOf(lexicalOf('The adverb ἀπροσωπολήπτως is a compound negating προσωπολημψία (partiality).', '1 Peter 1:17', ['ἀπροσωπολήμπτως'])),
    ).toEqual(['ἀπροσωπολήπτως'])
  })

  it('does not assert a word in a counterfactual aside ("which would be")', () => {
    expect(
      lexicalOf(
        'καινός denotes newness in quality rather than mere recentness in time (which would be νέος).',
        'John 13:34',
        ['καινήν'],
      ),
    ).toEqual([])
  })

  it('does not assert a word scoped to a neighbouring verse', () => {
    const cases: Array<[string, string, string[]]> = [
      ['the main verb is implied from the previous verse (ἀποδώσει, "will render")', 'Romans 2:7', ['ζητοῦσιν']],
      ['connecting to the previous verse’s "confidence" (παρρησίαν)', 'Hebrews 10:20', ['ὁδόν']],
      ['setting up a contrast with the following verse (δέ)', '2 Corinthians 9:1', ['περισσόν']],
      ['the ψυχικός of the previous verse is the counterpart', '1 Corinthians 2:15', ['πνευματικός']],
      ['a category Paul contrasts with the πνευματικός person in the surrounding verses', '1 Corinthians 2:14', ['ψυχικός']],
    ]
    for (const [insight, reference, verseForms] of cases) {
      expect(lexicalOf(insight, reference, verseForms)).toEqual([])
    }
  })

  it('still asserts a word named plainly as present', () => {
    const claims = lexicalOf('The noun πνευματικός names the Spirit-led person.', '1 Corinthians 2:15', ['πνευματικός'])
    expect(claims).toHaveLength(1)
  })
})

describe('aiv-16 — the negative invariants still contradict', () => {
  it('ἀγαπάω is not ἀγάπῃ', async () => {
    const result = await judge('Jude 1:21', 'greek', formClaim('insights[0]', 'Jude 1:21', 'ἀγαπάω', 'greek'))
    expect(result.verdict).toBe('contradicted')
  })

  it('λέγω is not λόγος', async () => {
    const result = await judge('John 1:1', 'greek', formClaim('insights[0]', 'John 1:1', 'λέγω', 'greek'))
    expect(result.verdict).toBe('contradicted')
  })

  it('τελώνης is not τελώνιον', async () => {
    const result = await judge('Matthew 9:9', 'greek', formClaim('insights[0]', 'Matthew 9:9', 'τελώνης', 'greek'))
    expect(result.verdict).toBe('contradicted')
  })

  it('τίθειται is not τέθειται', async () => {
    const result = await judge('Mark 15:47', 'greek', formClaim('insights[0]', 'Mark 15:47', 'τίθειται', 'greek'))
    expect(result.verdict).toBe('contradicted')
  })

  it('Ephesians 3:20’s ἐκ is not elidable', async () => {
    const result = await judge(
      'Ephesians 3:20',
      'greek',
      quoteClaim('insights[0]', 'Ephesians 3:20', 'ὑπὲρ πάντα ἐκ ποιῆσαι', 'greek', 'paraphrase'),
    )
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('εκ')
  })

  it('a plainly named Greek word that the verse lacks is still contradicted', async () => {
    const result = await judge('John 1:1', 'greek', formClaim('insights[0]', 'John 1:1', 'σοφία', 'greek'))
    expect(result.verdict).toBe('contradicted')
  })
})
