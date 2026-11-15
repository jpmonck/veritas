/**
 * "Is this word actually in the Hebrew/Aramaic lexicon?"
 *
 * WHY THIS EXISTS
 *
 * Latin letters cannot say whether a word is English, a name, or a Hebrew or
 * Aramaic word written out in transliteration (see `detect.ts`). So a reader
 * who types `shedar mor` gets no signal at all when the provider hands the text
 * back unchanged: the box has said nothing, and the reader cannot tell whether
 * the silence means "already English", "a proper name", or "not a word".
 *
 * This module answers the one question the platform can answer cheaply and
 * truthfully: does each Latin-script token match an entry in the lexicon the
 * corpus already holds? It does NOT translate, does not score, does not rank,
 * and does not touch the phrase-search or lexicon-search paths. A match is
 * reported as a match ("`mor` matches H4753 מֹר — “myrrh”"); a miss is reported
 * as a miss.
 *
 * WHAT IT COSTS
 *
 * It runs only for the SPECIFIC failure this exists for: a Latin-script input
 * the provider returned unchanged, with at most six tokens. A translated result
 * never calls it, so the common path pays nothing. When it does run it reads the
 * same ten-minute cached catalogue the heard-word surface uses
 * (`loadCatalogForHeardWord`), builds one alias index per cached catalogue
 * (measured: ~5 ms for 8,724 rows) and is bounded by `BOX_LOOKUP_BUDGET_MS`.
 * Measured cold, the catalogue fetch is ~2 s on this deployment, which is why a
 * cold instance omits the signal rather than making a reader wait: the timeout
 * abandons the answer, the fetch itself continues and warms the cache for the
 * next call.
 *
 * MATCHING
 *
 * Comparison uses the corpus's own documented transliteration equivalences
 * (`hebrewSpellingAliasKeys`): final ה, bet/vet, tsadi `ts`/`tz`, the kaf
 * convention, dagesh doubling, and the pausal first vowel. That is what lets
 * `shaddai` reach H7706 שַׁדַּי (stored as `shad.day`) without inventing a
 * fuzzy match: it is a spelling equivalence, not a sound-alike guess.
 */
import type { LexiconEntry } from '@/lib/services/lexicon-catalog'
import { loadCatalogForHeardWord } from '@/lib/services/lexicon-catalog'
import { hebrewSpellingAliasKeys } from '@/lib/services/transliteration-match'
import { detectBoxScript } from './detect'

/** More than this many words is a sentence, not a word the reader is asking about. */
export const BOX_LOOKUP_MAX_TOKENS = 6
/** A longer paste is prose; the lexicon check is not what it needs. */
export const BOX_LOOKUP_MAX_CHARS = 64
/**
 * Ceiling on the wait a reader pays for this. Measured cold catalogue fetch is
 * ~2 s, so a cold instance returns no signal rather than holding the response.
 */
export const BOX_LOOKUP_BUDGET_MS = 250
/** Shorter tokens collide with ordinary words far too often to be a claim. */
const MIN_TOKEN_LENGTH = 3

export interface BoxTokenReading {
  token: string
  resolved: boolean
  strongsNumber: string | null
  lemma: string | null
  /** First line of the stored definition, clipped. Never generated. */
  gloss: string | null
  /** `aramaic` only when the corpus's Aramaic table carries the same number. */
  language: 'hebrew' | 'aramaic' | null
}

export interface BoxLexiconSignal {
  checked: boolean
  tokens: BoxTokenReading[]
  /**
   * Why the check did not run. Not reader-facing; the UI shows nothing when
   * `checked` is false, because an unchecked word is not evidence of anything.
   */
  reason?: 'not-latin' | 'not-word-shaped' | 'unavailable' | 'timeout'
}

const LATIN_TOKEN = /^[A-Za-z\u00C0-\u024F]+$/u

export function boxLatinTokens(text: string): string[] {
  const seen = new Set<string>()
  const tokens: string[] = []
  for (const raw of (text ?? '').split(/[^\p{L}]+/u)) {
    if (raw.length < MIN_TOKEN_LENGTH || !LATIN_TOKEN.test(raw)) continue
    const key = raw.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tokens.push(raw)
  }
  return tokens
}

/** First line of a stored definition, which is the gloss; the rest is prose. */
function glossOf(entry: LexiconEntry): string | null {
  const first = (entry.definition ?? '').split('\n')[0]?.trim() ?? ''
  if (!first) return null
  return first.length > 90 ? `${first.slice(0, 87).trimEnd()}…` : first
}

type AliasIndex = Map<string, LexiconEntry>

interface IndexedCatalogues {
  hebrew: LexiconEntry[]
  aramaic: LexiconEntry[]
  index: AliasIndex
}

/** One index per cached catalogue array, keyed on its identity. */
let cachedIndex: IndexedCatalogues | null = null

/**
 * Folded alias key → the entry that reads that way. Highest frequency wins a
 * collision (`mor` names H4753 "myrrh" ahead of any rare homograph), and the
 * literal spelling is in the key set, so an ordinary spelling is never lost to
 * a convention fold. Pure, so the equivalences can be asserted without a
 * database.
 */
export function buildLatinAliasIndex(entries: readonly LexiconEntry[]): AliasIndex {
  const index: AliasIndex = new Map()
  const ranked: LexiconEntry[] = [...entries].sort((left, right) => right.frequency - left.frequency)
  for (const entry of ranked) {
    if (!entry.transliteration) continue
    for (const key of hebrewSpellingAliasKeys(entry.transliteration)) {
      if (!key || index.has(key)) continue
      index.set(key, entry)
    }
  }
  return index
}

/**
 * Pure resolution, so the behaviour can be tested without a database: each
 * token either names an entry or it does not.
 */
export function resolveLatinTokens(
  tokens: readonly string[],
  index: AliasIndex,
  aramaicNumbers: ReadonlySet<string>,
): BoxTokenReading[] {
  return tokens.map((token) => {
    let hit: LexiconEntry | undefined
    for (const key of hebrewSpellingAliasKeys(token)) {
      const entry = index.get(key)
      if (entry) {
        hit = entry
        break
      }
    }
    if (!hit) {
      return {
        token,
        resolved: false,
        strongsNumber: null,
        lemma: null,
        gloss: null,
        language: null,
      }
    }
    return {
      token,
      resolved: true,
      strongsNumber: hit.strongsNumber,
      lemma: hit.lemma,
      gloss: glossOf(hit),
      language: aramaicNumbers.has(hit.strongsNumber) ? 'aramaic' : 'hebrew',
    }
  })
}

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms)
    work.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      () => {
        clearTimeout(timer)
        resolve(null)
      },
    )
  })
}

/**
 * The lexicon signal for `text`, or `null` when the question does not apply.
 *
 * `null` is returned for non-Latin scripts (a Hebrew word is not in question —
 * the reader can see it is Hebrew), for prose longer than the token budget, and
 * when the catalogue is unavailable or slower than the budget.
 */
export async function describeLatinTokens(text: string): Promise<BoxLexiconSignal | null> {
  if (detectBoxScript(text).script !== 'latin') return null
  const tokens = boxLatinTokens(text)
  if (tokens.length === 0 || tokens.length > BOX_LOOKUP_MAX_TOKENS) return null
  if (Array.from(text ?? '').length > BOX_LOOKUP_MAX_CHARS) return null

  const loaded = await withTimeout(
    Promise.all([
      loadCatalogForHeardWord('hebrew'),
      loadCatalogForHeardWord('aramaic'),
    ]),
    BOX_LOOKUP_BUDGET_MS,
  )
  if (!loaded) return { checked: false, tokens: [], reason: 'timeout' }

  const [hebrew, aramaic] = loaded
  if (hebrew.length === 0) return { checked: false, tokens: [], reason: 'unavailable' }

  if (!cachedIndex || cachedIndex.hebrew !== hebrew || cachedIndex.aramaic !== aramaic) {
    cachedIndex = { hebrew, aramaic, index: buildLatinAliasIndex(hebrew) }
  }
  const aramaicNumbers = new Set(aramaic.map((entry) => entry.strongsNumber))
  return {
    checked: true,
    tokens: resolveLatinTokens(tokens, cachedIndex.index, aramaicNumbers),
  }
}
