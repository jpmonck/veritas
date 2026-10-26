import { describe, expect, it } from 'vitest'

import {
  LEXICON_CORPORA,
  hasRealDefinition,
  measureLexiconCompleteness,
  percent,
  summarizeLexiconCompleteness,
  type LexiconCompletenessReader,
  type LexiconCorpus,
  type LexiconEntryRow,
  type LexiconOccurrenceRow,
} from '@/scripts/lib/lexicon-completeness'

const greek = LEXICON_CORPORA.find((corpus) => corpus.table === 'greek_occurrences') as LexiconCorpus

const entries: LexiconEntryRow[] = [
  { id: 'g1', strongsNumber: 'G1', definition: 'beginning, origin' },
  // A placeholder is not a definition, even though the column is non-empty.
  { id: 'g2', strongsNumber: 'G2', definition: '—' },
]

const occurrences: LexiconOccurrenceRow[] = [
  // verse 1: a complete 1..3 run.
  { book: 'Matthew', chapter: 1, verse: 1, position: 1, lexiconId: 'g1', occurrenceStrongs: 'G1' },
  { book: 'Matthew', chapter: 1, verse: 1, position: 2, lexiconId: 'g2', occurrenceStrongs: '' },
  { book: 'Matthew', chapter: 1, verse: 1, position: 3, lexiconId: null, occurrenceStrongs: null },
  // verse 2: two rows at position 1 — a duplicate, so not a 1..N run.
  { book: 'Matthew', chapter: 1, verse: 2, position: 1, lexiconId: 'g1', occurrenceStrongs: null },
  { book: 'Matthew', chapter: 1, verse: 2, position: 1, lexiconId: 'g1', occurrenceStrongs: null },
  // verse 3: an unpositioned legacy row.
  { book: 'Matthew', chapter: 1, verse: 3, position: null, lexiconId: 'g2', occurrenceStrongs: null },
]

describe('hasRealDefinition', () => {
  it('accepts a substantive gloss', () => {
    expect(hasRealDefinition('beginning, origin')).toBe(true)
    expect(hasRealDefinition('[Obj.]\n\nsign of the definite direct object')).toBe(true)
  })

  it('rejects absent, placeholder, and apparatus-only values', () => {
    expect(hasRealDefinition(null)).toBe(false)
    expect(hasRealDefinition('')).toBe(false)
    expect(hasRealDefinition('   ')).toBe(false)
    expect(hasRealDefinition('—')).toBe(false)
    expect(hasRealDefinition('?')).toBe(false)
    expect(hasRealDefinition('[Obj.]')).toBe(false)
    expect(hasRealDefinition('Source: [object Object]')).toBe(false)
  })
})

describe('summarizeLexiconCompleteness', () => {
  it('counts Strong’s numbers, real definitions, positions, and non-contiguous verses', () => {
    const report = summarizeLexiconCompleteness(greek, occurrences, entries)

    expect(report.totalRows).toBe(6)
    // G1 (own or linked) on rows 1, 4, 5; G2 linked on rows 2 and 6; row 3 has
    // no number from either side.
    expect(report.rowsWithStrongsNumber).toBe(5)
    // Only g1 is a real definition: rows 1, 4, 5.
    expect(report.rowsWithDefinition).toBe(3)
    // g2 is non-empty but a placeholder, so it is in "any" and not "real".
    expect(report.rowsWithAnyDefinition).toBe(5)
    expect(report.rowsWithPosition).toBe(5)
    expect(report.rowsWithoutLexiconLink).toBe(1)

    expect(report.verses).toBe(3)
    expect(report.versesWithUnpositionedRows).toBe(1)
    expect(report.versesNotContiguous).toBe(2) // duplicate verse 2, unpositioned verse 3
    expect(report.nonContiguousExamples).toEqual(['Matthew 1:2', 'Matthew 1:3'])

    expect(report.lexiconEntries).toBe(2)
    expect(report.lexiconEntriesWithStrongsNumber).toBe(2)
    expect(report.lexiconEntriesWithDefinition).toBe(1)
  })

  it('does not turn an empty table into a 0% success or a division by zero', () => {
    const report = summarizeLexiconCompleteness(greek, [], [])
    expect(report.totalRows).toBe(0)
    expect(report.verses).toBe(0)
    expect(report.versesNotContiguous).toBe(0)
    expect(percent(report.rowsWithDefinition, report.totalRows)).toBe('n/a')
    expect(percent(report.versesNotContiguous, report.verses)).toBe('n/a')
  })
})

describe('measureLexiconCompleteness', () => {
  it('reads both populations from the injected reader', async () => {
    const calls: string[] = []
    const reader: LexiconCompletenessReader = {
      async occurrenceRows(corpus) {
        calls.push(`occurrences:${corpus.table}`)
        return occurrences
      },
      async lexiconEntries(corpus) {
        calls.push(`entries:${corpus.lexiconTable}`)
        return entries
      },
    }

    const report = await measureLexiconCompleteness(reader, greek)
    expect(calls.sort()).toEqual(['entries:greek_words', 'occurrences:greek_occurrences'])
    expect(report.table).toBe('greek_occurrences')
    expect(report.rowsWithDefinition).toBe(3)
  })
})
