import 'dotenv/config'
import fetch from 'node-fetch'
import { BIBLE_BOOKS } from '@/lib/constants/books'

type SourceLanguage = 'hebrew' | 'greek'

const HOT_PASSAGE_WARM_HEADER = 'x-hot-passage-warm'
const MAX_VERSES_PER_CHAPTER = Number(process.env.SEED_MAX_VERSES ?? '200')
const BASE_URL = process.env.SEED_BASE_URL || 'http://localhost:3000'
const DELAY_MS = Number(process.env.SEED_REQUEST_DELAY_MS ?? '250')
const TARGET_BOOKS = (process.env.SEED_BOOKS || '')
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean)
const START_BOOK = process.env.SEED_START_BOOK?.trim().toLowerCase()
const START_CHAPTER = Number(process.env.SEED_START_CHAPTER ?? '1')
const START_VERSE = Number(process.env.SEED_START_VERSE ?? '1')
const REQUEST_TIMEOUT_MS = Number(process.env.SEED_REQUEST_TIMEOUT_MS ?? '45000')

const MISSING_VERSE_PATTERNS = [
  /verse out of range/i,
  /original language text not available/i,
  /original language data not available/i,
  /no original language data/i,
  /could not get greek text/i,
  /no data found/i,
]
const MAX_CONSECUTIVE_MISSING = Number(process.env.SEED_MAX_MISSING ?? '3')

interface VerseResult {
  ok: boolean
  cached: boolean
  status: number
  error?: string
}

function sleep(ms: number) {
  if (ms <= 0) return Promise.resolve()
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function normalizeBookName(book: string): string {
  return book.trim().toLowerCase()
}

function determineSourceLanguage(testament: 'old' | 'new'): SourceLanguage {
  return testament === 'old' ? 'hebrew' : 'greek'
}

function shouldSeedBook(bookName: string): boolean {
  if (TARGET_BOOKS.length === 0) {
    return true
  }
  return TARGET_BOOKS.some((target) => normalizeBookName(target) === normalizeBookName(bookName))
}

async function requestVerse(reference: string, sourceLanguage: SourceLanguage): Promise<VerseResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${BASE_URL}/api/translation/ai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [HOT_PASSAGE_WARM_HEADER]: '1',
      },
      body: JSON.stringify({
        passage: reference,
        sourceLanguage,
        translationStyle: 'theological',
        mode: 'auto',
        context: { uiLanguage: 'en' },
      }),
      signal: controller.signal,
    })

    const status = response.status

    if (!response.ok) {
      let error: string | undefined
      try {
        const payload = await response.json()
        error = payload?.error || payload?.message || JSON.stringify(payload)
      } catch {
        error = await response.text().catch(() => response.statusText)
      }
      return {
        ok: false,
        cached: false,
        status,
        error,
      }
    }

    const payload = await response.json().catch(() => ({}))
    const cached = Boolean(payload?.cached)

    return {
      ok: true,
      cached,
      status,
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.name === 'AbortError'
          ? `Request timed out after ${REQUEST_TIMEOUT_MS}ms`
          : error.message
        : 'Unknown error'

    return {
      ok: false,
      cached: false,
      status: 0,
      error: message,
    }
  } finally {
    clearTimeout(timeout)
  }
}

async function seedBible() {
  console.log('🚀 Seeding the entire Bible via /api/translation/ai')
  console.log(`   ➤ Base URL: ${BASE_URL}`)
  console.log(`   ➤ Delay between requests: ${DELAY_MS} ms`)
  console.log(`   ➤ Max verses per chapter: ${MAX_VERSES_PER_CHAPTER}`)
  if (TARGET_BOOKS.length > 0) {
    console.log(`   ➤ Target books: ${TARGET_BOOKS.join(', ')}`)
  }
  if (START_BOOK) {
    console.log(
      `   ➤ Resuming from: ${process.env.SEED_START_BOOK} ${START_CHAPTER}:${START_VERSE}`,
    )
  }

  let hasReachedStartBook = !START_BOOK

  for (const book of BIBLE_BOOKS) {
    if (!shouldSeedBook(book.name)) {
      continue
    }

    if (!hasReachedStartBook) {
      if (normalizeBookName(book.name) === START_BOOK) {
        hasReachedStartBook = true
      } else {
        continue
      }
    }

    const sourceLanguage = determineSourceLanguage(book.testament)
    console.log(`\n📖 ${book.name} (${book.testament.toUpperCase()} Testament, ${book.chapters} chapters)`)

    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      if (hasReachedStartBook && chapter < START_CHAPTER && normalizeBookName(book.name) === START_BOOK) {
        continue
      }

      console.log(`   • Chapter ${chapter}`)
      const startingVerse =
        hasReachedStartBook &&
        normalizeBookName(book.name) === START_BOOK &&
        chapter === START_CHAPTER
          ? Math.max(1, START_VERSE)
          : 1

      let versesSeeded = 0
      let consecutiveMissing = 0

      for (let verse = startingVerse; verse <= MAX_VERSES_PER_CHAPTER; verse++) {
        const reference = `${book.name} ${chapter}:${verse}`
        const result = await requestVerse(reference, sourceLanguage)

        if (!result.ok) {
          const errorMessage = result.error || ''
          const isOutOfRange =
            result.status === 404 ||
            (result.status >= 400 &&
              result.status < 600 &&
              MISSING_VERSE_PATTERNS.some((pattern) => pattern.test(errorMessage)))

          if (isOutOfRange) {
            if (verse === startingVerse) {
              console.warn(
                `      ⚠️  ${reference} looks beyond this chapter (status ${result.status}). Skipping remaining verses.`,
              )
              break
            }

            consecutiveMissing++
            if (consecutiveMissing >= MAX_CONSECUTIVE_MISSING) {
              console.warn(
                `      ⏱️  ${consecutiveMissing} consecutive missing verses (last ${reference}). Assuming chapter end.`,
              )
              break
            }
          }

          console.warn(
            `      ⚠️  ${reference} -> ${
              result.status || 'ERR'
            } ${errorMessage ? `(${errorMessage})` : ''}`,
          )
        } else {
          consecutiveMissing = 0
          versesSeeded++
          if (result.cached) {
            console.log(`      ⚡ Cached ${reference}`)
          } else {
            console.log(`      ✅ Generated ${reference}`)
          }
        }

        if (DELAY_MS > 0) {
          await sleep(DELAY_MS)
        }
      }

      if (versesSeeded === 0) {
        console.warn(
          `      ⏭️  No verses processed for ${book.name} ${chapter}. Moving to next chapter.`,
        )
      }
    }
  }

  console.log('\n✨ Bible seeding run complete.')
}

seedBible().catch((error) => {
  console.error('🔥 Bible seeding crashed:', error)
  process.exit(1)
})

