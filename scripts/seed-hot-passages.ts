import 'dotenv/config'
import { seedHotPassages, TranslationMode } from '@/lib/services/hot-passage-seeder'

const DEFAULT_API_URL = 'http://localhost:3000/api/translation/ai'

function parseEnvList(value: string | undefined): string[] | undefined {
  if (!value) return undefined
  return value
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
}

async function run() {
  const apiUrl = process.env.SEED_AIV_API_URL || DEFAULT_API_URL
  const uiLanguages = parseEnvList(process.env.SEED_UI_LANGUAGES)
  const translationStyles = parseEnvList(process.env.SEED_TRANSLATION_STYLES)
  const mode = (process.env.SEED_TRANSLATION_MODE as TranslationMode) || 'auto'

  console.log('🚀 Seeding hot passages into cached_translations...')
  console.log(`   ➤ API URL: ${apiUrl}`)
  console.log(
    `   ➤ UI languages: ${uiLanguages && uiLanguages.length > 0 ? uiLanguages.join(', ') : 'default'}`,
  )
  console.log(
    `   ➤ Translation styles: ${
      translationStyles && translationStyles.length > 0 ? translationStyles.join(', ') : 'default'
    }`,
  )
  console.log(`   ➤ Mode: ${mode}`)

  const { results } = await seedHotPassages({
    apiUrl,
    uiLanguages,
    translationStyles,
    mode,
  })

  let failures = 0
  results.forEach((result) => {
    if (result.ok) {
      const cachedFlag = result.cached ? 'cached-hit' : 'fresh'
      console.log(
        `✅ ${result.passage} [${result.sourceLanguage} → ${result.uiLanguage}, ${result.translationStyle}] (${cachedFlag})`,
      )
    } else {
      failures++
      console.error(
        `❌ ${result.passage} [${result.sourceLanguage} → ${result.uiLanguage}, ${result.translationStyle}]`,
        result.error || result.status,
      )
    }
  })

  console.log(
    `✨ Seeding complete. ${results.length - failures} succeeded, ${failures} failed.`,
  )

  if (failures > 0) {
    process.exitCode = 1
  }
}

run().catch((error) => {
  console.error('Unhandled error during seeding', error)
  process.exit(1)
})

