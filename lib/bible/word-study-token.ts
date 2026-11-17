/**
 * The bridge from one reader token to a private word-study identity.
 *
 * The reader holds two views of the same word: the chapter token (truncated
 * gloss, no lemma/transliteration/morphemes) and the lazily read single-verse
 * token (`/api/bible/verse-unit`, full lexicon fields and the stored fused-form
 * components). A study entry must be keyed by the same word no matter which
 * view supplied it, and by the same key the lexicon page uses, so the key is
 * always produced by `resolveWordStudyIdentity` — never assembled here.
 *
 * The three kinds the identity helper understands map onto the reader's three
 * observable cases:
 *
 *   lex:<language>:<strongs>        the occurrence carries a Strong's number
 *   fused:<language>:<form>:<parts> stored components exist and the whole has
 *                                   no numbered entry of its own
 *   form:<language>:<form>          neither a Strong's number nor components
 *
 * Language comes from the token's own morphology classification. It is never
 * inferred from the book or the verse, because Hebrew and Aramaic share
 * H-numbers and a wrong label would silently merge Aramaic H4430 into Hebrew.
 * A token whose language could not be classified has no honest key at all, so
 * this module returns `null` rather than defaulting to one.
 *
 * This module is pure; the popover owns fetching and the component owns state.
 */
import type { SourceToken } from './verse-unit'
import {
  resolveWordStudyIdentity,
  WordStudyIdentityError,
  type WordStudyIdentity,
  type WordStudyLanguage,
  type WordStudyWordInput,
} from '@/lib/word-study/identity'

export interface TokenWordStudyIdentity {
  /** The exact payload a star patch sends. */
  input: WordStudyWordInput
  identity: WordStudyIdentity
}

function trimmed(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * The study language named by the token, or `null` when it is unclassified.
 * Latin is a translation language, not a stored source-token language, so it
 * cannot arrive here.
 */
function studyLanguage(
  ...candidates: Array<SourceToken['language'] | undefined>
): WordStudyLanguage | null {
  for (const candidate of candidates) {
    if (candidate === 'hebrew' || candidate === 'aramaic' || candidate === 'greek') {
      return candidate
    }
  }
  return null
}

/**
 * True when a chapter token alone is enough to fix the identity.
 *
 * A Strong's word and a token that already carries components need no lazy
 * read. A bare no-Strong's form does: only the single-verse read can say
 * whether the stored record splits it into components, which is the difference
 * between a `form:` key and a `fused:` key.
 */
export function tokenHasStableWordStudyIdentity(token: SourceToken): boolean {
  return Boolean(trimmed(token.strongs)) || (token.morphemes?.length ?? 0) > 0
}

/**
 * Resolve one token to the identity the word study stores.
 *
 * `detail` is the matched single-verse token (`matchSourceToken`), so it is
 * the same word with richer fields. When it is absent, a token with a Strong's
 * number still resolves; a bare form does not, because its fused-ness is
 * unknown. Returning `null` there is the honest answer, not a guessed key.
 */
export function tokenWordStudyIdentity(
  token: SourceToken,
  detail?: SourceToken | null,
): TokenWordStudyIdentity | null {
  const language = studyLanguage(token.language, detail?.language)
  if (!language) return null

  const form = trimmed(token.form) || trimmed(detail?.form)
  if (!form) return null

  const strongs = trimmed(detail?.strongs) || trimmed(token.strongs)
  const morphemes = detail?.morphemes ?? token.morphemes ?? []
  const lemma = trimmed(detail?.lemma) || trimmed(token.lemma) || null
  const transliteration =
    trimmed(detail?.transliteration) || trimmed(token.transliteration) || null

  const input: WordStudyWordInput | null = strongs
    ? {
        kind: 'strongs',
        language,
        strongsNumber: strongs,
        surfaceForm: form,
        lemma,
        transliteration,
        // The single-verse read carries the head sense, uncut by the chapter's
        // six-word budget — but only the head: the detail payload's `gloss` is
        // field/clause/bracket-safe, so no "| KJV:" or "| Derivation:" apparatus
        // is stored as if it were the lexicon's own gloss.
        gloss: trimmed(detail?.gloss) || null,
      }
    : morphemes.length > 0
      ? {
          kind: 'fused',
          language,
          surfaceForm: form,
          lemma,
          transliteration,
          // A component's number is authoritative only when the classifier
          // linked it. A `candidate_strongs` is a guess, so it is not used as
          // identity; the written component carries that part instead.
          components: morphemes.map((morpheme) => ({
            form: morpheme.surface,
            strongsNumber: morpheme.strongsNumber,
          })),
          gloss: null,
        }
      : detail
        ? {
            kind: 'form',
            language,
            surfaceForm: form,
            lemma,
            transliteration,
            gloss: null,
          }
        : // The lazy read has not answered yet (or failed). A `form:` key
          // guessed now could collide with the `fused:` key the same word will
          // have a moment later, so no key is produced.
          null

  if (!input) return null

  try {
    return { input, identity: resolveWordStudyIdentity(input) }
  } catch (error) {
    // A malformed stored Strong's number or an empty written form cannot be
    // keyed. It is not downgraded to a form key, which would create a second
    // entry for the same word.
    if (error instanceof WordStudyIdentityError) return null
    throw error
  }
}
