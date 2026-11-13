import { describe, expect, it } from 'vitest'

import {
  analyseAramaicVerse,
  isDefectCause,
  summarizeAramaicContiguity,
  type AnalysedVerse,
} from '@/scripts/lib/aramaic-contiguity'

const ARAMAIC_LEXICON = new Set(['H1841', 'H426'])

function companion(
  position: number | null,
  morph: string | null,
  linked: boolean,
  strongs: string | null,
  form = '',
) {
  return {
    position,
    morphologicalCode: morph,
    form,
    lexiconLinked: linked,
    strongsNumber: strongs,
  }
}

describe('analyseAramaicVerse', () => {
  it('proves a contiguous union when the standalone table starts late', () => {
    // Daniel 2:4: four Hebrew words, then Aramaic. The Aramaic table starts at
    // 5, so it is not a 1..N run on its own; the union is.
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 5 }, { word_index: 6 }],
      hebrew: [
        companion(1, 'HNcmsa', true, 'H4428'),
        companion(2, 'HNcmsa', true, 'H4428'),
        companion(3, 'HNcmsa', true, 'H4428'),
        companion(4, 'HNcmsa', true, 'H4428'),
        companion(5, 'ANcmsa', true, 'H1841'),
        companion(6, 'ANcmsa', true, 'H1841'),
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })

    expect(analysis.standaloneContiguous).toBe(false)
    expect(analysis.startsLate).toBe(true)
    expect(analysis.unionContiguous).toBe(true)
    expect(analysis.missing.map((gap) => gap.cause)).toEqual([
      'hebrew_language_word',
      'hebrew_language_word',
      'hebrew_language_word',
      'hebrew_language_word',
    ])
    expect(analysis.missing.map((gap) => gap.position)).toEqual([1, 2, 3, 4])
  })

  it('classifies an Aramaic word absent from aramaic_words separately from a real import gap', () => {
    const absent = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }],
      hebrew: [
        companion(1, 'ANcmsa', true, 'H1841'),
        companion(2, 'ANp', true, 'H9999'), // not in the aramaic lexicon
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(absent.missing).toEqual([{ position: 2, cause: 'aramaic_word_absent_from_aramaic_lexicon' }])

    const importGap = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }],
      hebrew: [
        companion(1, 'ANcmsa', true, 'H1841'),
        companion(2, 'ANp', true, 'H1841'), // the lexicon has it, yet it is missing
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(importGap.missing).toEqual([{ position: 2, cause: 'aramaic_import_gap' }])
    expect(isDefectCause('aramaic_import_gap')).toBe(true)
    expect(isDefectCause('aramaic_word_absent_from_aramaic_lexicon')).toBe(false)
  })

  it('classifies an unlinked Aramaic bound form as a genuine no-entry state', () => {
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }],
      hebrew: [
        companion(1, 'AR/Sp3ms', true, 'H1841'),
        companion(2, 'AR/Sp3ms', false, null, 'לִ֑/י'),
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.missing).toEqual([
      { position: 2, cause: 'aramaic_bound_morpheme_no_entry' },
    ])
  })

  it('does not excuse an unlinked Aramaic whole word as bound morphology', () => {
    // A lexical word with no link is not the documented Aramaic-clitic
    // absence: nothing proves the lexicon lacks it, so it is a defect.
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }],
      hebrew: [
        companion(1, 'ANcmsa', true, 'H1841'),
        companion(2, 'ANcmsa', false, null, 'מִלְּתָא'),
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.missing).toEqual([{ position: 2, cause: 'unknown' }])
    expect(isDefectCause('unknown')).toBe(true)
  })

  it('marks a linked row with no number as unknown rather than inventing a cause', () => {
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }],
      hebrew: [companion(1, 'ANcmsa', true, 'H1841'), companion(2, 'ANcmsa', true, null)],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.missing).toEqual([{ position: 2, cause: 'unknown' }])
    expect(isDefectCause('unknown')).toBe(true)
  })

  it('detects a contiguous-but-short standalone table', () => {
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }, { word_index: 2 }, { word_index: 3 }],
      hebrew: [
        companion(1, 'ANcmsa', true, 'H1841'),
        companion(2, 'ANcmsa', true, 'H1841'),
        companion(3, 'ANcmsa', true, 'H1841'),
        companion(4, 'ANcmsa', true, 'H1841'),
      ],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.standaloneContiguous).toBe(true)
    expect(analysis.endsEarly).toBe(true)
    expect(analysis.unionContiguous).toBe(true)
  })

  it('counts unpositioned rows instead of silently dropping them', () => {
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }, { word_index: null }],
      hebrew: [companion(1, 'ANcmsa', true, 'H1841'), companion(null, 'ANcmsa', true, 'H1841')],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.unpositionedAramaicRows).toBe(1)
    expect(analysis.unpositionedCompanionRows).toBe(1)
    expect(analysis.unionPositions).toEqual([1])
    expect(analysis.unionContiguous).toBe(true)
  })

  it('reports a union hole as non-contiguous', () => {
    const analysis = analyseAramaicVerse({
      aramaic: [{ word_index: 1 }, { word_index: 3 }],
      hebrew: [companion(1, 'ANcmsa', true, 'H1841'), companion(3, 'ANcmsa', true, 'H1841')],
      aramaicLexicon: ARAMAIC_LEXICON,
    })
    expect(analysis.unionContiguous).toBe(false)
  })
})

describe('summarizeAramaicContiguity', () => {
  it('aggregates gap causes and treats only import gaps/unknown as defects', () => {
    const verses: AnalysedVerse[] = [
      {
        book: 'Daniel',
        chapter: 2,
        verse: 4,
        analysis: analyseAramaicVerse({
          aramaic: [{ word_index: 3 }],
          hebrew: [
            companion(1, 'HNcmsa', true, 'H4428'),
            companion(2, 'HNcmsa', true, 'H4428'),
            companion(3, 'ANcmsa', true, 'H1841'),
          ],
          aramaicLexicon: ARAMAIC_LEXICON,
        }),
      },
      {
        book: 'Daniel',
        chapter: 2,
        verse: 5,
        analysis: analyseAramaicVerse({
          aramaic: [{ word_index: 1 }],
          hebrew: [companion(1, 'ANcmsa', true, 'H1841'), companion(2, 'AR/Sp3ms', false, null, 'לִ֑/י')],
          aramaicLexicon: ARAMAIC_LEXICON,
        }),
      },
    ]

    const summary = summarizeAramaicContiguity(verses)
    expect(summary.verses).toBe(2)
    expect(summary.standaloneRows).toBe(2)
    expect(summary.unionRows).toBe(5)
    expect(summary.nonContiguousStandalone).toBe(1)
    expect(summary.unionGapVerses).toBe(0)
    expect(summary.gapsByCause.hebrew_language_word).toBe(2)
    expect(summary.gapsByCause.aramaic_bound_morpheme_no_entry).toBe(1)
    expect(summary.gapsByCause.aramaic_import_gap).toBe(0)
    expect(summary.versesByCauseMix).toEqual({
      hebrew_language_word: 1,
      'aramaic_bound_morpheme_no_entry': 1,
    })
  })
})
