/**
 * Re-derive the Daniel versification map from the WLC corpus.
 *
 * Run: npx tsx scripts/audit-daniel-versification.ts
 *
 * English Daniel 4 and 5 are each split across two Hebrew chapters, and English
 * Daniel 6 is shifted by one. `lib/bible/hebrew-versification.ts` hard-codes
 * that shape, so the corpus must be able to prove it rather than a commentary
 * repeating it. morphhb writes a KJV note on every Hebrew verse whose English
 * number differs:
 *
 *   <verse osisID="Dan.4.1">
 *     <note>KJV:Dan.4.4</note>
 *
 * That note is the whole witness. Every un-noted verse keeps its own number, so
 * the notes plus the chapter lengths give a complete bijection in both
 * directions. This script compares that measured bijection with the three
 * exported functions, checks `englishChapterSources` expands to exactly the
 * measured chapter contents, and exits 1 on any disagreement. It needs the same
 * WLC directory `npm run check:fidelity` needs (data/hebrew-raw/wlc, /tmp/wlc,
 * or WLC_DIR); it never touches the network or the database.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import {
  englishChapterSources,
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '../lib/bible/hebrew-versification'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

interface DanielChapter {
  /** Hebrew verse -> the KJV chapter/verse morphhb records, where they differ. */
  notes: Map<number, { chapter: number; verse: number }>
  verses: number
}

interface Coordinate {
  chapter: number
  verse: number
}

function findWlc(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name === 'Dan.xml')) return path
  }
  return null
}

function readDaniel(dir: string): Map<number, DanielChapter> {
  const xml = readFileSync(join(dir, 'Dan.xml'), 'utf8')
  const chapters = new Map<number, DanielChapter>()
  for (const chapter of xml.matchAll(/<chapter osisID="Dan\.(\d+)">([\s\S]*?)<\/chapter>/g)) {
    const notes = new Map<number, { chapter: number; verse: number }>()
    let verses = 0
    for (const verse of chapter[2].matchAll(/<verse osisID="Dan\.\d+\.(\d+)"[^>]*>([\s\S]*?)<\/verse>/g)) {
      const number = Number(verse[1])
      verses = Math.max(verses, number)
      const note = verse[2].match(/<note>KJV:Dan\.(\d+)\.(\d+)<\/note>/)
      if (note) notes.set(number, { chapter: Number(note[1]), verse: Number(note[2]) })
    }
    chapters.set(Number(chapter[1]), { notes, verses })
  }
  return chapters
}

const failures: string[] = []

function fail(message: string): void {
  failures.push(message)
}

const wlcDir = findWlc()
if (!wlcDir) {
  console.error('WLC corpus missing (looked for data/hebrew-raw/wlc and /tmp/wlc)')
  process.exitCode = 1
} else {
  const chapters = readDaniel(wlcDir)
  if (chapters.size !== 12) fail(`Dan.xml has ${chapters.size} chapters, expected 12`)

  // Build the corpus' own bijection. A noted Hebrew verse takes its KJV
  // coordinate; every other verse keeps its Hebrew number.
  const measuredEnglishToHebrew = new Map<string, Coordinate>()
  const measuredHebrewToEnglish = new Map<string, Coordinate>()
  const englishOf = (chapter: number, verse: number): Coordinate =>
    chapters.get(chapter)?.notes.get(verse) ?? { chapter, verse }

  for (const [chapter, data] of [...chapters].sort((a, b) => a[0] - b[0])) {
    for (let verse = 1; verse <= data.verses; verse += 1) {
      const english = englishOf(chapter, verse)
      const englishKey = `${english.chapter}|${english.verse}`
      const hebrewKey = `${chapter}|${verse}`
      if (measuredEnglishToHebrew.has(englishKey)) {
        fail(`English Daniel ${english.chapter}:${english.verse} is claimed by two Hebrew verses`)
      }
      measuredEnglishToHebrew.set(englishKey, { chapter, verse })
      measuredHebrewToEnglish.set(hebrewKey, english)
    }
  }

  // 1. Forward: every measured English coordinate must land on its Hebrew one.
  for (const [key, hebrew] of measuredEnglishToHebrew) {
    const [chapter, verse] = key.split('|').map(Number)
    const got = englishToHebrewVerse('Daniel', chapter, verse)
    if (got.chapter !== hebrew.chapter || got.verse !== hebrew.verse) {
      fail(
        `English Daniel ${chapter}:${verse}: corpus says Hebrew ${hebrew.chapter}:${hebrew.verse}, ` +
          `the map says ${got.chapter}:${got.verse}`,
      )
    }
  }

  // 2. Reverse: every measured Hebrew coordinate must land on its English one.
  // Hebrew 6:1 is the one verse whose reverse moves back a chapter, so it must
  // carry the boundary flag; no other verse may claim it.
  for (const [key, english] of measuredHebrewToEnglish) {
    const [chapter, verse] = key.split('|').map(Number)
    const got = hebrewToEnglishVerse('Daniel', chapter, verse)
    if (got.chapter !== english.chapter || got.verse !== english.verse) {
      fail(
        `Hebrew Daniel ${chapter}:${verse}: corpus says English ${english.chapter}:${english.verse}, ` +
          `the map says ${got.chapter}:${got.verse}`,
      )
    }
    const shouldFlag = chapter === 6 && verse === 1
    if (Boolean(got.chapterBoundary) !== shouldFlag) {
      fail(`Hebrew Daniel ${chapter}:${verse}: chapterBoundary should be ${shouldFlag}`)
    }
  }

  // 3. Chapter sources: expanding each source must reproduce the measured
  // pairs in order, which pins verseFrom, verseTo and displayOffset together.
  for (let chapter = 1; chapter <= 12; chapter += 1) {
    const englishCount = expectedVerseCount('daniel', chapter)
    const hebrewData = chapters.get(chapter)
    if (englishCount === null || !hebrewData) {
      fail(`Daniel ${chapter}: corpus is missing the chapter or the English verse count`)
      continue
    }
    const expected: Array<Coordinate & { english: number }> = []
    for (let verse = 1; verse <= englishCount; verse += 1) {
      const hebrew = measuredEnglishToHebrew.get(`${chapter}|${verse}`)
      if (!hebrew) {
        fail(`English Daniel ${chapter}:${verse} has no measured Hebrew coordinate`)
        continue
      }
      expected.push({ ...hebrew, english: verse })
    }

    const actual: Array<Coordinate & { english: number }> = []
    for (const source of englishChapterSources('Daniel', chapter)) {
      const sourceChapter = chapters.get(source.chapter)
      if (!sourceChapter) {
        fail(`Daniel ${chapter}: source chapter ${source.chapter} is not in the corpus`)
        continue
      }
      const to = Math.min(source.verseTo, sourceChapter.verses)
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
        `Daniel ${chapter}: the sources expand to ${actual.length} verses, ` +
          `the corpus measures ${expected.length}`,
      )
      continue
    }
    for (let index = 0; index < expected.length; index += 1) {
      const want = expected[index]
      const got = actual[index]
      if (got.chapter !== want.chapter || got.verse !== want.verse || got.english !== want.english) {
        fail(
          `Daniel ${chapter}: position ${index + 1} should be English ${want.english} = ` +
            `Hebrew ${want.chapter}:${want.verse}, the sources give English ${got.english} = ` +
            `Hebrew ${got.chapter}:${got.verse}`,
        )
      }
    }
  }

  // Report the measured map for every chapter, grouping contiguous runs so the
  // output reads as the versification shape rather than 66 loose coordinates.
  console.log(`WLC: ${wlcDir}`)
  for (let chapter = 1; chapter <= 12; chapter += 1) {
    const data = chapters.get(chapter)
    const englishCount = expectedVerseCount('daniel', chapter)
    if (!data || englishCount === null) continue
    const runs: string[] = []
    let run:
      | { englishFrom: number; englishTo: number; chapter: number; verseFrom: number; verseTo: number }
      | null = null
    for (let verse = 1; verse <= englishCount; verse += 1) {
      const hebrew = measuredEnglishToHebrew.get(`${chapter}|${verse}`)
      if (!hebrew) continue
      const moved = hebrew.chapter !== chapter || hebrew.verse !== verse
      if (!moved) {
        if (run) runs.push(formatRun(run))
        run = null
        continue
      }
      if (
        run &&
        hebrew.chapter === run.chapter &&
        hebrew.verse === run.verseTo + 1 &&
        verse === run.englishTo + 1
      ) {
        run.englishTo = verse
        run.verseTo = hebrew.verse
      } else {
        if (run) runs.push(formatRun(run))
        run = {
          englishFrom: verse,
          englishTo: verse,
          chapter: hebrew.chapter,
          verseFrom: hebrew.verse,
          verseTo: hebrew.verse,
        }
      }
    }
    if (run) runs.push(formatRun(run))
    if (runs.length === 0) {
      if (data.verses === englishCount) {
        console.log(
          `Daniel ${chapter}: English ${englishCount} = Hebrew ${data.verses} verses, unchanged`,
        )
      } else {
        // Chapter 3 is the only smooth chapter with extra Hebrew verses: the
        // three that English prints as 4:1–3. Name them so "unchanged" is not
        // read as "the Hebrew chapter is the same length".
        const target = measuredHebrewToEnglish.get(`${chapter}|${englishCount + 1}`)
        console.log(
          `Daniel ${chapter}: English ${englishCount} = Hebrew ${data.verses} verses, ` +
            `English 1–${englishCount} unchanged; Hebrew ${englishCount + 1}–${data.verses} ` +
            `are reported under English ${target?.chapter ?? '?'}`,
        )
      }
    } else {
      console.log(`Daniel ${chapter}: English ${englishCount} = Hebrew ${data.verses} verses`)
      for (const line of runs) console.log(`  ${line}`)
    }
  }
}

function formatRange(from: number, to: number): string {
  return from === to ? `${from}` : `${from}–${to}`
}

function formatRun(run: {
  englishFrom: number
  englishTo: number
  chapter: number
  verseFrom: number
  verseTo: number
}): string {
  return (
    `English ${formatRange(run.englishFrom, run.englishTo)} = ` +
    `Hebrew ${run.chapter}:${formatRange(run.verseFrom, run.verseTo)}`
  )
}

if (failures.length) {
  console.error(`\nFAIL: ${failures.length} Daniel-versification problem(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('\nPASS: the Daniel map matches morphhb in both directions and at chapter level')
}
