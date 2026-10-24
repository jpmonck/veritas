/**
 * Coverage gate for the stored original-language occurrence rows.
 *
 * Run: npm run audit:occurrences
 *
 * WHAT IT ASKS
 *
 * For every verse of `greek_occurrences`, `hebrew_occurrences` and
 * `aramaic_occurrences`: is the positioned `word_index` run contiguous, does it
 * start at 1, and does its length equal the number of words the source text
 * has? A run can be contiguous and still be short — Daniel 2:12 stored 1..12
 * for a 15-word verse and Ezra 4:9 stored 7 of 17 — so the count against the
 * source, not contiguity, is what catches the truncation.
 *
 * WHERE THE ROWS COME FROM
 *
 * The tables need credentials, so by default this gate re-derives the rows the
 * importers write from the corpora already in the repository and audits those.
 * That is not a weaker question: production's short runs were written by a
 * loader, so a derivation that emits a short run must fail before the loader
 * runs. The derivation reuses the importers' own parsers
 * (`scripts/lib/scripture-text.ts`, `scripts/lib/wlc-word-forms.ts`,
 * `scripts/load-stepbible-greek.ts`) and reports exactly which corpus verse
 * would be short, with both counts.
 *
 * Export DATABASE_URL / SUPABASE_DB_URL / POSTGRES_URL_NON_POOLING /
 * POSTGRES_URL to audit the tables themselves with the same judging code;
 * `--offline` (or `--scope=derived`) forces the derivation. No credential is
 * read from .env here, and CI exports none: the offline half is what CI
 * enforces.
 *
 * SOURCES (all local, the same files the importers and the other gates use)
 *   Greek        data/stepbible/TAGNT*.txt        (STEPBible TAGNT, New Testament)
 *   Hebrew       data/hebrew-raw/wlc or /tmp/wlc  (WLC / morphhb)
 *   Aramaic      the same WLC
 * A missing corpus is a failure, never a pass: "0 problems" from a corpus that
 * never loaded is the false green this gate exists to prevent.
 *
 * WHAT IS EXEMPT, AND WHY
 *
 * - Aramaic is judged on the union of `aramaic_occurrences` and
 *   `hebrew_occurrences` (`mergeOccurrenceRows`, Aramaic row wins by
 *   `word_index`). The Aramaic table is a partial derivative of the Hebrew one:
 *   its filter drops words that are not Aramaic-morph or not in
 *   `aramaic_words`, so it is structurally short and is not a defect on its own.
 *   Its standalone shape is printed as an exempt count, never as a failure.
 * - A run that starts after word 1 is exempt only when the source proves the
 *   head belongs to another language (Daniel 2:4 opens in Hebrew and switches
 *   to Aramaic at word 5; Genesis 31:47 is a Hebrew verse quoting an Aramaic
 *   place name) and the run reaches the source's last word. A dropped head, or
 *   a window that stops early, still fails.
 * - A verse with no source entry is counted as unjudged, not failed: the
 *   expected count is unknown, and guessing it is how a gate starts crying
 *   wolf.
 * - Ketiv/qere: WLC's written text is the ketiv. Where the margin reading has a
 *   different word count (30 verses today), the stored stream is still the
 *   ketiv and is complete at that count; the difference is reported, not
 *   failed.
 * - Greek KJV brackets: TAGNT prints the KJV coordinate of a word in square
 *   brackets (235 word lines) and the Majority/Orthodox placement in curly
 *   brackets (115). The loader drops the bracket, so each word is stored at its
 *   primary coordinate; the gate counts it there, which is the coordinate the
 *   table uses.
 *
 * Exits 1 on any unexempt finding, on a missing corpus, or on a database pass
 * that was asked for and could not complete.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { mergeOccurrenceRows } from '../lib/bible/occurrence-coverage'
import {
  auditOccurrenceCounts,
  shapeFromAggregate,
  shapeOccurrenceRows,
  type AuditVerse,
  type OccurrenceAuditReport,
  type OccurrenceFinding,
  type SourceVerse,
  type VerseShape,
} from './lib/occurrence-audit'
import { deriveWlcVerseRows, positionsToRows } from './lib/occurrence-derivation'
import { loadGreekCorpus, WLC_BOOKS } from './lib/scripture-text'
import { loadOrderedVerseReadings, loadOrderedVerseWords } from './lib/wlc-word-forms'

const HERE = typeof __dirname === 'string' ? __dirname : resolve(process.cwd(), 'scripts')
const ROOT = resolve(HERE, '..')

/** The TAGNT files, named as the loader and the other versification gates name them. */
const GREEK_FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]

/** The loader's book table. A code it does not know silently drops rows. */
const GREEK_BOOKS: Record<string, string> = {
  Mat: 'Matthew', Mrk: 'Mark', Luk: 'Luke', Jhn: 'John', Act: 'Acts', Rom: 'Romans',
  '1Co': '1 Corinthians', '2Co': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians',
  Php: 'Philippians', Col: 'Colossians', '1Th': '1 Thessalonians', '2Th': '2 Thessalonians',
  '1Ti': '1 Timothy', '2Ti': '2 Timothy', Tit: 'Titus', Phm: 'Philemon', Heb: 'Hebrews',
  Jas: 'James', '1Pe': '1 Peter', '2Pe': '2 Peter', '1Jn': '1 John', '2Jn': '2 John',
  '3Jn': '3 John', Jud: 'Jude', Rev: 'Revelation',
}

/** `<Book>.<Chapter>.<Verse>[alternates]#<position>=<form>\t…` */
const WORD_LINE =
  /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)((?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*)#(\d+)=(.+)$/

const failures: string[] = []
const warnings: string[] = []

function fail(message: string): void {
  failures.push(message)
}

function warn(message: string): void {
  warnings.push(message)
}

function keyOf(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

function splitKey(key: string): { book: string; chapter: number; verse: number } {
  const [book, chapter, verse] = key.split('|')
  return { book, chapter: Number(chapter), verse: Number(verse) }
}

function findGreekDir(): string | null {
  const candidates = [process.env.TAGNT_DIR, join(ROOT, 'data/stepbible'), '/tmp/stepbible'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && GREEK_FILES.every((file) => existsSync(join(path, file)))) return path
  }
  return null
}

function findWlcDir(): string | null {
  const candidates = [process.env.WLC_DIR, join(ROOT, 'data/hebrew-raw/wlc'), '/tmp/wlc'].filter(
    (path): path is string => !!path,
  )
  for (const path of candidates) {
    if (existsSync(path) && readdirSync(path).some((name) => name.endsWith('.xml'))) return path
  }
  return null
}

function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.SUPABASE_DB_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL
  )
}

// ---------------------------------------------------------------------------
// Offline sources
// ---------------------------------------------------------------------------

interface GreekSource {
  /** One entry per verse TA GNT places, keyed like the table. */
  verses: Map<string, SourceVerse>
  brackets: number
  curly: number
}

/**
 * The New Testament word count per verse from TAGNT's own word lines.
 *
 * The denominator is the number of *distinct positions* at the verse's primary
 * coordinate. TAGNT prints one headword per position per edition group, so two
 * editions disagreeing at one slot still occupy one position, and the loader
 * writes one row for it. Counting lines instead would overstate the verse.
 */
function readGreekSource(dir: string): GreekSource {
  const positions = new Map<string, Set<number>>()
  let brackets = 0
  let curly = 0

  for (const file of GREEK_FILES) {
    for (const line of readFileSync(join(dir, file), 'utf8').split('\n')) {
      const head = (line.split('\t')[0] || '').trim()
      const match = WORD_LINE.exec(head)
      if (!match) {
        // A line shaped like a word line that does not parse is how the loader
        // lost Acts 19:41; never skip it silently.
        if (/#\d+=/.test(head)) fail(`unparsed TAGNT word line: ${head}`)
        continue
      }
      const book = GREEK_BOOKS[match[1]]
      if (!book) {
        fail(`unknown TAGNT book code: ${match[1]}`)
        continue
      }
      if (match[4].includes('[')) brackets += 1
      if (match[4].includes('{')) curly += 1
      const key = keyOf(book, Number(match[2]), Number(match[3]))
      const set = positions.get(key) ?? new Set<number>()
      set.add(Number(match[5]))
      positions.set(key, set)
    }
  }

  const verses = new Map<string, SourceVerse>()
  for (const [key, set] of positions) {
    const list = [...set].sort((left, right) => left - right)
    verses.set(key, { words: list.length, startsAt: list[0] })
  }
  return { verses, brackets, curly }
}

interface WlcVerse {
  book: string
  chapter: number
  verse: number
  source: SourceVerse
  hebrew: number[]
  aramaic: number[]
}

interface WlcSource {
  /** Every written verse in the codex, with the rows each importer would write. */
  verses: WlcVerse[]
  ketivQereDiffer: number
  qereVerses: number
}

/**
 * Per-verse word counts for WLC, plus what each importer would emit.
 *
 * The written text (`ketiv` from `loadOrderedVerseReadings`) is the count.
 * `loadOrderedVerseWords` supplies the morphology that decides which words the
 * Aramaic importer would take. Two independent walks over the same bytes,
 * because they answer two different questions and must not be allowed to drift
 * together: if they disagree the count is ambiguous and the verse is a failure,
 * not a guess.
 */
function readWlcSource(dir: string): WlcSource {
  const verses: WlcVerse[] = []
  let ketivQereDiffer = 0
  let qereVerses = 0

  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml')
    .sort()

  for (const name of files) {
    const code = name.replace(/\.xml$/, '')
    const book = WLC_BOOKS[code]
    if (!book) {
      fail(`unknown WLC book code ${code} (${name}); its rows would be dropped silently`)
      continue
    }
    const xml = readFileSync(join(dir, name), 'utf8')
    const readings = new Map(
      loadOrderedVerseReadings(xml).map((verse) => [verse.osisID, verse] as const),
    )

    for (const verse of loadOrderedVerseWords(xml)) {
      const parts = verse.osisID.split('.')
      const chapter = Number(parts[1])
      const number = Number(parts[2])
      if (parts.length < 3 || !Number.isInteger(chapter) || !Number.isInteger(number)) {
        fail(`unrecognised WLC verse id ${verse.osisID} in ${name}`)
        continue
      }
      const key = keyOf(book, chapter, number)
      const reading = readings.get(verse.osisID)
      if (!reading) {
        fail(`${key}: the reading walk found no verse for ${verse.osisID}`)
        continue
      }
      if (reading.ketiv.length !== verse.words.length) {
        fail(
          `${key}: the written text has ${reading.ketiv.length} words but the morphology walk has ${verse.words.length}`,
        )
        continue
      }
      if (reading.qere) {
        qereVerses += 1
        if (reading.qere.length !== reading.ketiv.length) ketivQereDiffer += 1
      }

      const derived = deriveWlcVerseRows(verse)
      verses.push({
        book,
        chapter,
        verse: number,
        source: {
          // The count comes from the *reading* walk, not from the derivation:
          // two independent parses of the same bytes, so a traversal bug in
          // either one shows up as a mismatch instead of cancelling out.
          words: reading.ketiv.length,
          startsAt: 1,
          // Present only on a verse the Aramaic importer would touch, which is
          // also the population the Aramaic table covers. It is the proof that
          // a late start there is a language switch and not a lost head.
          ...(derived.aramaicPositions.length > 0
            ? { aramaicPositions: derived.aramaicPositions }
            : {}),
        },
        hebrew: derived.hebrew,
        aramaic: derived.aramaic,
      })
    }
  }

  return { verses, ketivQereDiffer, qereVerses }
}

/** The Greek table's derived rows: the loader's own `#position` stream. */
function derivedGreekVerses(source: Map<string, SourceVerse>, files: string[]): AuditVerse[] {
  const corpus = loadGreekCorpus(files)
  const byKey = new Map<string, AuditVerse>()

  for (const [key, verse] of source) {
    const { book, chapter, verse: number } = splitKey(key)
    const text = corpus.verses.get(keyOf(book, chapter, number))
    // A source verse with no emitted tokens is a whole-verse loss, and
    // `shapeOccurrenceRows([])` is what turns it into an `empty` finding.
    const rows = text?.positions ? positionsToRows(text.positions) : []
    byKey.set(key, {
      book,
      chapter,
      verse: number,
      shape: shapeOccurrenceRows(rows),
      source: verse,
    })
  }

  // A verse the loader emitted that the source cannot place is unjudged, not a
  // pass: report it so a book-code change cannot hide part of the table.
  for (const [key, text] of corpus.verses) {
    if (byKey.has(key)) continue
    byKey.set(key, {
      book: text.book,
      chapter: text.chapter,
      verse: text.verse,
      shape: shapeOccurrenceRows(positionsToRows(text.positions ?? [])),
      source: null,
    })
  }

  return [...byKey.values()]
}

interface AramaicDerivation {
  /** The union the reader serves: Aramaic rows, Hebrew rows backfilling holes. */
  union: AuditVerse[]
  /** The Aramaic table on its own, for the exempt structural count. */
  alone: AuditVerse[]
}

function derivedAramaicVerses(verses: WlcVerse[]): AramaicDerivation {
  const union: AuditVerse[] = []
  const alone: AuditVerse[] = []

  for (const verse of verses) {
    if (verse.source.aramaicPositions === undefined) continue
    const aramaic = positionsToRows(verse.aramaic)
    const hebrew = positionsToRows(verse.hebrew)
    const merged = mergeOccurrenceRows(aramaic, hebrew)
    const positions = merged.map((entry) => entry.position)
    const backfilled = merged.filter((entry) => entry.origin === 'backfill').length
    const base = { book: verse.book, chapter: verse.chapter, verse: verse.verse }

    union.push({
      ...base,
      shape: {
        // The union is a merged position set, so its row count is the merged
        // count. Unpositioned primary rows are added back in the database
        // scope, where they exist.
        total: merged.length,
        positioned: merged.length,
        distinct: new Set(positions).size,
        first: positions.length ? Math.min(...positions) : null,
        last: positions.length ? Math.max(...positions) : null,
        backfilled,
      },
      source: verse.source,
    })
    alone.push({ ...base, shape: shapeOccurrenceRows(aramaic), source: verse.source })
  }

  return { union, alone }
}

// ---------------------------------------------------------------------------
// Database scope
// ---------------------------------------------------------------------------

interface AggregateRow {
  book: string
  chapter: number
  verse: number
  total: number
  positioned: number
  distinct_positions: number
  first_position: number | null
  last_position: number | null
}

/**
 * Read the tables when a connection string was exported.
 *
 * The judging code is the offline code: the aggregate is turned into the same
 * `VerseShape` a derived row list produces. `count(*)` is load-bearing — an
 * unpositioned row is a failure, and a `count(word_index)`-only query would not
 * see it.
 */
async function databaseReports(sources: {
  greek: Map<string, SourceVerse>
  hebrew: Map<string, SourceVerse>
  aramaic: Map<string, SourceVerse>
}): Promise<OccurrenceAuditReport[]> {
  const url = databaseUrl()
  if (!url) return []
  const { Client } = await import('pg')
  const client = new Client({ connectionString: url })
  await client.connect()

  try {
    const reports: OccurrenceAuditReport[] = []

    for (const [table, language] of [
      ['greek_occurrences', 'greek'],
      ['hebrew_occurrences', 'hebrew'],
    ] as const) {
      const { rows } = await client.query<AggregateRow>(`
        select book, chapter, verse,
               count(*)::int as total,
               count(word_index)::int as positioned,
               count(distinct word_index)::int as distinct_positions,
               min(word_index)::int as first_position,
               max(word_index)::int as last_position
          from ${table}
         group by book, chapter, verse
         order by book, chapter, verse`)

      const source = language === 'greek' ? sources.greek : sources.hebrew
      const verses: AuditVerse[] = rows.map((row) => {
        const shape = shapeOfAggregate(row)
        return {
          book: row.book,
          chapter: row.chapter,
          verse: row.verse,
          shape,
          source: source.get(keyOf(row.book, row.chapter, row.verse)) ?? null,
        }
      })
      const seen = new Set(rows.map((row) => keyOf(row.book, row.chapter, row.verse)))
      const missing = [...source.keys()].filter((key) => !seen.has(key))
      if (rows.length === 0) {
        fail(`database table ${table} returned no verses; ${language} was NOT checked`)
      }
      if (missing.length > 0) {
        warn(
          `${table}: ${missing.length} source verse(s) have no rows at all (first: ${missing
            .slice(0, 5)
            .join(', ')}); an absent verse cannot be judged from an aggregate and is not counted as a pass`,
        )
      }
      reports.push(auditOccurrenceCounts(verses, { language, scope: 'database' }))
    }

    reports.push(await databaseAramaic(client, sources.aramaic))
    return reports
  } finally {
    await client.end()
  }
}

function shapeOfAggregate(row: AggregateRow): VerseShape {
  return shapeFromAggregate({
    total: Number(row.total),
    positioned: Number(row.positioned),
    distinct: Number(row.distinct_positions),
    first: row.first_position === null ? null : Number(row.first_position),
    last: row.last_position === null ? null : Number(row.last_position),
  })
}

interface PositionRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
}

/**
 * The Aramaic union, read from the two tables and merged with the same
 * `mergeOccurrenceRows` the runtime guard uses. Total rows include the
 * unpositioned legacy rows so they fail as `unpositioned` rather than vanish
 * when the merge drops them.
 */
async function databaseAramaic(
  client: {
    query: <T>(sql: string, values?: unknown[]) => Promise<{ rows: T[] }>
  },
  source: Map<string, SourceVerse>,
): Promise<OccurrenceAuditReport> {
  const aramaic = await client.query<PositionRow>(
    'select book, chapter, verse, word_index from aramaic_occurrences order by book, chapter, verse, word_index',
  )
  if (aramaic.rows.length === 0) {
    fail('database table aramaic_occurrences returned no rows; aramaic was NOT checked')
  }
  const books = [...new Set(aramaic.rows.map((row) => row.book))]
  const hebrew = books.length
    ? await client.query<PositionRow>(
        `select book, chapter, verse, word_index
           from hebrew_occurrences
          where word_index is not null and book = any($1::text[])`,
        [books],
      )
    : { rows: [] as PositionRow[] }

  const aramaicByVerse = new Map<string, PositionRow[]>()
  for (const row of aramaic.rows) {
    const key = keyOf(row.book, row.chapter, row.verse)
    aramaicByVerse.set(key, [...(aramaicByVerse.get(key) ?? []), row])
  }
  const hebrewByVerse = new Map<string, PositionRow[]>()
  for (const row of hebrew.rows) {
    const key = keyOf(row.book, row.chapter, row.verse)
    hebrewByVerse.set(key, [...(hebrewByVerse.get(key) ?? []), row])
  }

  const verses: AuditVerse[] = []
  for (const [key, rows] of aramaicByVerse) {
    const { book, chapter, verse } = splitKey(key)
    const primary = rows.filter((row) => typeof row.word_index === 'number')
    const companion = hebrewByVerse.get(key) ?? []
    const merged = mergeOccurrenceRows(primary, companion)
    const positions = merged.map((entry) => entry.position)
    const unpositioned = rows.length - primary.length
    verses.push({
      book,
      chapter,
      verse,
      shape: {
        // Rows the union holds, plus the primary rows the merge had to drop
        // because they have no position: those must fail as `unpositioned`
        // rather than disappear into the merge.
        total: merged.length + unpositioned,
        positioned: merged.length,
        distinct: new Set(positions).size,
        first: positions.length ? Math.min(...positions) : null,
        last: positions.length ? Math.max(...positions) : null,
        backfilled: merged.filter((entry) => entry.origin === 'backfill').length,
      },
      source: source.get(key) ?? null,
    })
  }

  return auditOccurrenceCounts(verses, { language: 'aramaic', scope: 'database' })
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function countByKind(findings: ReadonlyArray<OccurrenceFinding>): string {
  if (findings.length === 0) return 'none'
  const counts = new Map<string, number>()
  for (const finding of findings) counts.set(finding.kind, (counts.get(finding.kind) ?? 0) + 1)
  return [...counts].map(([kind, count]) => `${count} ${kind}`).join(', ')
}

function printReport(report: OccurrenceAuditReport, limit = 15): void {
  console.log('')
  console.log(
    `${report.language} (${report.scope}): ${report.verses} verses / ${report.rows} rows, ` +
      `${report.positionedRows} positioned, ${report.complete} complete, ` +
      `${report.unjudged} unjudged, ${report.findings.length} finding(s)`,
  )
  if (report.backfilledRows > 0) {
    console.log(
      `  ${report.backfilledRows} word(s) restored from hebrew_occurrences by the union (Aramaic row wins)`,
    )
  }
  for (const window of report.windows.slice(0, limit)) {
    console.log(
      `  exempt mid-verse window: ${window.book} ${window.chapter}:${window.verse} starts at word ` +
        `${window.first} of ${window.expected} (${window.reason})`,
    )
  }
  for (const finding of report.findings.slice(0, limit)) {
    console.log(
      `  ${finding.kind.toUpperCase()} ${finding.book} ${finding.chapter}:${finding.verse}: ` +
        `stored ${finding.stored}, source ${finding.expected ?? 'unknown'} — ${finding.note}`,
    )
  }
  if (report.findings.length > limit) {
    console.log(`  … and ${report.findings.length - limit} more`)
  }
}

function collectFailures(report: OccurrenceAuditReport): void {
  for (const finding of report.findings) {
    fail(
      `${report.language} ${report.scope}: ${finding.kind} at ${finding.book} ${finding.chapter}:${finding.verse} ` +
        `(stored ${finding.stored}, source ${finding.expected ?? 'unknown'}): ${finding.note}`,
    )
  }
}

function main(): void {
  void run().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}

async function run(): Promise<void> {
  const scopeArgument = process.argv.find((argument) => argument.startsWith('--scope='))
  const wantsDatabase = scopeArgument === '--scope=database'
  const offline = process.argv.includes('--offline') || scopeArgument === '--scope=derived'
  const url = offline ? undefined : databaseUrl()
  if (wantsDatabase && !offline && !url) {
    fail(
      '--scope=database was requested but no connection string is exported ' +
        '(DATABASE_URL, SUPABASE_DB_URL, POSTGRES_URL_NON_POOLING or POSTGRES_URL); the tables were NOT read',
    )
  }

  const greekDir = findGreekDir()
  const wlcDir = findWlcDir()
  if (!greekDir) {
    fail('TAGNT corpus missing (looked for data/stepbible, /tmp/stepbible and TAGNT_DIR); greek was NOT checked')
  }
  if (!wlcDir) {
    fail('WLC corpus missing (looked for data/hebrew-raw/wlc, /tmp/wlc and WLC_DIR); hebrew and aramaic were NOT checked')
  }

  const source: {
    greek: Map<string, SourceVerse>
    hebrew: Map<string, SourceVerse>
    aramaic: Map<string, SourceVerse>
  } = { greek: new Map(), hebrew: new Map(), aramaic: new Map() }

  const reports: OccurrenceAuditReport[] = []
  const diagnostics: string[] = []
  let databaseState: 'skipped' | 'failed' | 'read' = url ? 'failed' : 'skipped'

  if (greekDir) {
    const greek = readGreekSource(greekDir)
    source.greek = greek.verses
    try {
      reports.push(
        auditOccurrenceCounts(
          derivedGreekVerses(greek.verses, GREEK_FILES.map((file) => join(greekDir, file))),
          { language: 'greek', scope: 'derived' },
        ),
      )
    } catch (error) {
      fail(`greek derivation failed: ${(error as Error).message.split('\n')[0]}`)
    }
    diagnostics.push(
      `greek: ${greek.brackets} TAGNT word line(s) carry a square-bracket KJV coordinate and ` +
        `${greek.curly} a curly-bracket Majority placement; each is counted at its primary coordinate, ` +
        'which is the coordinate the loader stores',
    )
  }

  if (wlcDir) {
    const wlc = readWlcSource(wlcDir)
    for (const verse of wlc.verses) {
      source.hebrew.set(keyOf(verse.book, verse.chapter, verse.verse), verse.source)
    }

    reports.push(
      auditOccurrenceCounts(
        wlc.verses.map((verse) => ({
          book: verse.book,
          chapter: verse.chapter,
          verse: verse.verse,
          shape: shapeOccurrenceRows(positionsToRows(verse.hebrew)),
          source: verse.source,
        })),
        { language: 'hebrew', scope: 'derived' },
      ),
    )

    const aramaic = derivedAramaicVerses(wlc.verses)
    for (const verse of aramaic.union) {
      source.aramaic.set(keyOf(verse.book, verse.chapter, verse.verse), verse.source as SourceVerse)
    }
    reports.push(auditOccurrenceCounts(aramaic.union, { language: 'aramaic', scope: 'derived' }))

    const alone = auditOccurrenceCounts(aramaic.alone, { language: 'aramaic', scope: 'derived' })
    diagnostics.push(
      `aramaic table alone (EXEMPT — judged on the union with hebrew_occurrences): ` +
        `${alone.verses} verses / ${alone.rows} rows, ${countByKind(alone.findings)}; ` +
        `${alone.windows.length} mid-verse start(s)` +
        (alone.windows.length
          ? `: ${alone.windows
              .map((window) => `${window.book} ${window.chapter}:${window.verse} at word ${window.first}/${window.expected}`)
              .join(', ')}`
          : ''),
    )
    const shortAlone = alone.findings.filter((finding) => finding.kind === 'short')
    if (shortAlone.length > 0) {
      diagnostics.push(
        `  contiguous but short in that table (exempt: the Hebrew table supplies the tail): ` +
          `${shortAlone
            .slice(0, 8)
            .map((finding) => `${finding.book} ${finding.chapter}:${finding.verse} ${finding.stored}/${finding.expected}`)
            .join(', ')}${shortAlone.length > 8 ? `, … ${shortAlone.length - 8} more` : ''}`,
      )
    }
    diagnostics.push(
      `ketiv/qere: ${wlc.qereVerses} WLC verse(s) carry a margin reading, ${wlc.ketivQereDiffer} of them with a ` +
        'different word count from the written text; the stored stream is the written text, so a complete ' +
        'ketiv run is accepted (reported, not failed)',
    )
  }

  if (url) {
    try {
      reports.push(...(await databaseReports(source)))
      databaseState = 'read'
    } catch (error) {
      databaseState = 'failed'
      fail(`database occurrence check failed (${(error as Error).message.split('\n')[0]})`)
    }
  }

  console.log('occurrence coverage: stored word runs vs the source text')
  console.log(
    `scope: ${
      databaseState === 'read'
        ? 'derived rows AND the database tables'
        : databaseState === 'failed'
          ? 'derived rows only (the database pass was attempted and failed; see failures)'
          : 'derived rows from the local corpora (no credentials)'
    }`,
  )
  if (greekDir) console.log(`greek corpus: ${greekDir}`)
  if (wlcDir) console.log(`hebrew/aramaic corpus: ${wlcDir} (${readWlcBookCount(wlcDir)} books)`)
  console.log('')
  console.log('language  scope     verses      rows  positioned  complete  unjudged  findings')
  for (const report of reports) {
    console.log(
      `${report.language.padEnd(9)} ${report.scope.padEnd(9)} ${String(report.verses).padStart(6)} ` +
        `${String(report.rows).padStart(9)} ${String(report.positionedRows).padStart(11)} ` +
        `${String(report.complete).padStart(9)} ${String(report.unjudged).padStart(9)} ` +
        `${String(report.findings.length).padStart(9)}`,
    )
  }

  for (const report of reports) {
    if (report.findings.length > 0) printReport(report)
    collectFailures(report)
  }

  if (diagnostics.length > 0) {
    console.log('')
    console.log('exempt / ambiguous (reported, never a failure):')
    for (const line of diagnostics) console.log(`  ${line}`)
  }
  if (warnings.length > 0) {
    console.log('')
    console.log('warnings:')
    for (const line of warnings) console.log(`  ${line}`)
  }

  console.log('')
  if (databaseState === 'skipped') {
    console.log(
      'database: skipped (the tables themselves were NOT read; export DATABASE_URL, SUPABASE_DB_URL, ' +
        'POSTGRES_URL_NON_POOLING or POSTGRES_URL to audit the stored rows, or pass --offline to keep this scope)',
    )
  } else if (databaseState === 'failed') {
    console.log('database: connection or query failed; no stored table was audited (see failures)')
  } else {
    console.log('database: read with the same checks as the derived rows')
  }

  if (failures.length > 0) {
    console.error('')
    console.error(`FAIL: ${failures.length} occurrence coverage problem(s)`)
    for (const failure of failures) console.error(`  - ${failure}`)
    process.exitCode = 1
  } else {
    console.log('')
    console.log(
      'PASS: every judged verse has a contiguous 1..N run whose length matches the source text' +
        (databaseState === 'read' ? '' : ' (derived rows; the stored tables were not read)'),
    )
  }
}

function readWlcBookCount(dir: string): number {
  return readdirSync(dir).filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml').length
}

main()
