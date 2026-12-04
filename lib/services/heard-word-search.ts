/**
 * The heard-word surface: what a spoken word sounds like, group by group.
 *
 * This module is the I/O half of `heard-word.ts`. It reads the same cached
 * catalogues the lexicon search reads, keeps one precomputed index per cached
 * catalogue, and assembles a payload that keeps three answers apart:
 *
 *   1. **Sounds like** — Hebrew / Aramaic / Greek lexicon candidates, scored on
 *      pronunciation only (the primary group: it is the reader's actual ask).
 *   2. **Means this word** — the entries whose own gloss is the typed word.
 *      This group is computed by the *existing* ranker and only accepts a gloss
 *      match, so it cannot leak a spelling or sound coincidence.
 *   3. **Attested Vulgate forms** — Latin, which has no lexicon and no Strong's
 *      numbers in this corpus. These are forms read out of the Clementine text,
 *      not lemmas with glosses, and they carry no gloss and no number.
 *
 * The three are never merged. A reader who types `grace` gets χάρις in the
 * meaning group (G5485's own gloss) and nothing confident in the sound group;
 * a reader who types `haris` gets χάρις in the sound group and nothing in the
 * meaning group. That separation is the point of the surface.
 */

import {
  loadCatalogForHeardWord,
  type LexiconEntry,
} from '@/lib/services/lexicon-catalog'
import { lexiconEntryHref } from '@/lib/seo/lexicon-href'
import { splitGlossRegions } from '@/lib/services/lexicon-ranking'
import {
  compareHeardCandidates,
  confidenceBand,
  describeHeardRules,
  heardBudget,
  heardKey,
  heardKeyDistance,
  looksLikeEnglishWord,
  semanticMatchFor,
  stateForCandidates,
  type HeardConfidence,
  type HeardRuleId,
  type HeardState,
  type HeardUnresolvedReason,
} from '@/lib/services/heard-word'
import { latinAttestedForms, type LatinAttestedForm } from '@/lib/services/latin-lexicon'

export const HEARD_LANGUAGES = ['hebrew', 'aramaic', 'greek', 'latin'] as const
export type HeardLanguage = (typeof HEARD_LANGUAGES)[number]
export type HeardLanguageScope = 'auto' | HeardLanguage

/** How many candidates one language group may show. */
const GROUP_LIMIT = 6
/** How many meaning matches the secondary group may show. */
const SEMANTIC_LIMIT = 8
/** How many attested Latin forms may be shown. */
const LATIN_FORM_LIMIT = 6

export interface HeardLexiconCandidate {
  language: 'hebrew' | 'aramaic' | 'greek'
  strongsNumber: string
  lemma: string
  transliteration: string
  /** The entry's own head gloss, verbatim from the stored definition. */
  gloss: string | null
  /** The corpus's own occurrence count for this entry. */
  frequency: number
  band: number
  confidence: HeardConfidence
  cost: number
  rules: HeardRuleId[]
  /** The stored pronunciation the score came from. */
  spelling: string
  prefix: boolean
  href: string
}

export interface HeardLatinCandidate {
  language: 'latin'
  /** The form as it is written in the Clementine text. */
  form: string
  /** True when the form is exactly what was typed, not merely the same sound. */
  literal: boolean
  /** The form's own recorded count, or null for an inflection of a curated entry. */
  frequency: number | null
  /** One verse where this form is recorded, when the corpus records one. */
  example: string | null
  band: number
  confidence: HeardConfidence
  cost: number
  rules: HeardRuleId[]
  spelling: string
  prefix: boolean
}

export interface HeardSemanticCandidate {
  language: 'hebrew' | 'aramaic' | 'greek'
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string | null
  frequency: number
  /** Which part of the entry matched: head gloss, sense outline, usage list. */
  region: string
  href: string
}

export interface HeardGroup {
  language: 'hebrew' | 'aramaic' | 'greek'
  state: HeardState
  candidates: HeardLexiconCandidate[]
}

export interface HeardWordPayload {
  query: string
  /** The folded sound key the query produced, for diagnostics and tests. */
  key: string
  language: HeardLanguageScope
  /** True when the typed word is an ordinary English word (see the guard). */
  looksLikeEnglish: boolean
  phonetic: {
    state: HeardState
    reason?: HeardUnresolvedReason
    groups: HeardGroup[]
    latin?: { state: HeardState; candidates: HeardLatinCandidate[] }
  }
  semantic: {
    state: 'match' | 'none' | 'unavailable'
    /** True when the meaning index has no Latin rows (Latin is not in the token tables). */
    latinHasNoLexicon: boolean
    candidates: HeardSemanticCandidate[]
  }
  diagnostics: {
    latencyMs: number
    scanned: number
    budget: number
  }
}

/**
 * Everything derived from one cached catalogue, built once per catalogue
 * object. The catalogue is replaced every ten minutes, which produces a new
 * object and therefore a new index; the old one is collected.
 */
interface HeardIndex {
  entries: readonly LexiconEntry[]
  /** Folded sound keys per entry, in the entry's own spelling order. */
  keys: string[][]
  /** The spellings those keys came from, parallel to `keys`. */
  spellings: string[][]
  /** Lower-cased definitions, for the meaning group's substring prefilter. */
  lowerDefinitions: string[]
}

const indexCache = new WeakMap<readonly LexiconEntry[], HeardIndex>()

function spellingsOf(entry: LexiconEntry): string[] {
  return [entry.transliteration, entry.phonetic].filter(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  )
}

function indexFor(entries: readonly LexiconEntry[]): HeardIndex {
  const cached = indexCache.get(entries)
  if (cached) return cached
  const spellings = entries.map(spellingsOf)
  const index: HeardIndex = {
    entries,
    spellings,
    keys: spellings.map((list) => list.map((spelling) => heardKey(spelling))),
    lowerDefinitions: entries.map((entry) => (entry.definition || '').toLowerCase()),
  }
  indexCache.set(entries, index)
  return index
}

interface LatinIndex {
  forms: LatinAttestedForm[]
  keys: string[]
}

let latinIndex: LatinIndex | null = null

function latinIndexFor(): LatinIndex {
  if (latinIndex) return latinIndex
  const forms = latinAttestedForms()
  latinIndex = { forms, keys: forms.map((form) => heardKey(form.form)) }
  return latinIndex
}

/** The first term of the entry's head gloss, which is the lexicon's own gloss. */
function headGloss(definition: string): string | null {
  if (!definition) return null
  const first = splitGlossRegions(definition).head.split(/[;|]/)[0]?.trim()
  if (!first) return null
  // A head can be a sentence about a proper name; the first clause is the gloss.
  return first.length > 120 ? `${first.slice(0, 117)}…` : first
}

function href(strongsNumber: string, language: HeardLanguage): string {
  // Aramaic rows are filed under the Hebrew numbering, so their reading is a
  // path segment rather than the `?language=aramaic` query the 2026-11-24
  // indexation pass removed.
  return lexiconEntryHref(strongsNumber, language)
}

type EntryLanguage = 'hebrew' | 'aramaic' | 'greek'

/** Greek/Aramaic entries are told apart from Hebrew by the corpus's own tables. */
function entryLanguage(entry: LexiconEntry, aramaicNumbers: ReadonlySet<string>): EntryLanguage {
  if (entry.language === 'greek' || /^G\d/i.test(entry.strongsNumber)) return 'greek'
  return aramaicNumbers.has(entry.strongsNumber) ? 'aramaic' : 'hebrew'
}

function confidenceForCost(cost: number): HeardConfidence {
  if (cost === 0) return 'exact'
  if (cost <= 0.5) return 'near'
  if (cost <= 1.0) return 'plausible'
  return 'weak'
}

/**
 * One entry's best spelling, scored and described.
 *
 * The weaker prefix signal is only consulted when no spelling came back inside
 * the budget, and it is labelled `weak` by construction: a stored sound that
 * merely continues the guess is a recall hint, not a match.
 */
interface Scored {
  band: number
  confidence: HeardConfidence
  cost: number
  spelling: string
  prefix: boolean
}

function scoreOne(
  queryKey: string,
  keys: readonly string[],
  spellings: readonly string[],
  budget: number,
): Scored | null {
  let bestCost: number | null = null
  let bestIndex = -1
  for (let k = 0; k < keys.length; k += 1) {
    const cost = heardKeyDistance(queryKey, keys[k]!)
    if (cost === null) continue
    if (bestCost === null || cost < bestCost) {
      bestCost = cost
      bestIndex = k
    }
  }
  if (bestCost !== null && bestIndex >= 0) {
    const spelling = spellings[bestIndex]!
    const confidence = confidenceForCost(bestCost)
    return {
      band: confidenceBand(confidence),
      confidence,
      cost: bestCost,
      spelling,
      prefix: false,
    }
  }
  for (let k = 0; k < keys.length; k += 1) {
    const key = keys[k]!
    if (key.length > queryKey.length && key.length <= queryKey.length + 3 && key.startsWith(queryKey)) {
      return {
        band: confidenceBand('weak'),
        confidence: 'weak',
        cost: budget,
        spelling: spellings[k]!,
        prefix: true,
      }
    }
  }
  return null
}

function scoreCatalog(
  query: string,
  queryKey: string,
  index: HeardIndex,
): Array<{ entry: LexiconEntry; score: Scored }> {
  const budget = heardBudget(queryKey.length)
  const scored: Array<{ entry: LexiconEntry; score: Scored }> = []
  for (let i = 0; i < index.entries.length; i += 1) {
    const score = scoreOne(queryKey, index.keys[i]!, index.spellings[i]!, budget)
    if (score) scored.push({ entry: index.entries[i]!, score })
  }
  return scored.sort((left, right) =>
    compareHeardCandidates(
      { ...left.score, entry: left.entry },
      { ...right.score, entry: right.entry },
    ),
  )
}

function labelCandidate(
  query: string,
  entry: LexiconEntry,
  language: EntryLanguage,
  score: Scored,
): HeardLexiconCandidate {
  return {
    language,
    strongsNumber: entry.strongsNumber,
    lemma: entry.lemma,
    transliteration: entry.transliteration,
    gloss: headGloss(entry.definition),
    frequency: entry.frequency,
    band: score.band,
    confidence: score.confidence,
    cost: Number(score.cost.toFixed(2)),
    // Computed for the candidates that are shown, not for every near match: the
    // rule table is regex work, and a scan can produce thousands of near matches.
    rules: describeHeardRules(query, score.spelling),
    spelling: score.spelling,
    prefix: score.prefix,
    href: href(entry.strongsNumber, language),
  }
}

function foldLiteral(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z]/g, '')
}

/** True when two spellings are the same word, not only the same sound. */
function scoreLatin(query: string, queryKey: string): HeardLatinCandidate[] {
  const index = latinIndexFor()
  const budget = heardBudget(queryKey.length)
  const literalKey = foldLiteral(query)
  const candidates: HeardLatinCandidate[] = []
  for (let i = 0; i < index.forms.length; i += 1) {
    const target = index.keys[i]!
    let cost = heardKeyDistance(queryKey, target)
    let prefix = false
    if (cost === null) {
      prefix =
        target.length > queryKey.length &&
        target.length <= queryKey.length + 3 &&
        target.startsWith(queryKey)
      if (!prefix) continue
      cost = budget
    }
    const form = index.forms[i]!
    // `foldLiteral` normalises and strips marks, so comparing it inline would
    // run that over 46k forms on every request.
    const literal = literalKey.length >= 3 && foldLiteral(form.form) === literalKey
    const confidence = prefix ? 'weak' : confidenceForCost(cost)
    candidates.push({
      language: 'latin',
      form: form.form,
      literal,
      frequency: form.frequency,
      example: form.example,
      band: literal ? 0 : confidenceBand(confidence),
      confidence: literal ? 'exact' : confidence,
      cost,
      // Filled in after the sort, for the few forms that are actually shown.
      rules: [],
      spelling: form.form,
      prefix,
    })
  }
  return candidates
}

function semanticCandidates(
  query: string,
  index: HeardIndex,
  aramaicNumbers: ReadonlySet<string>,
): HeardSemanticCandidate[] {
  const needle = query.toLowerCase().replace(/[^a-z]/g, '')
  if (needle.length < 3) return []
  const found: HeardSemanticCandidate[] = []
  for (let i = 0; i < index.entries.length; i += 1) {
    // Cheap native substring test first: most entries do not contain the word,
    // and the structural gloss split is only worth doing for the ones that do.
    if (!index.lowerDefinitions[i]!.includes(needle)) continue
    const entry = index.entries[i]!
    const match = semanticMatchFor(query.toLowerCase(), entry)
    if (!match) continue
    const language = entryLanguage(entry, aramaicNumbers)
    found.push({
      language,
      strongsNumber: entry.strongsNumber,
      lemma: entry.lemma,
      transliteration: entry.transliteration,
      gloss: headGloss(entry.definition),
      frequency: entry.frequency,
      region: match.region,
      href: href(entry.strongsNumber, language),
    })
  }
  return found
}

/** Letters from scripts this surface cannot score: it expects a Latin approximation. */
const OTHER_SCRIPT = /[\u0370-\u03FF\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u4E00-\u9FFF]/

function unresolved(
  query: string,
  language: HeardLanguageScope,
  reason: HeardUnresolvedReason,
  started: number,
): HeardWordPayload {
  return {
    query,
    key: '',
    language,
    looksLikeEnglish: looksLikeEnglishWord(query),
    phonetic: { state: 'unresolved', reason, groups: [] },
    semantic: { state: 'unavailable', latinHasNoLexicon: language === 'latin', candidates: [] },
    diagnostics: { latencyMs: Date.now() - started, scanned: 0, budget: 0 },
  }
}

export async function lookupHeardWord(options: {
  q: string
  language?: string | null
  limit?: number
}): Promise<HeardWordPayload> {
  const started = Date.now()
  const query = options.q
    .trim()
    .replace(/['’‘"“”]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
  const requested = (options.language ?? 'auto').trim().toLowerCase()
  const language: HeardLanguageScope =
    requested === 'hebrew' || requested === 'aramaic' || requested === 'greek' || requested === 'latin'
      ? requested
      : 'auto'

  if (OTHER_SCRIPT.test(query)) return unresolved(query, language, 'not-latin-script', started)
  // The floor is the typed word, not the folded key: `zzzz` folds to one
  // symbol, but the reader did type four letters, so "too short" would be a
  // false complaint. It gets `no resemblance` instead (below), which is true.
  const typedLetters = query.replace(/[^a-z]/gi, '')
  if (typedLetters.length < 3) return unresolved(query, language, 'too-short', started)
  const key = heardKey(query)
  // A key this short cannot be scored; the meaning group still can, so the
  // request continues with the phonetic side marked `none`.
  const scorable = key.length >= 3

  const wants = (target: HeardLanguage): boolean => language === 'auto' || language === target
  const wantsHebrew = wants('hebrew') || wants('aramaic')
  const wantsGreek = wants('greek')
  const wantsLatin = wants('latin')

  // Hebrew's catalogue is a superset: all 674 Aramaic rows live in
  // `hebrew_words` under the same H numbers, and there is no A-numbered
  // lexicon. So Hebrew is scanned once and the Aramaic table only decides
  // which of those entries is labelled Aramaic.
  const [hebrewEntries, greekEntries, aramaicEntries] = await Promise.all([
    wantsHebrew ? loadCatalogForHeardWord('hebrew') : Promise.resolve([] as LexiconEntry[]),
    wantsGreek ? loadCatalogForHeardWord('greek') : Promise.resolve([] as LexiconEntry[]),
    wants('aramaic') ? loadCatalogForHeardWord('aramaic') : Promise.resolve([] as LexiconEntry[]),
  ])

  if (wantsHebrew && hebrewEntries.length === 0) {
    return unresolved(query, language, 'corpus-unavailable', started)
  }

  const aramaicNumbers = new Set(aramaicEntries.map((entry) => entry.strongsNumber))
  const groupLimit = Math.min(Math.max(options.limit ?? GROUP_LIMIT, 1), 12)

  const groups: HeardGroup[] = []
  let scanned = 0
  let semantic: HeardSemanticCandidate[] = []

  if (wantsHebrew && hebrewEntries.length > 0) {
    const index = indexFor(hebrewEntries)
    scanned += index.entries.length
    if (scorable) {
      const scored = scoreCatalog(query, key, index)
      for (const groupLanguage of ['hebrew', 'aramaic'] as const) {
        if (!wants(groupLanguage)) continue
        const chosen = scored
          .filter((item) => entryLanguage(item.entry, aramaicNumbers) === groupLanguage)
          .slice(0, groupLimit)
          .map((item) => labelCandidate(query, item.entry, groupLanguage, item.score))
        groups.push({
          language: groupLanguage,
          state: stateForCandidates(chosen),
          candidates: chosen,
        })
      }
    }
    semantic = semanticCandidates(query, index, aramaicNumbers)
  }

  if (wantsGreek && greekEntries.length > 0) {
    const index = indexFor(greekEntries)
    scanned += index.entries.length
    if (scorable) {
      const chosen = scoreCatalog(query, key, index)
        .slice(0, groupLimit)
        .map((item) => labelCandidate(query, item.entry, 'greek', item.score))
      groups.push({ language: 'greek', state: stateForCandidates(chosen), candidates: chosen })
    }
    semantic = [...semantic, ...semanticCandidates(query, index, aramaicNumbers)]
  }

  // The English guard: an ordinary English word is still shown, but never as a
  // confident transcription. `love`, `day`, `son`, `grace` all have sound
  // coincidences in the corpus; the listener almost certainly meant the word.
  const looksLikeEnglish = looksLikeEnglishWord(query)
  const capped = groups.map((group) => {
    if (!looksLikeEnglish) return group
    const candidates = group.candidates.map((candidate) =>
      candidate.band <= 2
        ? { ...candidate, band: 3, confidence: 'weak' as const }
        : candidate,
    )
    return { ...group, candidates, state: stateForCandidates(candidates) }
  })

  let latinGroup: { state: HeardState; candidates: HeardLatinCandidate[] } | undefined
  if (wantsLatin && scorable) {
    const candidates = scoreLatin(query, key)
      .sort((left, right) =>
        compareHeardCandidates(
          { ...left, entry: { frequency: left.frequency, strongsNumber: null } },
          { ...right, entry: { frequency: right.frequency, strongsNumber: null } },
        ),
      )
      .slice(0, LATIN_FORM_LIMIT)
      .map((candidate) => ({
        ...candidate,
        cost: Number(candidate.cost.toFixed(2)),
        rules: describeHeardRules(query, candidate.form),
        ...(looksLikeEnglish && candidate.band <= 2
          ? { band: 3, confidence: 'weak' as const }
          : {}),
      }))
    scanned += latinIndexFor().forms.length
    latinGroup = { state: stateForCandidates(candidates), candidates }
  }

  const allBands = [
    ...capped.flatMap((group) => group.candidates.map((candidate) => candidate.band)),
    ...(latinGroup?.candidates.map((candidate) => candidate.band) ?? []),
  ]
  const phoneticState: HeardState = stateForCandidates(allBands.map((band) => ({ band })))

  const semanticShown = semantic
    .sort((left, right) => right.frequency - left.frequency)
    .slice(0, SEMANTIC_LIMIT)
  const hasLexiconScope = wantsHebrew || wantsGreek

  return {
    query,
    key,
    language,
    looksLikeEnglish,
    phonetic: {
      state: phoneticState,
      groups: capped,
      ...(latinGroup ? { latin: latinGroup } : {}),
    },
    semantic: {
      state: !hasLexiconScope ? 'unavailable' : semanticShown.length > 0 ? 'match' : 'none',
      latinHasNoLexicon: language === 'latin',
      candidates: semanticShown,
    },
    diagnostics: {
      latencyMs: Date.now() - started,
      scanned,
      budget: scorable ? heardBudget(key.length) : 0,
    },
  }
}
