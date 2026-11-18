import { describe, expect, it } from 'vitest'

import {
  LEXICON_CORPORA,
  summarizeLexiconCompleteness,
  type LexiconCorpus,
  type LexiconEntryRow,
  type LexiconOccurrenceRow,
} from '@/scripts/lib/lexicon-completeness'

const hebrew = LEXICON_CORPORA.find(
  (corpus) => corpus.table === 'hebrew_occurrences',
) as LexiconCorpus

const entries: LexiconEntryRow[] = [
  { id: 'w-lamed', strongsNumber: 'H9005', definition: 'to/for Prefix lamed' },
  { id: 'w-os1cs', strongsNumber: 'H9030', definition: 'me Personal object pronoun' },
  { id: 'w-os3ms', strongsNumber: 'H9033', definition: 'him Personal object pronoun' },
]

function occurrence(
  form: string,
  morph: string,
  overrides: Partial<LexiconOccurrenceRow> = {},
): LexiconOccurrenceRow {
  return {
    book: 'Ruth',
    chapter: 1,
    verse: 1,
    position: 1,
    lexiconId: null,
    occurrenceStrongs: null,
    form,
    morphologicalCode: morph,
    ...overrides,
  }
}

describe('summarizeLexiconCompleteness on Hebrew unlinked rows', () => {
  it('separates morpheme-linked, partially linked, explicit no-entry, and unresolved rows', () => {
    const rows: LexiconOccurrenceRow[] = [
      occurrence('ל֖/וֹ', 'HR/Sp3ms', { position: 1 }),
      // An Aramaic bound form stored in the Hebrew table. Its parts are the
      // same functions the H90xx series numbers, and `hebrew_occurrences`
      // links into `hebrew_words`, so both components resolve.
      occurrence('לִ֑/י', 'AR/Sp1cs', { position: 2 }),
      // The Aramaic direct-object marker has no numbered entry for this
      // language's exponent (the series numbers יָת, not ל): one linked part,
      // one named absence.
      occurrence('לֵ/הּ', 'ATo/Sp3ms', { position: 3 }),
      // Only the unnumbered marker: a real absence, not missing data.
      occurrence('לְ', 'ATo', { position: 4 }),
      // A lexical verb with no lemma number: a possible import gap.
      occurrence('לך', 'HVqv2ms', { position: 5 }),
      // A directly linked row is never counted as unlinked.
      occurrence('אֵל', 'HN', { position: 6, lexiconId: 'w-lamed' }),
    ]

    const report = summarizeLexiconCompleteness(hebrew, rows, entries)
    expect(report.rowsWithoutLexiconLink).toBe(5)
    expect(report.rowsMorphemeLinked).toBe(2)
    expect(report.rowsPartiallyLinked).toBe(1)
    expect(report.rowsExplicitNoEntry).toBe(1)
    expect(report.rowsUnresolved).toBe(1)
    expect(report.rowsUnclassified).toBe(0)
    // The direct link still counts; the classification does not inflate it.
    expect(report.rowsWithDefinition).toBe(1)
    expect(report.rowsWithStrongsNumber).toBe(1)
  })

  it('reports unclassified rather than guessing when morphology is absent', () => {
    const report = summarizeLexiconCompleteness(
      hebrew,
      [occurrence('ל֖/וֹ', '', { position: 1 })],
      entries,
    )
    expect(report.rowsWithoutLexiconLink).toBe(1)
    expect(report.rowsUnclassified).toBe(1)
    expect(report.rowsUnresolved).toBe(0)
    expect(report.rowsExplicitNoEntry).toBe(0)
  })

  it('does not classify unlinked rows of a non-Hebrew corpus', () => {
    const greek = LEXICON_CORPORA.find(
      (corpus) => corpus.table === 'greek_occurrences',
    ) as LexiconCorpus
    const report = summarizeLexiconCompleteness(
      greek,
      [
        {
          book: 'Matthew',
          chapter: 1,
          verse: 1,
          position: 1,
          lexiconId: null,
          occurrenceStrongs: null,
          form: 'λόγος',
          morphologicalCode: 'N-NSM',
        },
      ],
      [],
    )
    expect(report.rowsWithoutLexiconLink).toBe(1)
    expect(report.rowsMorphemeLinked).toBe(0)
    expect(report.rowsExplicitNoEntry).toBe(0)
    expect(report.rowsUnresolved).toBe(0)
    expect(report.rowsUnclassified).toBe(0)
  })
})
