/**
 * Why `aramaic_occurrences` is not contiguous, and whether the union is.
 *
 * The table is not a defective copy of a lost source: it is a filter. Its
 * importer writes a row only when the WLC word has Aramaic morphology AND its
 * Strong's number resolves in `aramaic_words`. Every absent position can
 * therefore be classified from the Hebrew companion row the union already
 * uses:
 *
 *   hebrew_language_word          the verse switches language (Daniel 2:4
 *                                 opens in Hebrew); the position is not an
 *                                 Aramaic word at all.
 *   aramaic_bound_morpheme_no_entry
 *                                 an Aramaic bound form (preposition + suffix)
 *                                 with no numbered entry in `aramaic_words`
 *                                 and no `hebrew_word_id` either.
 *   aramaic_word_absent_from_aramaic_lexicon
 *                                 an Aramaic word linked to `hebrew_words`, but
 *                                 whose Strong's number has no `aramaic_words`
 *                                 row (proper names, אֱלָהּ). The number is
 *                                 not missing from the corpus — it is a Hebrew
 *                                 lexicon entry with no Aramaic twin — so the
 *                                 importer cannot write it without a fabricated
 *                                 link.
 *   aramaic_import_gap            an Aramaic word whose Strong's number DOES
 *                                 exist in `aramaic_words` but was not written.
 *                                 This is the only cause that is a true import
 *                                 bug; the audit fails on it.
 *   unknown                       the companion row has no usable morphology,
 *                                 is a whole lexical word with no link, or is
 *                                 linked without a Strong's number. None of
 *                                 those is provably lexicon scope, so the audit
 *                                 fails on it rather than excusing it.
 *
 * The union is contiguous when the Aramaic positions plus the Hebrew
 * companion positions form exactly 1..N. That is the property the reader
 * depends on; a hole there is real data loss.
 */

import { splitFusedForm } from './hebrew-morphemes'

export interface AramaicGapRow {
  position: number | null
  /** WLC morphology from the companion row. */
  morphologicalCode: string | null
  /** The stored surface form, used to tell a bound chain from a whole word. */
  form: string
  /** Whether the companion row has a direct lexicon link. */
  lexiconLinked: boolean
  /** The companion row's Strong's number, when it has one. */
  strongsNumber: string | null
}

export type AramaicGapCause =
  | 'hebrew_language_word'
  | 'aramaic_bound_morpheme_no_entry'
  | 'aramaic_word_absent_from_aramaic_lexicon'
  | 'aramaic_import_gap'
  | 'unknown'

export interface AramaicGap {
  position: number
  cause: AramaicGapCause
}

export interface AramaicVerseAnalysis {
  aramaicPositions: number[]
  unionPositions: number[]
  /** Standalone table is a contiguous 1..N run. */
  standaloneContiguous: boolean
  /** Union of both tables is a contiguous 1..N run. */
  unionContiguous: boolean
  /** True when the standalone run starts after position 1. */
  startsLate: boolean
  /** Standalone highest position is below the companion's highest. */
  endsEarly: boolean
  /** Aramaic rows with no usable word_index. They are dropped by the union. */
  unpositionedAramaicRows: number
  /** Companion rows with no usable word_index. They are dropped by the union. */
  unpositionedCompanionRows: number
  missing: AramaicGap[]
}

export interface AramaicAnalysisInput {
  aramaic: ReadonlyArray<{ word_index: number | null }>
  hebrew: ReadonlyArray<AramaicGapRow>
  /** Strong's numbers that exist in `aramaic_words`. */
  aramaicLexicon: ReadonlySet<string>
}

function usablePosition(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null
}

function contiguous(positions: readonly number[]): boolean {
  if (positions.length === 0) return false
  const distinct = new Set(positions)
  return distinct.size === positions.length && positions.every((position, index) => position === index + 1)
}

/** One verse's gap classification. Pure: no database, no ordering assumptions. */
export function analyseAramaicVerse(input: AramaicAnalysisInput): AramaicVerseAnalysis {
  const aramaicPositions = input.aramaic
    .map((row) => usablePosition(row.word_index))
    .filter((position): position is number => position !== null)
    .sort((left, right) => left - right)

  const hebrewPositions = input.hebrew
    .map((row) => usablePosition(row.position))
    .filter((position): position is number => position !== null)
    .sort((left, right) => left - right)

  const present = new Set(aramaicPositions)
  const unionSet = new Set<number>([...aramaicPositions, ...hebrewPositions])
  const unionPositions = [...unionSet].sort((left, right) => left - right)

  const missing: AramaicGap[] = []
  for (const row of input.hebrew) {
    const position = usablePosition(row.position)
    if (position === null || present.has(position)) continue
    const morph = (row.morphologicalCode ?? '').trim()
    let cause: AramaicGapCause
    if (!morph) {
      cause = 'unknown'
    } else if (!morph.startsWith('A')) {
      cause = 'hebrew_language_word'
    } else if (!row.lexiconLinked) {
      // An unlinked Aramaic word is only a documented absence when the source
      // shape is a bound chain: `aramaic_words` has no H90xx series for those.
      // A whole lexical word with no link is a different problem (a missing
      // lemma number or a missed link), which is not lexicon scope and must
      // not be filed as one.
      const split = splitFusedForm(row.form, morph)
      cause = split.kind === 'clitic_chain' ? 'aramaic_bound_morpheme_no_entry' : 'unknown'
    } else if (!row.strongsNumber) {
      // Linked, but the link carries no number: the source did not give one.
      cause = 'unknown'
    } else if (input.aramaicLexicon.has(row.strongsNumber)) {
      // The lexicon has this word, so the importer had everything it needed.
      cause = 'aramaic_import_gap'
    } else {
      cause = 'aramaic_word_absent_from_aramaic_lexicon'
    }
    missing.push({ position, cause })
  }
  missing.sort((left, right) => left.position - right.position)

  const lastStandalone = aramaicPositions.length ? aramaicPositions[aramaicPositions.length - 1] : 0
  const lastCompanion = hebrewPositions.length ? hebrewPositions[hebrewPositions.length - 1] : 0

  return {
    aramaicPositions,
    unionPositions,
    standaloneContiguous: contiguous(aramaicPositions),
    unionContiguous: contiguous(unionPositions),
    startsLate: aramaicPositions.length > 0 && aramaicPositions[0] !== 1,
    endsEarly: aramaicPositions.length > 0 && lastStandalone < lastCompanion,
    unpositionedAramaicRows: input.aramaic.length - aramaicPositions.length,
    unpositionedCompanionRows: input.hebrew.length - hebrewPositions.length,
    missing,
  }
}

export interface AramaicContiguitySummary {
  verses: number
  standaloneRows: number
  unionRows: number
  unpositionedStandaloneRows: number
  unpositionedCompanionRows: number
  nonContiguousStandalone: number
  startsLate: number
  endsEarly: number
  unionGapVerses: number
  unionGapPositions: number
  gapsByCause: Record<AramaicGapCause, number>
  versesByCauseMix: Record<string, number>
}

export interface AnalysedVerse {
  book: string
  chapter: number
  verse: number
  analysis: AramaicVerseAnalysis
}

export function summarizeAramaicContiguity(verses: readonly AnalysedVerse[]): AramaicContiguitySummary {
  const gapsByCause: Record<AramaicGapCause, number> = {
    hebrew_language_word: 0,
    aramaic_bound_morpheme_no_entry: 0,
    aramaic_word_absent_from_aramaic_lexicon: 0,
    aramaic_import_gap: 0,
    unknown: 0,
  }
  const versesByCauseMix: Record<string, number> = {}
  let standaloneRows = 0
  let unionRows = 0
  let unpositionedStandaloneRows = 0
  let unpositionedCompanionRows = 0
  let nonContiguousStandalone = 0
  let startsLate = 0
  let endsEarly = 0
  let unionGapVerses = 0
  let unionGapPositions = 0

  for (const { analysis } of verses) {
    standaloneRows += analysis.aramaicPositions.length
    unionRows += analysis.unionPositions.length
    unpositionedStandaloneRows += analysis.unpositionedAramaicRows
    unpositionedCompanionRows += analysis.unpositionedCompanionRows
    if (!analysis.standaloneContiguous) nonContiguousStandalone += 1
    if (analysis.startsLate) startsLate += 1
    if (analysis.endsEarly) endsEarly += 1
    if (!analysis.unionContiguous) {
      unionGapVerses += 1
      const last = analysis.unionPositions.length
        ? analysis.unionPositions[analysis.unionPositions.length - 1]
        : 0
      unionGapPositions += Math.max(0, last - analysis.unionPositions.length)
    }
    for (const gap of analysis.missing) gapsByCause[gap.cause] += 1
    if (analysis.missing.length > 0) {
      const mix = [...new Set(analysis.missing.map((gap) => gap.cause))].sort().join('+')
      versesByCauseMix[mix] = (versesByCauseMix[mix] ?? 0) + 1
    }
  }

  return {
    verses: verses.length,
    standaloneRows,
    unionRows,
    unpositionedStandaloneRows,
    unpositionedCompanionRows,
    nonContiguousStandalone,
    startsLate,
    endsEarly,
    unionGapVerses,
    unionGapPositions,
    gapsByCause,
    versesByCauseMix,
  }
}

/** The causes the audit treats as a real defect rather than documented scope. */
export function isDefectCause(cause: AramaicGapCause): boolean {
  return cause === 'aramaic_import_gap' || cause === 'unknown'
}
