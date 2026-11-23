'use client'

import React, { createContext, useContext, useMemo, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { detectLocaleFromCookie, loadAllMessages, SUPPORTED_LOCALES, type SupportedLocale } from '@/lib/i18n'

type Messages = Record<string, string>

type I18nContextType = {
  locale: SupportedLocale
  t: (key: string, defaultText?: string) => string
  setLocale: (locale: SupportedLocale) => void
}

const I18nContext = createContext<I18nContextType | null>(null)

/**
 * Resolve one catalogue key.
 *
 * Order: the locale's string, then the call site's English source, then the
 * key. The last resort is deliberately the key rather than `undefined`: a raw
 * key is a visible defect a screenshot can catch, while `undefined` renders as
 * nothing and hides the gap. `tests/i18n/catalogue-guard.test.ts` makes the
 * last resort unreachable for every key the code references.
 */
export function translateMessage(
  messages: Record<string, string>,
  key: string,
  defaultText?: string,
): string {
  return messages[key] ?? defaultText ?? key
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

/**
 * The catalogue, or an English-only stand-in when there is no provider.
 *
 * Presentational pieces that also render outside the app tree — a badge in a
 * unit test, a card in a printable proof — must not throw for want of a
 * context. Every call site still passes a fallback, so the stand-in renders the
 * same English copy the catalogue's `en` entries carry.
 */
export function useOptionalI18n(): I18nContextType {
  const ctx = useContext(I18nContext)
  return (
    ctx ?? {
      locale: 'en',
      t: (key: string, defaultText?: string) => defaultText ?? key,
      setLocale: () => {},
    }
  )
}

interface I18nProviderProps {
  children: React.ReactNode
  initialLocale?: SupportedLocale
}

export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<SupportedLocale>(initialLocale ?? 'en')
  const [messages, setMessages] = useState<Messages>({})

  useEffect(() => {
    if (!initialLocale) {
      const detected = detectLocaleFromCookie()
      setLocaleState(detected)
    }
  }, [initialLocale])

  useEffect(() => {
    loadAllMessages(locale).then(setMessages).catch(() => setMessages({}))
  }, [locale])

  const setLocale = (next: SupportedLocale) => {
    document.cookie = `locale=${encodeURIComponent(next)}; path=/; max-age=31536000`
    // The document language is what makes the browser pick Traditional glyph
    // forms instead of Japanese ones for shared Han codepoints.
    document.documentElement.lang = next
    setLocaleState(next)
  }

  const t = useMemo(() => {
    return (key: string, defaultText?: string) => translateMessage(messages, key, defaultText)
  }, [messages])

  const value: I18nContextType = useMemo(() => ({ locale, t, setLocale }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()
  const router = useRouter()
  return (
    <select
      className={className ?? 'border rounded px-2 py-1 text-sm'}
      value={locale}
      onChange={(event) => {
        setLocale(event.target.value as SupportedLocale)
        // Server components (the translate page among them) read the locale from
        // the cookie. Without a refresh the client switches language while the
        // server-rendered half of the page keeps its old strings.
        router.refresh()
      }}
      aria-label={t('nav.selectLanguage', 'Select language')}
    >
      {SUPPORTED_LOCALES.map((loc) => {
        const labels: Record<SupportedLocale, string> = {
          en: 'English',
          es: 'Español',
          fr: 'Français',
          zh: '简体中文',
          'zh-Hant': '繁體中文',
        }
        return (
          <option key={loc} value={loc}>
            {labels[loc]}
          </option>
        )
      })}
    </select>
  )
}


