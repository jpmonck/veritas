/**
 * The `VerseUnit` contract: one verse rendered across the source corpora and a
 * translation, with every claim about provenance attached to the value it
 * describes.
 *
 * The reader used to show English in one panel and source words in another.
 * Interleaving them needs one shape both can share, and that shape has to make
 * the dishonest renderings impossible:
 *
 * - `source.runningText` is `null` unless `coverage.complete` says the stored
 *   rows are the whole verse. A contiguous run that stops early is not proof of
 *   a short verse (`lib/bible/occurrence-coverage.ts`), so it never becomes a
 *   running line.
 * - Language is per token. `source.language` is `mixed` only when the tokens
 *   themselves disagree (Daniel 2:4, Genesis 31:47); a verse-level book map
 *   cannot answer this and is not consulted.
 * - `servedCode` is always present, so a CSB request that the provider answered
 *   with WEB text says so instead of repeating the request label.
 * - A token whose morphology code cannot be classified carries no `language`.
 *   It is never defaulted to Hebrew or Aramaic.
 *
 * This module is pure. The database read lives in `lib/services/verse-unit.ts`;
 * tests build units from injected rows and never touch a network or the DB.
 */
import type { HebrewMorphemeReading } from '@/lib/schemas/theological'
import type { TextBase, TextBaseRequest } from '@/lib/bible/text-base'
import {
  assessOccurrenceCoverage,
  type OccurrenceCoverage,
  type OccurrenceRowOrigin,
} from '@/lib/bible/occurrence-coverage'
import {
  tokenLanguage,
  verseLanguageFromTokens,
  type TokenLanguage,
} from '@/lib/bible/token-language'
import { servedEditionNotice } from '@/components/edition-notice'

export type SourceLanguage = TokenLanguage | 'greek'

/** The verse language, plus the two honest non-answers. */
export type SourceUnitLanguage = SourceLanguage | 'mixed' | 'unknown'

export interface SourceToken {
  /** Within-verse position, ascending. Combined stored verses are reindexed. */
  index: number
  form: string
  lemma?: string
  transliteration?: string
  strongs?: string
  morph?: string
  gloss?: string
  /**
   * The same head sense without the chapter's six-word cut, for the hover card.
   * `gloss` stays capped because the chip list is a payload, not an article.
   */
  fullGloss?: string
  /**
   * Set when `gloss` is the curated reference work's entry for the token's
   * Strong's number rather than a head read out of the stored definition, which
   * for a few dozen Greek records is a fragment. The card cites the work.
   */
  glossSource?: 'tbesg'
  /**
   * Absent when the morphology code could not be classified. A missing value is
   * not a Hebrew token: callers must render it without a script/language claim.
   */
  language?: SourceLanguage
  /** Which table supplied the row, when two tables were unioned. */
  origin?: OccurrenceRowOrigin
  /** Fused Hebrew forms only, and only when the caller asked for detail. */
  morphemes?: HebrewMorphemeReading[]
}

export type TranslationSourceKind = 'provider' | 'licensed-api' | 'local' | 'ai'

export interface TranslationLine {
  requestedCode: string
  /** Never blank. `WEB` when a NASB/CSB request was served the public-domain text. */
  servedCode: string
  text: string
  source: TranslationSourceKind
  /** Set when `servedCode` differs from `requestedCode`. */
  notice?: string
}

export interface StoredVerseCoordinate {
  chapter: number
  verse: number
}

export interface VerseUnitMapping {
  combined?: true
  partial?: true
  unresolved?: true
}

export interface SourceTextBase {
  requested: TextBaseRequest
  available: TextBase[]
  served: TextBase | null
  blocked: boolean
  notice: string | null
}

export type RunningTextBasis = 'stored-verse' | 'joined-tokens' | 'none'

export interface VerseUnitSource {
  language: SourceUnitLanguage
  tokens: SourceToken[]
  coverage: OccurrenceCoverage
  /** `null` unless `coverage.complete`. */
  runningText: string | null
  runningTextBasis: RunningTextBasis
  textBase?: SourceTextBase
}

export interface VerseUnit {
  contractVersion: 1
  reference: string
  /** Stored verse coordinates the English reference reads: 0, 1 or 2. */
  stored: StoredVerseCoordinate[]
  mapping?: VerseUnitMapping
  source: VerseUnitSource
  translations: TranslationLine[]
}

/**
 * One occurrence row as the service reads it, before the builder decides what
 * may be shown. Keeping this loose lets tests inject rows without a DB.
 */
export interface VerseUnitTokenRow {
  index: number | null | undefined
  form: string
  morph?: string | null
  strongs?: string | null
  lemma?: string | null
  transliteration?: string | null
  gloss?: string | null
  /** Greek only, and only when the stored head is a fragment. */
  glossSource?: 'tbesg' | null
  /** The head sense without the chapter's six-word cut; single-verse scope. */
  fullGloss?: string | null
  /** Greek only: the stored whole-verse string. */
  contextWindow?: string | null
  textBase?: TextBase | null
  origin?: OccurrenceRowOrigin
  morphemes?: HebrewMorphemeReading[]
}

export interface VerseUnitBuildInput {
  reference: string
  chapter: number
  verse: number
  /** The corpus table the rows came from; Greek is a different corpus, not a code. */
  corpus: 'greek' | 'hebrew'
  rows: readonly VerseUnitTokenRow[]
  stored?: readonly StoredVerseCoordinate[]
  mapping?: VerseUnitMapping
  textBase?: SourceTextBase | null
  translations?: readonly TranslationLine[]
  /**
   * Truncate glosses to this many words. `null`/absent keeps the stored gloss
   * whole (single-verse scope); the chapter route passes 6.
   */
  glossWords?: number | null
  includeLemma?: boolean
  includeTransliteration?: boolean
  includeMorphCode?: boolean
  includeMorphemes?: boolean
}

function usablePosition(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Cut a stored gloss to whole words without opening a bracket it cannot close.
 *
 * The lexicon's definitions begin with the headword gloss and then run into
 * apparatus ("Aramaic of …", "Variants: …", "Usage: …"). A six-word cap is
 * about payload size, not editorial taste, so this only clips at word
 * boundaries and repairs the two truncation artefacts the chapter lexicon
 * already fixes: an unclosed parenthesis and a dangling conjunction.
 */
export function truncateGloss(value: string, maxWords: number): string {
  const text = value.replace(/\s+/g, ' ').trim()
  if (!text) return ''
  const words = text.split(' ').filter(Boolean)
  if (words.length <= maxWords) return text

  let gloss = words.slice(0, maxWords).join(' ')
  const open = gloss.lastIndexOf('(')
  if (open >= 0 && !gloss.slice(open).includes(')')) gloss = gloss.slice(0, open)
  if ((gloss.match(/\)/g) || []).length > (gloss.match(/\(/g) || []).length) {
    gloss = gloss.replace(/\)+$/, '')
  }
  return gloss
    .replace(/\s+\b(?:a|an|the|of|to|in|at|on|by|for|with|from|and|or|as|that|which)\b[.,;:]?$/i, '')
    .replace(/[\s,;:]+$/, '')
    .trim()
}

/**
 * The chapter scope's gloss: the headword sense before the lexicon's numbered
 * apparatus. The stored definitions run the sense into "1) … 1a) …", sect
 * markers and cross-references; cutting at six words alone left those in and
 * made Psalm 119's payload twice the size of the text it describes. This only
 * removes apparatus the chapter lexicon already hides; it never invents a
 * sense.
 */
function chapterGloss(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .split('§')[0]
    .replace(/\s+(?:Aramaic|Hebrew)\s+(?:of|equivalent)\b.*$/i, '')
    .replace(/\s+(?:Variants|Usage|BDB|Strong's Definition):.*$/i, '')
    .replace(/\s+\d+[a-z]?\).*$/i, '')
    .trim()
}

/**
 * The stored whole-verse string, in stored order.
 *
 * Greek rows carry `context_window`, which is the verse rather than a sliding
 * window. A combined reference (3 John 14 = stored 14 + 15) has one window per
 * stored verse; walking the rows in order and taking each new window preserves
 * both without guessing where one ends. Hebrew and Aramaic have no verse-text
 * column, so their running line is the forms joined by position.
 */
function storedVerseText(rows: readonly VerseUnitTokenRow[]): string {
  const windows: string[] = []
  let previous = ''
  for (const row of rows) {
    const window = trimmed(row.contextWindow).replace(/¶/g, ' ').replace(/\s+/g, ' ').trim()
    if (!window || window === previous) continue
    windows.push(window)
    previous = window
  }
  return windows.join(' ').trim()
}

function joinedTokenText(rows: readonly VerseUnitTokenRow[]): string {
  return rows
    .filter((row) => usablePosition(row.index) !== null)
    .map((row) => trimmed(row.form))
    .filter(Boolean)
    .join(' ')
    .trim()
}

/**
 * Normalise one translation result into the contract's line.
 *
 * The provider chain marks a WEB stand-in by appending `*` to the requested
 * code (`CSB*`). The raw marker is not an edition, so the served code is read
 * from it, and the reader-facing sentence comes from the same helper every
 * other surface uses (`components/edition-notice.ts`).
 */
export interface TranslationLineInput {
  requestedCode: string
  /** The raw provider marker, e.g. `CSB*`, `WEB`, `ESV`. */
  servedVersion?: string | null
  text: string
  scope?: 'verse' | 'chapter'
  notice?: string | null
}

export function servedCodeFromMarker(marker: string): string {
  const code = marker.trim().toUpperCase()
  if (!code) return ''
  // `WEB*` itself never occurs; any trailing asterisk means the public-domain
  // stand-in was served under another label.
  return code.endsWith('*') ? 'WEB' : code
}

export function translationSourceForCode(code: string): TranslationSourceKind {
  const normalized = code.trim().toUpperCase()
  if (normalized === 'AIV') return 'ai'
  if (normalized === 'VUL' || normalized === 'VULGATE' || normalized === 'CLEMENTINE') {
    return 'local'
  }
  if (normalized === 'NLT' || normalized === 'NIV' || normalized === 'NRSVUE') {
    return 'licensed-api'
  }
  return 'provider'
}

export function buildTranslationLine(input: TranslationLineInput): TranslationLine {
  const requestedCode = input.requestedCode.trim()
  const marker = (input.servedVersion ?? requestedCode).trim() || requestedCode
  const servedCode = servedCodeFromMarker(marker) || requestedCode.toUpperCase()
  const notice =
    input.notice ??
    servedEditionNotice(marker, requestedCode, input.scope ?? 'verse')
  return {
    requestedCode,
    servedCode,
    text: input.text.trim(),
    source: translationSourceForCode(servedCode),
    ...(notice ? { notice } : {}),
  }
}

function buildToken(
  row: VerseUnitTokenRow,
  index: number,
  input: VerseUnitBuildInput,
): SourceToken {
  const token: SourceToken = { index, form: trimmed(row.form) }

  const strongs = trimmed(row.strongs)
  if (strongs) token.strongs = strongs
  const morph = trimmed(row.morph)
  if (morph && input.includeMorphCode !== false) token.morph = morph
  if (input.includeLemma) {
    const lemma = trimmed(row.lemma)
    if (lemma) token.lemma = lemma
  }
  if (input.includeTransliteration) {
    const transliteration = trimmed(row.transliteration)
    if (transliteration) token.transliteration = transliteration
  }

  const gloss = trimmed(row.gloss)
  if (gloss) {
    if (typeof input.glossWords === 'number' && input.glossWords > 0) {
      token.gloss = truncateGloss(chapterGloss(gloss), input.glossWords)
    } else {
      token.gloss = gloss
    }
    if (!token.gloss) delete token.gloss
    if (token.gloss && row.glossSource) token.glossSource = row.glossSource
    // The card's copy of the same sense, uncut by the chapter's word budget.
    const full = trimmed(row.fullGloss)
    if (token.gloss && full) token.fullGloss = full
  }

  // Greek rows belong to the Greek corpus by table identity; Hebrew/Aramaic
  // rows are classified only by their own morphology prefix. No fallback.
  const language: SourceLanguage | null =
    input.corpus === 'greek' ? 'greek' : tokenLanguage(morph)
  if (language) token.language = language

  if (row.origin) token.origin = row.origin
  if (input.includeMorphemes && row.morphemes && row.morphemes.length > 0) {
    token.morphemes = [...row.morphemes]
  }
  return token
}

/**
 * Build one `VerseUnit` from already-read rows.
 *
 * `rows` may be the concatenation of two stored verses for a combined English
 * reference; `stored` records which coordinates they came from, and the builder
 * assumes the rows are already in stored order with reindexed positions.
 */
export function buildVerseUnit(input: VerseUnitBuildInput): VerseUnit {
  const stored = [...(input.stored ?? [])]
  const positioned = input.rows
    .filter((row) => usablePosition(row.index) !== null)
    .slice()
    .sort((left, right) => (left.index ?? 0) - (right.index ?? 0))

  const coverage = assessOccurrenceCoverage({
    language: input.corpus === 'greek' ? 'greek' : 'hebrew',
    positions: input.rows.map((row) => usablePosition(row.index)),
    ...(input.corpus === 'greek'
      ? { contextWindows: input.rows.map((row) => row.contextWindow ?? null) }
      : {}),
    backfilled: input.rows.filter((row) => row.origin === 'backfill').length,
  })

  const tokens = positioned
    .map((row) => buildToken(row, usablePosition(row.index) as number, input))
    .filter((token) => token.form.length > 0)

  const language: SourceUnitLanguage =
    input.corpus === 'greek'
      ? 'greek'
      : verseLanguageFromTokens(input.rows.map((row) => row.morph)) ?? 'unknown'

  let runningText: string | null = null
  let runningTextBasis: RunningTextBasis = 'none'
  if (coverage.complete) {
    if (input.corpus === 'greek') {
      const storedText = storedVerseText(positioned)
      if (storedText) {
        runningText = storedText
        runningTextBasis = 'stored-verse'
      } else {
        const joined = joinedTokenText(positioned)
        if (joined) {
          runningText = joined
          runningTextBasis = 'joined-tokens'
        }
      }
    } else {
      const joined = joinedTokenText(positioned)
      if (joined) {
        runningText = joined
        runningTextBasis = 'joined-tokens'
      }
    }
  }

  const mapping: VerseUnitMapping | undefined =
    input.mapping ?? (stored.length > 1 ? { combined: true } : undefined)

  return {
    contractVersion: 1,
    reference: input.reference,
    stored,
    ...(mapping ? { mapping } : {}),
    source: {
      language,
      tokens,
      coverage,
      runningText,
      runningTextBasis,
      ...(input.textBase ? { textBase: input.textBase } : {}),
    },
    translations: [...(input.translations ?? [])],
  }
}

/**
 * An empty-but-valid unit for a reference the stored corpus does not contain
 * (Nehemiah 7:68 is the measured case). No tokens, no running text, and an
 * `empty` coverage verdict — never a silent blank that looks like a short verse.
 */
export function emptyVerseUnit(input: {
  reference: string
  corpus: 'greek' | 'hebrew'
  stored?: readonly StoredVerseCoordinate[]
  mapping?: VerseUnitMapping
  textBase?: SourceTextBase | null
  translations?: readonly TranslationLine[]
}): VerseUnit {
  return buildVerseUnit({
    reference: input.reference,
    chapter: 0,
    verse: 0,
    corpus: input.corpus,
    rows: [],
    stored: input.stored ?? [],
    ...(input.mapping ? { mapping: input.mapping } : {}),
    ...(input.textBase ? { textBase: input.textBase } : {}),
    ...(input.translations ? { translations: input.translations } : {}),
  })
}
