/**
 * `aiv-19`: a dictionary-form citation is the verse's own word, not a slip.
 *
 * The class this closes is the nominative plural a study prints in apposition
 * to an English plural — "the marketplaces (ἀγοραί)" for ἀγοραῖς — where the
 * corpus's written-form index has no entry for the citation because no verse
 * writes the nominative. The rule accepts only an exact documented case cell of
 * the verse token's own lemma and parse.
 *
 * The negative half is the point of the file. Every protected wrong form is a
 * *different-lemma* pair or a verbal form whose lemma has no case paradigm, and
 * each must still contradict. A green badge on a wrong verse is the failure this
 * project cannot afford, so these are asserted against the same path the
 * positive cases use — including with the lexicon index populated, so a passing
 * invariant cannot be an artefact of an empty index.
 */
import { describe, expect, it } from 'vitest'

import { greekParadigmCells, greekParadigmCarrier } from '@/lib/verification/lemma-form'
import type {
  Claim,
  Language,
  LemmaLookup,
  Oracle,
  QuoteClaim,
  VerseEvidence,
  VerseToken,
} from '@/lib/verification/types'
import { verifyClaims } from '@/lib/verification/verify'

function token(form: string, strongs: string, lemma: string, morph: string): VerseToken {
  return { form, strongs, lemma, morph }
}

/** The verses as the corpus files them (lemma, Strong's, TAGNT parse). */
const VERSES: Record<string, VerseToken[]> = {
  // The dictionary-form class: the verse prints an oblique case.
  'Luke 11:43': [
    token('συναγωγαῖς', 'G4864', 'συναγωγή', 'N-DPF'),
    token('ἀγοραῖς', 'G58', 'ἀγορά', 'N-DPF'),
  ],
  'Mark 6:56': [token('ἀγοραῖς', 'G58', 'ἀγορά', 'N-DPF')],
  'Acts 21:35': [token('ἀναβαθμούς', 'G304', 'ἀναβαθμός', 'N-APM')],
  'Jude 1:12': [token('ἀγάπαις', 'G26', 'ἀγάπη', 'N-DPF')],
  'Acts 9:7': [token('ἐνεοί', 'G1769', 'ἐννεός', 'A-NPM')],
  'Jude 1:15': [token('σκληρῶν', 'G4642', 'σκληρός', 'A-GPN')],
  'Luke 21:5': [token('ἀναθήμασιν', 'G334', 'ἀνάθημα', 'N-DPN')],
  'Mark 8:8': [token('σπυρίδας', 'G4711', 'σπυρίς', 'N-APF')],

  // The negative invariants, as the corpus files them.
  'Jude 1:21': [
    token('ἐν', 'G1722', 'ἐν', 'PREP'),
    token('ἀγάπῃ', 'G26', 'ἀγάπη', 'N-DSF'),
  ],
  'John 1:1': [
    token('ἐν', 'G1722', 'ἐν', 'PREP'),
    token('λόγος', 'G3056', 'λόγος', 'N-NSM'),
  ],
  'Matthew 9:9': [token('τελώνιον', 'G5058', 'τελώνιον', 'N-ASN')],
  'Mark 15:47': [token('τέθειται', 'G5087', 'τίθημι', 'V-RPI-3S')],
  // The adjective/noun homograph: the verse's φαρμάκων is the neuter G5333
  // adjective entry, while the citation φάρμακον is the noun G5332.
  'Revelation 9:21': [token('φαρμάκων', 'G5333', 'φάρμακος', 'N-GPN')],
  'Ephesians 3:20': [
    token('ὑπὲρ', 'G5228', 'ὑπέρ', 'PREP'),
    token('πάντα', 'G3956', 'πᾶς', 'A-APN'),
    token('ὑπερεκπερισσοῦ', 'G1537', 'ἐκ', 'PREP + G1537=PREP + G4057=ADV'),
  ],
  'John 1:39': [
    token('λέγει', 'G3004', 'λέγω', 'V-PAI-3S'),
    token('αὐτοῖς', 'G846', 'αὐτός', 'P-DPM'),
    token('ἔρχεσθε', 'G2064', 'ἔρχομαι', 'V-PNM-2P'),
    token('καὶ', 'G2532', 'καί', 'CONJ'),
    token('ὄψεσθε', 'G3700', 'ὀπτάνομαι', 'V-FDI-2P'),
    token('ἦλθαν', 'G2064', 'ἔρχομαι', 'V-2AAI-3P'),
    token('οὖν', 'G3767', 'οὖν', 'CONJ'),
    token('καὶ', 'G2532', 'καί', 'CONJ'),
    token('εἶδαν', 'G1492', 'εἴδω', 'V-2AAI-3P'),
    token('ποῦ', 'G4226', 'ποῦ', 'ADV-I'),
    token('μένει', 'G3306', 'μένω', 'V-PAI-3S'),
    token('καὶ', 'G2532', 'καί', 'CONJ'),
    token('παρ’', 'G3844', 'παρά', 'PREP'),
    token('αὐτῷ', 'G846', 'αὐτός', 'P-DSM'),
    token('ἔμειναν', 'G3306', 'μένω', 'V-AAI-3P'),
    token('τὴν', 'G3588', 'ὁ', 'T-ASF'),
    token('ἡμέραν', 'G2250', 'ἡμέρα', 'N-ASF'),
    token('ἐκείνην', 'G1565', 'ἐκεῖνος', 'D-ASF'),
    token('ὥρα', 'G5610', 'ὥρα', 'N-NSF'),
    token('δέ', 'G1161', 'δέ', 'CONJ'),
    token('ἦν', 'G1510', 'εἰμί', 'V-IAI-3S'),
    token('ὡς', 'G5613', 'ὡς', 'PRT'),
    token('δεκάτη', 'G1182', 'δέκατος', 'A-NSF'),
  ],
}

const INDEX: Record<string, { strongs: string; lemma: string }> = {
  ἀγαπάω: { strongs: 'G25', lemma: 'ἀγαπάω' },
  λέγω: { strongs: 'G3004', lemma: 'λέγω' },
  τελώνης: { strongs: 'G5057', lemma: 'τελώνης' },
}

function oracle(index: Record<string, { strongs: string; lemma: string }> = INDEX): Oracle {
  return {
    async verse(book, chapter, verse, language): Promise<VerseEvidence | null> {
      const reference = `${book} ${chapter}:${verse}`
      const tokens = VERSES[reference]
      if (!tokens) return null
      return { reference, book, chapter, verse, language, tokens }
    },
    async chapterLastVerse() {
      return null
    },
    async lemmatise(forms: string[], language: Language): Promise<LemmaLookup[]> {
      if (language !== 'greek') return []
      return forms.flatMap((form) => {
        const row = index[form]
        return row ? [{ form, strongs: row.strongs, lemma: row.lemma }] : []
      })
    },
  }
}

function lexicalClaim(
  reference: string,
  form: string,
  asserted: 'form' | 'lexeme' = 'form',
  field = 'insights[1]',
): Claim {
  return {
    id: `${field}#lexical-${asserted === 'lexeme' ? 'lemma' : 'form'}:0`,
    surface: 'aiv',
    field,
    text: form,
    kind: 'lexical',
    asserted,
    verse: reference,
    language: 'greek',
    form,
  }
}

async function judge(reference: string, claim: Claim, index: Record<string, { strongs: string; lemma: string }> = INDEX) {
  const { results } = await verifyClaims([claim], {
    reference,
    language: 'greek',
    tokens: VERSES[reference] ?? [],
    oracle: oracle(index),
  })
  expect(results).toHaveLength(1)
  return results[0]
}

describe('aiv-19 — a dictionary form is the verse’s word in another inflection', () => {
  it('accepts ἀγοραί for the verse’s ἀγοραῖς', async () => {
    const result = await judge('Luke 11:43', lexicalClaim('Luke 11:43', 'ἀγοραί'))
    expect(result.verdict).toBe('supported')
    expect(result.check).toBe('sound')
    expect(result.evidence).toContain('ἀγορά')
    expect(result.evidence).toContain('ἀγοραῖς')
  })

  it('accepts ἀναβαθμοί for the verse’s ἀναβαθμούς', async () => {
    const result = await judge('Acts 21:35', lexicalClaim('Acts 21:35', 'ἀναβαθμοί'))
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('ἀναβαθμός')
  })

  it('accepts ἀγάπαι for the verse’s ἀγάπαις', async () => {
    const result = await judge('Jude 1:12', lexicalClaim('Jude 1:12', 'ἀγάπαι'))
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('ἀγάπη')
  })

  it('accepts the lexicon’s spelling ἐννεοί for the verse’s ἐνεοί', async () => {
    // Acts 9:7: the entry is filed ἐννεός (double nu) while the verse writes the
    // single-nu ἐνεοί. The citation is the lemma's own letters, not a slip.
    const result = await judge('Acts 9:7', lexicalClaim('Acts 9:7', 'ἐννεοί'))
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('ἐννεός')
  })

  it('accepts an adjective’s neuter plural (σκληρά) for the verse’s σκληρῶν', async () => {
    const result = await judge('Jude 1:15', lexicalClaim('Jude 1:15', 'σκληρά'))
    expect(result.verdict).toBe('supported')
  })

  it('accepts a third-declension -μα plural (ἀναθήματα) for ἀναθήμασιν', async () => {
    const result = await judge('Luke 21:5', lexicalClaim('Luke 21:5', 'ἀναθήματα'))
    expect(result.verdict).toBe('supported')
  })

  it('accepts a third-declension -ίς plural (σπυρίδες) for σπυρίδας', async () => {
    const result = await judge('Mark 8:8', lexicalClaim('Mark 8:8', 'σπυρίδες'))
    expect(result.verdict).toBe('supported')
  })

  it('accepts the same cell through the lexeme path (Mark 6:56 word study)', async () => {
    const result = await judge('Mark 6:56', lexicalClaim('Mark 6:56', 'ἀγοραί', 'lexeme', 'wordStudies[2].word'))
    expect(result.verdict).toBe('supported')
    expect(result.evidence).toContain('ἀγορά')
  })
})

describe('aiv-19 — every protected wrong form still contradicts', () => {
  it('ἀγαπάω is not ἀγάπῃ — with an empty index (generation alone)', async () => {
    const result = await judge('Jude 1:21', lexicalClaim('Jude 1:21', 'ἀγαπάω'), {})
    expect(result.verdict).toBe('contradicted')
    expect(result.check).toBe('sound')
  })

  it('ἀγαπάω is not ἀγάπῃ — with the corpus filing ἀγαπάω under G25', async () => {
    const result = await judge('Jude 1:21', lexicalClaim('Jude 1:21', 'ἀγαπάω'))
    expect(result.verdict).toBe('contradicted')
    expect(result.evidence).toContain('not a form or lemma')
  })

  it('λέγω is not λόγος', async () => {
    const result = await judge('John 1:1', lexicalClaim('John 1:1', 'λέγω'))
    expect(result.verdict).toBe('contradicted')
  })

  it('τελώνης is not τελώνιον', async () => {
    const result = await judge('Matthew 9:9', lexicalClaim('Matthew 9:9', 'τελώνης'))
    expect(result.verdict).toBe('contradicted')
  })

  it('τίθειται generates nothing from the verbal lemma τίθημι', async () => {
    const result = await judge('Mark 15:47', lexicalClaim('Mark 15:47', 'τίθειται'))
    expect(result.verdict).toBe('contradicted')
    expect(result.check).toBe('sound')
  })

  it('φάρμακον is not a neuter cell of the adjective φάρμακος (G5333)', async () => {
    // The letters coincide with the noun G5332's accusative, but the verse's
    // token is the neuter G5333 entry, whose -ος paradigm writes φάρμακα /
    // φαρμάκων. The gender decides the declension, so the different lexeme
    // still fails.
    const result = await judge('Revelation 9:21', lexicalClaim('Revelation 9:21', 'φάρμακον'))
    expect(result.verdict).toBe('contradicted')
    const cells = greekParadigmCells('φάρμακος', 'N-GPN')
    expect(cells).not.toBeNull()
    expect(cells).not.toContain('φαρμακον')
  })

  it('Ephesians 3:20’s ἐκ is still absent from the quotation', async () => {
    const claim: QuoteClaim = {
      id: 'insights[0]#quote-occurrence:0',
      surface: 'aiv',
      field: 'insights[0]',
      text: 'ὑπὲρ πάντα ἐκ ποιῆσαι',
      kind: 'quote',
      quote: 'ὑπὲρ πάντα ἐκ ποιῆσαι',
      ref: 'Ephesians 3:20',
      bound: true,
      framed: true,
      script: 'greek',
      mode: 'paraphrase',
    }
    const result = await judge('Ephesians 3:20', claim)
    expect(result.verdict).toBe('contradicted')
  })

  it('John 1:39’s ὥρα δεκάτη is still a quotation, not a lexical form', async () => {
    const claim: QuoteClaim = {
      id: 'wordStudies[2].word#quote-occurrence:0',
      surface: 'aiv',
      field: 'wordStudies[2].word',
      text: 'ὥρα δεκάτη',
      kind: 'quote',
      quote: 'ὥρα δεκάτη',
      ref: 'John 1:39',
      bound: true,
      framed: true,
      script: 'greek',
    }
    const result = await judge('John 1:39', claim)
    expect(result.verdict).toBe('contradicted')
  })

  it('fails closed when the verse token has no lemma to generate from', async () => {
    const carrier = greekParadigmCarrier([{ form: 'ἀγοραῖς', strongs: 'G58' }], 'ἀγοραί')
    expect(carrier).toBeNull()
  })

  it('fails closed when the cited form is too short to be a paradigm cell', () => {
    expect(greekParadigmCells('ἐκ', 'PREP')).toBeNull()
    expect(greekParadigmCarrier(VERSES['Ephesians 3:20'], 'ἐκ')).toBeNull()
  })

  it('fails closed when the corpus files the cited form under another entry', async () => {
    // Generation would accept ἀγοραί against ἀγορά, but the index says the
    // written form belongs to a different entry; the entry is never
    // second-guessed by generation.
    const result = await judge('Luke 11:43', lexicalClaim('Luke 11:43', 'ἀγοραί'), {
      ἀγοραί: { strongs: 'G9999', lemma: 'ἄγορος' },
    })  
    expect(result.verdict).toBe('contradicted')
  })
})

describe('aiv-19 — the generator is typed, not a stem', () => {
  it('omits the lemma itself and verbs', () => {
    const cells = greekParadigmCells('ἀγορά', 'N-DPF')
    expect(cells).toContain('αγοραι')
    expect(cells).not.toContain('αγορα')
    expect(greekParadigmCells('ἀγαπάω', 'V-PAI-3S')).toBeNull()
    expect(greekParadigmCells('τίθημι', 'V-RPI-3S')).toBeNull()
    expect(greekParadigmCells('ἐν', 'PREP')).toBeNull()
  })

  it('never generates a different lexeme from the verse’s lemma', () => {
    expect(greekParadigmCells('ἀγάπη', 'N-DSF')).not.toContain('αγαπαω')
    expect(greekParadigmCells('λόγος', 'N-NSM')).not.toContain('λεγω')
    expect(greekParadigmCells('τελώνιον', 'N-ASN')).not.toContain('τελωνησ')
  })
})
