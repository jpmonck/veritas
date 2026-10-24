import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'
import { aiTranslationService } from '@/lib/services/ai-translation-service'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isPlaceholderVerseText } from '@/lib/bible/verse-text'

type VerseIndex = Record<string, Record<string, number>>
type TranslationStyle = 'theological' | 'literal' | 'dynamic'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error(
    'Missing Supabase connection details. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running the seed script.',
  )
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)
const bibleService = new BibleDataService()

const verseIndexPath =
  process.env.SEED_VERSE_INDEX_PATH || path.resolve(process.cwd(), 'data/bible-verse-index.json')
const allowNetworkFetch = process.env.SEED_ALLOW_NETWORK !== 'false'
const writeVerseIndex = process.env.SEED_WRITE_VERSE_INDEX === 'true'
const verseFetchDelay = Number(process.env.SEED_VERSE_FETCH_DELAY_MS ?? '35')
const uiLanguage = process.env.SEED_UI_LANGUAGE || 'en'
const translationStyle: TranslationStyle =
  (process.env.SEED_TRANSLATION_STYLE as TranslationStyle) || 'theological'
const generationMode = process.env.SEED_GENERATION_MODE || 'seed'

let verseIndex: VerseIndex = {}
let verseIndexDirty = false

if (fs.existsSync(verseIndexPath)) {
  try {
    verseIndex = JSON.parse(fs.readFileSync(verseIndexPath, 'utf-8'))
    console.log(`📖 Loaded verse index from ${verseIndexPath}`)
  } catch (error) {
    console.warn(`⚠️  Failed to parse verse index at ${verseIndexPath}; proceeding without cache.`, error)
  }
} else {
  console.log('ℹ️  No verse index found; will probe verses on-demand.')
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function determineVerseNumbers(book: string, chapter: number): Promise<number[]> {
  const cachedCount = verseIndex[book]?.[chapter]
  if (cachedCount) {
    return Array.from({ length: cachedCount }, (_, idx) => idx + 1)
  }

  if (!allowNetworkFetch) {
    console.warn(
      `   ↳ Skipping ${book} ${chapter} (no verse index entry and network fetch disabled). Provide a verse index or enable SEED_ALLOW_NETWORK.`,
    )
    return []
  }

  const verses: number[] = []
  for (let verse = 1; verse <= 200; verse++) {
    try {
      const reference = `${book} ${chapter}:${verse}`
      const result = await bibleService.getVerse(reference, 'KJV')
      if (result?.text) {
        verses.push(verse)
      } else {
        break
      }
    } catch (error: any) {
      if (verses.length === 0) {
        console.warn(`   ↳ Unable to fetch ${book} ${chapter}:${verse}: ${error?.message ?? error}`)
      }
      break
    }

    if (verseFetchDelay > 0) {
      await sleep(verseFetchDelay)
    }
  }

  if (verses.length > 0) {
    verseIndex[book] = verseIndex[book] || {}
    verseIndex[book][chapter] = verses.length
    verseIndexDirty = true
  }

  return verses
}

function resolveSourceLanguage(testament: 'old' | 'new', book: string): 'hebrew' | 'aramaic' | 'greek' {
  if (testament === 'new') {
    return 'greek'
  }
  const normalized = book.toLowerCase()
  if (normalized.includes('daniel') || normalized.includes('ezra') || normalized.includes('jeremiah')) {
    return 'aramaic'
  }
  return 'hebrew'
}

async function upsertTranslation(reference: string, payload: Awaited<ReturnType<typeof aiTranslationService.translateFromSource>>, sourceLanguage: 'hebrew' | 'aramaic' | 'greek') {
  // The service this script calls is still a mock for most passages: it answers
  // with "Provisional … seed text" / "⟪… placeholder …⟫" instead of a
  // translation. Writing that into `cached_translations` would make the reader
  // serve it as a verse, so refuse the row rather than poison the cache.
  if (
    isPlaceholderVerseText(payload.translatedText) ||
    isPlaceholderVerseText(payload.originalText) ||
    isPlaceholderVerseText(payload.transliteration)
  ) {
    throw new Error('Refusing to seed placeholder text as Scripture')
  }

  const { error } = await supabase
    .from('cached_translations')
    .upsert(
      {
        reference,
        source_language: sourceLanguage,
        ui_language: uiLanguage,
        translation_style: translationStyle,
        generation_mode: generationMode,
        original_text: payload.originalText,
        transliteration: payload.transliteration,
        translation: payload.translatedText,
        insights: payload.theologicalInsights,
        word_studies: payload.wordStudies,
        confidence: payload.confidence,
        metadata: {
          seeded: true,
          seeded_at: new Date().toISOString(),
          grammatical_analysis: payload.grammaticalAnalysis,
          manuscript_notes: payload.manuscriptNotes,
        },
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'reference,source_language,ui_language,translation_style,generation_mode',
      },
    )

  if (error) {
    throw new Error(`Supabase upsert failed for ${reference}: ${error.message}`)
  }
}

async function seed() {
  console.log('🚀 Seeding AI translations into cached_translations')
  console.log(`   ➤ UI language: ${uiLanguage}`)
  console.log(`   ➤ Translation style: ${translationStyle}`)
  console.log(`   ➤ Generation mode: ${generationMode}`)
  console.log(`   ➤ Using verse index: ${fs.existsSync(verseIndexPath) ? 'yes' : 'no'}`)
  console.log(`   ➤ Network fetch enabled: ${allowNetworkFetch ? 'yes' : 'no'}`)

  let totalSeeded = 0
  let totalSkipped = 0

  for (const book of BIBLE_BOOKS) {
    console.log(`📚 ${book.name}`)
    const sourceLanguage = resolveSourceLanguage(book.testament, book.name)

    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      const verseNumbers = await determineVerseNumbers(book.name, chapter)
      if (verseNumbers.length === 0) {
        totalSkipped++
        continue
      }

      for (const verse of verseNumbers) {
        const reference = `${book.name} ${chapter}:${verse}`
        try {
          const translation = await aiTranslationService.translateFromSource({
            passage: reference,
            sourceLanguage,
            translationStyle,
            includeInsights: true,
          })

          await upsertTranslation(reference, translation, sourceLanguage)
          totalSeeded++

          if (totalSeeded % 250 === 0) {
            console.log(`   ✔︎ Seeded ${totalSeeded} verses so far... (latest ${reference})`)
          }
        } catch (error: any) {
          totalSkipped++
          console.warn(`   ⚠️  Failed to seed ${reference}: ${error?.message ?? error}`)
        }
      }
    }
  }

  console.log(`✨ Seeding complete. Seeded ${totalSeeded} verses. Skipped ${totalSkipped}.`)

  if (verseIndexDirty && writeVerseIndex) {
    try {
      const sortedIndex = Object.fromEntries(
        Object.entries(verseIndex)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([bookName, chapterMap]) => [
            bookName,
            Object.fromEntries(
              Object.entries(chapterMap)
                .map(([chapter, count]) => [Number(chapter), count])
                .sort(([a], [b]) => a - b)
                .map(([chapter, count]) => [String(chapter), count]),
            ),
          ]),
      )
      fs.mkdirSync(path.dirname(verseIndexPath), { recursive: true })
      fs.writeFileSync(verseIndexPath, JSON.stringify(sortedIndex, null, 2))
      console.log(`💾 Saved updated verse index to ${verseIndexPath}`)
    } catch (error) {
      console.warn('⚠️  Failed to persist verse index cache.', error)
    }
  } else if (verseIndexDirty) {
    console.log(
      'ℹ️  Verse counts were discovered during this run. Set SEED_WRITE_VERSE_INDEX=true to persist them for future runs.',
    )
  }
}

seed().catch((error) => {
  console.error('❌ Seeding failed', error)
  process.exit(1)
})


