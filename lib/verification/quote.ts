/**
 * Original-language quotation analysis.
 *
 * `scripts/lib/fidelity-audit.ts` already holds the accumulated judgement about
 * a faithful quotation: normalise both sides, require the quote to be a
 * contiguous run in the cited text, and only when that fails look for an
 * in-order subsequence so the diagnostic can name the word that was dropped.
 * Its matcher is ~30 lines, but importing it drags in `scripts/lib/scripture-text.ts`
 * (which imports `node:fs` and the TAGNT parser) and the WLC loader — a build
 * time dependency a request path must not acquire. The primitive is therefore
 * restated here, and `tests/verification/claims.test.ts` asserts it agrees with
 * the audit's own `matchRuns`/`contiguousOffset` on generated cases, so the two
 * cannot drift silently.
 *
 * `normalizeGreek`/`normalizeHebrew`/`tokensFor` ARE imported from
 * `scripts/lib/scripture-normalize.ts`: that module has no imports at all and
 * is the single definition of surface identity the corpora and the app share.
 * Forking it is what the design forbids.
 */
import {
  greekTokens,
  hebrewTokens,
  normalizeGreek,
  normalizeHebrew,
} from '@/scripts/lib/scripture-normalize'

import type { Language } from './types'

export type Script = 'greek' | 'hebrew'

export function scriptForLanguage(language: Language): Script {
  return language === 'greek' ? 'greek' : 'hebrew'
}

export function tokensForScript(script: Script, text: string): string[] {
  return script === 'greek' ? greekTokens(text) : hebrewTokens(text)
}

function normaliseForScript(script: Script, text: string): string {
  return script === 'greek' ? normalizeGreek(text) : normalizeHebrew(text)
}

export function formsMatch(script: Script, a: string, b: string): boolean {
  const left = normaliseForScript(script, a)
  const right = normaliseForScript(script, b)
  return left.length > 0 && left === right
}

const GREEK_LETTER = /\p{Script=Greek}/u
const HEBREW_LETTER = /\p{Script=Hebrew}/u
const COMBINING = /\p{M}/u
/** Punctuation that may sit inside an original-language quotation. */
const INNER_PUNCTUATION = /['’‘.,;:·\u05BE]/

function isScriptLetter(char: string): boolean {
  return GREEK_LETTER.test(char) || HEBREW_LETTER.test(char)
}

export interface ScriptSpan {
  start: number
  end: number
  script: Script
  text: string
}

/**
 * Every run of original-language text in a prose field.
 *
 * A run may contain spaces (a phrase) and the punctuation a quotation carries
 * (`ἀλλ’`, `λόγος,`), but stops at Latin letters, digits or brackets so that
 * "λόγος (G3056) means word" yields exactly one span. The span offsets let the
 * severity pass remove the quote the verifier contradicted without rewriting
 * the rest of the sentence.
 */
export function scriptSpans(text: string): ScriptSpan[] {
  const spans: ScriptSpan[] = []
  let index = 0
  while (index < text.length) {
    if (!isScriptLetter(text[index])) {
      index += 1
      continue
    }
    const start = index
    let lastLetter = index
    let greek = 0
    let hebrew = 0
    while (index < text.length) {
      const char = text[index]
      if (isScriptLetter(char)) {
        if (GREEK_LETTER.test(char)) greek += 1
        else hebrew += 1
        lastLetter = index
        index += 1
        continue
      }
      if (COMBINING.test(char)) {
        // A combining mark belongs to the letter it follows, so it extends the
        // span even though it is not itself a letter.
        lastLetter = index
        index += 1
        continue
      }
      if (/\s/.test(char) || INNER_PUNCTUATION.test(char)) {
        index += 1
        continue
      }
      break
    }
    const script: Script = greek >= hebrew ? 'greek' : 'hebrew'
    // `lastLetter` trims trailing spaces and punctuation, which the extension
    // loop above admitted while looking ahead for the next letter.
    const raw = text.slice(start, lastLetter + 1)
    // Trailing punctuation inside `lastLetter` cannot happen (only letters set
    // it), so `raw` ends on a letter or combining mark.
    spans.push({ start, end: lastLetter + 1, script, text: raw })
  }
  return spans
}

/** Dominant original-language script in a string, or null when there is none. */
export function detectScript(text: string): Script | null {
  const spans = scriptSpans(text)
  if (!spans.length) return null
  let greek = 0
  let hebrew = 0
  for (const span of spans) {
    if (span.script === 'greek') greek += 1
    else hebrew += 1
  }
  return greek >= hebrew ? 'greek' : 'hebrew'
}

/** Split at an explicit ellipsis; each run must still be contiguous and in order. */
export function splitRuns(script: Script, quote: string): string[][] {
  return quote
    .split(/…|\.\.\./)
    .map((run) => tokensForScript(script, run))
    .filter((run) => run.length > 0)
}

function indexOfRun(haystack: string[], needle: string[], from: number): number | null {
  for (let start = from; start + needle.length <= haystack.length; start += 1) {
    let ok = true
    for (let i = 0; i < needle.length; i += 1) {
      if (haystack[start + i] !== needle[i]) {
        ok = false
        break
      }
    }
    if (ok) return start
  }
  return null
}

/** First offset at which `needle` occurs contiguously in `hay`. */
export function contiguousOffset(haystack: string[], needle: string[]): number | null {
  if (!needle.length) return null
  return indexOfRun(haystack, needle, 0)
}

/** Offset of the first run when every run is contiguous and in order. */
export function matchRuns(haystack: string[], runs: string[][]): number | null {
  let from = 0
  let first: number | null = null
  for (const run of runs) {
    const found = indexOfRun(haystack, run, from)
    if (found === null) return null
    if (first === null) first = found
    from = found + run.length
  }
  return first
}

/**
 * Fewest words skipped inside an in-order match, and the words themselves.
 * This is the diagnostic that distinguishes "the model dropped ὁ" from "this
 * quotation is from somewhere else".
 */
export function minimalInteriorGaps(
  haystack: string[],
  needle: string[],
): { index: number; dropped: string[] } | null {
  if (!needle.length) return null
  let best: { index: number; dropped: string[] } | null = null
  for (let start = 0; start < haystack.length; start += 1) {
    if (haystack[start] !== needle[0]) continue
    let matched = 1
    let last = start
    for (let i = start + 1; i < haystack.length && matched < needle.length; i += 1) {
      if (haystack[i] === needle[matched]) {
        matched += 1
        last = i
      }
    }
    if (matched < needle.length) continue
    const dropped: string[] = []
    let cursor = 1
    for (let i = start + 1; i <= last; i += 1) {
      if (cursor < needle.length && haystack[i] === needle[cursor]) cursor += 1
      else dropped.push(haystack[i])
    }
    if (!best || dropped.length < best.dropped.length) best = { index: start, dropped }
  }
  return best
}

export type QuoteStatus = 'contiguous' | 'dropped' | 'scrambled' | 'outside' | 'no-tokens'

export interface QuoteAnalysis {
  status: QuoteStatus
  /** Interior source words the quote skipped, in source order. */
  dropped: string[]
  /** Quote tokens absent from the verse. */
  missing: string[]
  offset?: number
}

/**
 * Classify a quote against one verse's normalised token stream.
 *
 * `scrambled` means every quoted word occurs in the verse but not as a run, so
 * the words were quoted out of order; that is a contradiction too. `outside`
 * means at least one quoted word is absent, which is the only status that could
 * be a legitimate quotation of a different passage.
 */
export function analyseQuote(quote: string, script: Script, verseTokens: string[]): QuoteAnalysis {
  const runs = splitRuns(script, quote)
  const tokens = runs.flat()
  if (!tokens.length) return { status: 'no-tokens', dropped: [], missing: [] }
  const offset = matchRuns(verseTokens, runs)
  if (offset !== null) return { status: 'contiguous', dropped: [], missing: [], offset }
  if (runs.length === 1) {
    const gaps = minimalInteriorGaps(verseTokens, tokens)
    if (gaps) return { status: 'dropped', dropped: gaps.dropped, missing: [], offset: gaps.index }
  }
  const present = new Set(verseTokens)
  const missing = [...new Set(tokens)].filter((token) => !present.has(token))
  if (!missing.length) return { status: 'scrambled', dropped: [], missing: [] }
  return { status: 'outside', dropped: [], missing }
}

/** Quote tokens present in the verse as an in-order subsequence. */
export function quoteOverlap(quoteTokens: string[], verseTokens: string[]): number {
  if (!quoteTokens.length) return 0
  const present = new Set(verseTokens)
  return quoteTokens.filter((token) => present.has(token)).length / quoteTokens.length
}

export interface MultisetContainment {
  /**
   * Quote tokens the verse does not carry, with how many copies are missing.
   * Empty means the quotation is a sub-multiset of the verse — every word it
   * printed occurs at least as many times as it printed it.
   */
  missing: Array<{ token: string; missing: number }>
  /** True when the quoted words are a permutation rather than the verse order. */
  reordered: boolean
}

/**
 * `aiv-12`. Whether a quotation is a sub-multiset of the verse.
 *
 * A paraphrase or a reordered quotation asserts the same words, not the same
 * word order: "ἦν λυπούμενος" reverses the verse's order, and
 * "τὰ ἐπὶ τοῖς οὐρανοῖς καὶ τὰ ἐπὶ τῆς γῆς" drops the verse's `τε`. Counting
 * tokens answers exactly that question and nothing wider.
 *
 * Counts, not membership: a quotation that prints a word twice when the verse
 * prints it once is not a re-presentation of the verse, so it fails. And a
 * single absent word fails the whole claim — Ephesians 3:20's list is rejected
 * by `ἐκ` alone, which is the property this check must not lose.
 */
export function multisetContainment(quoteTokens: string[], verseTokens: string[]): MultisetContainment {
  const verseCounts = new Map<string, number>()
  for (const token of verseTokens) verseCounts.set(token, (verseCounts.get(token) ?? 0) + 1)
  const quoteCounts = new Map<string, number>()
  for (const token of quoteTokens) quoteCounts.set(token, (quoteCounts.get(token) ?? 0) + 1)
  const missing: Array<{ token: string; missing: number }> = []
  for (const [token, count] of quoteCounts) {
    const available = verseCounts.get(token) ?? 0
    if (count > available) missing.push({ token, missing: count - available })
  }
  if (missing.length) return { missing, reordered: false }
  // Order is the only thing left to judge: a run in place is verbatim.
  let cursor = 0
  let reordered = false
  for (const token of quoteTokens) {
    const at = verseTokens.indexOf(token, cursor)
    if (at === -1) {
      reordered = true
      break
    }
    cursor = at + 1
  }
  return { missing: [], reordered }
}

/**
 * Identity fallback for a form the occurrence row stores with its clitics.
 *
 * The WLC/morphhb `form` is a whole written word, not a lexeme: Isaiah 53:5
 * stores `מִ/פְּשָׁעֵ֔/נוּ` while the model names `פְּשָׁעֵינוּ`, the noun with
 * its suffix and a mater lectionis. Exact normalisation cannot equate them, but
 * a Hebrew/Aramaic consonantal skeleton (dropping י/ו/ה, which double as vowels)
 * can see that one contains the other. This is used ONLY to withhold a
 * contradiction — a weak match returns `unresolved`, never `supported` — so a
 * suffix or prefix can no longer cause a correct word study to be deleted.
 * Greek has no such clitic writing, so it compares segments exactly.
 */
export function weakSegmentMatch(script: Script, form: string, verseForms: string[]): string | null {
  const target = normaliseForScript(script, form)
  // `aiv-15`. An exact match was tested only after the length floors below, so
  // a short Hebrew form could never reach it: 2 Kings 12:2's הוֹרָה is carried
  // by the verse's הוֹרָ֔/הוּ, and Nahum 2:7's הֻצַּב by הַ/צַּ֖ב, and both were
  // skipped by "the target is under three characters". Exactness is not a
  // weaker test than a skeleton — it is the strongest one — so it is asked
  // first, for every length.
  for (const verseForm of verseForms) {
    const joined = normaliseForScript(script, verseForm.split('/').join(''))
    if (joined === target) return verseForm
    for (const segment of verseForm.split('/')) {
      if (normaliseForScript(script, segment) === target) return verseForm
    }
  }
  if (target.length < 3) return null
  const skeleton = (value: string): string => {
    const normalized = normaliseForScript(script, value)
    return script === 'hebrew' ? normalized.replace(/[יהו]/g, '') : normalized
  }
  const targetSkeleton = skeleton(form)
  if (targetSkeleton.length < 3) return null
  // `aiv-14`. The plural endings are morphology, not identity: the corpus files
  // מִשְׁבָּרִים under the same word as the verse's מִשְׁבָּרֶיךָ, and the
  // skeleton comparison cannot see it because the endings differ (…ים / …יך).
  const bare = (value: string): string => value.replace(/(?:ים|ות)$/u, '')
  for (const verseForm of verseForms) {
    // The occurrence rows split a written word at its morpheme boundaries
    // (`וּ/תְנֵ֥/ם`, `אֵמֶ֣י/ךָ`), so the final radical can sit in its own
    // segment. Test the whole word first, then the segments: a suffix split
    // off is still part of the word the verse writes.
    const joined = normaliseForScript(script, verseForm.split('/').join(''))
    if (joined === target) return verseForm
    if (script !== 'greek') {
      const joinedSkeleton = skeleton(verseForm.split('/').join(''))
      if (
        joinedSkeleton.length >= 3 &&
        (joinedSkeleton.includes(targetSkeleton) || targetSkeleton.includes(joinedSkeleton))
      ) {
        return verseForm
      }
      // Plural endings differ while the word does not (…ים for …יך): compare the
      // skeletons with the endings removed, and only when both are still long
      // enough to carry identity.
      const bareTarget = bare(targetSkeleton)
      const bareJoined = bare(joinedSkeleton)
      if (
        bareTarget.length >= 3 &&
        bareJoined.length >= 3 &&
        (bareJoined.includes(bareTarget) || bareTarget.includes(bareJoined))
      ) {
        return verseForm
      }
    }
    for (const segment of verseForm.split('/')) {
      const normalized = normaliseForScript(script, segment)
      if (normalized === target) return verseForm
      if (script === 'greek') continue
      const candidate = skeleton(segment)
      if (candidate.length < 3) continue
      // A prefix or suffix on the source word means one skeleton contains the
      // other; both directions occur (`פשענו` in `מפשענו`, `עונתנ` in `עונתנו`).
      if (candidate.includes(targetSkeleton) || targetSkeleton.includes(candidate)) return verseForm
    }
  }
  return null
}

/* -------------------------------------------------------------------------- */
/* `aiv-15`: elision and normalised word order in a phrase claim              */
/* -------------------------------------------------------------------------- */

/**
 * The Greek words a phrase may leave out without changing what it asserts.
 *
 * This is deliberately a closed list and deliberately short. A quotation that
 * prints its own content words and drops only a postpositive particle
 * (`δέ`, `γάρ`, `οὖν`, `τε`, `μέν`), a copula (`ἐστίν`), an article, or a
 * pronoun is still quoting the verse — "τῇ δεξιᾷ τοῦ θεοῦ" for Acts 2:33's
 * "τῇ δεξιᾷ οὖν τοῦ θεοῦ", "ὁ υἱὸς τοῦ ἀνθρώπου" for Luke 9:58's "ὁ δὲ υἱός…".
 * Those words carry no referential content of their own here, and their loss
 * says nothing about whether the model read the verse correctly.
 *
 * `ἐκ` is NOT in the set, and neither is any other preposition. Ephesians
 * 3:20's "ὑπὲρ πάντα … ἐκ ποιῆσαι" fails because `ἐκ` is absent from the verse,
 * and it must keep failing: a preposition contributes the relation the phrase
 * asserts. Nor is any content word, however short.
 */
const ELIDABLE_GREEK = new Set([
  // Postpositive particles and the plain connective.
  'δε',
  'γαρ',
  'ουν',
  'τε',
  'μεν',
  'γε',
  'δη',
  'αρα',
  'και',
  // Copulas.
  'εστιν',
  'εστι',
  'εισιν',
  'εισι',
  // Articles.
  'ο',
  'η',
  'το',
  'οι',
  'αι',
  'τα',
  'του',
  'της',
  'τω',
  'τη',
  'τον',
  'την',
  'τους',
  'τας',
  'τοις',
  'ταις',
  'των',
  // Pronouns, including the possessive and reflexive forms.
  'εγω',
  'εμου',
  'μου',
  'μοι',
  'με',
  'ημεις',
  'ημων',
  'ημιν',
  'ημας',
  'συ',
  'σου',
  'σοι',
  'σε',
  'υμεις',
  'υμων',
  'υμιν',
  'υμας',
  'αυτος',
  'αυτου',
  'αυτω',
  'αυτον',
  'αυτη',
  'αυτης',
  'αυτην',
  'αυτο',
  'αυτοι',
  'αυται',
  'αυτων',
  'αυτοις',
  'αυταις',
  'αυτους',
  'αυτας',
  'εαυτου',
  'εαυτω',
  'εαυτον',
  'εαυτων',
  'εαυτοις',
  'εαυτους',
  'ουτος',
  'τουτο',
  'τουτω',
  'τουτων',
  'ταυτα',
  'ταυτην',
  'ουτοι',
])

/** Is this normalised Greek token one the elision rule may pass over? */
export function isElidableGreek(token: string): boolean {
  return ELIDABLE_GREEK.has(token)
}

/**
 * `aiv-15`. Is a dropped-word gap made only of elidable words?
 *
 * `analyseQuote` reports an in-order match that skipped verse words. When every
 * skipped word is in `ELIDABLE_GREEK` the quotation is the verse's own phrase
 * minus a particle or copula, which is not a false quotation; the caller grades
 * it `unresolved` rather than `contradicted`. A single non-elidable skipped word
 * (Matthew 8:17's `ἔτι`, Hosea 1:11's `יהודה ובני`) fails the test and the
 * contradiction stands.
 */
export function elisionOnlyGaps(dropped: string[], script: Script): boolean {
  if (script !== 'greek') return false
  if (!dropped.length) return false
  return dropped.every((token) => isElidableGreek(token))
}

/**
 * `aiv-15`. The verse window a reordered quotation is a permutation of, when the
 * only words outside the quotation are elidable.
 *
 * John 8:7 quotes "τὸν λίθον βαλέτω" where the verse writes "τὸν βαλέτω λίθον";
 * Acts 27:37 quotes "πᾶσαι αἱ ψυχαί" for "αἱ πᾶσαι ψυχαί". Every word printed is
 * the verse's own and nothing non-elidable sits between them, so the words were
 * reordered, not invented. Returns the window's non-quoted tokens (for the
 * evidence line) or null. Greek only: Hebrew word order carries meaning the
 * Greek article-and-particle frame does not, and the corpus's Hebrew quotations
 * are checked by the citation-form rule instead.
 */
export function reorderedOverElisions(
  quoteTokens: string[],
  verseTokens: string[],
  script: Script,
): string[] | null {
  if (script !== 'greek' || !quoteTokens.length) return null
  const need = new Map<string, number>()
  for (const token of quoteTokens) need.set(token, (need.get(token) ?? 0) + 1)
  for (let start = 0; start < verseTokens.length; start += 1) {
    const seen = new Map<string, number>()
    const extras: string[] = []
    for (let end = start; end < verseTokens.length; end += 1) {
      const token = verseTokens[end]
      const wanted = need.get(token) ?? 0
      if ((seen.get(token) ?? 0) < wanted) {
        seen.set(token, (seen.get(token) ?? 0) + 1)
      } else {
        // Anything beyond the quotation's own count sits between its words; a
        // non-elidable word there breaks the window open and no longer window
        // from this start can close it.
        if (!isElidableGreek(token)) break
        extras.push(token)
      }
      let complete = true
      for (const [neededToken, count] of need) {
        if ((seen.get(neededToken) ?? 0) < count) {
          complete = false
          break
        }
      }
      if (complete) return extras
    }
  }
  return null
}
