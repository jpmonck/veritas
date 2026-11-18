/**
 * Re-derive `cached_translations.original_text` from the occurrence oracle.
 *
 * The cached path verifies the *translation* but has never re-derived the
 * *source*: a row written while the Greek table stored one row per Strong's (or
 * while a verse's positions were incomplete) keeps that short, sometimes
 * reordered text forever. `docs/occurrence-data-audit.md` §5 measures it:
 * 12,258 of 30,666 resolvable rows are short, 6,171 of them reordered.
 *
 * This module is pure. It decides whether the stored text can be improved from
 * a token list the caller already fetched; it never writes and never fetches.
 * The route owns the lookup and the persistence.
 *
 * Safety rules, in order:
 *  1. Never shorten. If the oracle list is shorter than the stored text, the
 *     stored text may be the better one (a joined or partially overlapping
 *     verse, or an oracle table that lost rows) and is left alone — with one
 *     exception, `mismatch`: see below.
 *  2. Never invent. Every stored token must exist in the oracle multiset, so a
 *     row whose tokens do not belong to the verse (a different verse reading, a
 *     genuinely wrong row) is skipped rather than replaced.
 *  3. Only trust a complete token list: positions must be a contiguous 1..N
 *     run. A run with a hole cannot prove what the whole verse is.
 *  4. Never rewrite cosmetics. When the folded sequences already agree
 *     (accents, critical-sign markers, punctuation), the row is reported
 *     `match` and nothing is written.
 *
 * The `mismatch` exception to rule 1
 * ----------------------------------
 * A stored text longer than a *complete* oracle run is usually rule 1 (leave it
 * alone). But when every surplus token is a word the oracle already returned,
 * the stored field is not a longer verse — it is this verse with one or more of
 * its words written twice, which no oracle omission can produce. Genesis 1:1
 * served exactly that: the seven tokens plus `אֱלֹהִים אֱלֹהִים`, under English
 * that ended "—the LORD God" (Genesis 2:4). Calling that `unverifiable` was the
 * gap: a 7-vs-9 count is decidable, and "could not decide" was recorded as a
 * terminal state with no flag, so the row served as if fine.
 *
 * The guard that keeps rule 1 intact is the surplus vocabulary test: if any
 * surplus token is a word the oracle never returned, the oracle may have lost
 * rows and the row stays `unverifiable`. A short-oracle case therefore cannot
 * be rewritten by this branch, and neither can the 3,930 `restored` rows, whose
 * oracle is *longer* than the stored text.
 *
 * Orthographic variants (`ἀλλά` vs `ἀλλ᾽`, a final sigma, a stray critical
 * sign) fold together through Unicode letter folding and final-sigma folding.
 * A variant that still differs after folding fails rule 2 and is logged by the
 * caller as `unverifiable` — the audit's 756 `no_match` rows are the price of
 * not guessing.
 */
import type { Language, VerseEvidence, VerseToken } from './types'

/**
 * Bump when the derivation rules change. The route stores the version in
 * `metadata.originalTextDerivation` and skips the oracle lookup while it
 * matches, so a bump re-audits each row once, on its next read.
 */
export const ORIGINAL_TEXT_DERIVATION_VERSION = 1

export type OriginalTextDerivationVerdict =
  /** The stored text is the oracle sequence (after folding). No write. */
  | 'match'
  /** Same tokens, wrong order: the stored text was deduplicated or unsorted. */
  | 'reordered'
  /** An in-order fragment of the verse: the stored text lost words. */
  | 'restored'
  /** The oracle has no tokens for this verse. Audited; nothing to repair. */
  | 'unavailable'
  /**
   * The stored text writes this verse's own words more often than the verse
   * does, under a complete oracle run. Provably wrong, so the source is
   * corrected to the oracle and the row is flagged for regeneration.
   */
  | 'mismatch'
  /** The stored text cannot be proved wrong from the oracle. Skipped. */
  | 'unverifiable'
  /** Written by the route itself from a coverage-complete token list. */
  | 'generated'

export interface OriginalTextDerivation {
  version: number
  verdict: OriginalTextDerivationVerdict
  /** Tokens the stored field had when the row was audited. */
  storedTokens: number
  /** Tokens the oracle returned for the verse. */
  oracleTokens: number
  at: string
}

export interface OriginalTextReconciliation {
  originalText: string
  transliteration: string
  /** True only when `originalText` differs from the stored field. */
  changed: boolean
  marker: OriginalTextDerivation
  /** Human-readable reason, for the route's log line. */
  detail: string
}

export interface RederiveOriginalTextInput {
  storedText: string | null | undefined
  storedTransliteration: string | null | undefined
  /**
   * The oracle's evidence for this verse. `combined` means the English verse
   * prints more than one stored verse; the oracle only reads one, so its token
   * list cannot prove the joined text wrong and the row is skipped.
   */
  evidence: Pick<VerseEvidence, 'tokens' | 'combined'> | null
  language: Language
  /** Injectable clock, so tests are deterministic. */
  at?: string
  /**
   * Rebuild a transliteration when the lexicon has none for some token. The
   * route passes its own `transliterateText`, which uses the same libraries the
   * generation path uses.
   */
  transliterate?: (text: string) => string
}

/** Read a stored marker without trusting its shape. */
export function readOriginalTextDerivation(metadata: unknown): OriginalTextDerivation | null {
  if (!metadata || typeof metadata !== 'object') return null
  const value = (metadata as { originalTextDerivation?: unknown }).originalTextDerivation
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const candidate = value as Partial<OriginalTextDerivation>
  if (typeof candidate.version !== 'number') return null
  if (typeof candidate.verdict !== 'string') return null
  if (typeof candidate.storedTokens !== 'number' || typeof candidate.oracleTokens !== 'number') return null
  if (typeof candidate.at !== 'string') return null
  return candidate as OriginalTextDerivation
}

/** True when this row was already audited by the current derivation rules. */
export function originalTextDerivationIsCurrent(value: unknown): value is OriginalTextDerivation {
  const marker = readOriginalTextDerivation(value)
  return !!marker && marker.version === ORIGINAL_TEXT_DERIVATION_VERSION
}

/**
 * True when this marker still describes the text it is attached to.
 *
 * A marker is a statement about one version of `original_text`, and a marker
 * alone cannot be trusted: the repairs of 2026-11-17 rewrote source fields
 * under markers that had already been written, leaving three rows whose
 * `unverifiable` verdict described a nine-token text that no longer existed.
 * Because the read path skips the oracle while the version matches, those rows
 * were never re-audited — the "could not decide" verdict became permanent.
 *
 * The check is free (no oracle lookup) and follows the marker's own semantics:
 *  - a verdict that wrote the oracle sequence (`restored`, `reordered`,
 *    `mismatch`) leaves exactly `oracleTokens` tokens on disk;
 *  - a verdict that wrote nothing (`match`, `generated`, `unavailable`,
 *    `unverifiable`) leaves exactly the `storedTokens` it counted.
 *
 * Measured table-wide on 2026-11-18: this holds for every one of the 13,675
 * marked rows except the three stale `unverifiable` rows, and it does not
 * touch the 3,930 `restored` rows (their count equals `oracleTokens`).
 */
export function originalTextDerivationDescribesText(
  value: unknown,
  storedText: string | null | undefined,
): boolean {
  if (!originalTextDerivationIsCurrent(value)) return false
  const marker = readOriginalTextDerivation(value)!
  const rewritten =
    marker.verdict === 'restored' || marker.verdict === 'reordered' || marker.verdict === 'mismatch'
  const expected = rewritten ? marker.oracleTokens : marker.storedTokens
  return splitTokens(storedText ?? '').length === expected
}

export function originalTextDerivationMarker(
  verdict: OriginalTextDerivationVerdict,
  storedTokens: number,
  oracleTokens: number,
  at: string = new Date().toISOString(),
): OriginalTextDerivation {
  return {
    version: ORIGINAL_TEXT_DERIVATION_VERSION,
    verdict,
    storedTokens,
    oracleTokens,
    at,
  }
}

function splitTokens(text: string): string[] {
  return text.trim().length === 0 ? [] : text.trim().split(/\s+/).filter(Boolean)
}

/**
 * Fold a token to its comparable letters: decomposed accents and niqqud are
 * dropped, case is dropped, punctuation and critical-sign markers are dropped,
 * and Greek final sigma is normalised. This is a comparison fold only; the
 * served text keeps the source form.
 */
export function foldOriginalTextToken(token: string, language: Language): string {
  const letters = token
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}]/gu, '')
  return language === 'greek' ? letters.replace(/\u03c2/g, '\u03c3') : letters
}

/**
 * The oracle positions form a contiguous 1..N run, so the token list is the
 * whole stored verse. Synthetic positions (the oracle falls back to the array
 * index when a row has none) start at 0 and therefore fail this check, which is
 * the desired outcome: an unpositioned table cannot prove a sequence.
 */
function hasCompletePositionRun(tokens: ReadonlyArray<VerseToken>): boolean {
  const positions = tokens.map((token) => token.position)
  if (positions.some((position) => typeof position !== 'number' || !Number.isInteger(position))) return false
  const distinct = new Set(positions as number[])
  if (distinct.size !== tokens.length) return false
  return distinct.has(1) && Math.max(...(positions as number[])) === tokens.length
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

function isMultisetSubset(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  const counts = new Map<string, number>()
  for (const token of haystack) counts.set(token, (counts.get(token) ?? 0) + 1)
  for (const token of needle) {
    const remaining = counts.get(token) ?? 0
    if (remaining === 0) return false
    counts.set(token, remaining - 1)
  }
  return true
}

/**
 * The tokens `stored` writes beyond the multiplicity `oracle` gives them, as a
 * multiset difference (order-insensitive). Empty when the stored text is not
 * longer.
 */
function surplusTokens(
  stored: ReadonlyArray<string>,
  oracle: ReadonlyArray<string>,
): string[] {
  const counts = new Map<string, number>()
  for (const token of stored) counts.set(token, (counts.get(token) ?? 0) + 1)
  for (const token of oracle) {
    const remaining = counts.get(token) ?? 0
    if (remaining > 0) counts.set(token, remaining - 1)
  }
  const surplus: string[] = []
  for (const [token, remaining] of counts) {
    for (let index = 0; index < remaining; index += 1) surplus.push(token)
  }
  return surplus
}

export function rederiveOriginalText(input: RederiveOriginalTextInput): OriginalTextReconciliation {
  const at = input.at ?? new Date().toISOString()
  const storedText = input.storedText ?? ''
  const storedTransliteration = input.storedTransliteration ?? ''
  const storedTokens = splitTokens(storedText)

  const unchanged = (
    verdict: OriginalTextDerivationVerdict,
    detail: string,
    oracleTokens = 0,
  ): OriginalTextReconciliation => ({
    originalText: storedText,
    transliteration: storedTransliteration,
    changed: false,
    marker: originalTextDerivationMarker(verdict, storedTokens.length, oracleTokens, at),
    detail,
  })

  const evidence = input.evidence
  if (!evidence || evidence.tokens.length === 0) {
    return unchanged('unavailable', 'the oracle has no occurrence rows for this verse')
  }
  if (evidence.combined) {
    return unchanged(
      'unverifiable',
      'the English verse prints more than one stored verse; the oracle token list is partial',
      evidence.tokens.length,
    )
  }

  // An empty form cannot be compared or served; the list is not usable evidence.
  const oracleForms = evidence.tokens.map((token) => (token.form ?? '').trim())
  if (oracleForms.some((form) => form.length === 0)) {
    return unchanged('unverifiable', 'the oracle returned a token with no form', evidence.tokens.length)
  }

  const oracleFolded = oracleForms.map((form) => foldOriginalTextToken(form, input.language))
  if (oracleFolded.some((form) => form.length === 0)) {
    return unchanged('unverifiable', 'the oracle returned a token with no comparable letters', evidence.tokens.length)
  }
  const storedFolded = storedTokens.map((token) => foldOriginalTextToken(token, input.language))
  if (storedFolded.some((form) => form.length === 0)) {
    return unchanged('unverifiable', 'the stored text has a token with no comparable letters', evidence.tokens.length)
  }

  /**
   * The transliteration that belongs beside a corrected text: the oracle's own
   * per-token transliterations when every one is present, otherwise the
   * injected transliterator (the route's, which is what generation uses), and
   * only as a last resort the stored value that no longer describes the text.
   */
  const correctedTransliteration = (text: string): string => {
    const lexicon = evidence.tokens.map((token) => (token.transliteration ?? '').trim())
    if (lexicon.every((value) => value.length > 0)) return lexicon.join(' ')
    if (input.transliterate) return input.transliterate(text)
    return storedTransliteration
  }

  if (storedFolded.join(' ') === oracleFolded.join(' ')) {
    return unchanged('match', 'the stored text already matches the oracle sequence', evidence.tokens.length)
  }

  // Rule 1: a longer stored text may be the better one (joined verse, or an
  // oracle table that lost rows). Those cases stay unverifiable — unless the
  // surplus is nothing but words this verse already has, which the oracle
  // cannot be missing. See "The `mismatch` exception" in the module docstring.
  if (evidence.tokens.length < storedTokens.length) {
    const positionsComplete = hasCompletePositionRun(evidence.tokens)
    const surplus = surplusTokens(storedFolded, oracleFolded)
    // A surplus word the oracle never returned may be an oracle omission, so
    // that stays unverifiable. A surplus word the oracle *did* return is a
    // second copy of the verse's own text: duplication, not a longer verse.
    const duplicated = surplus.length > 0 && surplus.every((token) => oracleFolded.includes(token))
    if (positionsComplete && duplicated) {
      const correctedText = oracleForms.join(' ')
      return {
        originalText: correctedText,
        transliteration: correctedTransliteration(correctedText),
        // The English was written from the duplicated source, so the caller
        // must flag it for regeneration rather than let the two fields drift.
        changed: correctedText !== storedText,
        marker: originalTextDerivationMarker('mismatch', storedTokens.length, evidence.tokens.length, at),
        detail:
          `the stored text repeats ${surplus.length} token(s) the oracle verse does not have ` +
          `(${storedTokens.length} stored vs ${evidence.tokens.length} oracle)`,
      }
    }
    return unchanged(
      'unverifiable',
      `the oracle has ${evidence.tokens.length} tokens but the stored text has ${storedTokens.length}`,
      evidence.tokens.length,
    )
  }
  // Rule 2: every stored token must belong to the verse.
  if (!isMultisetSubset(storedFolded, oracleFolded)) {
    return unchanged(
      'unverifiable',
      'a stored token is not present in the oracle verse, so the row is not a subset of it',
      evidence.tokens.length,
    )
  }
  // Rule 3: the oracle must be the whole verse, in order.
  if (!hasCompletePositionRun(evidence.tokens)) {
    return unchanged(
      'unverifiable',
      'the oracle token positions are not a contiguous 1..N run',
      evidence.tokens.length,
    )
  }

  const correctedText = oracleForms.join(' ')
  const transliteration = correctedTransliteration(correctedText)

  const inOrder = isSubsequence(storedFolded, oracleFolded)
  return {
    originalText: correctedText,
    transliteration,
    changed: correctedText !== storedText,
    marker: originalTextDerivationMarker(inOrder ? 'restored' : 'reordered', storedTokens.length, evidence.tokens.length, at),
    detail: inOrder
      ? `stored text is an in-order fragment of ${evidence.tokens.length} oracle tokens (had ${storedTokens.length})`
      : `stored text is a reordering of ${evidence.tokens.length} oracle tokens (had ${storedTokens.length})`,
  }
}
