/**
 * Parallel Bible seeding script - processes multiple verses concurrently
 * Much faster than sequential version, but watch rate limits!
 */

import 'dotenv/config'
import fetch from 'node-fetch'
import { BIBLE_BOOKS } from '@/lib/constants/books'

type SourceLanguage = 'hebrew' | 'greek'

const HOT_PASSAGE_WARM_HEADER = 'x-hot-passage-warm'
const MAX_VERSES_PER_CHAPTER = Number(process.env.SEED_MAX_VERSES ?? '200')
const BASE_URL = process.env.SEED_BASE_URL || 'http://localhost:3000'
const DELAY_MS = Number(process.env.SEED_REQUEST_DELAY_MS ?? '250')
const CONCURRENT_REQUESTS = Number(process.env.SEED_CONCURRENT ?? '5') // Process 5 verses at once
const TARGET_BOOKS = (process.env.SEED_BOOKS || '')
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean)
const START_BOOK = process.env.SEED_START_BOOK?.trim().toLowerCase()
const START_CHAPTER = Number(process.env.SEED_START_CHAPTER ?? '1')
const START_VERSE = Number(process.env.SEED_START_VERSE ?? '1')
const REQUEST_TIMEOUT_MS = Number(process.env.SEED_REQUEST_TIMEOUT_MS ?? '45000')

interface VerseResult {
  reference: string
  ok: boolean
  cached: boolean
  status: number
  error?: string
}

interface VerseTask {
  reference: string
  sourceLanguage: SourceLanguage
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
        reference,
        ok: false,
        cached: false,
        status,
        error,
      }
    }

    const payload = await response.json().catch(() => ({}))
    const cached = Boolean(payload?.cached)

    return {
      reference,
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
      reference,
      ok: false,
      cached: false,
      status: 0,
      error: message,
    }
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Process verses in parallel batches
 */
async function processBatch(tasks: VerseTask[]): Promise<VerseResult[]> {
  const results = await Promise.allSettled(
    tasks.map((task) => requestVerse(task.reference, task.sourceLanguage))
  )

  return results.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value
    } else {
      return {
        reference: tasks[index].reference,
        ok: false,
        cached: false,
        status: 0,
        error: result.reason?.message || 'Unknown error',
      }
    }
  })
}

async function seedBible() {
  console.log('🚀 Parallel Bible Seeding via /api/translation/ai')
  console.log(`   ➤ Base URL: ${BASE_URL}`)
  console.log(`   ➤ Concurrent requests: ${CONCURRENT_REQUESTS}`)
  console.log(`   ➤ Delay between batches: ${DELAY_MS} ms`)
  console.log(`   ➤ Max verses per chapter: ${MAX_VERSES_PER_CHAPTER}`)
  if (TARGET_BOOKS.length > 0) {
    console.log(`   ➤ Target books: ${TARGET_BOOKS.join(', ')}`)
  }
  if (START_BOOK) {
    console.log(
      `   ➤ Resuming from: ${process.env.SEED_START_BOOK} ${START_CHAPTER}:${START_VERSE}`,
    )
  }
  console.log(`\n⚠️  WARNING: Parallel processing increases API load.`)
  console.log(`   Monitor rate limits and adjust CONCURRENT_REQUESTS if needed.\n`)

  let hasReachedStartBook = !START_BOOK
  let totalProcessed = 0
  let totalCached = 0
  let totalGenerated = 0
  let totalErrors = 0
  let totalNotFound = 0
  const startTime = Date.now()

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

      const startingVerse =
        hasReachedStartBook &&
        normalizeBookName(book.name) === START_BOOK &&
        chapter === START_CHAPTER
          ? Math.max(1, START_VERSE)
          : 1

      // Collect all verses for this chapter
      const verseTasks: VerseTask[] = []
      for (let verse = startingVerse; verse <= MAX_VERSES_PER_CHAPTER; verse++) {
        verseTasks.push({
          reference: `${book.name} ${chapter}:${verse}`,
          sourceLanguage,
        })
      }

      if (verseTasks.length === 0) {
        continue
      }

      console.log(`   • Chapter ${chapter} (${verseTasks.length} verses)`)

      // Process in batches
      let versesSeeded = 0
      let consecutive404 = 0

      for (let i = 0; i < verseTasks.length; i += CONCURRENT_REQUESTS) {
        const batch = verseTasks.slice(i, i + CONCURRENT_REQUESTS)
        const results = await processBatch(batch)

        for (const result of results) {
          totalProcessed++

          if (!result.ok) {
            if (result.status === 404) {
              totalNotFound++
              consecutive404++
              if (consecutive404 >= CONCURRENT_REQUESTS) {
                // If entire batch is 404, likely end of chapter
                break
              }
            } else {
              totalErrors++
              console.warn(
                `      ⚠️  ${result.reference} -> ${result.status || 'ERR'} ${result.error ? `(${result.error})` : ''}`,
              )
            }
          } else {
            consecutive404 = 0
            versesSeeded++
            if (result.cached) {
              totalCached++
              console.log(`      ⚡ Cached ${result.reference}`)
            } else {
              totalGenerated++
              console.log(`      ✅ Generated ${result.reference}`)
            }
          }
        }

        // If we hit consecutive 404s, stop processing this chapter
        if (consecutive404 >= CONCURRENT_REQUESTS) {
          break
        }

        // Progress update every 10 batches
        if ((i / CONCURRENT_REQUESTS) % 10 === 0 && i > 0) {
          const elapsed = (Date.now() - startTime) / 1000 / 60 // minutes
          const rate = totalProcessed / elapsed
          const remaining = 31000 - totalProcessed // rough estimate
          const etaMinutes = remaining / rate
          console.log(
            `      📊 Progress: ${totalProcessed} processed (${totalCached} cached, ${totalGenerated} new) | Rate: ${rate.toFixed(1)}/min | ETA: ${etaMinutes.toFixed(0)} min`,
          )
        }

        // Delay between batches
        if (DELAY_MS > 0 && i + CONCURRENT_REQUESTS < verseTasks.length) {
          await sleep(DELAY_MS)
        }
      }

      if (versesSeeded === 0) {
        console.warn(`      ⏭️  No verses processed for ${book.name} ${chapter}. Moving to next chapter.`)
      }
    }
  }

  const elapsed = (Date.now() - startTime) / 1000 / 60
  const rate = totalProcessed / elapsed

  console.log('\n═══════════════════════════════════════════════════')
  console.log('✨ Bible seeding run complete!')
  console.log(`   ✅ Processed: ${totalProcessed.toLocaleString()} verses`)
  console.log(`   ⚡ Cached: ${totalCached.toLocaleString()}`)
  console.log(`   🆕 Generated: ${totalGenerated.toLocaleString()}`)
  console.log(`   ❌ Errors: ${totalErrors}`)
  console.log(`   ⚠️  Not Found (404): ${totalNotFound.toLocaleString()}`)
  console.log(`   ⏱️  Time: ${elapsed.toFixed(1)} minutes`)
  console.log(`   📈 Rate: ${rate.toFixed(1)} verses/minute`)
  console.log(`   📊 Verification: ${(totalCached + totalGenerated + totalErrors + totalNotFound).toLocaleString()} = ${totalProcessed.toLocaleString()}`)
  console.log('═══════════════════════════════════════════════════')
}

seedBible().catch((error) => {
  console.error('🔥 Bible seeding crashed:', error)
  process.exit(1)
})

