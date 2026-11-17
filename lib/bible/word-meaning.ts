/**
 * What the reader's word-meaning card may say about one token.
 *
 * The card is a lexicon surface, so its rules are the project's honesty rules:
 *
 * - A token with no Strong's number has no lexicon entry to show. It says so;
 *   it never gets a gloss from the surrounding verse, the book, or a model.
 * - A token that has a Strong's number but no stored gloss says that the entry
 *   exists and the gloss does not. Blank is not an answer.
 * - Only lexicon fields (`lemma`, `transliteration`, `strongs`, `morph`,
 *   `gloss`, `morphemes`) are ever read. AI/AIV output is not accepted by this
 *   module at all, so it cannot leak into the strip.
 *
 * The functions are pure so the wording can be pinned by tests, and the strip
 * component renders these strings verbatim.
 */
import type { SourceToken, VerseUnit } from './verse-unit'

/** No Strong's number on the stored occurrence: nothing can be looked up. */
export const WORD_MEANING_NO_STRONGS =
  'No lexicon entry recorded for this word. The stored occurrence has no Strong’s number, so no lexicon entry can be shown.'

/** A fused form whose parts are stored, but which has no entry of its own. */
export const WORD_MEANING_FUSED_NO_ENTRY =
  'No single lexicon entry is recorded for this fused form. The stored components are shown below — each with its own lexicon row, or the reason one is missing.'

/** The entry exists but the stored record holds no gloss. */
export const WORD_MEANING_NO_GLOSS =
  'The lexicon record for this Strong’s number holds no gloss text. Nothing has been substituted for it: the lemma, pronunciation and morphology are the stored fields, and the full entry holds the complete record.'

/** The full verse detail could not be read; the chapter gloss still stands. */
export const WORD_MEANING_UNREADABLE =
  'The full lexicon entry could not be read just now. The stored gloss above is unchanged.'

/** Shown only while the lazy verse-unit read is in flight. */
export const WORD_MEANING_READING = 'Reading the stored word record…'

/** The chapter payload's gloss is the head sense, cut to six words; say so. */
export const WORD_MEANING_TRUNCATED = 'stored gloss, six-word chapter scope'

/** Morpheme states, worded as in the chapter lexicon. Never softened into a gloss. */
export const WORD_MEANING_MORPHEME_NO_ENTRY = 'no lexicon entry'
export const WORD_MEANING_MORPHEME_UNRESOLVED = 'reading undetermined'
export const WORD_MEANING_MORPHEME_NO_GLOSS = 'no gloss stored'

export interface WordMeaningReading {
  /** A real stored gloss, or `null` when there is none to show. */
  gloss: string | null
  /** An honest statement of what is missing, or `null` when nothing is. */
  notice: string | null
  /**
   * Which absence `notice` describes.
   *
   * The English sentence stays here so the wording is pinned by tests and by
   * callers with no catalogue; a localised surface selects its own message by
   * this key instead of rendering English chrome inside a translated card.
   */
  noticeKey: 'noStrongs' | 'fusedNoEntry' | 'noGloss' | null
  /** False when the stored occurrence carries no Strong's number. */
  hasStrongs: boolean
}

function trimmed(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Decide what one token's strip may show.
 *
 * `detail` is the lazily fetched single-verse token. It supplies the lemma,
 * transliteration and fused-form components the chapter payload omits; it does
 * **not** replace the chapter's gloss. That gloss is already the lexicon's head
 * sense, cut to six words by the same rule the "Original language" panel uses,
 * while the raw `definition` behind it also carries the lexicon's apparatus
 * ("Variants:", "BDB:", numbered sub-senses, and in the stored data even a
 * literal "Source: [object Object]"). Dumping that into a compact strip would
 * be less honest, not more, so the clean head and a link to the full entry are
 * kept and the raw record is never re-cut by a second truncation rule here.
 */
export function wordMeaningReading(
  token: SourceToken,
  detail?: SourceToken | null,
): WordMeaningReading {
  const strongs = trimmed(detail?.strongs) || trimmed(token.strongs)
  const gloss = trimmed(token.gloss)
  const parts = detail?.morphemes ?? token.morphemes ?? []

  if (!strongs) {
    const fused = parts.length > 0
    return {
      gloss: null,
      notice: fused ? WORD_MEANING_FUSED_NO_ENTRY : WORD_MEANING_NO_STRONGS,
      noticeKey: fused ? 'fusedNoEntry' : 'noStrongs',
      hasStrongs: false,
    }
  }

  if (!gloss) {
    return { gloss: null, notice: WORD_MEANING_NO_GLOSS, noticeKey: 'noGloss', hasStrongs: true }
  }

  return { gloss, notice: null, noticeKey: null, hasStrongs: true }
}

/**
 * The marker for one fused-form component. `linked` carries a real definition;
 * the other two states are absences and keep every lexicon field empty, so a
 * caller must show the marker rather than a gloss.
 */
export function morphemeNotice(state: string): string | null {
  if (state === 'no_lexicon_entry') return WORD_MEANING_MORPHEME_NO_ENTRY
  if (state === 'unresolved') return WORD_MEANING_MORPHEME_UNRESOLVED
  return null
}

/**
 * The lazily fetched token that corresponds to the one the reader selected.
 *
 * Position is the primary key (both the chapter and the single-verse builder
 * reindex a display verse from 1), with the written form as a guard against a
 * versification edge case. Matching by form alone is the last resort so a
 * renumbered combined verse still shows the right word rather than nothing.
 */
export function matchSourceToken(
  unit: Pick<VerseUnit, 'source'> | null | undefined,
  token: SourceToken,
): SourceToken | null {
  if (!unit) return null
  const tokens = unit.source.tokens
  return (
    tokens.find((item) => item.index === token.index && item.form === token.form) ??
    tokens.find((item) => item.index === token.index) ??
    tokens.find((item) => item.form === token.form) ??
    null
  )
}
