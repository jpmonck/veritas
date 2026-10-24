/**
 * The daily devotional's reading plan.
 *
 * Kept out of the route module so it can be exercised directly: the plan must
 * only ever name verses that exist, because a passage the chapter does not
 * contain makes every provider miss and leaves the devotional without
 * Scripture. (The previous arithmetic asked for "Psalm 6:26-30" and
 * "Philippians 6:1-15".)
 */

import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { canonicalBookKey } from '@/lib/bible/verse-text'

/** Clamp a range to the chapter's real length, keeping the whole span inside. */
function passageRange(book: string, chapter: number, start: number, span: number): string {
  const total = expectedVerseCount(canonicalBookKey(book), chapter) ?? start + span - 1
  const first = Math.max(1, Math.min(start, total - span + 1))
  const last = Math.min(total, first + span - 1)
  return `${book} ${chapter}:${first}-${last}`
}

const GOSPEL_CHAPTERS: Array<[string, number]> = [
  ['Matthew', 28],
  ['Mark', 16],
  ['Luke', 24],
  ['John', 21],
]

const EPISTLE_CHAPTERS: Array<[string, number]> = [
  ['Romans', 16],
  ['1 Corinthians', 16],
  ['2 Corinthians', 13],
  ['Galatians', 6],
  ['Ephesians', 6],
  ['Philippians', 4],
  ['Colossians', 4],
]

/**
 * Get daily passage based on date.
 *
 * Simple plan: cycle through Psalms, Proverbs, Gospels, Epistles.
 */
export function getDailyPassage(date: Date): string {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  )

  const plans = [
    // Psalms (150 days)
    () => {
      const psalm = (dayOfYear % 150) + 1
      const total = expectedVerseCount('psalms', psalm) ?? 5
      const first = ((dayOfYear % 7) * 5) % Math.max(1, total - 4) + 1
      return passageRange('Psalm', psalm, first, 5)
    },
    // Proverbs (31 days)
    () => {
      const chapter = (dayOfYear % 31) + 1
      return passageRange('Proverbs', chapter, 1, 10)
    },
    // Gospels (rotating)
    () => {
      const [gospel, chapters] = GOSPEL_CHAPTERS[Math.floor(dayOfYear / 90) % GOSPEL_CHAPTERS.length]!
      const chapter = (dayOfYear % chapters) + 1
      return passageRange(gospel, chapter, 1, 20)
    },
    // Epistles
    () => {
      const [epistle, chapters] = EPISTLE_CHAPTERS[dayOfYear % EPISTLE_CHAPTERS.length]!
      const chapter = (Math.floor(dayOfYear / 7) % chapters) + 1
      return passageRange(epistle, chapter, 1, 15)
    },
  ]

  const planIndex = Math.floor(dayOfYear / 31) % plans.length
  return plans[planIndex]()
}
