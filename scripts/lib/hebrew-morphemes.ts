/**
 * Split a fused Hebrew occurrence form into the morphemes the WLC morphology
 * already names, and decide whether each has a real lexicon entry.
 *
 * WHY THIS EXISTS
 *
 * 5,951 `hebrew_occurrences` rows have `hebrew_word_id = NULL`. Almost all of
 * them are not missing words: they are bound forms such as `ל֖/וֹ` (lamed +
 * 3ms suffix) and `וְ֝/ל֗/וֹ` (conjunctive vav + lamed + suffix). WLC records
 * exactly that shape twice: the surface form carries `/` at each morpheme
 * boundary, and `morphological_code` names each morpheme
 * (`HR/Sp3ms`, `HC/R/Sp3ms`). The lexicon already contains the corresponding
 * bound entries under the H90xx extended Strong's series:
 *
 *   H9001/H9002 vav conjunction, H9003 beth, H9004 kaph, H9005 lamed,
 *   H9006 mem, H9007 shin, H9008 interrogative he, H9009 article,
 *   H9030-H9039 object/pronominal suffixes (H9020-H9029 are the possessive
 *   series, which is not the series a preposition takes).
 *
 * So the split is read from the source, not guessed: no Strong's number is
 * invented, and a component only becomes "linked" when its candidate number
 * resolves to an actual row in the lexicon. A shape whose morphemes have no
 * numbered entry is reported as `no_lexicon_entry`, not silently left blank.
 *
 * The Aramaic chapters (Daniel 2-7, Ezra 4-7, Jeremiah 10:11) are the same
 * case and used to be the one that could not resolve at all: 97 rows, 199
 * components, every one of them `no_lexicon_entry`. They are not absent from
 * the series — `aramaic_words` is, and that is the wrong table. Those rows live
 * in `hebrew_occurrences` and link into `hebrew_words`, which carries the
 * Hebrew-and-Chaldee lexicon and the H90xx series both; the classifier was
 * resolving them against `aramaic_words`, a second, partial lexicon (674 rows,
 * 4,305 of the 4,731 A-coded parent links also resolve there, 426 do not).
 * Resolving an A row against the table its own parent link uses is the repair,
 * and it closes 91 of the 97. The remaining six carry the Aramaic direct-object
 * marker, whose exponent (ל, or יָת H3487) has no row in the series; see
 * `splitFusedForm`.
 *
 * WHAT THIS MODULE DOES NOT DO
 *
 * - It does not touch `hebrew_occurrences` rows. The caller records the
 *   components in `hebrew_occurrence_morphemes`; the original row keeps its
 *   `word_index` and surface form, so no position moves and no word is
 *   duplicated.
 * - It does not split lexical words. A verb or noun with no lemma number is
 *   `unresolved` (a possible import gap), never a clitic chain. That is the
 *   distinction between "this word genuinely has no entry" and "this word's
 *   link is missing".
 */

export type MorphemeRole =
  | 'conjunction'
  | 'preposition'
  | 'article'
  | 'particle'
  | 'suffix_pronoun'
  | 'object_marker'
  | 'lexical'
  | 'unparsed'

/** A morpheme as the source names it, before lexicon resolution. */
export interface MorphemeComponent {
  /** 1-based position inside the occurrence's form. */
  index: number
  /** The pointed surface slice, exactly as stored. */
  surface: string
  /** The `R`, `C`, `Sp3ms`… code from the source morphology. */
  morphCode: string
  role: MorphemeRole
  /**
   * The lexicon number this morpheme names, when the source identifies one.
   * Null means the source gives no numbered entry for this component.
   */
  candidateStrongs: string | null
}

export type FusedKind = 'clitic_chain' | 'clitic_stem' | 'lexical' | 'unparsed' | 'deferred'

export interface FusedSplit {
  kind: FusedKind
  components: MorphemeComponent[]
  /**
   * 1-based index of the one component that is a lexical stem rather than a
   * bound morpheme. Present only for `clitic_stem`, where the stem's lexicon
   * row is the occurrence's own `hebrew_word_id` — the source names the word
   * once, and the prefix is what the reader was not being shown.
   */
  stemIndex?: number
  /** Why a lexical/unparsed/deferred row could not be split, for the audit output. */
  note?: string
}

export interface SplitOptions {
  /**
   * Also split a row that is *already* linked to a lemma, when the source
   * writes one bound prefix (or a chain of them) followed by exactly one
   * lexical stem: `בְּ/רֵאשִׁית` (`HR/Ncfsa`), `הַ/שָּׁמַיִם` (`HTd/Ncmpa`).
   *
   * Off by default, so the unlinked pass keeps classifying exactly what it
   * always did. When on, a shape the classifier cannot pin down is reported
   * as `deferred` with the reason rather than guessed at, because a wrong
   * boundary is worse than no boundary: it would put a real gloss on the
   * wrong part of the word.
   */
  allowLexicalStem?: boolean
}

/**
 * The object/pronominal suffix series. A preposition or particle takes the
 * object series, not the possessive series H9020-H9029 (which belongs on a
 * noun). WLC spells the person/gender/number the same way in both.
 */
const OBJECT_SUFFIX_BY_FEATURES: Record<string, string> = {
  '1cs': 'H9030',
  '2ms': 'H9031',
  '2fs': 'H9032',
  '3ms': 'H9033',
  '3fs': 'H9034',
  '1cp': 'H9035',
  '2mp': 'H9036',
  '2fp': 'H9037',
  '3mp': 'H9038',
  '3fp': 'H9039',
}

/** Inseparable prepositions, identified by the consonant the source writes. */
const PREFIX_BY_LETTER: Record<string, string> = {
  ב: 'H9003',
  כ: 'H9004',
  ל: 'H9005',
  מ: 'H9006',
}

const CLITIC_TYPES = new Set(['C', 'R', 'Td', 'Ti', 'Tr', 'To'])

/**
 * What the written surface of each inseparable clitic must spell.
 *
 * The morphology code says what the tagger decided a component *is*; the
 * surface says what was *written*. A `/` in the form is only trusted as a
 * morpheme boundary when the two agree, because the tagger does not always
 * use `C`/`R`/`Ti` for an inseparable particle: it also uses them for whole
 * words (`נֶגְדָ/ה` is `R`, `אִם` is `C`, `אֲשֶׁר` is `Tr`). Deriving H9003 from
 * a component tagged `R` whose surface has four consonants would attach the
 * beth entry to a word that does not contain a beth.
 */
const CLITIC_CONSONANTS: Record<string, readonly string[]> = {
  C: ['ו'],
  R: ['ב', 'כ', 'ל', 'מ'],
  Td: ['ה'],
  Ti: ['ה'],
  Tr: ['ש'],
  To: ['את', 'אות'],
}

/** Strip pointing, cantillation, maqqef and punctuation to the consonants. */
export function hebrewConsonants(surface: string): string {
  return surface
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0591-\u05c7\u05be\u05c0\u05c3\u05c6\u05f3\u05f4]/g, '')
    .replace(/[^א-ת]/g, '')
}

function isSuffixType(type: string): boolean {
  return type.startsWith('Sp')
}

/** `Sp3ms` -> `H9033`; null when the feature string is not one we know. */
function suffixStrongs(type: string): string | null {
  if (!type.startsWith('Sp')) return null
  return OBJECT_SUFFIX_BY_FEATURES[type.slice(2)] ?? null
}

/**
 * The type code of one morphology segment.
 *
 * WLC writes the language letter only on the first segment (`HR/Sp3ms`,
 * `HC/R/Sp3ms`); later segments are bare codes. A lexical stem carries its
 * stem/conjugation/features after the type letter (`Vqv2ms`, `Np`, `Ncmsc`).
 *
 * `Rd` is folded to `R`: the `d` records that the following consonant takes a
 * dagesh (`בַּ/יּוֹם` is the preposition בְּ plus the assimilated article), and
 * the component is still that preposition. The raw segment stays in
 * `morphCode`, so the stored child row still shows the source's own code. This
 * fold is safe for the first pass: no unlinked occurrence carries `Rd`
 * (measured 2026-11-18: 0 unlinked, 6,434 linked).
 */
function typeOfSegment(segment: string, first: boolean): { language: 'H' | 'A' | null; type: string } {
  if (first && (segment.startsWith('H') || segment.startsWith('A'))) {
    const type = segment.slice(1)
    return { language: segment[0] as 'H' | 'A', type: type === 'Rd' ? 'R' : type }
  }
  return { language: null, type: segment === 'Rd' ? 'R' : segment }
}

function roleOfType(type: string): MorphemeRole {
  if (isSuffixType(type)) return 'suffix_pronoun'
  switch (type) {
    case 'C':
      return 'conjunction'
    case 'R':
      return 'preposition'
    case 'Td':
      return 'article'
    case 'Ti':
    case 'Tr':
      return 'particle'
    case 'To':
      return 'object_marker'
    default:
      return 'lexical'
  }
}

/** Is this the first letter of a lexical stem rather than a bound morpheme? */
function isLexicalType(type: string): boolean {
  if (isSuffixType(type)) return false
  if (CLITIC_TYPES.has(type)) return false
  // A bare type of one uppercase letter that is not one of the known bound
  // morphemes (V, N, A, P, D, …) is a lexical stem.
  return true
}

interface ParsedSegment {
  morphCode: string
  type: string
  language: 'H' | 'A' | null
}

function parseMorph(morph: string): ParsedSegment[] {
  return morph
    .split('/')
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment, index) => {
      const { language, type } = typeOfSegment(segment, index === 0)
      return { morphCode: segment, type, language }
    })
}

/** The first segment carries the language; later segments inherit it. */
function languageOf(segments: ParsedSegment[]): 'H' | 'A' | null {
  const first = segments[0]
  if (!first) return null
  return first.morphCode.startsWith('A') ? 'A' : first.morphCode.startsWith('H') ? 'H' : null
}

/**
 * Split `form` along the source's own `/` separators and match those slices to
 * the morphology segments. If the two walks disagree, the row is `unparsed`:
 * inventing a boundary would be worse than reporting that it cannot be split.
 *
 * With `options.allowLexicalStem` the walk also accepts the shape a *linked*
 * occurrence has: one or more inseparable prefixes followed by exactly one
 * lexical stem (`בְּ/רֵאשִׁית` = `HR/Ncfsa`). The stem is not given a Strong's
 * number here — it is the occurrence's own `hebrew_word_id`, which
 * `classifySplit` attaches. A shape this pass cannot pin down comes back as
 * `deferred` naming the reason, never as a guessed boundary.
 */
export function splitFusedForm(
  form: string,
  morph: string | null | undefined,
  options: SplitOptions = {},
): FusedSplit {
  const code = typeof morph === 'string' ? morph.trim() : ''
  if (!form || !code) {
    return { kind: 'unparsed', components: [], note: 'missing form or morphological_code' }
  }

  const segments = parseMorph(code)
  const language = languageOf(segments)
  if (!segments.length || !language) {
    return { kind: 'unparsed', components: [], note: `unrecognised morphology ${code}` }
  }

  const surfaces = form.split('/').map((piece) => piece.trim())
  if (surfaces.length !== segments.length) {
    return {
      kind: 'unparsed',
      components: [],
      note: `form has ${surfaces.length} morpheme slice(s), morphology names ${segments.length}`,
    }
  }

  const lexicalAt = segments.flatMap((segment, index) => (isLexicalType(segment.type) ? [index] : []))

  // A linked row is classified by the linked walk even when it has no lexical
  // segment: its head word is then one of the bound components (`וְ/אֵת` is
  // `HC/To`, and the last `C` in `וְ/אִם` is the whole word). Falling through
  // to the chain walk would number that component from its position, which is
  // how the whole word אִם would be recorded as the verbal vav.
  if (options.allowLexicalStem) {
    return splitLinkedForm(segments, surfaces, language, lexicalAt)
  }

  // A lexical stem means this is a whole word, not a fusable chain. The WLC
  // code can still carry a suffix (`HNcmsc/Sp2ms`), but such a word resolves
  // through its own lemma and is not one of the unlinked clitic rows.
  if (lexicalAt.length > 0) {
    return {
      kind: 'lexical',
      components: [],
      note: `lexical segment(s): ${segments.map((segment) => segment.morphCode).join('/')}`,
    }
  }

  const components: MorphemeComponent[] = segments.map((segment, index) => {
    const surface = surfaces[index] ?? ''
    const role = roleOfType(segment.type)
    let candidateStrongs: string | null = null

    // The H90xx series numbers a *bound morpheme's function*, and `hebrew_words`
    // — the table every row of `hebrew_occurrences` links into, Hebrew and
    // Aramaic alike — holds the whole series. The Aramaic clitics in these
    // chapters are the same functions written the same way: the same vav, beth,
    // lamed, mem and kaph, and a pronominal suffix with the same
    // person/gender/number (the series is keyed by feature — `os3m`, `op3m` —
    // not by a spelling). So the same candidates apply to an A-language row.
    //
    // What must never be borrowed is a number whose Aramaic exponent is a
    // *different* morpheme. The series numbers the Hebrew article (the ה prefix,
    // H9009), relative (ש, H9007), interrogative (ה, H9008) and direct-object
    // marker (אֵת, H853). Biblical Aramaic marks the article with a suffix א
    // (H9010) and the relative with דִּי (H1768); for the accusative the lexicon
    // does carry a numbered Aramaic entry, H3487 יָת ("mark of the direct object
    // or the accusative and not translated"), but its lemma is יָת while these
    // six tokens are written ל. Attaching the יָת row to a written ל is the
    // lemma/form mismatch this repo withdrew for Gesenius, so an A-language row
    // gets no candidate for those four types. The source names the function, the
    // lexicon has no row for this language's exponent of it, and that is
    // `no_lexicon_entry`, not a gap.
    if (role === 'suffix_pronoun') {
      candidateStrongs = suffixStrongs(segment.type)
    } else if (segment.type === 'C') {
      // H9001 is the verbal vav; H9002 is the conjunctive vav used before a
      // prefix, suffix or non-verb. A chain of clitics is always the latter.
      const next = segments[index + 1]
      candidateStrongs = next && (isSuffixType(next.type) || CLITIC_TYPES.has(next.type)) ? 'H9002' : 'H9001'
    } else if (segment.type === 'R') {
      candidateStrongs = PREFIX_BY_LETTER[hebrewConsonants(surface)[0] ?? ''] ?? null
    } else if (language === 'H' && segment.type === 'Ti') {
      candidateStrongs = 'H9008'
    } else if (language === 'H' && segment.type === 'Tr') {
      candidateStrongs = 'H9007'
    } else if (language === 'H' && segment.type === 'Td') {
      candidateStrongs = 'H9009'
    } else if (language === 'H' && segment.type === 'To') {
      candidateStrongs = 'H853'
    }

    return {
      index: index + 1,
      surface,
      morphCode: segment.morphCode,
      role,
      candidateStrongs,
    }
  })

  return { kind: 'clitic_chain', components }
}

/**
 * Split an occurrence that already carries a lemma into its inseparable
 * prefixes and that lemma.
 *
 * This is the same walk as the unlinked pass, with two differences that exist
 * because a linked row is a different shape, not a different rule:
 *
 * - Exactly one component is the lexical stem, and it must be last. The stem's
 *   lexicon row is the occurrence's own `hebrew_word_id`; no number is derived
 *   for it from the surface.
 * - A pronominal suffix is refused rather than classified. `HNcmsc/Sp2ms` is a
 *   noun plus a *possessive* suffix, and the object series this classifier uses
 *   for a preposition's suffix (H9030-H9039) is the wrong series for a noun.
 *   That shape needs its own decision; it is not one of these prefixes.
 *
 * Every bound component must also spell what its role claims (`C` = ו, `R` one
 * of בכלמ, `Td`/`Ti` = ה, `Tr` = ש, `To` = את). That check is what stops the
 * tagger's whole-word uses of `R`/`C`/`Ti` (`נֶגְדָ/ה`, `אִם`, `מָה`) from being
 * split into a prefix that is not there.
 */
function splitLinkedForm(
  segments: ParsedSegment[],
  surfaces: string[],
  language: 'H' | 'A',
  lexicalAt: readonly number[],
): FusedSplit {
  const morphWalk = segments.map((segment) => segment.morphCode).join('/')

  if (language !== 'H') {
    // Aramaic linked rows have no H90xx series, and their bound forms are
    // already covered by the unlinked pass when they are unlinked. Nothing to
    // add here, and nothing to claim.
    return {
      kind: 'deferred',
      components: [],
      note: `aramaic row (${morphWalk}); the H90xx series is Hebrew-only`,
    }
  }

  const suffixAt = segments.findIndex((segment) => isSuffixType(segment.type))
  if (suffixAt !== -1) {
    return {
      kind: 'deferred',
      components: [],
      note: `pronominal suffix (${segments[suffixAt].morphCode}); the possessive series is a separate decision`,
    }
  }

  if (lexicalAt.length === 0) {
    return {
      kind: 'deferred',
      components: [],
      note: `no lexical stem in ${morphWalk}; the head word is one of the bound components`,
    }
  }

  if (lexicalAt.length !== 1) {
    return {
      kind: 'deferred',
      components: [],
      note: `${lexicalAt.length} lexical segment(s) in ${morphWalk}`,
    }
  }

  const stemAt = lexicalAt[0]!
  if (stemAt !== segments.length - 1) {
    return {
      kind: 'deferred',
      components: [],
      note: `lexical segment is not last in ${morphWalk}`,
    }
  }

  if (stemAt === 0) {
    return {
      kind: 'deferred',
      components: [],
      note: `no bound prefix before the stem in ${morphWalk}`,
    }
  }

  const components: MorphemeComponent[] = []
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]!
    const surface = surfaces[index] ?? ''
    const role = roleOfType(segment.type)

    if (index === stemAt) {
      components.push({
        index: index + 1,
        surface,
        morphCode: segment.morphCode,
        role: 'lexical',
        candidateStrongs: null,
      })
      continue
    }

    if (!CLITIC_TYPES.has(segment.type)) {
      return {
        kind: 'deferred',
        components: [],
        note: `unexpected component ${segment.morphCode} in ${morphWalk}`,
      }
    }

    const consonants = hebrewConsonants(surface)
    const expected = CLITIC_CONSONANTS[segment.type] ?? []
    if (!expected.includes(consonants)) {
      return {
        kind: 'deferred',
        components: [],
        note: `${JSON.stringify(surface)} does not spell ${segment.type} in ${morphWalk}`,
      }
    }

    if (segment.type === 'C' && index === segments.length - 2) {
      // H9001 is the *verbal* vav ("joined to verb with no intervening
      // prefix"); H9002 is the conjunctive vav. The morphology code writes `C`
      // for both, and the written vowel is not a discriminator: 6,662 rows
      // spell וְ before a verb and 796 spell וַ before a noun. Refusing to
      // number this component is the honest answer until a rule that does
      // distinguish them is proven on its own.
      return {
        kind: 'deferred',
        components: [],
        note: `vav directly before the stem in ${morphWalk} (H9001 vs H9002 is not decidable from the code)`,
      }
    }

    let candidateStrongs: string | null = null
    if (segment.type === 'C') candidateStrongs = 'H9002'
    else if (segment.type === 'R') candidateStrongs = PREFIX_BY_LETTER[consonants] ?? null
    else if (segment.type === 'Ti') candidateStrongs = 'H9008'
    else if (segment.type === 'Tr') candidateStrongs = 'H9007'
    else if (segment.type === 'Td') candidateStrongs = 'H9009'
    else if (segment.type === 'To') candidateStrongs = 'H853'

    components.push({
      index: index + 1,
      surface,
      morphCode: segment.morphCode,
      role,
      candidateStrongs,
    })
  }

  return { kind: 'clitic_stem', components, stemIndex: stemAt + 1 }
}

/**
 * Do these components reproduce the stored form exactly, in order?
 *
 * The writer refuses to record a plan that fails this: a part list whose
 * surfaces do not sum to the whole is a boundary the source never drew, and
 * publishing it would be worse than publishing no parts at all.
 */
export function reconstructsForm(
  components: readonly { surface: string }[],
  form: string,
): boolean {
  const pieces = form.split('/').map((piece) => piece.trim())
  return components.length === pieces.length && components.every((component, index) => component.surface === pieces[index])
}

export type ComponentState = 'linked' | 'no_lexicon_entry' | 'unresolved'

export interface ResolvedMorpheme extends MorphemeComponent {
  hebrewWordId: string | null
  state: ComponentState
}

export type OccurrenceLexiconState =
  | 'morpheme_linked'
  | 'partially_linked'
  | 'no_lexicon_entry'
  | 'unresolved'

export interface ClassifiedSplit {
  /** What the source shape was, so a caller can record why a row is unresolved. */
  kind: FusedKind
  state: OccurrenceLexiconState
  components: ResolvedMorpheme[]
  note?: string
}

export interface LexiconLookup {
  /**
   * Resolve a Strong's number to a lexicon row id, or null when the lexicon
   * has no such row. The caller supplies the map; this module never guesses.
   */
  resolve(strongs: string): string | null
  /**
   * The language the source's own morphology code names. It decides what a
   * missing candidate number means, not which lexicon table is searched: both
   * languages resolve against `hebrew_words`, the Hebrew-and-Chaldee table
   * that every `hebrew_occurrences` row links into.
   */
  language: 'hebrew' | 'aramaic'
  /**
   * The occurrence's own head word id, for a `clitic_stem` split. The stem is
   * already linked by the importer, so its lexicon row is known — this is the
   * one component whose number the classifier must not derive from a surface.
   */
  stemWordId?: string | null
}

/**
 * Decide what the row's missing link means.
 *
 * - `morpheme_linked`: every morpheme resolved to a real lexicon row.
 * - `partially_linked`: at least one component resolves, and every component
 *   that does not is a morpheme the series has no row for *by design* (the
 *   Aramaic direct-object marker). The word reads through its parts; one part
 *   carries a named absence. Failing this closed to `unresolved` would report
 *   a known absence as a possible import gap.
 * - `no_lexicon_entry`: the source names only bound morphemes and none of them
 *   has a numbered entry. This is the honest "there is genuinely no entry"
 *   state.
 * - `unresolved`: at least one morpheme cannot be resolved even though the
 *   source shape suggests it should be (a lexical stem with no lemma number,
 *   a form/morphology mismatch, or a candidate number absent from the
 *   lexicon). This is a data gap, not an absence of meaning, and is not
 *   silently recorded as "no entry".
 */
export function classifySplit(split: FusedSplit, lookup: LexiconLookup): ClassifiedSplit {
  if (
    split.kind === 'lexical' ||
    split.kind === 'unparsed' ||
    split.kind === 'deferred' ||
    split.components.length === 0
  ) {
    return {
      kind: split.kind,
      state: 'unresolved',
      components: [],
      note: split.note ?? 'not a bound-morpheme chain',
    }
  }

  const resolved: ResolvedMorpheme[] = split.components.map((component) => {
    // The lexical stem of a linked form is not numbered from its surface: it
    // already is the occurrence's own `hebrew_word_id`. A missing id there is
    // an unresolved component, never a blank one.
    if (split.stemIndex !== undefined && component.index === split.stemIndex) {
      const stemId = lookup.stemWordId ?? null
      return stemId
        ? { ...component, hebrewWordId: stemId, state: 'linked' }
        : { ...component, hebrewWordId: null, state: 'unresolved' }
    }
    if (!component.candidateStrongs) {
      // A Hebrew component with no candidate number is NOT proof that the
      // lexicon has no entry for it: it means this module could not derive a
      // number from the morphology alone (an unseen preposition, a suffix
      // feature outside the known set, a written form whose consonant does not
      // identify the prefix). Calling that `no_lexicon_entry` would turn a
      // limitation of the reader into a claim about the data.
      //
      // An Aramaic component is the opposite case: `splitFusedForm` proposes a
      // candidate for every morpheme whose Aramaic exponent is in the series,
      // so a missing candidate there means the series does not number this
      // morpheme at all (the article/relative/interrogative/direct-object
      // marker). That is a known absence and is recorded as one.
      return {
        ...component,
        hebrewWordId: null,
        state: lookup.language === 'aramaic' ? 'no_lexicon_entry' : 'unresolved',
      }
    }
    const id = lookup.resolve(component.candidateStrongs)
    return id
      ? { ...component, hebrewWordId: id, state: 'linked' }
      : { ...component, hebrewWordId: null, state: 'unresolved' }
  })

  if (resolved.some((component) => component.state === 'unresolved')) {
    return {
      kind: split.kind,
      state: 'unresolved',
      components: resolved,
      note: `${resolved.filter((component) => !component.hebrewWordId).length} component(s) did not resolve`,
    }
  }

  const absent = resolved.filter((component) => component.state === 'no_lexicon_entry')
  if (absent.length === 0) {
    return { kind: split.kind, state: 'morpheme_linked', components: resolved }
  }
  if (absent.length === resolved.length) {
    return { kind: split.kind, state: 'no_lexicon_entry', components: resolved }
  }
  return {
    kind: split.kind,
    state: 'partially_linked',
    components: resolved,
    note: `${absent.length} component(s) have no numbered entry (${absent
      .map((component) => component.morphCode)
      .join(', ')})`,
  }
}

/**
 * The occurrence columns the writer needs: enough to classify the row, and
 * enough to prove afterwards that the row has not changed under it.
 */
export interface OccurrenceSnapshot {
  id: string
  form: string
  morphological_code: string | null
  hebrew_word_id: string | null
}

/** One `hebrew_occurrence_morphemes` row. `(occurrence_id, morpheme_index)` is the key. */
export interface MorphemeWriteRow {
  occurrence_id: string
  morpheme_index: number
  surface: string
  morph_code: string
  role: MorphemeRole
  candidate_strongs: string | null
  hebrew_word_id: string | null
  state: ComponentState
}

/**
 * Turn one classified occurrence into the child rows to store.
 *
 * A fused chain yields one row per morpheme the source names. A lexical or
 * unparsable row has no split, so it yields exactly one row that says so:
 * recording `unresolved` with role `lexical`/`unparsed` keeps the occurrence
 * out of the silent-blank state without inventing a boundary. The occurrence
 * row itself is never touched.
 */
export function planMorphemeRows(
  occurrence: OccurrenceSnapshot,
  classified: ClassifiedSplit,
): MorphemeWriteRow[] {
  if (classified.components.length === 0) {
    return [
      {
        occurrence_id: occurrence.id,
        morpheme_index: 1,
        surface: occurrence.form,
        morph_code: occurrence.morphological_code ?? '',
        role: classified.kind === 'lexical' ? 'lexical' : 'unparsed',
        candidate_strongs: null,
        hebrew_word_id: null,
        state: 'unresolved',
      },
    ]
  }

  return classified.components.map((component) => ({
    occurrence_id: occurrence.id,
    morpheme_index: component.index,
    surface: component.surface,
    morph_code: component.morphCode,
    role: component.role,
    candidate_strongs: component.candidateStrongs,
    hebrew_word_id: component.hebrewWordId,
    state: component.state,
  }))
}

/**
 * A row as the backfill's selection reads it: the occurrence columns plus the
 * child rows embedded by PostgREST (`hebrew_occurrence_morphemes(occurrence_id)`).
 */
export interface OccurrenceCoverage {
  hebrew_occurrence_morphemes?: readonly unknown[] | null
}

/**
 * Has this occurrence already been written?
 *
 * The backfill writes `hebrew_occurrence_morphemes` and never touches the
 * parent's `hebrew_word_id`, so the original selection predicate
 * (`hebrew_word_id is null`) matched the same first N rows on every bounded
 * run. The child rows are the durable marker of "this occurrence is done":
 * every writable row gets at least one (`no_lexicon_entry` included), which is
 * why selecting on them also settles the six known-unlinkable components
 * instead of re-selecting them forever.
 */
export function occurrenceHasMorphemeRows(row: OccurrenceCoverage): boolean {
  return Array.isArray(row.hebrew_occurrence_morphemes) && row.hebrew_occurrence_morphemes.length > 0
}

/**
 * Drop occurrences that already have child rows. This is the client-side half
 * of the selection (the server-side half is the embedded `is null` filter); a
 * bounded run therefore classifies only unwritten rows and the next run starts
 * where the last one stopped.
 */
export function selectUncoveredOccurrences<T extends OccurrenceCoverage>(
  rows: readonly T[],
): T[] {
  return rows.filter((row) => !occurrenceHasMorphemeRows(row))
}

/**
 * Which classified rows may no longer be written as classified.
 *
 * The write path re-reads the rows it is about to touch. A row has drifted when
 * it disappeared, when its form or morphology no longer match the values the
 * split was computed from, or when its link changed underneath the plan. The
 * caller aborts the whole write on any drift rather than writing a plan that
 * describes a row that no longer exists.
 *
 * `expect: 'linked'` is for the pass that classifies rows which already carry
 * a lemma: there, a non-null `hebrew_word_id` is the normal state, so drift is
 * a *change* to the link (including losing it), not its presence. With
 * `expect: 'unlinked'` — the default and the only behaviour the first pass ever
 * had — acquiring a link is drift, because the child rows would then contradict
 * the parent.
 */
export function driftedOccurrences(
  classified: readonly OccurrenceSnapshot[],
  fresh: readonly OccurrenceSnapshot[],
  options: { expect?: 'unlinked' | 'linked' } = {},
): string[] {
  const expect = options.expect ?? 'unlinked'
  const current = new Map(fresh.map((row) => [row.id, row]))
  const drifted: string[] = []
  for (const row of classified) {
    const now = current.get(row.id)
    const linkChanged =
      expect === 'linked' ? now?.hebrew_word_id !== row.hebrew_word_id : now?.hebrew_word_id !== null
    if (
      !now ||
      now.form !== row.form ||
      (now.morphological_code ?? '') !== (row.morphological_code ?? '') ||
      linkChanged
    ) {
      drifted.push(row.id)
    }
  }
  return drifted
}
