/**
 * Classification rules for the Hebrew/Aramaic AIV audit.
 *
 * The Greek audit (`scripts/repair-greek-original-text.ts`) had to reconstruct
 * a verse from `greek_occurrences` because that table's old unique key dropped
 * repeated words. Hebrew never had that key: `hebrew_occurrences` is keyed by
 * `word_index` from WLC, every verse here is a contiguous 1..N run, and the
 * AIV route joins the forms in that order. So the oracle is simpler — but the
 * comparison must not pretend Hebrew is Greek. Hebrew words are written with
 * niqqud, cantillation, maqaf and a slash that marks a bound prefix
 * (`לְ/דָוִ֑ד`); the fold drops all of those, as the verifier's own fold does.
 *
 * Nothing here reads or writes a database. It is pure so the runner and the
 * regression tests use the same rules.
 */
import { foldOriginalTextToken } from '../../lib/verification/original-text'

export type SourceClassification =
  | 'identical'
  | 'faithful-variant'
  | 'permutation'
  | 'fragment'
  | 'longer'
  | 'foreign-tokens'
  | 'oracle-incomplete'
  | 'mapped-display'
  | 'empty'

export interface SourceVerdict {
  classification: SourceClassification
  storedTokens: number
  oracleTokens: number
  /** Stored tokens with no counterpart left in the oracle multiset. */
  missing: number
  /** Oracle tokens with no counterpart left in the stored multiset. */
  extra: number
  /** True when the stored sequence is an in-order subsequence of the oracle. */
  inOrder: boolean
  detail: string
}

export function splitTokens(text: string | null | undefined): string[] {
  const value = (text ?? '').trim()
  return value.length === 0 ? [] : value.split(/\s+/).filter(Boolean)
}

export function foldTokens(tokens: ReadonlyArray<string>, language: 'hebrew' | 'aramaic' = 'hebrew'): string[] {
  return tokens.map((token) => foldOriginalTextToken(token, language))
}

function counts(items: ReadonlyArray<string>): Map<string, number> {
  const map = new Map<string, number>()
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1)
  return map
}

export function missingCount(stored: ReadonlyArray<string>, oracle: ReadonlyArray<string>): number {
  const available = counts(oracle)
  let missing = 0
  for (const token of stored) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) missing += 1
    else available.set(token, remaining - 1)
  }
  return missing
}

export function extraCount(stored: ReadonlyArray<string>, oracle: ReadonlyArray<string>): number {
  const available = counts(stored)
  let extra = 0
  for (const token of oracle) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) extra += 1
    else available.set(token, remaining - 1)
  }
  return extra
}

function isSubsequence(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  let cursor = 0
  for (const token of needle) {
    const found = haystack.indexOf(token, cursor)
    if (found === -1) return false
    cursor = found + 1
  }
  return true
}

function sameSequence(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

/**
 * Compare a stored `original_text` with the oracle forms for the same verse.
 *
 * `oracleForms` must be the route's reading: `hebrew_occurrences` rows with a
 * non-null `word_index`, ordered by it, one form per row. Passing a joined
 * multi-verse reading would classify every combined English verse as `longer`.
 */
export function classifyOriginalText(
  storedText: string | null | undefined,
  oracleForms: ReadonlyArray<string>,
  language: 'hebrew' | 'aramaic' = 'hebrew',
): SourceVerdict {
  const storedTokens = splitTokens(storedText)
  if (storedTokens.length === 0) {
    return {
      classification: 'empty',
      storedTokens: 0,
      oracleTokens: oracleForms.length,
      missing: 0,
      extra: 0,
      inOrder: false,
      detail: 'the stored original_text is empty',
    }
  }
  if (oracleForms.length === 0) {
    return {
      classification: 'oracle-incomplete',
      storedTokens: storedTokens.length,
      oracleTokens: 0,
      missing: 0,
      extra: 0,
      inOrder: false,
      detail: 'the oracle has no forms for this coordinate',
    }
  }

  const storedFolded = foldTokens(storedTokens, language)
  const oracleFolded = foldTokens(oracleForms, language)
  // A token that is only punctuation or a maqaf cannot be compared. It is a
  // cosmetic artefact of the stored field, not evidence of foreign text, so the
  // row is reported rather than classified as corrupted.
  if (storedFolded.some((token) => token.length === 0)) {
    return {
      classification: 'foreign-tokens',
      storedTokens: storedTokens.length,
      oracleTokens: oracleForms.length,
      missing: 0,
      extra: 0,
      inOrder: false,
      detail: 'a stored token has no comparable letters',
    }
  }

  if (sameSequence(storedFolded, oracleFolded)) {
    return {
      classification: (storedText ?? '') === oracleForms.join(' ') ? 'identical' : 'faithful-variant',
      storedTokens: storedTokens.length,
      oracleTokens: oracleForms.length,
      missing: 0,
      extra: 0,
      inOrder: true,
      detail:
        (storedText ?? '') === oracleForms.join(' ')
          ? 'byte-identical to the oracle'
          : 'same folded sequence, cosmetic marks differ',
    }
  }

  const missing = missingCount(storedFolded, oracleFolded)
  const extra = extraCount(storedFolded, oracleFolded)
  const inOrder = missing === 0 && isSubsequence(storedFolded, oracleFolded)
  const base = { storedTokens: storedTokens.length, oracleTokens: oracleForms.length, missing, extra, inOrder }

  if (missing === 0 && extra === 0) {
    return { ...base, classification: 'permutation', detail: 'same tokens in a different order' }
  }
  if (missing === 0 && storedFolded.length < oracleFolded.length) {
    return { ...base, classification: 'fragment', detail: `stored text lost ${oracleFolded.length - storedFolded.length} token(s)` }
  }
  if (missing === 0) {
    return { ...base, classification: 'longer', detail: `stored text has ${storedFolded.length - oracleFolded.length} token(s) more than the oracle` }
  }
  return { ...base, classification: 'foreign-tokens', detail: `${missing} stored token(s) are not in the oracle verse` }
}

export type TransliterationClassification =
  | 'current'
  | 'cosmetic'
  | 'content'
  | 'count'
  | 'unavailable'
  | 'empty'

export interface TransliterationVerdict {
  classification: TransliterationClassification
  storedWords: number
  oracleWords: number
  detail: string
}

function foldLatin(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Compare the stored transliteration with the lexicon's transliterations.
 *
 * The route builds this field from `hebrew_words.transliteration` for each
 * occurrence and skips words with none, so a word-count difference can be a
 * legitimate consequence of 5,951 unlinked occurrences. That is exactly why
 * the classes are separate: `count` is not automatically a defect, while
 * `content` (same count, different words or order) always is.
 */
export function classifyTransliteration(
  storedText: string | null | undefined,
  oracleWords: ReadonlyArray<string>,
): TransliterationVerdict {
  const stored = splitTokens(storedText)
  const oracle = oracleWords.map((word) => word.trim()).filter(Boolean)
  if (stored.length === 0) {
    return { classification: 'empty', storedWords: 0, oracleWords: oracle.length, detail: 'stored transliteration is empty' }
  }
  if (oracle.length === 0) {
    return {
      classification: 'unavailable',
      storedWords: stored.length,
      oracleWords: 0,
      detail: 'the lexicon has no transliteration for any token of this verse',
    }
  }
  if (sameSequence(stored, oracle)) {
    return { classification: 'current', storedWords: stored.length, oracleWords: oracle.length, detail: 'matches the lexicon exactly' }
  }
  const storedFolded = stored.map(foldLatin)
  const oracleFolded = oracle.map(foldLatin)
  if (sameSequence(storedFolded, oracleFolded)) {
    return { classification: 'cosmetic', storedWords: stored.length, oracleWords: oracle.length, detail: 'same words, punctuation or case differs' }
  }
  // A lexicon transliteration may contain its own spaces ("bet hal.lach.mi"),
  // so a word-count difference is often only where the space falls. Compare the
  // letters first: equal letters cannot be a content defect.
  if (storedFolded.join('') === oracleFolded.join('')) {
    return { classification: 'cosmetic', storedWords: stored.length, oracleWords: oracle.length, detail: 'same letters, word boundaries differ' }
  }
  const storedCounts = counts(storedFolded)
  const oracleCounts = counts(oracleFolded)
  if (storedCounts.size === oracleCounts.size && [...storedCounts].every(([key, value]) => oracleCounts.get(key) === value)) {
    return { classification: 'cosmetic', storedWords: stored.length, oracleWords: oracle.length, detail: 'same words in a different order' }
  }
  if (stored.length !== oracle.length) {
    return {
      classification: 'count',
      storedWords: stored.length,
      oracleWords: oracle.length,
      detail: `stored has ${stored.length} words, lexicon has ${oracle.length}`,
    }
  }
  return { classification: 'content', storedWords: stored.length, oracleWords: oracle.length, detail: 'same word count, different words or order' }
}

export type ProseDefect =
  | 'json-envelope'
  | 'verifier-tag'
  | 'empty-brackets'
  | 'dangling-plus'
  | 'object-insight'

interface WordStudyLike {
  word?: unknown
  definition?: unknown
  significance?: unknown
  contextualMeaning?: unknown
}

function collectStrings(value: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > 8) return out
  if (typeof value === 'string') {
    out.push(value)
    return out
  }
  if (Array.isArray(value)) {
    for (const entry of value) collectStrings(entry, out, depth + 1)
    return out
  }
  if (value && typeof value === 'object') {
    for (const entry of Object.values(value as Record<string, unknown>)) collectStrings(entry, out, depth + 1)
  }
  return out
}

/**
 * The defect families the Greek audit found in prose, expressed as shapes a
 * Hebrew row can carry too. A row may hit more than one.
 *
 * Insights and word studies are prose the reader sees, so they are scanned
 * too: the Greek `[verifier:]` tags and emptied brackets were not confined to
 * the `translation` column.
 */
export function scanProseDefects(
  translation: string | null | undefined,
  insights: unknown,
  wordStudies: unknown,
): ProseDefect[] {
  const defects: ProseDefect[] = []
  const text = translation ?? ''
  const prose = [text, ...collectStrings(insights), ...collectStrings(wordStudies)].join('\n')
  const trimmed = text.trim()
  if (/^[[{]/.test(trimmed) && (() => {
    try {
      const parsed = JSON.parse(trimmed) as unknown
      return typeof parsed === 'object' && parsed !== null
    } catch {
      return false
    }
  })()) {
    defects.push('json-envelope')
  }
  if (/\[verifier:/i.test(prose)) defects.push('verifier-tag')
  if (/\(\s*\)|\[\s*\]|\{\s*\}/.test(prose)) defects.push('empty-brackets')
  // A `+` is a dangling remnant only when nothing follows it: a stripped word
  // used to sit there. "imperative + object" is a legitimate stylistic note,
  // so a plus with words on both sides is not evidence of damage.
  if (/\+\s*(?:[).,;:!?]|$)|\+\+|[([]\s*\+/.test(prose)) defects.push('dangling-plus')

  if (Array.isArray(insights) && insights.some((entry) => entry && typeof entry === 'object')) {
    defects.push('object-insight')
  }
  if (Array.isArray(wordStudies)) {
    for (const entry of wordStudies as WordStudyLike[]) {
      if (!entry || typeof entry !== 'object') continue
      if (typeof entry.word !== 'string' || entry.word.trim().length === 0) defects.push('object-insight')
    }
  }
  return [...new Set(defects)]
}

export interface VerificationState {
  hasReport: boolean
  status: string | null
  verifierVersion: string | null
  grade: string | null
  origin: string | null
  promptVersion: string | null
  stripped: number
}

export function readVerificationState(metadata: unknown): VerificationState {
  const record = (metadata && typeof metadata === 'object' ? metadata : {}) as Record<string, unknown>
  const verification = (record.verification && typeof record.verification === 'object'
    ? record.verification
    : null) as Record<string, unknown> | null
  const ledger = (verification?.ledger && typeof verification.ledger === 'object'
    ? verification.ledger
    : null) as Record<string, unknown> | null
  const read = (value: unknown): string | null => (typeof value === 'string' && value.length > 0 ? value : null)
  return {
    hasReport: !!verification,
    status: read(verification?.status),
    verifierVersion: read(verification?.verifierVersion),
    grade: read(ledger?.grade),
    origin: read(verification?.origin),
    promptVersion: read(record.promptVersion),
    stripped: Array.isArray(verification?.stripped) ? verification!.stripped.length : 0,
  }
}
