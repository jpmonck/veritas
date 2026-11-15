/**
 * The user languages the translate surface can render, and the published
 * edition each one has.
 *
 * This is NOT a second edition list. Every target names an edition code from
 * `BIBLE_EDITIONS`; `editionForTarget` resolves it and asserts it is served. The
 * language itself is the BCP-47 tag used on the text element, so `zh-Hant` and
 * `zh-Hans` are distinct values and are never collapsed into `zh`.
 *
 * All five targets have a real public-domain edition (verified 2026-11-15):
 *
 *   en        WEB        World English Bible (2000)
 *   zh-Hant   CUVT       新標點和合本 (1919)
 *   zh-Hans   CUVS       新标点和合本 (1919)
 *   fr        LSG        Louis Segond 1910
 *   es        RV1909     Reina Valera 1909
 *
 * A machine rendering is therefore a FALLBACK for Latin sources into the
 * languages that have no Vulgate-based edition, not the primary path.
 */
import { editionForCode, type BibleEdition } from './versions'

export const TRANSLATE_TARGET_LANGUAGES = ['en', 'zh-Hant', 'zh-Hans', 'fr', 'es'] as const

export type TranslateTargetLanguage = (typeof TRANSLATE_TARGET_LANGUAGES)[number]

export interface TranslateTarget {
  language: TranslateTargetLanguage
  /** The language's own name, as a reader expects to see it in a picker. */
  nativeLabel: string
  englishLabel: string
  /** Canonical code from `BIBLE_EDITIONS`, or null when no edition exists. */
  editionCode: string | null
  /**
   * The target's Vulgate-based edition, when one exists.
   *
   * Only the Douay-Rheims qualifies: it is translated from the Latin, so it is
   * a PUBLISHED rendering of a Latin source. The WEB/CUV/Segond/Valera are
   * translated from the original languages and must never be presented as
   * translations of the Vulgate.
   */
  vulgateEditionCode?: string
}

export const TRANSLATE_TARGETS: readonly TranslateTarget[] = [
  {
    language: 'en',
    nativeLabel: 'English',
    englishLabel: 'English',
    editionCode: 'WEB',
    vulgateEditionCode: 'DRA',
  },
  {
    language: 'zh-Hant',
    nativeLabel: '繁體中文',
    englishLabel: 'Traditional Chinese',
    editionCode: 'CUVT',
  },
  {
    language: 'zh-Hans',
    nativeLabel: '简体中文',
    englishLabel: 'Simplified Chinese',
    editionCode: 'CUVS',
  },
  {
    language: 'fr',
    nativeLabel: 'Français',
    englishLabel: 'French',
    editionCode: 'LSG',
  },
  {
    language: 'es',
    nativeLabel: 'Español',
    englishLabel: 'Spanish',
    editionCode: 'RV1909',
  },
] as const

/**
 * Canonicalise a user-supplied target tag.
 *
 * Case-insensitive, and `zh` is accepted as Simplified because that is what the
 * existing UI locale calls it. `zh-TW`/`zh-HK` are Traditional by their own
 * region subtag; treating them as Simplified would be a silent language
 * substitution. `zh-Hans`/`zh-CN` are Simplified.
 */
export function normalizeTargetLanguage(
  value: string | null | undefined,
): TranslateTargetLanguage | null {
  const raw = (value ?? '').trim().toLowerCase()
  if (!raw) return null
  if (raw === 'en' || raw.startsWith('en-')) return 'en'
  if (raw === 'fr' || raw.startsWith('fr-')) return 'fr'
  if (raw === 'es' || raw.startsWith('es-')) return 'es'
  if (raw === 'zh-hant' || raw === 'zh-tw' || raw === 'zh-hk' || raw === 'zh-mo') return 'zh-Hant'
  if (raw === 'zh' || raw === 'zh-hans' || raw === 'zh-cn' || raw === 'zh-sg') return 'zh-Hans'
  return null
}

export function translationTarget(language: string | null | undefined): TranslateTarget | null {
  const normalized = normalizeTargetLanguage(language)
  if (!normalized) return null
  return TRANSLATE_TARGETS.find((target) => target.language === normalized) ?? null
}

/** The edition that serves this target, resolved from the edition table. */
export function editionForTarget(
  language: string | null | undefined,
): BibleEdition | null {
  const target = translationTarget(language)
  if (!target?.editionCode) return null
  return editionForCode(target.editionCode)
}

/** The target whose default edition is this code, or null. */
export function targetForEditionCode(code: string | null | undefined): TranslateTarget | null {
  const edition = editionForCode(code)
  if (!edition) return null
  return (
    TRANSLATE_TARGETS.find((target) => target.editionCode === edition.code) ?? null
  )
}

export type TranslateSourceLanguage =
  | 'hebrew'
  | 'aramaic'
  | 'greek'
  | 'mixed'
  | 'unknown'
  | 'latin'

const SOURCE_LABELS: Record<TranslateSourceLanguage, string> = {
  hebrew: 'Biblical Hebrew',
  aramaic: 'Biblical Aramaic',
  greek: 'Koine Greek',
  mixed: 'Hebrew and Aramaic',
  unknown: 'Unclassified',
  latin: 'Latin (Clementine Vulgate)',
}

export function sourceLanguageLabel(language: TranslateSourceLanguage): string {
  return SOURCE_LABELS[language]
}

/**
 * A source language may only be one the stored data supports.
 *
 * Hebrew, Aramaic and Greek come from the occurrence corpora and are decided
 * per token (`lib/bible/token-language.ts`) or by corpus table for Greek. Latin
 * is not an original-language corpus at all: it is the Clementine Vulgate, a
 * translation, and the caller must opt into it explicitly. Nothing here lets a
 * caller declare, say, `greek` for a Hebrew verse.
 */
export function detectSourceLanguage(
  stored: 'hebrew' | 'aramaic' | 'greek' | 'mixed' | 'unknown',
  options: { latin?: boolean } = {},
): TranslateSourceLanguage {
  if (options.latin) return 'latin'
  return stored
}
