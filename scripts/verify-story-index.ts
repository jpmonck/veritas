/**
 * Verify every entry in the curated story index against the stored AIV corpus.
 *
 * The index (`lib/services/story-index.ts`) is a hand-curated map, so the
 * ranges and the evidence lines are claims about the corpus rather than facts
 * about the Bible. This script re-reads each entry through the same chapter
 * read the packet uses (`BibleDataService.getChapterRead`) and fails when:
 *
 * - the chapter cannot be read at all,
 * - a verse in the range is missing, duplicated or blank,
 * - the entry's evidence line is not printed inside the range,
 * - the range exceeds the packet's 3,500-character verse cap, so part of it
 *   would be dropped rather than read, or
 * - two entries overlap or repeat a reference.
 *
 * It also prints the range's character count and the exact reference, which is
 * what the audit records. Run it after a corpus import:
 *
 *   node --env-file=.env.local npx tsx scripts/verify-story-index.ts
 *
 * Exit code 1 on any failure; the script is read-only.
 */

import { BibleDataService } from '../lib/services/bible-data-service'
import {
  STORY_ENTRIES,
  storyReference,
  type StoryEntry,
} from '../lib/services/story-index'

const VERSE_TEXT_CAP = 3500

function normalise(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

interface Failure {
  entry: StoryEntry
  reason: string
}

async function main(): Promise<void> {
  const bible = new BibleDataService()
  const failures: Failure[] = []
  const references = new Map<string, StoryEntry>()
  const seen = new Set<string>()

  for (const entry of STORY_ENTRIES) {
    const reference = storyReference(entry)
    const previous = references.get(reference)
    if (previous) {
      failures.push({
        entry,
        reason: `${reference} repeats the range already used by ${previous.id}`,
      })
    }
    references.set(reference, entry)

    const read = await bible.getChapterRead(`${entry.book} ${entry.chapter}`, 'AIV')
    if (!read) {
      failures.push({ entry, reason: `${entry.book} ${entry.chapter} could not be read from the stored corpus` })
      continue
    }

    const byVerse = new Map(read.verses.map((verse) => [verse.verse, verse.text]))
    const missing = new Set(read.missing)
    const duplicates = new Set(read.duplicates.map((item) => item.verse))
    const lines: string[] = []
    let complete = true
    for (let verse = entry.from; verse <= entry.to; verse += 1) {
      if (missing.has(verse)) {
        failures.push({ entry, reason: `${reference}: verse ${verse} is missing from the stored corpus` })
        complete = false
        continue
      }
      if (duplicates.has(verse)) {
        failures.push({ entry, reason: `${reference}: verse ${verse} repeats another verse's rendering` })
        complete = false
        continue
      }
      const text = byVerse.get(verse)
      if (!text || text.trim().length === 0) {
        failures.push({ entry, reason: `${reference}: verse ${verse} has no text` })
        complete = false
        continue
      }
      lines.push(text)
    }
    if (!complete) continue

    const passage = normalise(lines.join(' '))
    if (!passage.includes(normalise(entry.evidence))) {
      failures.push({
        entry,
        reason: `${reference}: evidence line "${entry.evidence}" is not printed inside the range`,
      })
    }
    if (passage.length > VERSE_TEXT_CAP) {
      failures.push({
        entry,
        reason: `${reference}: range is ${passage.length} characters, over the ${VERSE_TEXT_CAP} verse cap`,
      })
    }
    if (passage.length === 0) {
      failures.push({ entry, reason: `${reference}: range is empty` })
    }

    const key = `${entry.book} ${entry.chapter}:${entry.from}-${entry.to}`
    if (seen.has(key)) failures.push({ entry, reason: `${reference} duplicates an earlier entry` })
    seen.add(key)

    console.log(
      `${entry.id.padEnd(26)} ${reference.padEnd(18)} ${String(entry.to - entry.from + 1).padStart(2)} verses, ${passage.length} chars`,
    )
  }

  // Two entries may share a chapter (Luke 15) but never a verse.
  const sorted = [...STORY_ENTRIES].sort(
    (a, b) => a.book.localeCompare(b.book) || a.chapter - b.chapter || a.from - b.from,
  )
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1]
    const current = sorted[index]
    if (
      previous.book === current.book &&
      previous.chapter === current.chapter &&
      current.from <= previous.to
    ) {
      failures.push({
        entry: current,
        reason: `${storyReference(current)} overlaps ${storyReference(previous)}`,
      })
    }
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} story-index failure(s):`)
    for (const failure of failures) console.error(`- ${failure.entry.id}: ${failure.reason}`)
    process.exitCode = 1
    return
  }
  console.log(`\n${STORY_ENTRIES.length} story entries verified against the stored AIV corpus.`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
