import { createStringMemo } from '@/lib/services/string-memo'

/**
 * Latin-transliteration matching for the Hebrew corpus, and the decomposition
 * of a fused written form into its stored parts.
 *
 * Why this module exists
 * ----------------------
 * `hebrew_words.transliteration` holds the transliteration of the **lemma**
 * only. H7225 רֵאשִׁית is stored as `reshit`; no lexicon row exists for the
 * fused token `בְּ/רֵאשִׁ֖ית` in Genesis 1:1, because the preposition is a
 * separate bound morpheme with its own number (H9003). So a reader who types
 * `bereshit` asks for a *token*, while the lexicon search only knew how to
 * compare an *entry*. The string the reader typed exists nowhere in the
 * catalogue, and the search returned nothing.
 *
 * The fix is to compose the token-level reading from the entry's own core
 * transliteration plus the bound-prefix readings, in both of the spellings a
 * reader actually types:
 *
 *   bare        `b`  + `reshit` -> `breshit`  (as in `b'reshit`)
 *   vocalised   `be` + `reshit` -> `bereshit` (as in `bereshit`, `bərēšîṯ`)
 *
 * Both keys are generated for every Hebrew entry, so `reshit` still hits the
 * lexical core directly and the two prefixed spellings hit the same entry
 * without a lexicon row ever being created for the fused form. The entry keeps
 * its own number (H7225); the prefix is reported as a separate bound morpheme
 * (H9003) and never folded into the headword.
 *
 * The prefix table below is quoted from this corpus's own `hebrew_words` rows
 * (`H9001`–`H9009`), including their lemmas and glosses. `vocalised` is the
 * syllabic reading a reader would type; it is not stored in the catalogue and
 * cannot be derived from the bare `transliteration` column (`b`), which is why
 * it is listed here instead of being computed.
 *
 * Everything in this file is pure.
 */

/** Languages whose written forms take the H9000-series bound prefixes. */
export type PrefixedLanguage = 'hebrew' | 'aramaic'

export type TokenPartRole =
  | 'lexical'
  | 'preposition'
  | 'article'
  | 'conjunction'
  | 'object_marker'
  | 'particle'
  | 'suffix_pronoun'
  | 'unknown'

export type TokenPartKind = 'core' | 'prefix' | 'suffix' | 'unknown'

export interface HebrewBoundPrefix {
  /** The separate number the corpus stores for this bound morpheme. */
  strongsNumber: string
  /** Consonants as written, without points. */
  consonants: string
  /** Transliteration of the bare consonant, matching the H9000 lexicon row. */
  bare: string
  /**
   * Syllabic reading used when a reader types the fused word. Not stored in
   * the corpus; listed here so `bereshit` and `b'reshit` both reach H7225.
   */
  vocalised: string
  /**
   * Readings written when the prefix takes the *next* word's vowel instead of
   * its own. The corpus stores these as one segment and marks the contraction
   * with a `d` in the morphological code (`HRd` = preposition + contracted
   * article, as in `בָּ/אָֽרֶץ` “in the land”).
   *
   * These are readings of the same bound morpheme, not new prefixes: the
   * attestation rule still requires a stored form whose segmentation and code
   * carry the number, so a reading the corpus never writes cannot produce a
   * result.
   */
  contracted?: readonly string[]
  role: Exclude<TokenPartRole, 'lexical' | 'suffix_pronoun' | 'unknown'>
  /** Name only — never a generic "connector". */
  label: string
  /** Gloss quoted from the H9000 row's definition head. */
  gloss: string
}

/**
 * Prefixes the corpus writes as their own morpheme, in the table's own order.
 * The article precedes the interrogative particle: both read `ha`, and the
 * article is the reading a bare `ha…` query almost always means. When the
 * matched occurrence is read, its stored morphology decides; see
 * `decomposeFusedForm`.
 */
export const HEBREW_BOUND_PREFIXES: readonly HebrewBoundPrefix[] = [
  { strongsNumber: 'H9009', consonants: 'ה', bare: 'h', vocalised: 'ha', role: 'article', label: 'article הַ', gloss: 'the' },
  { strongsNumber: 'H9002', consonants: 'ו', bare: 'v', vocalised: 've', role: 'conjunction', label: 'conjunction וְ', gloss: 'and' },
  { strongsNumber: 'H9001', consonants: 'ו', bare: 'v', vocalised: 'va', role: 'conjunction', label: 'conjunction וַ', gloss: 'and' },
  {
    strongsNumber: 'H9003',
    consonants: 'ב',
    bare: 'b',
    vocalised: 'be',
    contracted: ['ba'],
    role: 'preposition',
    label: 'preposition בְּ',
    gloss: 'in',
  },
  {
    strongsNumber: 'H9004',
    consonants: 'כ',
    bare: 'k',
    vocalised: 'ke',
    contracted: ['ka'],
    role: 'preposition',
    label: 'preposition כְּ',
    gloss: 'like/as',
  },
  {
    strongsNumber: 'H9005',
    consonants: 'ל',
    bare: 'l',
    vocalised: 'le',
    contracted: ['la', 'li'],
    role: 'preposition',
    label: 'preposition לְ',
    gloss: 'to/for',
  },
  { strongsNumber: 'H9006', consonants: 'מ', bare: 'm', vocalised: 'mi', contracted: ['me'], role: 'preposition', label: 'preposition מִ', gloss: 'from' },
  { strongsNumber: 'H9007', consonants: 'ש', bare: 'sh', vocalised: 'she', role: 'conjunction', label: 'conjunction שֶׁ', gloss: 'which/that' },
  { strongsNumber: 'H9008', consonants: 'ה', bare: 'h', vocalised: 'ha', role: 'particle', label: 'interrogative particle הֲ', gloss: '?' },
]

/** Every reading of one bound prefix: bare, vocalised, contracted. */
export function prefixReadings(prefix: HebrewBoundPrefix): string[] {
  return [prefix.bare, prefix.vocalised, ...(prefix.contracted ?? [])]
}

/**
 * Fold a Latin transliteration to a comparison key.
 *
 * Documented rules, applied in this order:
 *   1. `š` -> `sh` and `ṯ` -> `t` before Unicode decomposition, because NFD
 *      strips the caron from `š` and would silently lose the `h`.
 *   2. `ə` -> `e` (schwa is a vowel a reader spells).
 *   3. Apostrophes, quotes and the Semitic half-rings (`ʾ`, `ʿ`) are removed;
 *      they mark a morpheme boundary, not a sound.
 *   4. NFD then drop every combining mark, which folds `ē`, `î`, `ā`, `ḥ`,
 *      `ṣ`, `ṭ` and friends to their base letters.
 *   5. Case-fold.
 *   6. Keep only `[a-z0-9]`, which removes spaces, slashes, dots and hyphens.
 *
 * Consequences: `bereshit`, `b'reshit`, `bərēšîṯ` and `Bereshit` all fold to
 * `bereshit`, while `reshit` stays `reshit`.
 */
export function foldTransliteration(value: string): string {
  return FOLD_MEMO.fold(value)
}

/**
 * The fold is pure and a ranking pass asks for the same stored transliteration
 * on every row of every query; measured 2026-12-05 it was the largest
 * remaining cost of a warm Hebrew search after `soundKey()` was memoised. Same
 * bounded memo as `soundKey` (`string-memo.ts`).
 */
const FOLD_MEMO = createStringMemo({
  limit: 131_072,
  maxLength: 200,
  compute: computeFoldTransliteration,
})

function computeFoldTransliteration(value: string): string {
  return value
    .replace(/[šŠ]/g, 'sh')
    .replace(/[əƏ]/g, 'e')
    .replace(/[ṯṮ]/g, 't')
    .replace(/[θΘ]/g, 'th')
    .replace(/[ḥḤ]/g, 'h')
    .replace(/[ṣṢ]/g, 's')
    .replace(/[ṭṬ]/g, 't')
    .replace(/['’‘"“”ʾʿʹʻʼ`´׳״]/g, '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Positions where a bound prefix can be read onto a core transliteration.
 * Both spellings are returned so the caller does not have to guess whether
 * the reader wrote the syllabic vowel.
 */
export function prefixedTransliterationKeys(
  coreTransliteration: string,
): Array<{ key: string; prefix: HebrewBoundPrefix }> {
  const core = coreTransliteration.trim()
  if (!core) return []
  const keys: Array<{ key: string; prefix: HebrewBoundPrefix }> = []
  for (const prefix of HEBREW_BOUND_PREFIXES) {
    for (const reading of prefixReadings(prefix)) {
      const key = foldTransliteration(`${reading}${core}`)
      if (key) keys.push({ key, prefix })
    }
  }
  return keys
}

export interface PrefixChainCandidate {
  /** The prefix syllables the reader wrote, in order (folded keys). */
  syllables: string[]
  /** For each syllable, every number that can produce it, in table order. */
  candidates: string[][]
  /** For each syllable, the inventory rows that read it. */
  options: HebrewBoundPrefix[][]
}

/** At most three bound prefixes in a row: conjunction + preposition + article. */
const MAX_CHAIN_SYLLABLES = 3

function readingIndex(): Map<string, HebrewBoundPrefix[]> {
  const readings = new Map<string, HebrewBoundPrefix[]>()
  for (const prefix of HEBREW_BOUND_PREFIXES) {
    for (const reading of prefixReadings(prefix)) {
      const key = foldTransliteration(reading)
      if (!key) continue
      const list = readings.get(key) ?? []
      if (!list.includes(prefix)) list.push(prefix)
      readings.set(key, list)
    }
  }
  return readings
}

/**
 * Every sequence of one to three bound-prefix readings, longest syllable
 * first, so a caller can strip a written chain off the front of a folded query
 * and ask whether an entry's core is what remains.
 *
 * The table is fixed (it depends only on `HEBREW_BOUND_PREFIXES`), so it is
 * built once. Nothing here decides whether a reading is real — that is the
 * attestation rule in `attestedComposition`.
 */
export const HEBREW_PREFIX_CHAINS: readonly PrefixChainCandidate[] = buildPrefixChains()

function buildPrefixChains(): PrefixChainCandidate[] {
  const readings = readingIndex()
  const chains: PrefixChainCandidate[] = []
  const seen = new Set<string>()
  const walk = (
    syllables: string[],
    options: HebrewBoundPrefix[][],
  ): void => {
    if (syllables.length > 0) {
      const id = syllables.join('\u0000')
      if (!seen.has(id)) {
        seen.add(id)
        chains.push({
          syllables: [...syllables],
          candidates: options.map((list) => [...new Set(list.map((prefix) => prefix.strongsNumber))]),
          options: options.map((list) => [...list]),
        })
      }
    }
    if (syllables.length === MAX_CHAIN_SYLLABLES) return
    for (const [reading, list] of readings) {
      walk([...syllables, reading], [...options, list])
    }
  }
  walk([], [])
  // More prefix syllables first: `veha` + core must be tried before `ve` + a
  // core that happens to begin with `ha…`.
  return chains.sort((left, right) => right.syllables.length - left.syllables.length)
}

/**
 * The prefix chains that could start `needleKey`, together with the remainder
 * that would be the core. Longest chain first. A chain is only a *reading*; the
 * caller still has to find an entry with that core and an occurrence that
 * attests the segmentation.
 */
export function matchPrefixChains(
  needleKey: string,
): Array<PrefixChainCandidate & { coreKey: string }> {
  if (!needleKey) return []
  const matches: Array<PrefixChainCandidate & { coreKey: string }> = []
  for (const chain of HEBREW_PREFIX_CHAINS) {
    const prefix = chain.syllables.join('')
    if (!needleKey.startsWith(prefix)) continue
    const coreKey = needleKey.slice(prefix.length)
    if (coreKey.length < 2) continue
    matches.push({ ...chain, coreKey })
  }
  return matches
}

export interface PrefixMatch {
  prefix: HebrewBoundPrefix
  /**
   * True when more than one bound prefix produces the same folded key (the
   * article and the interrogative particle both read `ha`). A caller that has
   * an attested occurrence must let the stored morphology settle it; a caller
   * that does not should not cite a number it cannot distinguish.
   */
  ambiguous: boolean
  /** Every number that can produce this key, in table order. */
  candidates: string[]
}

/**
 * Does `needleKey` name `coreTransliteration` read with a bound prefix?
 * Returns `null` when the core alone is the reading.
 */
export function matchPrefixedKey(
  coreTransliteration: string,
  needleKey: string,
): PrefixMatch | null {
  if (!needleKey) return null
  const hits = prefixedTransliterationKeys(coreTransliteration).filter(
    (candidate) => candidate.key === needleKey,
  )
  if (hits.length === 0) return null
  const candidates = [...new Set(hits.map((hit) => hit.prefix.strongsNumber))]
  return { prefix: hits[0].prefix, ambiguous: candidates.length > 1, candidates }
}

/** Materials of the 2001 BHSA morphological code, per written part. */
function roleForCode(code: string): TokenPartRole {
  if (code === 'R' || code === 'Rd') return 'preposition'
  if (code === 'Td') return 'article'
  if (code === 'C') return 'conjunction'
  if (code === 'To') return 'object_marker'
  if (code === 'Tp' || code === 'Ti') return 'particle'
  if (/^S[pso]/.test(code)) return 'suffix_pronoun'
  return 'lexical'
}

/**
 * The stored code prefixes the whole word's first part with its language
 * (`H` Hebrew, `A` Aramaic): `HR/Ncfsa`, `HTd/Ncmpa`, `AC/Ncmsc`. Strip it
 * only from the first part, and only when a role follows, so a leading letter
 * that is itself the code (an adjective, say) is left alone.
 */
function stripLanguageMarker(code: string, index: number): string {
  if (index !== 0 || code.length < 2) return code
  if (code[0] !== 'H' && code[0] !== 'A') return code
  const rest = code.slice(1)
  return /^[RVCNPDATSp]/.test(rest) ? rest : code
}

/** Strip points and accents so a written part can be compared to a prefix. */
function consonantsOf(surface: string): string {
  return surface.replace(/[\u0591-\u05C7]/g, '').replace(/[^א-ת]/g, '')
}

const ROLE_NAMES: Record<TokenPartRole, string> = {
  lexical: 'lexical core',
  preposition: 'preposition',
  article: 'article',
  conjunction: 'conjunction',
  object_marker: 'direct-object marker',
  particle: 'particle',
  suffix_pronoun: 'suffix pronoun',
  unknown: 'part',
}

function inventoryPrefix(role: TokenPartRole, surface: string): HebrewBoundPrefix | null {
  const consonants = consonantsOf(surface)
  if (!consonants) return null
  // The vav consecutive is written וַ (patah) and the conjunctive vav וְ
  // (shewa); they carry different numbers (H9001 / H9002).
  if (role === 'conjunction' && consonants === 'ו') {
    return surface.includes('\u05B7')
      ? HEBREW_BOUND_PREFIXES.find((prefix) => prefix.strongsNumber === 'H9001') ?? null
      : HEBREW_BOUND_PREFIXES.find((prefix) => prefix.strongsNumber === 'H9002') ?? null
  }
  return (
    HEBREW_BOUND_PREFIXES.find(
      (prefix) => prefix.role === role && prefix.consonants === consonants,
    ) ?? null
  )
}

export interface StoredMorphemeRow {
  /** 1-based, as stored in `hebrew_occurrence_morphemes.morpheme_index`. */
  index: number
  surface: string
  morphCode: string
  role: string
  /** Only a classifier-linked row carries an authoritative number. */
  strongsNumber: string | null
}

export interface FusedFormInput {
  /** The stored written form; `/` marks the source's own morpheme boundary. */
  form: string
  /** The stored morphological code, e.g. `HR/Ncfsa`. */
  morphologicalCode: string | null
  /** The number the occurrence is linked to — the lexical core. */
  coreStrongsNumber: string
  /**
   * Aramaic writes its definite article as a suffix (`…/Td`), so the last
   * part of an Aramaic form must not be reported with the Hebrew article's
   * number. Defaults to Hebrew.
   */
  language?: PrefixedLanguage
  /** Child rows from `hebrew_occurrence_morphemes`, when the occurrence has them. */
  morphemes?: readonly StoredMorphemeRow[]
}

export interface TokenPart {
  surface: string
  kind: TokenPartKind
  role: TokenPartRole
  /** "preposition", "article", "conjunction", "direct-object marker", … */
  name: string
  gloss: string | null
  strongsNumber: string | null
  strongsSource: 'entry' | 'morpheme-row' | 'prefix-inventory' | null
  /** A caveat the reader must see, e.g. a contracted article. */
  note?: string
}

export interface FusedDecomposition {
  form: string
  parts: TokenPart[]
  /**
   * True only when the stored morphological code splits the written form into
   * the same number of parts. When false, no roles are assigned: a mismatched
   * segmentation is not evidence for what each part is.
   */
  codesAligned: boolean
}

/**
 * Split a stored fused form into the parts the source stored, and name each
 * one from the stored morphology. The entry's own number is always the core;
 * bound parts keep their separate numbers and are never folded into it.
 *
 * Returns `null` for a form the source does not segment (no `/`).
 */
export function decomposeFusedForm(input: FusedFormInput): FusedDecomposition | null {
  const surfaces = input.form.split('/').map((part) => part.trim()).filter(Boolean)
  if (surfaces.length < 2) return null

  const codes = (input.morphologicalCode ?? '')
    .split('/')
    .map((code) => code.trim())
    .filter(Boolean)
  const codesAligned = codes.length === surfaces.length
  if (!codesAligned) {
    // The written segmentation is still shown by the surface form; no part is
    // given a role or a number, because the stored code did not line up.
    return {
      form: input.form,
      parts: surfaces.map((surface) => ({
        surface,
        kind: 'unknown',
        role: 'unknown',
        name: ROLE_NAMES.unknown,
        gloss: null,
        strongsNumber: null,
        strongsSource: null,
      })),
      codesAligned: false,
    }
  }

  const normalizedCodes = codes.map((code, index) => stripLanguageMarker(code, index))
  const roles = normalizedCodes.map(roleForCode)
  const language = input.language ?? 'hebrew'

  // The core is the last part that is not a pure prefix/suffix: a noun, verb,
  // adjective, or a function word with its own entry such as the direct-object
  // marker אֵת (H853).
  let coreIndex = -1
  for (let index = roles.length - 1; index >= 0; index -= 1) {
    if (roles[index] === 'lexical' || roles[index] === 'object_marker') {
      coreIndex = index
      break
    }
  }
  if (coreIndex < 0) coreIndex = roles.length - 1

  const parts = surfaces.map((surface, index) => {
    const role = roles[index]
    const row = input.morphemes?.find((morpheme) => morpheme.index === index + 1)

    if (index === coreIndex) {
      return {
        surface,
        kind: 'core' as const,
        role,
        name: ROLE_NAMES[role],
        gloss: null,
        strongsNumber: input.coreStrongsNumber || null,
        strongsSource: 'entry' as const,
      }
    }

    if (role === 'suffix_pronoun') {
      return {
        surface,
        kind: 'suffix' as const,
        role,
        name: ROLE_NAMES[role],
        gloss: null,
        strongsNumber: row?.strongsNumber ?? null,
        strongsSource: row?.strongsNumber ? ('morpheme-row' as const) : null,
      }
    }

    // Aramaic writes the definite article at the end of the word (א); it is a
    // suffix there and must not be given the Hebrew article's number.
    if (language === 'aramaic' && index === roles.length - 1 && role === 'article' && surfaces.length > 1) {
      return {
        surface,
        kind: 'suffix' as const,
        role,
        name: 'article (suffix)',
        gloss: 'the',
        strongsNumber: row?.strongsNumber ?? null,
        strongsSource: row?.strongsNumber ? ('morpheme-row' as const) : null,
        note: 'Aramaic writes the article at the end of the word',
      }
    }

    const inventory = inventoryPrefix(role, surface)
    const strongsNumber = row?.strongsNumber ?? inventory?.strongsNumber ?? null
    const note =
      normalizedCodes[index] === 'Rd'
        ? 'the article is contracted into this written segment (stored code Rd)'
        : undefined
    return {
      surface,
      kind: 'prefix' as const,
      role,
      name: ROLE_NAMES[role],
      gloss: inventory?.gloss ?? null,
      strongsNumber,
      strongsSource: row?.strongsNumber
        ? ('morpheme-row' as const)
        : inventory
          ? ('prefix-inventory' as const)
          : null,
      ...(note ? { note } : {}),
    }
  })

  return { form: input.form, parts, codesAligned: true }
}

/**
 * Does this stored form attest the composition the reader typed: bound parts
 * that match, in order, the numbers the typed key implies, with this entry's
 * core last and no other bound part?
 *
 * Why the chain is positional
 * ---------------------------
 * A reader typing `bara` composes `b` + `ara`. H772 אֲרַע "earth" is stored with
 * a genuine prefix in Daniel 7:23 (`בְ/אַרְעָ֔/א`), but that token is three
 * parts — preposition, core, and the Aramaic article written as a suffix — so it
 * reads `bə`+`ar`+`a`, not `bara`. Accepting it would say the reader typed a
 * form the corpus does not contain. The same test rejects H690 אֲרָא, whose only
 * segmented form (`וַ/אְרָֽא`) carries a conjunction and no preposition at all.
 *
 * `candidates` is one list per *written segment*: `['H9002']` for `bara`,
 * `['H9002', 'H9009']` for `veha'aretz`. A flat list is also accepted and read
 * as one segment, which is what every single-prefix caller passes.
 *
 * A composition with no attesting occurrence is not offered at all: composing
 * any prefix with any core is not evidence that the corpus writes that word.
 */
export type CompositionChain = readonly (readonly string[])[]

export function attestedComposition(
  decomposition: FusedDecomposition | null,
  chain: readonly string[] | CompositionChain,
): boolean {
  if (!decomposition || !decomposition.codesAligned) return false
  const wanted: CompositionChain =
    chain.length === 0
      ? []
      : typeof chain[0] === 'string'
        ? [chain as readonly string[]]
        : (chain as CompositionChain)
  if (wanted.length === 0) return false
  if (decomposition.parts.length !== wanted.length + 1) return false
  const core = decomposition.parts[decomposition.parts.length - 1]
  if (core.kind !== 'core') return false
  return wanted.every((candidates, index) => {
    const part = decomposition.parts[index]
    return (
      part.kind === 'prefix' &&
      part.strongsNumber !== null &&
      candidates.includes(part.strongsNumber)
    )
  })
}

/**
 * One sentence a result card can show verbatim. It names the lexical core and
 * every bound part separately, and says where the citation came from.
 */
export function describeDecomposition(
  decomposition: FusedDecomposition,
  core: { strongsNumber: string; lemma?: string | null },
): string {
  const bound = decomposition.parts.filter((part) => part.kind === 'prefix' || part.kind === 'suffix')
  const named = bound.map((part) => {
    const gloss = part.gloss ? ` (“${part.gloss}”)` : ''
    const number = part.strongsNumber ? ` · ${part.strongsNumber}` : ''
    return `${part.name} ${part.surface}${gloss}${number}`
  })
  const entry = core.lemma ? `${core.strongsNumber} ${core.lemma}` : core.strongsNumber
  if (named.length === 0) {
    return `You matched the lexical entry ${entry}; this occurrence is not stored as a fused form.`
  }
  return `You matched the lexical entry ${entry}. This occurrence also carries ${named.join(' and ')}. Those parts are separate bound morphemes with their own numbers; they are not part of this headword.`
}

/* ---------------------------------------------------------------------------
 * Transliteration equivalences
 *
 * Latin transliteration of Hebrew is not a code. The same Hebrew letter is
 * written more than one way by different conventions, and the corpus's own
 * `transliteration` column has to pick one:
 *
 *   bet ב   `b` (bəreshit) / `v` (vet, ב without dagesh: `av`)
 *   kaf כ   `k` (melek) / `kh` / `ch` (melech, the final form ך)
 *   tsadi צ `ts` (erets) / `tz` (aretz) / `ẓ` (folds to `s` above)
 *   dagesh  the doubled letter is often written once (`chav.vah` → `chavah`)
 *   final ה  silent, often omitted (`torah` / `tora`, `chavah` / `chava`)
 *
 * A reader who types one of those spellings is naming the same Hebrew word,
 * not a fuzzy neighbour, so the equivalences below are *identity* claims. They
 * are separated from the stored spelling only by a tiebreak that sits behind
 * frequency (see `compareRanked`): `av` names both H5645 עָב “cloud” and H1
 * אָב “father”, and the far more frequent father leads, while two entries of
 * equal frequency keep the literal spelling in front.
 *
 * Deliberately **not** folded:
 *   · `s` / `sh` — samekh/sin/shin are different letters; `sar` ≠ `shar`.
 *   · `t` / `th` — tet/tav vs the`th` digraph; a convention, but folding it
 *     collides ordinary words (`tov`/`thov`) for no attested gain.
 *   · `a` / `e` in every position — only the *first* vowel is relaxed, because
 *     that is where the pausal/construct alternation lives (`erets`/`aretz`,
 *     `davar`/`devar`). Relaxing every vowel destroys distinct words.
 *   · consonant skeleton matching — dropping vowels entirely made `kol` a
 *     neighbour of `kalah` and is what this file's `soundKey` already does at a
 *     lower band; it must not become an identity claim.
 * ------------------------------------------------------------------------- */

/** One folded spelling with the letter-convention choices canonicalised. */
export function hebrewSpellingAliasKey(value: string): string {
  return aliasBase(foldTransliteration(value))
}

function aliasBase(key: string): string {
  let text = key
    // tsadi: `tz` and `ts` are the same letter.
    .replace(/tz/g, 'ts')
    // kaf: only the **final** letter ך is written `kh`/`ch` instead of `k`
    // (`melech`/`melek`, `melekh`/`melek`). Folding `ch` everywhere would merge
    // chet with kaf at the start of a word as well, and those are different
    // letters: `chaba` (חָבָא, hide) is not `kabah` (כָּבָה, extinguish).
    .replace(/(kh|ch)$/g, 'k')
    // bet/vet: `v` is the same letter as `b`.
    .replace(/v/g, 'b')
  // Dagesh doubling, and the doubling a dot-segmented syllable boundary
  // produces (`chav.vah`), are written once about as often as twice. Only
  // consonants double: a doubled vowel is two vowels (a mater lectionis), not a
  // long one, and collapsing `aa` would merge `haadam` (the man) with `haddam`
  // (the blood), which are different words.
  text = text.replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, '$1')
  // Final ה is a mater lectionis; readers drop it (`torah` / `tora`). The `h` of
  // the `sh` digraph is a letter (שׁ), not a vowel, so it is not dropped:
  // `esh` אֵשׁ “fire” must not fold to `es`, which is not a spelling of
  // anything — that made the reader's `es`/`as` match “fire” at the identity
  // band instead of the sound-alike band where such a guess belongs.
  if (text.length > 2 && text.endsWith('h') && !text.endsWith('sh')) text = text.slice(0, -1)
  return text
}

/**
 * The folded spellings that name the same Hebrew word as `value` under the
 * letter conventions alone: the literal fold and the pausal first-vowel
 * variant (`erets` → `arets`). This is what a **whole written form** is
 * compared by; it deliberately does not elide a vowel, because elision is a
 * property of a *core* once a prefix is written (`shalom` → `shlom` in
 * `lishlom`), and applying it to a whole form would merge `ba'ar` with `bar`.
 */
export function hebrewSpellingAliasKeys(value: string): string[] {
  const base = hebrewSpellingAliasKey(value)
  // The literal fold is a spelling of the same word too. The letter-convention
  // key alone loses it whenever a convention fires (`ka.vod` → `kabod`,
  // `to.rah` → `tora`), and a core index built only from the alias could then
  // not answer the entry's own spelling.
  const literal = foldTransliteration(value)
  const keys = new Set<string>([base])
  if (literal) keys.add(literal)
  const pausal = firstVowelToA(base)
  if (pausal) keys.add(pausal)
  const literalPausal = firstVowelToA(literal)
  if (literalPausal) keys.add(literalPausal)
  return [...keys]
}

/**
 * The folded spellings that name the same Hebrew word as a **core**:
 * `hebrewSpellingAliasKeys` plus the elided first vowel a bound prefix
 * produces (`shalom` → `shlom` in `lishlom`, `yehudah` → `yhudah` in
 * `leyhudah`), plus the construct-plural spelling (`ben` → `bnei`,
 * `shnayim` → `shnei`).
 */
export function hebrewCoreAliasKeys(value: string): string[] {
  const keys = new Set<string>(hebrewSpellingAliasKeys(value))
  // Elide once, from the base spellings only. Eliding a key that the elision
  // already produced would drop a second vowel (`bana` → `bna` → `bn`), and
  // `bn` + the construct ending is `bnei` — the plural of a different word.
  const base = [...keys]
  for (const key of base) {
    const elided = elideFirstVowel(key)
    if (elided) keys.add(elided)
  }
  for (const key of base) {
    for (const construct of constructPluralKeys(key)) keys.add(construct)
  }
  return [...keys]
}

/**
 * The spellings a singular entry is written with in the plural.
 *
 * The ending attaches to the entry's **canonical** key only, never to the
 * literal or pausal folds `hebrewSpellingAliasKeys` also returns. The canonical
 * key is the entry's own documented spelling after the letter conventions; the
 * other two are fallbacks used when a convention fired. Appending a plural to a
 * fallback stacks two unverified transformations, and that is exactly how a
 * false identity claim appeared: הֶאָח “Aha!” is stored `he.ach`, whose literal
 * fold is `heach` and whose pausal fold is `haach`; adding the plural `-ot` to
 * the *pausal* fold produced `haachot`, so the reader's `ha'achot` (“the
 * sisters”) resolved to “Aha!” in the identity band. From the canonical key
 * (`heak`) the only plural is `heakot`, which names nothing else.
 *
 * Shapes, and nothing else:
 *
 *  · `-im`, `-ayim`, `-ot` on the key as written — `chay` → `chayim`,
 *    `dabar` → `dabarim` (the `a`/`e` alternation is not applied);
 *  · a key ending in `a` writes its plural as `-ot` **in place of** that `a`,
 *    which is how the Hebrew is written: סֻכָּה → סֻכּוֹת (`suk.kah` →
 *    `sukkot`), שָׁבוּעַ → שָׁבוּעוֹת (`sha.vu.a` → `shavuot`), תּוֹרָה →
 *    תּוֹרוֹת (`torot`), מִצְוָה → מִצְווֹת.
 *
 * No vowel is relaxed, no consonant is dropped and no skeleton is built, so a
 * key the rule cannot reach simply produces no alias.
 */
export function hebrewPluralSpellings(value: string): string[] {
  const base = hebrewSpellingAliasKey(value)
  if (!base || base.length < 3) return []
  const keys = new Set<string>()
  for (const ending of ['im', 'ayim', 'ot']) keys.add(`${base}${ending}`)
  if (base.endsWith('a')) keys.add(`${base.slice(0, -1)}ot`)
  return [...keys]
}

/**
 * The construct-plural spelling of a core, which is the spelling a reader meets
 * in a phrase and the lexicon stores as the absolute singular or plural.
 *
 * Two documented shapes, and nothing else:
 *
 *  · a noun whose absolute plural is written `-im`/`-ayim` takes `-ei` in the
 *    construct — `shnayim` → `shnei`, `elohim` → `elohei`, `mayim` → `mei`;
 *  · a singular core takes `-ei` after the first vowel has been elided, which is
 *    how the construct is written — `ben` → `bnei` (via `bn`), `davar` →
 *    `dvarei`. The elision is the same documented one `shalom` → `shlom` uses.
 *
 * A word the rule cannot reach (`bayit` → `batei` changes the stem vowel) is
 * simply not generated: nothing is guessed, so nothing wrong is claimed.
 */
function constructPluralKeys(key: string): string[] {
  if (key.length < 3) return []
  const keys = new Set<string>()
  const elided = elideFirstVowel(key)
  for (const base of elided ? [key, elided] : [key]) {
    if (base.endsWith('ayim')) keys.add(`${base.slice(0, -4)}ei`)
    else if (base.endsWith('im')) keys.add(`${base.slice(0, -2)}ei`)
  }
  if (elided && elided.length >= 2) keys.add(`${elided}ei`)
  return [...keys]
}

/**
 * `erets` → `arets`: the first vowel is the one that alternates in pause, and
 * only the segol→qamats alternation is allowed. Widening every vowel would
 * merge distinct words (`yom` “day” and `yam` “sea” differ in exactly that
 * vowel, and both are common).
 */
function firstVowelToA(key: string): string | null {
  const index = key.search(/[aeiou]/)
  if (index < 0 || key[index] !== 'e') return null
  return `${key.slice(0, index)}a${key.slice(index + 1)}`
}

/**
 * `shalom` → `shlom`, `yehudah` → `yhudah`: a following preposition takes the
 * first vowel, so the core is written without it. Only a vowel *after* the
 * first consonant is elided — dropping an initial vowel (`erets` → `rets`)
 * invents a spelling the prefix does not produce.
 */
function elideFirstVowel(key: string): string | null {
  const index = key.search(/[aeiou]/)
  if (index <= 0) return null
  return `${key.slice(0, index)}${key.slice(index + 1)}`
}

/** Test/diagnostic view of what the fold memo holds. */
export function foldMemoSize(): number {
  return FOLD_MEMO.size()
}

/** Drop every memoised fold. Exported for tests and operational resets. */
export function clearFoldMemo(): void {
  FOLD_MEMO.clear()
}
