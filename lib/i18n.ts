export const SUPPORTED_LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
export type SupportedLocale = typeof SUPPORTED_LOCALES[number]

/**
 * Canonical UI locales.
 *
 * `zh` is the EXISTING Simplified Chinese locale. It is not renamed and not
 * repurposed: every stored preference, cookie and `accept-language` value that
 * said `zh` keeps resolving to the same strings it always did. `zh-Hant` is a
 * separate locale added beside it.
 *
 * Region and script subtags are folded deliberately:
 * - `zh-TW`, `zh-HK`, `zh-MO` and any `zh-Hant*` are Traditional (`zh-Hant`);
 * - `zh-CN`, `zh-SG`, `zh-MY`, any `zh-Hans*` and plain `zh` are Simplified
 *   (`zh`).
 *
 * The fold is on the whole tag, never a substring: `zh-Hant` must not become
 * `zh`, because `zh` is the Simplified key in every cache that uses it.
 *
 * This is the one place that decision is made, so a Taiwanese visitor cannot
 * land on Simplified glyphs, and an existing Simplified user cannot be silently
 * moved to Traditional.
 */
const PRIMARY_LOCALES: Record<string, SupportedLocale> = {
  en: 'en',
  es: 'es',
  fr: 'fr',
  zh: 'zh',
}

/** Regions whose Chinese is written in Traditional characters. */
const TRADITIONAL_CHINESE_REGIONS = new Set(['tw', 'hk', 'mo'])
/** Regions whose Chinese is written in Simplified characters. */
const SIMPLIFIED_CHINESE_REGIONS = new Set(['cn', 'sg', 'my'])

/**
 * Canonical locale for any tag this app understands, or null.
 *
 * Total over arbitrary input: junk, empty, mixed case and extra subtags never
 * throw and never return `undefined`. A tag is split rather than truncated, so
 * no suffix can silently move a reader to the other Chinese script.
 *
 * For Chinese the decision is made in a fixed order, which is the whole reason
 * this is one function:
 *
 *   1. an explicit script subtag wins — `zh-Hant*` is Traditional, `zh-Hans*`
 *      is Simplified, even when a region contradicts it;
 *   2. otherwise a known region decides — `TW`, `HK`, `MO` are Traditional;
 *      `CN`, `SG`, `MY` are Simplified;
 *   3. otherwise the tag names no script and the `zh` default applies, which is
 *      Simplified. That is the same rule that makes bare `zh` Simplified, not a
 *      guess at a different script.
 */
export function normalizeLocale(locale: string | null | undefined): SupportedLocale | null {
  if (typeof locale !== 'string' || !locale) return null
  const normalized = locale.trim().toLowerCase()
  if (!normalized) return null
  const [primary, ...subtags] = normalized.split('-')
  const folded = primary ? PRIMARY_LOCALES[primary] : undefined
  if (!folded) return null
  // `en`, `es` and `fr` carry no script distinction, so any trailing subtag is
  // irrelevant and the primary wins (`fr-CA` is `fr`).
  if (folded !== 'zh') return folded

  for (const subtag of subtags) {
    if (subtag === 'hant') return 'zh-Hant'
    if (subtag === 'hans') return 'zh'
  }
  for (const subtag of subtags) {
    if (TRADITIONAL_CHINESE_REGIONS.has(subtag)) return 'zh-Hant'
    if (SIMPLIFIED_CHINESE_REGIONS.has(subtag)) return 'zh'
  }
  return 'zh'
}

export function isSupportedLocale(locale: string | null | undefined): locale is SupportedLocale {
  return normalizeLocale(locale) !== null
}

/**
 * The locale an unknown tag falls back to. English, because it is the site's
 * source language and it cannot be mistaken for the *other* Chinese script:
 * an unrecognised tag becomes English, never Traditional for a Simplified
 * reader or the reverse.
 */
export const DEFAULT_CACHE_LOCALE: SupportedLocale = 'en'

/**
 * The locale a cache row is filed under.
 *
 * Total, unlike `normalizeLocale`: a cache dimension needs one key, so an
 * unknown tag resolves to `DEFAULT_CACHE_LOCALE` instead of `null`. It delegates
 * the actual decision, so `zh-Hant` and `zh` stay distinct and no caller can
 * reintroduce the truncation that made them collide.
 */
export function localeForCacheKey(locale: string | null | undefined): SupportedLocale {
  return normalizeLocale(locale) ?? DEFAULT_CACHE_LOCALE
}

/** The locale's own BCP-47 tag, used on `<html lang>`. */
export function localeHtmlLang(locale: SupportedLocale): string {
  return locale
}

export type TranslationNamespace =
  | 'common'
  | 'home'
  | 'search'
  | 'components'
  | 'editions'
  | 'translate'
  | 'docs'
  // The canon's display names, one key per book, plus the two testament
  // headings. It is a namespace of its own because it is a closed list of
  // data-shaped strings: 66 keys that every locale must carry exactly, and
  // that no chrome key should ever shadow.
  | 'books'
  // The site footer: the tagline, the two link columns and the feature chips
  // with their explanations. Kept out of `components` because it renders on
  // every route, so its keys are the site's, not one component's.
  | 'footer'

export async function loadMessages(
  locale: SupportedLocale,
  namespace: TranslationNamespace = 'common'
): Promise<Record<string, string>> {
  const localeMap = {
    en: () => import(`../locales/en/${namespace}.json`),
    es: () => import(`../locales/es/${namespace}.json`),
    fr: () => import(`../locales/fr/${namespace}.json`),
    zh: () => import(`../locales/zh/${namespace}.json`),
    'zh-Hant': () => import(`../locales/zh-Hant/${namespace}.json`),
  }

  try {
    const loader = localeMap[locale] ?? localeMap.en
    const translationModule = await loader()
    return translationModule.default
  } catch {
    // Fallback to English if translation file doesn't exist
    if (locale !== 'en') {
      try {
        const fallbackModule = await localeMap.en()
        return fallbackModule.default
      } catch {
        return {}
      }
    }
    return {}
  }
}

export async function loadAllMessages(locale: SupportedLocale): Promise<Record<string, string>> {
  const namespaces: TranslationNamespace[] = [
    'common',
    'home',
    'search',
    'components',
    'editions',
    'translate',
    'books',
    'footer',
  ]
  const allMessages: Record<string, string> = {}

  for (const namespace of namespaces) {
    try {
      const messages = await loadMessages(locale, namespace)
      Object.assign(allMessages, messages)
    } catch {
      // Continue if namespace doesn't exist
    }
  }

  return allMessages
}

export function detectLocaleFromCookie(): SupportedLocale {
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(?:^|; )locale=([^;]+)/)
    const normalized = match ? normalizeLocale(decodeURIComponent(match[1])) : null
    if (normalized) {
      return normalized
    }
  }
  return 'en'
}
