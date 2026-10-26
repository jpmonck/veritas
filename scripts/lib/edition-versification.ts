/**
 * Which verses a critical-text edition does not print, derived from TAGNT.
 *
 * The sixteen KJV-only verses (Matthew 17:21, Matthew 18:11, … Romans 16:24)
 * are not missing data. No critical edition prints them; the KJV and the
 * Textus Receptus do. A corpus gate that calls them `empty` is asking the
 * wrong question, and a hard-coded list of references would drift the moment
 * TAGNT changes.
 *
 * TAGNT already carries the answer per token: the type column and the editions
 * column say whether a Nestle/NA edition attests the word. A verse with no
 * Nestle-attested token is a verse the critical text omits. That is the same
 * test `scripts/lib/textus-receptus.ts` uses to tag a verse `text_base = 'tr'`
 * (and the loader itself uses), so the audit and the writer cannot disagree.
 *
 * The classification is deliberately *about the source*, not about the stored
 * rows. If the rows are present and complete, the verse is simply a served
 * TR verse. If they are absent, the absence is an edition omission, not a
 * whole-verse data loss in the critical text.
 */

export interface EditionTokenLike {
  book: string
  chapter: number
  verse: number
  position: number
  /** True when a Nestle/NA edition attests this token. */
  nestle?: boolean
  /** Every edition that prints this headword at this position. */
  editions?: readonly string[]
}

export interface EditionVerse {
  key: string
  book: string
  chapter: number
  verse: number
  tokens: number
  criticalTokens: number
  /** False when no token is Nestle/NA-attested. */
  inCriticalText: boolean
  editions: string[]
  criticalEditions: string[]
}

export interface EditionOmission {
  key: string
  book: string
  chapter: number
  verse: number
  reason: 'critical-text-omits'
  /** Editions that do attest the verse, e.g. `TR`, `Byz`. */
  editions: string[]
}

const CRITICAL_EDITION_NAMES = new Set(['NA28', 'NA27', 'Tyn', 'SBL', 'WH', 'Treg', 'NIV'])

/** TAGNT marks edition variants with `«n`/`»n`; the name precedes the mark. */
export function editionName(raw: string): string {
  return raw.replace(/[«»].*$/, '').trim()
}

export function editionNames(cell: string): string[] {
  return cell
    .split('+')
    .map(editionName)
    .filter(Boolean)
}

/**
 * The loader's own Nestle test, without importing the loader's mutable state.
 * `type` is TAGNT's word-type column (`N`, `N(k)O`, `K`, …); `editions` is the
 * column that lists the editions printing the headword.
 */
export function isNestleToken(type: string, editionsCell: string): boolean {
  const cleanType = type.replace(/\([^)]*\)/g, '')
  if (/n/i.test(cleanType)) return true
  return editionNames(editionsCell).includes('NA28')
}

export function keyOf(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

function splitKey(key: string): { book: string; chapter: number; verse: number } {
  const [book, chapter, verse] = key.split('|')
  return { book, chapter: Number(chapter), verse: Number(verse) }
}

/**
 * Classify every verse represented in a TAGNT token stream.
 *
 * Duplicate positions are harmless: a verse with one Nestle token at a shared
 * position still has that token in the stream, and a verse whose only tokens
 * are TR/Byz has none. No collision resolution is needed for that question.
 */
export function classifyEditionVerses(
  tokens: readonly EditionTokenLike[],
): Map<string, EditionVerse> {
  const byVerse = new Map<string, EditionVerse>()
  for (const token of tokens) {
    const key = keyOf(token.book, token.chapter, token.verse)
    let verse = byVerse.get(key)
    if (!verse) {
      verse = {
        key,
        book: token.book,
        chapter: token.chapter,
        verse: token.verse,
        tokens: 0,
        criticalTokens: 0,
        inCriticalText: false,
        editions: [],
        criticalEditions: [],
      }
      byVerse.set(key, verse)
    }
    verse.tokens += 1
    const editions = new Set(verse.editions)
    for (const edition of token.editions ?? []) editions.add(edition)
    verse.editions = [...editions].sort()

    if (token.nestle) {
      verse.criticalTokens += 1
      verse.inCriticalText = true
      const critical = new Set(verse.criticalEditions)
      for (const edition of token.editions ?? []) {
        if (CRITICAL_EDITION_NAMES.has(edition)) critical.add(edition)
      }
      verse.criticalEditions = [...critical].sort()
    }
  }
  return byVerse
}

/**
 * The verses no critical edition prints. This is the derived replacement for a
 * hard-coded list: the answer comes from the source's own edition columns.
 */
export function criticalTextOmissions(
  tokens: readonly EditionTokenLike[],
): Map<string, EditionOmission> {
  const omissions = new Map<string, EditionOmission>()
  for (const [key, verse] of classifyEditionVerses(tokens)) {
    if (verse.tokens === 0 || verse.inCriticalText) continue
    omissions.set(key, {
      key,
      book: verse.book,
      chapter: verse.chapter,
      verse: verse.verse,
      reason: 'critical-text-omits',
      editions: verse.editions,
    })
  }
  return omissions
}

/**
 * Move `empty` findings for critical-text omissions out of the failure list.
 *
 * Only an empty verse is reclassified. A TR-only verse with a hole, a
 * duplicate position or a short run is still a real defect: the KJV route
 * serves those words, so their storage must be complete.
 */
export function splitEditionOmissions<
  T extends { book: string; chapter: number; verse: number; kind?: string },
>(
  findings: readonly T[],
  omissions: ReadonlyMap<string, EditionOmission>,
): { kept: T[]; omitted: T[] } {
  const kept: T[] = []
  const omitted: T[] = []
  for (const finding of findings) {
    const omission = omissions.get(keyOf(finding.book, finding.chapter, finding.verse))
    if (omission && (finding.kind === undefined || finding.kind === 'empty')) omitted.push(finding)
    else kept.push(finding)
  }
  return { kept, omitted }
}

export function describeEditionOmission(omission: EditionOmission): string {
  const editions = omission.editions.length > 0 ? omission.editions.join('+') : 'TR/Byz'
  return (
    `${omission.book} ${omission.chapter}:${omission.verse} is not printed by any critical ` +
    `edition (attested by ${editions}); it is an edition omission, not missing data`
  )
}

/** Re-exported for callers that only have a key. */
export { splitKey }
