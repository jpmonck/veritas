/**
 * Re-derive the psalm superscription map from the WLC corpus.
 *
 * Run: npx tsx scripts/audit-psalm-superscriptions.ts
 *
 * `lib/bible/hebrew-versification.ts` shifts English psalm verses by one (or
 * two) where the MT prints the superscription as its own verse. That map is
 * data, not a rule: Psalm 23 has a title but it shares Hebrew verse 1 with the
 * first line, so nothing moves, and Psalm 13's six Hebrew verses also produce
 * six English verses because English splits Hebrew 13:6. The only reliable
 * in-corpus witness is morphhb's own KJV note, written on every Hebrew verse
 * whose English number differs:
 *
 *   <verse osisID="Ps.3.2">
 *     <note>KJV:Ps.3.1</note>
 *
 * This script reads those notes and the English chapter lengths the app already
 * trusts (`lib/bible/chapter-verse-counts.ts`), derives the shift for all 150
 * psalms, and exits 1 if the hard-coded map disagrees. It needs the same WLC
 * directory `npm run check:fidelity` needs (data/hebrew-raw/wlc, /tmp/wlc, or
 * WLC_DIR); it never touches the network or the database.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { PSALM_SUPERSCRIPTION_VERSES } from '../lib/bible/hebrew-versification'
import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

interface PsalmChapter {
  /** Hebrew verse -> the KJV number morphhb records for it, when it differs. */
  notes: Map<number, number>
  verses: number
}

function findWlc(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name === 'Ps.xml')) return path
  }
  return null
}

function readPsalms(dir: string): Map<number, PsalmChapter> {
  const xml = readFileSync(join(dir, 'Ps.xml'), 'utf8')
  const chapters = new Map<number, PsalmChapter>()
  for (const chapter of xml.matchAll(/<chapter osisID="Ps\.(\d+)">([\s\S]*?)<\/chapter>/g)) {
    const notes = new Map<number, number>()
    let verses = 0
    for (const verse of chapter[2].matchAll(/<verse osisID="Ps\.\d+\.(\d+)"[^>]*>([\s\S]*?)<\/verse>/g)) {
      const number = Number(verse[1])
      verses = Math.max(verses, number)
      const note = verse[2].match(/<note>KJV:Ps\.\d+\.(\d+)<\/note>/)
      if (note) notes.set(number, Number(note[1]))
    }
    chapters.set(Number(chapter[1]), { notes, verses })
  }
  return chapters
}

const failures: string[] = []
const measured: number[] = []

function fail(message: string): void {
  failures.push(message)
}

const wlcDir = findWlc()
if (!wlcDir) {
  console.error('WLC corpus missing (looked for data/hebrew-raw/wlc and /tmp/wlc)')
  process.exitCode = 1
} else {
  const chapters = readPsalms(wlcDir)
  if (chapters.size !== 150) fail(`Ps.xml has ${chapters.size} chapters, expected 150`)

  for (const [chapter, data] of [...chapters].sort((a, b) => a[0] - b[0])) {
    const english = expectedVerseCount('psalms', chapter)
    if (english === null) {
      fail(`Psalm ${chapter}: no English verse count`)
      continue
    }
    const firstNote = data.notes.size ? Math.min(...data.notes.keys()) : null
    const shift = firstNote !== null && firstNote > 1 ? firstNote - 1 : 0
    const stored = PSALM_SUPERSCRIPTION_VERSES.get(chapter) ?? 0

    // Every note morphhb writes must describe the same shift.
    for (const [verse, kjv] of data.notes) {
      if (verse - shift !== kjv) {
        fail(`Psalm ${chapter}: Hebrew ${verse} is KJV ${kjv}, which breaks the shift of ${shift}`)
      }
    }

    if (chapter === 13) {
      // The one split chapter. Six Hebrew verses, six English verses: the title
      // verse is Hebrew 1 and Hebrew 6 supplies English 5 and 6. A constant
      // shift cannot represent it, so the map must stay empty for this chapter.
      if (data.verses !== 6 || english !== 6) {
        fail(`Psalm 13: expected 6 Hebrew and 6 English verses, got ${data.verses} and ${english}`)
      }
      if (stored !== 0) fail('Psalm 13: the split chapter must not be in the constant-shift map')
      continue
    }

    if (shift === 0) {
      if (stored !== 0) fail(`Psalm ${chapter}: measured no shift but the map says ${stored}`)
      if (data.verses !== english) {
        fail(`Psalm ${chapter}: measured no shift but ${data.verses} Hebrew vs ${english} English verses`)
      }
      continue
    }

    measured.push(chapter)
    if (stored !== shift) {
      fail(`Psalm ${chapter}: measured a shift of ${shift} but the map says ${stored}`)
    }
    if (data.verses - english !== shift) {
      fail(
        `Psalm ${chapter}: shift ${shift} but ${data.verses} Hebrew vs ${english} English verses ` +
          '(a split or merged verse makes this chapter irregular)',
      )
    }
  }

  // A stale entry is as bad as a missing one: every chapter in the map is a
  // psalm whose title is a separate verse, and every such psalm is in the map.
  for (const chapter of PSALM_SUPERSCRIPTION_VERSES.keys()) {
    if (!measured.includes(chapter)) {
      fail(`Psalm ${chapter}: the map shifts it but the corpus shows no separate title verse`)
    }
  }

  const doubled = [...PSALM_SUPERSCRIPTION_VERSES.values()].filter((offset) => offset === 2).length
  console.log(`WLC: ${wlcDir}`)
  console.log(
    `Psalm superscription verses of two: ${doubled}; of one: ${PSALM_SUPERSCRIPTION_VERSES.size - doubled}`,
  )
  console.log(`Shifted psalms measured: ${measured.length} (plus Psalm 13, irregular)`)
  console.log(measured.join(', '))
}

if (failures.length) {
  console.error(`\nFAIL: ${failures.length} psalm-versification problem(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exitCode = 1
} else {
  console.log('\nPASS: the psalm superscription map matches morphhb')
}
