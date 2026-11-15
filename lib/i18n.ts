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
 * - `zh-TW`, `zh-HK`, `zh-MO`, `zh-Hant` are Traditional (`zh-Hant`);
 * - `zh-CN`, `zh-SG`, `zh-Hans`, plain `zh` are Simplified (`zh`).
 *
 * This is the one place that decision is made, so a Taiwanese visitor cannot
 * land on Simplified glyphs, and an existing Simplified user cannot be silently
 * moved to Traditional.
 */
const LOCALE_ALIASES: Record<string, SupportedLocale> = {
  en: 'en',
  es: 'es',
  fr: 'fr',
  zh: 'zh',
  'zh-hans': 'zh',
  'zh-cn': 'zh',
  'zh-sg': 'zh',
  'zh-hant': 'zh-Hant',
  'zh-tw': 'zh-Hant',
  'zh-hk': 'zh-Hant',
  'zh-mo': 'zh-Hant',
}

/** Canonical locale for any tag this app understands, or null. */
export function normalizeLocale(locale: string | null | undefined): SupportedLocale | null {
  if (!locale) return null
  const normalized = locale.trim().toLowerCase()
  return LOCALE_ALIASES[normalized] ?? null
}

export function isSupportedLocale(locale: string | null | undefined): locale is SupportedLocale {
  return normalizeLocale(locale) !== null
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
