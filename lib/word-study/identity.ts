/**
 * Stable word identity for the private word study.
 *
 * A favourite or a note must survive the places where the lexicon is silent:
 *
 *   * a normal Strong's word (`G26`, `H2617`),
 *   * a token whose stored occurrence has no Strong's number at all,
 *   * a fused form whose whole is not in the lexicon but whose parts are.
 *
 * A Strong's number alone is therefore not a key. The identity is a namespaced
 * string with the language in it, because the same H-number can stand for a
 * Hebrew word and an Aramaic word (Aramaic is filed under Hebrew numbering)
 * and must not collapse into one study entry:
 *
 *   lex:hebrew:H2617              a lexicon-linked word
 *   form:hebrew:<normalized form>  a word with no Strong's number
 *   fused:hebrew:<form>:<parts>    a fused form, parts in written order
 *
 * The namespace is what keeps the three kinds distinct even when the written
 * form is identical. The language is what keeps Hebrew H4430 and Aramaic H4430
 * distinct. The rest is a deterministic fold of the form: NFC, no soft
 * hyphens/zero-width characters, collapsed whitespace, trim, and case-folded
 * for scripts that have case (Greek final sigma is folded to sigma so the same
 * word typed two ways is one identity).
 *
 * Display fields are stored alongside the key as a snapshot. The key is the
 * identity; the snapshot may be refreshed from the lexicon without changing
 * the row the user saved.
 */

export const WORD_STUDY_LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const
export type WordStudyLanguage = (typeof WORD_STUDY_LANGUAGES)[number]

export const WORD_STUDY_KINDS = ['strongs', 'form', 'fused'] as const
export type WordStudyKind = (typeof WORD_STUDY_KINDS)[number]

export interface WordStudyComponentInput {
  /** May be omitted when a Strong's number names the component. */
  form?: string
  strongsNumber?: string | null
}

export interface WordStudyWordInput {
  /** Optional; inferred from `strongsNumber` and `components` when absent. */
  kind?: WordStudyKind
  language: WordStudyLanguage
  strongsNumber?: string | null
  surfaceForm?: string | null
  lemma?: string | null
  transliteration?: string | null
  /** Only ever a reference-work gloss snapshot, never user commentary. */
  gloss?: string | null
  components?: WordStudyComponentInput[]
}

export interface WordStudyIdentity {
  wordKey: string
  kind: WordStudyKind
  language: WordStudyLanguage
  strongsNumber: string | null
  normalizedForm: string
  surfaceForm: string | null
  lemma: string | null
  transliteration: string | null
  gloss: string | null
  sortKey: string
  components: Array<{ form: string; strongsNumber: string | null }>
}

export class WordStudyIdentityError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WordStudyIdentityError'
  }
}

const STRONGS_SHAPE = /^[GHAL]\d+$/

/**
 * Fold a written form to the part that identifies it.
 *
 * This deliberately keeps vowel points and accents: two Hebrew forms that look
 * alike but are pointed differently can be different words, and a study entry
 * should not silently merge them. It removes only presentation noise that
 * cannot carry meaning — compatibility forms, zero-width characters, soft
 * hyphens, repeated spaces, and the case a script invents.
 */
export function normalizeWordForm(raw: string): string {
  return String(raw ?? '')
    .normalize('NFC')
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu, '')
    .toLowerCase()
    // Greek writes the same letter as ς at the end of a word and σ elsewhere.
    // A study identity is the word, not its position in a sentence.
    .replace(/ς/g, 'σ')
}

/**
 * The key used for alphabetical sorting.
 *
 * Transliteration was chosen over native-script collation and Strong's-number
 * order. Native Hebrew/Greek collation depends on a locale the database may not
 * have, and codepoint order is not alphabetical; Strong's order is a catalogue
 * number, not something a speaker scans by. Transliteration gives one stable
 * Latin ordering across Greek, Hebrew, Aramaic and Latin, and it is what the
 * lexicon already stores. When a word has no transliteration the written form
 * is the honest fallback, and the UI says the sort is by transliteration.
 */
export function wordStudySortKey(
  transliteration: string | null | undefined,
  surfaceForm: string | null | undefined,
  strongsNumber: string | null | undefined,
): string {
  const transliterated = String(transliteration ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .toLowerCase()

  if (transliterated) return transliterated

  const form = normalizeWordForm(surfaceForm ?? '')
  if (form) return form

  return String(strongsNumber ?? '').trim().toLowerCase()
}

function normalizeStrongsNumber(raw: string | null | undefined): string | null {
  const compact = String(raw ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
  if (!compact) return null
  if (!STRONGS_SHAPE.test(compact)) {
    throw new WordStudyIdentityError(
      'A Strong’s number must look like G26, H2617, A4430 or L0001.',
    )
  }
  // Latin lemma ids keep their four-digit pad; the corpora store Greek, Hebrew
  // and Aramaic numbers without leading zeros. Same rule as lib/services/strongs.
  if (compact.startsWith('L')) {
    return `L${String(Number(compact.slice(1))).padStart(4, '0')}`
  }
  return `${compact[0]}${Number(compact.slice(1))}`
}

function optionalText(raw: string | null | undefined, max: number, label: string): string | null {
  const value = String(raw ?? '').trim()
  if (!value) return null
  if (value.length > max) throw new WordStudyIdentityError(`${label} is too long.`)
  return value
}

function normalizeComponents(
  components: WordStudyComponentInput[] | undefined,
): Array<{ form: string; strongsNumber: string | null }> {
  if (!components || components.length === 0) return []
  if (components.length > 12) {
    throw new WordStudyIdentityError('A fused form has at most 12 components.')
  }
  return components.map((component) => {
    const form = normalizeWordForm(component.form ?? '')
    const strongsNumber = normalizeStrongsNumber(component.strongsNumber)
    if (!form && !strongsNumber) {
      throw new WordStudyIdentityError('Every fused-form component needs a form or a Strong’s number.')
    }
    return { form, strongsNumber }
  })
}

/**
 * Resolve one input into the identity a database row is keyed by.
 *
 * Kind inference is intentionally narrow: an explicit kind wins, then a
 * Strong's number, then fused components, then a bare form. This means a
 * caller cannot accidentally turn a lexicon-linked word into a form key by
 * forgetting `kind`, and a word with no Strong's number never needs a fake one.
 */
export function resolveWordStudyIdentity(input: WordStudyWordInput): WordStudyIdentity {
  const language = input.language
  if (!WORD_STUDY_LANGUAGES.includes(language)) {
    throw new WordStudyIdentityError('A word study entry needs a known language.')
  }

  const strongsNumber = normalizeStrongsNumber(input.strongsNumber)
  const components = normalizeComponents(input.components)
  const kind: WordStudyKind =
    input.kind ?? (strongsNumber ? 'strongs' : components.length > 0 ? 'fused' : 'form')

  const surfaceForm = normalizeWordForm(input.surfaceForm ?? input.lemma ?? '')
  const normalizedForm = surfaceForm
  const lemma = optionalText(input.lemma, 200, 'Lemma')
  const transliteration = optionalText(input.transliteration, 200, 'Transliteration')
  const gloss = optionalText(input.gloss, 4000, 'Gloss')

  let wordKey: string

  if (kind === 'strongs') {
    if (!strongsNumber) {
      throw new WordStudyIdentityError('A Strong’s word needs a Strong’s number.')
    }
    wordKey = `lex:${language}:${strongsNumber}`
  } else if (kind === 'fused') {
    if (!surfaceForm) {
      throw new WordStudyIdentityError('A fused form needs the written form.')
    }
    if (components.length === 0) {
      throw new WordStudyIdentityError('A fused form needs at least one component.')
    }
    const parts = components
      .map((component) =>
        component.strongsNumber ? component.strongsNumber.toLowerCase() : component.form,
      )
      // Written order is meaningful in a fused form, so the parts are not
      // sorted; the separator is a character the form fold removes.
      .join('+')
    wordKey = `fused:${language}:${surfaceForm}:${parts}`
  } else {
    if (!surfaceForm) {
      throw new WordStudyIdentityError('A word with no Strong’s number needs its written form.')
    }
    wordKey = `form:${language}:${surfaceForm}`
  }

  return {
    wordKey,
    kind,
    language,
    strongsNumber,
    normalizedForm,
    surfaceForm: optionalText(input.surfaceForm, 200, 'Written form') ?? lemma,
    lemma,
    transliteration,
    gloss,
    sortKey: wordStudySortKey(transliteration, surfaceForm, strongsNumber),
    components,
  }
}

/** A human label for the identity, used only where no display snapshot exists. */
export function wordStudyIdentityLabel(identity: WordStudyIdentity): string {
  return (
    identity.surfaceForm ||
    identity.lemma ||
    identity.strongsNumber ||
    identity.wordKey
  )
}
