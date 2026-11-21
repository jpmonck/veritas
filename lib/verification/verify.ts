/**
 * The checks.
 *
 * Every verdict here is one of four honest answers: supported, contradicted,
 * unresolved (the oracle could not settle it) or unverifiable (no oracle
 * exists). `unresolved` is never silently promoted to `supported` — the whole
 * failure mode this repo already fixed once was a gate that reported success
 * over an empty set.
 *
 * Sound checks (may block): citation existence and range, quotation
 * contiguity, lexical identity (form/Strong's/lemma), displayed-payload
 * sanity. Weak checks (annotate only): transliteration (schemes vary),
 * morphology attribution (the parse is sound; binding the note to a word is
 * not). No check at all: gloss/sense, translation quality.
 *
 * See docs/runtime-ai-verification.md §3.2-§3.4.
 */
import { verseLanguage } from '@/lib/bible/verse-language'
import { englishToGreekVerse } from '@/lib/bible/greek-versification'
import { canonicalBook } from '@/scripts/lib/scripture-reference'
import { normaliseStrongs } from './strongs'
import { isExtraCanonicalWork } from './references'

import type {
  CitationClaim,
  Claim,
  ClaimResult,
  DisplayClaim,
  Language,
  LexicalClaim,
  LemmaLookup,
  MorphologyClaim,
  Oracle,
  QuoteClaim,
  SenseClaim,
  VerseEvidence,
  VerseToken,
} from './types'
import { constructionsForMorph, describeMorph, morphCarriesConstruction } from './morphology'
import { hasApparatusMarker, stripApparatusMarkers } from './apparatus'
import { greekParadigmCarrier } from './lemma-form'
import { compareTransliterations, transliterateForm, transliterationKey } from './transliterate'
import {
  analyseQuote,
  contiguousOffset,
  detectScript,
  elisionOnlyGaps,
  formsMatch,
  multisetContainment,
  quoteOverlap,
  reorderedOverElisions,
  scriptForLanguage,
  splitRuns,
  tokensForScript,
  weakSegmentMatch,
  type QuoteAnalysis,
  type Script,
} from './quote'

export interface VerifyOptions {
  reference: string
  language: Language
  tokens: VerseToken[]
  chapterLastVerse?: number | null
  oracle?: Oracle | null
  /** How many lexical rows the prompt supplied (`route.ts:602-604`). */
  promptLexicalLimit?: number
  /**
   * Verses whose text the generation prompt already contained (the passage and
   * any cross-reference block). A check against one of these is an echo check,
   * not independent evidence; the report labels it `oracle: 'supplied'`.
   */
  suppliedRefs?: string[]
  /**
   * The source text the generation prompt was shown for the verse under study.
   *
   * This is `cached_translations.original_text` — the same bytes the reader's
   * original-language panel shows — and it is not always the occurrence index's
   * reading: John 1:34 stores the SBLGNT variant `⸀ἐκλεκτὸς` where
   * `greek_occurrences` pos. 9 stores `υἱὸς` (G5207). A model told the verse
   * says "chosen" will translate "chosen", and checking that word only against
   * the index contradicts the model for repeating its own input. Supplying the
   * text here lets the verifier tell those two apart (see
   * `echoesSuppliedText`); when it is absent the verifier behaves as before.
   */
  suppliedText?: string | null
}

interface CurrentVerse {
  book: string
  chapter: number
  verse: number
}

const REFERENCE_PATTERN = /^(.+?)\s+(\d+):(\d+)$/

function parseReferenceParts(reference: string): CurrentVerse | null {
  const match = reference.match(REFERENCE_PATTERN)
  if (!match) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isInteger(chapter) || !Number.isInteger(verse)) return null
  return { book: match[1], chapter, verse }
}

function normaliseTransliteration(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function normaliseForm(script: Script, value: string): string {
  return tokensForScript(script, value)[0] ?? ''
}

/**
 * The largest citation that reads as a construction label rather than a
 * quotation. A two- or three-word source-language span in prose — "double
 * negative construction (χωρὶς οὐδέ)" — is how the model names a feature. When
 * every one of those words is in the verse, in order, with verse words between
 * them, the note is compressed, not false; the verifier says so and keeps it.
 * Anything longer is a quotation and must be contiguous.
 */
const COMPRESSED_CITATION_MAX_TOKENS = 3

/**
 * `aiv-13`. How many words of an unframed quotation may be resolved one at a
 * time to decide whether the verse under study carries them. Above this the
 * claim is not a phrase the binder could plausibly have attached to the wrong
 * verse, and the lookups are not worth their latency.
 */
const ECHO_MAX_TOKENS = 8

/**
 * Only prose names a construction. A `word` field is the study's subject, so a
 * phrase there is a quotation of the verse's text however short it is — the
 * John 1:39 `ὥρα δεκάτη` case must stay a quotation and be removed from the
 * payload.
 */
const PROSE_FIELD =
  /^insights\[\d+\]$|^wordStudies\[\d+\]\.(?:contextualMeaning|significance|definition)$/

function isCompressedReference(analysis: QuoteAnalysis, claim: QuoteClaim, script: Script): boolean {
  if (analysis.status !== 'dropped') return false
  if (analysis.missing.length > 0) return false
  if (/…|\.\.\./.test(claim.quote)) return false
  if (!PROSE_FIELD.test(claim.field)) return false
  const tokens = tokensForScript(script, claim.quote)
  return tokens.length > 1 && tokens.length <= COMPRESSED_CITATION_MAX_TOKENS
}

/**
 * A construction named with its own ellipsis: "a μέν…δέ contrast", "οὐ…μή".
 *
 * The model wrote the discontinuity marker itself, and every word it listed is
 * in the verse. The order of a two-part connective is the *construction's*
 * order, not the verse's — Hebrews 9:6 puts δέ in its first clause and μέν in
 * its second, so reading "μέν…δέ" as a misordered quotation contradicts prose
 * that is correct. `aiv-9`: a span joined by an ellipsis, made only of single
 * words (2–4 of them), all present in the verse, is a name for a construction.
 * It is `unresolved`, never `supported`: the verifier cannot confirm that the
 * model meant to quote, only that it did not misquote.
 *
 * A reordered quotation without an ellipsis stays contradicted — John 8:51's
 * "θεωρήσῃ θάνατον" is a plain quote in the wrong order, and nothing about the
 * model's text says otherwise.
 */
const CONSTRUCTION_MAX_PARTS = 4

/**
 * `aiv-13`. A discontinuous quotation whose words are the verse's own, in the
 * verse's own order, with verse words elided exactly where the model wrote its
 * own ellipsis: Mark 9:47's "καλόν ἐστιν... ἢ" for καλόν σέ ἐστιν … ἢ. The
 * model marked the discontinuity itself and kept the order, so the span names
 * the construction rather than misquoting it.
 *
 * A reordering stays contradicted, which is what separates this from "every
 * word occurs somewhere": John 1:35's "τῶν αὐτοῦ...μαθητῶν" reverses the
 * verse's τῶν μαθητῶν αὐτοῦ and is not a subsequence of it.
 */
function isDiscontinuousCompression(
  analysis: QuoteAnalysis,
  claim: QuoteClaim,
  script: Script,
  verseTokens: string[],
): boolean {
  if (analysis.status !== 'scrambled' && analysis.status !== 'dropped') return false
  if (analysis.missing.length > 0) return false
  if (!DISCONTINUOUS.test(claim.quote)) return false
  const tokens = tokensForScript(script, claim.quote)
  if (tokens.length < 2) return false
  return isSubsequence(tokens, verseTokens)
}

/** Are `needle`'s tokens an in-order subsequence of `haystack`? */
function isSubsequence(needle: string[], haystack: string[]): boolean {
  let index = 0
  for (const token of haystack) {
    if (token === needle[index]) index += 1
    if (index === needle.length) return true
  }
  return index === needle.length
}

/**
 * `aiv-13`. Exactly two words the verse writes in the other order and nothing
 * else: Luke 7:49's "ἀφίησιν ἁμαρτίας" for ἁμαρτίας ἀφίησιν. The model named
 * the verse's two words; the order is the phrase's, and a two-word phrase
 * carries no order of its own in prose.
 *
 * The reversal must be *contiguous* in the verse, so "θεωρήσῃ θάνατον" for
 * θάνατον οὐ μὴ θεωρήσῃ (John 8:51) stays contradicted: the verse's words are
 * not adjacent, and the model's phrase misstates that clause.
 */
function isReversedPair(
  analysis: QuoteAnalysis,
  claim: QuoteClaim,
  script: Script,
  verseTokens: string[],
): boolean {
  if (analysis.status !== 'scrambled') return false
  if (analysis.missing.length > 0) return false
  const tokens = tokensForScript(script, claim.quote)
  if (tokens.length !== 2) return false
  return contiguousOffset(verseTokens, [tokens[1], tokens[0]]) !== null
}

function isConstructionLabel(
  analysis: QuoteAnalysis,
  claim: QuoteClaim,
  script: Script,
  verseTokens: string[],
): boolean {
  if (analysis.status !== 'scrambled') return false
  if (analysis.missing.length > 0) return false
  if (!DISCONTINUOUS.test(claim.quote)) return false
  const runs = splitRuns(script, claim.quote)
  if (runs.length < 2 || runs.length > CONSTRUCTION_MAX_PARTS) return false
  // `aiv-14`. A run may be longer than one word and still name a construction —
  // but only when it is the verse's own contiguous phrase, reordered. Luke
  // 4:40's "ἑνὶ ἑκάστῳ... ἐπιτιθεὶς τὰς χεῖρας" is the verse's τὰς χεῖρας
  // ἐπιτιθεὶς with the participle fronted. A span whose words are scattered
  // across the verse ("τῶν αὐτοῦ...μαθητῶν" for τῶν μαθητῶν αὐτοῦ) is a
  // misquotation, not a construction, and stays contradicted.
  return runs.every((run) => run.length === 1 || isPermutationOfWindow(run, verseTokens))
}

/** Is `run` a permutation of a contiguous window of `verseTokens`? */
function isPermutationOfWindow(run: string[], verseTokens: string[]): boolean {
  if (run.length > verseTokens.length) return false
  const sorted = [...run].sort().join('\u0000')
  for (let start = 0; start + run.length <= verseTokens.length; start += 1) {
    const window = verseTokens.slice(start, start + run.length)
    if ([...window].sort().join('\u0000') === sorted) return true
  }
  return false
}

/**
 * A definition clause that says "this word IS that word". The corpus's own
 * lexicon uses it when one Strong's number is filed under another's headword —
 * G1492 says the past tenses are "borrowed from the equivalent G3700
 * (ὀπτάνομαι) and G3708 (ὁράω)". An etymology ("Derivation: from G3004
 * (λέγω)") is NOT an equivalence and is deliberately not matched.
 */
const EQUIVALENT_LEMMA = /\b(?:equivalent|same root as|same verb|borrowed from)\b/i

/** How far before the word in a definition its equivalence clause may sit. */
const EQUIVALENCE_WINDOW = 160

function strongsBase(value: string | null | undefined): string {
  const normalised = normaliseStrongs(value ?? '')
  const match = normalised.match(/^([GHA])(\d+)/)
  return match ? `${match[1]}${Number(match[2])}` : normalised
}

/** The same discontinuity marker `extract.ts` treats as a multi-run citation. */
const DISCONTINUOUS = /…|\.\.\./

/**
 * Rebuild the claim a stored strip record describes.
 *
 * A removal is the only trace left of a claim the policy deleted, so a re-check
 * under a new verifier version cannot simply re-extract it. The record still
 * carries the removed text and the field, which is enough to ask the current
 * rules the same question the old report answered: is this text false? That is
 * the difference between provenance ("something was removed here") and a
 * verdict ("something false is here"), and only a verdict may hold a badge.
 *
 * Returns null when the record cannot be rebuilt — an unknown class, or text
 * with no source-script letters. A null record is carried forward unchanged: a
 * claim this function cannot describe must never be retired by guesswork.
 */
export function claimForRemovedRecord(
  record: {
    class?: unknown
    field?: unknown
    claimId?: unknown
    removed?: unknown
    ref?: unknown
    framed?: unknown
  },
  options: { reference: string; language: Language },
): Claim | null {
  const removed = removedText(record.removed)
  if (!removed) return null
  const script = detectScript(removed)
  if (!script) return null
  const field = typeof record.field === 'string' && record.field ? record.field : 'payload'
  const recorded = typeof record.claimId === 'string' && record.claimId ? record.claimId : `${field}#carried:0`
  const id = `${recorded}#recheck`
  const cls = typeof record.class === 'string' ? record.class : ''
  // An ellipsis is a quotation however the old pass labelled it: `οὐ...ἀλλά`
  // was recorded as `lexical-form` and is exactly the shape `aiv-3` routes to
  // `splitRuns`. Re-checking it as a lexical identity would re-assert the bug.
  if (cls === 'quote-occurrence' || DISCONTINUOUS.test(removed)) {
    return {
      id,
      surface: 'aiv',
      kind: 'quote',
      field,
      text: removed,
      quote: removed,
      // The verse under study is the default binding for a removal, exactly as
      // it is for an unnamed quotation in an insight; a removal recorded
      // against a named cross-reference keeps that reference, so the re-check
      // asks the question the first pass asked.
      ref: recordedRef(record.ref, options.reference),
      bound: true,
      script,
      ...(record.framed === true ? { framed: true } : {}),
    }
  }
  if (cls === 'lexical-form') {
    return {
      id,
      surface: 'aiv',
      kind: 'lexical',
      field,
      text: removed,
      asserted: 'form',
      form: removed,
      verse: options.reference,
      language: options.language,
    }
  }
  return null
}

/**
 * The verse a removal was recorded against. An unreadable or absent value falls
 * back to the verse under study, which is the only verse a removal can name
 * safely.
 */
function recordedRef(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (!trimmed) return fallback
  return parseReferenceParts(trimmed) ? trimmed : fallback
}

/**
 * The text a record removed. A dropped word study is recorded as its JSON, so
 * the subject of the study is what was asserted (`word`), not the whole object.
 */
function removedText(value: unknown): string {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed.startsWith('{')) return trimmed
    try {
      return subjectOf(JSON.parse(trimmed) as unknown)
    } catch {
      return ''
    }
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) return subjectOf(value)
  return ''
}

function subjectOf(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const record = value as Record<string, unknown>
  for (const key of ['word', 'text', 'quote']) {
    const candidate = record[key]
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
  }
  return ''
}

export class ClaimVerifier {
  private readonly current: CurrentVerse | null
  private readonly supplied: Set<string>
  private readonly suppliedCache = new Map<Script, Set<string>>()
  private readonly verseCache = new Map<string, Promise<VerseEvidence | null>>()
  private readonly chapterCache = new Map<string, Promise<number | null>>()
  private readonly warnings = new Set<string>()

  constructor(private readonly options: VerifyOptions) {
    this.current = parseReferenceParts(options.reference)
    this.supplied = new Set()
    for (const raw of options.suppliedRefs ?? []) {
      const parts = parseReferenceParts(raw)
      if (parts) this.supplied.add(`${canonicalBook(parts.book)}|${parts.chapter}|${parts.verse}`)
    }
  }

  /** True when the prompt already showed this verse's text. */
  private isSupplied(book: string, chapter: number, verse: number): boolean {
    return this.supplied.has(`${canonicalBook(book)}|${chapter}|${verse}`)
  }

  /**
   * Folded tokens of the text the prompt was given, per script, built once.
   *
   * Apparatus marks are removed before tokenising: `⸀ἐκλεκτὸς` must compare
   * equal to `ἐκλεκτός`, or the very marker that identifies the variant would
   * hide the word the model was shown. The set of marks is measured in
   * `apparatus.ts`.
   */
  private suppliedWordSet(script: Script): Set<string> {
    const cached = this.suppliedCache.get(script)
    if (cached) return cached
    const set = new Set(tokensForScript(script, stripApparatusMarkers(this.options.suppliedText ?? '')))
    this.suppliedCache.set(script, set)
    return set
  }

  /**
   * True when the claim repeats text the prompt itself supplied.
   *
   * This is the one exemption from a contradiction that this verifier grants,
   * and it is narrow on purpose. It fires only when all of the following hold:
   * the claim is bound to the verse under study (the only verse whose text was
   * supplied), the asserted text is absent from the occurrence rows, and every
   * token of it is written in the supplied text. That is exactly "the model
   * echoed the input we gave it": our two sources disagree, and the translation
   * reported the one it was shown.
   *
   * It cannot excuse an invention (a word in neither the index nor the supplied
   * text is still contradicted), and an apparatus mark by itself does nothing —
   * a marked word that the index does contain is matched normally.
   */
  private echoesSuppliedText(script: Script, asserted: string | null | undefined): boolean {
    if (!this.options.suppliedText) return false
    const tokens = tokensForScript(script, stripApparatusMarkers(asserted ?? ''))
    if (!tokens.length) return false
    const supplied = this.suppliedWordSet(script)
    return tokens.every((token) => supplied.has(token))
  }

  /**
   * The note such a claim carries. It says which of our sources says what, and
   * never that the translation was wrong — it was not.
   */
  private suppliedEchoEvidence(script: Script, asserted: string, verse: string): string {
    const marked = this.markedFormOf(script, asserted)
    const shape = marked
      ? `but the source text this translation was given prints it as ${marked} with an SBLGNT apparatus mark`
      : 'but the source text this translation was given prints it'
    return (
      `${asserted} is absent from the indexed occurrence rows for ${verse} ${shape}; ` +
      'the index records a different reading of this verse, so the claim is unresolved rather than false'
    )
  }

  /**
   * The supplied word that folds to `asserted` while carrying an apparatus
   * mark, if there is one. Used only to make the note say what the reader can
   * see (`⸀ἐκλεκτὸς`), never to decide a verdict — the verdict turns on
   * presence, not on the mark.
   */
  private markedFormOf(script: Script, asserted: string): string | null {
    const target = tokensForScript(script, stripApparatusMarkers(asserted))
    if (!target.length) return null
    const wanted = target.join(' ')
    for (const raw of (this.options.suppliedText ?? '').split(/\s+/)) {
      if (!hasApparatusMarker(raw)) continue
      if (tokensForScript(script, stripApparatusMarkers(raw)).join(' ') === wanted) return raw
    }
    return null
  }

  get warningList(): string[] {
    return [...this.warnings]
  }

  private async getVerse(book: string, chapter: number, verse: number, language: Language): Promise<VerseEvidence | null> {
    const key = `${book}|${chapter}|${verse}|${language}`
    if (this.current && this.current.book === book && this.current.chapter === chapter && this.current.verse === verse) {
      // The route fetched the current verse through the same coordinate map,
      // so its tokens can be a combined or split row without carrying a flag.
      // Re-derive the shape here: the verifier must not confirm a quotation
      // from the neighbour just because this is the verse under study.
      const mapped = language === 'greek' ? englishToGreekVerse(book, chapter, verse) : null
      return {
        reference: this.options.reference,
        book,
        chapter,
        verse,
        language: this.options.language,
        tokens: this.options.tokens,
        ...(mapped?.combined ? { combined: true as const } : {}),
        ...(mapped?.partial ? { partial: true as const } : {}),
      }
    }
    const cached = this.verseCache.get(key)
    if (cached) return cached
    const pending = (async () => {
      if (!this.options.oracle) {
        this.warnings.add('no oracle configured for cited verses')
        return null
      }
      try {
        return await this.options.oracle.verse(book, chapter, verse, language)
      } catch (error) {
        this.warnings.add(`oracle error for ${book} ${chapter}:${verse}: ${(error as Error).message}`)
        return null
      }
    })()
    this.verseCache.set(key, pending)
    return pending
  }

  private async getChapterLast(book: string, chapter: number, language: Language): Promise<number | null> {
    if (this.current && this.current.book === book && this.current.chapter === chapter) {
      if (typeof this.options.chapterLastVerse === 'number') return this.options.chapterLastVerse
    }
    const key = `${book}|${chapter}|${language}`
    const cached = this.chapterCache.get(key)
    if (cached) return cached
    const pending = (async () => {
      if (!this.options.oracle) return null
      try {
        return await this.options.oracle.chapterLastVerse(book, chapter, language)
      } catch (error) {
        this.warnings.add(`oracle error for ${book} ${chapter}: ${(error as Error).message}`)
        return null
      }
    })()
    this.chapterCache.set(key, pending)
    return pending
  }

  async verify(claims: Claim[]): Promise<ClaimResult[]> {
    const results: ClaimResult[] = []
    for (const claim of claims) {
      results.push(await this.verifyOne(claim))
    }
    return results
  }

  private async verifyOne(claim: Claim): Promise<ClaimResult> {
    switch (claim.kind) {
      case 'display':
        return this.checkDisplay(claim)
      case 'citation':
        return this.checkCitation(claim)
      case 'quote':
        return this.checkQuote(claim)
      case 'lexical':
        return this.checkLexical(claim)
      case 'morphology':
        return this.checkMorphology(claim)
      case 'sense':
        return this.checkSense(claim)
    }
  }

  private checkDisplay(claim: DisplayClaim): ClaimResult {
    if (claim.defect) {
      // The evidence names what was actually measured: source-script letters
      // outnumbering Latin ones. It used to add "not English", which is false
      // now that AIV generates French, Spanish and Chinese — the payload was
      // never English in the first place.
      const reason =
        claim.defect === 'json-echo'
          ? 'the displayed translation is a JSON object, not a translation'
          : claim.defect === 'prompt-echo'
            ? 'the displayed translation echoes the prompt instructions'
            : 'the displayed translation is mostly source-script letters'
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'none',
        action: 'block',
        evidence: reason,
      }
    }
    return {
      claim,
      verdict: 'supported',
      check: 'sound',
      oracle: 'none',
      action: 'keep',
      // What `displayClaim` checked is the share of source-script letters. It
      // does not test that the text is prose, nor that it is in the target
      // script, so the evidence says only what was measured.
      evidence: 'the displayed text is not mostly source-script letters',
    }
  }

  private citationLanguage(claim: { book: string; chapter: number; verse: number }): Language {
    return verseLanguage(`${claim.book} ${claim.chapter}:${claim.verse}`)
  }

  private async checkCitation(claim: CitationClaim): Promise<ClaimResult> {
    if (claim.bookUnknown) {
      // `aiv-16`. A citation of a work outside the canon is not a false
      // citation: 2 Baruch, 2 Maccabees, 4 Ezra and Avot are named as
      // historical background, and the occurrence tables cannot hold them. The
      // claim is unadjudicable rather than contradicted, and it is `weak` so
      // the ledger never counts it as evidence either way.
      if (isExtraCanonicalWork(claim.assertedBook)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'none',
          action: 'keep',
          evidence: `"${claim.assertedBook}" is a work outside the biblical canon, so its wording cannot be checked against the occurrence tables`,
        }
      }
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'none',
        action: 'annotate',
        evidence: `"${claim.assertedBook ?? claim.book}" is not a canonical book name (closest: ${claim.nearBook ?? claim.book})`,
      }
    }
    const language = this.citationLanguage(claim)
    const evidence = await this.getVerse(claim.book, claim.chapter, claim.verse, language)
    if (evidence && evidence.tokens.length > 0) {
      return {
        claim,
        verdict: 'supported',
        check: 'sound',
        oracle: this.isSupplied(claim.book, claim.chapter, claim.verse) ? 'supplied' : 'occurrences',
        action: 'keep',
        evidence: `${claim.book} ${claim.chapter}:${claim.verse} has ${evidence.tokens.length} indexed tokens`,
      }
    }
    const last = await this.getChapterLast(claim.book, claim.chapter, language)
    if (last === null) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'verse-counts',
        action: 'keep',
        evidence: `no oracle for ${claim.book} ${claim.chapter}`,
      }
    }
    if (claim.verse > last) {
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'occurrences',
        action: 'strip',
        evidence: `${claim.book} ${claim.chapter} ends at verse ${last}; ${claim.verse} does not exist`,
      }
    }
    if (claim.endVerse && claim.endVerse > last) {
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'occurrences',
        action: 'strip',
        evidence: `${claim.book} ${claim.chapter} ends at verse ${last}; range ends at ${claim.endVerse}`,
      }
    }
    return {
      claim,
      verdict: 'unresolved',
      check: 'sound',
      oracle: 'occurrences',
      action: 'keep',
      evidence: `${claim.book} ${claim.chapter}:${claim.verse} is within range but has no indexed tokens`,
    }
  }

  /**
   * A Greek verse whose boundary moved cannot settle a claim soundly: the
   * oracle row contains the cited words plus text English places next door
   * (2 Corinthians 13:13 is the tail of stored 13:12), or only part of the
   * cited verse (3 John 1:14 is stored 1:14 + 1:15). Confirming a quote from
   * the neighbour, or contradicting one from the missing half, would both be
   * wrong, so the honest verdict is unresolved. The existence of the citation
   * is still checked separately by `checkCitation`.
   */
  private incompleteGreekEvidence(
    claim: Claim,
    evidence: VerseEvidence,
    check: 'sound' | 'weak' = 'sound',
  ): ClaimResult | null {
    if (evidence.language !== 'greek') return null
    if (!evidence.partial && !evidence.combined) return null
    const shape = evidence.partial
      ? 'a verse boundary falls inside the stored Greek verse'
      : 'the English verse prints more than one stored Greek verse'
    return {
      claim,
      verdict: 'unresolved',
      check,
      oracle: 'occurrences',
      action: 'keep',
      evidence: `${shape}; the row is not a one-to-one coordinate for this citation`,
    }
  }

  private async quoteMatches(
    quote: QuoteClaim,
    book: string,
    chapter: number,
    verseNumber: number,
    language: Language,
  ): Promise<boolean> {
    const evidence = await this.getVerse(book, chapter, verseNumber, language)
    if (!evidence || !evidence.tokens.length) return false
    const script = scriptForLanguage(language)
    const tokens = evidence.tokens.map((token) => normaliseForm(script, token.form))
    return analyseQuote(quote.quote, script, tokens).status === 'contiguous'
  }

  /**
   * `aiv-15`. Does the quotation occur verbatim at a citation the field printed?
   *
   * Two things are asked, in order: the rest of a cited range (the binder
   * records "Romans 3:21–26" as its first verse, and a quotation may be drawn
   * from any verse of the range), then every other citation in the same field.
   * The answer is evidence only — the binding still stands, and a quotation that
   * occurs nowhere near is still contradicted on the bound verse.
   */
  private async citationEvidence(
    claim: QuoteClaim,
    parts: { book: string; chapter: number; verse: number },
    language: Language,
  ): Promise<string | null> {
    const targets: Array<{ book: string; chapter: number; verse: number; endVerse?: number }> = []
    if (claim.endVerse && claim.endVerse > parts.verse) {
      for (let verse = parts.verse + 1; verse <= Math.min(claim.endVerse, parts.verse + 14); verse += 1) {
        targets.push({ book: parts.book, chapter: parts.chapter, verse, endVerse: claim.endVerse })
      }
    }
    for (const candidate of claim.candidateRefs ?? []) {
      const candidateParts = parseReferenceParts(candidate.ref)
      if (!candidateParts) continue
      targets.push({
        book: candidateParts.book,
        chapter: candidateParts.chapter,
        verse: candidateParts.verse,
        ...(candidate.endVerse ? { endVerse: candidate.endVerse } : {}),
      })
    }
    for (const target of targets) {
      const targetRef = `${target.book} ${target.chapter}:${target.verse}`
      if (verseLanguage(targetRef) !== language) continue
      if (await this.quoteMatches(claim, target.book, target.chapter, target.verse, language)) {
        return target.endVerse
          ? `quotation occurs verbatim at ${targetRef}, inside the cited range ${targetRef}–${target.endVerse}; the range is the citation`
          : `quotation occurs verbatim at ${targetRef}, a citation printed with it; the words are where the prose puts them`
      }
      if (target.endVerse) {
        for (let verse = target.verse + 1; verse <= Math.min(target.endVerse, target.verse + 14); verse += 1) {
          if (await this.quoteMatches(claim, target.book, target.chapter, verse, language)) {
            return `quotation occurs verbatim at ${target.book} ${target.chapter}:${verse}, inside the cited range ${targetRef}–${target.endVerse}`
          }
        }
      }
    }
    return null
  }

  /**
   * `aiv-15`. A phrase claim whose every word is the verse's own, with only an
   * elidable particle/copula/article/pronoun left out or the words reordered.
   *
   * The boundary is stated in `ELIDABLE_GREEK`: a content word missing (Ephesians
   * 3:20's `ἐκ`) or a non-elidable verse word skipped (Matthew 8:17's `ἔτι`) is
   * not this case and stays contradicted, because those change what the phrase
   * asserts. This rule only withholds a stripping; it never confirms a
   * quotation, so a reordering is `unresolved` and never `supported`.
   */
  private elisionVerdict(
    claim: QuoteClaim,
    analysis: QuoteAnalysis,
    script: Script,
    verseTokens: string[],
    oracle: 'occurrences' | 'supplied',
  ): ClaimResult | null {
    if (analysis.status === 'dropped' && elisionOnlyGaps(analysis.dropped, script)) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle,
        action: 'keep',
        evidence: `every word the quotation prints is ${claim.ref}'s own; only ${analysis.dropped.join(' ')} was left out, which is a particle, copula, article or pronoun rather than a word of the phrase`,
      }
    }
    if (analysis.status === 'scrambled') {
      const extras = reorderedOverElisions(tokensForScript(script, claim.quote), verseTokens, script)
      if (extras) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle,
          action: 'keep',
          evidence:
            `every word of the quotation occurs in ${claim.ref}` +
            (extras.length ? ` with only ${extras.join(' ')} between them` : '') +
            '; the order is the model\u2019s arrangement of the verse\u2019s own words, not a different phrase',
        }
      }
    }
    return null
  }

  private async checkQuote(claim: QuoteClaim): Promise<ClaimResult> {
    if (!claim.ref) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: 'quotation has no citation; the source verse is not named',
      }
    }
    const parts = parseReferenceParts(claim.ref)
    if (!parts) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `cannot parse ${claim.ref}`,
      }
    }
    const language = verseLanguage(claim.ref)
    if (scriptForLanguage(language) !== claim.script) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `no ${claim.script} text indexed for ${claim.ref} (edition not in the oracle)`,
      }
    }
    const evidence = await this.getVerse(parts.book, parts.chapter, parts.verse, language)
    if (!evidence || !evidence.tokens.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `no occurrence rows for ${claim.ref}`,
      }
    }
    const incomplete = this.incompleteGreekEvidence(claim, evidence)
    if (incomplete) return incomplete
    const script = claim.script
    const verseTokens = evidence.tokens.map((token) => normaliseForm(script, token.form))
    const analysis = analyseQuote(claim.quote, script, verseTokens)
    const isCurrent = !!this.current && this.current.book === parts.book && this.current.chapter === parts.chapter && this.current.verse === parts.verse

    // `aiv-15`. Evidence before policy. The binder decides which verse a
    // quotation belongs to, and the A4 frame rule (`aiv-13`) rightly refuses to
    // move a study-verse quotation onto a neighbouring cross-reference. That
    // decision does not answer whether the words occur where the prose says they
    // do, and the verifier used to ask only the bound verse. Matthew 11:30's
    // study quotes φορτία βαρέα from the cited Matthew 23:4 with the gloss
    // between the words and the citation, and Romans 3:22's insight quotes
    // δικαιοσύνη θεοῦ from 3:21, inside the cited range 3:21–26. In both the
    // words are verbatim at the citation the model printed, so the citation is
    // honoured on the evidence rather than on the frame.
    if (analysis.status !== 'contiguous') {
      const cited = await this.citationEvidence(claim, parts, language)
      if (cited) {
        return {
          claim,
          verdict: 'supported',
          check: 'sound',
          oracle: 'occurrences',
          action: 'keep',
          evidence: cited,
        }
      }
    }


    // `aiv-12`. A paraphrase is checked for the words it printed, not for the
    // order it printed them in. This is a different question from the verbatim
    // path below, not a weaker version of it: one absent word still contradicts
    // (Ephesians 3:20's list fails on `ἐκ` alone), and a word the quotation
    // repeats more often than the verse does is not a re-presentation of it.
    if (claim.mode === 'paraphrase') {
      const containment = multisetContainment(tokensForScript(script, claim.quote), verseTokens)
      const echo = isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse)
      if (containment.missing.length) {
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: echo ? 'supplied' : 'occurrences',
          action: 'strip',
          evidence:
            `paraphrase prints ${containment.missing.map((entry) => entry.token).join(', ')}, ` +
            `which ${claim.ref} does not contain`,
        }
      }
      return {
        claim,
        verdict: 'supported',
        check: 'sound',
        oracle: echo ? 'supplied' : 'occurrences',
        action: 'keep',
        evidence: containment.reordered
          ? `every word of the paraphrase occurs in ${claim.ref}; the order is the paraphrase's, which is what the prose says it is`
          : `every word of the paraphrase occurs in ${claim.ref}`,
      }
    }

    if (analysis.status === 'contiguous') {
      return {
        claim,
        verdict: 'supported',
        check: 'sound',
        oracle:
          isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse)
            ? 'supplied'
            : 'occurrences',
        action: 'keep',
        evidence: `contiguous at token ${(analysis.offset ?? 0) + 1} of ${claim.ref}`,
      }
    }

    if (!isCurrent) {
      if (this.current) {
        const current = this.current
        if (await this.quoteMatches(claim, current.book, current.chapter, current.verse, this.options.language)) {
          // The quotation is verbatim from the verse under study. An insight
          // routinely names a cross-reference and then quotes the study verse
          // ("as in Isaiah 5:14, the same word occurs here: ἐταπεινώθη"); the
          // extractor binds the nearest citation, which is the cross-reference.
          // The words are real and in the text, so an unframed binding is
          // unresolved — never stripped. A framed one ("Romans 3:24 says, …")
          // does assert where the words are, so it stays a contradiction.
          if (!claim.framed) {
            return {
              claim,
              verdict: 'unresolved',
              check: 'sound',
              oracle: 'occurrences',
              action: 'keep',
              evidence: `quotation occurs in ${this.options.reference}, not ${claim.ref}; the citation binding is not established`,
            }
          }
          return {
            claim,
            verdict: 'contradicted',
            check: 'sound',
            oracle: 'occurrences',
            action: 'strip',
            evidence: `quotation belongs to ${this.options.reference}, not ${claim.ref}, which the text frames as its source`,
          }
        }
        // `aiv-13`. The same binding, with the verse's own inflection. Psalms
        // 108:11 quotes the lemma יָצָא where the verse writes תֵּצֵא, and Mark
        // 9:10 quotes ὁ λόγος where 9:9 writes τὸν λόγον; a contiguous rescue
        // cannot see either. Every word the model printed is carried by the
        // verse under study under the same entry, so the binding is not
        // established and the claim is unresolved — never supported, since the
        // verse the prose names was not checked.
        if (!claim.framed && (await this.quoteEchoedBy(claim, current, script))) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'lexicon',
            action: 'keep',
            evidence: `every word of the quotation is carried by ${this.options.reference} in another inflection or order, not by ${claim.ref}; the citation binding is not established`,
          }
        }
      }
      if (analysis.status === 'dropped' || analysis.status === 'scrambled') {
        // Same rule as the bound branch: a short in-order citation whose words
        // are all present names a construction. A reordering or an absent word
        // is still a contradiction.
        if (isCompressedReference(analysis, claim, script)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'sound',
            oracle: 'occurrences',
            action: 'keep',
            evidence:
              `the cited word(s) occur in ${claim.ref} in this order but not adjacently ` +
              `(${analysis.dropped.join(' ')} between them); a citation this short names a construction ` +
              'rather than quoting the verse',
          }
        }
        if (isConstructionLabel(analysis, claim, script, verseTokens)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'sound',
            oracle: 'occurrences',
            action: 'keep',
            evidence:
              `the ellipsis-joined words all occur in ${claim.ref}; the span names a construction, ` +
              'and its order is the construction\u2019s rather than the verse\u2019s',
          }
        }
        if (isDiscontinuousCompression(analysis, claim, script, verseTokens)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'occurrences',
            action: 'keep',
            evidence: `every word of the ellipsis-joined span occurs in ${claim.ref} in this order, with verse words elided where the model wrote the ellipsis; the span names the construction rather than quoting the verse`,
          }
        }
        if (isReversedPair(analysis, claim, script, verseTokens)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'occurrences',
            action: 'keep',
            evidence: `${claim.ref} writes the two words of the span in the other order; the words are the verse's own and the order carries no claim`,
          }
        }
        const elided = this.elisionVerdict(claim, analysis, script, verseTokens, 'occurrences')
        if (elided) return elided
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: 'occurrences',
          action: 'strip',
          evidence:
            analysis.status === 'dropped'
              ? `quotation skips ${analysis.dropped.length} word(s) of ${claim.ref}: ${analysis.dropped.join(' ')}`
              : `quotation uses the words of ${claim.ref} out of order`,
        }
      }
      // Where the oracle cannot distinguish an edition/versification difference
      // from a mistake, prefer unresolved (design §7). Hebrew numbering shifts a
      // verse in the Psalms and in Daniel; a quote that is contiguous one verse
      // either side is not called a fabrication.
      if (language !== 'greek') {
        for (const offset of [-1, 1]) {
          const neighbour = parts.verse + offset
          if (neighbour < 1) continue
          if (await this.quoteMatches(claim, parts.book, parts.chapter, neighbour, language)) {
            return {
              claim,
              verdict: 'unresolved',
              check: 'sound',
              oracle: 'occurrences',
              action: 'keep',
              evidence: `quotation occurs at ${parts.book} ${parts.chapter}:${neighbour}; the citation may use another versification`,
            }
          }
        }
      }
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'occurrences',
        action: 'strip',
        evidence: `quotation is not in ${claim.ref} (${analysis.missing.length} word(s) absent)`,
      }
    }

    // Quotation bound to the verse under study. A drop or a reordering is
    // demonstrable; a phrase that is simply absent may be from a passage the
    // model did not cite, so it stays unresolved rather than stripping prose.
    if (analysis.status === 'dropped' || analysis.status === 'scrambled') {
      // A short citation whose words all occur, in order, with verse words
      // between them is a compressed reference, not a misquotation. John 1:3
      // writes "double negative construction (χωρὶς οὐδέ)" for
      // χωρὶς αὐτοῦ ἐγένετο οὐδὲ — the label names the construction; the words
      // are the verse's own. Reordering stays contradicted, and so does a word
      // the verse does not have.
      if (isCompressedReference(analysis, claim, script)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: 'supplied',
          action: 'keep',
          evidence:
            `the cited word(s) occur in ${claim.ref} in this order but not adjacently ` +
            `(${analysis.dropped.join(' ')} between them); a citation this short names a construction ` +
            'rather than quoting the verse',
        }
      }
      if (isConstructionLabel(analysis, claim, script, verseTokens)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: 'supplied',
          action: 'keep',
          evidence:
            `the ellipsis-joined words all occur in ${claim.ref}; the span names a construction, ` +
            'and its order is the construction\u2019s rather than the verse\u2019s',
        }
      }
      if (isDiscontinuousCompression(analysis, claim, script, verseTokens)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'supplied',
          action: 'keep',
          evidence: `every word of the ellipsis-joined span occurs in ${claim.ref} in this order, with verse words elided where the model wrote the ellipsis; the span names the construction rather than quoting the verse`,
        }
      }
      if (isReversedPair(analysis, claim, script, verseTokens)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'supplied',
          action: 'keep',
          evidence: `${claim.ref} writes the two words of the span in the other order; the words are the verse's own and the order carries no claim`,
        }
      }
      const elided = this.elisionVerdict(claim, analysis, script, verseTokens, 'supplied')
      if (elided) return elided
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'supplied',
        action: 'strip',
        evidence:
          analysis.status === 'dropped'
            ? `quotation skips ${analysis.dropped.length} word(s) of ${claim.ref}: ${analysis.dropped.join(' ')}`
            : `quotation uses the words of ${claim.ref} out of order`,
      }
    }
    return {
      claim,
      verdict: 'unresolved',
      check: 'sound',
      oracle: 'supplied',
      action: 'keep',
      evidence: /…|\.\.\./.test(claim.quote)
        ? // A discontinuous citation names a construction ("οὐ...ἀλλά"), and
          // its runs may be inflected differently in the verse (οὐκ, ἀλλ᾽).
          // That is a quotation convention, not a false assertion, so it stays.
          `the citation is discontinuous and a run is not written this way in ${claim.ref}; it names a construction rather than quoting the verse`
        : `quotation is not in ${claim.ref}; it may belong to an uncited passage`,
    }
  }

  private tokensFor(evidence: VerseEvidence, script: Script, form: string | undefined): Array<{ token: VerseToken; index: number }> {
    if (!form) return evidence.tokens.map((token, index) => ({ token, index }))
    return evidence.tokens
      .map((token, index) => ({ token, index }))
      .filter(
        ({ token }) =>
          formsMatch(script, token.form, form) ||
          (!!token.lemma && formsMatch(script, token.lemma, form)),
      )
  }

  /**
   * The verse tokens a multi-word form covers, when it occurs contiguously.
   *
   * `aiv-10`. A word study may name a phrase rather than a word — John 10:9's
   * "ἐγώ εἰμι", "εἰσελεύσεται καὶ ἐξελεύσεται" — and the occurrence rows index
   * one token per row, so `tokensFor`' single-form comparison reported the
   * phrase as absent from a verse that prints it verbatim. That produced
   * evidence that was false as written ("ἐγώ εἰμι is not in John 10:9") and
   * left an otherwise fully matched row `partially_verified`. A phrase is
   * matched the way `checkQuote` matches a quotation: as a contiguous run of
   * normalised tokens, in order, with nothing between them.
   *
   * Returns null for a single-token form (handled by `tokensFor`) and for a
   * phrase the verse does not contain as a run.
   */
  private phraseRun(
    evidence: VerseEvidence,
    script: Script,
    form: string,
  ): Array<{ token: VerseToken; index: number }> | null {
    const parts = tokensForScript(script, form)
    if (parts.length < 2) return null
    const verse = evidence.tokens.map((token) => normaliseForm(script, token.form))
    const offset = contiguousOffset(verse, parts)
    if (offset === null) return null
    return evidence.tokens
      .slice(offset, offset + parts.length)
      .map((token, index) => ({ token, index: offset + index }))
  }

  /**
   * The word a claim names, recorded here under another headword.
   *
   * John 1:46 stores ἴδε (G1492, lemma εἴδω); most lexica file the aorist
   * εἶδον under ὁράω (G3708), and the model wrote ὁράω. Both are defensible
   * descriptions of one verb. This corpus's own lexicon says so in the G1492
   * entry that travels with the verse's token, so the evidence is already in
   * memory: no lexicon query, no model call.
   *
   * `unresolved` is the honest verdict — the identity is not adjudicable from
   * this corpus, which is not the same as false. Only an *equivalence* clause
   * counts; a bare etymology would make any related lemma unfalsifiable, so
   * the marker set is narrow and the window is bounded.
   */
  private alternativeHeadword(
    evidence: VerseEvidence,
    script: Script,
    form: string,
  ): { token: VerseToken; name: string } | null {
    const target = normaliseForm(script, form)
    if (target.length < 3) return null
    const word = script === 'greek' ? /\p{Script=Greek}+/gu : /\p{Script=Hebrew}+/gu
    for (const token of evidence.tokens) {
      if (!token.definition) continue
      for (const match of token.definition.matchAll(word)) {
        if (normaliseForm(script, match[0]) !== target) continue
        const start = match.index ?? 0
        const clause = token.definition.slice(Math.max(0, start - EQUIVALENCE_WINDOW), start)
        if (!EQUIVALENT_LEMMA.test(clause)) continue
        return { token, name: match[0] }
      }
    }
    return null
  }

  /**
   * `aiv-12`. The entry the corpus files a written form under.
   *
   * The question is answered by the corpus's own index (`lexicon_forms_for`),
   * not by comparing the asserted string to anything. Three outcomes, and the
   * verifier treats them differently on purpose:
   *
   *   · `resolved` — exactly one entry. The assertion can be settled: either a
   *     token of the verse carries that entry (supported) or none does
   *     (contradicted). `λέγω` resolves to G3004 and John 1:1's `λόγος` is
   *     G3056, so the contradiction survives on evidence.
   *   · `absent` — the corpus files the form under nothing, so there is no
   *     lexeme to compare. A misspelling (`τίθειται` for `τέθειται`) lands
   *     here; it cannot be resolved into a pass.
   *   · `ambiguous` — more than one entry, so the identity is not adjudicable.
   *     Never a pass, never a silent confirmation.
   */
  private async corpusLexeme(
    language: Language,
    form: string,
  ): Promise<
    | { state: 'resolved'; strongs: string | null; lemma: string | null; occurrences: number }
    | { state: 'ambiguous'; entries: Array<{ strongs: string | null; lemma: string | null }> }
    | { state: 'absent' }
  > {
    const oracle = this.options.oracle
    if (!oracle?.lemmatise) return { state: 'absent' }
    let rows: LemmaLookup[] = []
    try {
      rows = await oracle.lemmatise([form], language)
    } catch (error) {
      this.warnings.add(`lexicon lookup failed for ${form}: ${(error as Error).message}`)
      return { state: 'absent' }
    }
    const entries = new Map<string, { strongs: string | null; lemma: string | null }>()
    let occurrences = 0
    for (const row of rows) {
      if (typeof row.occurrences === 'number' && row.occurrences <= 0) continue
      const strongs = row.strongs?.trim() || null
      const lemma = row.lemma?.trim() || null
      if (!strongs && !lemma) continue
      entries.set(`${strongs ?? ''}|${lemma ?? ''}`, { strongs, lemma })
      occurrences += row.occurrences ?? 0
    }
    if (!entries.size) return { state: 'absent' }
    if (entries.size > 1) return { state: 'ambiguous', entries: [...entries.values()] }
    const [only] = [...entries.values()]
    return { state: 'resolved', strongs: only.strongs, lemma: only.lemma, occurrences }
  }

  /**
   * `aiv-13`. Is every word of an unframed quotation carried by the verse under
   * study, allowing the inflection the verse actually writes?
   *
   * Identity comes from the corpus's filing (`corpusLexeme`), one lookup per
   * token, so ἀγαπάω cannot stand for ἀγάπῃ and τελώνης cannot stand for
   * τελώνιον. A token the index cannot place makes the answer false: the rescue
   * must not fire on a word nobody can identify.
   */
  private async quoteEchoedBy(
    claim: QuoteClaim,
    current: CurrentVerse,
    script: Script,
  ): Promise<boolean> {
    const quoted = tokensForScript(script, claim.quote)
    if (!quoted.length || quoted.length > ECHO_MAX_TOKENS) return false
    const evidence = await this.getVerse(current.book, current.chapter, current.verse, this.options.language)
    if (!evidence || !evidence.tokens.length) return false
    const verseForms = evidence.tokens.map((token) => normaliseForm(script, token.form))
    const missing = multisetContainment(quoted, verseForms).missing
    if (!missing.length) return true
    for (const entry of missing) {
      const lexeme = await this.corpusLexeme(this.options.language, entry.token)
      const entries =
        lexeme.state === 'resolved'
          ? [{ strongs: lexeme.strongs, lemma: lexeme.lemma }]
          : lexeme.state === 'ambiguous'
            ? lexeme.entries
            : []
      if (!this.studyVerseEntry(entries, script)) return false
    }
    return true
  }

  /**
   * `aiv-13`. The entry the verse under study carries, when exactly one entry
   * fits.
   *
   * Strong's numbers decide first: they are what the corpus files a token
   * under, and two different entries can share a consonantal lemma (H5375
   * נָשָׂא, H5377 and H5378 both normalise to נשא), so a lemma match alone
   * cannot tell them apart. The lemma is consulted only when no entry matches
   * by number. Two entrants in either pass leave the reading unattributable and
   * the caller keeps its contradiction.
   */
  private studyVerseEntry(
    entries: Array<{ strongs: string | null; lemma: string | null }>,
    script: Script,
    tokens: VerseToken[] = this.options.tokens,
  ): { entry: (typeof entries)[number]; carrier: VerseToken } | null {
    for (const test of ['strongs', 'lemma'] as const) {
      const found = entries
        .map((entry) => ({
          entry,
          carrier:
            test === 'strongs'
              ? tokens.find(
                  (token) =>
                    !!entry.strongs &&
                    !!token.strongs &&
                    strongsBase(token.strongs) === strongsBase(entry.strongs),
                )
              : tokens.find(
                  (token) =>
                    !!entry.lemma && !!token.lemma && formsMatch(script, token.lemma, entry.lemma),
                ),
        }))
        .filter((row): row is { entry: (typeof entries)[number]; carrier: VerseToken } => !!row.carrier)
      if (found.length === 1) return found[0]
      if (found.length > 1) return null
    }
    return null
  }

  /**
   * `aiv-15`. The verse's own token when the written word is the asserted form.
   *
   * Only Hebrew has a ketiv/qere apparatus, and the occurrence rows store the
   * morphhb segmentation (`וְ/יוֹזָבָ֣ד`), so the comparison drops the morpheme
   * slashes before normalising. A Greek form is never read this way: a Greek
   * token's written form is its lemma's spelling, and the corpus files it
   * directly.
   */
  private writtenFormCarrier(script: Script, form: string): VerseToken | null {
    if (script !== 'hebrew') return null
    for (const token of this.options.tokens) {
      const segments = token.form.split('/')
      if (segments.some((segment) => formsMatch(script, segment, form))) return token
      if (formsMatch(script, segments.join(''), form)) return token
    }
    return null
  }

  /**
   * `aiv-13`. The adjacent verse that carries the entry, for the Hebrew and
   * Aramaic corpora whose verse numbering shifts against the English one (the
   * Psalms and Daniel especially). The quote path has made this allowance since
   * `aiv-5`; a lexical claim is offered the same benefit of the doubt, and only
   * as `unresolved` — never as a pass, and never for Greek, which has no such
   * shift.
   */
  private async adjacentVerseEntry(
    entries: Array<{ strongs: string | null; lemma: string | null }>,
    script: Script,
  ): Promise<{ entry: (typeof entries)[number]; carrier: VerseToken; verse: number } | null> {
    if (!this.current || this.options.language === 'greek') return null
    for (const offset of [-1, 1]) {
      const verse = this.current.verse + offset
      if (verse < 1) continue
      const evidence = await this.getVerse(this.current.book, this.current.chapter, verse, this.options.language)
      if (!evidence || !evidence.tokens.length) continue
      const found = this.studyVerseEntry(entries, script, evidence.tokens)
      if (found) return { ...found, verse }
    }
    return null
  }

  /**
   * `aiv-13`. Is this failed form claim about the verse under study after all?
   *
   * A bare form that resolves to an entry that verse carries was asserted
   * against the wrong verse or in the wrong inflection — Psalms 92:14 writes
   * גּוֹיִם for the verse's בַּגּוֹיִם, Luke 5:27 τελῶναι for τελώνην. The
   * resolution goes through the corpus's index, never through a shared stem, so
   * a different lexeme still contradicts: ἀγαπάω is G25 and ἀγάπῃ G26,
   * τελώνης G5057 and τελώνιον G5058, λέγω G3004 and λόγος G3056, and τίθειται
   * is in no entry at all.
   *
   * Hebrew homographs need one more step. `צָרָה` is filed under three entries
   * (H6862, H6887, H6869), so the corpus answers `ambiguous`; the claim is
   * still about this verse when exactly one of those entries is carried here.
   *
   * What the policy concedes is grade, not claim: the written form is still not
   * in the verse, so the verdict is unresolved with a weak check, never
   * supported.
   */
  private async formScopedToStudyVerse(
    claim: LexicalClaim,
    script: Script,
    form: string,
  ): Promise<ClaimResult | null> {
    const lexeme = await this.corpusLexeme(claim.language, form)
    const entries =
      lexeme.state === 'resolved'
        ? [{ strongs: lexeme.strongs, lemma: lexeme.lemma }]
        : lexeme.state === 'ambiguous'
          ? lexeme.entries
          : []
    if (!entries.length) {
      // `aiv-14`. The corpus's form index is a written-form index, so a plural
      // or suffixed headword the canon spells differently — מִשְׁבָּרִים for
      // מִשְׁבָּרֶיךָ, אֵימֶיךָ for אֵמֶיךָ — is filed under nothing at all. The
      // occurrence rows still show the verse carrying the word. The existing
      // clitic-tolerant comparison is the identity test here, and it may only
      // withhold a contradiction: the written form is still not in the verse,
      // so the best grade remains unresolved with a weak check. Greek compares
      // segments exactly, so ἀγαπάω/ἀγάπη, λέγω/λόγος, τελώνης/τελώνιον and
      // τίθειται/τέθειται are untouched.
      const weak = weakSegmentMatch(
        script,
        form,
        this.options.tokens.map((token) => token.form),
      )
      if (!weak) return null
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${form} is not in the corpus index and is not a written token of ${claim.verse}, but ${this.options.reference} carries ${weak}, which matches it once clitics are ignored; identity is not adjudicable`,
      }
    }
    const carried = this.studyVerseEntry(entries, script)
    if (!carried) {
      // `aiv-15`. Ketiv/qere. The stored text writes what the model wrote —
      // 2 Kings 12:21 prints וְ/יוֹזָבָ֣ד — but the occurrence row lemmatises the
      // word as the *read* form, the qere יוֹזָכָר (H3108), while the form index
      // files the ketiv spelling under H3107. Comparing Strong's and lemma can
      // only report a mismatch, and the prose is right about the letters on the
      // page. The written form is evidence for the claim and not for the lexeme,
      // so the grade is unresolved.
      const written = this.writtenFormCarrier(script, form)
      if (written) {
        const filed = entries[0]
        const label = [(filed.lemma ?? '').trim(), filed.strongs ? `(${filed.strongs})` : '']
          .filter(Boolean)
          .join(' ')
        const read = [(written.lemma ?? '').trim(), written.strongs ? `(${written.strongs})` : '']
          .filter(Boolean)
          .join(' ')
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'lexicon',
          action: 'keep',
          evidence:
            `${claim.verse} writes ${written.form}: the form index files ${form} under ${label}, while the occurrence row lemmatises the written word as ${read}. ` +
            `The prose names the letters on the page; the index cannot say whether the read lemma is the same word (a ketiv/qere pair) or a homograph that shares them, so the claim is unresolved rather than contradicted`,
        }
      }
      const adjacent = await this.adjacentVerseEntry(entries, script)
      if (!adjacent || !this.current) return null
      const note = [(adjacent.entry.lemma ?? '').trim(), adjacent.entry.strongs ? `(${adjacent.entry.strongs})` : '']
        .filter(Boolean)
        .join(' ')
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'lexicon',
        action: 'keep',
        evidence: `${form} is not a written token of ${claim.verse}; the corpus files it under ${note}, which ${this.current.book} ${this.current.chapter}:${adjacent.verse} carries as ${adjacent.carrier.form}, so the citation may use another versification`,
      }
    }
    const { entry, carrier } = carried
    const label = [(entry.lemma ?? '').trim(), entry.strongs ? `(${entry.strongs})` : '']
      .filter(Boolean)
      .join(' ')
    return {
      claim,
      verdict: 'unresolved',
      check: 'weak',
      oracle: 'lexicon',
      action: 'keep',
      evidence: `${form} is not a written token of ${claim.verse}; the corpus files it under ${label}, which ${this.options.reference} carries as ${carrier.form}, so the claim is about the verse under study and only its written form differs`,
    }
  }

  /**
   * `aiv-19`. The verse's own word, cited in another inflection.
   *
   * A study writes an English gloss and then the lexical form in apposition —
   * "the marketplaces (ἀγοραί)", "the robes (στολαί)" — while the verse prints
   * the oblique case (ἀγοραῖς, στολαῖς). The two strings differ byte-wise but
   * they are one lexeme, and the lexicon convention is the nominative because
   * the English is a plural. This is not a false claim about the verse's
   * spelling; it is the dictionary form of the word the verse carries.
   *
   * The corpus's index is a *written-form* index, so a nominative plural no
   * verse prints (`ἀγοραί`) is filed under nothing and the entry-identity path
   * cannot settle it. `lemma-form.ts` generates the documented case cells from
   * the verse token's own lemma and parse and demands an exact match; see that
   * module for why forward generation is not a stem match. Two bounds matter
   * here: the rule runs **only** when the index cannot place the cited form
   * (a form the corpus files under an entry is settled by that entry, never
   * overridden by generation), and a token without a nominal parse generates
   * nothing, so verbs and prepositions fail closed.
   */
  private async sameLemmaCitation(
    claim: LexicalClaim,
    evidence: VerseEvidence,
    script: Script,
    form: string,
  ): Promise<ClaimResult | null> {
    if (script !== 'greek') return null
    const lexeme = await this.corpusLexeme(claim.language, form)
    if (lexeme.state !== 'absent') return null
    const carrier = greekParadigmCarrier(evidence.tokens, form)
    if (!carrier) return null
    const entry = [(carrier.token.lemma ?? '').trim(), carrier.token.strongs ? `(${carrier.token.strongs})` : '']
      .filter(Boolean)
      .join(' ')
    const parse = carrier.token.morph ? ` (${carrier.token.morph})` : ''
    return {
      claim,
      verdict: 'supported',
      check: 'sound',
      oracle: 'lexicon',
      action: 'keep',
      evidence: `${form} is not filed under any entry in the corpus's written-form index, but it is a documented case form of the lemma ${entry}, which ${claim.verse} carries as ${carrier.token.form}${parse}; the citation names the verse's own word in another inflection`,
    }
  }

  private async checkLexical(claim: LexicalClaim): Promise<ClaimResult> {
    if (!claim.verse) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: 'claim names no verse',
      }
    }
    const parts = parseReferenceParts(claim.verse)
    if (!parts) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `cannot parse ${claim.verse}`,
      }
    }
    const language = verseLanguage(claim.verse)
    const script = scriptForLanguage(language)
    const form = claim.form ?? claim.lemma
    if (form) {
      const detected = detectScript(form)
      if (detected && detected !== script) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: 'occurrences',
          action: 'keep',
          evidence: `${form} is ${detected} script but ${claim.verse} is ${language}`,
        }
      }
    }
    const evidence = await this.getVerse(parts.book, parts.chapter, parts.verse, language)
    if (!evidence || !evidence.tokens.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `no occurrence rows for ${claim.verse}`,
      }
    }
    const incomplete = this.incompleteGreekEvidence(claim, evidence)
    if (incomplete) return incomplete
    const isCurrent = !!this.current && this.current.book === parts.book && this.current.chapter === parts.chapter && this.current.verse === parts.verse

    if (claim.asserted === 'form') {
      if (!form) {
        return { claim, verdict: 'unresolved', check: 'sound', oracle: 'occurrences', action: 'keep', evidence: 'no form asserted' }
      }
      const matches = this.tokensFor(evidence, script, form)
      if (!matches.length) {
        const weak = weakSegmentMatch(script, form, evidence.tokens.map((token) => token.form))
        if (weak) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'occurrences',
            action: 'keep',
            evidence: `${form} is not a written token but matches ${weak} once clitics are ignored; identity is not adjudicable`,
          }
        }
        // A differently-conventional headword for a lexeme the verse does
        // contain is recorded, not false: the model named the verb the way most
        // lexica do and this corpus files it under another lemma.
        const alternative = this.alternativeHeadword(evidence, script, form)
        if (alternative) {
          const lemma = alternative.token.lemma ?? alternative.token.form
          const number = alternative.token.strongs ? ` (${alternative.token.strongs})` : ''
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'lexicon',
            action: 'keep',
            evidence: `this corpus lemmatises ${alternative.token.form} under ${lemma}${number}, and that lexicon entry names ${alternative.name} as the equivalent word; the headword is a lexicographic convention, not a different word`,
          }
        }
        // A word the prompt itself printed is not the model's invention. John
        // 1:34 stores the SBLGNT variant `⸀ἐκλεκτὸς` in `original_text` while
        // the occurrence rows carry `υἱὸς`; a word study on ἐκλεκτός is a
        // faithful reading of the supplied text, so it is unresolved, never
        // contradicted. A word in neither source still falls through.
        if (isCurrent && this.echoesSuppliedText(script, form)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'sound',
            oracle: 'supplied',
            action: 'keep',
            evidence: this.suppliedEchoEvidence(script, form, claim.verse),
          }
        }
        // `aiv-13`. A bare form that resolves to an entry the verse under study
        // carries was asserted against the wrong verse or in the wrong
        // inflection — Psalms 92:14 writes גּוֹיִם for the verse's בַּגּוֹיִם,
        // Luke 5:27 τελῶναι for τελώνην. The resolution goes through the
        // corpus's index, never through a shared stem, so a different lexeme
        // still contradicts: ἀγαπάω is G25 and ἀγάπῃ G26, τελώνης G5057 and
        // τελώνιον G5058, λέγω G3004 and λόγος G3056, and τίθειται is in no
        // entry at all. What the policy *does* concede is grade, not claim: the
        // written form is still not in the verse, so the verdict is unresolved
        // with a weak check, never supported.
        const scoped = await this.formScopedToStudyVerse(claim, script, form)
        if (scoped) return scoped
        // `aiv-19`. The same lexeme in another inflection — the dictionary form
        // a lexicon prints, which the corpus's written-form index does not
        // carry. Only exact cells of the verse token's own lemma are accepted;
        // a different lexeme still falls through to the contradiction below.
        const sameLemma = await this.sameLemmaCitation(claim, evidence, script, form)
        if (sameLemma) return sameLemma
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: isCurrent ? 'supplied' : 'occurrences',
          action: 'strip',
          evidence: `${form} is not a form or lemma in ${claim.verse}`,
        }
      }
      const echo =
        (isCurrent && matches.some(({ index }) => index < (this.options.promptLexicalLimit ?? 12))) ||
        this.isSupplied(parts.book, parts.chapter, parts.verse)
      return {
        claim,
        verdict: 'supported',
        check: 'sound',
        oracle: echo ? 'supplied' : 'occurrences',
        action: 'keep',
        evidence: `${form} occurs in ${claim.verse} (${matches.map(({ token }) => token.form).join(', ')})`,
      }
    }

    if (claim.asserted === 'lexeme') {
      // `aiv-12`. The assertion is "this verse's text is a form of lexeme X",
      // and X is whatever the corpus files the printed word under. The model
      // cites the lexicon's citation form (ἅγιοι for ἁγίους, ναός for ναοῦ);
      // the verse prints an inflected one. Settling that needs the corpus's
      // own filing, which is evidence, and not a shared stem — a stem match
      // would also accept ἀγαπάω for ἀγάπη, λέγω for λόγος, τελώνης for
      // τελώνιον, and would hide τίθειται for τέθειται.
      if (!form) {
        return { claim, verdict: 'unresolved', check: 'sound', oracle: 'lexicon', action: 'keep', evidence: 'no lexeme asserted' }
      }
      const direct = this.tokensFor(evidence, script, form)
      if (direct.length) {
        const lemmaCarrier = direct.find(({ token }) => !!token.lemma && formsMatch(script, token.lemma, form))
        return {
          claim,
          verdict: 'supported',
          check: 'sound',
          oracle: isCurrent ? 'supplied' : 'occurrences',
          action: 'keep',
          evidence: lemmaCarrier
            ? `${form} is the corpus lemma of ${lemmaCarrier.token.form} in ${claim.verse}`
            : `${form} occurs in ${claim.verse} (${direct.map(({ token }) => token.form).join(', ')})`,
        }
      }
      const lexeme = await this.corpusLexeme(claim.language, form)
      if (lexeme.state === 'resolved') {
        const carriers = evidence.tokens.filter(
          (token) =>
            (!!lexeme.strongs && !!token.strongs && strongsBase(token.strongs) === strongsBase(lexeme.strongs)) ||
            (!!lexeme.lemma && !!token.lemma && formsMatch(script, token.lemma, lexeme.lemma)),
        )
        const entry = [(lexeme.lemma ?? '').trim(), lexeme.strongs ? `(${lexeme.strongs})` : ''].filter(Boolean).join(' ')
        if (carriers.length) {
          return {
            claim,
            verdict: 'supported',
            check: 'sound',
            oracle: 'lexicon',
            action: 'keep',
            evidence: `the corpus files ${form} under ${entry}; ${claim.verse} carries ${carriers[0].form}, which the same entry files`,
          }
        }
        const scoped = await this.formScopedToStudyVerse(claim, script, form)
        if (scoped) return scoped
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: 'lexicon',
          action: 'strip',
          evidence: `the corpus files ${form} under ${entry}, which no token of ${claim.verse} carries`,
        }
      }
      if (lexeme.state === 'ambiguous') {
        // Two entries for one written form. Neither reading can be attributed,
        // so the claim is not settled: not a pass, and the reason is recorded.
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'lexicon',
          action: 'keep',
          evidence: `the corpus files ${form} under more than one entry (${lexeme.entries
            .map((row) => [row.lemma ?? '', row.strongs ? `(${row.strongs})` : ''].filter(Boolean).join(' '))
            .join('; ')}); the lexeme is not identifiable`,
        }
      }
      // Absent from the corpus index. The conservative aiv-11 escapes still
      // apply, in the same order as the form path, and none of them can pass
      // the claim.
      //
      // `aiv-19`. The one acceptance is a lexical form the index cannot place
      // but which is an exact case cell of the verse token's own lemma — the
      // dictionary form of a word the verse carries in another inflection.
      const lexemeSameLemma = await this.sameLemmaCitation(claim, evidence, script, form)
      if (lexemeSameLemma) return lexemeSameLemma
      const lexemeWeak = weakSegmentMatch(script, form, evidence.tokens.map((token) => token.form))
      if (lexemeWeak) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'occurrences',
          action: 'keep',
          evidence: `${form} is not a written token but matches ${lexemeWeak} once clitics are ignored; identity is not adjudicable`,
        }
      }
      const lexemeAlternative = this.alternativeHeadword(evidence, script, form)
      if (lexemeAlternative) {
        const lemma = lexemeAlternative.token.lemma ?? lexemeAlternative.token.form
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'lexicon',
          action: 'keep',
          evidence: `this corpus lemmatises ${lexemeAlternative.token.form} under ${lemma}, and that lexicon entry names ${lexemeAlternative.name} as the equivalent word; the headword is a lexicographic convention, not a different word`,
        }
      }
      if (isCurrent && this.echoesSuppliedText(script, form)) {
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: 'supplied',
          action: 'keep',
          evidence: this.suppliedEchoEvidence(script, form, claim.verse),
        }
      }
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: 'lexicon',
        action: 'strip',
        evidence: `the corpus files no written form ${form} under any entry, and no token of ${claim.verse} carries it`,
      }
    }

    if (claim.asserted === 'strongs') {
      const asserted = strongsBase(claim.strongs)
      if (!asserted) {
        return { claim, verdict: 'unresolved', check: 'sound', oracle: 'lexicon', action: 'keep', evidence: 'no Strong’s number asserted' }
      }
      // A study that names no form binds its number to no word, so the number
      // must not be credited to a token just because that token carries it.
      // Existence is still a fact about this verse, though: a number that
      // occurs nowhere here is settled false and corrected, while one that does
      // occur is real but unattributable to this study, so it stays unresolved
      // and the ledger does not count it as evidence.
      if (!form) {
        const inVerse = [...new Set(evidence.tokens.map((token) => strongsBase(token.strongs)).filter(Boolean))]
        if (!inVerse.includes(asserted)) {
          return {
            claim,
            verdict: 'contradicted',
            check: 'sound',
            oracle: isCurrent ? 'supplied' : 'occurrences',
            action: inVerse.length === 1 ? 'replace' : 'strip',
            ...(inVerse.length === 1 ? { replacement: inVerse[0] } : {}),
            evidence: `${claim.strongs} is not the number of any token in ${claim.verse}`,
          }
        }
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: isCurrent ? 'supplied' : 'occurrences',
          action: 'keep',
          evidence: `${claim.strongs} occurs in ${claim.verse}, but no form was named so it cannot be attributed to this study's word`,
        }
      }
      const scope = this.tokensFor(evidence, script, form)
      if (!scope.length) {
        const weak = weakSegmentMatch(script, form, evidence.tokens.map((token) => token.form))
        if (weak) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'occurrences',
            action: 'keep',
            evidence: `${form} matches ${weak} once clitics are ignored; the Strong's value is not adjudicable`,
          }
        }
        if (isCurrent && this.echoesSuppliedText(script, form)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'sound',
            oracle: 'supplied',
            action: 'keep',
            evidence: this.suppliedEchoEvidence(script, form, claim.verse),
          }
        }
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: 'occurrences',
          action: 'strip',
          evidence: `${form} is not a form or lemma in ${claim.verse}`,
        }
      }
      const values = [...new Set(scope.map(({ token }) => strongsBase(token.strongs)).filter(Boolean))]
      if (values.includes(asserted)) {
        return {
          claim,
          verdict: 'supported',
          check: 'sound',
          oracle: isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse) ? 'supplied' : 'occurrences',
          action: 'keep',
          evidence: `${asserted} is the number of ${form ?? 'a token'} in ${claim.verse}`,
        }
      }
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: isCurrent ? 'supplied' : 'occurrences',
        action: values.length === 1 ? 'replace' : 'strip',
        ...(values.length === 1 ? { replacement: values[0] } : {}),
        evidence:
          values.length === 1
            ? `${form ?? 'the word'} is ${values[0]} in ${claim.verse}, not ${claim.strongs}`
            : `${claim.strongs} is not the number of any indexed token for ${form ?? 'this claim'} in ${claim.verse}`,
      }
    }

    if (claim.asserted === 'lemma') {
      const asserted = claim.lemma ?? ''
      if (!asserted) {
        return { claim, verdict: 'unresolved', check: 'sound', oracle: 'lexicon', action: 'keep', evidence: 'no lemma asserted' }
      }
      // `form` above falls back to the asserted lemma, which is what makes an
      // absent lemma checkable at all. Only a form the study actually named can
      // bind that lemma to a word, though, so attribution is decided on
      // `claim.form`: a lemma that occurs in the verse but names no word is
      // real evidence about the verse, not about this study's word.
      if (!claim.form) {
        const present = evidence.tokens.some(
          (token) =>
            formsMatch(script, token.form, asserted) ||
            (!!token.lemma && formsMatch(script, token.lemma, asserted)),
        )
        if (!present) {
          // The lemma path had no replacement step before attribution was
          // tightened, and a study that names no word is no better a target for
          // a substituted lemma, so an absent lemma is stripped rather than
          // replaced.
          if (isCurrent && this.echoesSuppliedText(script, asserted)) {
            return {
              claim,
              verdict: 'unresolved',
              check: 'sound',
              oracle: 'supplied',
              action: 'keep',
              evidence: this.suppliedEchoEvidence(script, asserted, claim.verse),
            }
          }
          return {
            claim,
            verdict: 'contradicted',
            check: 'sound',
            oracle: isCurrent ? 'supplied' : 'occurrences',
            action: 'strip',
            evidence: `no token in ${claim.verse} has the lemma ${asserted}`,
          }
        }
        return {
          claim,
          verdict: 'unresolved',
          check: 'sound',
          oracle: isCurrent ? 'supplied' : 'occurrences',
          action: 'keep',
          evidence: `the lemma ${asserted} occurs in ${claim.verse}, but no form was named so it cannot be attributed to this study's word`,
        }
      }
      const boundForm = claim.form
      const scope = this.tokensFor(evidence, script, boundForm)
      if (!scope.length) {
        const weak = weakSegmentMatch(script, boundForm, evidence.tokens.map((token) => token.form))
        if (weak) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'weak',
            oracle: 'occurrences',
            action: 'keep',
            evidence: `${form} matches ${weak} once clitics are ignored; the lemma is not adjudicable`,
          }
        }
        if (isCurrent && this.echoesSuppliedText(script, boundForm)) {
          return {
            claim,
            verdict: 'unresolved',
            check: 'sound',
            oracle: 'supplied',
            action: 'keep',
            evidence: this.suppliedEchoEvidence(script, boundForm, claim.verse),
          }
        }
        return {
          claim,
          verdict: 'contradicted',
          check: 'sound',
          oracle: 'occurrences',
          action: 'strip',
          evidence: `${form} is not a form or lemma in ${claim.verse}`,
        }
      }
      if (scope.some(({ token }) => token.lemma && formsMatch(script, token.lemma, asserted))) {
        return {
          claim,
          verdict: 'supported',
          check: 'sound',
          oracle: isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse) ? 'supplied' : 'occurrences',
          action: 'keep',
          evidence: `${asserted} is the indexed lemma of ${form ?? 'the token'} in ${claim.verse}`,
        }
      }
      const lemmas = [...new Set(scope.map(({ token }) => token.lemma).filter((value): value is string => !!value))]
      return {
        claim,
        verdict: 'contradicted',
        check: 'sound',
        oracle: isCurrent ? 'supplied' : 'occurrences',
        action: lemmas.length === 1 ? 'replace' : 'strip',
        ...(lemmas.length === 1 ? { replacement: lemmas[0] } : {}),
        evidence:
          lemmas.length === 1
            ? `${form ?? 'the token'} has lemma ${lemmas[0]} in ${claim.verse}, not ${asserted}`
            : `no indexed lemma in ${claim.verse} equals ${asserted}`,
      }
    }

    // transliteration: schemes vary (academic, SBL, the lexicon's own), so a
    // mismatch is annotated and never stripped.
    if (!form) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'lexicon',
        action: 'keep',
        evidence: 'transliteration asserted without a form; cannot attribute it',
      }
    }
    const matches = this.tokensFor(evidence, script, form)
    if (!matches.length) {
      // `aiv-10`: a phrase form is not a single written token, so the check
      // above cannot see it. Match the run before declaring it absent — the
      // verse may print it verbatim, and "X is not in <verse>" would then be a
      // false sentence about the source.
      const phrase = this.phraseRun(evidence, script, form)
      if (phrase) {
        const asserted = normaliseTransliteration(claim.transliteration ?? '')
        const indexed = phrase
          .map(({ token }) => token.transliteration)
          .filter((value): value is string => !!value)
          .map(normaliseTransliteration)
        const joined = indexed.join('')
        const forms = phrase.map(({ token }) => token.form).join(' ')
        if (asserted && indexed.length === phrase.length && asserted === joined) {
          return {
            claim,
            verdict: 'supported',
            check: 'weak',
            oracle: isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse) ? 'supplied' : 'lexicon',
            action: 'keep',
            evidence: `${claim.transliteration} matches the indexed transliteration of ${forms} (${joined})`,
          }
        }
        // Concatenating per-token transliterations is this verifier's own
        // construction, not an indexed reading of the phrase, so a mismatch is
        // not adjudicable: it is unresolved, never contradicted.
        return {
          claim,
          verdict: 'unresolved',
          check: 'weak',
          oracle: 'occurrences',
          action: 'keep',
          evidence:
            `${forms} occurs in ${claim.verse} at token ${(phrase[0]?.index ?? 0) + 1}, but its ` +
            `transliteration does not match the indexed forms${joined ? ` (${joined})` : ''}; ` +
            'schemes vary, so the claim is not contradicted',
        }
      }
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${form} is not in ${claim.verse}, so its transliteration cannot be compared`,
      }
    }
    const asserted = normaliseTransliteration(claim.transliteration ?? '')
    const deterministic = transliterateForm(language, form)
    const candidates = [
      ...new Set(
        [
          ...matches
            .map(({ token }) => token.transliteration)
            .filter((value): value is string => !!value)
            .map(normaliseTransliteration),
          ...(deterministic ? [transliterationKey(deterministic)] : []),
        ].filter(Boolean),
      ),
    ]
    if (!asserted) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'lexicon',
        action: 'keep',
        evidence: 'transliteration asserted without letters; cannot attribute it',
      }
    }
    // `aiv-21`: a different scheme is not a different word. The fold is typed
    // and positional (see `transliterate.ts`), so a genuine consonant
    // difference still contradicts; only a vocalisation difference is left
    // unresolved, and only for Hebrew/Aramaic, where the indexed transliteration
    // is often the lemma's and the oracle may carry no pointing at all.
    const comparison = compareTransliterations(asserted, candidates, language)
    if (comparison === 'match') {
      return {
        claim,
        verdict: 'supported',
        check: 'weak',
        oracle: isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse) ? 'supplied' : 'lexicon',
        action: 'keep',
        evidence: `${claim.transliteration} matches the indexed transliteration of ${form} (${candidates.join(', ')})`,
      }
    }
    if (comparison === 'scheme-variant') {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: isCurrent ? 'supplied' : 'lexicon',
        action: 'keep',
        evidence:
          `${claim.transliteration} has the consonants of ${form} but a different vocalisation ` +
          `(${candidates.join(', ')}); schemes vary, so the claim is not contradicted`,
      }
    }
    return {
      claim,
      verdict: 'contradicted',
      check: 'weak',
      oracle: isCurrent ? 'supplied' : 'lexicon',
      action: 'annotate',
      evidence: `${claim.transliteration} does not match the indexed transliteration of ${form} (${candidates.join(', ') || 'none'})`,
    }
  }

  private async checkMorphology(claim: MorphologyClaim): Promise<ClaimResult> {
    const parts = parseReferenceParts(claim.verse)
    if (!parts) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `cannot parse ${claim.verse}`,
      }
    }
    const language = verseLanguage(claim.verse)
    const script = scriptForLanguage(language)
    const evidence = await this.getVerse(parts.book, parts.chapter, parts.verse, language)
    if (!evidence || !evidence.tokens.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `no occurrence rows for ${claim.verse}`,
      }
    }
    const incomplete = this.incompleteGreekEvidence(claim, evidence, 'weak')
    if (incomplete) return incomplete
    // `aiv-11`: a note about "the phrase τὰ κατώτερα μέρη τῆς γῆς is a genitive"
    // attributes the case to the phrase, not to the headword. Read the whole
    // contiguous run, so τῆς can carry the genitive the sentence names.
    const phraseMatches = claim.phrase ? this.phraseRun(evidence, script, claim.phrase) : null
    if (claim.phrase && !phraseMatches) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `the phrase ${claim.phrase} is not a contiguous run in ${claim.verse}; the grammar note cannot be attributed`,
      }
    }
    const matches = phraseMatches ?? this.tokensFor(evidence, script, claim.form)
    const subject = claim.phrase ?? claim.form
    if (!matches.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${subject} is not in ${claim.verse}; the grammar note cannot be attributed`,
      }
    }
    const morphs = matches.map(({ token }) => token.morph).filter((value): value is string => !!value)
    if (!morphs.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `no parsing stored for ${subject}`,
      }
    }
    const constructions = new Set(morphs.flatMap((morph) => constructionsForMorph(language, morph)))
    if (constructions.has(claim.construction)) {
      return {
        claim,
        verdict: 'supported',
        check: 'sound',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${subject} is parsed ${morphs.map((morph) => describeMorph(language, morph)).join('; ')}`,
      }
    }
    // Attribution, not truth. A preposition's parsing never carries a case and
    // an article's never carries a mood, so "διά with the genitive" and "the
    // article with the participle" are notes about the construction or the
    // governed word, not claims that the named token is genitive or a
    // participle. Only a token whose parse could express the construction at
    // all can be contradicted on it.
    if (!morphs.some((morph) => morphCarriesConstruction(language, morph, claim.construction))) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${subject} is parsed ${morphs.map((morph) => describeMorph(language, morph)).join('; ')}; ${claim.assertedLabel} describes the construction, not this token`,
      }
    }
    return {
      claim,
      verdict: 'contradicted',
      check: 'weak',
      oracle: 'occurrences',
      action: 'annotate',
      evidence: `${subject} is parsed ${morphs.map((morph) => describeMorph(language, morph)).join('; ')}, not ${claim.assertedLabel}`,
    }
  }

  private checkSense(claim: SenseClaim): ClaimResult {
    return {
      claim,
      verdict: 'unverifiable',
      check: 'none',
      oracle: 'none',
      action: 'keep',
      evidence:
        'sense/gloss has no oracle: the repo measured 0.97% precision on this class (scripts/check-glosses.ts:37-43)',
    }
  }
}

export async function verifyClaims(claims: Claim[], options: VerifyOptions): Promise<{
  results: ClaimResult[]
  warnings: string[]
}> {
  const verifier = new ClaimVerifier(options)
  const results = await verifier.verify(claims)
  return { results, warnings: verifier.warningList }
}

/** Fraction of quoted tokens that are present in the verse, for diagnostics. */
export function quoteCoverage(claim: QuoteClaim, evidence: VerseEvidence): number {
  const script = claim.script
  const tokens = evidence.tokens.map((token) => normaliseForm(script, token.form))
  return quoteOverlap(tokensForScript(script, claim.quote), tokens)
}
