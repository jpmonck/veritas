import 'dotenv/config'

type SourceLanguage = 'greek' | 'hebrew' | 'aramaic'
type TranslationMode = 'auto' | 'lexicon'

interface SeedTask {
  passage: string
  sourceLanguage: SourceLanguage
}

const DEFAULT_API_URL = 'http://localhost:3000/api/translation/ai'
const DEFAULT_UI_LANGUAGES = ['en', 'es', 'fr', 'zh']
const DEFAULT_TRANSLATION_STYLES = ['theological']

const HOT_PASSAGES: SeedTask[] = [
  { passage: 'John 1:1', sourceLanguage: 'greek' },
  { passage: 'John 1:14', sourceLanguage: 'greek' },
  { passage: 'Romans 8:1', sourceLanguage: 'greek' },
  { passage: 'Genesis 1:1', sourceLanguage: 'hebrew' },
  { passage: 'Psalm 23:1', sourceLanguage: 'hebrew' },
  { passage: 'Isaiah 53:5', sourceLanguage: 'hebrew' },
  { passage: 'Daniel 7:13', sourceLanguage: 'aramaic' },
]

function parseEnvList(value: string | undefined, fallback: string[]): string[] {
  if (!value) return fallback
  return value
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
}

async function seedHotPassages() {
  const apiUrl = process.env.SEED_AIV_API_URL || DEFAULT_API_URL
  const uiLanguages = parseEnvList(process.env.SEED_UI_LANGUAGES, DEFAULT_UI_LANGUAGES)
  const translationStyles = parseEnvList(process.env.SEED_TRANSLATION_STYLES, DEFAULT_TRANSLATION_STYLES)
  const mode = (process.env.SEED_TRANSLATION_MODE as TranslationMode) || 'auto'

  console.log('🚀 Seeding hot passages into cached_translations...')
  console.log(`   ➤ API URL: ${apiUrl}`)
  console.log(`   ➤ UI languages: ${uiLanguages.join(', ')}`)
  console.log(`   ➤ Translation styles: ${translationStyles.join(', ')}`)
  console.log(`   ➤ Mode: ${mode}`)

  for (const task of HOT_PASSAGES) {
    for (const uiLanguage of uiLanguages) {
      for (const translationStyle of translationStyles) {
        const payload = {
          passage: task.passage,
          sourceLanguage: task.sourceLanguage,
          translationStyle,
          mode,
          context: {
            uiLanguage,
          },
        }

        try {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          })

          if (!response.ok) {
            const errorText = await response.text()
            console.error(`❌ Failed: ${task.passage} (${task.sourceLanguage} → ${uiLanguage}, ${translationStyle}) - ${response.status} ${response.statusText}`)
            console.error(errorText)
            continue
          }

          const data = await response.json()
          const cachedFlag = data.cached ? 'cached-hit' : 'fresh'
          console.log(`✅ Seeded ${task.passage} [${task.sourceLanguage} → ${uiLanguage}, ${translationStyle}] (${cachedFlag})`)
        } catch (error) {
          console.error(`❌ Error seeding ${task.passage} (${task.sourceLanguage} → ${uiLanguage}, ${translationStyle})`, error)
        }
      }
    }
  }

  console.log('✨ Seeding complete.')
}

seedHotPassages().catch((error) => {
  console.error('Unhandled error during seeding', error)
  process.exit(1)
})

