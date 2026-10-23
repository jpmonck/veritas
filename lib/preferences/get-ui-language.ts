import { headers, cookies } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { isSupportedLocale, type SupportedLocale } from '@/lib/i18n'

const DEFAULT_LANGUAGE: SupportedLocale = 'en'

function normalize(language: string | null | undefined): SupportedLocale {
  if (!language) return DEFAULT_LANGUAGE
  const candidate = language.trim().toLowerCase()
  return isSupportedLocale(candidate) ? candidate : DEFAULT_LANGUAGE
}

async function detectFromHeaders(): Promise<SupportedLocale> {
  // Next.js 16 made `cookies()` and `headers()` asynchronous. They are awaited
  // unconditionally: the old "maybe a promise" probe left the values typed as a
  // union and silently accepted a Promise where a store was expected.
  const cookieStore = await cookies()
  const cookieLocale = cookieStore.get('locale')?.value
  if (cookieLocale && isSupportedLocale(cookieLocale)) {
    return cookieLocale
  }

  const headersList = await headers()
  const headerLocale = headersList.get('accept-language')

  if (headerLocale) {
    const first = headerLocale.split(',')[0]?.split('-')[0]
    if (first && isSupportedLocale(first.toLowerCase())) {
      return first.toLowerCase() as SupportedLocale
    }
  }

  return DEFAULT_LANGUAGE
}

export async function getServerPreferredUiLanguage(): Promise<SupportedLocale> {
  const fallback = await detectFromHeaders()

  try {
    const supabase = await createServerSupabaseClient()
    if (!supabase) {
      return fallback
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return fallback
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('preferred_ui_language')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      return fallback
    }

    return normalize(data?.preferred_ui_language)
  } catch {
    return fallback
  }
}
