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

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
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
    return (key: string, defaultText?: string) => messages[key] ?? defaultText ?? key
  }, [messages])

  const value: I18nContextType = useMemo(() => ({ locale, t, setLocale }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n()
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
      aria-label="Select language"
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


