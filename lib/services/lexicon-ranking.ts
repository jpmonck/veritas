/**
 * Relevance ranking for a lexicon search result.
 *
 * Why this file exists
 * --------------------
 * The old ranker asked one question — "do the letters of the query appear as a
 * word anywhere in this entry's definition field?" — and answered it the same
 * way for every part of that field. The definition field is not one thing: it
 * is a head gloss, then a numbered sense outline, then a reference apparatus
 * (`KJV:` renderings, Strong's `Usage:` list, `Variants:`, `BDB:`, free
 * encyclopaedic prose). A query matching the word's *own sense* therefore
 * scored identically to a query matching a sentence of prose about something
 * else, and the tie fell through to raw corpus frequency. Searching
 * `beginning` returned H251 "brother" first — not because `brother` means
 * beginning, but because H251's definition happens to contain the sentence
 * "the proper names beginning with 'Ah-'", and H251 is a very frequent word.
 * H7225 רֵאשִׁית, the word that begins the Bible, came ninth.
 *
 * The model below scores *which part of the entry* the query matched. It does
 * not know anything about individual words, and no term, number or verse is
 * special-cased.
 *
 * Score bands
 * -----------
 * Lower is better. Bands are deliberately coarse: within a band the tie is
 * broken by corpus frequency (a genuine signal of how likely the reader is to
 * meet the word), then by Strong's number so equal scores never reorder
 * between runs.
 *
 *   0  the Strong's number itself
 *   1  the spelling itself, when the matched key is **specific**: the
 *      transliteration, phonetic respelling, sound key or lemma equals what the
 *      reader typed and the key is at least five letters long. This means *this
 *      is the spelling* — `chesed`, `elohim`, `bereshit`, `torah`.
 *   2  a whole word in the head line's **principal gloss** — the first term of
 *      the head's comma/semicolon list, where that term is a bare gloss (one
 *      word, or a `gloss: qualifier` pair: `first: beginning`, `son: child`)
 *   3  a whole word anywhere else in the head line — a later term in the gloss
 *      list, a word inside a phrase, or a proper name's prose. H3068's
 *      `the covenant name of God` and H5869's `eye: sin` are mentions, not the
 *      entry's principal gloss.
 *   4  a whole word anywhere in the entry's **numbered sense outline**
 *   5  a whole word in the entry's **usage list** (`Usage:` / `KJV:`), which
 *      is a list of the translations this word is rendered by
 *   6  the spelling itself, when the matched key is **short** (four letters or
 *      fewer). `day`, `law`, `sin` and `son` are also ordinary English words,
 *      and H1767 דַּי, H3809 לָא, H5512 and H6629 צֹאן carry those strings as
 *      their own transliteration or respelling. A three-letter string is not
 *      distinctive enough to outrank an entry whose gloss is the word, so this
 *      band sits below every gloss band.
 *   7  a **partial** spelling — the query is a prefix of the stored sound key
 *      with at most three extra letters (`sed` → `sedaka`), or is contained in
 *      the transliteration with at most two extra letters (`resh` → `reshit`).
 *      A prefix of a sound key is not the spelling of the word, and it is not
 *      an exact match at any distance.
 *   8  one phonetic edit away (`logoz` → `logos`)
 *   9  a whole word in the entry's **reference apparatus**: cross-references,
 *      Strong's definition, `Source:`, `BDB:`, and encyclopaedic prose. Such a
 *      match is real but is not one of this word's senses, so it is last.
 *  10  no match
 *
 * Why `phoneticDistance` is not allowed to answer this
 * ---------------------------------------------------
 * The old code promoted a **prefix** of a stored sound key to distance 0 (see
 * `phonetic-match.ts`), which put `sed`/`sedaka`, `son`/`tsone` and
 * `law`/`law-kham` in band 1 — above every entry whose own gloss is the word.
 * That is why `law` returned H3898 "to fight" and never reached H8451. A prefix
 * is a recall signal; it lives in band 7 and nowhere else.
 *
 * Why a short spelling is below the glosses, and a specific one above
 * -------------------------------------------------------------------
 * A transliteration match is an identity claim only when the string is
 * distinctive. `chesed` (six letters) is a word; `day` (three) is also an
 * English word eight hundred times more often than it is the transliteration of
 * דַּי "sufficiency". Splitting the spelling band on length is what lets both
 * `chesed` → H2617 and `day` → H3117 be right, without a word list and without
 * asking the reader which they meant.
 *
 * Why the principal gloss outranks the rest of the head
 * ----------------------------------------------------
 * This corpus writes a head line as a gloss list (`covenant, alliance, pact…`,
 * `father; (Huram)-abi; father of`) or as `gloss: qualifier` pairs (`first:
 * beginning; first: best`). The first term is the gloss the lexicon leads with.
 * H1285's is `covenant`; H3068's is `LORD`, and the same word appears only
 * inside a phrase later in its head. H2's is `father`; H29's is `Abijah`.
 * H2403's is `sin`; H5869's head mentions `eye: sin` six terms in. The
 * distinction is textual and stated by the corpus, not per-word.
 *
 * Why sense *position* is not scored
 * ----------------------------------
 * A tempting extra signal is where in a colon-separated gloss list the query
 * sits ("first: beginning" would be position 2). That signal is not sound for
 * this corpus. The head lines are `gloss: qualifier` pairs, not ranked senses:
 * H251 is `brother: male-sibling; brother: male-relative; brother: compatriot`,
 * and H7225 is `first: beginning; first: best` — the colon disambiguates the
 * gloss ("first, in the sense of beginning"), it does not order two senses.
 * Likewise the `KJV:` and `Usage:` lists are alphabetically sorted, so their
 * order carries no prominence. Scoring position would encode a meaning the
 * data does not have, so frequency stays the only intra-band tiebreak.
 *
 * Pure: no I/O, no module state, no dependency on request ordering.
 */

import { soundKey, bestPhoneticDistance, bestSoundKeyPrefix } from '@/lib/services/phonetic-match'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * A matched spelling is specific enough to mean "this is the word" at five
 * letters. Below that it collides with ordinary English: `day`, `law`, `sin`,
 * `son`, `bar`, `ben`, `yom`. See the band table.
 */
const SPECIFIC_SPELLING_MIN_LENGTH = 5

/** Lower is better; see the band table in the module comment. */
export const LEXICON_RANK = {
  strongsNumber: 0,
  spelling: 1,
  headSense: 2,
  headMention: 3,
  outlineSense: 4,
  usageSense: 5,
  spellingShort: 6,
  spellingPartial: 7,
  phoneticNear: 8,
  referenceMention: 9,
  none: 10,
} as const

/** The fields ranking reads. `LexiconEntry` satisfies this structurally. */
export interface RankableEntry {
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  frequency: number
}

export interface LexiconRankExplanation {
  /** Rank band; lower is better. */
  tier: number
  /** Which rule fired, for diagnostics and tests. Never shown to a reader. */
  rule: string
  /** Where in the definition the match was found, when it was a gloss match. */
  region?: GlossRegion
}

/**
 * The four structural parts of a stored definition, in decreasing order of
 * authority. `head`, `outline` and `usage` are the entry's own gloss text;
 * `reference` is everything else the entry carries.
 */
export type GlossRegion = 'head' | 'outline' | 'usage' | 'reference'

export interface GlossRegions {
  head: string
  outline: string
  usage: string
  reference: string
}

const EMPTY_REGIONS: GlossRegions = { head: '', outline: '', usage: '', reference: '' }

/**
 * Markers that end the entry's own sense text. Each one starts a run that is
 * classified by its tag rather than by position, because their order varies
 * between rows (`Variants:` and `Also means:` swap places, `Usage:` appears
 * before or after `Source:`).
 */
const APPARATUS_MARKERS: ReadonlyArray<{ marker: RegExp; region: 'usage' | 'reference' }> = [
  { marker: /\bvariants:/gi, region: 'reference' },
  { marker: /strong['’]?s definition:/gi, region: 'reference' },
  { marker: /\bsource:/gi, region: 'reference' },
  { marker: /\busage:/gi, region: 'usage' },
  { marker: /\bbdb:/gi, region: 'reference' },
  { marker: /\balso means:/gi, region: 'reference' },
  { marker: /\balso named:/gi, region: 'reference' },
  { marker: /\baramaic equivalent:/gi, region: 'reference' },
  { marker: /\bcompare also/gi, region: 'reference' },
  { marker: /\bcombined with/gi, region: 'reference' },
  { marker: /\bkjv:/gi, region: 'usage' },
  { marker: /§/g, region: 'reference' },
]

/** A numbered sense marker such as `1)`, `1a)`, `1a1)`. */
const NUMBERED_SENSE = /\d+[a-z]?\)/i

/**
 * Split a stored definition into its structural parts.
 *
 * The head gloss is the first segment of the first line, so a row that packs
 * everything onto one line separated by `|` (the Greek rows do) still yields a
 * head instead of the whole field. Everything after the first line is sense
 * text up to the first apparatus marker; that sense text is an outline only
 * when it actually carries numbered sense markers — a proper name's entry is
 * prose and belongs with the reference apparatus.
 */
export function splitGlossRegions(definition: string): GlossRegions {
  if (!definition) return EMPTY_REGIONS
  const text = definition.replace(/\r\n?/g, '\n')
  const breakIndex = text.indexOf('\n')
  const firstLine = breakIndex < 0 ? text : text.slice(0, breakIndex)
  const body = breakIndex < 0 ? '' : text.slice(breakIndex + 1)

  const firstLineSegments = firstLine.split('|')
  const head = firstLineSegments[0].trim()
  let usage = ''
  let reference = ''
  for (const segment of firstLineSegments.slice(1)) {
    if (/^\s*(kjv|usage):/i.test(segment)) usage += ` ${segment.trim()}`
    else reference += ` ${segment.trim()}`
  }

  const markers = collectMarkers(body)
  const sensesEnd = markers.length > 0 ? markers[0].index : body.length
  const senses = body.slice(0, sensesEnd)
  let outline = ''
  if (NUMBERED_SENSE.test(senses)) outline = senses
  else reference += ` ${senses}`

  for (let index = 0; index < markers.length; index += 1) {
    const start = markers[index].index
    const end = index + 1 < markers.length ? markers[index + 1].index : body.length
    const text = body.slice(start, end)
    if (markers[index].region === 'usage') usage += ` ${text}`
    else reference += ` ${text}`
  }

  return { head, outline, usage, reference }
}

function collectMarkers(body: string): Array<{ index: number; region: 'usage' | 'reference' }> {
  const found: Array<{ index: number; region: 'usage' | 'reference' }> = []
  for (const { marker, region } of APPARATUS_MARKERS) {
    marker.lastIndex = 0
    let match = marker.exec(body)
    while (match) {
      found.push({ index: match.index, region })
      match = marker.exec(body)
    }
  }
  return found.sort((left, right) => left.index - right.index)
}

/** Fold a gloss word for comparison: accents dropped, lowercased, `a`–`z` only. */
function foldGlossWord(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
}

/**
 * Words of a gloss region: accents and punctuation dropped, short words kept
 * out.
 *
 * A hyphenated compound is **one word**, not its parts. `daughter-in-law` does
 * not gloss `law`, and `son-in-law` does not gloss `son`; splitting on the
 * hyphen made every in-law entry a head-gloss match for `law`. The hyphen is
 * removed before splitting so `daughter-in-law` folds to the same token a
 * reader typing it produces.
 */
function glossWords(region: string): Set<string> {
  const words = new Set<string>()
  for (const token of region.toLowerCase().replace(/-/g, '').split(/[^a-z]+/)) {
    if (token.length >= 3) words.add(token)
  }
  return words
}

/**
 * The head line's principal gloss words: the first term of the comma/semicolon
 * list, and only when that term is a bare gloss.
 *
 * A bare term is one word, or a `gloss: qualifier` pair — the two shapes this
 * corpus writes (`covenant, alliance, pact…`, `first: beginning; first: best`,
 * `son: child`). Anything longer is prose: `the covenant name of God` in
 * H3068's head is a description, `` `his father` `` in H29's head is a quoted
 * alternative, and `mercy seat` in H3727's head is a compound. None of those is
 * the entry's principal gloss of the query word.
 */
function principalHeadWords(head: string): Set<string> {
  const [first = ''] = head.split(/[,;|]/)
  if (!/^\s*[^\s:]+\s*(?::\s*[^\s:]+\s*)?$/.test(first)) return new Set()
  return glossWords(first)
}

export interface GlossMatch {
  region: GlossRegion
  /**
   * True when a `head` match sits in the head line's principal gloss. A match
   * in a later term, or inside a phrase, is real but is not this word's own
   * leading gloss.
   */
  principal: boolean
}

/** The region a single-word gloss query matches, strongest first, or `null`. */
export function locateGlossMatch(definition: string, query: string): GlossMatch | null {
  if (!definition) return null
  const word = foldGlossWord(query)
  if (word.length < 3) return null
  // Most entries do not contain the word at all; the structural split is only
  // worth doing for the ones that do. A whole-word match implies a substring
  // match, so this is a filter, not a different rule. Hyphens are folded away
  // here too, or a query like `daughter-in-law` would never reach the split.
  if (!definition.toLowerCase().replace(/-/g, '').includes(word)) return null
  const regions = splitGlossRegions(definition)
  const principal = principalHeadWords(regions.head)
  for (const region of ['head', 'outline', 'usage', 'reference'] as const) {
    if (!glossWords(regions[region]).has(word)) continue
    return { region, principal: region === 'head' && principal.has(word) }
  }
  return null
}

/** The region a single-word gloss query matches, strongest first, or `null`. */
export function matchingGlossRegion(definition: string, query: string): GlossRegion | null {
  return locateGlossMatch(definition, query)?.region ?? null
}

const REGION_RANK: Record<GlossRegion, number> = {
  head: LEXICON_RANK.headSense,
  outline: LEXICON_RANK.outlineSense,
  usage: LEXICON_RANK.usageSense,
  reference: LEXICON_RANK.referenceMention,
}

/** Letters and digits only, lowercased — how a typed spelling is compared. */
export function compactSpelling(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

/**
 * Consonants of a lemma, with every combining mark removed. A reader who types
 * the consonants without pointing is asking for the same word, so the
 * unpointed form is treated as a spelling match rather than a miss.
 */
function lemmaSkeleton(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

function hasNonAscii(value: string): boolean {
  return /[^\x00-\x7f]/.test(value)
}

/**
 * Score one entry against one query. `query` must already be cleaned (see
 * `cleanLexiconQuery`) and lowercased by the caller.
 */
export function rankLexiconEntry(word: RankableEntry, query: string): LexiconRankExplanation {
  if (!query) return { tier: LEXICON_RANK.spelling, rule: 'empty query' }

  const compactQuery = compactSpelling(query)
  const transliteration = compactSpelling(word.transliteration)
  const phonetic = compactSpelling(word.phonetic)

  // An entry's number is its identity. Compared before anything else, and only
  // against a non-empty query spelling so an empty field cannot equal it.
  if (word.strongsNumber && word.strongsNumber.toLowerCase() === query) {
    return { tier: LEXICON_RANK.strongsNumber, rule: 'strongs number' }
  }

  // What the entry *means*. A whole word in the entry's own gloss is evidence
  // that the entry is the word the reader asked about; a bare gloss term is the
  // lexicographer's own gloss, while a word inside a longer phrase in the head
  // is prose about the word.
  const gloss = locateGlossMatch(word.definition, query)
  if (gloss) {
    const tier =
      gloss.region === 'head'
        ? (gloss.principal ? LEXICON_RANK.headSense : LEXICON_RANK.headMention)
        : REGION_RANK[gloss.region]
    return {
      tier,
      rule: `gloss (${gloss.region}${gloss.region === 'head' && !gloss.principal ? ', secondary' : ''})`,
      region: gloss.region,
    }
  }

  // The spelling itself, when the matched string is specific enough to be an
  // identity claim. Both sides must carry information: a null `phonetic` column
  // folds to the empty string, and an Original-script query folds to the empty
  // string too, so comparing them without this guard makes every
  // phonetically-empty entry an exact match for every Hebrew or Greek query.
  // A single character is not a spelling either — that is what the alphabet
  // browse is for.
  if (compactQuery.length >= 2 && (transliteration === compactQuery || phonetic === compactQuery)) {
    return { tier: spellingTier(compactQuery.length), rule: 'spelling' }
  }

  // Same for a lemma typed in its own script, pointed or not. A lemma is
  // always specific: no three-letter English word folds to the same string.
  if (hasNonAscii(query) && word.lemma) {
    if (word.lemma.normalize('NFC') === query.normalize('NFC')) {
      return { tier: LEXICON_RANK.spelling, rule: 'lemma' }
    }
    const typed = lemmaSkeleton(query)
    if (typed && typed === lemmaSkeleton(word.lemma)) {
      return { tier: LEXICON_RANK.spelling, rule: 'lemma consonants' }
    }
  }

  // A sound key is a broad guess. It never applies to a Strong's number: digits
  // do not survive `soundKey`, so `H7225` would fold to `h` and "match" every
  // entry that reads with an h. (The number itself short-circuits in the
  // caller; this keeps the fuzzy path honest for anything else.) The folded key
  // is the length that decides specificity: `chesed`/`hesed` is a word,
  // `son`/`tson` is a collision.
  if (!/\d/.test(query)) {
    const queryKey = soundKey(query)
    if (queryKey.length >= 2 && (soundKey(word.phonetic) === queryKey || soundKey(word.transliteration) === queryKey)) {
      return { tier: spellingTier(queryKey.length), rule: 'sound key' }
    }
  }

  // A partial spelling is not the spelling. `sed` is a prefix of `sedaka`, and
  // `law` is a prefix of the respelling `law-kham'`; neither says the entry is
  // the word the reader typed, so both sit below every gloss band.
  if (
    compactQuery.length >= 3 &&
    (bestSoundKeyPrefix(query, [word.phonetic, word.transliteration]) ||
      nearContainment(compactQuery, transliteration) ||
      nearContainment(compactQuery, phonetic))
  ) {
    return { tier: LEXICON_RANK.spellingPartial, rule: 'spelling partial' }
  }

  const distance = bestPhoneticDistance(query, [word.phonetic, word.transliteration])
  if (distance === 1) return { tier: LEXICON_RANK.phoneticNear, rule: 'phonetic distance 1' }

  return { tier: LEXICON_RANK.none, rule: 'no match' }
}

/**
 * Which spelling band a matched key of this length takes. Four letters or fewer
 * is also an ordinary English word far more often than it is a transliteration,
 * so it sits below the gloss bands; five or more is specific. See the band
 * table.
 */
function spellingTier(keyLength: number): number {
  return keyLength >= SPECIFIC_SPELLING_MIN_LENGTH ? LEXICON_RANK.spelling : LEXICON_RANK.spellingShort
}

function nearContainment(needle: string, haystack: string): boolean {
  return haystack.includes(needle) && haystack.length <= needle.length + 2
}

/**
 * Total order over scored hits: band, then frequency (higher first), then
 * Strong's number, then the written forms. The last three keys exist only so
 * that two entries with the same band always appear in the same order — a
 * tiebreak on frequency alone is not a total order, and an unstable page
 * between two identical requests is a bug a reader can see.
 */
export function compareRanked(
  left: { rank: number; word: RankableEntry },
  right: { rank: number; word: RankableEntry },
): number {
  if (left.rank !== right.rank) return left.rank - right.rank
  if (left.word.frequency !== right.word.frequency) return right.word.frequency - left.word.frequency
  const byNumber = strongsOrderKey(left.word.strongsNumber) - strongsOrderKey(right.word.strongsNumber)
  if (byNumber !== 0 && Number.isFinite(byNumber)) return byNumber
  const byStrongs = left.word.strongsNumber.localeCompare(right.word.strongsNumber)
  if (byStrongs !== 0) return byStrongs
  const byTransliteration = left.word.transliteration.localeCompare(right.word.transliteration)
  if (byTransliteration !== 0) return byTransliteration
  return left.word.lemma.localeCompare(right.word.lemma)
}

/**
 * A sortable number from a Strong's id: `H9008` < `H9042` < `H10000`, so the
 * corpus's own numbering reads in order instead of alphabetically.
 */
function strongsOrderKey(strongsNumber: string): number {
  const match = strongsNumber.match(/^([A-Za-z]*)(\d+)/)
  if (!match) return Number.MAX_SAFE_INTEGER
  const prefix = match[1].toUpperCase()
  const letter = prefix ? prefix.charCodeAt(0) * 1e9 : 0
  return letter + Number(match[2])
}

/**
 * The single Strong's number a query names, or `null`.
 *
 * `H7225`, `h7225` and `H07225` all name H7225. A numeral without a language
 * letter is not treated as a number: `7225` would otherwise be ambiguous
 * between Hebrew and Greek numbering.
 */
export function strongsNumberQuery(query: string): string | null {
  const compact = query.trim().replace(/\s+/g, '')
  if (!/^[HGA]\d{1,5}$/i.test(compact)) return null
  return normalizeStrongsId(compact)
}
