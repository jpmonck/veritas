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
 *   1  **identity**: an exact statement about this entry.
 *      · The stored transliteration or lemma equals what the reader typed, at
 *        **any** length. Typing `ben` is H1121 בֵּן's transliteration, and
 *        H1121 is one of the most frequent words in the corpus; a four-letter
 *        gate must never demote that.
 *      · The word typed is the entry's own **principal gloss** — the first term
 *        of the head's comma/semicolon list, where that term is a bare gloss
 *        (one word, or a `gloss: qualifier` pair: `first: beginning`,
 *        `son: child`).
 *      Both are exact, so the corpus's **frequency** decides between them:
 *      `day` is H1767 דַּי's transliteration (39) and H3117 יוֹם's gloss
 *      (2303), and the more frequent entry is the one a reader means. Length
 *      is not a signal here; it was only ever a proxy for "is an English
 *      word", and it is the wrong proxy.
 *   2  an **attested bound-prefix composition**: the typed key reads as a bound
 *      morpheme from the H9000 inventory plus this entry's core, and the
 *      corpus actually writes that two-part form. A composition that no stored
 *      occurrence attests is not offered at all. Never above identity.
 *   3  a whole word anywhere else in the head line — a later term in the gloss
 *      list, a word inside a phrase, or a proper name's prose. H3068's
 *      `the covenant name of God` and H5869's `eye: sin` are mentions, not the
 *      entry's principal gloss.
 *   4  a whole word anywhere in the entry's **numbered sense outline**
 *   5  a whole word in the entry's **usage list** (`Usage:` / `KJV:`), which
 *      is a list of the translations this word is rendered by
 *   6  a **short sound coincidence**: the stored transliteration or respelling
 *      equals the typed string (or is within one letter of it), but the string
 *      is four letters or fewer. `law` is also H3809 לָא's stored respelling,
 *      H6086 עֵץ is stored as `ets` for a reader typing `etz`. A short string
 *      is an ordinary English word far more often than it is a transliteration,
 *      so it sits below every gloss band.
 *   7  a **short sound-alike**: the sound key matches, the key is four letters
 *      or fewer, and the stored spelling is further than one letter away
 *      (`etz` vs H784 אֵשׁ `esh`). Same reasoning, weaker evidence.
 *   8  a **partial** spelling — the query is a prefix of the stored sound key
 *      with at most three extra letters (`sed` → `sedaka`), or is contained in
 *      the transliteration with at most two extra letters (`resh` → `reshit`).
 *      A prefix of a sound key is not the spelling of the word, and it is not
 *      an exact match at any distance.
 *   9  one phonetic edit away (`logoz` → `logos`)
 *  10  a whole word in the entry's **reference apparatus**: cross-references,
 *      Strong's definition, `Source:`, `BDB:`, and encyclopaedic prose. Such a
 *      match is real but is not one of this word's senses, so it is last.
 *  11  no match
 *
 * Why `phoneticDistance` is not allowed to answer this
 * ---------------------------------------------------
 * The old code promoted a **prefix** of a stored sound key to distance 0 (see
 * `phonetic-match.ts`), which put `sed`/`sedaka`, `son`/`tsone` and
 * `law`/`law-kham` in band 1 — above every entry whose own gloss is the word.
 * That is why `law` returned H3898 "to fight" and never reached H8451. A prefix
 * is a recall signal; it lives in band 8 and nowhere else.
 *
 * Why identity is not gated on length
 * -----------------------------------
 * The length of a string is only a proxy for "is this an ordinary English
 * word". It is a bad proxy where it matters most: `ben` (three letters) is not
 * an English word at all — it is the transliteration of one of the commonest
 * Hebrew words — while `day` (also three) is an English word. The gate applied
 * to both, and `ben` fell to last place, outranked by decompositions of its own
 * string (`[Ben]jaminite`).
 *
 * Identity is therefore not gated on length. What IS gated is the weaker claim
 * that a string merely *sounds* like an entry: an exact sound key of four
 * letters or fewer (`law` → H3809 לָא) is a coincidence between two short
 * strings, and it ranks below the entry that glosses the word. When both an
 * exact transliteration and a principal gloss are in band 1, frequency decides
 * (`day` → H3117), which is the corpus's own evidence of which entry a reader
 * means.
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
 * Why Greek needs a different order
 * ---------------------------------
 * The Hebrew rows were imported from a source that writes a bare gloss list on
 * the head line. The Greek rows were imported from Strong's short definition,
 * which is a single paraphrase — `G2316 θεός` opens `a deity, especially (with
 * G3588) the supreme Divinity`; `G3056 λόγος` opens `something said (including
 * the thought)`. The words the entry is *rendered by* are in the `KJV:` list:
 * `god, god` for G2316, `word` for G3056. Scoring the head phrase and the
 * rendering list by the same Hebrew rules made the canonical noun lose to every
 * entry whose paraphrase merely mentions it — `god` put G2316 at #46 because
 * `G4151 πνεῦμα` says “God” in its head and G2316 only in `KJV:`.
 *
 * So for Greek entries the rendering list is an entry's gloss list, not an
 * incidental mention, and it ranks above the head paraphrase. The head line is
 * not a gloss *list* in Greek, because it is paraphrase: `G4336
 * προσεύχομαι` opens `to pray to God`, and that is a sentence, not the entry's
 * gloss of “god”. A `+`/`X`-marked rendering does not claim the gloss band
 * either (`+ God forbid` under G3361 “not” is a compound rendering, not the
 * entry's meaning). The Hebrew order is left untouched because its head line
 * really is the gloss list.
 *
 * A Greek head that **opens with one bare word** is the exception, and it keeps
 * the identity band: `G26 ἀγάπη` opens `love, i.e. affection or benevolence`,
 * and `G4442 πῦρ` opens `"fire" (literally or figuratively…)`. Those are the
 * entry's own leading gloss, in the same shape as the Hebrew rows. Without this
 * exception, promoting the rendering list demoted them: `love` went to G2309
 * θέλω (“to will”, one item in a fifteen-item KJV list) and `fire` to G5457
 * φῶς (“light”, whose KJV list also says `fire`). A phrase head (`to love`, `a
 * "father"`, `father as a vocative`) is prose about the word and stays below
 * the rendering list.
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
import {
  hebrewPluralSpellings,
  hebrewSpellingAliasKey,
  hebrewSpellingAliasKeys,
} from '@/lib/services/transliteration-match'

/**
 * The length at which an exact **sound key** is specific enough to mean "this
 * is the word". Below it, the same key can be produced by an ordinary English
 * word and a short Hebrew respelling (`law` → H3809 לָא), so the match ranks
 * with the other short coincidences, below the gloss bands. Identity from the
 * transliteration or lemma itself is never gated on length.
 */
const SPECIFIC_SOUND_KEY_MIN_LENGTH = 5

/** Lower is better; see the band table in the module comment. */
export const LEXICON_RANK = {
  strongsNumber: 0,
  /** An exact statement about the entry: its spelling, or its principal gloss. */
  identity: 1,
  /** Spelled `spelling` by call sites that mean the spelling half of identity. */
  spelling: 1,
  /** Spelled `headSense` by call sites that mean the gloss half of identity. */
  headSense: 1,
  prefixed: 2,
  /**
   * A Greek entry's **rendering list** match. Greek Strong's rows do not write a
   * head gloss on its own line the way the Hebrew rows do: the head is a
   * paraphrase (`something said (including the thought)`), and the words the
   * entry is actually rendered by live in the `KJV:` / `Usage:` list. A match
   * there is the entry's gloss, not a passing mention, so it sits above the head
   * prose (`headMention`) and directly below a leading head gloss.
   *
   * Band 2 is safe to reuse because bound-prefix composition is Hebrew-only
   * (`prefixedMatchFor` and `findPrefixedEntries` return nothing for Greek), so
   * no Greek entry can ever take the `prefixed` band.
   */
  greekRendering: 2,
  /**
   * An **exact inflected spelling** of this entry — a documented case ending of
   * the entry's own lemma (`theou` for `theos`, `patros` for `patēr`), or a
   * Hebrew core's construct/vowel-elided spelling (`brit` for `berit`, `bnei`
   * for `ben`). Both are spellings of *this* entry, not neighbours: the search
   * generates them from the entry and only an exact match counts.
   *
   * It shares band 2 with `prefixed` and `greekRendering` because the three
   * cannot compete for one query: bound-prefix composition is Hebrew-only and
   * Greek inflection is Greek-only, and neither is an English gloss.
   */
  inflected: 2,
  headMention: 3,
  outlineSense: 4,
  usageSense: 5,
  spellingShort: 6,
  spellingSoundalike: 7,
  spellingPartial: 8,
  phoneticNear: 9,
  referenceMention: 10,
  none: 11,
} as const

/** The fields ranking reads. `LexiconEntry` satisfies this structurally. */
export interface RankableEntry {
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  frequency: number
  /**
   * Which catalogue the row came from. Optional so a caller that ranks a bare
   * fixture row does not have to state it; when absent the Strong's letter
   * decides (`G…` is Greek, everything else Hebrew/Aramaic).
   */
  language?: string
}

export interface LexiconRankExplanation {
  /** Rank band; lower is better. */
  tier: number
  /** Which rule fired, for diagnostics and tests. Never shown to a reader. */
  rule: string
  /** Where in the definition the match was found, when it was a gloss match. */
  region?: GlossRegion
  /**
   * True when a spelling matched only through the documented transliteration
   * equivalences (bet/vet v~b, kaf k~kh~ch, tsadi ts~tz, dagesh doubling, final
   * matter lectionis h). Such a match shares the identity band — it is the same
   * word — but loses to a literal spelling when frequency also ties.
   */
  alias?: boolean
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
 * Fold one gloss region for word comparison: lowercased, `a`–`z` only, with the
 * two marks this corpus uses *inside* a word removed first.
 *
 * A hyphenated compound is **one word**, not its parts. `daughter-in-law` does
 * not gloss `law`, and `son-in-law` does not gloss `son`; splitting on the
 * hyphen made every in-law entry a head-gloss match for `law`. The hyphen is
 * removed before splitting so `daughter-in-law` folds to the same token a
 * reader typing it produces.
 *
 * Square brackets are an annotation *inside* a headword, not a word boundary.
 * `[Ben]jaminite` (H3228) and `[Ben]jamin` (H3225) print the Benjaminite clan
 * name with the part that corresponds to the Hebrew element bracketed; the
 * gloss is one name, not two words, and it is not a gloss of `ben`. Removing
 * the brackets keeps the name whole (`benjaminite`) so a reader typing the
 * name still finds it, while `ben` no longer matches a bracketed fragment.
 * A wholly bracketed gloss (`[the]`, H9009) survives unchanged, because its
 * brackets enclose the whole token rather than splitting one.
 */
function foldGlossText(region: string): string {
  return region.toLowerCase().replace(/-/g, '').replace(/[[\]]/g, '')
}

function glossWords(region: string): Set<string> {
  const words = new Set<string>()
  for (const token of foldGlossText(region).split(/[^a-z]+/)) {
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
  /**
   * Greek rows only: which part of the row matched. Greek head lines are
   * paraphrase prose, so the `KJV:`/`Usage:` rendering list is distinguished
   * from a passing mention:
   *
   *  · `rendering` — the whole item is the query (`God`, `fear`, `word`).
   *  · `phrase` — the query is one word of a multi-word rendering
   *    (`bring word`, `light on`), i.e. the entry is rendered by a phrase, not
   *    by the word alone.
   *  · `variant` — a rendering the corpus marks `+` (used in combination) or
   *    `X` (supplied word), e.g. `+ God forbid` under G3361 “not”.
   */
  greek?: 'rendering' | 'phrase' | 'variant'
}

/** Strip the `KJV:`/`Usage:` tag from a usage region. */
function stripUsageTag(region: string): string {
  return region.replace(/\b(kjv|usage):/gi, ' ')
}

interface GreekRenderingItem {
  words: string[]
  /** Strong's marks the item with `+` (combination) or `X` (supplied word). */
  marked: boolean
}

/**
 * Split a Greek rendering list into its items, with parenthetical qualifiers
 * removed first.
 *
 * Parentheses are qualifiers on a whole-item rendering, not extra senses:
 * `(be-)love(-ed)` is the single rendering `love`, `(most) holy (one, thing)`
 * contains the whole item `holy`, and `god(-ly, -ward)` is `god`. Removing them
 * before splitting also stops a comma *inside* a parenthesis from inventing two
 * items (`(one, thing)`).
 */
function greekRenderingItems(usage: string): GreekRenderingItem[] {
  const text = stripUsageTag(usage).replace(/\([^)]*\)/g, ' ')
  const items: GreekRenderingItem[] = []
  for (const segment of text.split(/[,;]/)) {
    const trimmed = segment.trim().replace(/\s+/g, ' ')
    if (!trimmed) continue
    const marked = /^[+xX](?:\s|$)/.test(trimmed)
    const words = (trimmed.replace(/^[+xX]\s*/, '').toLowerCase().match(/[a-z]+/g) ?? [])
    if (words.length > 0) items.push({ words, marked })
  }
  return items
}

/**
 * How the rendering list carries the query, or `null`.
 *
 * `rendering` means one item *is* the word; `phrase` means the word occurs
 * inside a multi-word rendering (`bring word` under G2036 “to say”); `variant`
 * means every occurrence is marked. The distinctions are what keep G2036 (say)
 * and G4098 (fall, `light on`) out of the gloss band for `word`/`light`, while
 * G3056 λόγος (`word`) and G5457 φῶς (`light`) are in it.
 */
function greekRenderingMatch(
  usage: string,
  word: string,
): 'rendering' | 'phrase' | 'variant' | null {
  if (!usage) return null
  let phrase = false
  let variant = false
  for (const item of greekRenderingItems(usage)) {
    if (!item.words.includes(word)) continue
    if (!item.marked) {
      if (item.words.length === 1) return 'rendering'
      phrase = true
    } else {
      variant = true
    }
  }
  return phrase ? 'phrase' : variant ? 'variant' : null
}

/**
 * The Greek head's leading gloss, when that gloss is a *single bare word*.
 *
 * Parentheses are stripped before the comma split because the corpus writes
 * qualifiers around a comma — `"fire" (literally or figuratively, specially,
 * lightning)` — and splitting first would cut the head inside the parenthesis.
 * The first term must be **one** token counting every word, not just the words
 * long enough to be a gloss: `my God`, `a word`, `to grace` and `in fear` are
 * phrases, and reading them as bare glosses let G2241, G2031, G5487 and G1719
 * displace the entries that really gloss “God”, “word”, “grace” and “fear”.
 * A phrase head (`to love (in a social or moral sense)`, `a "father"`, `father
 * as a vocative`) is prose about the word, not a leading gloss.
 */
function greekPrincipalWords(head: string): Set<string> {
  const bare = head.replace(/\([^)]*\)/g, ' ')
  const [first = ''] = bare.split(/[,;|]/)
  const tokens = first
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
  return tokens.length === 1 ? new Set(tokens) : new Set()
}

/**
 * The region a single-word gloss query matches, strongest first, or `null`.
 *
 * The two languages have different row shapes and therefore different
 * strongest-first orders:
 *
 * · Greek — a single-word leading head gloss, then the `KJV:`/`Usage:`
 *   rendering list, then a head mention, then a marked rendering, then the
 *   reference apparatus. `G4336` opens `to pray to God`, which is prose, not the
 *   entry's gloss of “god”; but `G26` opens `love, i.e. …`, which is.
 * · Hebrew/Aramaic — head, outline, usage, reference (unchanged).
 */
export function locateGlossMatch(
  definition: string,
  query: string,
  language: 'greek' | 'hebrew' = 'hebrew',
): GlossMatch | null {
  if (!definition) return null
  const word = foldGlossWord(query)
  if (word.length < 3) return null
  // Most entries do not contain the word at all; the structural split is only
  // worth doing for the ones that do. A whole-word match implies a substring
  // match, so this is a filter, not a different rule. Hyphens and brackets are
  // folded away here too, or a query like `daughter-in-law` or `benjaminite`
  // would never reach the split.
  if (!foldGlossText(definition).includes(word)) return null
  const regions = splitGlossRegions(definition)

  if (language === 'greek') {
    if (greekPrincipalWords(regions.head).has(word)) {
      return { region: 'head', principal: true }
    }
    const rendering = greekRenderingMatch(regions.usage, word)
    if (rendering === 'rendering') return { region: 'usage', principal: false, greek: 'rendering' }
    if (glossWords(regions.head).has(word)) return { region: 'head', principal: false }
    if (glossWords(regions.outline).has(word)) return { region: 'outline', principal: false }
    if (rendering === 'phrase') return { region: 'usage', principal: false, greek: 'phrase' }
    if (rendering === 'variant') return { region: 'usage', principal: false, greek: 'variant' }
    if (glossWords(regions.reference).has(word)) return { region: 'reference', principal: false }
    return null
  }

  const principal = principalHeadWords(regions.head)
  for (const region of ['head', 'outline', 'usage', 'reference'] as const) {
    if (!glossWords(regions[region]).has(word)) continue
    return { region, principal: region === 'head' && principal.has(word) }
  }
  return null
}

/* ---------------------------------------------------------------------------
 * The band a *phrase component* earns from an English gloss word
 * ------------------------------------------------------------------------- */

/**
 * Why this is a separate function from `locateGlossMatch`
 * ------------------------------------------------------
 * Single-word search may rank a word on *any* part of the entry, because its
 * answer is a ranked list: the reader sees the order and decides. A phrase
 * component is different in kind — it is **a claim that the text's token is
 * this word**, and the verse is cited without a ranking to soften it. So the
 * only bands a phrase component may count on are the ones that state an
 * identity:
 *
 *   · a **head gloss term that is one bare word** (or `to <verb>`, this
 *     corpus's shape for a verb's gloss, or `word: qualifier`). A head line is
 *     a gloss list; a term of one word is a gloss, not prose. This is why
 *     H5769's `forever, everlasting, eternal, ancient, perpetual` identifies
 *     `everlasting`, and why a *mention* inside `the covenant name of God`
 *     does not identify `god` for H3068;
 *   · the **exact spelling / number**, handled by the caller in band 0–2;
 *   · Greek's `KJV:` **rendering list**, which for Greek rows *is* the gloss
 *     list (a single-word item is a rendering; `locateGlossMatch` already
 *     ranks it at band 2).
 *
 * Every other place the word can appear — a head term of two or more words, a
 * numbered sense outline, the `Usage:` rendering list of a Hebrew row, the
 * reference prose — is a **mention**. Those are not dropped: the caller keeps
 * them in a separate, separately-labelled class, never in the headline count.
 *
 * The distinction is textual (the shape of the term), not per-word, and it
 * cannot drop a real word silently: a word reachable only through a mention is
 * reported as such, with its band, instead of being counted as the word.
 */
export interface PhraseGlossMatch {
  /** Relevance band, same scale as `LEXICON_RANK`. */
  tier: number
  region: GlossRegion
  /** True when the band states an identity (bands 1–2), not a mention (3–10). */
  identifying: boolean
  /** The entry's own leading gloss, for the wider-class note. */
  principal: boolean
}

/** Bands at or below this one are an identity claim, not a mention. */
export const PHRASE_IDENTITY_MAX_TIER = 2

/**
 * The English lemma forms a gloss word may stand for.
 *
 * The catalogue writes a head gloss in the lemma (`water`, `resting`,
 * `shepherd`) while a reader types the inflected form (`waters`) or the base
 * (`rest`). Folding **both sides** to the same small set is what lets
 * `waters` reach H4325's `water` and `rest` reach H4496's `resting` without
 * any hand-written synonym list. Only the productive English endings are
 * folded; a word under three letters is not a gloss at all.
 */
export function glossStems(value: string): Set<string> {
  const word = foldGlossWord(value)
  const stems = new Set<string>()
  if (word.length < 3) return stems
  const add = (stem: string) => {
    if (stem.length >= 3) stems.add(stem)
  }
  stems.add(word)
  if (word.length >= 5 && word.endsWith('ies')) add(`${word.slice(0, -3)}y`)
  if (word.length >= 5 && word.endsWith('es')) add(word.slice(0, -2))
  if (word.length >= 4 && word.endsWith('s') && !word.endsWith('ss')) add(word.slice(0, -1))
  if (word.length >= 6 && word.endsWith('ing')) {
    const base = word.slice(0, -3)
    add(base)
    add(`${base}e`)
  }
  if (word.length >= 5 && word.endsWith('ed')) {
    const base = word.slice(0, -2)
    add(base)
    add(`${base}e`)
  }
  return stems
}

/** True when two gloss words are the same English word in another form. */
export function sameGlossWord(left: string, right: string): boolean {
  const first = glossStems(left)
  if (first.size === 0) return false
  for (const stem of glossStems(right)) {
    if (first.has(stem)) return true
  }
  return false
}

/**
 * The words of one head term, when that term is a bare gloss.
 *
 * `water` → `water`; `to love` → `love` (this corpus writes a verb's gloss with
 * `to`); `first: beginning` → both segments are read the same way. A term of
 * two or more words that is not `to <verb>` is prose (`the covenant name of
 * God`, `divine beings`, `his father`) and is not a gloss.
 */
function bareGlossWords(term: string): string[] {
  const words: string[] = []
  for (const segment of term.split(':')) {
    const tokens = foldGlossText(segment).match(/[a-z]+/g) ?? []
    if (tokens.length === 0) continue
    if (tokens.length === 1) {
      words.push(tokens[0])
      continue
    }
    if (tokens.length === 2 && tokens[0] === 'to') words.push(tokens[1])
  }
  return words
}

/**
 * Does a head line contain the query as one of its bare gloss terms?
 */
function headGlossMatch(head: string, stems: Set<string>): boolean {
  if (!head || stems.size === 0) return false
  for (const term of head.split(/[,;|]/)) {
    for (const word of bareGlossWords(term)) {
      for (const stem of glossStems(word)) {
        if (stems.has(stem)) return true
      }
    }
  }
  return false
}

/** Does a region contain the query as a whole word, in any English form? */
function regionGlossMatch(region: string, stems: Set<string>): boolean {
  if (!region || stems.size === 0) return false
  for (const token of foldGlossText(region).split(/[^a-z]+/)) {
    if (token.length < 3) continue
    for (const stem of glossStems(token)) {
      if (stems.has(stem)) return true
    }
  }
  return false
}

export function locatePhraseGloss(
  definition: string,
  query: string,
  language: 'greek' | 'hebrew' = 'hebrew',
): PhraseGlossMatch | null {
  if (!definition) return null
  const stems = glossStems(query)
  if (stems.size === 0) return null
  // Cheap filter: the word has to be somewhere in the field for any band to
  // fire. A stem is a prefix of the word in every case this function handles,
  // so testing the full word would miss `rest`/`resting`; test the region for
  // any of the stems instead.
  const folded = foldGlossText(definition)
  let present = false
  for (const stem of stems) {
    if (folded.includes(stem)) {
      present = true
      break
    }
  }
  if (!present) return null

  const regions = splitGlossRegions(definition)

  if (language === 'greek') {
    // Greek rows: the rendering list is the gloss list (see `locateGlossMatch`).
    const gloss = locateGlossMatch(definition, query, 'greek')
    if (!gloss) return null
    const tier = glossTier(gloss, true)
    return {
      tier,
      region: gloss.region,
      identifying: tier <= PHRASE_IDENTITY_MAX_TIER,
      principal: gloss.principal,
    }
  }

  const principal = principalHeadWords(regions.head)
  const bare = headGlossMatch(regions.head, stems)
  if (bare) {
    let leading = false
    for (const word of principal) {
      if (sameGlossWord(word, query)) leading = true
    }
    return { tier: LEXICON_RANK.headSense, region: 'head', identifying: true, principal: leading }
  }
  if (regionGlossMatch(regions.head, stems)) {
    return { tier: LEXICON_RANK.headMention, region: 'head', identifying: false, principal: false }
  }
  if (regionGlossMatch(regions.outline, stems)) {
    return { tier: LEXICON_RANK.outlineSense, region: 'outline', identifying: false, principal: false }
  }
  if (regionGlossMatch(regions.usage, stems)) {
    return { tier: LEXICON_RANK.usageSense, region: 'usage', identifying: false, principal: false }
  }
  if (regionGlossMatch(regions.reference, stems)) {
    return { tier: LEXICON_RANK.referenceMention, region: 'reference', identifying: false, principal: false }
  }
  return null
}

/** The region a single-word gloss query matches, strongest first, or `null`. */
export function matchingGlossRegion(
  definition: string,
  query: string,
  language: 'greek' | 'hebrew' = 'hebrew',
): GlossRegion | null {
  return locateGlossMatch(definition, query, language)?.region ?? null
}

const REGION_RANK: Record<GlossRegion, number> = {
  head: LEXICON_RANK.headSense,
  outline: LEXICON_RANK.outlineSense,
  usage: LEXICON_RANK.usageSense,
  reference: LEXICON_RANK.referenceMention,
}

/**
 * The band a gloss match earns. See the two orderings in `locateGlossMatch`:
 * the Greek rendering list is a gloss list (band 2), the Hebrew usage list is
 * still below the numbered senses (band 5).
 */
export function glossTier(gloss: GlossMatch, greek: boolean): number {
  if (greek && gloss.region === 'usage') {
    return gloss.greek === 'rendering' ? LEXICON_RANK.greekRendering : LEXICON_RANK.usageSense
  }
  if (gloss.region === 'head') {
    return gloss.principal ? LEXICON_RANK.headSense : LEXICON_RANK.headMention
  }
  return REGION_RANK[gloss.region]
}

/** True when the row is Greek, by its explicit language or its number. */
function isGreekEntry(word: RankableEntry): boolean {
  if (word.language) return word.language.toLowerCase() === 'greek'
  return /^G\d/i.test(word.strongsNumber)
}

/** Letters and digits only, lowercased — how a typed spelling is compared. */
export function compactSpelling(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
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
  // is prose about the word. Greek rows are read in their own order (the
  // `KJV:`/`Usage:` rendering list is the gloss list); see `locateGlossMatch`.
  const greek = isGreekEntry(word)
  const gloss = locateGlossMatch(word.definition, query, greek ? 'greek' : 'hebrew')
  const glossRank = gloss
    ? {
        tier: glossTier(gloss, greek),
        rule: `gloss (${gloss.region}${
          gloss.region === 'head' && !gloss.principal ? ', secondary' : ''
        }${gloss.greek === 'rendering' ? ', rendering' : ''}${
          gloss.greek === 'phrase' ? ', phrase rendering' : ''
        }${gloss.greek === 'variant' ? ', marked rendering' : ''})`,
        region: gloss.region,
      }
    : null

  // The spelling itself. An exact transliteration is an identity claim at any
  // length: `ben` is H1121's transliteration, and being three letters long does
  // not make it less the word the reader typed. Both sides must carry
  // information: a null `phonetic` column folds to the empty string, and an
  // Original-script query folds to the empty string too, so comparing them
  // without this guard makes every phonetically-empty entry an exact match for
  // every Hebrew or Greek query. A single character is not a spelling either —
  // that is what the alphabet browse is for.
  //
  // It is compared *against* the gloss rather than in front of it, because
  // neither can be allowed to hide the other. H1121's own entry mentions "ben"
  // in its reference apparatus (`A sub-meaning of ben …`), and H1323's mentions
  // `bat` (`Also means: bat`); if that mention decided the tier, the exact
  // spelling of the word would be ranked below a note about it. Conversely a
  // four-letter *coincidence* must not outrank an entry that glosses the word.
  const spelling = exactSpellingMatch(word, query, compactQuery, transliteration, phonetic, greek)
  if (spelling && (!glossRank || spelling.tier <= glossRank.tier)) return spelling
  if (glossRank) return glossRank

  // A sound key is a broad guess. It never applies to a Strong's number: digits
  // do not survive `soundKey`, so `H7225` would fold to `h` and "match" every
  // entry that reads with an h. (The number itself short-circuits in the
  // caller; this keeps the fuzzy path honest for anything else.) The folded key
  // is the length that decides specificity: `chesed`/`hesed` is a word,
  // `son`/`tson` is a collision.
  if (!/\d/.test(query)) {
    const queryKey = soundKey(query)
    if (queryKey.length >= 2 && (soundKey(word.phonetic) === queryKey || soundKey(word.transliteration) === queryKey)) {
      return {
        tier:
          queryKey.length >= SPECIFIC_SOUND_KEY_MIN_LENGTH
            ? LEXICON_RANK.identity
            : shortCoincidenceTier(compactQuery, word),
        rule: 'sound key',
      }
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
 * The tier of an **exact spelling** match — the stored transliteration, the
 * stored respelling, or a lemma typed in its own script — or `null`.
 *
 * The transliteration and the lemma are identity at any length. A stored
 * respelling is the corpus's pronunciation of the entry: exact at five letters
 * or more, and a short coincidence below that (`law` is H3809 לָא's respelling).
 */
function exactSpellingMatch(
  word: RankableEntry,
  query: string,
  compactQuery: string,
  transliteration: string,
  phonetic: string,
  greek: boolean,
): LexiconRankExplanation | null {
  if (compactQuery.length >= 2) {
    if (transliteration === compactQuery) {
      return { tier: LEXICON_RANK.identity, rule: 'spelling' }
    }
    if (phonetic === compactQuery) {
      return {
        tier:
          compactQuery.length >= SPECIFIC_SOUND_KEY_MIN_LENGTH
            ? LEXICON_RANK.identity
            : shortCoincidenceTier(compactQuery, word),
        rule: 'respelling',
      }
    }
  }

  // A lemma typed in its own script, pointed or not. A lemma is always
  // specific: no three-letter English word folds to the same string.
  if (hasNonAscii(query) && word.lemma) {
    if (word.lemma.normalize('NFC') === query.normalize('NFC')) {
      return { tier: LEXICON_RANK.identity, rule: 'lemma' }
    }
    const typed = lemmaSkeleton(query)
    if (typed && typed === lemmaSkeleton(word.lemma)) {
      return { tier: LEXICON_RANK.identity, rule: 'lemma consonants' }
    }
  }

  // The same Hebrew word written with a different Latin convention. This is an
  // identity claim (av/ab, melech/melek, eretz/erets) but not a *literal* one:
  // `compareRanked` puts a literal spelling ahead only after frequency ties, so
  // `av` still leads with the far more frequent H1 “father” over H5645 “cloud”.
  // Greek is excluded: its transliterations are a different system, and its
  // evidence is the rendering list, not these letter equivalences.
  if (!greek && compactQuery.length >= 2) {
    const typed = hebrewSpellingAliasKey(query)
    if (typed) {
      if (aliasSpellings(word).has(typed)) {
        return { tier: LEXICON_RANK.identity, rule: 'spelling alias', alias: true }
      }
    }
  }
  return null
}

/**
 * Every folded spelling the documented conventions allow for one stored form:
 * letter equivalences, pausal first vowel, and the plural endings a singular
 * entry is written with (`chay` → `chayim`, `suk.kah` → `sukkot`).
 *
 * The plural is included because the corpus stores the singular lemma while a
 * reader meets the plural form (`חַיִּים` *chayim*, the ordinary word for
 * “life”). It is still a spelling of that entry, not a fuzzy neighbour: the
 * query must be the stored spelling plus one of Hebrew's productive plural
 * endings. `hebrewPluralSpellings` attaches the ending to the canonical key
 * only — never to the literal or pausal fallback, which is what let הֶאָח
 * “Aha!” answer `ha'achot` (“the sisters”). A vowel is *not* elided here (that
 * is a core rule, not a whole-form rule), or `ba'ar` would become `bar`.
 */
function aliasSpellings(word: RankableEntry): Set<string> {
  const keys = new Set<string>()
  for (const stored of [word.transliteration, word.phonetic]) {
    if (!stored) continue
    for (const key of hebrewSpellingAliasKeys(stored)) keys.add(key)
    for (const key of hebrewPluralSpellings(stored)) keys.add(key)
  }
  return keys
}

/**
 * Which band a **short** coincidence takes. Four letters or fewer is also an
 * ordinary English word far more often than it is a transliteration, so the
 * match sits below the gloss bands either way; but two coincidences are not
 * equally distant. `etz` is one letter from H6086's stored `ets` and two from
 * H784's `esh`, and the closer spelling is the better guess even though the
 * sound key is the same. See the band table.
 */
function shortCoincidenceTier(
  compactQuery: string,
  word: RankableEntry,
): number {
  const near =
    withinOneLetter(compactQuery, compactSpelling(word.transliteration)) ||
    withinOneLetter(compactQuery, compactSpelling(word.phonetic))
  return near ? LEXICON_RANK.spellingShort : LEXICON_RANK.spellingSoundalike
}

/**
 * Are two compact spellings at most one insertion, deletion or substitution
 * apart? Bounded Levenshtein; the strings are short, but this stops at the first
 * row that cannot come back within one edit.
 */
function withinOneLetter(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false
  const [short, long] = left.length <= right.length ? [left, right] : [right, left]
  let index = 0
  while (index < short.length && short[index] === long[index]) index += 1
  // A shared prefix: the remainder must be the single extra/mistyped letter.
  if (short.length === long.length) {
    return short.slice(index + 1) === long.slice(index + 1)
  }
  return short.slice(index) === long.slice(index + 1)
}

function nearContainment(needle: string, haystack: string): boolean {
  return haystack.includes(needle) && haystack.length <= needle.length + 2
}

/**
 * Total order over scored hits: band, then frequency (higher first), then
 * literal spelling before a convention alias, then Strong's number, then the
 * written forms. The remaining keys exist only so that two entries with the
 * same band always appear in the same order — a tiebreak on frequency alone is
 * not a total order, and an unstable page between two identical requests is a
 * bug a reader can see.
 *
 * Alias sits *behind* frequency deliberately. `av` is H5645 עָב “cloud”'s
 * literal transliteration and H1 אָב “father”'s bet/vet alias; both are the
 * same word the reader typed, and the corpus's frequency (1213 vs 32) says
 * which one a reader nearly always means. Only when frequency cannot separate
 * two readings does the literal spelling win.
 */
export function compareRanked(
  left: { rank: number; alias?: boolean; word: RankableEntry },
  right: { rank: number; alias?: boolean; word: RankableEntry },
): number {
  if (left.rank !== right.rank) return left.rank - right.rank
  if (left.word.frequency !== right.word.frequency) return right.word.frequency - left.word.frequency
  const byAlias = Number(left.alias === true) - Number(right.alias === true)
  if (byAlias !== 0) return byAlias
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
