/**
 * The daily devotional used to ask providers for passages that do not exist
 * ("Psalm 6:26-30" for a ten-verse psalm, "Philippians 6:1-15" for a four-chapter
 * book). Every provider answered with nothing, so the model was left to write
 * the "Scripture" section from memory.
 *
 * This walks a full year of the plan and checks every reference against the
 * verse-count map: the chapter must exist and the last verse must be real.
 */
import { describe, expect, it } from 'vitest'
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { getDailyPassage } from '@/app/api/cron/daily-devotional/reading-plan'

const REFERENCE = /^(.+?) (\d+)(?::(\d+)(?:-(\d+))?)?$/

function check(reference: string): string | null {
  const match = reference.match(REFERENCE)
  if (!match) return `unparseable reference: ${reference}`
  const [, book, chapterText, verseText, endText] = match
  const bookKey = canonicalBookKey(book!)
  const chapter = Number(chapterText)
  const total = expectedVerseCount(bookKey, chapter)
  if (total === null) return `unknown chapter: ${reference}`

  const start = verseText ? Number(verseText) : 1
  const end = endText ? Number(endText) : start
  if (start < 1) return `verse starts below 1: ${reference}`
  if (end > total) return `${reference} exceeds ${total} verses`
  if (start > end) return `inverted range: ${reference}`
  return null
}

describe('daily devotional reading plan', () => {
  it('never names a chapter or verse that does not exist', () => {
    const failures: string[] = []
    const start = new Date('2026-01-01T12:00:00Z')

    for (let day = 0; day < 366; day += 1) {
      const date = new Date(start.getTime() + day * 86400000)
      const passage = getDailyPassage(date)
      const problem = check(passage)
      if (problem) failures.push(`${date.toISOString().slice(0, 10)}: ${problem}`)
    }

    expect(failures).toEqual([])
  })

  it('keeps the plan cycling rather than pinning one book', () => {
    const passages = new Set<string>()
    for (let day = 0; day < 366; day += 1) {
      passages.add(getDailyPassage(new Date(2026, 0, 1 + day, 12)))
    }

    expect(passages.size).toBeGreaterThan(100)
  })

  it('clamps the psalm range on a short psalm', () => {
    // Psalm 117 has two verses; no date should ever ask for 117:6-10.
    for (let day = 0; day < 366; day += 1) {
      const date = new Date(2026, 0, 1 + day, 12)
      const passage = getDailyPassage(date)
      if (passage.startsWith('Psalm 117:')) {
        expect(passage).toBe('Psalm 117:1-2')
      }
    }
  })
})
