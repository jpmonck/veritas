/**
 * One search box, four lexica.
 *
 * The browser's search box used to be scoped to one language, and it defaults
 * to Greek. A reader who typed `Laudem` therefore searched Greek and got
 * nothing — the Latin form was in the corpus the whole time. The fix is not to
 * merge the corpora (they are not one corpus: Hebrew and Greek are
 * Strong's-numbered, Aramaic is filed under the Hebrew numbers, Latin has no
 * number at all) but to search every language the query can belong to, rank
 * the selected one first, and label every result with the language it came
 * from.
 *
 * What the reader pays for
 * ------------------------
 * Measured 2026-12-05 (warm process, script `scripts/tmp/fanout-measure.ts`):
 *
 *   greek   279 ms     hebrew  479 ms     aramaic 34 ms     latin 1481 ms
 *   four in parallel, for one query: ~2.2 s
 *   cross-language search, shipped plan: 0.82 s (no Latin) / 2.1 s (Latin needed)
 *
 * The Latin corpus is 46,255 local forms and one query scans all of them, so
 * the 1.4 s is the whole of the expensive fan-out. Two consequences shape this
 * module:
 *
 *  · **The selected language is read with the page size (40).** Every other
 *    language is read with `OTHER_LANGUAGE_LIMIT` (10), because the cross-
 *    language list is a pointer to the word, not a second catalogue page. The
 *    non-selected groups never carry a "more" affordance.
 *  · **Latin is deferred.** For an ASCII query the three Strong's lexica are
 *    read in parallel first (0.8 s measured); the Latin scan runs only when all
 *    three miss. So a query the Strong's lexica answer costs ~0.8 s, and only a
 *    query none of them answers (the `Laudem` case) pays the Latin scan, for a
 *    measured ~2.1 s — the same price a reader already paid by selecting
 *    Latin. When the reader has already selected Latin it joins the parallel
 *    batch instead of being deferred. Searching all four on every query was
 *    measured at 2.2 s and rejected: it pays the Latin scan even when the
 *    selected language already answered.
 *
 * Why not fan out only on a miss?
 * -------------------------------
 * That was the cheaper first design (a Greek query would stay at 0.28 s), and
 * it is what "zero-result fallback" alone asks for. It was rejected because a
 * reader searching `love` while Greek is selected should be told the Hebrew
 * word too: one search box that silently answers in only the selected language
 * is the defect this change exists to remove. The script rule keeps that
 * grouping to the three Strong's lexica for a Latin spelling (0.8 s), so the
 * expensive corpus is still paid for only when it can be the answer.
 *
 * Script is a safe narrowing, not a guess
 * ---------------------------------------
 * A Hebrew-script query cannot match a Greek or Latin row: Greek rows carry a
 * Greek lemma and Latin rows a Latin one, and the gloss path folds the query
 * to `[a-z]`, so a Hebrew string folds to nothing. The same is true in reverse.
 * The rule therefore only *removes impossible* reads:
 *
 *  · Hebrew script → Hebrew and Aramaic (they share the square script; Aramaic
 *    rows are filed in their own table under the Hebrew numbers).
 *  · Greek script  → Greek only.
 *  · A Strong's-lettered number → the one numbering it names (`H…` Hebrew and
 *    Aramaic, `A…` Aramaic, `G…` Greek, `L…` Latin).
 *  · Latin script (with at least two characters) → all four. A Latin spelling
 *    is also a Greek or Hebrew transliteration, so it may legitimately match
 *    several; that is the case the grouping is for.
 *  · A bare numeral → every **Strong's-numbered** corpus (Hebrew, Greek and
 *    Aramaic), because the numbering restarts at 1 in each and `7225` is not
 *    a Hebrew-only or Greek-only question. Latin is excluded: it has no
 *    Strong's numbers, so a numeral cannot name a Latin word, and its 46k-form
 *    scan would be a guaranteed miss at ~0.8 s.
 *  · Anything else (one character, another script) → the selected language
 *    only. Nothing else can match, and the Latin scan must not be paid for a
 *    query that is not a word.
 *
 * Browsing is untouched: a letter window is per-language and has no
 * cross-language meaning. Only `searchLexiconAcrossLanguages` fans out, and it
 * is called only when `q` is present.
 */
import {
  LEXICON_LANGUAGES,
  cleanLexiconQuery,
  searchLexiconCatalog,
  type LexiconEntry,
  type LexiconLanguage,
} from '@/lib/services/lexicon-catalog'
import { bareStrongsNumber } from '@/lib/lexicon/query'

/**
 * How many matches each *other* language contributes. The selected language
 * keeps the browser's own page size (40). Ten is enough to recognise the word
 * and open it; the language hub is the place to browse the rest.
 */
export const OTHER_LANGUAGE_LIMIT = 10

export interface LexiconSearchGroup {
  language: LexiconLanguage
  words: LexiconEntry[]
}

export interface CrossLanguageSearch {
  /**
   * One group per language actually read, selected language first. A group is
   * present with `words: []` when that language was read and matched nothing —
   * the caller needs to know it was asked, and a reader needs to be told the
   * selected language had no answer.
   */
  groups: LexiconSearchGroup[]
  /** The languages read, in the order they are displayed. */
  searched: LexiconLanguage[]
  /** Languages whose catalogue could not be read (never silently "no match"). */
  failed: LexiconLanguage[]
  /** True when a language other than the selected one matched. */
  crossLanguage: boolean
  /** The per-language cap applied to the non-selected groups. */
  otherLimit: number
  /** The first read error, when every language read failed. */
  error?: string
}

const HEBREW_SCRIPT = /[\u0590-\u05FF\uFB1D-\uFB4F]/
const GREEK_SCRIPT = /[\u0370-\u03FF\u1F00-\u1FFF]/
const NAMED_NUMBER = /^([HhGgAaLl])\s*(\d{1,5})$/
/**
 * Latin script plus the apostrophe, hyphen and space a typed spelling may
 * carry. Digits are deliberately excluded: a Strong's number is handled as a
 * number (with or without a letter), and a bare numeral is not a word.
 */
const LATIN_SCRIPT = /^[\p{Script=Latin}\s'’\-]+$/u

const STRONGS_LANGUAGES: Record<string, readonly LexiconLanguage[]> = {
  H: ['hebrew', 'aramaic'],
  A: ['aramaic'],
  G: ['greek'],
  L: ['latin'],
}

/**
 * Which script family the typed query belongs to. Pure and exported so the
 * narrowing rule is pinned by a test rather than inferred from a search.
 */
export function lexiconQueryScript(query: string): 'hebrew' | 'greek' | 'mixed' | 'latin' | 'other' {
  const q = cleanLexiconQuery(query)
  const hebrew = HEBREW_SCRIPT.test(q)
  const greek = GREEK_SCRIPT.test(q)
  if (hebrew && greek) return 'mixed'
  if (hebrew) return 'hebrew'
  if (greek) return 'greek'
  if (q.length >= 2 && LATIN_SCRIPT.test(q)) return 'latin'
  return 'other'
}

/**
 * The languages a typed query may reach, selected language first.
 *
 * The selected language is always first, even when the script says it cannot
 * match: the notice a reader sees must be true ("no Greek entry matched"), and
 * a cheap empty read is the price of honesty. The other languages are only the
 * ones the script leaves possible.
 */
export function candidateSearchLanguages(
  preferred: LexiconLanguage,
  query: string,
): LexiconLanguage[] {
  const q = cleanLexiconQuery(query)

  // A bare numeral is read by every numbered corpus, not by the selected one
  // alone. Strong's counts Hebrew, Greek and Aramaic separately, so `430` names
  // H430 in one and G430 in another; reading only the selected language was the
  // defect this branch removes. Latin is excluded outright rather than left out
  // of `allowed`: it has no Strong's numbers, so a numeral can never name a
  // Latin word, and the 46k-form Latin scan is a guaranteed miss (~0.8 s).
  // That also means a Latin-selected numeral has no selected group to lead
  // with; the numbered corpora are read in their normal order instead.
  if (bareStrongsNumber(q)) {
    const numbered = LEXICON_LANGUAGES.filter((language) => language !== 'latin')
    return preferred === 'latin'
      ? [...numbered]
      : [preferred, ...numbered.filter((language) => language !== preferred)]
  }

  const named = q.match(NAMED_NUMBER)
  let allowed: readonly LexiconLanguage[]
  if (named) {
    allowed = STRONGS_LANGUAGES[named[1].toUpperCase()] ?? []
  } else {
    switch (lexiconQueryScript(q)) {
      case 'hebrew':
        allowed = ['hebrew', 'aramaic']
        break
      case 'greek':
        allowed = ['greek']
        break
      case 'mixed':
        allowed = ['greek', 'hebrew', 'aramaic']
        break
      case 'latin':
        allowed = LEXICON_LANGUAGES
        break
      default:
        allowed = []
    }
  }
  return [preferred, ...LEXICON_LANGUAGES.filter((language) => language !== preferred && allowed.includes(language))]
}

/**
 * Search the selected language, then the languages the script leaves possible,
 * and group the answers by language.
 *
 * `limit` is the selected language's page size (the browser's 40). The other
 * languages are capped at `OTHER_LANGUAGE_LIMIT`; their groups never carry a
 * "more" affordance, because a second full catalogue page is the mega-page this
 * design deliberately avoids.
 */
export async function searchLexiconAcrossLanguages(options: {
  preferred: LexiconLanguage
  q: string
  limit?: number
}): Promise<CrossLanguageSearch> {
  const q = cleanLexiconQuery(options.q)
  const limit = Math.min(Math.max(options.limit ?? 40, 1), 80)
  const candidates = candidateSearchLanguages(options.preferred, q)
  // Latin is the one expensive read. It joins the parallel batch when the
  // reader selected it, and otherwise waits until every Strong's language has
  // missed. That is the difference between ~0.5 s for a query the selected
  // language answers and ~1.9 s for the Laudem case (measured 2026-12-05).
  const latinDeferred = options.preferred !== 'latin' && candidates.includes('latin')
  const languages = latinDeferred ? candidates.filter((language) => language !== 'latin') : candidates

  const results = await Promise.all(
    languages.map((language) =>
      searchLexiconCatalog({
        language,
        q,
        limit: language === options.preferred ? limit : OTHER_LANGUAGE_LIMIT,
      }),
    ),
  )

  const groups: LexiconSearchGroup[] = []
  const failed: LexiconLanguage[] = []
  let firstError: string | undefined
  languages.forEach((language, index) => {
    const result = results[index]
    if (result.error) {
      failed.push(language)
      firstError ??= result.error
    }
    groups.push({ language, words: result.error ? [] : result.words })
  })

  if (latinDeferred && groups.every((group) => group.words.length === 0)) {
    const latin = await searchLexiconCatalog({ language: 'latin', q, limit: OTHER_LANGUAGE_LIMIT })
    if (latin.error) {
      failed.push('latin')
      firstError ??= latin.error
    } else {
      groups.push({ language: 'latin', words: latin.words })
    }
  }

  return {
    groups,
    searched: groups.map((group) => group.language),
    failed,
    crossLanguage: groups.some(
      (group) => group.language !== options.preferred && group.words.length > 0,
    ),
    otherLimit: OTHER_LANGUAGE_LIMIT,
    error: failed.length === groups.length ? firstError : undefined,
  }
}
