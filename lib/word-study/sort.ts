import type { WordStudyEntry } from './entry'

export const WORD_STUDY_SORTS = ['alphabetical', 'added', 'updated'] as const
export type WordStudySort = (typeof WORD_STUDY_SORTS)[number]

export function isWordStudySort(value: unknown): value is WordStudySort {
  return typeof value === 'string' && (WORD_STUDY_SORTS as readonly string[]).includes(value)
}

export const WORD_STUDY_SORT_LABELS: Record<WordStudySort, string> = {
  alphabetical: 'Alphabetical (by transliteration)',
  added: 'Date added (newest first)',
  updated: 'Date updated (newest first)',
}

/**
 * Binary string comparison, not `localeCompare`.
 *
 * The sort key is already a folded Latin transliteration. A locale-dependent
 * comparison would make the same rows order differently on a server and in a
 * browser, and would make the test environment's ICU data part of the
 * contract. Binary ordering is deterministic everywhere; the secondary keys
 * make ties stable.
 */
function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0
}

function compareIsoDesc(left: string | null, right: string | null): number {
  if (left === right) return 0
  if (!left) return 1
  if (!right) return -1
  return left < right ? 1 : -1
}

/**
 * Order one user's entries. Pure, so the API and the tests share one rule.
 *
 *   alphabetical:  sort key, then language, then word key
 *   added:         created_at desc, then word key
 *   updated:       updated_at desc, then created_at desc, then word key
 *
 * "Date added" is the row's `created_at`: the day the word first entered this
 * user's study. Re-starring a word does not rewrite that date, and a note-only
 * row is added on the day its note was first written.
 */
export function sortWordStudyEntries(
  entries: readonly WordStudyEntry[],
  sort: WordStudySort,
): WordStudyEntry[] {
  const copy = [...entries]

  copy.sort((left, right) => {
    if (sort === 'alphabetical') {
      return (
        compareText(left.sortKey, right.sortKey) ||
        compareText(left.language, right.language) ||
        compareText(left.wordKey, right.wordKey)
      )
    }
    if (sort === 'added') {
      return compareIsoDesc(left.createdAt, right.createdAt) || compareText(left.wordKey, right.wordKey)
    }
    return (
      compareIsoDesc(left.updatedAt, right.updatedAt) ||
      compareIsoDesc(left.createdAt, right.createdAt) ||
      compareText(left.wordKey, right.wordKey)
    )
  })

  return copy
}
