'use client'

import React, { createContext, useContext, useMemo, useState, useEffect } from 'react'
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
  return (
    <select
      className={className ?? 'border rounded px-2 py-1 text-sm'}
      value={locale}
      onChange={(e) => setLocale(e.target.value as SupportedLocale)}
      aria-label="Select language"
    >
      {SUPPORTED_LOCALES.map((loc) => {
        const labels: Record<SupportedLocale, string> = {
          en: 'English',
          es: 'Español',
          fr: 'Français',
          zh: '中文'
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


