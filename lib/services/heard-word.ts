/**
 * Heard-word matching: what a spoken word **sounds like**, never what it means.
 *
 * The question this module answers
 * -------------------------------
 * A reader hears a word in a sermon, a song or a reading, does not know how it
 * is spelt, and types their approximation in Latin letters: `haris`, `khesed`,
 * `elokeem`. They are asking *which source word produces that sound*. They are
 * not asking what an English word means.
 *
 * Those are different questions and this file answers only the first one. The
 * meaning question is answered by the ordinary lexicon search
 * (`rankLexiconEntry` in `lexicon-ranking.ts`), and the two answers are never
 * merged into one ranked list: `grace` and `charis` both reach χάρις G5485, but
 * for different reasons, and a list that mixed the reasons would let a user
 * read a sound coincidence as a definition.
 *
 * What is reused, and what is added
 * ---------------------------------
 * The folding is **not** reimplemented. `soundKey` (`phonetic-match.ts`) is the
 * one place a Latin spelling is folded, and this module calls it. `soundKey`
 * already does the hard part:
 *
 *   · `j` → `y` (the German/English `j`/`y` convention);
 *   · vowel digraphs `ah eh ih oh uh ay ai ee oo ou ei` → one vowel;
 *   · `ph`→`f`, `kh`/`ch`→`h`, `dz`/`ts`/`tz`→`s`, `sh`→`s`, `th`→`t`;
 *   · `ck`/`qu`/`q`/`c`→`k`, `c(e|i|y)`→`s`, `x`→`ks`;
 *   · `w`→`v`;
 *   · a doubled **consonant** is one letter (a doubled vowel is not).
 *
 * What `soundKey` deliberately does *not* do is erase the remaining
 * distinctions, because the single-word search needs them: `es`/`ash`,
 * `kavod`/`kadosh`. The heard-word surface may be looser, so `heardKey` applies
 * a second, explicitly listed layer on top of the shared fold:
 *
 *   1. every vowel is one vowel (e/i, a/o, u/oo, and a vowel a reader inserts
 *      or swallows) — the cheapest difference a mishearing makes;
 *   2. `z` → `s` (tsadi/zayin and the affricates `ts`/`tz` all read `s`);
 *   3. `f` → `p` (pe/fe: the same Hebrew letter with and without dagesh; Greek
 *      phi);
 *   4. `v` → `b` (bet/vet; `soundKey` has already folded `w`→`v`);
 *   5. a final `h` after a vowel is silent (torah/tora, ruach/rua).
 *
 * This layer is **only** used by this module. `lexicon-ranking.ts` keeps using
 * `soundKey` + `phoneticDistance` unchanged, so the round-7 bands (`law`, `sin`,
 * `son`, `day`) cannot move because of anything here. See the regression block
 * in `tests/services/heard-word.test.ts`.
 *
 * Why the score is not a single winner
 * ------------------------------------
 * `barak` is בָּרַךְ "bless" (H1288), בָּרָק "lightning" (H1300) and בָּרָק
 * "Barak" (H1301). All three are the same sounds. Returning one of them with a
 * confident label would be a guess dressed as a fact, so the caller receives
 * ranked candidates with the rules that fired, and the four honesty states in
 * `HeardState` say whether the resemblance is a match, weak, absent, or could
 * not be scored at all.
 *
 * Pure: no I/O, no module state, no dependency on request ordering.
 */

import { soundKey } from '@/lib/services/phonetic-match'
import { foldTransliteration } from '@/lib/services/transliteration-match'
import { rankLexiconEntry } from '@/lib/services/lexicon-ranking'

/** The phonetic rules this surface can apply, with the weighting documented below. */
export type HeardRuleId =
  | 'aspiration'
  | 'labial'
  | 'sibilant'
  | 'velar'
  | 'dental'
  | 'affricate'
  | 'labiodental'
  | 'vowel'
  | 'doubling'
  | 'glide'

export interface HeardRule {
  id: HeardRuleId
  /** The spellings this rule treats as one sound. */
  spellings: string
  /**
   * `free` — the two spellings are one sound in every convention that matters;
   * `close` — one convention differs, and a mishearing is plausible;
   * `loose` — the fold is a known romanisation habit, not a mistake.
   *
   * The cost column is what the weighted distance charges when the two sides
   * differ in a way this rule does *not* absorb.
   */
  weight: 'free' | 'close' | 'loose'
}

/**
 * The rule table, in the order the weights below are justified.
 *
 * Audit note: the weights live in `SUBSTITUTION_COST` and `INSERTION_COST`, and
 * every entry there is traceable to a row here. A reviewer can change one rule
 * without touching the others.
 */
export const HEARD_RULES: readonly HeardRule[] = [
  { id: 'aspiration', spellings: 'h / kh / ch / ḥ, and a silent final h', weight: 'free' },
  { id: 'labial', spellings: 'b / v / w / bh (bet–vet, and the German w)', weight: 'free' },
  { id: 'sibilant', spellings: 's / sh / ś (samekh, shin, sin)', weight: 'free' },
  { id: 'velar', spellings: 'k / q / c / kaph', weight: 'free' },
  { id: 'dental', spellings: 't / th / ṯ', weight: 'free' },
  { id: 'affricate', spellings: 'ts / tz / z / ṣ', weight: 'free' },
  { id: 'labiodental', spellings: 'p / ph / f (pe–fe, phi)', weight: 'close' },
  { id: 'vowel', spellings: 'a / e / i / o / u, and a vowel inserted or dropped', weight: 'free' },
  { id: 'doubling', spellings: 'a doubled consonant and a single one', weight: 'free' },
  { id: 'glide', spellings: 'j / y / i (the German and English j)', weight: 'free' },
] as const

/** A vowel, in the canonical key, is one symbol. */
const VOWEL = 'a'

/**
 * What an insertion or a deletion costs, per canonical symbol.
 *
 * A vowel costs **0.35** because a reader who hears a word cannot reliably
 * count its vowels: `elohim`/`elokeem` and `ehyeh`/`eyeh` differ exactly
 * there. A consonant costs **1.0** because a consonant the reader did not hear
 * is a different word far more often than it is a mishearing.
 */
const INSERTION_COST: Record<string, number> = { [VOWEL]: 0.35 }
const DEFAULT_INSERTION = 1

/**
 * What a substitution between two *different* canonical symbols costs.
 *
 * Everything not listed is 1.0 — a full consonant. The listed pairs are
 * articulation neighbours that a speaker or a listener can confuse without
 * changing the word: the guttural `h`/`k` (elohim/elokeem), the labials
 * `b`/`p` and `b`/`m` (`abba`/`apa`), `t`/`d`, `m`/`n` and `l`/`r`. They are
 * deliberately *not* folded in `heardKey`: folding them would merge `dabar`
 * with `tabar` at distance 0, and this layer's whole purpose is to keep the
 * differences it cannot justify visible as a cost.
 */
const SUBSTITUTION_COST: Record<string, number> = {
  hk: 0.6,
  kh: 0.6,
  bp: 0.4,
  pb: 0.4,
  bm: 0.7,
  mb: 0.7,
  td: 0.5,
  dt: 0.5,
  mn: 0.6,
  nm: 0.6,
  lr: 0.7,
  rl: 0.7,
  kg: 0.6,
  gk: 0.6,
}

/**
 * Fold a Latin approximation to the sound key this surface compares.
 *
 * Exactly the documented layer above, on top of the shared `soundKey`. The
 * function is idempotent and deterministic, which is why the catalogue index
 * can be built once and reused for every query.
 */
export function heardKey(value: string): string {
  let text = soundKey(value)
  if (!text) return ''
  text = text.replace(/[aeiou]/g, VOWEL)
  text = text.replace(/z/g, 's')
  text = text.replace(/f/g, 'p')
  text = text.replace(/v/g, 'b')
  // Final ה is a mater lectionis a reader drops: torah/tora, ruach/rua. The `h`
  // of an `sh` digraph is a letter, and `soundKey` has already folded `sh` to
  // `s`, so this cannot eat the shin of `esh`.
  text = text.replace(new RegExp(`${VOWEL}h$`), VOWEL)
  return text
}

/**
 * The largest total cost at which a candidate is still worth showing.
 *
 * The budget grows with the word because a longer word has more places to
 * differ, and it is capped at 2.4 so a long guess cannot sweep the catalogue.
 * A three-letter guess gets 1.0: one consonant, or a consonant and two vowels.
 *
 * | query key length | budget |
 * | ---------------- | ------ |
 * | 3                | 1.00   |
 * | 4                | 1.35   |
 * | 5                | 1.70   |
 * | 6                | 2.05   |
 * | 7 and over       | 2.40   |
 */
export function heardBudget(keyLength: number): number {
  return Math.min(2.4, 0.35 * keyLength - 0.05)
}

function insertionCost(symbol: string): number {
  return INSERTION_COST[symbol] ?? DEFAULT_INSERTION
}

function substitutionCost(left: string, right: string): number {
  if (left === right) return 0
  return SUBSTITUTION_CODES[left.charCodeAt(0) * 256 + right.charCodeAt(0)] ?? 1
}

/**
 * `SUBSTITUTION_COST` keyed numerically.
 *
 * The inner loop of the distance runs ~60k times per lookup (three lexicons and
 * the 46k attested Latin forms). Building `` `${left}${right}` `` on every cell
 * allocated a string per comparison; the numeric key does not.
 */
const SUBSTITUTION_CODES: Record<number, number> = Object.fromEntries(
  Object.entries(SUBSTITUTION_COST).map(([pair, cost]) => [
    pair.charCodeAt(0) * 256 + pair.charCodeAt(1),
    cost,
  ]),
)

/**
 * The weighted distance between two spellings, or `null` when it is over the
 * budget or either spelling is too short to score.
 *
 * This is a pure edit distance — the same discipline `phoneticDistance` was
 * corrected to in round 7. A stored key that merely *starts with* the query key
 * is not distance 0 here either: `sed` is not a spelling of `sedaka`, and no
 * prefix rule exists in this function. `soundsLikePrefix` below is the explicit,
 * separately-returned weaker fact.
 */
export function heardCost(guess: string, stored: string): number | null {
  return heardKeyDistance(heardKey(guess), heardKey(stored))
}

/** Keys are a folded spelling of at most 80 characters; this is a safety bound. */
const MAX_KEY_LENGTH = 96

/**
 * Two rows of the distance matrix, reused.
 *
 * Not reentrant, and it does not need to be: the whole computation is
 * synchronous, and the function is the only writer.
 */
let scratchPrevious = new Float64Array(MAX_KEY_LENGTH + 1)
let scratchCurrent = new Float64Array(MAX_KEY_LENGTH + 1)

/**
 * The weighted distance between two keys this module has already folded.
 *
 * Split out so a cached catalogue can precompute every entry's key once and
 * then score a query against it without re-folding thousands of strings on each
 * keystroke or submit.
 */
export function heardKeyDistance(query: string, target: string): number | null {
  if (query.length < 3 || target.length < 3) return null
  if (query.length > MAX_KEY_LENGTH || target.length > MAX_KEY_LENGTH) return null

  const limit = heardBudget(query.length)
  // Every extra letter costs at least a vowel, so a length difference this
  // large cannot come back inside the budget.
  if (Math.abs(query.length - target.length) * INSERTION_COST[VOWEL]! > limit) return null

  if (scratchPrevious.length < target.length + 1) {
    scratchPrevious = new Float64Array(target.length + 1)
    scratchCurrent = new Float64Array(target.length + 1)
  }
  let previous = scratchPrevious
  let current = scratchCurrent

  previous[0] = 0
  for (let j = 1; j <= target.length; j += 1) {
    previous[j] = previous[j - 1]! + insertionCost(target[j - 1]!)
  }

  for (let i = 1; i <= query.length; i += 1) {
    const querySymbol = query[i - 1]!
    const queryCost = insertionCost(querySymbol)
    current[0] = previous[0]! + queryCost
    let rowBest = current[0]!
    for (let j = 1; j <= target.length; j += 1) {
      const targetSymbol = target[j - 1]!
      let value = current[j - 1]! + insertionCost(targetSymbol)
      const deletion = previous[j]! + queryCost
      if (deletion < value) value = deletion
      const diagonal = previous[j - 1]! + substitutionCost(querySymbol, targetSymbol)
      if (diagonal < value) value = diagonal
      current[j] = value
      if (value < rowBest) rowBest = value
    }
    // No cell in this row can come back down: every remaining row only adds.
    if (rowBest > limit) return null
    const swap = previous
    previous = current
    current = swap
  }

  const total = previous[target.length]!
  return total <= limit ? total : null
}

/**
 * True when the stored sound is the guess plus up to three extra letters at the
 * end — `sedaka` from `sed`. This is a recall signal, never an identity claim,
 * and it is reported separately so a caller can say "this contains your sound"
 * without pretending the words are the same.
 */
export function soundsLikePrefix(guess: string, stored: string): boolean {
  const query = heardKey(guess)
  const target = heardKey(stored)
  if (query.length < 3 || target.length < 3) return false
  const gap = target.length - query.length
  return gap > 0 && gap <= 3 && target.startsWith(query)
}

/**
 * Which rules the comparison between these two spellings actually used.
 *
 * A rule is listed when one of its own spellings occurs in either word, so the
 * answer is about *this pair*: a word with no guttural never claims the
 * aspiration rule. The vowels are listed only when they were the sole
 * difference between the two shared folds — otherwise "vowels were folded"
 * would appear on every result and mean nothing.
 */
export function describeHeardRules(guess: string, stored: string): HeardRuleId[] {
  const left = foldTransliteration(guess).toLowerCase()
  const right = foldTransliteration(stored).toLowerCase()
  // A rule is reported when one of its *own* spellings occurs on one side and
  // not the other: `barak`/`barak` reports nothing, `qodesh`/`kodesh` reports
  // the velar rule because the `q` is on one side and the `k` on the other.
  const differs = (...patterns: RegExp[]): boolean =>
    patterns.some((pattern) => pattern.test(left) !== pattern.test(right))
  const rules: HeardRuleId[] = []
  if (differs(/kh/, /ch/, /[ḥĥ]/, /[aeiou]h$/)) rules.push('aspiration')
  if (differs(/v/, /w/, /bh/)) rules.push('labial')
  if (differs(/sh/, /[śš]/)) rules.push('sibilant')
  if (differs(/q/, /k/, /c/)) rules.push('velar')
  if (differs(/th/, /[ṯθ]/)) rules.push('dental')
  if (differs(/ts/, /tz/, /z/, /[ṣẓ]/)) rules.push('affricate')
  if (differs(/ph/, /p/, /f/)) rules.push('labiodental')
  if (differs(/([bcdfghjklmnpqrstvwxyz])\1/)) rules.push('doubling')
  if (differs(/j/)) rules.push('glide')
  const leftSkeleton = soundKey(guess).replace(/[aeiou]/g, '')
  const rightSkeleton = soundKey(stored).replace(/[aeiou]/g, '')
  if (leftSkeleton === rightSkeleton && soundKey(guess) !== soundKey(stored)) rules.push('vowel')
  return rules
}

/** The confidence a candidate carries, derived from its cost alone. */
export type HeardConfidence = 'exact' | 'near' | 'plausible' | 'weak'

export interface HeardScore {
  cost: number
  confidence: HeardConfidence
  rules: HeardRuleId[]
  /** The stored spelling that produced the best score. */
  spelling: string
  /** True when the stored sound merely starts with the guessed sound. */
  prefix: boolean
}

function confidenceFor(cost: number): HeardConfidence {
  if (cost === 0) return 'exact'
  if (cost <= 0.5) return 'near'
  if (cost <= 1.0) return 'plausible'
  return 'weak'
}

/** A band number so callers can sort without re-deriving the words. */
export function confidenceBand(confidence: HeardConfidence): number {
  switch (confidence) {
    case 'exact':
      return 0
    case 'near':
      return 1
    case 'plausible':
      return 2
    default:
      return 3
  }
}

/** The spellings a lexicon entry may have been pronounced from. */
export function entrySpellings(entry: {
  transliteration: string
  phonetic: string
}): string[] {
  const spellings = new Set<string>()
  for (const value of [entry.transliteration, entry.phonetic]) {
    if (value && value.trim()) spellings.add(value.trim())
  }
  return [...spellings]
}

/**
 * Score one entry's stored spellings against the query.
 *
 * The best spelling wins. Its rules are the rules *that spelling* used, so the
 * card can say which convention reconciled them.
 */
export function scoreHeardEntry(
  query: string,
  entry: { transliteration: string; phonetic: string },
): HeardScore | null {
  let best: HeardScore | null = null
  for (const spelling of entrySpellings(entry)) {
    const cost = heardCost(query, spelling)
    if (cost === null) continue
    if (best && cost >= best.cost) continue
    best = {
      cost,
      confidence: confidenceFor(cost),
      rules: describeHeardRules(query, spelling),
      spelling,
      prefix: soundsLikePrefix(query, spelling),
    }
  }
  return best
}

/* ---------------------------------------------------------------------------
 * The English-word guard
 * ------------------------------------------------------------------------- */

/**
 * Ordinary English words that must not be *confidently* read as a
 * transcription of a source word.
 *
 * Why this exists
 * ---------------
 * `son` folds to the same sound key as H6629 צֹאן `tson` "flock"; `day` folds to
 * the stored `dai` H1767; `love` folds to `lab`, which is H3820 לֵב `lev`
 * "heart"; `law` is H3809 לָא's stored respelling `law`. Those are real sound
 * coincidences and they belong in the list — but a reader who types `love`
 * almost always means the meaning, and presenting H3820 as "this is what you
 * heard" would be a confident wrong answer.
 *
 * So membership here never removes a candidate: it caps its confidence at
 * `weak` and marks the result so the surface can say "this is also an English
 * word; the sound match is weak, and the meaning match is the other group".
 *
 * The list is deliberately finite and auditable rather than a dictionary
 * lookup. A word not on it is scored normally, and if the resemblance is
 * genuine it is shown as such.
 */
export const COMMON_ENGLISH_WORDS: ReadonlySet<string> = new Set(
  [
    'love', 'loveth', 'day', 'days', 'son', 'sons', 'grace', 'graces', 'law', 'laws',
    'sin', 'sins', 'peace', 'light', 'lights', 'word', 'words', 'life', 'lives',
    'god', 'gods', 'lord', 'lords', 'king', 'kings', 'father', 'fathers', 'mother',
    'brother', 'brothers', 'sister', 'house', 'land', 'water', 'fire', 'earth',
    'heart', 'hearts', 'spirit', 'spirits', 'holy', 'truth', 'mercy', 'covenant',
    'heaven', 'world', 'man', 'men', 'woman', 'people', 'nation', 'nations', 'hand',
    'hands', 'eye', 'eyes', 'face', 'voice', 'blood', 'bread', 'wine', 'night',
    'morning', 'evening', 'year', 'years', 'month', 'week', 'good', 'evil', 'great',
    'small', 'high', 'low', 'new', 'old', 'first', 'last', 'name', 'names', 'way',
    'ways', 'city', 'servant', 'prophet', 'priest', 'temple', 'altar', 'prayer',
    'praise', 'song', 'songs', 'joy', 'hope', 'faith', 'fear', 'anger', 'death',
    'grave', 'hell', 'angel', 'angels', 'flesh', 'bone', 'bones', 'seed', 'tree',
    'fruit', 'field', 'mountain', 'river', 'sea', 'star', 'stars', 'sun', 'moon',
    'sky', 'wind', 'rain', 'snow', 'stone', 'gold', 'silver', 'iron', 'wood', 'oil',
    'milk', 'honey', 'salt', 'lamb', 'sheep', 'goat', 'bull', 'bird', 'birds', 'fish',
    'snake', 'horse', 'war', 'sword', 'shield', 'bow', 'arrow', 'throne', 'crown',
    'kingdom', 'glory', 'honor', 'power', 'wisdom', 'knowledge', 'justice',
    'judgement', 'judgment', 'forgive', 'save', 'heal', 'bless', 'curse', 'pray',
    'sing', 'walk', 'run', 'eat', 'drink', 'sleep', 'wake', 'see', 'hear', 'speak',
    'say', 'tell', 'know', 'think', 'come', 'give', 'take', 'make', 'not', 'and',
    'the', 'but', 'for', 'with', 'from', 'into', 'upon', 'over', 'under', 'after',
    'before', 'when', 'then', 'than', 'that', 'this', 'these', 'those', 'there',
    'here', 'who', 'what', 'why', 'how', 'all', 'any', 'some', 'none', 'more',
    'most', 'very', 'also', 'only', 'even', 'still', 'yet', 'now', 'ever', 'never',
    'always', 'yes', 'you', 'your', 'his', 'her', 'him', 'she', 'they', 'them',
    'our', 'out', 'up', 'down', 'off', 'on', 'at', 'by', 'of', 'to', 'in', 'is',
    'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did',
    'can', 'may', 'must', 'shall', 'should', 'would', 'could', 'will', 'one', 'two',
  ].map((word) => word.toLowerCase()),
)

/** True when the typed word is an ordinary English word. */
export function looksLikeEnglishWord(query: string): boolean {
  const word = query.trim().toLowerCase().replace(/[^a-z]/g, '')
  return word.length >= 2 && COMMON_ENGLISH_WORDS.has(word)
}

/* ---------------------------------------------------------------------------
 * Semantic (means-this) matches
 * ------------------------------------------------------------------------- */

export interface SemanticMatch {
  region: string
  rule: string
}

/**
 * The entry's own gloss of the typed word, or `null`.
 *
 * This is not a second spelling matcher: only a *gloss* match counts, so a word
 * that merely sounds like an entry cannot appear in the meaning group. The
 * caller has already filtered by a cheap substring test; the full region split
 * runs only on the survivors.
 */
export function semanticMatchFor(
  query: string,
  entry: {
    strongsNumber: string
    lemma: string
    transliteration: string
    phonetic: string
    definition: string
    frequency: number
    language?: string
  },
): SemanticMatch | null {
  if (query.length < 3 || /\d/.test(query) || /[^\x00-\x7f]/.test(query)) return null
  const explanation = rankLexiconEntry(entry, query.toLowerCase())
  if (!explanation.rule.startsWith('gloss')) return null
  return { region: explanation.region ?? 'head', rule: explanation.rule }
}

/* ---------------------------------------------------------------------------
 * Honesty states
 * ------------------------------------------------------------------------- */

/**
 * The four states this surface is allowed to be in. They are distinct values,
 * not shades of one message, because each says something different and true:
 *
 *  · `match`      — at least one candidate within the plausible band;
 *  · `weak`       — something is near, but nothing above the floor;
 *  · `none`       — no lexicon entry resembles the sound (which says nothing
 *                   about whether the word exists outside this corpus);
 *  · `unresolved` — the query could not be scored at all, and the reason is
 *                   carried in `reason`.
 */
export type HeardState = 'match' | 'weak' | 'none' | 'unresolved'

export type HeardUnresolvedReason =
  | 'too-short'
  | 'not-latin-script'
  | 'corpus-unavailable'

export interface HeardCandidate<T> {
  band: number
  confidence: HeardConfidence
  cost: number
  rules: HeardRuleId[]
  /** The stored spelling the score came from. */
  spelling: string
  prefix: boolean
  entry: T
}

/**
 * The shape the sort reads: a band, a cost, and the entry's own likelihood.
 *
 * Declared structurally so both the lexicon and the Latin form list can be
 * sorted by the same rule — band first (confidence is the point), then the
 * residual cost, then the corpus's own frequency, then the number so a tie is
 * stable between two identical requests.
 */
export interface HeardSortable {
  band: number
  cost: number
  /**
   * True when the stored spelling *is* the guess, not merely the same sound.
   *
   * Latin needs this: `verbum` and `barbam` fold to the same key, and without a
   * tie-break the more frequent coincidence (`barbam`, "beard") would be shown
   * above the word the reader typed.
   */
  literal?: boolean
  entry: { frequency: number | null; strongsNumber?: string | null }
}

export function compareHeardCandidates(left: HeardSortable, right: HeardSortable): number {
  if (left.band !== right.band) return left.band - right.band
  const literal = Number(right.literal ?? false) - Number(left.literal ?? false)
  if (literal !== 0) return literal
  if (left.cost !== right.cost) return left.cost - right.cost
  const leftFrequency = left.entry.frequency ?? 0
  const rightFrequency = right.entry.frequency ?? 0
  if (leftFrequency !== rightFrequency) return rightFrequency - leftFrequency
  return String(left.entry.strongsNumber ?? '').localeCompare(String(right.entry.strongsNumber ?? ''))
}

/**
 * The state a set of scored candidates puts the surface in.
 *
 * A weak candidate is still a candidate: the caller shows it, but the headline
 * must say `weak` rather than `match`, and the copy must not promote it.
 */
export function stateForCandidates(
  candidates: ReadonlyArray<{ band: number }>,
): HeardState {
  if (candidates.length === 0) return 'none'
  return candidates.some((candidate) => candidate.band <= 2) ? 'match' : 'weak'
}
