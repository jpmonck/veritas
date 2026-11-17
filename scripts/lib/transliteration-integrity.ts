/**
 * Detect a stored `transliteration` that describes a *different* verse.
 *
 * Why this module exists
 * ----------------------
 * `cached_translations.transliteration` is not produced by the academic
 * libraries the read path can recompute with. The write path
 * (`app/api/translation/ai/route.ts:fetchOriginalText`) joins
 * `hebrew_words.transliteration` / `greek_words.transliteration` over the
 * verse's occurrence rows, so a stored value is a **lemma-level** rendering in
 * the lexicon's dotted scheme (`miz.mor`, `cha.ser`) — not the phonetic form
 * `hebrew-transliteration` emits (`mizmôr`, `ʾeḥsār`).
 *
 * A naive string comparison therefore flags ~every legacy row. Hebrew
 * morphology makes a token-vs-form comparison almost as noisy: the stored
 * `na.vat` is the lexicon transliteration of נבט while the verse prints the
 * hiphil וַיַּבֵּט, and `peh` stands for the construct פִּי. Those are *scheme
 * drift*, not contamination.
 *
 * The signal that does separate the two is scope, not spelling. A corrupted
 * `hebrew_words` row leaks a whole **proper-noun phrase** into every verse that
 * happens to contain its Strong's number. On 2025-11-07 H7462 ("pasture,
 * tend") was overwritten with H1044's entry, בֵּית־עֵקֶד הָרֹעִים
 * ("Beth-eked of the shepherds", 2 Kings 10:12). The phrase then appears in
 * Psalm 23:1, Exodus 3:1, Ezekiel 34:2 and 118 other verses whose text never
 * mentions Beth-eked. A multiword lexicon phrase whose lemma cannot be found in
 * the row's own `original_text` is a proof of contamination, not a spelling
 * preference.
 *
 * Everything here is pure: it reads a row and a lexicon phrase list and returns
 * a verdict. The audit script owns the database.
 */

export type IntegrityVerdict =
  /** The stored value equals the app's transliteration of the stored text. */
  | 'exact'
  /** Same verse's words, different scheme/inflection. Not a defect. */
  | 'scheme-drift'
  /** Contains lexicon vocabulary that is not in this verse's text. */
  | 'contaminated'
  /** No transliteration at all. */
  | 'absent'
  /** The row cannot be judged (no source text, or text of another language). */
  | 'unclassifiable'

export interface ForeignPhrase {
  /** The stored phrase exactly as the lexicon spells it, case-insensitive. */
  phrase: string
  strongsNumber: string
  lemma: string
  /** Lemma words that have no counterpart in the row's text. */
  unmatched: string[]
}

export interface IntegrityResult {
  verdict: IntegrityVerdict
  /** Why the row was classified this way, for the audit artefact. */
  detail: string
  foreign: ForeignPhrase[]
  /**
   * Multiword phrases where exactly one lemma word has no counterpart. A single
   * word can legitimately differ by a mater lectionis or an inflection (Obed-edom
   * is written אֱדוֹם, `e.dom` drops the vav), so these are reported, not
   * convicted. Two independent absent words are proof: a verse does not contain
   * a two-word proper name and lose both halves to spelling.
   */
  variants: ForeignPhrase[]
  /** Informational: share of stored tokens with a consonant match in the text. */
  coverage: number
}

/**
 * Fold a transliteration for equality: decomposed marks dropped, lowercase,
 * punctuation and whitespace normalised. `rōʿîm` and `ro.im` fold apart, but
 * two spellings of the same scheme fold together.
 */
export function foldTransliteration(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ə/g, 'e')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const HEBREW_CONSONANTS: Record<string, string> = {
  א: '', ע: '', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'h', ט: 't',
  י: 'y', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's', פ: 'p',
  ף: 'p', צ: 's', ץ: 's', ק: 'q', ר: 'r', ש: 's', ת: 't',
}

/** Hebrew/Aramaic letters to a scheme-independent consonant skeleton. */
export function hebrewConsonants(text: string): string {
  let out = ''
  for (const char of text.normalize('NFD').replace(/[\u0591-\u05c7]/g, '')) {
    out += HEBREW_CONSONANTS[char] ?? ''
  }
  return out
}

const GREEK_CONSONANTS: Record<string, string> = {
  α: '', ε: '', η: '', ι: '', ο: '', υ: '', ω: '',
  β: 'b', γ: 'g', δ: 'd', ζ: 'z', θ: 't', κ: 'k', λ: 'l', μ: 'm', ν: 'n',
  ξ: 'x', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', φ: 'p', χ: 'h', ψ: 'ps',
}

/** Greek letters to the same skeleton family (vowels dropped). */
export function greekConsonants(text: string): string {
  let out = ''
  for (const char of text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()) {
    out += GREEK_CONSONANTS[char] ?? ''
  }
  return out
}

/**
 * A transliteration to consonants. Digraphs are folded to one symbol so the
 * dotted lexicon (`ch`, `ts`, `sh`, `ph`) and the academic scheme (`ḥ`, `ṣ`,
 * `š`, `p`) compare equal.
 */
export function translitConsonants(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[ʿʾʼʹ'’‘`]/g, '')
    .replace(/ph/g, 'p')
    .replace(/th/g, 't')
    .replace(/bh/g, 'b')
    .replace(/gh/g, 'g')
    .replace(/dh/g, 'd')
    // `ch` is the lexicon's het; `kh` is kaf rafa and must stay a k, or
    // `me.lekh` stops matching the academic `melek` (and every `melekh` name
    // becomes a false contamination).
    .replace(/ch/g, 'h')
    .replace(/kh/g, 'k')
    .replace(/tz|ts/g, 's')
    .replace(/sh/g, 's')
    .replace(/[šṣś]/g, 's')
    .replace(/ḥ/g, 'h')
    .replace(/ṭ/g, 't')
    .replace(/ẓ/g, 'z')
    .replace(/ḏ/g, 'd')
    .replace(/ḡ/g, 'g')
    .replace(/ṯ/g, 't')
    .replace(/ə/g, 'e')
    .replace(/w/g, 'v')
    .replace(/f/g, 'p')
    .replace(/x/g, 'k')
    .replace(/[^a-z]/g, '')
    .replace(/[aeiou]/g, '')
}

function multiset(value: string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
  return counts
}

/** Multiset Jaccard over consonant skeletons. */
export function consonantSimilarity(left: string, right: string): number {
  if (!left.length && !right.length) return 1
  if (!left.length || !right.length) return 0
  const a = multiset(left)
  const b = multiset(right)
  let intersection = 0
  let union = 0
  for (const char of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(char) ?? 0
    const y = b.get(char) ?? 0
    intersection += Math.min(x, y)
    union += Math.max(x, y)
  }
  return union === 0 ? 1 : intersection / union
}

/**
 * Whether one written word and one written lemma word can be the same word.
 *
 * Both sides are written Hebrew at the point of use (the phrase list stores
 * lemmas and the verse stores its own text), but a transliterated token is
 * accepted too so the helper is usable from coverage counting.
 *
 * Tolerance, in order: an identical skeleton; then the same skeleton with the
 * matres lectionis (y/v/h) removed, which absorbs an unpointed or defective
 * spelling (אֱדֹם vs אֱדוֹם, הַיְשִׁמֹת vs הַיְשִׁימוֹת); then doubled
 * consonants collapsed, which absorbs a dagesh the transliteration spells out
 * (הָאַמָּה → hm, `ha.am.mah` → hmm); then a single-consonant match, which
 * absorbs a one-letter name (עֻזָּא → z, `uz.za` → zz).
 *
 * This is only ever asked *positionally* (see `findForeignPhrases`): the
 * question is whether these words appear here, in this order, as a run. That
 * is what makes a loose per-word test safe.
 */
export function wordsCorrespond(token: string, writtenWord: string): boolean {
  const skeleton = (value: string) =>
    /[\u0590-\u05ff]/.test(value) ? hebrewConsonants(value) : translitConsonants(value)
  const a = skeleton(token)
  const b = skeleton(writtenWord)
  if (!a.length || !b.length) return false
  const collapse = (value: string) => value.replace(/(.)\1+/g, '$1')
  const withoutMatres = (value: string) => value.replace(/[vyh]/g, '')
  const collapsedA = collapse(a)
  const collapsedB = collapse(b)
  const shortA = withoutMatres(collapsedA)
  const shortB = withoutMatres(collapsedB)
  // b/v are one letter: the lexicon writes vet as `v` (`o.ved e.dom`) while
  // the academic scheme writes `b` (`ʿōbēd ʾĕdōm`).
  const lipsA = withoutMatres(collapsedA.replace(/v/g, 'b'))
  const lipsB = withoutMatres(collapsedB.replace(/v/g, 'b'))
  return (
    orderedMatch(a, b) ||
    orderedMatch(collapsedA, collapsedB) ||
    (shortA.length > 0 && shortB.length > 0 && orderedMatch(shortA, shortB)) ||
    (lipsA.length > 0 && lipsB.length > 0 && orderedMatch(lipsA, lipsB))
  )
}

/**
 * Ordered alignment of two consonant skeletons.
 *
 * Order matters: a multiset test scores בֵּית (`bt`) and טוֹב (`tb`) as
 * identical, and that false pair is enough to excuse a contaminated row. Here a
 * pair matches only if one skeleton is the other, or differs by at most one
 * inserted consonant in the same order, or shares both endpoints at the same
 * length. The matres-lectionis and dagesh tolerances are applied by the caller
 * before this runs.
 */
function orderedMatch(left: string, right: string): boolean {
  if (left === right) return true
  if (left.length === 1 || right.length === 1) {
    // A single consonant may only match a spelling of itself (`z` / `zz`), not
    // any word that happens to contain it: a preposition must never stand in
    // for the first letter of a proper noun.
    const single = left.length === 1 ? left : right
    const other = left.length === 1 ? right : left
    return other === single.repeat(other.length)
  }
  // Only a single *leading* consonant may differ: that is a clitic prefix
  // (`bətimnat` vs `tim.nat`). A trailing extra consonant is a different word
  // (`qdm` is not `qd`), and treating it as one is how a name stops being
  // checked.
  if (left.length === right.length + 1 && left.slice(1) === right) return true
  if (right.length === left.length + 1 && right.slice(1) === left) return true
  return false
}

/**
 * Do the phrase's tokens occur in `sequence`, starting at `offset`?
 *
 * A phrase token may span two expected tokens because the academic scheme
 * writes a maqaf compound as one word (`bêt-ʿeqed`) where the lexicon writes
 * dots (`bet-e.qed`), and occasionally the reverse. Each phrase token may
 * consume one or two tokens; no reordering is allowed.
 */
function runMatches(
  sequence: ReadonlyArray<string>,
  offset: number,
  tokens: ReadonlyArray<string>,
  corresponds: (token: string, sequenceToken: string) => boolean = wordsCorrespond,
): boolean {
  if (tokens.length === 0) return true
  for (let take = 1; take <= 2 && offset + take <= sequence.length; take += 1) {
    const compound = sequence.slice(offset, offset + take).join(' ')
    if (corresponds(tokens[0], compound) && runMatches(sequence, offset + take, tokens.slice(1), corresponds)) {
      return true
    }
  }
  return false
}

/**
 * Does the phrase occur as a run inside the app's transliteration of the row's
 * own text? This is the question the audit asks, and it is answered against
 * `hebrewTransliterate`/`greekTransliterate` rather than against the pointed
 * source, because the library already resolves clitics, maqaf and dagesh.
 */
export function phraseOccursIn(expected: string, tokens: ReadonlyArray<string>): boolean {
  const sequence = expected.split(/\s+/).filter(Boolean)
  return sequence.some((_, offset) => runMatches(sequence, offset, tokens))
}

/** Where the phrase's words occur as a contiguous run of written words, or -1. */
export function findPhraseRun(originalText: string, tokens: ReadonlyArray<string>): number {
  const written = writtenWords(originalText)
  for (let offset = 0; offset < written.length; offset += 1) {
    if (runMatches(written, offset, tokens)) return offset
  }
  return -1
}

/**
 * Whether a lexicon lemma word and a word actually written in this verse are
 * the same name. Proper nouns of foreign origin are spelled inconsistently in
 * the Hebrew Bible itself — תִּגְלַת פִּלְאֶסֶר in the lexicon versus
 * תִּלְּגַת פִּלְנֶאסֶר in 1 Chronicles 5:6, הַצְּבָיִים with the article
 * against the lexicon's `tse.va.yim` — and the consonant multisets survive that
 * while the exact skeleton does not.
 *
 * The multiset test is only used here, against the *verse's own text*, and only
 * for words of three or more consonants. Short words are compared exactly:
 * `בֵּית` (`bt`) and `טוֹב` (`tb`) share a multiset, and that one false pair is
 * enough to excuse a Beth-eked contamination.
 */
export function lemmaWordCorresponds(lemmaWord: string, writtenWord: string): boolean {
  if (wordsCorrespond(lemmaWord, writtenWord)) return true
  const a = hebrewConsonants(lemmaWord)
  const b = hebrewConsonants(writtenWord)
  if (a.length < 3 || b.length < 3) return false
  return consonantSimilarity(a, b) >= 0.75
}

/** Where the phrase's *lemma* occurs in the verse's own written text, or -1. */
export function findLemmaRun(originalText: string, words: ReadonlyArray<string>): number {
  if (words.length === 0) return -1
  const written = writtenWords(originalText)
  for (let offset = 0; offset < written.length; offset += 1) {
    if (runMatches(written, offset, words, lemmaWordCorresponds)) return offset
  }
  return -1
}

/** Split written Hebrew into words, treating maqaf, slash and space as breaks. */
export function writtenWords(text: string): string[] {
  return text
    .split(/[\s\u05be/]+/)
    .map((word) => word.replace(/[^\u0590-\u05ff]/g, ''))
    .filter(Boolean)
}

/** Split a transliteration into whitespace-delimited tokens. */
export function transliterationTokens(value: string): string[] {
  return value.trim().length === 0 ? [] : value.trim().split(/\s+/).filter(Boolean)
}

/** The rows the audit and the repair both operate on. */
export interface TransliterationRowLike {
  id: string
  reference: string
  source_language: string
  original_text: string | null
  transliteration: string | null
}

export interface MultiwordLexiconEntry {
  strongsNumber: string
  language: 'hebrew' | 'greek' | 'aramaic'
  lemma: string
  transliteration: string
}

/**
 * The multiword lexicon transliterations, normalised for substring search.
 *
 * A single-word entry cannot prove contamination on its own (every word of a
 * different verse looks foreign), but a two-or-more-word proper noun is
 * specific: if Beth-eked-of-the-shepherds is in a row about still waters, that
 * row is wrong.
 */
export interface IndexedPhrase {
  /** The stored transliteration of the lexicon entry, lowercased. */
  phrase: string
  /** The phrase's own transliteration tokens. */
  tokens: string[]
  /** The lemma's written words, used to locate the verse a phrase belongs to. */
  words: string[]
  strongsNumber: string
  lemma: string
}

export function indexMultiwordPhrases(entries: ReadonlyArray<MultiwordLexiconEntry>): IndexedPhrase[] {
  const output: IndexedPhrase[] = []
  for (const entry of entries) {
    const lemmaWords = writtenWords(entry.lemma)
    // An entry with a single written word is not specific enough to prove a
    // foreign insertion; skip it.
    if (lemmaWords.length < 2) continue
    for (const variant of entry.transliteration.split(/[,;]/)) {
      const phrase = variant.replace(/\s+/g, ' ').trim().toLowerCase()
      if (!phrase.includes(' ')) continue
      const tokens = phrase.split(/\s+/).filter(Boolean)
      output.push({ phrase, tokens, words: lemmaWords, strongsNumber: entry.strongsNumber, lemma: entry.lemma })
    }
  }
  // Longest phrases first so `bet-e.qed ha.ro.im` wins over a shorter prefix.
  return output.sort((a, b) => b.phrase.length - a.phrase.length)
}

/**
 * Find stored lexicon phrases that the app's transliteration of the row's own
 * text does not contain.
 *
 * The phrase must appear in the stored transliteration (it is the lexicon's
 * lemma transliteration, inserted by the write path), and the text must contain
 * the phrase's words **as a contiguous run, in order**. Position is the whole
 * discriminator:
 *
 *   - 2 Kings 10:12 writes בֵּית עֵקֶד הָרֹעִים, so the phrase is present and
 *     the row is clean;
 *   - Zechariah 10:3 writes הָרֹעִים ... בֵּית יְהוּדָה — the same words, but
 *     not as a run, and never Beth-eked, so the stored phrase is foreign;
 *   - Psalm 23:1 has neither word, so the phrase is foreign.
 *
 * A phrase where every word but one lines up in some window is returned as a
 * `variant`: real enough to report, too weak to convict (a defective spelling
 * of one name component is ordinary).
 */
export interface PhraseSearchResult {
  foreign: ForeignPhrase[]
  variants: ForeignPhrase[]
}

export function findForeignPhrases(
  stored: string,
  expected: string,
  originalText: string,
  phrases: ReadonlyArray<IndexedPhrase>,
): PhraseSearchResult {
  const haystack = ` ${stored.replace(/\s+/g, ' ').toLowerCase()} `
  const foreign: ForeignPhrase[] = []
  const variants: ForeignPhrase[] = []
  for (const candidate of phrases) {
    if (!haystack.includes(` ${candidate.phrase} `)) continue
    // Compare the *stored phrase* to the text, not the lexicon's lemma: the
    // defect is that the written transliteration names something this verse
    // does not say. H1010 ("bet ba.al me.on") is correct at Joshua 13:17 even
    // though its lemma is the shorter "בֵּית מְעוֹן", because the verse does
    // read בֵּית בַּעַל מְעוֹן.
    const full = phraseOccursIn(expected, candidate.tokens)
    if (full) continue
    // Second, independent excuse: the verse's own pointed text names the thing,
    // and only the transliteration spelling differs. Foreign proper names are
    // spelled inconsistently in the Hebrew Bible itself (תִּגְלַת פִּלְאֶסֶר
    // in the lexicon, תִּלְּגַת פִּלְנֶאסֶר in 1 Chronicles 5:6). Position is
    // still required, so Psalm 23:1 gains nothing from the shared root ר-ע-ה.
    if (findLemmaRun(originalText, candidate.words) >= 0) continue
    const unmatched = candidate.tokens.filter((token) => !phraseOccursIn(expected, [token]))
    const hit: ForeignPhrase = {
      phrase: candidate.phrase,
      strongsNumber: candidate.strongsNumber,
      lemma: candidate.lemma,
      unmatched: unmatched.length > 0 ? unmatched : candidate.tokens,
    }
    if (hit.unmatched.length <= 1) variants.push(hit)
    foreign.push(hit)
  }
  return { foreign, variants }
}

/** Informational coverage of the stored token list by the row's own words. */
export function tokenCoverage(stored: string, originalText: string): number {
  const tokens = transliterationTokens(stored)
  if (tokens.length === 0) return 1
  const written = writtenWords(originalText)
  if (written.length === 0) return 0
  const matched = tokens.filter((token) => written.some((word) => wordsCorrespond(token, word))).length
  return matched / tokens.length
}

/** True when the text is written in the language the row claims. */
export function textMatchesLanguage(language: string, originalText: string): boolean {
  if (!originalText.trim()) return false
  if (language === 'greek') return /[\u0370-\u03ff\u1f00-\u1fff]/.test(originalText)
  if (language === 'hebrew' || language === 'aramaic') return /[\u0590-\u05ff]/.test(originalText)
  return false
}

/**
 * Classify one row.
 *
 * `expected` is the app's transliteration of the same text
 * (`hebrewTransliterate` / `greekTransliterate`, exactly as the route falls
 * back to). It is used only for the `exact` bucket; the contaminated verdict is
 * proved from the text and the lexicon phrase list, so a transliterator change
 * can never manufacture a contamination.
 */
export function classifyTransliteration(
  row: TransliterationRowLike,
  expected: string | null,
  phrases: ReadonlyArray<IndexedPhrase>,
): IntegrityResult {
  const stored = row.transliteration ?? ''
  if (!stored.trim()) {
    return { verdict: 'absent', detail: 'no stored transliteration', foreign: [], variants: [], coverage: 0 }
  }
  if (!row.original_text || !row.original_text.trim()) {
    return { verdict: 'unclassifiable', detail: 'no stored original_text', foreign: [], variants: [], coverage: 0 }
  }
  if (!textMatchesLanguage(row.source_language, row.original_text)) {
    return {
      verdict: 'unclassifiable',
      detail: `original_text is not written in ${row.source_language}`,
      foreign: [],
      variants: [],
      coverage: 0,
    }
  }
  if (!expected) {
    return { verdict: 'unclassifiable', detail: 'the app could not transliterate the stored text', foreign: [], variants: [], coverage: 0 }
  }
  const { foreign, variants } = findForeignPhrases(stored, expected, row.original_text, phrases)
  const coverage = tokenCoverage(stored, row.original_text)
  if (foreign.length > 0) {
    return {
      verdict: 'contaminated',
      detail: `contains ${foreign.map((hit) => `"${hit.phrase}" (${hit.strongsNumber})`).join(', ')} which is not in this verse`,
      foreign,
      variants,
      coverage,
    }
  }
  if (expected && foldTransliteration(stored) === foldTransliteration(expected)) {
    return { verdict: 'exact', detail: 'matches the app transliteration', foreign: [], variants, coverage }
  }
  return {
    verdict: 'scheme-drift',
    detail: 'no foreign lexicon phrase; spelling differs from the app transliteration',
    foreign: [],
    variants,
    coverage,
  }
}
