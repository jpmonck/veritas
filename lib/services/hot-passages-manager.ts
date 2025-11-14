import { createClient } from '@supabase/supabase-js'
import { HOT_PASSAGES, HotPassage } from '@/lib/constants/hot-passages'
import { seedHotPassages } from '@/lib/services/hot-passage-seeder'
import type { TranslationMode } from '@/lib/services/hot-passage-seeder'
import { logger } from '@/lib/logger'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase credentials are not configured for hot passage manager.')
}

const DEFAULT_UI_LANGUAGES = (process.env.HOT_PASSAGE_UI_LANGUAGES || 'en')
  .split(',')
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean)

const DEFAULT_TRANSLATION_STYLES = (process.env.HOT_PASSAGE_TRANSLATION_STYLES || 'theological')
  .split(',')
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean)

const DEFAULT_TRANSLATION_MODE = (process.env.HOT_PASSAGE_TRANSLATION_MODE as TranslationMode) || 'auto'

const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey)

function canonicalKey(passage: string, language: string) {
  return `${passage.toLowerCase()}|${language.toLowerCase()}`
}

export async function ensureHotPassagesWarm(options: { baseUrl: string }): Promise<void> {
  const uiLanguages = DEFAULT_UI_LANGUAGES.length > 0 ? DEFAULT_UI_LANGUAGES : ['en']
  const translationStyles =
    DEFAULT_TRANSLATION_STYLES.length > 0 ? DEFAULT_TRANSLATION_STYLES : ['theological']
  const mode = DEFAULT_TRANSLATION_MODE

  const references = HOT_PASSAGES.map((item) => item.passage)

  const { data, error } = await adminClient
    .from('cached_translations')
    .select('reference, source_language')
    .eq('ui_language', uiLanguages[0])
    .eq('translation_style', translationStyles[0])
    .eq('generation_mode', mode)
    .in('reference', references)

  if (error) {
    logger.warn('Failed to inspect cached translations for hot passages', error)
    return
  }

  const seededKeys = new Set<string>(
    (data ?? []).map((row: any) => canonicalKey(row.reference, row.source_language)),
  )

  const missing: HotPassage[] = HOT_PASSAGES.filter(
    (entry) => !seededKeys.has(canonicalKey(entry.passage, entry.sourceLanguage)),
  )

  if (missing.length === 0) {
    return
  }

  const apiUrl = `${options.baseUrl}/api/translation/ai`

  try {
    const { results } = await seedHotPassages({
      apiUrl,
      passages: missing,
      uiLanguages,
      translationStyles,
      mode,
    })

    const failures = results.filter((result) => !result.ok)
    if (failures.length > 0) {
      logger.warn('Hot passage warming encountered failures', { failures })
    }
  } catch (error) {
    logger.warn('Hot passage warming failed', error)
  }
}

