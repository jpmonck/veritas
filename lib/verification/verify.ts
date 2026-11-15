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

import type {
  CitationClaim,
  Claim,
  ClaimResult,
  DisplayClaim,
  Language,
  LexicalClaim,
  MorphologyClaim,
  Oracle,
  QuoteClaim,
  SenseClaim,
  VerseEvidence,
  VerseToken,
} from './types'
import { constructionsForMorph, describeMorph } from './morphology'
import { transliterateForm, transliterationKey } from './transliterate'
import {
  analyseQuote,
  detectScript,
  formsMatch,
  quoteOverlap,
  scriptForLanguage,
  tokensForScript,
  weakSegmentMatch,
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

function strongsBase(value: string | null | undefined): string {
  const normalised = normaliseStrongs(value ?? '')
  const match = normalised.match(/^([GHA])(\d+)/)
  return match ? `${match[1]}${Number(match[2])}` : normalised
}

export class ClaimVerifier {
  private readonly current: CurrentVerse | null
  private readonly supplied: Set<string>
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
          return {
            claim,
            verdict: 'contradicted',
            check: 'sound',
            oracle: 'occurrences',
            action: 'strip',
            evidence: `quotation belongs to ${this.options.reference}, not ${claim.ref}`,
          }
        }
      }
      if (analysis.status === 'dropped' || analysis.status === 'scrambled') {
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
      evidence: `quotation is not in ${claim.ref}; it may belong to an uncited passage`,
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
    if (asserted && candidates.includes(asserted)) {
      return {
        claim,
        verdict: 'supported',
        check: 'weak',
        oracle: isCurrent || this.isSupplied(parts.book, parts.chapter, parts.verse) ? 'supplied' : 'lexicon',
        action: 'keep',
        evidence: `${claim.transliteration} matches the indexed transliteration of ${form} (${candidates.join(', ')})`,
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
    const matches = this.tokensFor(evidence, script, claim.form)
    if (!matches.length) {
      return {
        claim,
        verdict: 'unresolved',
        check: 'weak',
        oracle: 'occurrences',
        action: 'keep',
        evidence: `${claim.form} is not in ${claim.verse}; the grammar note cannot be attributed`,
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
        evidence: `no parsing stored for ${claim.form}`,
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
        evidence: `${claim.form} is parsed ${morphs.map((morph) => describeMorph(language, morph)).join('; ')}`,
      }
    }
    return {
      claim,
      verdict: 'contradicted',
      check: 'weak',
      oracle: 'occurrences',
      action: 'annotate',
      evidence: `${claim.form} is parsed ${morphs.map((morph) => describeMorph(language, morph)).join('; ')}, not ${claim.assertedLabel}`,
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
