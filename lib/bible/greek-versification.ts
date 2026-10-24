export interface GreekVerse {
  chapter: number
  verse: number
  /**
   * Set by `englishToGreekVerse` when the English verse prints more than one
   * stored Greek verse. The returned coordinate is the first stored verse in
   * canon order. A single coordinate cannot be faithful here; the flag records
   * that the lexicon or verification evidence for this verse is partial.
   */
  combined?: true
  /**
   * Set when a verse boundary falls inside the returned verse: a stored Greek
   * verse printed as parts of two English verses (`englishToGreekVerse`), or
   * the reverse of such a verse. The coordinate is the verse that contains the
   * requested text, but it also contains text that English places next door.
   * A single-verse read is over-inclusive, never a different verse.
   */
  partial?: true
  /**
   * Set by `englishToGreekVerse` when the English verse has no stored Greek
   * verse at all. The coordinate is the caller's, unchanged. Callers must not
   * query it as if it were a stored verse; there is nothing to return.
   */
  unresolved?: true
  /**
   * Set only by `greekToEnglishVerse` when the English display is in another
   * chapter (Revelation 12:18 is English 13:1). A same-chapter reverse would
   * label the stored verse with a real English verse that has different text,
   * so callers that scope a reverse to one chapter must use the returned
   * chapter.
   */
  chapterBoundary?: true
}

export interface GreekChapterSource {
  chapter: number
  verseFrom: number
  verseTo: number
  displayOffset: number
}

// The Greek occurrence tables are keyed on TAGNT's primary reference, which is
// the NRSV's numbering. English Protestant Bibles (WEB and KJV) keep the KJV
// brackets TAGNT prints beside that reference, and the loader deliberately
// drops those brackets (`scripts/load-stepbible-greek.ts:122-139`). The result
// was silent: stored 2 Corinthians 13:12 holds English 13:12 and 13:13, and
// stored 13:13 is the benediction English prints as 13:14, so an English read
// of 13:13 was served a different verse and 13:14 returned nothing.
//
// The table below is measured, not inferred: `scripts/audit-greek-versification.ts`
// re-derives every coordinate from the two TAGNT files and fails on any
// disagreement. It covers 38 chapters. The shapes are:
//
//   - A boundary inside a stored verse (the majority). English 17:14 is stored
//     Matthew 17:14 plus the first words of stored 17:15; English 17:15 is the
//     rest of stored 17:15. The corpus has no sub-verse boundary, so the stored
//     verse is repeated at both displays, the Psalm 13 precedent. The forward
//     lookup returns the verse that contains the requested text and flags it
//     `partial` (or `combined` when the display also prints a whole earlier
//     verse); it never picks whichever neighbour looks closer.
//   - A verse that moves (2 Corinthians 13:13 is English 13:14, 3 John 1:15 is
//     English 1:14, Revelation 12:18 is English 13:1). The moved verse is
//     omitted from its stored chapter's sources so it cannot appear twice.
//   - A swap (Philippians 1:16 and 1:17). WEB and KJV reverse NRSV's order, so
//     each stored verse is displayed at the other's number and neither is
//     flagged: the text under each English number is the right text.
//
// Romans is the one edition-dependent shape. WEB prints the doxology at
// 14:24-26 and KJV at 16:25-27; the stored text keeps it at 16:25-27. The app's
// English numbering and `expectedVerseCount` are WEB's, so this table maps both
// displays to the same stored verses: WEB 14:24-26 -> stored 16:25-27 and
// 16:25-27 -> the same rows. A reader studying Romans 14:24 in WEB therefore
// sees the doxology, and a KJV reader at 16:25 sees the same text under the KJV
// number. The reverse lookup (lexicon browsing) labels the rows by WEB's
// placement, 14:24-26. WEB's 16:25 is a footnote-only slot; resolving it to the
// same doxology rows is the same text, not a different verse. KJV 14:24-26
// remains out of range because the range guard is WEB's (26 verses in 14).
//
// Do not extend this by inspection. The audit expansion pins every source
// range, both directions, and every flag.

export const GREEK_CHAPTER_SOURCES: Readonly<
  Record<string, Readonly<Record<number, readonly GreekChapterSource[]>>>
> = {
  Matthew: {
    17: [
      { chapter: 17, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      { chapter: 17, verseFrom: 15, verseTo: 15, displayOffset: -1 },
      { chapter: 17, verseFrom: 15, verseTo: 27, displayOffset: 0 },
    ],
    20: [
      { chapter: 20, verseFrom: 1, verseTo: 4, displayOffset: 0 },
      { chapter: 20, verseFrom: 5, verseTo: 5, displayOffset: -1 },
      { chapter: 20, verseFrom: 5, verseTo: 34, displayOffset: 0 },
    ],
  },
  Mark: {
    3: [
      { chapter: 3, verseFrom: 1, verseTo: 19, displayOffset: 0 },
      { chapter: 3, verseFrom: 20, verseTo: 20, displayOffset: -1 },
      { chapter: 3, verseFrom: 20, verseTo: 35, displayOffset: 0 },
    ],
  },
  Luke: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 73, displayOffset: 0 },
      { chapter: 1, verseFrom: 73, verseTo: 73, displayOffset: 1 },
      { chapter: 1, verseFrom: 74, verseTo: 80, displayOffset: 0 },
    ],
    6: [
      { chapter: 6, verseFrom: 1, verseTo: 17, displayOffset: 0 },
      { chapter: 6, verseFrom: 18, verseTo: 18, displayOffset: -1 },
      { chapter: 6, verseFrom: 18, verseTo: 49, displayOffset: 0 },
    ],
    7: [
      { chapter: 7, verseFrom: 1, verseTo: 18, displayOffset: 0 },
      { chapter: 7, verseFrom: 18, verseTo: 18, displayOffset: 1 },
      { chapter: 7, verseFrom: 19, verseTo: 50, displayOffset: 0 },
    ],
  },
  Acts: {
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 10, displayOffset: 0 },
      { chapter: 2, verseFrom: 11, verseTo: 11, displayOffset: -1 },
      { chapter: 2, verseFrom: 11, verseTo: 47, displayOffset: 0 },
    ],
    3: [
      { chapter: 3, verseFrom: 1, verseTo: 19, displayOffset: 0 },
      { chapter: 3, verseFrom: 20, verseTo: 20, displayOffset: -1 },
      { chapter: 3, verseFrom: 20, verseTo: 26, displayOffset: 0 },
    ],
    4: [
      { chapter: 4, verseFrom: 1, verseTo: 5, displayOffset: 0 },
      { chapter: 4, verseFrom: 5, verseTo: 5, displayOffset: 1 },
      { chapter: 4, verseFrom: 6, verseTo: 37, displayOffset: 0 },
    ],
    5: [
      { chapter: 5, verseFrom: 1, verseTo: 39, displayOffset: 0 },
      { chapter: 5, verseFrom: 39, verseTo: 39, displayOffset: 1 },
      { chapter: 5, verseFrom: 40, verseTo: 42, displayOffset: 0 },
    ],
    9: [
      { chapter: 9, verseFrom: 1, verseTo: 28, displayOffset: 0 },
      { chapter: 9, verseFrom: 28, verseTo: 28, displayOffset: 1 },
      { chapter: 9, verseFrom: 29, verseTo: 43, displayOffset: 0 },
    ],
    24: [
      { chapter: 24, verseFrom: 1, verseTo: 18, displayOffset: 0 },
      { chapter: 24, verseFrom: 19, verseTo: 19, displayOffset: -1 },
      { chapter: 24, verseFrom: 19, verseTo: 27, displayOffset: 0 },
    ],
  },
  Romans: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 9, displayOffset: 0 },
      { chapter: 1, verseFrom: 10, verseTo: 10, displayOffset: -1 },
      { chapter: 1, verseFrom: 10, verseTo: 32, displayOffset: 0 },
    ],
    7: [
      { chapter: 7, verseFrom: 1, verseTo: 9, displayOffset: 0 },
      { chapter: 7, verseFrom: 10, verseTo: 10, displayOffset: -1 },
      { chapter: 7, verseFrom: 10, verseTo: 25, displayOffset: 0 },
    ],
    9: [
      { chapter: 9, verseFrom: 1, verseTo: 11, displayOffset: 0 },
      { chapter: 9, verseFrom: 12, verseTo: 12, displayOffset: -1 },
      { chapter: 9, verseFrom: 12, verseTo: 33, displayOffset: 0 },
    ],
    14: [
      { chapter: 14, verseFrom: 1, verseTo: 23, displayOffset: 0 },
      // WEB's placement of the doxology; KJV keeps it at 16:25-27 below.
      { chapter: 16, verseFrom: 25, verseTo: 27, displayOffset: -1 },
    ],
    16: [
      // WEB has 25 verses here: 16:24 carries the grace benediction (the
      // stored critical text omits it) and 16:25 is a footnote-only slot that
      // points at the doxology. Stop at 25 so the chapter-length oracle reports
      // WEB's last verse rather than the stored 16:27.
      { chapter: 16, verseFrom: 1, verseTo: 25, displayOffset: 0 },
    ],
  },
  '2 Corinthians': {
    8: [
      { chapter: 8, verseFrom: 1, verseTo: 13, displayOffset: 0 },
      { chapter: 8, verseFrom: 13, verseTo: 13, displayOffset: 1 },
      { chapter: 8, verseFrom: 14, verseTo: 24, displayOffset: 0 },
    ],
    10: [
      { chapter: 10, verseFrom: 1, verseTo: 4, displayOffset: 0 },
      { chapter: 10, verseFrom: 4, verseTo: 4, displayOffset: 1 },
      { chapter: 10, verseFrom: 5, verseTo: 18, displayOffset: 0 },
    ],
    13: [
      { chapter: 13, verseFrom: 1, verseTo: 12, displayOffset: 0 },
      // Stored 13:12 contains English 13:12 and 13:13; stored 13:13 is the
      // benediction English prints as 13:14.
      { chapter: 13, verseFrom: 12, verseTo: 13, displayOffset: 1 },
    ],
  },
  Galatians: {
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 19, displayOffset: 0 },
      { chapter: 2, verseFrom: 19, verseTo: 19, displayOffset: 1 },
      { chapter: 2, verseFrom: 20, verseTo: 21, displayOffset: 0 },
    ],
  },
  Ephesians: {
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      { chapter: 2, verseFrom: 14, verseTo: 14, displayOffset: 1 },
      { chapter: 2, verseFrom: 15, verseTo: 22, displayOffset: 0 },
    ],
    5: [
      { chapter: 5, verseFrom: 1, verseTo: 13, displayOffset: 0 },
      { chapter: 5, verseFrom: 14, verseTo: 14, displayOffset: -1 },
      { chapter: 5, verseFrom: 14, verseTo: 33, displayOffset: 0 },
    ],
  },
  Philippians: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 15, displayOffset: 0 },
      // WEB/KJV swap NRSV's 1:16 and 1:17. Each stored verse displays at the
      // other's number; neither is partial because the whole verse moves.
      // Ordered by display number so a chapter read expands in English order.
      { chapter: 1, verseFrom: 17, verseTo: 17, displayOffset: -1 },
      { chapter: 1, verseFrom: 16, verseTo: 16, displayOffset: 1 },
      { chapter: 1, verseFrom: 18, verseTo: 30, displayOffset: 0 },
    ],
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 7, displayOffset: 0 },
      { chapter: 2, verseFrom: 7, verseTo: 7, displayOffset: 1 },
      { chapter: 2, verseFrom: 8, verseTo: 30, displayOffset: 0 },
    ],
  },
  Colossians: {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 21, displayOffset: 0 },
      { chapter: 1, verseFrom: 22, verseTo: 22, displayOffset: -1 },
      { chapter: 1, verseFrom: 22, verseTo: 29, displayOffset: 0 },
    ],
  },
  '1 Thessalonians': {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 2, displayOffset: 0 },
      { chapter: 1, verseFrom: 2, verseTo: 2, displayOffset: 1 },
      { chapter: 1, verseFrom: 3, verseTo: 10, displayOffset: 0 },
    ],
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 6, displayOffset: 0 },
      { chapter: 2, verseFrom: 7, verseTo: 7, displayOffset: -1 },
      { chapter: 2, verseFrom: 7, verseTo: 11, displayOffset: 0 },
      { chapter: 2, verseFrom: 12, verseTo: 12, displayOffset: -1 },
      { chapter: 2, verseFrom: 12, verseTo: 20, displayOffset: 0 },
    ],
  },
  Hebrews: {
    3: [
      { chapter: 3, verseFrom: 1, verseTo: 9, displayOffset: 0 },
      { chapter: 3, verseFrom: 10, verseTo: 10, displayOffset: -1 },
      { chapter: 3, verseFrom: 10, verseTo: 19, displayOffset: 0 },
    ],
    7: [
      { chapter: 7, verseFrom: 1, verseTo: 20, displayOffset: 0 },
      { chapter: 7, verseFrom: 20, verseTo: 20, displayOffset: 1 },
      { chapter: 7, verseFrom: 21, verseTo: 28, displayOffset: 0 },
    ],
    12: [
      { chapter: 12, verseFrom: 1, verseTo: 22, displayOffset: 0 },
      { chapter: 12, verseFrom: 22, verseTo: 22, displayOffset: 1 },
      { chapter: 12, verseFrom: 23, verseTo: 29, displayOffset: 0 },
    ],
  },
  '1 Peter': {
    3: [
      { chapter: 3, verseFrom: 1, verseTo: 15, displayOffset: 0 },
      { chapter: 3, verseFrom: 16, verseTo: 16, displayOffset: -1 },
      { chapter: 3, verseFrom: 16, verseTo: 22, displayOffset: 0 },
    ],
  },
  '1 John': {
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 13, displayOffset: 0 },
      { chapter: 2, verseFrom: 14, verseTo: 14, displayOffset: -1 },
      { chapter: 2, verseFrom: 14, verseTo: 29, displayOffset: 0 },
    ],
  },
  '3 John': {
    1: [
      { chapter: 1, verseFrom: 1, verseTo: 14, displayOffset: 0 },
      // Stored 1:15 is the whole of English 1:14's second half; English 1:14
      // also prints stored 1:14, so the forward lookup returns 1:14 `combined`.
      { chapter: 1, verseFrom: 15, verseTo: 15, displayOffset: -1 },
    ],
  },
  Revelation: {
    2: [
      { chapter: 2, verseFrom: 1, verseTo: 27, displayOffset: 0 },
      { chapter: 2, verseFrom: 28, verseTo: 28, displayOffset: -1 },
      { chapter: 2, verseFrom: 28, verseTo: 29, displayOffset: 0 },
    ],
    12: [
      // Stored 12:18 is English 13:1, so English 12 must stop at 17.
      { chapter: 12, verseFrom: 1, verseTo: 17, displayOffset: 0 },
    ],
    13: [
      { chapter: 12, verseFrom: 18, verseTo: 18, displayOffset: -17 },
      { chapter: 13, verseFrom: 1, verseTo: 18, displayOffset: 0 },
    ],
    17: [
      { chapter: 17, verseFrom: 1, verseTo: 9, displayOffset: 0 },
      { chapter: 17, verseFrom: 9, verseTo: 9, displayOffset: 1 },
      { chapter: 17, verseFrom: 10, verseTo: 18, displayOffset: 0 },
    ],
  },
}

/**
 * English verses the stored Greek text does not have. Empty today: the missing
 * verses in the corpus (Matthew 17:21, Mark 7:16, Romans 16:24 and the other
 * critical-text omissions) are absent rows, not coordinates that would resolve
 * to a neighbour, so an identity lookup returns nothing and callers fail open.
 * The table exists so the forward lookup can say "unresolved" if a future
 * measurement finds a coordinate that would otherwise be wrong.
 */
const UNRESOLVED_ENGLISH_VERSES: ReadonlyMap<string, ReadonlySet<string>> = new Map()

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}:${verse}`
}

function displayKey(chapter: number, verse: number): string {
  return `${chapter}:${verse}`
}

interface Indexes {
  /** English coordinate -> every stored verse printed there, canon order. */
  forward: Map<string, Array<{ chapter: number; verse: number }>>
  /** Stored coordinate -> every English display, lowest first. */
  reverse: Map<string, Array<{ chapter: number; verse: number }>>
}

let indexes: Indexes | null = null

/**
 * Expand the measured sources once. Both directions are derived from the same
 * table, so a reverse can never disagree with the forward lookup, and a verse
 * that a chapter read displays is always reachable in the reverse direction.
 */
function verseIndexes(): Indexes {
  if (indexes) return indexes
  const forward = new Map<string, Array<{ chapter: number; verse: number }>>()
  const reverse = new Map<string, Array<{ chapter: number; verse: number }>>()
  const push = (
    map: Map<string, Array<{ chapter: number; verse: number }>>,
    key: string,
    value: { chapter: number; verse: number },
  ) => {
    const list = map.get(key)
    if (!list) {
      map.set(key, [value])
      return
    }
    if (!list.some((item) => item.chapter === value.chapter && item.verse === value.verse)) {
      list.push(value)
    }
  }
  for (const [book, chapters] of Object.entries(GREEK_CHAPTER_SOURCES)) {
    for (const [chapterText, sources] of Object.entries(chapters)) {
      const displayChapter = Number(chapterText)
      for (const source of sources) {
        for (let verse = source.verseFrom; verse <= source.verseTo; verse += 1) {
          const displayVerse = verse + source.displayOffset
          push(forward, verseKey(book, displayChapter, displayVerse), {
            chapter: source.chapter,
            verse,
          })
          push(reverse, verseKey(book, source.chapter, verse), {
            chapter: displayChapter,
            verse: displayVerse,
          })
        }
      }
    }
  }
  const byCanon = (left: { chapter: number; verse: number }, right: { chapter: number; verse: number }) =>
    left.chapter - right.chapter || left.verse - right.verse
  for (const list of forward.values()) list.sort(byCanon)
  for (const list of reverse.values()) list.sort(byCanon)
  indexes = { forward, reverse }
  return indexes
}

function measuredEnglishToGreek(book: string, chapter: number, verse: number): GreekVerse {
  if (UNRESOLVED_ENGLISH_VERSES.get(book)?.has(displayKey(chapter, verse))) {
    return { chapter, verse, unresolved: true }
  }
  const { forward, reverse } = verseIndexes()
  const stored = forward.get(verseKey(book, chapter, verse))
  if (!stored) return { chapter, verse }

  // A stored verse "starts" at the lowest display it appears in. At a combined
  // display the first starter is the one the English verse begins with; at a
  // continuation display (the tail of a split verse) there is no starter.
  const starters = stored.filter((candidate) => {
    const displays = reverse.get(verseKey(book, candidate.chapter, candidate.verse))
    return displays?.[0]?.chapter === chapter && displays[0].verse === verse
  })
  const first = starters[0] ?? stored[0]
  const displays = reverse.get(verseKey(book, first.chapter, first.verse)) ?? []
  const combined = stored.length > 1
  // A lone verse that continues into the next English verse, or a display with
  // no verse starting in it, cannot be a one-to-one coordinate.
  const partial = !starters.length || (stored.length === 1 && displays.length > 1)
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(combined ? { combined: true as const } : {}),
    ...(partial ? { partial: true as const } : {}),
  }
}

function measuredGreekToEnglish(book: string, chapter: number, verse: number): GreekVerse {
  const { forward, reverse } = verseIndexes()
  const displays = reverse.get(verseKey(book, chapter, verse))
  if (!displays?.length) return { chapter, verse }
  const first = displays[0]
  const shared = (forward.get(verseKey(book, first.chapter, first.verse)) ?? []).length > 1
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(first.chapter !== chapter ? { chapterBoundary: true as const } : {}),
    ...(displays.length > 1 ? { partial: true as const } : {}),
    ...(shared ? { combined: true as const } : {}),
  }
}

export function englishToGreekVerse(book: string, chapter: number, verse: number): GreekVerse {
  return measuredEnglishToGreek(book, chapter, verse)
}

export function greekToEnglishVerse(book: string, chapter: number, verse: number): GreekVerse {
  return measuredGreekToEnglish(book, chapter, verse)
}

export function greekChapterSources(book: string, chapter: number): GreekChapterSource[] {
  const measured = GREEK_CHAPTER_SOURCES[book]?.[chapter]
  if (measured) return measured.map((source) => ({ ...source }))
  return [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
}
