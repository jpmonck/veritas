/**
 * Which cached AIV rows are the same rendering shown twice.
 *
 * The cache is keyed by English reference, but two English verses can read one
 * stored source verse (2 Corinthians 13:12-13 is the measured case: the Greek
 * prints "Greet one another … All the saints greet you" as 13:12, and English
 * editions split it). The writer stored the unsplit rendering under both
 * references, so a page that prints both rows repeats a sentence under a verse
 * number that does not own all of it.
 *
 * This module finds exactly that shape: adjacent display verses whose units
 * read the same stored coordinate and whose cached text is byte-identical. The
 * page shows the first rendering and states, at the later verse, that the cache
 * holds one rendering for the pair. It does not split the text (the corpus has
 * no intra-verse alignment) and does not drop it silently.
 *
 * Pure, so the rule can be tested without a database or the Next cache.
 */
import type { PassageVerse } from './passage-verses'
import type { CachedChapterVerse } from '@/lib/services/aiv-cache'

export interface AivDuplicate {
  /** The later verse whose rendering is not repeated. */
  verse: number
  /** The earlier verse where the identical rendering is shown. */
  sameAs: number
}

export function sharedVerseAivDuplicates(
  verses: readonly PassageVerse[],
  aiv: readonly CachedChapterVerse[],
): AivDuplicate[] {
  const text = new Map(aiv.map((row) => [row.verse, row.text]))
  if (text.size === 0) return []

  // Group display verses by the stored coordinate they read. A normal verse
  // has one coordinate; a split verse shares its neighbour's.
  const byStored = new Map<string, number[]>()
  for (const { verse, unit } of verses) {
    for (const coordinate of unit.stored) {
      const key = `${coordinate.chapter}:${coordinate.verse}`
      const group = byStored.get(key)
      if (!group) byStored.set(key, [verse])
      else if (!group.includes(verse)) group.push(verse)
    }
  }

  const duplicates: AivDuplicate[] = []
  const alreadyMarked = new Set<number>()
  for (const group of byStored.values()) {
    const members = group.filter((verse) => text.has(verse)).sort((left, right) => left - right)
    if (members.length < 2) continue
    const first = members[0]
    for (const verse of members.slice(1)) {
      if (alreadyMarked.has(verse)) continue
      if (text.get(verse) !== text.get(first)) continue
      duplicates.push({ verse, sameAs: first })
      alreadyMarked.add(verse)
    }
  }

  return duplicates.sort((left, right) => left.verse - right.verse)
}
