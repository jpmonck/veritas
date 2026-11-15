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
import {
  glossStems,
  LEXICON_RANK,
  locatePhraseGloss,
  PHRASE_IDENTITY_MAX_TIER,
  strongsNumberQuery,
  type GlossRegion,
} from '@/lib/services/lexicon-ranking'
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
/**
 * Verses one page of the wider class asks for. The class is an explanation of
 * the count above it, not a second result set, so a handful is enough and the
 * count itself comes from the database.
 */
const WIDER_EXAMPLES = 4
/**
 * Rows the wider class actually reads.
 *
 * The count is the database's, so this window is not a count — it is the sample
 * the per-entry attribution (`readings`) is taken from. Reading only the four
 * examples in canonical order attributed every wider verse to whichever entries
 * happened is in Genesis, which is how “still waters” hid Psalm 23:2.
 */
const WIDER_READ_ROWS = 160
/** One attributed verse per entry, at most. */
const WIDER_READINGS = 6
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
  /**
   * Set by `planPhrase` when this slot is two typed words that name one word of
   * the text (`loving kindness` → חֶסֶד). `raw` then holds both words.
   */
  compound?: boolean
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
  /** For a gloss candidate: the part of the entry the word was found in. */
  region?: GlossRegion
  /**
   * For a gloss candidate: the band states the word's identity (bands 0–2)
   * rather than mentioning it somewhere in the entry (bands 3–5). Only an
   * identifying candidate may be counted as the word; see `PHRASE_IDENTITY_MAX_TIER`.
   */
  identifying?: boolean
}

export interface ResolvedPhraseComponent {
  raw: string
  core: string
  key: string
  script: PhraseScript
  /** The stored token must carry the article for this component to match. */
  article: boolean
  /**
   * Every candidate number, strongest first. `identifyingNumbers` first, then
   * `mentionNumbers`; the two are kept apart so no caller can accidentally sum
   * them into one count.
   */
  numbers: string[]
  /**
   * Numbers that state the word's identity (bands 0–2). These are the only ones
   * the headline count uses, so the total is a count of verses that contain the
   * phrase as this word — not of verses that mention it somewhere.
   */
  identifyingNumbers: string[]
  /**
   * Numbers that merely mention the word (bands 3–5: another head-line term, a
   * numbered sense outline, a `Usage:` rendering). A verse reached through one
   * of these is reported separately, never added to `identifyingNumbers`.
   */
  mentionNumbers: string[]
  /** Sum of the candidates' corpus frequencies; the anchor is the smallest. */
  cost: number
  candidates: PhraseCandidate[]
  /**
   * Two typed words that name ONE word of the text (`loving kindness` →
   * חֶסֶד). The component's `raw` then holds both words.
   */
  compound?: boolean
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
 * English gloss words, with the band each one earns.
 *
 * Which bands are admitted
 * ------------------------
 * Everything from the head line down to the `Usage:` list is returned, but each
 * candidate carries its band (`tier`) and whether that band **states the word**
 * (`identifying`, bands 0–2) or only **mentions** it (bands 3–5). The two are
 * kept apart from here on: only identifying candidates may make up the headline
 * count, and mention candidates are searched separately as the wider class.
 *
 * That split is what the old single `maxTier` could not express. A word's
 * outline does say what the entry means (H7462's `1a1) to shepherd`), but it
 * also says a great many other things: H7200 רָאָה “to see” mentions “light” in
 * a note about Jehovah, H1004 “house” mentions it in a phrase, and admitting
 * those to the same list as the entry's own gloss turned “the lord is my light”
 * into 66 verses, 62 of which do not contain the phrase.
 *
 * The reference prose (band 10) is **not** returned at all. Admitting it once
 * turned “the lord is my shepherd” into verses where the Hebrew is “the LORD”
 * next to “your tribes”, because `shepherd` occurs in H7626 שֵׁבֶט (“rod,
 * tribe”) only in prose about a staff. A cross-reference is not a sense.
 *
 * Greek keeps its own order: the `KJV:` rendering list is the gloss list there
 * (the head is a paraphrase), and a single-word rendering is band 2, i.e.
 * identifying.
 */
function glossCandidates(
  words: readonly PhraseWord[],
  token: ParsedPhraseToken,
  language: PhraseLanguage,
): PhraseCandidate[] {
  const needle = token.core.toLowerCase()
  if (!/^[a-z]{3,}$/.test(needle)) return []
  // The typed word and the catalogue's gloss are folded to the same small set
  // of English lemmas, so `waters` reaches `water` and `rest` reaches `resting`.
  // Without this the pre-filter below threw away the very rows the structured
  // check was looking for: `still waters` never reached H4325's `water`.
  const stems = [...glossStems(needle)]
  if (stems.length === 0) return []
  const matches: PhraseCandidate[] = []
  for (const word of words) {
    if (BOUND_PREFIX_NUMBER.test(word.strongsNumber)) continue
    const definition = word.definition
    if (!definition) continue
    // The hyphen is removed on both sides (see `foldGlossText`), so
    // `daughter-in-law` is one word and does not gloss `law`.
    const haystack = definition.toLowerCase().replace(/-/g, '')
    let present = false
    for (const stem of stems) {
      if (haystack.includes(stem)) {
        present = true
        break
      }
    }
    if (!present) continue
    // A possessive names a different thing. H7626 שֵׁבֶט means “rod, tribe”, and
    // its outline mentions a shepherd only as “club (of shepherd’s implement)”;
    // reading that as the entry's gloss put 1 Samuel 10:19 (“the LORD … your
    // tribes”) under “the lord is my shepherd”. Dropping possessive words
    // before the structured match keeps the entry's own senses and loses only
    // the possessive compounds.
    const unpossessed = definition.replace(/\b([A-Za-z]+)['’]s\b/g, ' ')
    const gloss = locatePhraseGloss(unpossessed, needle, language)
    if (!gloss) continue
    if (gloss.tier > LEXICON_RANK.usageSense) continue
    matches.push({
      ...toCandidate(word, gloss.tier, 'gloss'),
      region: gloss.region,
      identifying: gloss.identifying,
    })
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

/**
 * Build one component, keeping the identity band and the mention band apart.
 *
 * A spelling component is capped at `MAX_CANDIDATES`: its bands are already
 * narrow, and adjacency is what decides. A gloss component is not capped,
 * because the wider class has to be able to say how many verses it found, and a
 * silent truncation would make that number untrue.
 */
function toComponent(
  token: ParsedPhraseToken,
  candidates: readonly PhraseCandidate[],
  article: boolean,
): ResolvedPhraseComponent {
  const ordered = strongest(candidates)
  const gloss = ordered.length > 0 && ordered[0].via === 'gloss'
  const kept = gloss ? ordered : ordered.slice(0, MAX_CANDIDATES)
  const identifying: string[] = []
  const mentions: string[] = []
  let identifyingCost = 0
  let mentionCost = 0
  for (const candidate of kept) {
    // A spelling candidate is an identity claim at every band: the reader wrote
    // the word's own letters (band 8 is the partial-prefix rule single-word
    // search uses, `kippur` → `kippurim`). It is the GLOSS mentions that must
    // stay out of the count, because a word inside an entry's sense outline is
    // not the entry stating the word.
    const isIdentity =
      candidate.via !== 'gloss' || candidate.tier <= PHRASE_IDENTITY_MAX_TIER
    const list = isIdentity ? identifying : mentions
    if (!list.includes(candidate.strongsNumber)) {
      list.push(candidate.strongsNumber)
      if (isIdentity) identifyingCost += candidate.frequency || 0
      else mentionCost += candidate.frequency || 0
    }
  }
  const numbers = [...identifying, ...mentions.filter((number) => !identifying.includes(number))]
  return {
    raw: token.raw,
    core: token.core,
    key: token.key,
    script: token.script,
    article,
    numbers,
    identifyingNumbers: identifying,
    mentionNumbers: mentions,
    // The anchor for either search is the smallest candidate mass. When a word
    // has an identity band that is what gets joined, so that is what `cost`
    // measures; a word with no identity band is only ever searched wider.
    cost: identifying.length > 0 ? identifyingCost : mentionCost,
    candidates: kept,
    ...(token.compound ? { compound: true } : {}),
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
 * The English test does not look for a function word
 * --------------------------------------------------
 * It used to: `english` was true only when the query contained one of
 * `ENGLISH_PARTICLES` *and* another word that was not a spelling. So
 * `the lord is my light` resolved as English while `lord light` — the same two
 * words — fell through to the spelling-only path and then reported “not a
 * spelling, inflection, or gloss in this catalogue”, which was false: both are
 * glosses the same build had just resolved. The gate is gone.
 *
 * The rule now measures the words themselves: a Latin query is an English gloss
 * phrase when **two or more of its non-particle words resolve to a gloss and do
 * not resolve as a strong spelling**, or when it contains a function word at all
 * (the rule the surface already had). No word has to be a function word, so
 * `lord light`, `still waters`, `loving kindness` and `everlasting love` are
 * read the same way `the lord is my light` is. Two glosses — not one — because a
 * single gloss hit is not enough evidence that the query is English rather than
 * a transliteration with one word the catalogue happens to gloss; and a query
 * whose words are all spellings (`el shaddai`, `yom kippur`, `bar enash`) never
 * reaches that threshold. Particles are dropped only in English mode, because a
 * function word is never a component: `is` is a prefix of the stored spelling
 * `ish` (H376), and admitting that at the partial-spelling band turned “the lord
 * is my shepherd” into “YHWH, ish, no.qed”.
 *
 * Two typed words that name one word of the text
 * ----------------------------------------------
 * `loving kindness` is not a phrase in Hebrew: the text writes חֶסֶד, one token.
 * Before resolution, adjacent Latin words are tried as one English word
 * (`loving` + `kindness` → `lovingkindness`, which is H2617's own leading
 * gloss). The merge only happens when the joined spelling identifies an entry,
 * so no other query changes shape.
 *
 * A word whose only band is a mention never holds a headline slot
 * --------------------------------------------------------------
 * Each slot keeps `identifyingNumbers` (bands 0–2) and `mentionNumbers`
 * (bands 3–5) apart. `searchPhrase` counts only the first. A word that has no
 * identity band is reported with its band instead of being counted as the word,
 * and the verses the mention band reaches are listed as a separate class.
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
  const stronglySpelled = spelling.map((result) =>
    result.candidates.some((candidate) => candidate.tier <= 2),
  )
  const rawGloss = tokens.map((token, position) =>
    token.script === 'latin' && token.particle === undefined && !stronglySpelled[position]
      ? glossCandidates(words, token, language)
      : [],
  )
  const gloss = rawGloss.map((list) => attestedCandidates(list, index, attestation))
  // English, without requiring a function word: two or more words that resolve
  // as a gloss and not as a strong spelling are enough evidence on their own
  // (`lord light`, `still waters`, `everlasting love`). The function word is
  // still evidence — that is the rule the surface had — so a particle in the
  // query keeps English mode even when only one word glosses, which is what
  // makes `the zzzzz` report one unknown word rather than two.
  const hasParticle = tokens.some(
    (token, position) => token.script === 'latin' && token.particle !== undefined && !stronglySpelled[position],
  )
  const english = hasParticle || gloss.filter((list) => list.length > 0).length >= 2

  const slots: Array<{ token: ParsedPhraseToken; candidates: PhraseCandidate[]; article: boolean }> = []
  const dropped: PhrasePlan['dropped'] = []
  const unresolved: UnresolvedPhraseToken[] = []

  for (let position = 0; position < tokens.length; position += 1) {
    const token = tokens[position]

    // Two typed words, one word of the text. Only a joined spelling that
    // identifies an entry is merged, so this cannot reshape any other query.
    if (token.script === 'latin' && !token.particle && !stronglySpelled[position]) {
      const next = tokens[position + 1]
      if (next && next.script === 'latin' && !next.particle && !stronglySpelled[position + 1]) {
        const joined = `${foldGlossWordOf(token.core)}${foldGlossWordOf(next.core)}`
        if (joined.length >= 5) {
          const probe: ParsedPhraseToken = {
            raw: `${token.raw} ${next.raw}`,
            core: joined,
            script: 'latin',
            key: '',
            article: false,
            compound: true,
          }
          const merged = attestedCandidates(
            glossCandidates(words, probe, language),
            index,
            attestation,
          )
          if (merged.some((candidate) => candidate.tier <= PHRASE_IDENTITY_MAX_TIER)) {
            slots.push({ token: probe, candidates: merged, article: false })
            position += 1
            continue
          }
        }
      }
    }

    // A function word the text does not write on its own is dropped whenever the
    // query reads as English, even if some weak band claimed to recognise it.
    if (english && token.particle) {
      dropped.push({ raw: token.raw, particle: token.particle })
      continue
    }
    if (english && stronglySpelled[position]) {
      slots.push({ token, candidates: spelling[position].candidates, article: spelling[position].article })
      continue
    }
    if (!english && spelling[position].candidates.length > 0) {
      slots.push({ token, candidates: spelling[position].candidates, article: spelling[position].article })
      continue
    }
    if (gloss[position].length > 0) {
      slots.push({ token, candidates: gloss[position], article: false })
      continue
    }
    // Neither a spelling nor a gloss in any band: the catalogue was actually
    // searched for both, so this is the one case where the claim is measured.
    unresolved.push({
      raw: token.raw,
      reason: lostToCorpus[position]
        ? PHRASE_UNRESOLVED_NOT_IN_CORPUS
        : PHRASE_UNRESOLVED_NOT_IN_CATALOGUE,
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

/** One Latin word folded the way a gloss is compared, with nothing else kept. */
function foldGlossWordOf(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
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
  kind: 'single-token' | 'tradition-name' | 'unresolved' | 'not-adjacent' | 'below-identity'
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
  /**
   * Where the single word the query reduces to actually occurs. Filled when the
   * query is one word of the text (`loving kindness` → חֶסֶד) and the entry it
   * resolves to is one the corpus carries, so the state can name real verses
   * instead of only naming the entry. Every citation is confirmed by the
   * versification tables.
   */
  occurrences?: { label: string; verses: Array<{ citation: string; form: string }> }
}

/**
 * The wider class: verses that match only when a word is read in a band the
 * entry merely mentions (a numbered sense outline, a `Usage:` rendering, a
 * later head-line term). It is a *separate* class on purpose.
 *
 * `totalVerses` here is never added to `PhraseSearchResult.totalVerses` and is
 * never the number in the heading. Mixing the two is what made “the lord is my
 * light” claim 66 verses when 4 contain the phrase; a labelled second class is
 * how the 62 are still visible without being counted as the phrase.
 */
export interface PhraseWiderClass {
  /** Verses the wider reading returns, counted by the database. */
  totalVerses: number
  /** A handful, so the class is checkable; never offered as the phrase. */
  examples: PhraseVerse[]
  /** One line per word read wider than identity, with the band it was found at. */
  words: Array<{ raw: string; tier: number; region: string; entry: string; numbers: string[] }>
  /**
   * One verse per entry the wider class actually rests on, taken from the rows
   * that were read. This is what makes the class checkable word by word: for
   * `still waters`, “still” is a `Usage:` rendering of מְנוּחָה (H4496), and
   * Psalm 23:2 is shown under that entry instead of being buried in a
   * canonical-order example list.
   */
  readings?: Array<{
    raw: string
    strongs: string
    entry: string
    tier: number
    region: string
    wording: string
    example: PhraseVerse
  }>
  note: string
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
  /**
   * The true number of verses the corpus has for this phrase — the same value
   * as `totalVerses`, kept for the callers that already read it.
   *
   * It used to be the number of rows this page fetched, so it reported
   * `limit + 1` (5 → 6, 8 → 9, 20 → 21). Nothing rendered it, which is the only
   * reason it never printed a falsehood. It is now a count, not a row tally, and
   * `lib/.../phrase-search.test.ts` asserts the two cannot drift apart.
   */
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
  /** Verses that match only a band that mentions the word. Never counted above. */
  wider?: PhraseWiderClass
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
    const only = single && single.plan.components.length === 1 ? single.plan.components[0] : undefined
    // The state names the entry; showing where it occurs makes the state
    // checkable rather than an assertion. Every citation is confirmed by the
    // versification tables, like every other verse this module prints.
    const occurrences =
      single && only && client
        ? await loadEntryOccurrences(
            client,
            single.language,
            only.identifyingNumbers.length > 0 ? only.identifyingNumbers : only.numbers,
          )
        : []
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
          single && only
            ? only.compound
              ? `“${only.raw}” names one word of the text: ${
                  only.candidates[0]?.lemma ?? only.raw
                } (${only.numbers[0]}), which this catalogue gives as its own gloss. Hebrew writes it ` +
                'as a single token, so there is no second token for a phrase to span.'
              : `The text writes this as a single word: ${
                  only.candidates[0]?.lemma ?? only.raw
                } (${only.numbers[0]}). A bound prefix such as the article or a preposition ` +
                'is fused into that token, so there is no second token for a phrase to span.'
            : 'The words you typed reduce to fewer than two tokens in the text, so there is no phrase to look for.',
        ...(occurrences.length > 0 && only
          ? {
              occurrences: {
                label: `Where ${only.candidates[0]?.lemma ?? only.raw} (${only.numbers[0]}) actually occurs`,
                verses: occurrences,
              },
            }
          : {}),
      },
      elapsedMs: Date.now() - started,
    }
  }

  if (!client) {
    throw new Error('Supabase is not configured')
  }

  const entry = usable[0]
  const components = entry.plan.components
  const language = entry.language
  const primaryAttestation = entry.attestation

  /**
   * What the headline count is a count OF
   * -------------------------------------
   * Only `identifyingNumbers`. A component with no identity band cannot be
   * matched as that word at all, so the headline search is not run: a zero
   * explained as `below-identity` is the truthful answer, and the wider class
   * (if any) is listed separately.
   */
  const blocked = components.filter((component) => component.identifyingNumbers.length === 0)
  const strictReady = blocked.length === 0
  const fetchLimit = pageSize + 1

  const runTokens = async (
    numbers: (component: ResolvedPhraseComponent) => string[],
    take: number,
    skip: number,
  ): Promise<RawPhraseRow[]> => {
    const { data, error } = await client.rpc('search_phrase_tokens', {
      p_language: language,
      p_components: components.map((component) => ({
        numbers: numbers(component),
        cost: component.cost,
        article: component.article,
      })),
      p_anchor: anchorIndex(components),
      p_book_order: BOOK_ORDER,
      p_max_gap: 0,
      p_offset: skip,
      p_limit: take,
    })
    if (error) throw new Error(error.message)
    return ((data ?? []) as unknown as RawPhraseRow[]).filter((row) => row && row.book)
  }

  const raw: RawPhraseRow[] = strictReady
    ? await runTokens((component) => component.identifyingNumbers, fetchLimit, offset)
    : []

  const cited: PhraseVerse[] = []
  // A verse is cited once. The database already returns one row per verse
  // (`distinct on (book, chapter, verse)` in `search_phrase_tokens`), so this
  // set is defence in depth: if a row ever repeats, the page must not cite the
  // same verse twice, and `total` — the database's verse count — must not be
  // contradicted by a longer list.
  const seenCitations = new Set<string>()
  let served = 0
  let total = 0
  let uncited = 0
  for (const row of raw) {
    served += 1
    // The database's own window count, repeated on every row of the window. It
    // is the number of verses the corpus has for this phrase, not the number of
    // rows this page asked for.
    if (typeof row.total === 'number' && row.total > total) total = row.total
    const hit = toCitedVerse(language, row)
    if (hit === null) {
      uncited += 1
      continue
    }
    const key = `${language}-${hit.citation}`
    if (seenCitations.has(key)) continue
    seenCitations.add(key)
    cited.push(hit)
  }

  cited.sort(compareVerses)

  // A tradition name the Tanakh does not use: the queried phrase is not shown as
  // a result even when its bare words are adjacent somewhere. The adjacent
  // verses are reported in `zero.literal`, labelled for what they are.
  const suppressed = tradition?.status === 'not-in-tanakh'
  const visible = suppressed ? [] : cited.slice(0, pageSize)
  const hasMore = !suppressed && total > offset + visible.length
  // The page was read at `offset`; it asked for `fetchLimit` rows and got at
  // most one more than it shows, so the next page starts after the rows this
  // page actually holds. Paging position comes from the rows served, never from
  // the count.
  const nextOffset = offset + Math.min(served, pageSize)
  const dropped = entry.plan.dropped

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
      languages: [language],
      components,
      dropped,
      // The heading for a suppressed name is “No verse contains this phrase”,
      // so the count must be 0: the words that coincide at Ezekiel 40:1 are
      // reported under `zero.literal`, where they are labelled as not this name.
      // Carrying the adjacency count here made the field contradict the copy.
      matchedVerses: 0,
      totalVerses: 0,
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

  // The wider class: verses that match only because some entry MENTIONS the
  // word (a numbered sense outline, a `Usage:` rendering, another head-line
  // term). It is counted separately, labelled, and never added to `totalVerses`
  // — that is the whole point of the identity/mention split.
  const wider = await loadWiderClass(client, language, components, suppressed)

  if (visible.length === 0) {
    return {
      ...empty,
      intent: 'phrase',
      languages: [language],
      components,
      dropped,
      matchedVerses: total,
      totalVerses: total,
      offset,
      pageSize,
      nextOffset: offset,
      uncited,
      wider,
      tradition: tradition ? traditionNote(tradition) : undefined,
      zero: explainZero(components, language, primaryAttestation, blocked, wider),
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
    languages: [language],
    components,
    dropped,
    hits: visible,
    // A real count: the database's verse total for the phrase. It used to be the
    // number of rows this page fetched (`limit + 1`), which is not a match count
    // and would have printed a falsehood the moment a UI read it.
    matchedVerses: total,
    totalVerses: total,
    offset,
    pageSize,
    nextOffset,
    showing: visible.length,
    hasMore,
    uncited,
    wider,
    tradition: tradition ? traditionNote(tradition) : undefined,
    notes,
    elapsedMs: Date.now() - started,
  }
}

/** One database row as a cited verse, or `null` when the table cannot confirm it. */
function toCitedVerse(language: PhraseLanguage, row: RawPhraseRow): PhraseVerse | null {
  const citation =
    language === 'hebrew' ? hebrewStoredVerseCitation(row) : greekStoredVerseCitation(row)
  if (!citation) return null
  return {
    language,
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
  }
}

/**
 * The wider class, read separately from the headline.
 *
 * `null` when there is nothing wider to show: every component's identity band is
 * the whole story, or the query is a suppressed tradition name whose bare words
 * must not be offered as a result.
 *
 * The count is the database's own verse count for the wider reading, so it is a
 * count of something that was actually searched — not arithmetic (66 − 4) and
 * not a label on a number nobody measured.
 */
async function loadWiderClass(
  client: NonNullable<ReturnType<typeof getLexiconCorpusClient>>,
  language: PhraseLanguage,
  components: readonly ResolvedPhraseComponent[],
  suppressed: boolean,
): Promise<PhraseWiderClass | undefined> {
  if (suppressed) return undefined
  const widerNumbers = (component: ResolvedPhraseComponent): string[] => [
    ...component.identifyingNumbers,
    ...component.mentionNumbers.filter((number) => !component.identifyingNumbers.includes(number)),
  ]
  const differs = components.some(
    (component) => widerNumbers(component).length > component.identifyingNumbers.length,
  )
  if (!differs) return undefined

  const { data, error } = await client.rpc('search_phrase_tokens', {
    p_language: language,
    p_components: components.map((component) => ({
      numbers: widerNumbers(component),
      cost: component.cost,
      article: component.article,
    })),
    p_anchor: anchorIndex(components),
    p_book_order: BOOK_ORDER,
    p_max_gap: 0,
    p_offset: 0,
    // More than the examples need: the extra rows are what lets a verse be
    // attributed to the entry that widened the class, instead of the block
    // showing four canonically-early verses and nothing about the rest.
    p_limit: WIDER_READ_ROWS,
  })
  // A failure here must not take the headline with it: the class is an
  // explanation, and the honest answer to "no explanation" is to show none.
  if (error) return undefined
  const rows = ((data ?? []) as unknown as RawPhraseRow[]).filter((row) => row && row.book)
  let total = 0
  const examples: PhraseVerse[] = []
  const readings: NonNullable<PhraseWiderClass['readings']> = []
  const seenReadings = new Set<string>()
  for (const row of rows) {
    if (typeof row.total === 'number' && row.total > total) total = row.total
    const hit = toCitedVerse(language, row)
    if (!hit) continue
    if (examples.length < WIDER_EXAMPLES) examples.push(hit)
    // Which entry is it that makes this verse *wider* than the phrase? Only a
    // token whose number is a mention of its component — never its identity —
    // answers that, so the attribution cannot credit a word the headline counts.
    for (const token of hit.tokens) {
      const owner = components.find(
        (component) =>
          component.mentionNumbers.includes(token.strongs) &&
          !component.identifyingNumbers.includes(token.strongs),
      )
      if (!owner) continue
      const key = `${owner.raw}|${token.strongs}`
      if (seenReadings.has(key)) continue
      const candidate = owner.candidates.find((item) => item.strongsNumber === token.strongs)
      if (!candidate) continue
      seenReadings.add(key)
      if (readings.length >= WIDER_READINGS) continue
      readings.push({
        raw: owner.raw,
        strongs: token.strongs,
        entry: `${candidate.lemma} (${candidate.strongsNumber})`,
        tier: candidate.tier,
        region: candidate.region ?? 'entry',
        wording: bandLabel(candidate.tier),
        example: hit,
      })
    }
  }
  if (total === 0) return undefined

  // Only entries a verse in this window actually rested on are named. Naming
  // the first mention candidate instead would credit a word no verse in the
  // class used — for `still waters` that would be H4496, which mentions “still”
  // but never stands beside “waters” in this order anywhere in the corpus.
  const words: PhraseWiderClass['words'] = readings.map((reading) => ({
    raw: reading.raw,
    tier: reading.tier,
    region: reading.region,
    entry: reading.entry,
    numbers: [reading.strongs],
  }))

  const listed = words
    .map((word) => `${word.raw} → ${word.entry}, ${bandLabel(word.tier)}`)
    .join('; ')
  const measured =
    `${total} ${total === 1 ? 'verse matches' : 'verses match'} a reading of one word that the entry ` +
    'only MENTIONS, not one it gives as the word'
  return {
    totalVerses: total,
    examples,
    words,
    ...(readings.length > 0 ? { readings } : {}),
    note:
      (words.length > 0 ? `Read wider — ${listed} — ${measured}` : `Read wider — ${measured}`) +
      '. The words must still stand next to each other, in the order typed: phrase search never fills ' +
      `a gap and never reorders. ${total === 1 ? 'It is' : 'They are'} not part of the count above and ` +
      'not offered as the phrase; the examples are here so the difference is checkable.',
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

/**
 * Where one entry actually occurs, for the state that says the query is a single
 * word of the text (`loving kindness` → חֶסֶד).
 *
 * The state names an entry; naming a few verses makes it checkable. Only
 * citations the versification tables confirm are returned, so this cannot print
 * a stored coordinate as if it were the reader's.
 */
async function loadEntryOccurrences(
  client: NonNullable<ReturnType<typeof getLexiconCorpusClient>>,
  language: PhraseLanguage,
  numbers: readonly string[],
  limit = 3,
): Promise<Array<{ citation: string; form: string }>> {
  if (numbers.length === 0) return []
  const query =
    language === 'hebrew'
      ? client
          .from('hebrew_occurrences')
          .select('book,chapter,verse,form,hebrew_words!inner(strongs_number)')
          .in('hebrew_words.strongs_number', numbers as string[])
          .not('word_index', 'is', null)
      : client
          .from('greek_occurrences')
          .select('book,chapter,verse,form,strongs_number')
          .in('strongs_number', numbers as string[])
  // Read a window wide enough to survive citation filtering, then sort
  // canonically: PostgREST would order `book` alphabetically, which is not the
  // order a reader sees.
  const { data, error } = await query.limit(limit * 12)
  if (error || !data) return []
  const rows = (data as unknown as Array<Record<string, unknown>>)
    .map((row) => ({
      book: typeof row.book === 'string' ? row.book : '',
      chapter: Number(row.chapter),
      verse: Number(row.verse),
      form: typeof row.form === 'string' ? row.form : '',
    }))
    .filter((row) => row.book)
  rows.sort(comparePlace)
  const found: Array<{ citation: string; form: string }> = []
  const seen = new Set<string>()
  for (const row of rows) {
    const citation =
      language === 'hebrew' ? hebrewStoredVerseCitation(row) : greekStoredVerseCitation(row)
    if (!citation || seen.has(citation)) continue
    seen.add(citation)
    found.push({ citation, form: row.form })
    if (found.length >= limit) break
  }
  return found
}

function comparePlace(
  left: { book: string; chapter: number; verse: number },
  right: { book: string; chapter: number; verse: number },
): number {
  const book = (BOOK_INDEX.get(left.book) ?? 999) - (BOOK_INDEX.get(right.book) ?? 999)
  return book || left.chapter - right.chapter || left.verse - right.verse
}

/**
 * The band names, so a message can say *where* a word was found instead of only
 * quoting a number. A band number alone is not an explanation a reader can check.
 */
export function bandLabel(tier: number): string {
  if (tier <= PHRASE_IDENTITY_MAX_TIER) return 'its own spelling or gloss'
  if (tier === LEXICON_RANK.headMention) return "a multi-word term of the entry's head line"
  if (tier === LEXICON_RANK.outlineSense) return "the entry's numbered sense outline"
  if (tier === LEXICON_RANK.usageSense) return "the entry's `Usage:` rendering list"
  return 'the entry’s reference prose'
}

/**
 * The third failure reason: the word **was** found, but only in a band that
 * mentions it rather than stating it, so it is not counted as the word.
 *
 * This message names the entry and the band. It is deliberately not the
 * catalogue-miss wording: saying “not a spelling, inflection, or gloss in this
 * catalogue” about a word that is right there in an entry's outline would be
 * false, and it is exactly the falsehood this round removed.
 */
export function phraseUnresolvedBelowIdentity(tier: number, entry: string): string {
  return (
    `found in ${entry}, at ${bandLabel(tier)} (band ${tier}) — a mention, not the entry stating ` +
    'the word, so it is not counted as this word'
  )
}

/**
 * `null` when the query's words are all identities (`not-adjacent` is then the
 * answer) and a `below-identity` explanation when one word has no identity band.
 */
function explainZero(
  components: readonly ResolvedPhraseComponent[],
  language: PhraseLanguage,
  attestation: CorpusAttestation | null,
  blocked: readonly ResolvedPhraseComponent[],
  wider: PhraseWiderClass | undefined,
): PhraseZeroExplanation {
  const corpora = language === 'hebrew' ? 'the Hebrew Bible' : 'the Greek New Testament'
  if (blocked.length > 0) {
    const below = blocked.map((component) => {
      const mention = component.candidates[0]
      const entry = mention ? `${mention.lemma} (${mention.strongsNumber})` : component.raw
      return {
        raw: component.raw,
        reason: phraseUnresolvedBelowIdentity(mention ? mention.tier : LEXICON_RANK.headMention, entry),
      }
    })
    const listed = below.map((item) => `“${item.raw}” — ${item.reason}`).join('; ')
    return {
      kind: 'below-identity',
      title: 'One word is not counted at the entry’s own sense',
      body:
        `Phrase search counts a word only when an entry states it as the word: its spelling, or a gloss ` +
        `in the entry's head line. ${listed}. Nothing was counted as this phrase, and the zero is not a ` +
        `statement that the words never stand together — it is a statement about which word was searched for.` +
        (wider
          ? ` The ${wider.totalVerses} ${wider.totalVerses === 1 ? 'verse' : 'verses'} that reading reaches ` +
            `${wider.totalVerses === 1 ? 'is' : 'are'} listed separately below and ` +
            `${wider.totalVerses === 1 ? 'is' : 'are'} not part of any count above.`
          : ''),
      unresolved: below,
    }
  }

  const words = components
    .map((component) => {
      const top = component.candidates[0]
      return top ? `${top.transliteration || top.lemma} (${top.strongsNumber})` : component.raw
    })
    .join(', ')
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
      `no verse in ${corpora} writes them as ` +
      'consecutive tokens in this order. Phrase search never fills a gap and never reorders the words, so ' +
      'this is a real zero, not a failure to find them.' +
      (wider
        ? ` A wider reading of one word (${wider.words.map((word) => `${word.raw} → ${word.entry}, ${bandLabel(word.tier)}`).join('; ')}) ` +
          `reaches ${wider.totalVerses} ${wider.totalVerses === 1 ? 'verse' : 'verses'}; they are listed ` +
          'separately below and are not part of this count.'
        : ''),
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
