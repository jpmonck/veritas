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
 * numbered entry (Aramaic bound prepositions and suffixes live in
 * `hebrew_occurrences` too, and `aramaic_words` has no H90xx series) is
 * reported as `no_lexicon_entry`, not silently left blank.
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

export type FusedKind = 'clitic_chain' | 'lexical' | 'unparsed'

export interface FusedSplit {
  kind: FusedKind
  components: MorphemeComponent[]
  /** Why a lexical/unparsed row could not be split, for the audit output. */
  note?: string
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
 */
function typeOfSegment(segment: string, first: boolean): { language: 'H' | 'A' | null; type: string } {
  if (first && (segment.startsWith('H') || segment.startsWith('A'))) {
    return { language: segment[0] as 'H' | 'A', type: segment.slice(1) }
  }
  return { language: null, type: segment }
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
 */
export function splitFusedForm(form: string, morph: string | null | undefined): FusedSplit {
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

  // A lexical stem means this is a whole word, not a fusable chain. The WLC
  // code can still carry a suffix (`HNcmsc/Sp2ms`), but such a word resolves
  // through its own lemma and is not one of the unlinked clitic rows.
  if (segments.some((segment) => isLexicalType(segment.type))) {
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

    // The Hebrew H90xx series is a Hebrew-lexicon convention. Aramaic bound
    // morphemes have no equivalent rows in `aramaic_words`, so no candidate is
    // proposed for an A-language row; the classifier reports that as an
    // explicit no-entry state instead of borrowing a Hebrew entry.
    if (language === 'H') {
      if (role === 'suffix_pronoun') {
        candidateStrongs = suffixStrongs(segment.type)
      } else if (segment.type === 'C') {
        // H9001 is the verbal vav; H9002 is the conjunctive vav used before a
        // prefix, suffix or non-verb. A chain of clitics is always the latter.
        const next = segments[index + 1]
        candidateStrongs = next && (isSuffixType(next.type) || CLITIC_TYPES.has(next.type)) ? 'H9002' : 'H9001'
      } else if (segment.type === 'R') {
        candidateStrongs = PREFIX_BY_LETTER[hebrewConsonants(surface)[0] ?? ''] ?? null
      } else if (segment.type === 'Ti') {
        candidateStrongs = 'H9008'
      } else if (segment.type === 'Tr') {
        candidateStrongs = 'H9007'
      } else if (segment.type === 'Td') {
        candidateStrongs = 'H9009'
      } else if (segment.type === 'To') {
        candidateStrongs = 'H853'
      }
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

export type ComponentState = 'linked' | 'no_lexicon_entry' | 'unresolved'

export interface ResolvedMorpheme extends MorphemeComponent {
  hebrewWordId: string | null
  state: ComponentState
}

export type OccurrenceLexiconState =
  | 'morpheme_linked'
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
  /** The lexicon convention this row's language actually uses. */
  language: 'hebrew' | 'aramaic'
}

/**
 * Decide what the row's missing link means.
 *
 * - `morpheme_linked`: every morpheme resolved to a real lexicon row.
 * - `no_lexicon_entry`: the source names only bound morphemes and the lexicon
 *   has no numbered entry for them (the Aramaic clitic case). This is the
 *   honest "there is genuinely no entry" state.
 * - `unresolved`: at least one morpheme cannot be resolved even though the
 *   source shape suggests it should be (a lexical stem with no lemma number,
 *   a form/morphology mismatch, or a candidate number absent from the
 *   lexicon). This is a data gap, not an absence of meaning, and is not
 *   silently recorded as "no entry".
 */
export function classifySplit(split: FusedSplit, lookup: LexiconLookup): ClassifiedSplit {
  if (split.kind === 'lexical' || split.kind === 'unparsed' || split.components.length === 0) {
    return {
      kind: split.kind,
      state: 'unresolved',
      components: [],
      note: split.note ?? 'not a bound-morpheme chain',
    }
  }

  if (lookup.language === 'aramaic') {
    // Every component was named by the source, but `aramaic_words` has no
    // H90xx bound-morpheme series. Record the components without a link.
    return {
      kind: split.kind,
      state: 'no_lexicon_entry',
      components: split.components.map((component) => ({
        ...component,
        hebrewWordId: null,
        state: 'no_lexicon_entry',
      })),
    }
  }

  const resolved: ResolvedMorpheme[] = split.components.map((component) => {
    if (!component.candidateStrongs) {
      return { ...component, hebrewWordId: null, state: 'unresolved' }
    }
    const id = lookup.resolve(component.candidateStrongs)
    return id
      ? { ...component, hebrewWordId: id, state: 'linked' }
      : { ...component, hebrewWordId: null, state: 'unresolved' }
  })

  if (resolved.every((component) => component.state === 'linked')) {
    return { kind: split.kind, state: 'morpheme_linked', components: resolved }
  }

  // A Hebrew component with no candidate number is NOT proof that the lexicon
  // has no entry for it: it means this module could not derive a number from
  // the morphology alone (an unseen preposition, a suffix feature outside the
  // known set, a written form whose consonant does not identify the prefix).
  // Calling that `no_lexicon_entry` would turn a limitation of the reader into
  // a claim about the data, so it stays `unresolved` — the state that is
  // allowed to be an import gap.
  return {
    kind: split.kind,
    state: 'unresolved',
    components: resolved,
    note: `${resolved.filter((component) => !component.hebrewWordId).length} component(s) did not resolve`,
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
 * Which classified rows may no longer be written as classified.
 *
 * The write path re-reads the rows it is about to touch. A row has drifted when
 * it disappeared, when its form or morphology no longer match the values the
 * split was computed from, or when it has since acquired a `hebrew_word_id`
 * (someone linked it, so the child rows would now contradict the parent). The
 * caller aborts the whole write on any drift rather than writing a plan that
 * describes a row that no longer exists.
 */
export function driftedOccurrences(
  classified: readonly OccurrenceSnapshot[],
  fresh: readonly OccurrenceSnapshot[],
): string[] {
  const current = new Map(fresh.map((row) => [row.id, row]))
  const drifted: string[] = []
  for (const row of classified) {
    const now = current.get(row.id)
    if (
      !now ||
      now.form !== row.form ||
      (now.morphological_code ?? '') !== (row.morphological_code ?? '') ||
      now.hebrew_word_id !== null
    ) {
      drifted.push(row.id)
    }
  }
  return drifted
}
