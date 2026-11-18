import { describe, expect, it } from 'vitest'

import {
  classifySplit,
  driftedOccurrences,
  hebrewConsonants,
  planMorphemeRows,
  reconstructsForm,
  splitFusedForm,
  type LexiconLookup,
} from '@/scripts/lib/hebrew-morphemes'

function lookup(entries: Record<string, string> = {}): LexiconLookup {
  return {
    language: 'hebrew',
    resolve: (strongs) => entries[strongs] ?? null,
  }
}

const HEBREW_CLITICS: Record<string, string> = {
  H9002: 'id-vav',
  H9003: 'id-beth',
  H9004: 'id-kaph',
  H9005: 'id-lamed',
  H9006: 'id-mem',
  H9007: 'id-shin',
  H9008: 'id-he-interrogative',
  H9030: 'id-os1cs',
  H9031: 'id-os2ms',
  H9032: 'id-os2fs',
  H9033: 'id-os3ms',
  H9034: 'id-os3fs',
  H9035: 'id-op1cp',
  H9036: 'id-op2mp',
  H9037: 'id-op2fp',
  H9038: 'id-op3mp',
  H9039: 'id-op3fp',
}

describe('hebrewConsonants', () => {
  it('strips pointing, cantillation and maqqef', () => {
    expect(hebrewConsonants('ל֖')).toBe('ל')
    expect(hebrewConsonants('וְ֝')).toBe('ו')
    expect(hebrewConsonants('שֶׁ')).toBe('ש')
    expect(hebrewConsonants('־')).toBe('')
  })
})

describe('splitFusedForm', () => {
  it('splits a preposition and its suffix using the source separators', () => {
    const split = splitFusedForm('ל֖/וֹ', 'HR/Sp3ms')
    expect(split.kind).toBe('clitic_chain')
    expect(split.components.map((component) => component.morphCode)).toEqual(['HR', 'Sp3ms'])
    expect(split.components.map((component) => component.role)).toEqual([
      'preposition',
      'suffix_pronoun',
    ])
    expect(split.components.map((component) => component.candidateStrongs)).toEqual(['H9005', 'H9033'])
  })

  it('splits a conjunction + preposition + suffix chain', () => {
    const split = splitFusedForm('וְ֝/ל֗/וֹ', 'HC/R/Sp3ms')
    expect(split.components.map((component) => component.candidateStrongs)).toEqual([
      'H9002',
      'H9005',
      'H9033',
    ])
  })

  it('splits the relative particle and the interrogative particle', () => {
    const relative = splitFusedForm('שֶׁ/לִּ֖/י', 'HTr/R/Sp1cs')
    expect(relative.components.map((component) => component.candidateStrongs)).toEqual([
      'H9007',
      'H9005',
      'H9030',
    ])

    const interrogative = splitFusedForm('הֲ/לָ֥/נוּ', 'HTi/R/Sp1cp')
    expect(interrogative.components.map((component) => component.candidateStrongs)).toEqual([
      'H9008',
      'H9005',
      'H9035',
    ])

    const standalone = splitFusedForm('הֲ', 'HTi')
    expect(standalone.components).toHaveLength(1)
    expect(standalone.components[0].candidateStrongs).toBe('H9008')
  })

  it('uses the written consonant to distinguish mem from lamed', () => {
    const split = splitFusedForm('מ/ל/כם', 'HR/R/Sp2mp')
    expect(split.components.map((component) => component.candidateStrongs)).toEqual([
      'H9006',
      'H9005',
      'H9036',
    ])
  })

  it('numbers an Aramaic bound form by the function the source names', () => {
    // `AR/Sp1cs` is the same lamed and the same 1cs object suffix the Hebrew
    // rows carry; the H90xx series is keyed by function and feature, not by a
    // spelling, and `hebrew_words` (the table these rows link into) holds it.
    const split = splitFusedForm('לִ֑/י', 'AR/Sp1cs')
    expect(split.kind).toBe('clitic_chain')
    expect(split.components.map((component) => component.candidateStrongs)).toEqual([
      'H9005',
      'H9030',
    ])
  })

  it('gives an Aramaic component no number whose Hebrew exponent it does not spell', () => {
    // The direct-object marker is אֵת under H853 in Hebrew, but the Aramaic
    // token is written ל: the series does number an Aramaic accusative, yet
    // that row is H3487 with the lemma יָת, and attaching it to a written ל is
    // the lemma/form mismatch this repo withdrew for Gesenius. So the marker
    // gets no candidate while the suffix beside it does.
    const objectMarker = splitFusedForm('לֵ/הּ', 'ATo/Sp3ms')
    expect(objectMarker.components.map((component) => component.role)).toEqual([
      'object_marker',
      'suffix_pronoun',
    ])
    expect(objectMarker.components.map((component) => component.candidateStrongs)).toEqual([
      null,
      'H9033',
    ])

    // The same rule for the other three Hebrew-only exponents: the Hebrew
    // article (ה, H9009), relative (ש, H9007) and interrogative (ה, H9008) are
    // not what Aramaic writes for those functions, so no number is borrowed.
    expect(
      splitFusedForm('א/לְ/הֹם', 'ATd/R/Sp3mp').components[0]?.candidateStrongs,
    ).toBeNull()
    expect(splitFusedForm('דִּ/י', 'ATr/Sp1cs').components[0]?.candidateStrongs).toBeNull()
    expect(splitFusedForm('הֲ/וְ', 'ATi/C').components[0]?.candidateStrongs).toBeNull()
  })

  it('refuses to split a lexical stem', () => {
    const split = splitFusedForm('לך', 'HVqv2ms')
    expect(split.kind).toBe('lexical')
    expect(split.components).toEqual([])
  })

  it('refuses when the form and morphology walks disagree', () => {
    const split = splitFusedForm('ל/וֹ/נו', 'HR/Sp3ms')
    expect(split.kind).toBe('unparsed')
    expect(split.components).toEqual([])
  })

  it('refuses when morphology is absent', () => {
    expect(splitFusedForm('ל/וֹ', null).kind).toBe('unparsed')
  })
})

describe('classifySplit', () => {
  it('links every component when the lexicon has each candidate', () => {
    const split = splitFusedForm('ל֖/וֹ', 'HR/Sp3ms')
    const classified = classifySplit(split, lookup(HEBREW_CLITICS))
    expect(classified.state).toBe('morpheme_linked')
    expect(classified.components.map((component) => component.hebrewWordId)).toEqual([
      'id-lamed',
      'id-os3ms',
    ])
  })

  it('links an Aramaic chain when every function it names has a row', () => {
    const split = splitFusedForm('לִ֑/י', 'AR/Sp1cs')
    const classified = classifySplit(split, {
      language: 'aramaic',
      resolve: (strongs) => HEBREW_CLITICS[strongs] ?? null,
    })
    expect(classified.state).toBe('morpheme_linked')
    expect(classified.components.map((component) => component.hebrewWordId)).toEqual([
      'id-lamed',
      'id-os1cs',
    ])
  })

  it('records an explicit no-entry state for an Aramaic morpheme the series does not number', () => {
    const split = splitFusedForm('לֵ/הּ', 'ATo/Sp3ms')
    const classified = classifySplit(split, {
      language: 'aramaic',
      resolve: () => null,
    })
    expect(classified.components.map((component) => component.state)).toEqual([
      'no_lexicon_entry',
      'unresolved',
    ])
    expect(classified.state).toBe('unresolved')
  })

  it('calls a chain of one linked part and one known absence partially linked', () => {
    // The six live rows (Daniel 4:22, 6:17, 6:21, Ezra 5:2): the suffix
    // resolves, the accusative marker is a named absence. That is neither
    // "every component resolves" nor "the lexicon has nothing here".
    const split = splitFusedForm('לֵ/הּ', 'ATo/Sp3ms')
    const classified = classifySplit(split, {
      language: 'aramaic',
      resolve: (strongs) => HEBREW_CLITICS[strongs] ?? null,
    })
    expect(classified.state).toBe('partially_linked')
    expect(classified.components.map((component) => component.state)).toEqual([
      'no_lexicon_entry',
      'linked',
    ])
    expect(classified.note).toContain('ATo')
  })

  it('still reports a missing Aramaic row as an import gap, not an absence', () => {
    // The source names H9005 and H9030, so the lexicon is expected to have
    // them: a lookup that cannot find them is a gap in the import.
    const split = splitFusedForm('לִ֑/י', 'AR/Sp1cs')
    const classified = classifySplit(split, { language: 'aramaic', resolve: () => null })
    expect(classified.state).toBe('unresolved')
  })

  it('does not call an unresolved candidate "no entry"', () => {
    // The source names H9005, but this fixture lexicon lacks it: that is an
    // import gap, not proof that the morpheme has no entry.
    const split = splitFusedForm('ל֖/וֹ', 'HR/Sp3ms')
    const classified = classifySplit(split, lookup({ H9033: 'id-os3ms' }))
    expect(classified.state).toBe('unresolved')
  })

  it('treats a lexical form with no lemma number as unresolved, never no-entry', () => {
    const split = splitFusedForm('לך', 'HVqv2ms')
    const classified = classifySplit(split, lookup(HEBREW_CLITICS))
    expect(classified.state).toBe('unresolved')
    expect(classified.components).toEqual([])
  })
})

describe('refusing to claim an absence the data does not show', () => {
  it('reports a standalone preposition as unresolved, not as no-entry', () => {
    // `HR` names a preposition, but `עַל` is a whole word: it is not one of the
    // inseparable prefixes, so no H90xx number can be derived from the shape.
    const split = splitFusedForm('עַל', 'HR')
    expect(split.kind).toBe('clitic_chain')
    expect(split.components[0].candidateStrongs).toBeNull()

    const classified = classifySplit(split, lookup(HEBREW_CLITICS))
    expect(classified.state).toBe('unresolved')
    expect(classified.components[0].state).toBe('unresolved')
  })

  it('reports a bound chain whose candidates are absent from the lexicon as unresolved', () => {
    const split = splitFusedForm('וְ֝/ל֗/וֹ', 'HC/R/Sp3ms')
    const classified = classifySplit(split, lookup({}))
    expect(classified.state).toBe('unresolved')
    expect(classified.components.every((component) => component.hebrewWordId === null)).toBe(true)
  })
})

describe('splitFusedForm with allowLexicalStem', () => {
  const linked = { allowLexicalStem: true }

  it('splits a prefixed word into its prefix and the lemma it is already linked to', () => {
    const split = splitFusedForm('בְּ/רֵאשִׁית', 'HR/Ncfsa', linked)
    expect(split.kind).toBe('clitic_stem')
    expect(split.stemIndex).toBe(2)
    expect(split.components.map((component) => component.role)).toEqual(['preposition', 'lexical'])
    expect(split.components.map((component) => component.candidateStrongs)).toEqual(['H9003', null])
    expect(split.components.map((component) => component.surface)).toEqual(['בְּ', 'רֵאשִׁית'])
  })

  it('splits the article and a two-prefix chain', () => {
    expect(splitFusedForm('הַ/שָּׁמַ֖יִם', 'HTd/Ncmpa', linked).components.map((c) => c.candidateStrongs)).toEqual([
      'H9009',
      null,
    ])
    expect(splitFusedForm('כְּ/רֵאשִׁית', 'HR/Ncfsa', linked).components[0]?.candidateStrongs).toBe('H9004')
    expect(splitFusedForm('וּ/בְ/רֵאשִׁית', 'HC/R/Ncfsa', linked).components.map((c) => c.candidateStrongs)).toEqual([
      'H9002',
      'H9003',
      null,
    ])
  })

  it('defers a chain with no stem, whose head word is one of the bound parts', () => {
    // `וְ/אֵת` is a real boundary and a complete part list — but the word the
    // reader was already given (H853 אֵת) is one of the bound components, so
    // the parts are not anchored by the row's own lemma. Writing them would be
    // a second, independent claim about where the head is. Deferred, counted.
    const split = splitFusedForm('וְ/אֵ֥ת', 'HC/To', linked)
    expect(split.kind).toBe('deferred')
    expect(split.note).toContain('no lexical stem')
  })

  it('folds the dagesh-carrying preposition to the same prefix', () => {
    const split = splitFusedForm('בַּ/יּוֹם', 'HRd/Ncmsa', linked)
    expect(split.kind).toBe('clitic_stem')
    expect(split.components[0]).toMatchObject({ role: 'preposition', candidateStrongs: 'H9003', morphCode: 'HRd' })
  })

  it('attaches the stem to the occurrence’s own link, not a number derived from the surface', () => {
    const split = splitFusedForm('בְּ/רֵאשִׁית', 'HR/Ncfsa', linked)
    const classified = classifySplit(split, {
      ...lookup(HEBREW_CLITICS),
      stemWordId: 'id-h7225',
    })
    expect(classified.state).toBe('morpheme_linked')
    expect(classified.components.map((component) => component.hebrewWordId)).toEqual(['id-beth', 'id-h7225'])
  })

  it('defers a vav directly before the stem instead of guessing H9001', () => {
    // The code writes `C` for both the verbal and the conjunctive vav, and the
    // written vowel is not a discriminator: 6,662 rows spell וְ before a verb
    // and 796 spell וַ before a noun (measured 2026-11-18).
    const split = splitFusedForm('וַ/יַּ֤רְא', 'HC/Vqw3ms', linked)
    expect(split.kind).toBe('deferred')
    expect(split.components).toEqual([])
    expect(split.note).toContain('H9001')
  })

  it('defers a pronominal suffix rather than using the object series on a noun', () => {
    const split = splitFusedForm('אָחִֽי/ךָ', 'HNcmsc/Sp2ms', linked)
    expect(split.kind).toBe('deferred')
    expect(split.note).toContain('possessive')
  })

  it('defers a component whose written surface does not spell its role', () => {
    // The tagger uses `R` for whole prepositions (`נֶגְדָ/ה`) and `C` for whole
    // words (`וְ/אִם`). Splitting those would attach a prefix that is not
    // written.
    expect(splitFusedForm('נֶגְדָ/ה', 'HR/Sd', linked).kind).toBe('deferred')
    expect(splitFusedForm('לְ/עַנּ֑וֹת', 'HC/Ncfsa', linked).kind).toBe('deferred')
    const wholeWord = splitFusedForm('וְ/אִם', 'HC/C', linked)
    expect(wholeWord.kind).toBe('deferred')
    expect(wholeWord.note).toContain('no lexical stem')
  })

  it('defers a row that is only a stem', () => {
    const split = splitFusedForm('יְהוּדִ֔ית', 'HNp', linked)
    expect(split.kind).toBe('deferred')
    expect(split.note).toContain('no bound prefix')
  })
})

describe('reconstructsForm', () => {
  it('accepts parts that join back to the stored form exactly', () => {
    const split = splitFusedForm('בְּ/רֵאשִׁית', 'HR/Ncfsa', { allowLexicalStem: true })
    expect(reconstructsForm(split.components, 'בְּ/רֵאשִׁית')).toBe(true)
  })

  it('rejects a part list that loses or reorders a slice', () => {
    const split = splitFusedForm('בְּ/רֵאשִׁית', 'HR/Ncfsa', { allowLexicalStem: true })
    expect(reconstructsForm(split.components, 'בְּ/רֵאשִׁ֖ית')).toBe(false)
    expect(reconstructsForm(split.components.slice(1), 'בְּ/רֵאשִׁית')).toBe(false)
  })
})

describe('planMorphemeRows', () => {
  const occurrence = {
    id: 'occ-1',
    form: 'ל֖/וֹ',
    morphological_code: 'HR/Sp3ms',
    hebrew_word_id: null,
  }

  it('records one child row per source morpheme, numbered from 1', () => {
    const classified = classifySplit(splitFusedForm(occurrence.form, occurrence.morphological_code), lookup(HEBREW_CLITICS))
    const rows = planMorphemeRows(occurrence, classified)

    expect(rows.map((row) => row.morpheme_index)).toEqual([1, 2])
    expect(rows.map((row) => row.role)).toEqual(['preposition', 'suffix_pronoun'])
    expect(rows.map((row) => row.hebrew_word_id)).toEqual(['id-lamed', 'id-os3ms'])
    expect(rows.every((row) => row.state === 'linked')).toBe(true)
    // The parent row is never rewritten by the plan.
    expect(rows.every((row) => row.occurrence_id === 'occ-1')).toBe(true)
  })

  it('records one explicit row for a lexical word instead of inventing a split', () => {
    const lexical = { id: 'occ-2', form: 'לך', morphological_code: 'HVqv2ms', hebrew_word_id: null }
    const rows = planMorphemeRows(lexical, classifySplit(splitFusedForm(lexical.form, lexical.morphological_code), lookup(HEBREW_CLITICS)))

    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      morpheme_index: 1,
      surface: 'לך',
      role: 'lexical',
      candidate_strongs: null,
      hebrew_word_id: null,
      state: 'unresolved',
    })
  })

  it('records an unparsed row when the form and morphology walks disagree', () => {
    const broken = { id: 'occ-3', form: 'ל/וֹ/נו', morphological_code: 'HR/Sp3ms', hebrew_word_id: null }
    const rows = planMorphemeRows(broken, classifySplit(splitFusedForm(broken.form, broken.morphological_code), lookup(HEBREW_CLITICS)))

    expect(rows).toHaveLength(1)
    expect(rows[0].role).toBe('unparsed')
    expect(rows[0].state).toBe('unresolved')
  })
})

describe('driftedOccurrences', () => {
  const classified = [
    { id: 'a', form: 'ל֖/וֹ', morphological_code: 'HR/Sp3ms', hebrew_word_id: null },
    { id: 'b', form: 'לִ֑/י', morphological_code: 'AR/Sp1cs', hebrew_word_id: null },
  ]

  it('passes unchanged rows', () => {
    expect(driftedOccurrences(classified, [...classified])).toEqual([])
  })

  it('flags a row that was linked, re-formed, or removed after classification', () => {
    expect(
      driftedOccurrences(classified, [
        { ...classified[0], hebrew_word_id: 'someone-linked-it' },
        classified[1],
      ]),
    ).toEqual(['a'])

    expect(
      driftedOccurrences(classified, [
        { ...classified[0], form: 'ל֖/וֹ֒' },
        classified[1],
      ]),
    ).toEqual(['a'])

    expect(driftedOccurrences(classified, [classified[0]])).toEqual(['b'])
  })
})
