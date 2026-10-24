/**
 * Re-derive the historical-book versification map from the WLC corpus.
 *
 * Run: npx tsx scripts/audit-ot-versification.ts
 *
 * Twenty-three Old Testament books move verses across a chapter boundary
 * between the Leningrad/MT numbering the occurrence tables store and the
 * English numbering every caller uses. `lib/bible/hebrew-versification.ts`
 * hard-codes the measured shape in `HEBREW_CHAPTER_SOURCES`; this script
 * re-derives it from the corpus and fails on any disagreement.
 *
 * The evidence is WLC's own data, not a commentary:
 *   - `VerseMap.xml` gives the Hebrew-to-KJV start coordinate (with `!a`/`!b`
 *     when the boundary falls inside a verse);
 *   - each `<verse>` in `<Book>.xml` carries `<note>KJV:Book.c.v</note>` where
 *     the Hebrew verse's text ends in a different English verse.
 * A verse with no entry and no note keeps its own number. From those two
 * facts every English verse's Hebrew content, every Hebrew verse's English
 * display, and every chapter's source list are computed independently.
 *
 * The script then compares, for every verse of every book:
 *   1. `englishToHebrewVerse` forward, including `combined`, `partial` and
 *      `unresolved`;
 *   2. `hebrewToEnglishVerse` reverse, including `chapterBoundary`, `partial`
 *      and `combined`;
 *   3. `englishChapterSources` expanded in order, which pins verseFrom,
 *      verseTo and displayOffset together and catches over-mapping in a
 *      chapter the corpus says is unchanged.
 *
 * It needs the same WLC directory `npm run check:fidelity` needs
 * (data/hebrew-raw/wlc, /tmp/wlc, or WLC_DIR); it never touches the network or
 * the database. Exits 1 on any disagreement, including a corpus shape it does
 * not recognise.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import {
  HEBREW_CHAPTER_SOURCES,
  englishChapterSources,
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '../lib/bible/hebrew-versification'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

interface BookSpec {
  osis: string
  name: string
  key: string
}

const BOOKS: BookSpec[] = [
  { osis: '1Chr', name: '1 Chronicles', key: '1 chronicles' },
  { osis: '1Kgs', name: '1 Kings', key: '1 kings' },
  { osis: '1Sam', name: '1 Samuel', key: '1 samuel' },
  { osis: '2Chr', name: '2 Chronicles', key: '2 chronicles' },
  { osis: '2Kgs', name: '2 Kings', key: '2 kings' },
  { osis: '2Sam', name: '2 Samuel', key: '2 samuel' },
  { osis: 'Deut', name: 'Deuteronomy', key: 'deuteronomy' },
  { osis: 'Eccl', name: 'Ecclesiastes', key: 'ecclesiastes' },
  { osis: 'Exod', name: 'Exodus', key: 'exodus' },
  { osis: 'Ezek', name: 'Ezekiel', key: 'ezekiel' },
  { osis: 'Gen', name: 'Genesis', key: 'genesis' },
  { osis: 'Hos', name: 'Hosea', key: 'hosea' },
  { osis: 'Isa', name: 'Isaiah', key: 'isaiah' },
  { osis: 'Jer', name: 'Jeremiah', key: 'jeremiah' },
  { osis: 'Job', name: 'Job', key: 'job' },
  { osis: 'Jonah', name: 'Jonah', key: 'jonah' },
  { osis: 'Lev', name: 'Leviticus', key: 'leviticus' },
  { osis: 'Mic', name: 'Micah', key: 'micah' },
  { osis: 'Nah', name: 'Nahum', key: 'nahum' },
  { osis: 'Neh', name: 'Nehemiah', key: 'nehemiah' },
  { osis: 'Num', name: 'Numbers', key: 'numbers' },
  { osis: 'Song', name: 'Song of Solomon', key: 'song of solomon' },
  { osis: 'Zech', name: 'Zechariah', key: 'zechariah' },
]

interface Coordinate {
  chapter: number
  verse: number
}

interface Entry {
  hebrew: Coordinate & { part?: string }
  english: Coordinate & { part?: string }
  rawHebrew: string
  rawEnglish: string
}

interface BookData {
  spec: BookSpec
  counts: number[]
  hebrewVerses: Map<number, number>
  entries: Entry[]
  start: Map<string, Coordinate>
  end: Map<string, Coordinate>
  /** English coordinate -> Hebrew verses printed there, canon order. */
  displays: Map<string, Coordinate[]>
  /** Hebrew coordinate -> English displays, lowest first. */
  shown: Map<string, Coordinate[]>
}

const failures: string[] = []

function fail(message: string): void {
  failures.push(message)
}

function key(chapter: number, verse: number): string {
  return `${chapter}:${verse}`
}

function same(left: Coordinate, right: Coordinate): boolean {
  return left.chapter === right.chapter && left.verse === right.verse
}

function parseRef(raw: string): Coordinate & { part?: string } {
  const match = /^[^.]+\.(\d+)\.(\d+)(?:!([ab]))?$/.exec(raw)
  if (!match) throw new Error(`unrecognised WLC reference: ${raw}`)
  return {
    chapter: Number(match[1]),
    verse: Number(match[2]),
    ...(match[3] ? { part: match[3] } : {}),
  }
}

function findWlc(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name === 'VerseMap.xml')) return path
  }
  return null
}

function verseMapBook(verseMap: string, osis: string): string | null {
  const match = new RegExp(`<book osisID="${osis}">([\\s\\S]*?)</book>`).exec(verseMap)
  return match ? match[1] : null
}

function readBook(dir: string, verseMap: string, spec: BookSpec): BookData | null {
  const bookXmlPath = join(dir, `${spec.osis}.xml`)
  if (!existsSync(bookXmlPath)) {
    fail(`${spec.name}: ${bookXmlPath} is missing`)
    return null
  }
  const xml = readFileSync(bookXmlPath, 'utf8')
  const counts: number[] = []
  for (let chapter = 1; ; chapter += 1) {
    const count = expectedVerseCount(spec.key, chapter)
    if (count === null) break
    counts.push(count)
  }
  if (!counts.length) {
    fail(`${spec.name}: no English verse counts`)
    return null
  }

  const hebrewVerses = new Map<number, number>()
  const notes = new Map<string, Coordinate[]>()
  for (const chapter of xml.matchAll(
    new RegExp(`<chapter osisID="${spec.osis}\\.(\\d+)">([\\s\\S]*?)</chapter>`, 'g'),
  )) {
    const chapterNumber = Number(chapter[1])
    let last = 0
    for (const verse of chapter[2].matchAll(
      new RegExp(
        `<verse osisID="${spec.osis}\\.${chapterNumber}\\.(\\d+)"[^>]*>([\\s\\S]*?)</verse>`,
        'g',
      ),
    )) {
      const verseNumber = Number(verse[1])
      last = Math.max(last, verseNumber)
      const verseNotes = [
        ...verse[2].matchAll(
          new RegExp(`<note>KJV:${spec.osis}\\.(\\d+)\\.(\\d+)(?:![ab])?</note>`, 'g'),
        ),
      ].map((note) => ({ chapter: Number(note[1]), verse: Number(note[2]) }))
      if (verseNotes.length) notes.set(key(chapterNumber, verseNumber), verseNotes)
    }
    hebrewVerses.set(chapterNumber, last)
  }
  if (hebrewVerses.size !== counts.length) {
    fail(
      `${spec.name}: Hebrew corpus has ${hebrewVerses.size} chapters, ` +
        `English has ${counts.length}`,
    )
  }

  const block = verseMapBook(verseMap, spec.osis)
  if (!block) {
    fail(`${spec.name}: VerseMap.xml has no book entry`)
    return null
  }
  const entries: Entry[] = []
  for (const match of block.matchAll(
    /<verse wlc="([^"]+)" kjv="([^"]+)" type="([^"]+)"\/>/g,
  )) {
    entries.push({
      hebrew: parseRef(match[1]),
      english: parseRef(match[2]),
      rawHebrew: match[1],
      rawEnglish: match[2],
    })
  }
  if (!entries.length) {
    fail(`${spec.name}: VerseMap.xml lists no differing verses`)
  }

  // Start is the VerseMap's KJV coordinate for a verse boundary that does not
  // fall inside the Hebrew verse. A `!b` Hebrew reference means this verse's
  // tail is there, so its start is earlier and stays at its own number.
  const start = new Map<string, Coordinate>()
  const end = new Map<string, Coordinate>()
  for (const [chapter, verses] of hebrewVerses) {
    for (let verse = 1; verse <= verses; verse += 1) {
      start.set(key(chapter, verse), { chapter, verse })
      end.set(key(chapter, verse), { chapter, verse })
    }
  }
  for (const entry of entries) {
    const hebrewKey = key(entry.hebrew.chapter, entry.hebrew.verse)
    if (entry.hebrew.part !== 'b') {
      start.set(hebrewKey, { chapter: entry.english.chapter, verse: entry.english.verse })
    }
    const verseNotes = notes.get(hebrewKey)
    if (verseNotes?.length) {
      end.set(hebrewKey, { ...verseNotes[verseNotes.length - 1] })
    } else if (entry.hebrew.part === 'b') {
      end.set(hebrewKey, { chapter: entry.english.chapter, verse: entry.english.verse })
    }
  }
  for (const entry of entries) {
    const hebrewKey = key(entry.hebrew.chapter, entry.hebrew.verse)
    const from = start.get(hebrewKey)
    const to = end.get(hebrewKey)
    if (!from || !to) {
      fail(`${spec.name}: ${entry.rawHebrew} has no Hebrew verse in the corpus`)
      continue
    }
    if (!same(from, entry.english) && !same(to, entry.english)) {
      fail(
        `${spec.name}: ${entry.rawHebrew} -> ${entry.rawEnglish} is neither the start ` +
          `${from.chapter}:${from.verse} nor the end ${to.chapter}:${to.verse}`,
      )
    }
  }

  // Expand every Hebrew verse from its start to its end, capped by the English
  // chapter lengths. This is the measured content of every English verse.
  const displays = new Map<string, Coordinate[]>()
  const shown = new Map<string, Coordinate[]>()
  const push = (map: Map<string, Coordinate[]>, mapKey: string, value: Coordinate) => {
    const list = map.get(mapKey)
    if (!list) {
      map.set(mapKey, [value])
      return
    }
    if (!list.some((item) => same(item, value))) list.push(value)
  }
  for (const [chapter, verses] of hebrewVerses) {
    for (let verse = 1; verse <= verses; verse += 1) {
      const from = start.get(key(chapter, verse)) as Coordinate
      const to = end.get(key(chapter, verse)) as Coordinate
      if (from.chapter > to.chapter || (from.chapter === to.chapter && from.verse > to.verse)) {
        fail(`${spec.name}: Hebrew ${chapter}:${verse} starts after it ends`)
        continue
      }
      const range: Coordinate[] = []
      if (from.chapter === to.chapter) {
        for (let display = from.verse; display <= to.verse; display += 1) {
          range.push({ chapter: from.chapter, verse: display })
        }
      } else {
        for (let display = from.verse; display <= counts[from.chapter - 1]; display += 1) {
          range.push({ chapter: from.chapter, verse: display })
        }
        for (let display = 1; display <= to.verse; display += 1) {
          range.push({ chapter: to.chapter, verse: display })
        }
      }
      for (const display of range) {
        if (
          display.chapter < 1 ||
          display.chapter > counts.length ||
          display.verse < 1 ||
          display.verse > counts[display.chapter - 1]
        ) {
          fail(
            `${spec.name}: Hebrew ${chapter}:${verse} displays outside English ` +
              `${display.chapter}:${display.verse}`,
          )
          continue
        }
        push(displays, key(display.chapter, display.verse), { chapter, verse })
        push(shown, key(chapter, verse), display)
      }
    }
  }
  for (const list of displays.values()) {
    list.sort((a, b) => a.chapter - b.chapter || a.verse - b.verse)
  }
  for (const list of shown.values()) {
    list.sort((a, b) => a.chapter - b.chapter || a.verse - b.verse)
  }

  return { spec, counts, hebrewVerses, entries, start, end, displays, shown }
}

/** The map's documented flags, derived only from the corpus. */
function expectedForward(data: BookData, chapter: number, verse: number):
  | (Coordinate & { combined?: true; partial?: true; unresolved?: true })
  | null {
  const hebrew = data.displays.get(key(chapter, verse))
  if (!hebrew?.length) return { chapter, verse, unresolved: true }
  const starters = hebrew.filter((candidate) => {
    const displays = data.shown.get(key(candidate.chapter, candidate.verse))
    return displays?.[0] ? same(displays[0], { chapter, verse }) : false
  })
  const first = starters[0] ?? hebrew[0]
  const spans = data.shown.get(key(first.chapter, first.verse)) ?? []
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(hebrew.length > 1 ? { combined: true as const } : {}),
    ...(!starters.length || (hebrew.length === 1 && spans.length > 1)
      ? { partial: true as const }
      : {}),
  }
}

function expectedReverse(data: BookData, chapter: number, verse: number):
  | (Coordinate & { chapterBoundary?: true; partial?: true; combined?: true })
  | null {
  const displays = data.shown.get(key(chapter, verse))
  if (!displays?.length) return null
  const first = displays[0]
  const shared = (data.displays.get(key(first.chapter, first.verse)) ?? []).length > 1
  return {
    chapter: first.chapter,
    verse: first.verse,
    ...(first.chapter !== chapter ? { chapterBoundary: true as const } : {}),
    ...(displays.length > 1 ? { partial: true as const } : {}),
    ...(shared ? { combined: true as const } : {}),
  }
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
        `H${source.chapter}:${formatRange(source.verseFrom, source.verseTo)} = ` +
        `E${formatRange(englishFrom, englishTo)}`
      )
    })
    .join('; ')
}

const verseMapPath = findWlc()
if (verseMapPath) {
  const verseMap = readFileSync(join(verseMapPath, 'VerseMap.xml'), 'utf8')
  const books: BookData[] = []
  for (const spec of BOOKS) {
    const data = readBook(verseMapPath, verseMap, spec)
    if (data) books.push(data)
  }

  let totalEntries = 0
  let totalChapters = 0
  let totalTableChapters = 0
  let totalSegments = 0
  let totalCombined = 0
  let totalWholeCombined = 0
  let totalSplit = 0
  let totalUnresolved = 0

  console.log(`WLC: ${verseMapPath}`)
  for (const data of books) {
    const affected: number[] = []
    for (let chapter = 1; chapter <= data.counts.length; chapter += 1) {
      const hasMissing = Array.from({ length: data.counts[chapter - 1] }, (_, index) =>
        data.displays.has(key(chapter, index + 1)),
      ).some((present) => !present)
      const hasMove = Array.from({ length: data.counts[chapter - 1] }, (_, index) => {
        const hebrew = data.displays.get(key(chapter, index + 1)) ?? []
        return hebrew.some((candidate) => !same(candidate, { chapter, verse: index + 1 }))
      }).some(Boolean)
      if (hasMissing || hasMove) affected.push(chapter)
    }
    const tableChapters = Object.keys(HEBREW_CHAPTER_SOURCES[data.spec.name] ?? {})
      .map(Number)
      .sort((left, right) => left - right)
    totalEntries += data.entries.length
    totalChapters += affected.length
    totalTableChapters += tableChapters.length

    console.log(
      `${data.spec.name}: ${data.entries.length} VerseMap entries, ` +
        `${affected.length} differing English chapters (${affected.join(', ') || 'none'}), ` +
        `${tableChapters.length} table entries`,
    )
    for (const chapter of tableChapters) {
      const sources = englishChapterSources(data.spec.name, chapter)
      totalSegments += sources.length
      const tag = affected.includes(chapter) ? '' : ' (Hebrew-side bound)'
      console.log(`  ${chapter}${tag}: ${describeSources(sources)}`)
    }

    // 1. Forward, every English verse.
    for (let chapter = 1; chapter <= data.counts.length; chapter += 1) {
      for (let verse = 1; verse <= data.counts[chapter - 1]; verse += 1) {
        const expected = expectedForward(data, chapter, verse)
        const got = englishToHebrewVerse(data.spec.name, chapter, verse)
        if (!expected) {
          fail(`${data.spec.name} ${chapter}:${verse}: the corpus has no expectation`)
          continue
        }
        if (expected.unresolved) totalUnresolved += 1
        if (!same(got, expected) || Boolean(got.combined) !== Boolean(expected.combined) ||
            Boolean(got.partial) !== Boolean(expected.partial) ||
            Boolean(got.unresolved) !== Boolean(expected.unresolved)) {
          fail(
            `${data.spec.name} ${chapter}:${verse}: expected ${JSON.stringify(expected)}, ` +
              `got ${JSON.stringify(got)}`,
          )
        }
      }
    }

    // 2. Reverse, every Hebrew verse.
    for (const [chapter, verses] of [...data.hebrewVerses].sort((a, b) => a[0] - b[0])) {
      for (let verse = 1; verse <= verses; verse += 1) {
        const expected = expectedReverse(data, chapter, verse)
        const got = hebrewToEnglishVerse(data.spec.name, chapter, verse)
        if (!expected) {
          fail(`${data.spec.name} Hebrew ${chapter}:${verse}: no English display`)
          continue
        }
        if (!same(got, expected) ||
            Boolean(got.chapterBoundary) !== Boolean(expected.chapterBoundary) ||
            Boolean(got.partial) !== Boolean(expected.partial) ||
            Boolean(got.combined) !== Boolean(expected.combined)) {
          fail(
            `${data.spec.name} Hebrew ${chapter}:${verse}: expected ${JSON.stringify(expected)}, ` +
              `got ${JSON.stringify(got)}`,
          )
        }
      }
    }

    // 3. Chapter sources, every chapter, in order. Identity chapters are
    // checked too: a source that moves a verse the corpus leaves alone fails.
    for (let chapter = 1; chapter <= data.counts.length; chapter += 1) {
      const expected: Array<Coordinate & { english: number }> = []
      for (let verse = 1; verse <= data.counts[chapter - 1]; verse += 1) {
        const hebrew = data.displays.get(key(chapter, verse)) ?? []
        for (const candidate of hebrew) {
          expected.push({ chapter: candidate.chapter, verse: candidate.verse, english: verse })
        }
      }
      const actual: Array<Coordinate & { english: number }> = []
      for (const source of englishChapterSources(data.spec.name, chapter)) {
        const hebrewMax = data.hebrewVerses.get(source.chapter)
        if (hebrewMax == null) {
          fail(`${data.spec.name} ${chapter}: source chapter ${source.chapter} is absent`)
          continue
        }
        const to = Math.min(source.verseTo, hebrewMax)
        for (let verse = source.verseFrom; verse <= to; verse += 1) {
          actual.push({
            chapter: source.chapter,
            verse,
            english: verse + source.displayOffset,
          })
        }
      }
      if (actual.length !== expected.length) {
        fail(
          `${data.spec.name} ${chapter}: sources expand to ${actual.length} verses, ` +
            `the corpus measures ${expected.length}`,
        )
        continue
      }
      for (let index = 0; index < expected.length; index += 1) {
        const want = expected[index]
        const got = actual[index]
        if (!same(want, got) || want.english !== got.english) {
          fail(
            `${data.spec.name} ${chapter}: position ${index + 1} should be English ` +
              `${want.english} = Hebrew ${want.chapter}:${want.verse}, sources give English ` +
              `${got.english} = Hebrew ${got.chapter}:${got.verse}`,
          )
          break
        }
      }
    }

    // Shape totals, reported once per book.
    for (const [displayKey, hebrew] of data.displays) {
      if (hebrew.length < 2) continue
      totalCombined += 1
      const [displayChapter, displayVerse] = displayKey.split(':').map(Number)
      const display = { chapter: displayChapter, verse: displayVerse }
      // Whole-verse combined: every Hebrew verse lies entirely in this English
      // verse. A boundary-inside-the-verse case has one verse starting earlier,
      // and is counted as partial below.
      if (
        hebrew.every((candidate) => {
          const hebrewKey = key(candidate.chapter, candidate.verse)
          return (
            same(data.start.get(hebrewKey) as Coordinate, display) &&
            same(data.end.get(hebrewKey) as Coordinate, display)
          )
        })
      ) {
        totalWholeCombined += 1
      }
    }
    for (const [hebrewKey, from] of data.start) {
      const to = data.end.get(hebrewKey) as Coordinate
      if (!same(from, to)) totalSplit += 1
    }
  }

  // A key the corpus cannot place is a stale map, not a coverage gap.
  const known = new Set(BOOKS.map((book) => book.name))
  for (const [book, chapters] of Object.entries(HEBREW_CHAPTER_SOURCES)) {
    if (!known.has(book)) {
      fail(`HEBREW_CHAPTER_SOURCES names an unknown book: ${book}`)
      continue
    }
    const chaptersKnown = books.find((data) => data.spec.name === book)
    if (!chaptersKnown) continue
    for (const chapterText of Object.keys(chapters)) {
      const chapter = Number(chapterText)
      if (chapter < 1 || chapter > chaptersKnown.counts.length) {
        fail(`${book}: HEBREW_CHAPTER_SOURCES has out-of-range chapter ${chapter}`)
      }
    }
  }

  console.log(
    `\nTotals: ${totalEntries} differing Hebrew verses, ${totalChapters} differing English ` +
      `chapters, ${totalTableChapters} table entries (${totalTableChapters - totalChapters} ` +
      `Hebrew-side bounds/anchors), ${totalSegments} chapter-source segments`,
  )
  console.log(
    `Shapes: ${totalCombined} combined displays (${totalWholeCombined} whole-verse, ` +
      `${totalCombined - totalWholeCombined} partial), ${totalSplit} split verses, ` +
      `${totalUnresolved} English verse(s) with no Hebrew verse`,
  )
} else {
  console.error('WLC corpus missing (looked for data/hebrew-raw/wlc and /tmp/wlc)')
  process.exitCode = 1
}

if (failures.length) {
  console.error(`\nFAIL: ${failures.length} historical-book versification problem(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('\nPASS: the historical-book map matches morphhb in both directions and at chapter level')
}
