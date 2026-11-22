/**
 * The fixed chapter sample the production smoke check reads.
 *
 * Two jobs:
 *
 *  1. Pin *what* a healthy read looks like per chapter, derived from the same
 *     measured count table the pages use (`lib/bible/chapter-verse-counts`).
 *     Nothing here duplicates a verse count by hand except `knownHard`, which
 *     is a fallback for exactly the four chapters that produced the incidents
 *     and is asserted against the table by `tests/scripts/chapter-smoke-sample.test.ts`.
 *  2. Explain *why* each chapter is in the sample, so a future reader does not
 *     delete the hard cases as "random chapters".
 *
 * The sample is deliberately small: it is a canary, not a census. A census
 * lives in the test suite (`chapter-passage-rendered.test.ts` and the AIV route
 * census), where it costs no network and no quota.
 *
 * Addition/removal cost: each case is one `/read` GET, one
 * `/api/translation/aiv-chapter` GET and one `POST /api/bible/verse` with WEB.
 * None of those consumes a durable quota (`translationAi` is never touched;
 * WEB has no `bibleChapterFanout` charge), but each is a request against the
 * 300/minute in-memory burst brake. Keep the sample in the tens.
 */
import { omittedVerseNumbers, expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { printedVerseCount } from '@/lib/bible/passage-verses'
import { canonicalBookKey } from '@/lib/bible/verse-text'

/**
 * The edition whose verse counts the server-rendered page prints.
 *
 * This is `PASSAGE_VERSION` from `lib/services/chapter-passage.ts`. It is
 * duplicated rather than imported because that module pulls the whole server
 * service graph (Supabase client construction at import time), which a
 * standalone smoke script cannot load without deployment credentials.
 * `tests/scripts/chapter-smoke-sample.test.ts` imports the real constant and
 * fails if the two ever disagree, so this copy cannot drift silently.
 */
export const SMOKE_PASSAGE_VERSION = 'ESV'

export interface ChapterSmokeCase {
  /** URL slug as `passageSlug` renders it, e.g. `song-of-songs`. */
  slug: string
  /** Display name, as `/api/bible/verse` and the AIV route accept it. */
  book: string
  chapter: number
  /** Why this chapter is in the sample. */
  why: string
  /** False when the cache legitimately holds no row for a printed verse. */
  aivComplete: boolean
  /** Count of record if the in-repo table ever returns null. */
  knownHard?: number
}

export const CHAPTER_SMOKE_SAMPLE: readonly ChapterSmokeCase[] = [
  {
    slug: 'matthew',
    book: 'Matthew',
    chapter: 26,
    why: 'the AIV truncation incident (stopped at verse 62, then 72, of 75)',
    aivComplete: true,
    knownHard: 75,
  },
  {
    slug: 'psalms',
    book: 'Psalms',
    chapter: 119,
    why: 'longest chapter in the canon (176); exceeded the old 60/minute AIV loop',
    aivComplete: true,
    knownHard: 176,
  },
  {
    slug: 'isaiah',
    book: 'Isaiah',
    chapter: 40,
    why: 'Hebrew prophecy; the chapter the earlier audit confirmed whole',
    aivComplete: true,
    knownHard: 31,
  },
  {
    slug: 'song-of-songs',
    book: 'Song of Songs',
    chapter: 1,
    why: 'shifted English/Hebrew 6:13 boundary and the quarantined-row book',
    aivComplete: true,
    knownHard: 17,
  },
  {
    slug: 'genesis',
    book: 'Genesis',
    chapter: 1,
    why: 'Hebrew narrative, the first page a new reader opens',
    aivComplete: true,
    knownHard: 31,
  },
  {
    slug: 'daniel',
    book: 'Daniel',
    chapter: 2,
    why: 'the Aramaic switch mid-chapter, and a split versification book',
    aivComplete: true,
    knownHard: 49,
  },
  {
    slug: 'romans',
    book: 'Romans',
    chapter: 14,
    why: 'ESV prints 23 and WEB prints 26: the page and the AIV read must not conflate them',
    aivComplete: true,
    knownHard: 23,
  },
  {
    slug: '3-john',
    book: '3 John',
    chapter: 1,
    why: 'ESV prints 15 and WEB prints 14, the other direction of the same divergence',
    aivComplete: true,
    knownHard: 15,
  },
  {
    slug: 'john',
    book: 'John',
    chapter: 1,
    why: 'Greek gospel with long verses; the default-edition read path',
    aivComplete: true,
    knownHard: 51,
  },
  {
    slug: 'revelation',
    book: 'Revelation',
    chapter: 22,
    why: 'Greek apocalyptic, the last chapter of the canon',
    aivComplete: true,
    knownHard: 21,
  },
  {
    slug: 'psalms',
    book: 'Psalms',
    chapter: 117,
    why: 'the shortest chapter (2 verses): an off-by-one on a short list is visible',
    aivComplete: true,
    knownHard: 2,
  },
]

/** How many verse articles the server-rendered page must print. */
export interface ChapterExpectation {
  /** Display numbers the page prints, ascending (ESV / SMOKE_PASSAGE_VERSION). */
  printedNumbers: number[]
  /** Display numbers the AIV batch read requests and must serve (WEB). */
  aivNumbers: number[]
  /** Display numbers the traditional WEB chapter read returns. */
  webNumbers: number[]
}

function sequence(from: number, to: number, omitted: ReadonlySet<number>): number[] {
  const result: number[] = []
  for (let verse = from; verse <= to; verse += 1) {
    if (!omitted.has(verse)) result.push(verse)
  }
  return result
}

/**
 * The expectation for one case, derived from the measured table.
 *
 * Throws rather than guessing: a smoke check whose expected number is wrong is
 * worse than no smoke check, because it manufactures both false alarms and
 * false confidence.
 */
export function chapterExpectation(entry: ChapterSmokeCase): ChapterExpectation {
  const key = canonicalBookKey(entry.book)

  const printed = printedVerseCount({ name: entry.book }, entry.chapter, SMOKE_PASSAGE_VERSION)
  const esvCount = expectedVerseCount(key, entry.chapter, SMOKE_PASSAGE_VERSION)
  if (printed === null || esvCount === null) {
    if (entry.knownHard === undefined) {
      throw new Error(`No measured ${SMOKE_PASSAGE_VERSION} count for ${entry.book} ${entry.chapter}`)
    }
    // Fallback only: the known-hard table is the floor, and the edition's own
    // omission set still applies if one was recorded.
    const omitted = omittedVerseNumbers(key, entry.chapter, SMOKE_PASSAGE_VERSION)
    return {
      printedNumbers: sequence(1, entry.knownHard, omitted),
      aivNumbers: sequence(1, entry.knownHard, omittedVerseNumbers(key, entry.chapter, 'WEB')),
      webNumbers: sequence(1, entry.knownHard, omittedVerseNumbers(key, entry.chapter, 'WEB')),
    }
  }

  if (entry.knownHard !== undefined && entry.knownHard !== printed) {
    throw new Error(
      `${entry.book} ${entry.chapter}: the sample says ${entry.knownHard} printed verses, the measured table says ${printed}`,
    )
  }

  const esvOmitted = omittedVerseNumbers(key, entry.chapter, SMOKE_PASSAGE_VERSION)
  const webOmitted = omittedVerseNumbers(key, entry.chapter, 'WEB')
  const webCount = expectedVerseCount(key, entry.chapter, 'WEB')
  if (webCount === null) {
    throw new Error(`No measured WEB count for ${entry.book} ${entry.chapter}`)
  }

  return {
    printedNumbers: sequence(1, esvCount, esvOmitted),
    aivNumbers: sequence(1, webCount, webOmitted),
    webNumbers: sequence(1, webCount, webOmitted),
  }
}

/** `matthew/26`, the label used in the smoke report. */
export function caseLabel(entry: ChapterSmokeCase): string {
  return `${entry.slug}/${entry.chapter}`
}
