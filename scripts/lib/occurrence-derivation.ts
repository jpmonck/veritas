/**
 * Offline re-derivation of the occurrence rows the importers write.
 *
 * The occurrence tables are only reachable with credentials, so the blocking CI
 * half of `npm run audit:occurrences` audits the rows a loader run would write
 * instead. That is the defect this gate is aimed at: production's short runs
 * were produced by a loader, so a derivation that emits a short run must fail
 * before it is deployed, not after it has been written.
 *
 * The derivation mirrors the importers rather than inventing its own
 * tokenisation:
 *
 * - `scripts/populate-hebrew-occurrences.ts` writes one row per `<w>` element
 *   of the WLC verse, `word_index = index + 1`, including words with no
 *   Strong's link. `loadOrderedVerseWords` is the same parser that importer
 *   uses for the surface form, so a letter nested in `<seg>` is preserved and
 *   does not change the token count.
 * - `scripts/populate-aramaic-occurrences.ts` writes a row only for a word
 *   whose morphology begins with `A` *and* whose lemma carries a Strong's
 *   number *and* whose Strong's number exists in `aramaic_words`. The first two
 *   conditions are in the file; the third is a database fact an offline gate
 *   cannot see. The derived Aramaic set is therefore a superset of the stored
 *   one, which is sound for the union check (a superset cannot hide a missing
 *   word) and is why the Aramaic table is judged on the union with Hebrew.
 *
 * Word positions are 1-based indices into the verse's written words. They are
 * not renumbered after a word is skipped: that is how a filtered word becomes a
 * hole and how a truncated tail keeps a contiguous-looking 1..N prefix.
 */
import type { OrderedVerseWithLemma } from './wlc-word-forms'

export interface DerivedWlcRows {
  /** Written words in the verse; positions are 1..words. */
  words: number
  /** Every position, the Hebrew importer's emission. */
  hebrew: number[]
  /** Positions the Aramaic importer would emit: A-morph with a lemma number. */
  aramaic: number[]
  /** Every position whose word carries Aramaic morphology (the language fact). */
  aramaicPositions: number[]
}

/** The positions one WLC verse would produce, per importer. */
export function deriveWlcVerseRows(verse: OrderedVerseWithLemma): DerivedWlcRows {
  const hebrew: number[] = []
  const aramaic: number[] = []
  const aramaicPositions: number[] = []

  verse.words.forEach((word, index) => {
    const position = index + 1
    hebrew.push(position)
    if (!word.morph.startsWith('A')) return
    aramaicPositions.push(position)
    // `scripts/populate-aramaic-occurrences.ts:normalizeStrong` keeps the last
    // digit run of the lemma; a lemma with no number yields no Strong's and the
    // importer skips the word.
    if (/\d/.test(word.lemma)) aramaic.push(position)
  })

  return { words: verse.words.length, hebrew, aramaic, aramaicPositions }
}

/** Occurrence-shaped rows from positions, for `shapeOccurrenceRows`. */
export function positionsToRows(positions: ReadonlyArray<number>): { word_index: number }[] {
  return positions.map((word_index) => ({ word_index }))
}
