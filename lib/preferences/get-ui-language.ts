import { headers, cookies } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { normalizeLocale, type SupportedLocale } from '@/lib/i18n'

const DEFAULT_LANGUAGE: SupportedLocale = 'en'

function normalize(language: string | null | undefined): SupportedLocale {
  return normalizeLocale(language) ?? DEFAULT_LANGUAGE
}

/**
 * The first `accept-language` tag this app understands.
 *
 * The tag is normalized whole, not truncated at the first hyphen: truncating
 * `zh-TW` to `zh` would hand a Taiwanese visitor the Simplified locale. The
 * alias table in `lib/i18n.ts` owns the script/region decision.
 */
function fromAcceptLanguage(header: string): SupportedLocale | null {
  const tags = header
    .split(',')
    .map((part) => part.split(';')[0]?.trim())
    .filter((tag): tag is string => Boolean(tag))
  for (const tag of tags) {
    const normalized = normalizeLocale(tag)
    if (normalized) return normalized
  }
  return null
}

async function detectFromHeaders(): Promise<SupportedLocale> {
  // Next.js 16 made `cookies()` and `headers()` asynchronous. They are awaited
  // unconditionally: the old "maybe a promise" probe left the values typed as a
  // union and silently accepted a Promise where a store was expected.
  const cookieStore = await cookies()
  const cookieLocale = cookieStore.get('locale')?.value
  const fromCookie = normalizeLocale(cookieLocale)
  if (fromCookie) {
    return fromCookie
  }

  const headersList = await headers()
  const headerLocale = headersList.get('accept-language')

  if (headerLocale) {
    const detected = fromAcceptLanguage(headerLocale)
    if (detected) return detected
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
