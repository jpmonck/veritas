/**
 * The edition a reader is given before they choose one.
 *
 * Four published, public-domain, chapter-cost editions were already served for
 * a non-English interface — `CUVT` (Traditional), `CUVS` (Simplified), `LSG`
 * (French) and `RV1909` (Spanish) — but the reader's default edition was not
 * derived from anything. A French reader with a French interface landed on an
 * English edition and had to find the picker. That is the whole gap this
 * module closes; it is a default, never a lock.
 *
 * The preference order, highest first:
 *
 *   1. an explicit choice in the address bar — `?translation=`, and its
 *      `?version=` alias, which the edition API (`/api/bible/verse`,
 *      `/api/bible/chapter-unit`) already uses for the same thing;
 *   2. the reader's persisted choice — which IS that parameter. The reader
 *      rewrites `?translation=` on every pick (`changeTranslation` in
 *      `components/bible-reader.tsx`) and the server reads it back through
 *      `initialTranslation`, so there is no second store here to fall out of
 *      sync with the URL. This module deliberately does not invent one;
 *   3. the locale's own edition, from `PREFERRED_EDITION_BY_LOCALE`;
 *   4. `FALLBACK_EDITION` (ESV), the behaviour before this module existed.
 *
 * Layers 1 and 2 are the same physical record, which is why the resolver takes
 * one explicit value and not two. What matters is the invariant: a URL that
 * names an edition is an explicit choice and no locale may override it. A
 * reader who picked WEB in a French interface and then switched the interface
 * to Spanish keeps WEB — the alternative would silently move them to a
 * different text than the one they asked for.
 *
 * English is deliberately NOT mapped. English readers already have a default
 * and this feature has no business changing it; `preferredEditionForLocale`
 * answers `null` for `en` so the caller keeps whatever it did before.
 *
 * Every mapped code is checked against `versions.ts` on the way out, never
 * trusted. An edition that a later change marks unserved, key-gated or
 * machine-generated stops being a default rather than becoming a broken one:
 * the answer falls back to "no preference", not to a different text.
 */
import { normalizeLocale, type SupportedLocale } from '@/lib/i18n'
import { editionForCode, type BibleEdition, type BibleEditionCode } from './versions'
import type { UnservedEditions } from './edition-availability'

/** What the reader serves when neither the URL nor the locale names an edition. */
export const FALLBACK_EDITION: BibleEditionCode = 'ESV'

/**
 * Query parameters that name an edition explicitly. `translation` is this
 * reader's own spelling and wins when both are present; `version` is the
 * spelling the edition API uses, accepted so a hand-built link to the reader
 * that follows the API's convention is not silently ignored.
 */
export const EXPLICIT_EDITION_PARAMS = ['translation', 'version'] as const

/**
 * The published edition each UI locale is entitled to, or `null` for "leave
 * the existing default alone".
 *
 * The key type is the locale union, so adding a locale to `SUPPORTED_LOCALES`
 * fails to compile until someone decides what it reads — a new locale cannot
 * silently inherit English.
 *
 * The two Chinese entries are script choices, not synonyms. `zh` is the
 * existing Simplified locale and `zh-Hant` the Traditional one; Han characters
 * are unified, so serving the wrong script is a wrong text, not a cosmetic
 * difference. `normalizeLocale` folds region subtags (`zh-TW`, `zh-HK` are
 * Traditional; `zh-CN`, `zh-SG` are Simplified), which is the one place that
 * decision is made.
 */
export const PREFERRED_EDITION_BY_LOCALE = {
  en: null,
  es: 'RV1909',
  fr: 'LSG',
  zh: 'CUVS',
  'zh-Hant': 'CUVT',
} as const satisfies Record<SupportedLocale, BibleEditionCode | null>

/** Where the served edition came from. */
export type EditionSource =
  /** An explicit `?translation=`/`?version=` — the reader's persisted choice. */
  | 'url'
  /** Derived from the interface locale; a default, not a choice. */
  | 'locale'
  /** Neither: the pre-existing English default. */
  | 'fallback'

/**
 * Whether an edition may stand in as a locale default.
 *
 * Three separate refusals, because each one is a different way to ship a
 * broken default: an edition with no text of its own (`served: false`, reads
 * another edition), one that answers 503 without a provider key
 * (`hardRequiresKey`), and one whose text is model output (`aiGenerated`).
 * A locale default must be a published edition that loads without
 * configuration.
 */
export function isLocaleDefaultEligible(edition: BibleEdition | null | undefined): boolean {
  if (!edition) return false
  if (!edition.served) return false
  if (edition.hardRequiresKey) return false
  if (edition.aiGenerated) return false
  if (edition.unavailable) return false
  return true
}

/**
 * The edition this locale should open with, or `null` when it has none.
 *
 * `unserved` is the request-time answer from `editionUnavailabilityForEnv`. A
 * mapped edition that this deployment cannot serve is not a preference: the
 * answer is `null`, and the caller keeps its existing default.
 */
export function preferredEditionForLocale(
  locale: string | null | undefined,
  unserved: UnservedEditions = {},
): BibleEditionCode | null {
  const canonical = normalizeLocale(locale)
  if (!canonical) return null
  const code = PREFERRED_EDITION_BY_LOCALE[canonical]
  if (!code) return null
  const edition = editionForCode(code)
  if (!isLocaleDefaultEligible(edition) || !edition) return null
  if (unserved[edition.code]) return null
  return edition.code as BibleEditionCode
}

/**
 * A URL's explicit edition, canonicalised, or `null` when it names none.
 *
 * A code the table knows is returned as the canonical code, so the pre-rename
 * `AISRC` reaches the reader as `AIV`. A code the table does not know is
 * returned as it was written: the reader's own refusal
 * (`editionSelectionProblem`) then names it, which is more useful than a
 * silent fallback to some other text.
 */
export function explicitEditionCode(code: string | null | undefined): string | null {
  const raw = (code ?? '').trim()
  if (!raw) return null
  return editionForCode(raw)?.code ?? raw
}

/**
 * The raw reader query, as the route has already parsed it.
 *
 * A bag of query parameters, not a closed shape: the reader URL also carries
 * `?book=`, `?chapter=` and `?interlinear=`, and the page hands its whole
 * parsed `searchParams` here. Only the two edition spellings are read.
 */
export interface ReaderEditionQuery {
  translation?: string | null
  version?: string | null
  [param: string]: string | null | undefined
}

export interface ReaderEditionRequest {
  /** The reader URL's parameters. An edition here is an explicit choice. */
  params?: ReaderEditionQuery | null
  /** The interface locale, as a cookie or any tag this app understands. */
  locale?: string | null
  /** Editions this deployment cannot serve at request time. */
  unserved?: UnservedEditions
}

export interface ReaderEdition {
  /** The code to serve. */
  code: string
  source: EditionSource
}

/**
 * Resolve the edition for a reader URL.
 *
 * This is the single place the precedence lives. Everything above it — the
 * page, the reader component — only reports what this returned, so a future
 * surface cannot quietly reorder the layers.
 */
export function resolveReaderEdition(input: ReaderEditionRequest = {}): ReaderEdition {
  // In `EXPLICIT_EDITION_PARAMS` order, so `?translation=` wins over the API
  // alias. An empty value makes no claim, so the next spelling is still read.
  for (const param of EXPLICIT_EDITION_PARAMS) {
    const requested = explicitEditionCode(input.params?.[param])
    if (requested) return { code: requested, source: 'url' }
  }

  const localeDefault = preferredEditionForLocale(input.locale, input.unserved)
  if (localeDefault) return { code: localeDefault, source: 'locale' }

  return { code: FALLBACK_EDITION, source: 'fallback' }
}
