import 'dotenv/config'
import fetch from 'node-fetch'

const GENESIS_VERSE_COUNTS = [
  31, 25, 24, 26, 32, 22, 24, 22, 29, 32,
  32, 20, 18, 24, 21, 16, 27, 33, 38, 18,
  34, 24, 20, 67, 34, 35, 46, 22, 35, 43,
  55, 32, 20, 31, 29, 43, 36, 30, 23, 23,
  57, 38, 34, 34, 28, 34, 31, 22, 33, 26,
]

const baseUrl = process.env.SEED_BASE_URL || 'http://localhost:3000'
const delayMs = Number(process.env.SEED_REQUEST_DELAY_MS ?? '250')

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function seedGenesis() {
  console.log('🚀 Seeding Genesis via /api/translation/ai')
  console.log(`   ➤ Base URL: ${baseUrl}`)
  console.log(`   ➤ Delay between requests: ${delayMs} ms`)

  for (let chapter = 1; chapter <= GENESIS_VERSE_COUNTS.length; chapter++) {
    const verses = GENESIS_VERSE_COUNTS[chapter - 1]
    console.log(`📖 Genesis ${chapter} (${verses} verses)`)

    for (let verse = 1; verse <= verses; verse++) {
      const reference = `Genesis ${chapter}:${verse}`
      try {
        const response = await fetch(`${baseUrl}/api/translation/ai`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            passage: reference,
            sourceLanguage: 'hebrew',
            translationStyle: 'theological',
            mode: 'auto',
            context: { uiLanguage: 'en' },
          }),
        })

        if (!response.ok) {
          const errorPayload = await response.text()
          console.warn(`   ⚠️  ${reference} -> ${response.status} ${response.statusText}: ${errorPayload}`)
        } else {
          console.log(`   ✅ ${reference}`)
        }
      } catch (error: any) {
        console.error(`   ❌ ${reference} failed:`, error?.message || error)
      }

      if (delayMs > 0) {
        await sleep(delayMs)
      }
    }
  }

  console.log('✨ Genesis seeding run complete.')
}

seedGenesis().catch((error) => {
  console.error('🔥 Genesis seeding crashed:', error)
  process.exit(1)
})

