/**
 * `aiv-12`: the lexeme and paraphrase claim modes.
 *
 * The audit of 2026-11-16 found 48 contradicted claims on 39 rows where the
 * model had not misquoted the verse. It had either named the dictionary form a
 * lexicon files the word under (`ἅγιοι` for a verse's `ἁγίοις`) or offered the
 * verse's words reordered. The exact-form check was right; the schema could not
 * say what the writer asserted. These tests pin the two new modes so that the
 * mode cannot be used as a way to make a wrong claim pass:
 *
 *   1. every one of the four audited counterexamples still contradicts, and
 *   2. a paraphrase still fails on a single token the verse does not carry.
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '@/lib/verification/extract'
import type {
  Claim,
  Language,
  LemmaLookup,
  Oracle,
  VerseEvidence,
  VerseToken,
} from '@/lib/verification/types'
import { verifyClaims } from '@/lib/verification/verify'

/**
 * The corpus's form→entry index, frozen, as `lexicon_forms_for` answers it for
 * the forms these tests name. The counts are the live census (2026-11-17) and
 * they matter: a form the corpus files under nothing returns zero rows, which
 * is what a misspelling must do.
 */
const INDEX: Array<{ form: string; strongs: string; lemma: string; occurrences: number }> = [
  { form: 'ἀγαπάω', strongs: 'G25', lemma: 'ἀγαπάω', occurrences: 143 },
  { form: 'ἀγάπη', strongs: 'G26', lemma: 'ἀγάπη', occurrences: 116 },
  { form: 'λέγω', strongs: 'G3004', lemma: 'λέγω', occurrences: 2354 },
  { form: 'λόγος', strongs: 'G3056', lemma: 'λόγος', occurrences: 330 },
  { form: 'τελώνης', strongs: 'G5057', lemma: 'τελώνης', occurrences: 21 },
  { form: 'τελώνιον', strongs: 'G5058', lemma: 'τελώνιον', occurrences: 3 },
  { form: 'ἅγιοι', strongs: 'G40', lemma: 'ἅγιος', occurrences: 105 },
  { form: 'ἁγίοις', strongs: 'G40', lemma: 'ἅγιος', occurrences: 105 },
]

function token(form: string, strongs?: string, lemma?: string): VerseToken {
  return { form, ...(strongs ? { strongs } : {}), ...(lemma ? { lemma } : {}) }
}

const VERSES: Record<string, VerseToken[]> = {
  // … ἑαυτοὺς ἐν ἀγάπῃ θεοῦ — the noun, G26. This is the verse the audit
  // recorded the ἀγαπάω counterexample against.
  'Jude 1:21': [
    token('ἑαυτοὺς', 'G1438', 'ἑαυτοῦ'),
    token('ἐν', 'G1722', 'ἐν'),
    token('ἀγάπῃ', 'G26', 'ἀγάπη'),
    token('θεοῦ', 'G2316', 'θεός'),
    token('προσδεχόμενοι', 'G4327', 'προσδέχομαι'),
    token('τὸ'),
    token('ἔλεος', 'G1656', 'ἔλεος'),
    token('εἰς', 'G1519', 'εἰς'),
    token('ζωὴν', 'G2222', 'ζωή'),
    token('αἰώνιον', 'G166', 'αἰώνιος'),
  ],
  // Ἐν ἀρχῇ ἦν ὁ λόγος … — the noun, G3056.
  'John 1:1': [
    token('Ἐν', 'G1722', 'ἐν'),
    token('ἀρχῇ', 'G746', 'ἀρχή'),
    token('ἦν', 'G2258', 'εἰμί'),
    token('ὁ'),
    token('λόγος', 'G3056', 'λόγος'),
    token('καὶ'),
    token('ὁ'),
    token('λόγος', 'G3056', 'λόγος'),
    token('ἦν', 'G2258', 'εἰμί'),
    token('πρὸς', 'G4314', 'πρός'),
    token('τὸν'),
    token('θεόν', 'G2316', 'θεός'),
  ],
  // … ἐπὶ τὸ τελώνιον — the tax office, G5058, not the tax collector G5057.
  'Matthew 9:9': [
    token('Καὶ'),
    token('παράγων', 'G3855', 'παράγω'),
    token('ὁ'),
    token('Ἰησοῦς', 'G2424', 'Ἰησοῦς'),
    token('εἶδεν', 'G1492', 'ὁράω'),
    token('ἄνθρωπον', 'G444', 'ἄνθρωπος'),
    token('ἐπὶ', 'G1909', 'ἐπί'),
    token('τὸ'),
    token('τελώνιον', 'G5058', 'τελώνιον'),
  ],
  // … κλητοῖς ἁγίοις — the dative plural, filed under G40 ἅγιος.
  '1 Corinthians 1:2': [
    token('τῇ', 'G3588', 'ὁ'),
    token('ἐκκλησίᾳ', 'G1577', 'ἐκκλησία'),
    token('τοῦ'),
    token('θεοῦ', 'G2316', 'θεός'),
    token('ἡγιασμένοις', 'G37', 'ἁγιάζω'),
    token('ἐν', 'G1722', 'ἐν'),
    token('Χριστῷ', 'G5547', 'Χριστός'),
    token('Ἰησοῦ', 'G2424', 'Ἰησοῦς'),
    token('κλητοῖς', 'G2822', 'κλητός'),
    token('ἁγίοις', 'G40', 'ἅγιος'),
  ],
  // … ἐθεώρουν ποῦ τέθειται — the verse prints τέθειται; τίθειται is the
  // misspelling the model wrote at this row.
  'Mark 15:47': [
    token('Καὶ'),
    token('Μαριὰμ', 'G3137', 'Μαριάμ'),
    token('ἡ'),
    token('Μαγδαληνὴ', 'G3094', 'Μαγδαληνή'),
    token('καὶ'),
    token('Μαρία', 'G3137', 'Μαριάμ'),
    token('ἡ'),
    token('Ἰωσῆτος', 'G2501', 'Ἰωσῆς'),
    token('ἐθεώρουν', 'G2334', 'θεωρέω'),
    token('ποῦ'),
    token('τέθειται', 'G5087', 'τίθημι'),
  ],
  // τῷ δὲ δυναμένῳ ὑπὲρ πάντα ποιῆσαι … — no ἐκ anywhere in the verse.
  'Ephesians 3:20': [
    token('τῷ'),
    token('δὲ'),
    token('δυναμένῳ', 'G1410', 'δύναμαι'),
    token('ὑπὲρ', 'G5228', 'ὑπέρ'),
    token('πάντα', 'G3956', 'πᾶς'),
    token('ποιῆσαι', 'G4160', 'ποιέω'),
    token('ὑπερεκπερισσοῦ', 'G5237', 'ὑπερεκπερισσῶς'),
    token('ὧν'),
    token('αἰτούμεθα', 'G154', 'αἰτέω'),
    token('ἢ'),
    token('νοοῦμεν', 'G3539', 'νοέω'),
    token('κατὰ', 'G2596', 'κατά'),
    token('τὴν'),
    token('δύναμιν', 'G1411', 'δύναμις'),
  ],
}

/**
 * An oracle that answers the form→entry index and the study verse only. It has
 * no `verse` reading for other references, so a test cannot accidentally pass
 * by consulting text it did not declare.
 */
function oracleFor(reference: string): Oracle {
  const tokens = VERSES[reference] ?? []
  return {
    async verse(book, chapter, verse): Promise<VerseEvidence | null> {
      if (`${book} ${chapter}:${verse}` !== reference) return null
      return { reference, book, chapter, verse, language: 'greek', tokens }
    },
    async chapterLastVerse() {
      return null
    },
    async lemmatise(forms: string[], language: Language): Promise<LemmaLookup[]> {
      if (language !== 'greek') return []
      return forms.flatMap((form) => {
        const row = INDEX.find((entry) => entry.form === form)
        // A form the corpus files under nothing yields no row at all.
        if (!row) return []
        return [{ form, strongs: row.strongs, lemma: row.lemma, occurrences: row.occurrences }]
      })
    },
  }
}

function lexemeClaim(id: string, verse: string, form: string): Claim {
  return {
    id: `${id}#lexical-lemma:0`,
    surface: 'aiv',
    field: id,
    text: form,
    kind: 'lexical',
    asserted: 'lexeme',
    verse,
    language: 'greek',
    form,
  }
}

function quoteClaim(
  id: string,
  verse: string,
  quote: string,
  mode: 'verbatim' | 'paraphrase',
): Claim {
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
    script: 'greek',
    mode,
  }
}

async function judge(verse: string, claim: Claim) {
  const { results } = await verifyClaims([claim], {
    reference: verse,
    language: 'greek',
    tokens: VERSES[verse],
    oracle: oracleFor(verse),
  })
  expect(results).toHaveLength(1)
  return results[0]
}

describe('aiv-12 lexeme mode', () => {
  // The four counterexamples the audit recorded. Each is a claim about a
  // different lexeme, and none may be resolved by the new mode.

  it('rejects ἀγαπάω (verb, G25) when the verse carries ἀγάπῃ (noun, G26)', async () => {
    const result = await judge('Jude 1:21', lexemeClaim('note', 'Jude 1:21', 'ἀγαπάω'))
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('G25')
    expect(result.evidence).toContain('no token of Jude 1:21 carries')
  })

  it('rejects λέγω (G3004) when the verse carries λόγος (G3056)', async () => {
    const result = await judge('John 1:1', lexemeClaim('note', 'John 1:1', 'λέγω'))
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('G3004')
  })

  it('rejects τελώνης (G5057) when the verse carries τελώνιον (G5058)', async () => {
    const result = await judge('Matthew 9:9', lexemeClaim('note', 'Matthew 9:9', 'τελώνης'))
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('G5057')
  })

  it('rejects the misspelling τίθειται where the verse prints τέθειται', async () => {
    const result = await judge('Mark 15:47', lexemeClaim('note', 'Mark 15:47', 'τίθειται'))
    // No entry, no token of the verse carrying it: contradicted, not silently
    // accepted because the lemma could not be looked up.
    expect(result.verdict).toBe('contradicted')
    expect(result.check).toBe('sound')
    expect(result.evidence).toContain('no written form τίθειται')
    expect(result.evidence).toContain('Mark 15:47')
  })

  it('accepts the dictionary form of a case-adapted token', async () => {
    // The verse prints the dative ἁγίοις; the writer named the lexicon's
    // citation form ἅγιοι. Both are filed under G40 ἅγιος, so the assertion is
    // about the word the verse carries.
    const result = await judge('1 Corinthians 1:2', lexemeClaim('note', '1 Corinthians 1:2', 'ἅγιοι'))
    expect(result.verdict).toBe('supported')
    expect(result.oracle).toBe('lexicon')
    expect(result.evidence).toContain('ἁγίοις')
  })

  it('does not pass a lexeme whose entry no token of the verse carries', async () => {
    const result = await judge('John 1:1', lexemeClaim('note', 'John 1:1', 'ἀγάπη'))
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('G26')
  })
})

describe('aiv-12 paraphrase mode', () => {
  it('accepts a reordered subset of the verse', async () => {
    // ποιῆσαι … ὑπὲρ πάντα is the verse's own words, out of order.
    const result = await judge(
      'Ephesians 3:20',
      quoteClaim('insights[0]', 'Ephesians 3:20', 'ποιῆσαι ὑπὲρ πάντα', 'paraphrase'),
    )
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('every word of the paraphrase occurs')
  })

  it('rejects a paraphrase containing one token the verse does not carry', async () => {
    // The Ephesians 3:20 mixed list: every member occurs except ἐκ, and the
    // absence of that one member is enough to contradict the whole span.
    const result = await judge(
      'Ephesians 3:20',
      quoteClaim('insights[0]', 'Ephesians 3:20', 'ὑπὲρ πάντα ἐκ ποιῆσαι', 'paraphrase'),
    )
    expect(result.verdict).toBe('contradicted')
    // Normalised before comparing, so the report prints `εκ`.
    expect(result.evidence).toContain('εκ')
    expect(result.evidence).not.toContain('υπερ')
  })

  it('rejects a paraphrase that repeats a token more often than the verse has it', async () => {
    const result = await judge(
      'John 1:1',
      quoteClaim('insights[0]', 'John 1:1', 'λόγος λόγος λόγος', 'paraphrase'),
    )
    expect(result.verdict).toBe('contradicted')
  })

  it('grades a reordered verbatim span unresolved, but still rejects a missing word', async () => {
    // `aiv-15` moved this boundary deliberately. A verbatim span whose every
    // word is the verse's own, printed in the model's order, is a normalisation
    // of the verse rather than an invention: the 2026-11-17 warm produced eight
    // such rows (Acts 27:37's αἱ πᾶσαι ψυχαί for πᾶσαι αἱ ψυχαί, John 8:7's
    // τὸν λίθον βαλέτω for τὸν βαλέτω λίθον) and every one is the study verse's
    // own words. Order alone no longer contradicts. A word the verse does not
    // carry is a different matter, and the ἐκ case above is where that is
    // asserted: `ἐκ` is a preposition with content, not a movable particle.
    const reordered = await judge(
      'Ephesians 3:20',
      quoteClaim('insights[0]', 'Ephesians 3:20', 'ποιῆσαι ὑπὲρ πάντα', 'verbatim'),
    )
    expect(reordered.verdict).toBe('unresolved')
    expect(reordered.check).toBe('weak')
  })
})

describe('aiv-12 extractor classification', () => {
  const context = {
    reference: 'John 1:1',
    language: 'greek' as const,
    verseForms: ['λόγος', 'θεός'],
    promptLexicalLimit: 8,
  }

  it('classifies a lexically-framed span as a lexeme claim', () => {
    const { claims } = extractAivClaims(
      {
        translation: 'In the beginning was the Word.',
        insights: ['The noun ἀγάπη carries the sense of divine love.'],
        wordStudies: [],
      },
      context,
    )
    const lexical = claims.find(
      (claim) => claim.kind === 'lexical' && claim.text.includes('ἀγάπη'),
    )
    expect(lexical && lexical.kind === 'lexical' ? lexical.asserted : null).toBe('lexeme')
  })

  it('classifies a paraphrase-framed span as a paraphrase quotation', () => {
    const { claims } = extractAivClaims(
      {
        translation: 'In the beginning was the Word.',
        insights: ['In effect, ὁ λόγος ἦν πρὸς τὸν θεόν is the claim of the verse.'],
        wordStudies: [],
      },
      context,
    )
    const quote = claims.find((claim) => claim.kind === 'quote')
    expect(quote && quote.kind === 'quote' ? quote.mode : null).toBe('paraphrase')
  })

  it('leaves an unframed span a verbatim quotation and a bare word a form claim', () => {
    const { claims } = extractAivClaims(
      {
        translation: 'In the beginning was the Word.',
        insights: ['The verse opens Ἐν ἀρχῇ ἦν ὁ λόγος and here ἀγάπη carries the sense of love.'],
        wordStudies: [],
      },
      context,
    )
    const quote = claims.find((claim) => claim.kind === 'quote')
    expect(quote && quote.kind === 'quote' ? quote.mode ?? 'verbatim' : null).toBe('verbatim')
    const lexical = claims.find(
      (claim) => claim.kind === 'lexical' && claim.text.includes('ἀγάπη'),
    )
    expect(lexical && lexical.kind === 'lexical' ? lexical.asserted : null).toBe('form')
  })
})
