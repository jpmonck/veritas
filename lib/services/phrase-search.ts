/**
 * Multi-word phrase search over the biblical corpus.
 *
 * What "phrase" means here
 * ------------------------
 * A phrase is a sequence of **consecutive tokens** in `hebrew_occurrences` /
 * `greek_occurrences`, in the order the reader wrote them. Nothing in this file
 * maps a name to a verse. The only inputs to the database are Strong's-number
 * candidate lists and token positions; if the corpus does not write the two
 * words next to each other, there is no result. That is why `rosh hashanah`
 * returns nothing as a festival name: the Tanakh does not contain the phrase in
 * that sense, and this module refuses to manufacture one.
 *
 * The three cases this design has to keep apart
 * ---------------------------------------------
 *   `el shaddai`      אֵל שַׁדַּי is a real Tanakh phrase (Gen 17:1 and ten more
 *                     places, counting the homographic preposition אֶל, which
 *                     the pointed form on each line shows). Adjacency finds it.
 *   `yom kippur`      The NAME is rabbinic. The text writes the same noun, with
 *                     the article fused into the token (`הַ/כִּפֻּרִים`). The
 *                     reader who types `yom hakippurim` names the article, and
 *                     the stored morphology has to confirm it (Lev 23:27,
 *                     25:9 — not 23:28, which has no article). The reader who
 *                     types `yom kippur` gets all three and is told what the
 *                     text writes.
 *   `rosh hashanah`   The name never occurs in the Tanakh. The two words do
 *                     stand next to each other once (Ezek 40:1, בְּרֹאשׁ
 *                     הַשָּׁנָה "at the beginning of the year"), which is an
 *                     ordinary calendar phrase, not the festival. The result is
 *                     zero verses, and the explanation says exactly that while
 *                     naming the terms the Tanakh does use — those terms are
 *                     themselves run through the same adjacency engine, so any
 *                     verse they cite is a verse the corpus confirms.
 *
 * What was reused
 * ---------------
 *   · `foldTransliteration`, `hebrewSpellingAliasKey(s)`,
 *     `hebrewCoreAliasKeys`, `hebrewPluralSpellings`, `matchPrefixChains` and
 *     the H9000 inventory from `lib/services/transliteration-match.ts` — the
 *     same folds, aliases and bound-prefix readings single-word search uses. No
 *     parallel folding was written.
 *   · `greekInflectedSpellings` from `lib/services/greek-inflection.ts` for the
 *     documented Greek case endings (`logou` → G3056).
 *   · `rankLexiconEntry` / `locateGlossMatch` / `glossTier` from
 *     `lib/services/lexicon-ranking.ts` for English gloss words, so a gloss
 *     component is placed in the same band a single-word search would place it.
 *   · `cleanLexiconQuery` and the cached catalogue from
 *     `lib/services/lexicon-catalog.ts`.
 *   · `hebrewStoredVerseCitation` (round 6) and its Greek counterpart
 *     `greekStoredVerseCitation` for every citation. A hit whose citation the
 *     versification table cannot confirm is dropped, never relabelled with the
 *     stored coordinate.
 *
 * Adjacency rule
 * --------------
 * Gap 0, strict order. See `supabase/migrations/20261115140000_phrase_search.sql`
 * for why: a phrase with a hole is a different claim, and the app has no way to
 * tell a reader that the words it just showed are not the phrase they typed.
 * Fused material (the article, a preposition, the conjunction) is allowed to sit
 * INSIDE a token, because that is how Hebrew writes it; it is not a gap between
 * tokens.
 */

import { BIBLE_BOOKS } from '@/lib/constants/books'
import { greekInflectedSpellings } from '@/lib/services/greek-inflection'
import { greekStoredVerseCitation } from '@/lib/services/greek-citation'
import { hebrewStoredVerseCitation } from '@/lib/services/hebrew-citation'
import {
  attestationCount,
  formOwnersFor,
  loadCorpusAttestation,
  splitAttested,
  type CorpusAttestation,
} from '@/lib/services/corpus-attestation'
import {
  cleanLexiconQuery,
  getLexiconCorpusClient,
  loadCatalogForPhrase,
} from '@/lib/services/lexicon-catalog'
import { glossTier, locateGlossMatch, LEXICON_RANK, strongsNumberQuery } from '@/lib/services/lexicon-ranking'
import {
  foldTransliteration,
  hebrewCoreAliasKeys,
  hebrewPluralSpellings,
  hebrewSpellingAliasKey,
  matchPrefixChains,
} from '@/lib/services/transliteration-match'

export type PhraseLanguage = 'hebrew' | 'greek'
export type PhraseScript = 'latin' | 'hebrew' | 'greek'

/** A phrase longer than this is truncated; adjacency over six words is already rare. */
export const MAX_PHRASE_COMPONENTS = 6
/** Candidate numbers kept per component. Adjacency filters the rest. */
const MAX_CANDIDATES = 12
/** Verses shown on one page. */
export const PHRASE_PAGE_SIZE = 20
/** Tokens of verse reading shown either side of the phrase. */
const CONTEXT_RADIUS = 4

const HEBREW_SCRIPT = /[\u0590-\u05FF]/
const GREEK_SCRIPT = /[\u0370-\u03FF\u1F00-\u1FFF]/
/** A bound prefix (H9001–H9009) is never a token's lexical core. */
const BOUND_PREFIX_NUMBER = /^[HA]9\d{3}$/

/* ---------------------------------------------------------------------------
 * English function words the biblical text does not write as separate tokens
 * ------------------------------------------------------------------------- */

export type EnglishParticleKind = 'article' | 'conjunction' | 'preposition' | 'copula' | 'possessive'

/**
 * Only the classes Hebrew fuses: the article (`הַ/כִּפֻּרִים`), the conjunction
 * (`וְ/אֵל`), the prepositions (`בְּ/אֵל`), and the two things a Hebrew clause
 * encodes without a word of its own — the copula and the possessive pronoun
 * (which is a suffix on the noun). Negations and modals are deliberately absent:
 * Hebrew writes לֹא and אַל as their own tokens, so dropping `not` would change
 * the claim.
 *
 * A token is only dropped when the query is recognised as English (see
 * `planPhrase`): a Latin word that resolves as a transliteration or a Greek
 * spelling is never treated as a particle.
 */
export const ENGLISH_PARTICLES: Readonly<Record<string, EnglishParticleKind>> = {
  the: 'article',
  a: 'article',
  an: 'article',
  and: 'conjunction',
  of: 'preposition',
  in: 'preposition',
  on: 'preposition',
  at: 'preposition',
  to: 'preposition',
  for: 'preposition',
  with: 'preposition',
  by: 'preposition',
  from: 'preposition',
  as: 'preposition',
  into: 'preposition',
  upon: 'preposition',
  through: 'preposition',
  is: 'copula',
  are: 'copula',
  was: 'copula',
  were: 'copula',
  am: 'copula',
  be: 'copula',
  been: 'copula',
  being: 'copula',
  my: 'possessive',
  your: 'possessive',
  his: 'possessive',
  her: 'possessive',
  its: 'possessive',
  our: 'possessive',
  their: 'possessive',
  thy: 'possessive',
  thine: 'possessive',
  mine: 'possessive',
  yours: 'possessive',
}

/* ---------------------------------------------------------------------------
 * Names later tradition gave to things the Tanakh does not name
 * ------------------------------------------------------------------------- */

/**
 * An editorial note, never a verse mapping.
 *
 * `keys` are folded phrase keys (`foldTransliteration` of the whole query), so
 * every spelling of the name reaches the same note. `tanakhTerms` holds the
 * phrases the Tanakh actually uses; those are searched through the ordinary
 * phrase engine and only verses it confirms are shown. No verse reference is
 * stored in this table — if the corpus does not contain the term, no verse is
 * cited.
 */
export interface TraditionTerm {
  phrase: string
  hebrew: string
  gloss: string
}

export interface TraditionName {
  keys: readonly string[]
  label: string
  /**
   * `not-in-tanakh` — the phrase is absent from the Tanakh in this sense, so the
   * result is zero and the note explains why.
   * `written-with-article` — the text writes the same phrase, fused with the
   * article; matches are shown and the note says what the text writes.
   */
  status: 'not-in-tanakh' | 'written-with-article'
  note: string
  /** How the text writes the same phrase, when it does. */
  writtenAs?: TraditionTerm
  /** A genuinely different phrase the Tanakh uses for the same thing. */
  tanakhTerms?: readonly TraditionTerm[]
}

export const TRADITION_NAMES: readonly TraditionName[] = [
  {
    keys: ['roshhashanah', 'roshhashana', 'roshhashannah', 'roshhashono'],
    label: 'Rosh Hashanah',
    status: 'not-in-tanakh',
    note:
      'Rosh Hashanah is the name the festival carries in later Jewish tradition. The Tanakh never uses it. ' +
      'The day is called יוֹם תְּרוּעָה, “a day of blowing” (Numbers 29:1), and זִכְרוֹן תְּרוּעָה, ' +
      '“a memorial of blowing” (Leviticus 23:24). The two words רֹאשׁ and הַשָּׁנָה do stand next to each other ' +
      'once, at Ezekiel 40:1, as an ordinary calendar phrase meaning “at the beginning of the year” — not the festival.',
    tanakhTerms: [
      { phrase: 'yom teruah', hebrew: 'יוֹם תְּרוּעָה', gloss: 'a day of blowing' },
      { phrase: 'zikhron teruah', hebrew: 'זִכְרוֹן תְּרוּעָה', gloss: 'a memorial of blowing' },
    ],
  },
  {
    keys: ['yomkippur', 'yomkippurim', 'yomhakippurim', 'yomhakippur'],
    label: 'Yom Kippur',
    status: 'written-with-article',
    note:
      'Yom Kippur is the festival’s name in later Jewish tradition. The text writes the same noun, ' +
      'with the definite article fused into the word: יוֹם הַכִּפֻּרִים, “the day of atonement”.',
    writtenAs: {
      phrase: 'yom hakippurim',
      hebrew: 'יוֹם הַכִּפֻּרִים',
      gloss: 'the day of atonement',
    },
  },
]

export function traditionNameFor(query: string): TraditionName | null {
  const key = foldTransliteration(query)
  if (!key) return null
  return TRADITION_NAMES.find((name) => name.keys.includes(key)) ?? null
}

/* ---------------------------------------------------------------------------
 * Parsing
 * ------------------------------------------------------------------------- */

export interface ParsedPhraseToken {
  /** The word as the reader wrote it, after `cleanLexiconQuery`. */
  raw: string
  /** The word without a written article, which becomes `article`. */
  core: string
  script: PhraseScript
  /** Folded Latin key; empty for original-script input. */
  key: string
  /** The reader wrote the definite article on this token. */
  article: boolean
  /** Set when the word is an English function word (see `ENGLISH_PARTICLES`). */
  particle?: EnglishParticleKind
}

export interface ParsedPhrase {
  query: string
  tokens: ParsedPhraseToken[]
  /** The script the query is written in; `latin` when it is transliteration. */
  script: PhraseScript
}

/**
 * Split a query into words.
 *
 * The maqaf (`־`) is a word boundary in this corpus: `דְּבַר־יְהוָה` is stored
 * as two tokens, so a reader who pastes the pointed text still gets two
 * components. A `/` is NOT a boundary — it is the source's own mark for a fused
 * form, and `הַ/כִּפֻּרִים` is one token carrying the article.
 */
export function parsePhraseQuery(raw: string): ParsedPhrase {
  const query = cleanLexiconQuery(raw)
  if (!query) return { query: '', tokens: [], script: 'latin' }

  const pieces = query
    .split(/[\s\u05BE]+/)
    .map((piece) => piece.trim())
    .filter(Boolean)

  const tokens = pieces.map(parseToken)
  const hebrewCount = tokens.filter((token) => token.script === 'hebrew').length
  const greekCount = tokens.filter((token) => token.script === 'greek').length
  const script: PhraseScript =
    hebrewCount > 0 && hebrewCount >= greekCount ? 'hebrew' : greekCount > 0 ? 'greek' : 'latin'
  return { query, tokens, script }
}

function scriptOf(value: string): PhraseScript {
  if (GREEK_SCRIPT.test(value)) return 'greek'
  if (HEBREW_SCRIPT.test(value)) return 'hebrew'
  return 'latin'
}

function parseToken(raw: string): ParsedPhraseToken {
  const script = scriptOf(raw)

  if (script === 'hebrew') {
    // `הַ/כִּפֻּרִים` — the source separates a fused form with `/`; the leading
    // segment is the article when its consonants are ה and it carries a ha-vowel.
    const segments = raw.split('/').filter(Boolean)
    if (segments.length > 1) {
      const [first, ...rest] = segments
      const consonants = first.replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת]/g, '')
      if (consonants === 'ה' && rest.length > 0) {
        const core = rest.join('/')
        return { raw, core, script, key: '', article: true }
      }
      return { raw, core: segments.join('/'), script, key: '', article: false }
    }
    return { raw, core: raw, script, key: '', article: false }
  }

  const key = foldTransliteration(raw)
  return {
    raw,
    core: raw,
    script,
    key,
    article: false,
    ...(ENGLISH_PARTICLES[key] ? { particle: ENGLISH_PARTICLES[key] } : {}),
  }
}

/* ---------------------------------------------------------------------------
 * Resolution against the lexicon catalogue
 * ------------------------------------------------------------------------- */

/** The fields of a catalogue row phrase search reads. `LexiconEntry` fits. */
export interface PhraseWord {
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic?: string
  definition: string
  frequency: number
  language?: string
}

export type PhraseResolutionVia =
  | 'number'
  | 'spelling'
  | 'alias'
  | 'core'
  | 'plural'
  | 'inflection'
  | 'lemma'
  | 'prefix'
  | 'gloss'
  /**
   * The word resolved to a lexicon row the corpus never carries, and the
   * written form is filed under a different number. See
   * `lib/services/corpus-attestation.ts`.
   */
  | 'form'

export interface PhraseCandidate {
  strongsNumber: string
  lemma: string
  transliteration: string
  frequency: number
  /** Lower is stronger. Same bands as single-word search, plus 2 for composition. */
  tier: number
  via: PhraseResolutionVia
}

export interface ResolvedPhraseComponent {
  raw: string
  core: string
  key: string
  script: PhraseScript
  /** The stored token must carry the article for this component to match. */
  article: boolean
  /** Candidate numbers, strongest first, capped at `MAX_CANDIDATES`. */
  numbers: string[]
  /** Sum of the candidates' corpus frequencies; the anchor is the smallest. */
  cost: number
  candidates: PhraseCandidate[]
}

export interface UnresolvedPhraseToken {
  raw: string
  reason: string
}

export interface PhrasePlan {
  /** The query was read as an English gloss phrase (function words dropped). */
  english: boolean
  components: ResolvedPhraseComponent[]
  /** Function words dropped because the text fuses them into a neighbour. */
  dropped: Array<{ raw: string; particle: EnglishParticleKind }>
  unresolved: UnresolvedPhraseToken[]
  /** Top-level words dropped because the phrase was longer than the cap. */
  truncated: string[]
}

export interface PhraseIndex {
  byNumber: Map<string, PhraseWord>
  direct: Map<string, PhraseWord[]>
  alias: Map<string, PhraseWord[]>
  core: Map<string, PhraseWord[]>
  plural: Map<string, PhraseWord[]>
  inflection: Map<string, PhraseWord[]>
  /** Lemma with its pointing kept, so אֵל and אֶל are not the same word. */
  lemmaExact: Map<string, PhraseWord[]>
  lemma: Map<string, PhraseWord[]>
}

/**
 * Index the catalogue once per cached catalogue array.
 *
 * `loadCatalogForPhrase` returns the same array for as long as the catalogue
 * cache lives (ten minutes), so a `WeakMap` keyed on the array gives the index
 * the same lifetime and never keeps a dead catalogue alive.
 */
const indexCache = new WeakMap<readonly PhraseWord[], PhraseIndex>()

export function phraseIndexFor(words: readonly PhraseWord[], language: PhraseLanguage): PhraseIndex {
  const cached = indexCache.get(words)
  if (cached) return cached
  const index = buildPhraseIndex(words, language)
  indexCache.set(words, index)
  return index
}

function push(index: Map<string, PhraseWord[]>, key: string, word: PhraseWord): void {
  if (!key) return
  const list = index.get(key)
  if (list) {
    if (!list.includes(word)) list.push(word)
  } else {
    index.set(key, [word])
  }
}

/** Letters and digits only, NFD marks removed — a lemma compared unpointed. */
function skeleton(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

/**
 * Consonants and vowel points, cantillation removed. A reader pastes pointed
 * text without the accents; two words that differ only in a vowel point are
 * different words (אֵל “God”, אֶל “to”, אַל “not”), so the pointing is kept and
 * the accents are not.
 */
function pointedKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0591-\u05AF]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\u05B0-\u05BD\u05BF-\u05C7]/gu, '')
}

/**
 * The last Hebrew letter of a Latin transliteration is written `-ai` or `-ay`
 * about equally often (שַׁדַּי is `shaddai` in one convention and `shadday` in
 * another). Only that pair is folded here, and only for the phrase component's
 * own lookup — the shared folds in `transliteration-match.ts` are not touched,
 * so single-word search keeps its exact behaviour.
 */
function latinSpellingVariants(key: string): string[] {
  const keys = [key]
  if (key.endsWith('ai')) keys.push(`${key.slice(0, -2)}ay`)
  else if (key.endsWith('ay')) keys.push(`${key.slice(0, -2)}ai`)
  return keys
}

export function buildPhraseIndex(
  words: readonly PhraseWord[],
  language: PhraseLanguage,
): PhraseIndex {
  const index: PhraseIndex = {
    byNumber: new Map(),
    direct: new Map(),
    alias: new Map(),
    core: new Map(),
    plural: new Map(),
    inflection: new Map(),
    lemma: new Map(),
    lemmaExact: new Map(),
  }
  for (const word of words) {
    if (!word.strongsNumber) continue
    index.byNumber.set(word.strongsNumber.toUpperCase(), word)
    push(index.lemma, skeleton(word.lemma), word)
    if (language === 'hebrew') push(index.lemmaExact, pointedKey(word.lemma), word)
    else push(index.lemmaExact, skeleton(word.lemma), word)
    const transliteration = word.transliteration
    if (!transliteration) continue
    push(index.direct, foldTransliteration(transliteration), word)
    if (language === 'hebrew') {
      push(index.alias, hebrewSpellingAliasKey(transliteration), word)
      for (const key of hebrewCoreAliasKeys(transliteration)) push(index.core, key, word)
      for (const key of hebrewPluralSpellings(transliteration)) push(index.plural, key, word)
    } else {
      for (const key of greekInflectedSpellings(transliteration)) push(index.inflection, key, word)
    }
  }
  return index
}

function toCandidate(word: PhraseWord, tier: number, via: PhraseResolutionVia): PhraseCandidate {
  return {
    strongsNumber: word.strongsNumber,
    lemma: word.lemma,
    transliteration: word.transliteration,
    frequency: word.frequency,
    tier,
    via,
  }
}

interface SpellingResolution {
  candidates: PhraseCandidate[]
  article: boolean
}

/**
 * Candidate numbers for a typed spelling. Strongest tier wins; the same entry is
 * never listed twice. Bound prefixes are excluded — H9003 is a lexicon row, but
 * it is never a token's lexical core, so a phrase component for it could only
 * ever return zero.
 *
 * A short spelling of a longer stored form (`kippur` for `kippurim`) is only
 * accepted when the query is a prefix of the stored transliteration with at
 * most four extra letters — the same partial-spelling rule single-word search
 * uses, at the same band. Adjacency is what then filters the candidates, so the
 * cost of a slightly wide band here is a larger candidate list, not a false
 * claim.
 */
function spellingCandidates(
  index: PhraseIndex,
  words: readonly PhraseWord[],
  token: ParsedPhraseToken,
  language: PhraseLanguage,
): SpellingResolution {
  const best = new Map<string, PhraseCandidate>()
  const add = (candidate: PhraseCandidate) => {
    if (BOUND_PREFIX_NUMBER.test(candidate.strongsNumber)) return
    const existing = best.get(candidate.strongsNumber)
    if (!existing || candidate.tier < existing.tier) best.set(candidate.strongsNumber, candidate)
  }

  const number = strongsNumberQuery(token.raw)
  if (number) {
    const word = index.byNumber.get(number.toUpperCase())
    if (word) add(toCandidate(word, 0, 'number'))
    if (best.size > 0) return { candidates: [...best.values()], article: token.article }
  }

  if (token.script !== 'latin') {
    // Pointed input that matches a stored lemma exactly keeps its pointing: the
    // reader who writes אֵל שַׁדַּי means אֵל, not the preposition אֶל that shares
    // the same consonants, and the unpointed fallback below would admit both.
    const exact = index.lemmaExact.get(pointedKey(token.core)) ?? []
    if (exact.length > 0) {
      for (const word of exact) add(toCandidate(word, 1, 'lemma'))
      return { candidates: [...best.values()], article: token.article }
    }
    for (const word of index.lemma.get(skeleton(token.core)) ?? []) add(toCandidate(word, 1, 'lemma'))
    return { candidates: [...best.values()], article: token.article }
  }

  const key = token.key
  if (key.length < 2) return { candidates: [], article: false }

  const keys = latinSpellingVariants(key)
  for (const variant of keys) {
    for (const word of index.direct.get(variant) ?? []) add(toCandidate(word, 1, 'spelling'))
    if (language === 'hebrew') {
      for (const word of index.alias.get(variant) ?? []) add(toCandidate(word, 1, 'alias'))
      for (const word of index.core.get(variant) ?? []) add(toCandidate(word, 2, 'core'))
      for (const word of index.plural.get(variant) ?? []) add(toCandidate(word, 2, 'plural'))
    } else {
      for (const word of index.inflection.get(variant) ?? []) add(toCandidate(word, 2, 'inflection'))
    }
  }
  if (best.size > 0) return { candidates: [...best.values()], article: token.article }

  // The typed word is the article fused to a core: `hakippurim` →
  // הַ/כִּפֻּרִים. Only the article is stripped here. A general preposition chain
  // is refused on purpose — `mi` + `lah` would compose `milah` onto עִלָּה
  // “pretext”, which is exactly the unattested-composition defect the catalogue
  // fixed by requiring a stored occurrence to attest the segmentation. The
  // phrase's own adjacency is not that attestation, because the reader did not
  // type the preposition.
  if (language === 'hebrew') {
    for (const chain of matchPrefixChains(key)) {
      if (chain.syllables.length !== 1) continue
      if (chain.syllables[0] !== 'h' && chain.syllables[0] !== 'ha') continue
      const coreKeys = [chain.coreKey]
      const alias = hebrewSpellingAliasKey(chain.coreKey)
      if (alias && alias !== chain.coreKey) coreKeys.push(alias)
      for (const coreKey of coreKeys) {
        for (const word of index.core.get(coreKey) ?? []) add(toCandidate(word, 2, 'prefix'))
        for (const word of index.plural.get(coreKey) ?? []) add(toCandidate(word, 2, 'prefix'))
      }
      if (best.size > 0) return { candidates: [...best.values()], article: true }
    }
  }

  // A prefix of a stored spelling: `kippur` → `kippurim` (H3725). Band 8 in the
  // single-word table; here the adjacency test, not the spelling, decides.
  for (const word of words) {
    if (BOUND_PREFIX_NUMBER.test(word.strongsNumber)) continue
    const stored = foldTransliteration(word.transliteration || '')
    if (!stored || stored === key || !stored.startsWith(key)) continue
    if (stored.length - key.length > 4) continue
    add(toCandidate(word, 8, 'spelling'))
  }

  return { candidates: [...best.values()], article: false }
}

/**
 * English gloss words. The substring pre-filter only skips rows
 * `locateGlossMatch` would reject anyway; the structured check decides.
 *
 * Which bands are admitted
 * ------------------------
 * A Hebrew row's own sense text is its head gloss, then its numbered sense
 * outline. Both are statements about what the word means, so both may name a
 * gloss component: H7462 רָעָה says “to shepherd” in its outline, and refusing
 * that band is why `the lord is my shepherd` missed Psalm 23:1 (יְהוָה רֹעִי).
 * The adjacency test, not the gloss band, is what keeps a hit honest.
 *
 * Two other bands are **not** admitted. The `Usage:` list is KJV renderings and
 * apparatus (`× still`, `× fail`), where a word appears as an alternative
 * gloss of something unrelated; the reference prose is worse. Admitting band
 * 10 once turned “the lord is my shepherd” into verses where the Hebrew is “the
 * LORD” next to “your tribes”, because `shepherd` occurs in H7626 שֵׁבֶט (“rod,
 * tribe”) only in prose about a staff. A mention in a cross-reference or an
 * encyclopaedic note is not the entry's meaning.
 *
 * Greek keeps its own order: the `KJV:` rendering list is the gloss list there
 * (the head is a paraphrase), and it is band 2.
 */
function glossCandidates(
  words: readonly PhraseWord[],
  token: ParsedPhraseToken,
  language: PhraseLanguage,
): PhraseCandidate[] {
  const needle = token.core.toLowerCase()
  if (!/^[a-z]{3,}$/.test(needle)) return []
  const maxTier =
    language === 'greek' ? LEXICON_RANK.greekRendering : LEXICON_RANK.outlineSense
  const matches: PhraseCandidate[] = []
  for (const word of words) {
    if (BOUND_PREFIX_NUMBER.test(word.strongsNumber)) continue
    const definition = word.definition
    if (!definition || !definition.toLowerCase().includes(needle)) continue
    // A possessive names a different thing. H7626 שֵׁבֶט means “rod, tribe”, and
    // its outline mentions a shepherd only as “club (of shepherd’s implement)”;
    // reading that as the entry’s gloss put 1 Samuel 10:19 (“the LORD … your
    // tribes”) under “the lord is my shepherd”. Dropping possessive words
    // before the structured match keeps the entry's own senses and loses only
    // the possessive compounds.
    const unpossessed = definition.replace(/\b([A-Za-z]+)['’]s\b/g, ' ')
    const gloss = locateGlossMatch(unpossessed, needle, language === 'greek' ? 'greek' : 'hebrew')
    if (!gloss) continue
    const tier = glossTier(gloss, language === 'greek')
    if (tier > maxTier) continue
    matches.push(toCandidate(word, tier, 'gloss'))
  }
  return matches
}

function strongest(candidates: readonly PhraseCandidate[]): PhraseCandidate[] {
  return [...candidates].sort(
    (left, right) =>
      left.tier - right.tier ||
      right.frequency - left.frequency ||
      left.strongsNumber.localeCompare(right.strongsNumber),
  )
}

function toComponent(
  token: ParsedPhraseToken,
  candidates: readonly PhraseCandidate[],
  article: boolean,
): ResolvedPhraseComponent {
  const ordered = strongest(candidates).slice(0, MAX_CANDIDATES)
  const numbers: string[] = []
  for (const candidate of ordered) {
    if (!numbers.includes(candidate.strongsNumber)) numbers.push(candidate.strongsNumber)
  }
  return {
    raw: token.raw,
    core: token.core,
    key: token.key,
    script: token.script,
    article,
    numbers,
    cost: ordered.reduce((total, candidate) => total + (candidate.frequency || 0), 0),
    candidates: ordered,
  }
}

/**
 * The failures a word can have, kept apart because they mean different things.
 *
 * `not-in-catalogue` — nothing in the lexicon reads this spelling at all.
 * `not-in-corpus` — the lexicon resolves it, but only to entries the corpus
 * never carries (a ghost row such as G2258 ἦν, whose occurrences are filed
 * under G1510). Neither is "the phrase is absent from the text", and neither
 * may be reported as `not-adjacent`.
 */
export const PHRASE_UNRESOLVED_NOT_IN_CATALOGUE =
  'not a spelling, inflection, or gloss in this catalogue'
export const PHRASE_UNRESOLVED_NOT_IN_CORPUS =
  'no entry the corpus carries writes this word'

/**
 * Keep only candidates the corpus carries.
 *
 * A candidate measured at zero occurrences (a **ghost**) is replaced by the
 * attested entries that write its own form — the corpus's own answer to "who
 * carries ἦν?" (G1510) — and then dropped. The replacement takes the ghost's
 * tier minus nothing: it is the same written form, so it competes in the same
 * band, while a literal spelling of the query still leads.
 *
 * If every candidate is a ghost with no attested owner the result is empty, and
 * the word is reported as `PHRASE_UNRESOLVED_NOT_IN_CORPUS`. It is never
 * resolved to the ghost and never silently dropped into a false zero.
 *
 * `attestation` is `null` when the measurement could not be made; then nothing
 * is filtered and behaviour is exactly what it was before attestation existed.
 */
function attestedCandidates(
  candidates: readonly PhraseCandidate[],
  index: PhraseIndex,
  attestation: CorpusAttestation | null,
): PhraseCandidate[] {
  if (!attestation || candidates.length === 0) return [...candidates]
  const { attested, ghosts } = splitAttested(candidates, attestation)
  if (ghosts.length === 0) return attested
  const kept = [...attested]
  for (const ghost of ghosts) {
    for (const owner of formOwnersFor(attestation, ghost.strongsNumber)) {
      const word = index.byNumber.get(owner.strongsNumber)
      if (!word) continue
      if (kept.some((candidate) => candidate.strongsNumber.toUpperCase() === owner.strongsNumber)) continue
      kept.push(toCandidate(word, ghost.tier, 'form'))
    }
  }
  return kept
}

/**
 * Turn parsed words into components, deciding along the way whether the query
 * is an English gloss phrase.
 *
 * The English test is deliberately narrow: it fires only when a word is one of
 * `ENGLISH_PARTICLES` AND another word is not a spelling of anything. A Latin
 * query whose words all read as transliterations (`el shaddai`, `en arche`,
 * `ho logos`) is never treated as English.
 *
 * A function word is never allowed to hold a slot on the strength of a weak
 * band. `is` is a prefix of the stored spelling `ish` (H376), and admitting
 * that at the partial-spelling band turned “the lord is my shepherd” into
 * “YHWH, ish, no.qed” — three words the verse does not put together. So in
 * English mode only a direct spelling or alias (tier ≤ 2) keeps a particle;
 * anything weaker is dropped, and the word it was standing in for is looked up
 * as a gloss instead.
 */
export function planPhrase(
  tokens: readonly ParsedPhraseToken[],
  index: PhraseIndex,
  words: readonly PhraseWord[],
  language: PhraseLanguage,
  attestation: CorpusAttestation | null = null,
): PhrasePlan {
  // Spelling resolution runs first, then the corpus says whether the entry it
  // named is one the text actually carries. A ghost never holds a slot: it is
  // replaced by the entries that write its form, or the word is unresolved.
  const rawSpelling = tokens.map((token) => spellingCandidates(index, words, token, language))
  const spelling = rawSpelling.map((result) => ({
    ...result,
    candidates: attestedCandidates(result.candidates, index, attestation),
  }))
  // The lexicon knew this spelling, but only as entries the corpus never
  // carries. That is a resolution failure, not a phrase the text lacks.
  const lostToCorpus = rawSpelling.map(
    (result, position) => result.candidates.length > 0 && spelling[position].candidates.length === 0,
  )
  const spelled = spelling.map((result) => result.candidates.length > 0)
  const stronglySpelled = spelling.map((result) =>
    result.candidates.some((candidate) => candidate.tier <= 2),
  )

  const hasParticle = tokens.some(
    (token, position) =>
      token.script === 'latin' && token.particle !== undefined && !stronglySpelled[position],
  )
  const hasPlainUnresolved = tokens.some(
    (token, position) =>
      token.script === 'latin' && token.particle === undefined && !stronglySpelled[position],
  )
  const english = hasParticle && hasPlainUnresolved

  const slots: Array<{ token: ParsedPhraseToken; candidates: PhraseCandidate[]; article: boolean }> = []
  const dropped: PhrasePlan['dropped'] = []
  const unresolved: UnresolvedPhraseToken[] = []

  for (let position = 0; position < tokens.length; position += 1) {
    const token = tokens[position]
    // A function word the text does not write on its own is dropped whenever the
    // query reads as English, even if some weak band claimed to recognise it.
    if (english && token.particle) {
      dropped.push({ raw: token.raw, particle: token.particle })
      continue
    }
    if (english) {
      if (stronglySpelled[position]) {
        slots.push({ token, candidates: spelling[position].candidates, article: spelling[position].article })
        continue
      }
      const gloss = attestedCandidates(glossCandidates(words, token, language), index, attestation)
      if (gloss.length > 0) {
        slots.push({ token, candidates: gloss, article: false })
        continue
      }
      unresolved.push({
        raw: token.raw,
        reason: lostToCorpus[position]
          ? PHRASE_UNRESOLVED_NOT_IN_CORPUS
          : 'not a meaning in this catalogue',
      })
      continue
    }
    if (spelled[position]) {
      slots.push({ token, candidates: spelling[position].candidates, article: spelling[position].article })
      continue
    }
    unresolved.push({
      raw: token.raw,
      reason: lostToCorpus[position] ? PHRASE_UNRESOLVED_NOT_IN_CORPUS : PHRASE_UNRESOLVED_NOT_IN_CATALOGUE,
    })
  }

  if (unresolved.length > 0) {
    return { english, components: [], dropped, unresolved, truncated: [] }
  }

  const kept = slots.slice(0, MAX_PHRASE_COMPONENTS)
  const truncated = slots.slice(MAX_PHRASE_COMPONENTS).map((slot) => slot.token.raw)
  const components = kept.map((slot) => toComponent(slot.token, slot.candidates, slot.article))
  return { english, components, dropped, unresolved, truncated }
}

/* ---------------------------------------------------------------------------
 * Result types
 * ------------------------------------------------------------------------- */

export interface PhraseTokenView {
  position: number
  form: string
  strongs: string
  code: string
}

export interface PhraseContextToken extends PhraseTokenView {
  /** This token is one of the components the reader searched for. */
  matched: boolean
}

export interface PhraseVerse {
  language: PhraseLanguage
  /** The reference the reader's text confirms; never the stored numbering. */
  citation: string
  book: string
  chapter: number
  verse: number
  /** The matched phrase, in phrase order. */
  tokens: PhraseTokenView[]
  /** The verse's own reading around the phrase, when it could be read. */
  context?: PhraseContextToken[]
}

export interface PhraseZeroExplanation {
  kind: 'single-token' | 'tradition-name' | 'unresolved' | 'not-adjacent'
  title: string
  body: string
  /** Words no lexicon entry answered, when that is why the search stopped. */
  unresolved?: UnresolvedPhraseToken[]
  /**
   * The Tanakh's own terms for the thing a later name describes. Each one is a
   * DIFFERENT phrase; its verses were found by the same adjacency engine, so
   * they are verses the corpus confirms, and none of them answers the query.
   */
  terms?: Array<{
    phrase: string
    hebrew: string
    gloss: string
    verses: Array<{ citation: string; form: string }>
  }>
  /**
   * The words the reader typed DO occur adjacent somewhere, but not as this
   * name. Shown only to explain the zero, never as a result.
   */
  literal?: { count: number; examples: Array<{ citation: string; form: string }>; note: string }
}

export interface PhraseTraditionNote {
  label: string
  status: TraditionName['status']
  note: string
  writtenAs?: TraditionTerm
}

export interface PhraseSearchResult {
  query: string
  /** `phrase` when components were searched; otherwise the reason there are none. */
  intent: 'phrase' | 'single-token' | 'empty'
  languages: PhraseLanguage[]
  components: ResolvedPhraseComponent[]
  /** Function words the text fuses into a neighbour (English gloss queries). */
  dropped: PhrasePlan['dropped']
  hits: PhraseVerse[]
  /** Rows this page asked the database for, before citation filtering. */
  matchedVerses: number
  /**
   * Verses the corpus has for this phrase, counted by the database across the
   * whole window — never the length of `hits`, never this page's row count.
   */
  totalVerses: number
  /** Rows skipped before this page. */
  offset: number
  /** Rows this page asked for. */
  pageSize: number
  /** The offset that continues where this page's last row ended. */
  nextOffset: number
  showing: number
  hasMore: boolean
  /**
   * True when the page is empty because there is nothing to show for this query
   * — a zero, a suppressed tradition name, an unresolved word. The caller must
   * not append to it.
   */
  zeroOnly?: boolean
  /** Hits dropped because the versification table could not confirm a citation. */
  uncited: number
  tradition?: PhraseTraditionNote
  zero?: PhraseZeroExplanation
  notes: string[]
  elapsedMs: number
}

/* ---------------------------------------------------------------------------
 * Orchestration
 * ------------------------------------------------------------------------- */

interface RawPhraseRow {
  book: string
  chapter: number
  verse: number
  tokens: Array<{ position: number; form: string; strongs: string; code: string | null }>
  /** `count(*) over ()` — every row of the window carries the same total. */
  total?: number
}

const BOOK_ORDER = BIBLE_BOOKS.map((book) => book.name)
const BOOK_INDEX = new Map(BOOK_ORDER.map((name, position) => [name, position]))

const LANGUAGES_FOR_SCRIPT: Record<PhraseScript, PhraseLanguage[]> = {
  hebrew: ['hebrew'],
  greek: ['greek'],
  latin: ['hebrew', 'greek'],
}

export interface PhraseSearchOptions {
  limit?: number
  offset?: number
}

export async function searchPhrase(
  rawQuery: string,
  options: PhraseSearchOptions = {},
): Promise<PhraseSearchResult> {
  const started = Date.now()
  const parsed = parsePhraseQuery(rawQuery)
  const pageSize = Math.min(Math.max(options.limit ?? PHRASE_PAGE_SIZE, 1), 50)
  const offset = Math.max(options.offset ?? 0, 0)
  const notes: string[] = []

  const empty: PhraseSearchResult = {
    query: parsed.query,
    intent: 'empty',
    languages: [],
    components: [],
    dropped: [],
    hits: [],
    matchedVerses: 0,
    totalVerses: 0,
    offset,
    pageSize,
    nextOffset: offset,
    showing: 0,
    hasMore: false,
    uncited: 0,
    notes,
    elapsedMs: 0,
  }

  if (!parsed.query || parsed.tokens.length === 0) {
    return {
      ...empty,
      zeroOnly: true,
      zero: { kind: 'single-token', title: 'Type a phrase', body: 'A phrase needs at least two words.' },
    }
  }

  if (parsed.tokens.length < 2) {
    return {
      ...empty,
      intent: 'single-token',
      zeroOnly: true,
      zero: {
        kind: 'single-token',
        title: 'That is one word',
        body:
          'Phrase search looks for two or more words standing next to each other. This query is a single word, ' +
          'so the ordinary lexicon search answers it — a bound prefix such as the article is part of the token ' +
          'the entry is linked to, not a second word.',
      },
    }
  }

  const tradition = traditionNameFor(parsed.query)
  const client = getLexiconCorpusClient()

  const plans: Array<{
    language: PhraseLanguage
    plan: PhrasePlan
    attestation: CorpusAttestation | null
  }> = []
  for (const language of LANGUAGES_FOR_SCRIPT[parsed.script]) {
    const words = await loadCatalogForPhrase(language)
    if (words.length === 0) continue
    const index = phraseIndexFor(words, language)
    // Measured once per cached catalogue: which entries the corpus carries, and
    // which entry it files a ghost row's written form under. `null` (an RPC
    // failure) means "no filtering", never "everything is a ghost".
    const attestation = await loadCorpusAttestation(client, language, words)
    const plan = planPhrase(parsed.tokens, index, words, language, attestation)
    plans.push({ language, plan, attestation })
  }

  // One language answers a Latin query. Searching both turned “in the beginning”
  // into a Greek hit on Mark 9:35 (θέλει πρῶτος), because the Greek gloss of
  // “beginning” resolved and nothing forced the reader’s phrase to stay in the
  // language it belongs to. Ranking plans by how many components they admit —
  // and preferring Hebrew only on a tie — keeps `el shaddai` Hebrew and
  // `en arche` Greek without merging them.
  const ranked = plans.slice().sort(
    (left, right) =>
      right.plan.components.length - left.plan.components.length ||
      left.plan.unresolved.length - right.plan.unresolved.length ||
      (left.language === 'hebrew' ? -1 : 1),
  )
  const chosen = ranked[0]
  const usable =
    chosen && chosen.plan.unresolved.length === 0 && chosen.plan.components.length >= 2
      ? [chosen]
      : []
  const failed = chosen && chosen.plan.unresolved.length > 0 ? chosen : undefined

  if (usable.length === 0) {
    if (failed) {
      const lostToCorpus = failed.plan.unresolved.some(
        (item) => item.reason === PHRASE_UNRESOLVED_NOT_IN_CORPUS,
      )
      return {
        ...empty,
        intent: 'phrase',
        components: failed.plan.components,
        dropped: failed.plan.dropped,
        tradition: tradition ? traditionNote(tradition) : undefined,
        zeroOnly: true,
        zero: {
          kind: 'unresolved',
          title: lostToCorpus
            ? 'One or more words could not be resolved to an entry the corpus carries'
            : 'One or more words could not be resolved',
          body:
            'This is not a statement that the phrase is absent from the text. Phrase search can only look ' +
            'for words it can tie to an entry the corpus actually contains; these words could not be tied ' +
            'to one, so nothing was searched for. Guessing at a neighbour would be a different phrase, not ' +
            'this one.' +
            (lostToCorpus
              ? ' A catalogue row exists for the word, but the corpus links no occurrence to it — the written ' +
                'form may be filed under another entry, and that was not assumed here.'
              : ''),
          unresolved: failed.plan.unresolved,
        },
        elapsedMs: Date.now() - started,
      }
    }
    const single =
      chosen && chosen.plan.components.length > 0
        ? chosen
        : await firstPlan(parsed, LANGUAGES_FOR_SCRIPT[parsed.script])
    return {
      ...empty,
      intent: 'single-token',
      dropped: single?.plan.dropped ?? [],
      components: single?.plan.components ?? [],
      tradition: tradition ? traditionNote(tradition) : undefined,
      zeroOnly: true,
      zero: {
        kind: 'single-token',
        title: 'These words are one token',
        body:
          single && single.plan.components.length === 1
            ? `The text writes this as a single word: ${
                single.plan.components[0].candidates[0]?.lemma ?? single.plan.components[0].raw
              } (${single.plan.components[0].numbers[0]}). A bound prefix such as the article or a preposition ` +
              'is fused into that token, so there is no second token for a phrase to span.'
            : 'The words you typed reduce to fewer than two tokens in the text, so there is no phrase to look for.',
      },
      elapsedMs: Date.now() - started,
    }
  }

  const languageResults: Array<{
    language: PhraseLanguage
    components: ResolvedPhraseComponent[]
    raw: RawPhraseRow[]
  }> = []

  if (!client) {
    throw new Error('Supabase is not configured')
  }

  // Ask for one row beyond the page: `has_more` and `next_offset` come from the
  // rows the database actually returned, never from arithmetic on the count.
  const fetchLimit = pageSize + 1
  for (const entry of usable) {
    const anchor = anchorIndex(entry.plan.components)
    const { data, error } = await client.rpc('search_phrase_tokens', {
      p_language: entry.language,
      p_components: entry.plan.components.map((component) => ({
        numbers: component.numbers,
        cost: component.cost,
        article: component.article,
      })),
      p_anchor: anchor,
      p_book_order: BOOK_ORDER,
      p_max_gap: 0,
      p_offset: offset,
      p_limit: fetchLimit,
    })
    if (error) throw new Error(error.message)
    languageResults.push({
      language: entry.language,
      components: entry.plan.components,
      raw: ((data ?? []) as unknown as RawPhraseRow[]).filter((row) => row && row.book),
    })
  }

  const primary = languageResults.find((item) => item.raw.length > 0) ?? languageResults[0]
  const components = primary?.components ?? []

  const cited: PhraseVerse[] = []
  // A verse is cited once. The database already returns one row per verse
  // (`distinct on (book, chapter, verse)` in `search_phrase_tokens`), so this
  // set is defence in depth: if a row ever repeats, the page must not cite the
  // same verse twice, and `total` — the database's verse count — must not be
  // contradicted by a longer list.
  const seenCitations = new Set<string>()
  let matched = 0
  let total = 0
  let uncited = 0
  for (const result of languageResults) {
    for (const row of result.raw) {
      matched += 1
      // The database's own window count, repeated on every row of the window.
      // It is the number of verses the corpus has for this phrase, not the
      // number of rows this page asked for.
      if (typeof row.total === 'number' && row.total > total) total = row.total
      const citation =
        result.language === 'hebrew'
          ? hebrewStoredVerseCitation(row)
          : greekStoredVerseCitation(row)
      if (!citation) {
        uncited += 1
        continue
      }
      const key = `${result.language}-${citation}`
      if (seenCitations.has(key)) continue
      seenCitations.add(key)
      cited.push({
        language: result.language,
        citation,
        book: row.book,
        chapter: row.chapter,
        verse: row.verse,
        tokens: row.tokens.map((token) => ({
          position: token.position,
          form: token.form,
          strongs: token.strongs,
          code: token.code ?? '',
        })),
      })
    }
  }

  cited.sort(compareVerses)

  // A tradition name the Tanakh does not use: the queried phrase is not shown as
  // a result even when its bare words are adjacent somewhere. The adjacent
  // verses are reported in `zero.literal`, labelled for what they are.
  const suppressed = tradition?.status === 'not-in-tanakh'
  const visible = suppressed ? [] : cited.slice(0, pageSize)
  const hasMore = !suppressed && matched > pageSize
  // The page was read at `offset`; it asked for `fetchLimit` rows and got at
  // most one more than it shows, so the next page starts after the rows this
  // page actually holds. Paging position comes from the rows served, never from
  // the count.
  const nextOffset = offset + Math.min(matched, pageSize)
  const dropped = usable[0]?.plan.dropped ?? []
  const primaryAttestation =
    plans.find((item) => item.language === usable[0]?.language)?.attestation ?? null

  if (visible.length > 0) {
    const contexts = await loadVerseContext(client, visible)
    for (const hit of visible) {
      const context = contexts.get(placeKey(hit.language, hit.book, hit.chapter, hit.verse))
      if (!context) continue
      const matchedPositions = new Set(hit.tokens.map((token) => token.position))
      hit.context = context.map((token) => ({ ...token, matched: matchedPositions.has(token.position) }))
    }
  }

  if (suppressed) {
    return {
      ...empty,
      intent: 'phrase',
      languages: languageResults.map((item) => item.language),
      components,
      dropped,
      matchedVerses: matched,
      totalVerses: total,
      offset,
      pageSize,
      nextOffset: offset,
      uncited,
      tradition: traditionNote(tradition),
      zero: await explainTradition(tradition, cited),
      zeroOnly: true,
      notes,
      elapsedMs: Date.now() - started,
    }
  }

  if (visible.length === 0) {
    return {
      ...empty,
      intent: 'phrase',
      languages: languageResults.map((item) => item.language),
      components,
      dropped,
      matchedVerses: matched,
      totalVerses: total,
      offset,
      pageSize,
      nextOffset: offset,
      uncited,
      tradition: tradition ? traditionNote(tradition) : undefined,
      zero: explainZero(components, languageResults, primaryAttestation),
      zeroOnly: true,
      notes,
      elapsedMs: Date.now() - started,
    }
  }

  if (uncited > 0) {
    notes.push(
      `${uncited} verse${uncited === 1 ? '' : 's'} matched the sequence but could not be cited in the reader’s numbering, so nothing is claimed for ${uncited === 1 ? 'it' : 'them'}.`,
    )
  }
  const homograph = homographNote(components)
  if (homograph) notes.push(homograph)
  if (tradition) notes.push(tradition.note)

  return {
    query: parsed.query,
    intent: 'phrase',
    languages: languageResults.map((item) => item.language),
    components,
    dropped,
    hits: visible,
    matchedVerses: matched,
    totalVerses: total,
    offset,
    pageSize,
    nextOffset,
    showing: visible.length,
    hasMore,
    uncited,
    tradition: tradition ? traditionNote(tradition) : undefined,
    notes,
    elapsedMs: Date.now() - started,
  }
}

/**
 * A component the transliteration cannot disambiguate.
 *
 * `el` is how the catalogue writes both אֵל “God” (H410) and the preposition
 * אֶל “to” (H413). They are different words that share the same consonants, so
 * adjacency alone cannot tell which one a Latin query meant, and silently
 * keeping only one would hide real verses. Both are searched, every line shows
 * the pointed form and number the verse actually has, and this note says so
 * rather than letting “11 verses contain this phrase” imply one word.
 */
function homographNote(components: readonly ResolvedPhraseComponent[]): string | null {
  for (const component of components) {
    if (component.script !== 'latin' && component.script !== 'hebrew') continue
    const groups = new Map<string, PhraseCandidate[]>()
    for (const candidate of component.candidates) {
      if (candidate.tier > 2) continue
      const form = skeleton(candidate.lemma)
      const list = groups.get(form)
      if (list) list.push(candidate)
      else groups.set(form, [candidate])
    }
    const shared = [...groups.values()].filter((group) => group.length > 1)
    if (shared.length === 0) continue
    const listed = shared
      .flat()
      .map((candidate) => `${candidate.lemma} (${candidate.strongsNumber})`)
      .join(', ')
    return `“${component.raw}” fits more than one word written with the same letters — ${listed} — so each verse below shows the form and the number it actually has.`
  }
  return null
}

async function firstPlan(
  parsed: ParsedPhrase,
  languages: PhraseLanguage[],
): Promise<{ language: PhraseLanguage; plan: PhrasePlan } | null> {
  for (const language of languages) {
    const words = await loadCatalogForPhrase(language)
    if (words.length === 0) continue
    const plan = planPhrase(parsed.tokens, phraseIndexFor(words, language), words, language)
    if (plan.unresolved.length === 0) return { language, plan }
  }
  return null
}

function traditionNote(tradition: TraditionName): PhraseTraditionNote {
  return {
    label: tradition.label,
    status: tradition.status,
    note: tradition.note,
    ...(tradition.writtenAs ? { writtenAs: tradition.writtenAs } : {}),
  }
}

/** The component whose candidate mass is smallest — the join starts there. */
function anchorIndex(components: readonly ResolvedPhraseComponent[]): number {
  let anchor = 0
  for (let position = 1; position < components.length; position += 1) {
    if (components[position].cost < components[anchor].cost) anchor = position
  }
  return anchor
}

function compareVerses(left: PhraseVerse, right: PhraseVerse): number {
  const book = (BOOK_INDEX.get(left.book) ?? 999) - (BOOK_INDEX.get(right.book) ?? 999)
  return book || left.chapter - right.chapter || left.verse - right.verse
}

function placeKey(language: PhraseLanguage, book: string, chapter: number, verse: number): string {
  return `${language}|${book}|${chapter}|${verse}`
}

/**
 * The verse reading around each displayed hit, in ONE request per language.
 *
 * PostgREST cannot join a table to itself, but it can filter several
 * (book, chapter, verse) triples in one `or` filter, which is exactly what a
 * page of hits needs. Nothing here runs per verse: a page of twenty hits across
 * three books is at most one request.
 */
async function loadVerseContext(
  client: NonNullable<ReturnType<typeof getLexiconCorpusClient>>,
  hits: readonly PhraseVerse[],
): Promise<Map<string, PhraseTokenView[]>> {
  const result = new Map<string, PhraseTokenView[]>()
  const byLanguage = new Map<PhraseLanguage, PhraseVerse[]>()
  for (const hit of hits) {
    const list = byLanguage.get(hit.language)
    if (list) list.push(hit)
    else byLanguage.set(hit.language, [hit])
  }

  for (const [language, verses] of byLanguage) {
    const filter = verses
      .map(
        (hit) =>
          `and(book.eq.${hit.book},chapter.eq.${hit.chapter},verse.eq.${hit.verse})`,
      )
      .join(',')
    const positionColumn = language === 'hebrew' ? 'word_index' : 'position'
    const select =
      language === 'hebrew'
        ? `book,chapter,verse,${positionColumn},form,morphological_code,hebrew_words(strongs_number)`
        : `book,chapter,verse,${positionColumn},form,morphological_code,strongs_number`
    const query = client
      .from(language === 'hebrew' ? 'hebrew_occurrences' : 'greek_occurrences')
      .select(select)
      .or(filter)
    const scoped = language === 'hebrew' ? query.not('word_index', 'is', null) : query
    const { data, error } = await scoped
    if (error || !data) continue

    const wanted = new Set(verses.map((hit) => placeKey(language, hit.book, hit.chapter, hit.verse)))
    const grouped = new Map<string, PhraseTokenView[]>()
    for (const row of data as unknown as Record<string, unknown>[]) {
      const book = typeof row.book === 'string' ? row.book : ''
      const chapter = Number(row.chapter)
      const verse = Number(row.verse)
      const key = placeKey(language, book, chapter, verse)
      if (!wanted.has(key)) continue
      const related = row.hebrew_words as { strongs_number?: string } | null | undefined
      const strongs =
        language === 'hebrew'
          ? typeof related?.strongs_number === 'string'
            ? related.strongs_number
            : ''
          : typeof row.strongs_number === 'string'
            ? row.strongs_number
            : ''
      const list = grouped.get(key)
      const token: PhraseTokenView = {
        position: Number(row[positionColumn]),
        form: typeof row.form === 'string' ? row.form : '',
        strongs,
        code: typeof row.morphological_code === 'string' ? row.morphological_code : '',
      }
      if (list) list.push(token)
      else grouped.set(key, [token])
    }
    for (const [key, tokens] of grouped) {
      tokens.sort((left, right) => left.position - right.position)
      result.set(key, tokens)
    }
  }

  return result
}

/* ---------------------------------------------------------------------------
 * The honest zero state
 * ------------------------------------------------------------------------- */

function formOf(hit: PhraseVerse): string {
  return hit.tokens.map((token) => token.form).join(' ')
}

function explainZero(
  components: readonly ResolvedPhraseComponent[],
  results: ReadonlyArray<{ language: PhraseLanguage }>,
  attestation: CorpusAttestation | null,
): PhraseZeroExplanation {
  const words = components
    .map((component) => {
      const top = component.candidates[0]
      return top ? `${top.transliteration || top.lemma} (${top.strongsNumber})` : component.raw
    })
    .join(', ')
  const corpora = [...new Set(results.map((result) => result.language))].map((language) =>
    language === 'hebrew' ? 'the Hebrew Bible' : 'the Greek New Testament',
  )
  // “Each word is in the corpus” is only stated when it was measured. Without
  // the attestation read, the most that can be said is that each word resolves.
  const carried =
    attestation !== null &&
    components.every((component) =>
      component.candidates.some(
        (candidate) => (attestationCount(attestation, candidate.strongsNumber) ?? 0) > 0,
      ),
    )
  return {
    kind: 'not-adjacent',
    title: 'No verse has these words next to each other',
    body:
      (carried
        ? `Each word is an entry the corpus carries — ${words} — but `
        : `Each word resolves to an entry — ${words} — but `) +
      `no verse in ${corpora.join(' or ')} writes them as ` +
      'consecutive tokens in this order. Phrase search never fills a gap and never reorders the words, so ' +
      'this is a real zero, not a failure to find them.',
  }
}

/**
 * The rosh-hashanah case: the Tanakh does not use the name.
 *
 * The terms the Tanakh does use are searched through the same engine, and only
 * verses it confirms are shown. The words the reader typed are reported
 * separately, as the different thing they are, so the zero is explained rather
 * than papered over.
 */
async function explainTradition(
  tradition: TraditionName,
  literal: readonly PhraseVerse[],
): Promise<PhraseZeroExplanation> {
  const terms: NonNullable<PhraseZeroExplanation['terms']> = []
  for (const term of tradition.tanakhTerms ?? []) {
    const found = await searchPhrase(term.phrase, { limit: 4 })
    const verses = found.hits.map((hit) => ({ citation: hit.citation, form: formOf(hit) }))
    if (verses.length > 0) terms.push({ ...term, verses })
  }

  const literalExamples = literal.slice(0, 3).map((hit) => ({ citation: hit.citation, form: formOf(hit) }))

  return {
    kind: 'tradition-name',
    title: 'No verse contains this phrase',
    body: tradition.note,
    ...(terms.length > 0 ? { terms } : {}),
    ...(literalExamples.length > 0
      ? {
          literal: {
            count: literal.length,
            examples: literalExamples,
            note:
              'These are the words you typed, standing next to each other, but they are not this name. ' +
              'They are shown so the zero is explained, not offered as an answer.',
          },
        }
      : {}),
  }
}
