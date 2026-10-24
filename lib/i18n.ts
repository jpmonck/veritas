export const SUPPORTED_LOCALES = ['en', 'es', 'fr', 'zh'] as const
export type SupportedLocale = typeof SUPPORTED_LOCALES[number]

export function isSupportedLocale(locale: string | null | undefined): locale is SupportedLocale {
  return !!locale && (SUPPORTED_LOCALES as readonly string[]).includes(locale)
}

export type TranslationNamespace = 'common' | 'home' | 'search' | 'components' | 'docs' | 'word'

export async function loadMessages(
  locale: SupportedLocale,
  namespace: TranslationNamespace = 'common'
): Promise<Record<string, string>> {
  const localeMap = {
    en: () => import(`../locales/en/${namespace}.json`),
    es: () => import(`../locales/es/${namespace}.json`),
    fr: () => import(`../locales/fr/${namespace}.json`),
    zh: () => import(`../locales/zh/${namespace}.json`),
  }

  try {
    const translationModule = await localeMap[locale]?.() ?? localeMap.en()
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
  const namespaces: TranslationNamespace[] = ['common', 'home', 'search', 'components']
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
    if (match && isSupportedLocale(decodeURIComponent(match[1]))) {
      return decodeURIComponent(match[1]) as SupportedLocale
    }
  }
  return 'en'
}


