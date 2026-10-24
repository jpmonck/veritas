/**
 * Re-derive the Greek New Testament versification map from the TAGNT corpus.
 *
 * Run: npx tsx scripts/audit-greek-versification.ts
 *
 * `greek_occurrences` is keyed on TAGNT's primary reference, which is the
 * NRSV's numbering. English Protestant Bibles print the KJV versification
 * TAGNT records in square brackets beside that reference, and the loader
 * deliberately drops those brackets (`scripts/load-stepbible-greek.ts:122-139`).
 * `lib/bible/greek-versification.ts` hard-codes the measured shape in
 * `GREEK_CHAPTER_SOURCES`; this script re-derives it from the corpus and fails
 * on any disagreement.
 *
 * The evidence is TAGNT's own word lines, not a commentary. Every line is
 * `<Book>.<Chapter>.<Verse>[<KJV verse>](#<position>)=…`; a word whose square
 * bracket names another coordinate is printed there in the KJV, and every word
 * without one stays on its primary coordinate. Curly brackets mark the
 * Majority/Orthodox placement, which is what the WEB follows for the Romans
 * doxology (14:24-26 instead of 16:25-27). The script:
 *
 *   1. derives, for every English verse, the stored verses its words are
 *      printed in (including a split verse appearing at both displays);
 *   2. compares `englishToGreekVerse` forward, including `combined`, `partial`
 *      and `unresolved`;
 *   3. compares `greekToEnglishVerse` reverse, including `chapterBoundary`,
 *      `partial` and `combined`;
 *   4. expands `greekChapterSources` in order, which pins verseFrom, verseTo
 *      and displayOffset together and catches over-mapping in a chapter the
 *      corpus leaves alone.
 *
 * Romans 14/16 is the one edition-dependent shape: WEB prints the doxology at
 * 14:24-26, KJV and ESV at 16:25-27, and the stored text keeps it at 16:25-27.
 * The map resolves WEB's placement (the app's canonical English numbering) and
 * leaves KJV's 16:25-27 on the identity map. The audit checks the WEB view in
 * full and asserts the KJV view's documented overlap instead of inventing a
 * single expectation neither edition satisfies.
 *
 * It needs the two TAGNT files `npm run check:fidelity` already restores
 * (data/stepbible, /tmp/stepbible, or TAGNT_DIR); it never touches the network
 * or the database. Exits 1 on any disagreement, including a corpus shape it
 * does not recognise.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import {
  GREEK_CHAPTER_SOURCES,
  englishToGreekVerse,
  greekChapterSources,
  greekToEnglishVerse,
} from '../lib/bible/greek-versification'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

const FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]

/** The loader's book table; a code it does not know would silently drop rows. */
const BOOKS: Record<string, string> = {
  Mat: 'Matthew', Mrk: 'Mark', Luk: 'Luke', Jhn: 'John', Act: 'Acts', Rom: 'Romans',
  '1Co': '1 Corinthians', '2Co': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians',
  Php: 'Philippians', Col: 'Colossians', '1Th': '1 Thessalonians', '2Th': '2 Thessalonians',
  '1Ti': '1 Timothy', '2Ti': '2 Timothy', Tit: 'Titus', Phm: 'Philemon', Heb: 'Hebrews',
  Jas: 'James', '1Pe': '1 Peter', '2Pe': '2 Peter', '1Jn': '1 John', '2Jn': '2 John',
  '3Jn': '3 John', Jud: 'Jude', Rev: 'Revelation',
}

const WORD_LINE = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)((?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*)#(\d+)=(.+)$/
const ALTERNATE = /^(?:\((\d+)\.(\d+)\)|\[(\d+)\.(\d+)\]|\{(\d+)\.(\d+)\})$/
const SUFFIX = /[(\[{][^)\]}]*[)\]}]/g

interface Coordinate {
  chapter: number
  verse: number
}

interface Word {
  book: string
  chapter: number
  verse: number
  position: number
  /** KJV versification, the square-bracket alternate or the primary. */
  kjv: Coordinate
  /** WEB versification: KJV, except the Roman doxology at 14:24-26. */
  web: Coordinate
}

interface Edition {
  /** English display -> stored verses printed there, canon order. */
  displays: Map<string, Coordinate[]>
  /** Stored verse -> English displays, lowest first. */
  shown: Map<string, Coordinate[]>
  /** Stored chapter -> highest primary verse. */
  last: Map<string, number>
}

const failures: string[] = []

function fail(message: string): void {
  failures.push(message)
}

function bookKey(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}:${verse}`
}

function same(left: Coordinate, right: Coordinate): boolean {
  return left.chapter === right.chapter && left.verse === right.verse
}

function findCorpus(): string | null {
  const candidates = [process.env.TAGNT_DIR, join(ROOT, 'data/stepbible'), '/tmp/stepbible'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && FILES.every((file) => existsSync(join(path, file)))) return path
  }
  return null
}

function parseCorpus(dir: string): Word[] {
  const words: Word[] = []
  for (const file of FILES) {
    for (const line of readFileSync(join(dir, file), 'utf8').split('\n')) {
      const head = line.split('\t')[0] || ''
      const match = WORD_LINE.exec(head)
      if (!match) {
        // A line shaped like a word line that does not parse is how the
        // loader's Acts 19:41 tokens disappeared; never skip it silently.
        if (/#\d+=/.test(head)) fail(`unparsed TAGNT word line: ${head}`)
        continue
      }
      const book = BOOKS[match[1]]
      if (!book) {
        fail(`unknown TAGNT book code: ${match[1]}`)
        continue
      }
      const chapter = Number(match[2])
      const verse = Number(match[3])
      const suffixes = match[4].match(SUFFIX) ?? []
      const parsed = suffixes.map((suffix) => ALTERNATE.exec(suffix))
      if (parsed.some((alternate) => !alternate)) {
        fail(`unrecognised TAGNT alternate reference in ${head}`)
        continue
      }
      let kjv: Coordinate = { chapter, verse }
      let other: Coordinate = { chapter, verse }
      for (const alternate of parsed) {
        if (!alternate) continue
        if (alternate[3]) kjv = { chapter: Number(alternate[3]), verse: Number(alternate[4]) }
        if (alternate[5]) other = { chapter: Number(alternate[5]), verse: Number(alternate[6]) }
      }
      // WEB follows the KJV brackets everywhere except the Roman doxology,
      // which it prints at 14:24-26 from the Majority/Orthodox placement
      // TAGNT records in curly brackets. That is the only `{}` difference the
      // WEB USFM shares; the other curly brackets (John 7:53, Colossians 1:11,
      // …) are textual variants, not WEB's verse numbering.
      const web =
        book === 'Romans' && chapter === 16 && verse >= 25 && verse <= 27
          ? other
          : kjv
      if (book === 'Romans' && chapter === 16 && verse >= 25 && verse <= 27 && same(other, { chapter: 16, verse })) {
        fail(`Romans 16:${verse} has no curly alternate; WEB placement cannot be derived`)
      }
      words.push({ book, chapter, verse, position: Number(match[5]), kjv, web })
    }
  }
  return words
}

function pushDisplay(map: Map<string, Coordinate[]>, mapKey: string, value: Coordinate): void {
  const list = map.get(mapKey)
  if (!list) {
    map.set(mapKey, [value])
    return
  }
  if (!list.some((item) => same(item, value))) list.push(value)
}

function buildEdition(words: Word[], displayOf: (word: Word) => Coordinate): Edition {
  const displays = new Map<string, Coordinate[]>()
  const shown = new Map<string, Coordinate[]>()
  const last = new Map<string, number>()
  for (const word of words) {
    const display = displayOf(word)
    const stored = { chapter: word.chapter, verse: word.verse }
    pushDisplay(displays, bookKey(word.book, display.chapter, display.verse), stored)
    pushDisplay(shown, bookKey(word.book, stored.chapter, stored.verse), display)
    const chapterKey = `${word.book}|${word.chapter}`
    last.set(chapterKey, Math.max(last.get(chapterKey) ?? 0, word.verse))
  }
  const byCanon = (left: Coordinate, right: Coordinate) =>
    left.chapter - right.chapter || left.verse - right.verse
  for (const list of displays.values()) list.sort(byCanon)
  for (const list of shown.values()) list.sort(byCanon)
  return { displays, shown, last }
}

/**
 * A WEB verse slot with no Greek words because WEB keeps only a footnote there
 * (Romans 16:25). The map deliberately points the slot at the doxology rows
 * WEB prints at 14:24-26, so the expectation is the table's documented choice,
 * flagged `partial` because the same row is canonically displayed at 14:24.
 */
function isWebFootnoteSlot(book: string, chapter: number, verse: number): boolean {
  return book === 'Romans' && chapter === 16 && verse === 25
}

function expectedForward(
  edition: Edition,
  book: string,
  chapter: number,
  verse: number,
):
  | (Coordinate & { combined?: true; partial?: true; unresolved?: true })
  | null {
  const stored = edition.displays.get(bookKey(book, chapter, verse))
  if (!stored?.length) {
    return isWebFootnoteSlot(book, chapter, verse)
      ? { chapter: 16, verse: 25, partial: true }
      : { chapter, verse }
  }
  const starters = stored.filter((candidate) => {
    const displays = edition.shown.get(bookKey(book, candidate.chapter, candidate.verse))
    return displays?.[0] ? same(displays[0], { chapter, verse }) : false
  })
  const first = starters[0] ?? stored[0]
  const spans = edition.shown.get(bookKey(book, first.chapter, first.verse)) ?? []
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(stored.length > 1 ? { combined: true as const } : {}),
    ...(!starters.length || (stored.length === 1 && spans.length > 1)
      ? { partial: true as const }
      : {}),
  }
}

function expectedReverse(
  edition: Edition,
  book: string,
  chapter: number,
  verse: number,
):
  | (Coordinate & { chapterBoundary?: true; partial?: true; combined?: true })
  | null {
  const displays = edition.shown.get(bookKey(book, chapter, verse))
  if (!displays?.length) return null
  const first = displays[0]
  const shared = (edition.displays.get(bookKey(book, first.chapter, first.verse)) ?? []).length > 1
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(first.chapter !== chapter ? { chapterBoundary: true as const } : {}),
    ...(displays.length > 1 ? { partial: true as const } : {}),
    ...(shared ? { combined: true as const } : {}),
  }
}

/**
 * Whether a chapter's English numbering differs from the stored one. Both
 * directions count: a display that draws from another chapter or from more
 * than one verse (Revelation 13:1), and a stored verse whose canonical display
 * is elsewhere or repeated (Revelation 12:18). Checking only the display list
 * would miss Revelation 12, whose own verses 1-17 are identity.
 */
function chapterDiffers(edition: Edition, book: string, chapter: number, count: number): boolean {
  for (let verse = 1; verse <= count; verse += 1) {
    const stored = edition.displays.get(bookKey(book, chapter, verse)) ?? []
    if (stored.length !== 1 || !same(stored[0], { chapter, verse })) return true
  }
  const prefix = `${book}|${chapter}:`
  for (const [storedKey, displays] of edition.shown) {
    if (!storedKey.startsWith(prefix)) continue
    if (displays.length > 1) return true
    if (!same(displays[0], { chapter, verse: Number(storedKey.slice(prefix.length)) })) return true
  }
  return false
}

function formatRange(from: number, to: number): string {
  return from === to ? `${from}` : `${from}–${to}`
}

function describeSources(
  sources: Array<{ chapter: number; verseFrom: number; verseTo: number; displayOffset: number }>,
): string {
  return sources
    .map((source) => {
      const englishFrom = source.verseFrom + source.displayOffset
      const englishTo = source.verseTo + source.displayOffset
      return (
        `G${source.chapter}:${formatRange(source.verseFrom, source.verseTo)} = ` +
        `E${formatRange(englishFrom, englishTo)}`
      )
    })
    .join('; ')
}

function webVerseCount(book: string, chapter: number): number | null {
  return expectedVerseCount(book.toLowerCase(), chapter)
}

const dir = findCorpus()
if (dir) {
  const words = parseCorpus(dir)
  if (words.length === 0) fail('the corpus produced no word lines')

  const web = buildEdition(words, (word) => word.web)
  // WEB's Romans 16:25 is a footnote-only slot, not a printed verse: the
  // doxology's words are keyed to 14:24. The map still labels stored 16:25 as
  // also appearing at the slot so a caller at 16:25 gets the doxology rows
  // flagged `partial` rather than an unflagged identity that hides the WEB
  // placement. Record that display here, at the slot's own coordinate, so the
  // forward and reverse expectations see the same overlap the table encodes.
  pushDisplay(web.shown, bookKey('Romans', 16, 25), { chapter: 16, verse: 25 })
  for (const list of web.shown.values()) {
    list.sort((left, right) => left.chapter - right.chapter || left.verse - right.verse)
  }
  const kjv = buildEdition(words, (word) => word.kjv)

  console.log(`TAGNT: ${dir}`)
  console.log(`Words: ${words.length}`)

  const bookNames = [...new Set(words.map((word) => word.book))]
  let totalChapters = 0
  let totalTableChapters = 0
  let totalSegments = 0
  let totalCombined = 0
  let totalSplit = 0

  for (const book of bookNames) {
    const maxChapter = Math.max(...words.filter((word) => word.book === book).map((word) => word.chapter))
    const affected: number[] = []
    for (let chapter = 1; chapter <= maxChapter; chapter += 1) {
      const count = webVerseCount(book, chapter)
      if (count === null) continue
      if (chapterDiffers(web, book, chapter, count)) affected.push(chapter)
    }
    const tableChapters = Object.keys(GREEK_CHAPTER_SOURCES[book] ?? {})
      .map(Number)
      .sort((left, right) => left - right)
    totalChapters += affected.length
    totalTableChapters += tableChapters.length
    console.log(
      `${book}: ${affected.length} differing WEB chapters (${affected.join(', ') || 'none'}), ` +
        `${tableChapters.length} table entries`,
    )
    for (const chapter of tableChapters) {
      const sources = greekChapterSources(book, chapter)
      totalSegments += sources.length
      const tag = affected.includes(chapter) ? '' : ' (destination only)'
      console.log(`  ${chapter}${tag}: ${describeSources(sources)}`)
    }

    // 1. Forward, every WEB verse.
    for (let chapter = 1; chapter <= maxChapter; chapter += 1) {
      const count = webVerseCount(book, chapter)
      if (count === null) continue
      for (let verse = 1; verse <= count; verse += 1) {
        const expected = expectedForward(web, book, chapter, verse)
        const got = englishToGreekVerse(book, chapter, verse)
        if (!expected) {
          fail(`${book} ${chapter}:${verse}: the corpus has no expectation`)
          continue
        }
        if (
          !same(got, expected) ||
          Boolean(got.combined) !== Boolean(expected.combined) ||
          Boolean(got.partial) !== Boolean(expected.partial) ||
          Boolean(got.unresolved) !== Boolean(expected.unresolved)
        ) {
          fail(
            `${book} ${chapter}:${verse}: expected ${JSON.stringify(expected)}, ` +
              `got ${JSON.stringify(got)}`,
          )
        }
      }
    }

    // 2. Reverse, every stored verse.
    for (let chapter = 1; chapter <= maxChapter; chapter += 1) {
      const last = web.last.get(`${book}|${chapter}`)
      if (last == null) continue
      for (let verse = 1; verse <= last; verse += 1) {
        const expected = expectedReverse(web, book, chapter, verse)
        const got = greekToEnglishVerse(book, chapter, verse)
        if (!expected) {
          // The stored verse is not printed in WEB (the KJV 16:25-27 rows are
          // the web 14:24-26 displays), so identity is the honest fallback.
          if (!same(got, { chapter, verse })) {
            fail(`${book} Greek ${chapter}:${verse}: expected identity, got ${JSON.stringify(got)}`)
          }
          continue
        }
        if (
          !same(got, expected) ||
          Boolean(got.chapterBoundary) !== Boolean(expected.chapterBoundary) ||
          Boolean(got.partial) !== Boolean(expected.partial) ||
          Boolean(got.combined) !== Boolean(expected.combined)
        ) {
          fail(
            `${book} Greek ${chapter}:${verse}: expected ${JSON.stringify(expected)}, ` +
              `got ${JSON.stringify(got)}`,
          )
        }
      }
    }

    // 3. Chapter sources, every WEB chapter, in order. Identity chapters are
    // checked too: a source that moves a verse the corpus leaves alone fails.
    for (let chapter = 1; chapter <= maxChapter; chapter += 1) {
      const count = webVerseCount(book, chapter)
      if (count === null) continue
      const expected: Array<Coordinate & { english: number }> = []
      for (let verse = 1; verse <= count; verse += 1) {
        const stored = web.displays.get(bookKey(book, chapter, verse)) ?? []
        if (!stored.length && isWebFootnoteSlot(book, chapter, verse)) {
          expected.push({ chapter: 16, verse: 25, english: verse })
          continue
        }
        for (const candidate of stored) {
          expected.push({ chapter: candidate.chapter, verse: candidate.verse, english: verse })
        }
      }
      const actual: Array<Coordinate & { english: number }> = []
      for (const source of greekChapterSources(book, chapter)) {
        const storedMax = web.last.get(`${book}|${source.chapter}`)
        if (storedMax == null) {
          fail(`${book} ${chapter}: source chapter ${source.chapter} is absent`)
          continue
        }
        const to = Math.min(source.verseTo, storedMax)
        for (let verse = source.verseFrom; verse <= to; verse += 1) {
          actual.push({ chapter: source.chapter, verse, english: verse + source.displayOffset })
        }
      }
      if (actual.length !== expected.length) {
        fail(
          `${book} ${chapter}: sources expand to ${actual.length} verses, ` +
            `the corpus measures ${expected.length}`,
        )
        continue
      }
      for (let index = 0; index < expected.length; index += 1) {
        const want = expected[index]
        const got = actual[index]
        if (!same(want, got) || want.english !== got.english) {
          fail(
            `${book} ${chapter}: position ${index + 1} should be English ` +
              `${want.english} = Greek ${want.chapter}:${want.verse}, sources give English ` +
              `${got.english} = Greek ${got.chapter}:${got.verse}`,
          )
          break
        }
      }
    }

    // Shape totals, reported once per book.
    for (const [displayKey, stored] of web.displays) {
      if (!displayKey.startsWith(`${book}|`)) continue
      if (stored.length < 2) continue
      totalCombined += 1
      const [displayChapter, displayVerse] = displayKey.slice(book.length + 1).split(':').map(Number)
      const display = { chapter: displayChapter, verse: displayVerse }
      // Duplicate primary verses in one display would mean the source table
      // listed the same row twice; the index dedupes, so this would hide a
      // stale entry rather than represent a real combination.
      if (stored.every((candidate) => same(candidate, display))) {
        fail(`${book} ${displayChapter}:${displayVerse}: duplicate primary verses in one display`)
      }
    }
    for (const [storedKey, displays] of web.shown) {
      if (!storedKey.startsWith(`${book}|`)) continue
      if (displays.length > 1) totalSplit += 1
    }
  }

  // The KJV view is the same map outside Romans. Count the KJV chapters whose
  // numbering differs so the report states both editions, and assert the
  // documented Roman overlap rather than a single expectation neither edition
  // satisfies.
  let kjvChapters = 0
  for (const book of bookNames) {
    if (book === 'Romans') continue
    const maxChapter = Math.max(...words.filter((word) => word.book === book).map((word) => word.chapter))
    for (let chapter = 1; chapter <= maxChapter; chapter += 1) {
      const count = expectedVerseCount(book.toLowerCase(), chapter, 'KJV')
      if (count === null) continue
      if (chapterDiffers(kjv, book, chapter, count)) kjvChapters += 1
    }
  }
  for (const [chapter, count] of [
    [14, 23],
    [16, 27],
  ] as const) {
    for (let verse = 1; verse <= count; verse += 1) {
      const got = englishToGreekVerse('Romans', chapter, verse)
      if (chapter === 16 && verse >= 25 && verse <= 27) {
        // Identity forward; 16:25 also carries WEB's 14:24 display, so it is
        // flagged partial. The text is the doxology either way.
        if (!same(got, { chapter: 16, verse })) {
          fail(`Romans 16:${verse} (KJV): expected identity, got ${JSON.stringify(got)}`)
        }
      } else if (!same(got, { chapter, verse }) || got.combined || got.partial) {
        fail(`Romans ${chapter}:${verse} (KJV): expected identity, got ${JSON.stringify(got)}`)
      }
    }
  }
  // WEB's placement is the reverse label; a KJV reader browsing stored
  // 16:25-27 therefore sees WEB's 14:24-26. That is the documented trade-off.
  for (const [verse, expected] of [
    [25, { chapter: 14, verse: 24 }],
    [26, { chapter: 14, verse: 25 }],
    [27, { chapter: 14, verse: 26 }],
  ] as const) {
    const got = greekToEnglishVerse('Romans', 16, verse)
    if (!same(got, expected) || !got.chapterBoundary) {
      fail(`Romans Greek 16:${verse}: expected WEB label 14:${expected.verse}, got ${JSON.stringify(got)}`)
    }
  }
  if (expectedVerseCount('romans', 14, 'KJV') !== 23 || expectedVerseCount('romans', 16, 'KJV') !== 27) {
    fail('the KJV chapter override for Romans 14/16 changed; re-measure the doxology decision')
  }

  // A key the corpus cannot place is a stale map, not a coverage gap.
  const known = new Set(bookNames)
  for (const [book, chapters] of Object.entries(GREEK_CHAPTER_SOURCES)) {
    if (!known.has(book)) {
      fail(`GREEK_CHAPTER_SOURCES names an unknown book: ${book}`)
      continue
    }
    const maxChapter = Math.max(...words.filter((word) => word.book === book).map((word) => word.chapter))
    for (const chapterText of Object.keys(chapters)) {
      const chapter = Number(chapterText)
      if (chapter < 1 || chapter > maxChapter) {
        fail(`${book}: GREEK_CHAPTER_SOURCES has out-of-range chapter ${chapter}`)
      }
    }
  }

  console.log(
    `\nTotals: ${totalChapters} differing WEB chapters, ${kjvChapters} differing KJV chapters ` +
      `(excluding Romans), ${totalTableChapters} table entries, ${totalSegments} chapter-source segments`,
  )
  console.log(
    `Shapes: ${totalCombined} combined displays, ${totalSplit} split verses; ` +
      `Romans 14/16 resolves WEB's placement and leaves KJV identity`,
  )
} else {
  console.error('TAGNT corpus missing (looked for data/stepbible and /tmp/stepbible)')
  process.exitCode = 1
}

if (failures.length) {
  console.error(`\nFAIL: ${failures.length} Greek versification problem(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('\nPASS: the Greek map matches TAGNT in both directions and at chapter level')
}
