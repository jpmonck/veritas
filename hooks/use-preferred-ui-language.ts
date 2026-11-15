'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { logger } from '@/lib/logger'
import { normalizeLocale, type SupportedLocale } from '@/lib/i18n'

const LOCAL_STORAGE_KEY = 'veritas.preferredUiLanguage'
const DEFAULT_LANGUAGE = 'en'

/**
 * The browser's own preference, canonicalised.
 *
 * `navigator.language` can be `zh-TW`, `zh-HK` or `zh-Hans`; truncating at the
 * hyphen (the old behaviour) turned all of them into the Simplified `zh`
 * locale. `normalizeLocale` keeps the script/region decision in one place.
 */
function getNavigatorLanguage(): SupportedLocale {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE
  const lang = navigator.language || navigator.languages?.[0]
  return normalizeLocale(lang) ?? DEFAULT_LANGUAGE
}

export function usePreferredUiLanguage() {
  const { user } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [language, setLanguageState] = useState<SupportedLocale>(DEFAULT_LANGUAGE)
  const [loading, setLoading] = useState<boolean>(true)

  const loadFromLocalStorage = useCallback((): SupportedLocale => {
    if (typeof window === 'undefined') return DEFAULT_LANGUAGE
    const stored = window.localStorage.getItem(LOCAL_STORAGE_KEY)
    // An unknown stored value (an older build, a hand-edited key) falls back to
    // the browser rather than being trusted into a locale that has no strings.
    if (stored) return normalizeLocale(stored) ?? getNavigatorLanguage()
    return getNavigatorLanguage()
  }, [])

  const loadLanguage = useCallback(async () => {
    try {
      if (!user || !supabase) {
        const fallback = loadFromLocalStorage()
        setLanguageState(fallback)
        setLoading(false)
        return fallback
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('preferred_ui_language')
        .eq('user_id', user.id)
        .single()

      if (error) {
        if (error.code !== 'PGRST116') {
          logger.warn('Failed to fetch preferred UI language', error)
        }
        const fallback = loadFromLocalStorage()
        setLanguageState(fallback)
        if (typeof document !== 'undefined') {
          document.cookie = `locale=${encodeURIComponent(fallback)}; path=/; max-age=31536000`
        }
        setLoading(false)
        return fallback
      }

      const nextLang =
        normalizeLocale(data?.preferred_ui_language) ?? loadFromLocalStorage()
      setLanguageState(nextLang)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, nextLang)
        document.cookie = `locale=${encodeURIComponent(nextLang)}; path=/; max-age=31536000`
      }
      setLoading(false)
      return nextLang
    } catch (error) {
      logger.error('Error loading preferred UI language', error)
      const fallback = loadFromLocalStorage()
      setLanguageState(fallback)
      if (typeof document !== 'undefined') {
        document.cookie = `locale=${encodeURIComponent(fallback)}; path=/; max-age=31536000`
      }
      setLoading(false)
      return fallback
    }
  }, [loadFromLocalStorage, supabase, user])

  useEffect(() => {
    loadLanguage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const updateLanguage = useCallback(
    async (nextLanguage: string) => {
      // Canonical, not lower-cased: `zh-Hant` is a script subtag, and writing
      // `zh-hant` to the profile would be a value no reader resolves.
      const normalized: SupportedLocale = normalizeLocale(nextLanguage) ?? DEFAULT_LANGUAGE
      setLanguageState(normalized)

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, normalized)
        document.cookie = `locale=${encodeURIComponent(normalized)}; path=/; max-age=31536000`
      }

      if (!user || !supabase) {
        return
      }

      try {
        const { error } = await supabase
          .from('user_profiles')
          .upsert(
            {
              user_id: user.id,
              preferred_ui_language: normalized,
            },
            { onConflict: 'user_id' }
          )

        if (error) {
          logger.error('Failed to update preferred UI language', error)
        }
      } catch (error) {
        logger.error('Error updating preferred UI language', error)
      }
    },
    [supabase, user]
  )

  return {
    language,
    loading,
    setLanguage: updateLanguage,
    refresh: loadLanguage,
    isPersisted: Boolean(user),
  }
}

