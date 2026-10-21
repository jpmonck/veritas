/**
 * Repair positional holes in `greek_occurrences`.
 *
 * Cause
 * -----
 * `scripts/load-stepbible-greek.ts` keys every row on the TAGNT `#<position>`
 * number, but it used to keep a line only when it was in Nestle/NA28. Positions
 * are shared across the editions that TAGNT amalgamates, so a position attested
 * only by TR/Byz had no Nestle line and was dropped outright. The stored verse
 * was therefore shorter than the source and its position sequence had holes:
 *
 *   Acts 10:1  position 4  ἦν       (type k, editions TR+Byz)
 *   Acts 19:30 position 1  Τοῦ      (type k, editions TR+Byz)
 *   Acts 2:31  positions 11-13 ἡ ψυχὴ αὐτοῦ (type K, editions TR+Byz)
 *   Romans 1:16 positions 6-7 τοῦ χριστοῦ  (type K, editions TR+Byz)
 *
 * The loader no longer filters on edition, so a reload cannot reintroduce these
 * holes. `scripts/repair-greek-verses.ts` reuses that same `parseFile`, and with
 * the filter gone its "expected" set now matches TAGNT, so it reports nothing.
 * This script exists to fill a table that was written by the old loader: it
 * parses the cached TAGNT files itself, keeps one token per position regardless
 * of edition, and prefers the Nestle/NA28 reading when two editions disagree at
 * the same position.
 *
 * Edition caveat: this table is NOT a Nestle/NA28 witness
 * -------------------------------------------------------
 * `greek_occurrences` has no edition column. A repaired verse stores the
 * amalgamated TAGNT sequence: Nestle/NA28 words in their Nestle order, with
 * TR/Byz-only tokens filling the positions Nestle does not have. Reading the
 * rows positionally therefore gives a text that mixes NA28 with TR/Byz-only
 * words, and a Nestle phrase can have a TR/Byz word between its words
 * (John 1:26: μέσος [δὲ] ὑμῶν, where δὲ is TR/Byz). That is the right corpus for
 * matching the course lessons, which quote Nestle readings while the table is
 * also used to look words up, but it must not be cited as a critical-text
 * witness. An audit that needs Nestle contiguity has to read TAGNT's Nestle/NA28
 * lines directly (as `scripts/load-stepbible-greek.ts` marks them with
 * `inNestle`/`inNA28`, or a future edition column would), never the raw
 * positional sequence of this table.
 *
 * What it does
 * ------------
 * Scans every book stored in `greek_occurrences`, compares its positions with
 * the complete TAGNT sequence, and INSERTs the absent positions only. It never
 * deletes and never updates an existing row. Running it twice is a no-op.
 * Wholly absent verses (TR/Byz-only verses such as John 5:4, which have no rows
 * at all) are reported separately and left alone: they are not a hole inside an
 * existing verse, and filling them would insert a whole verse that the Nestle
 * corpus never had.
 *
 * Usage
 * -----
 *   npx tsx scripts/repair-greek-occurrence-gaps.ts --report   # write /tmp/grk-gap-report.txt
 *   npx tsx scripts/repair-greek-occurrence-gaps.ts            # dry run
 *   npx tsx scripts/repair-greek-occurrence-gaps.ts --apply    # insert missing positions
 *   npx tsx scripts/repair-greek-occurrence-gaps.ts --verify   # gap scan + the three known verses
 *   npx tsx scripts/repair-greek-occurrence-gaps.ts --books=Acts,Romans
 *
 * Books with no TAGNT coverage (for example the LXX Jonah in the same table)
 * are reported and left untouched; no text is invented.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { editionNames, linkToken, parseVariants, wordIds, type TokenVariant } from './load-stepbible-greek'

const FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]
const DATA_DIR = fileURLToPath(new URL('../data/stepbible/', import.meta.url))

const BOOKS: Record<string, string> = {
  Mat: 'Matthew', Mrk: 'Mark', Luk: 'Luke', Jhn: 'John', Act: 'Acts', Rom: 'Romans',
  '1Co': '1 Corinthians', '2Co': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians',
  Php: 'Philippians', Col: 'Colossians', '1Th': '1 Thessalonians', '2Th': '2 Thessalonians',
  '1Ti': '1 Timothy', '2Ti': '2 Timothy', Tit: 'Titus', Phm: 'Philemon', Heb: 'Hebrews',
  Jas: 'James', '1Pe': '1 Peter', '2Pe': '2 Peter', '1Jn': '1 John', '2Jn': '2 John',
  '3Jn': '3 John', Jud: 'Jude', Rev: 'Revelation',
}

/** `<Book>.<Chapter>.<Verse>[<alternates>]#<Position>=<type>`; see the loader. */
const WORD_LINE = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)((?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*)#(\d+)=(.+)$/
const ALTERNATE = /^(?:\((\d+)\.(\d+)\)|\[(\d+)\.(\d+)\]|\{(\d+)\.(\d+)\})$/
const SUFFIX = /[(\[{][^)\]}]*[)\]}]/g

interface Token {
  book: string
  chapter: number
  verse: number
  position: number
  form: string
  strongs: string
  lemma: string
  morph: string
  nestle: boolean
  editions: string[]
  variants: TokenVariant[]
}

interface Verse {
  book: string
  chapter: number
  verse: number
  tokens: Token[]
}

interface StoredVerse {
  book: string
  chapter: number
  verse: number
  positions: Set<number>
}

function loadEnv() {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

function inNestle(type: string): boolean {
  return /n/i.test(type.replace(/\([^)]*\)/g, ''))
}

function inNA28(editions: string): boolean {
  return editions.split('+').some((edition) => edition.trim() === 'NA28')
}

function simpleStrongs(raw: string): string | null {
  const match = raw.trim().match(/^([GH])0*(\d+)/i)
  if (!match) return null
  return `${match[1].toUpperCase()}${Number(match[2])}`
}

/** Same derivation as the loader, so new rows use the stored convention. */
function greekForm(cell: string): string {
  return cell.split(' (')[0].replace(/[.,;:··]+$/u, '').trim()
}

/**
 * Parse both TAGNT files and return one token per (verse, position).
 * Unlike the loader's `parseFile` this does NOT filter on edition: a position
 * attested only by TR/Byz is part of the verse's positional sequence.
 */
export function parseComplete(): { verses: Map<string, Verse>; lines: number; unparsed: string[]; unknownBooks: string[] } {
  const byVerse = new Map<string, Verse>()
  const unparsed: string[] = []
  const unknownBooks = new Set<string>()
  let lines = 0
  for (const name of FILES) {
    for (const line of readFileSync(`${DATA_DIR}${name}`, 'utf8').split('\n')) {
      const parts = line.split('\t')
      const head = parts[0] || ''
      const match = head.match(WORD_LINE)
      if (!match) {
        if (/#\d+=/.test(head)) unparsed.push(head)
        continue
      }
      const [, code, chapter, verse, suffixes, position, type] = match
      if (suffixes && !(suffixes.match(SUFFIX) || []).every((alternate) => ALTERNATE.test(alternate))) {
        unparsed.push(head)
        continue
      }
      const book = BOOKS[code]
      if (!book) {
        unknownBooks.add(code)
        continue
      }
      const form = greekForm(parts[1] || '')
      if (!form) continue
      const grammar = parts[3] || ''
      const dictionary = parts[4] || ''
      const strongs = simpleStrongs(parts[11] || '') || simpleStrongs(grammar.split('=')[0] || '')
      const token: Token = {
        book,
        chapter: Number(chapter),
        verse: Number(verse),
        position: Number(position),
        form,
        strongs: strongs || '',
        lemma: dictionary.split('=')[0]?.split(',')[0]?.trim() || '',
        morph: grammar.includes('=') ? grammar.slice(grammar.indexOf('=') + 1) : '',
        nestle: inNestle(type) || inNA28(parts[5] || ''),
        editions: editionNames(parts[5] || ''),
        variants: parseVariants(parts[6] || ''),
      }
      lines += 1
      const key = `${book}|${token.chapter}|${token.verse}`
      let entry = byVerse.get(key)
      if (!entry) {
        entry = { book, chapter: token.chapter, verse: token.verse, tokens: [] }
        byVerse.set(key, entry)
      }
      const index = entry.tokens.findIndex((item) => item.position === token.position)
      if (index < 0) {
        entry.tokens.push(token)
      } else if (token.nestle && !entry.tokens[index].nestle) {
        // Two editions share a position (a textual variant). The loader kept
        // the Nestle reading; keep that preference so repaired rows agree with
        // the rows already stored for the same verse.
        entry.tokens[index] = token
      }
    }
  }
  for (const entry of byVerse.values()) entry.tokens.sort((a, b) => a.position - b.position)
  return { verses: byVerse, lines, unparsed, unknownBooks: [...unknownBooks] }
}

interface GapStats {
  book: string
  verses: number
  holeVerses: number
  internalMissing: number
  finalMissing: number
  totalMissing: number
  extraPositions: number
  wholeVersesAbsent: number
  absentVerseTokens: number
}

interface ScanResult {
  grouped: Map<string, StoredVerse>
  rows: number
  duplicates: number
}

async function scanStored(db: SupabaseClient): Promise<ScanResult> {
  const grouped = new Map<string, StoredVerse>()
  const seen = new Set<string>()
  const page = 1000
  let rows = 0
  let duplicates = 0
  for (let from = 0; ; from += page) {
    const { data, error } = await db
      .from('greek_occurrences')
      .select('book,chapter,verse,position')
      .order('book')
      .order('chapter')
      .order('verse')
      .order('position')
      .range(from, from + page - 1)
    if (error) throw new Error(`scan greek_occurrences: ${error.message}`)
    for (const row of (data || []) as Array<{ book: string; chapter: number; verse: number; position: number | null }>) {
      rows += 1
      if (row.position === null) continue
      const key = `${row.book}|${row.chapter}|${row.verse}`
      let entry = grouped.get(key)
      if (!entry) {
        entry = { book: row.book, chapter: Number(row.chapter), verse: Number(row.verse), positions: new Set() }
        grouped.set(key, entry)
      }
      const cell = `${key}|${row.position}`
      if (seen.has(cell)) duplicates += 1
      seen.add(cell)
      entry.positions.add(Number(row.position))
    }
    if (!data || data.length < page) break
  }
  return { grouped, rows, duplicates }
}

function computeStats(expected: Map<string, Verse>, stored: Map<string, StoredVerse>): GapStats[] {
  const books = new Map<string, GapStats>()
  for (const verse of expected.values()) {
    const stats = books.get(verse.book) || {
      book: verse.book,
      verses: 0,
      holeVerses: 0,
      internalMissing: 0,
      finalMissing: 0,
      totalMissing: 0,
      extraPositions: 0,
      wholeVersesAbsent: 0,
      absentVerseTokens: 0,
    }
    stats.verses += 1
    const key = `${verse.book}|${verse.chapter}|${verse.verse}`
    const have = stored.get(key)?.positions
    if (!have || have.size === 0) {
      // A whole verse with no rows is a different defect from a hole inside a
      // stored verse: it is counted on its own and never folded into the hole
      // totals, so "0 missing tokens" cannot coexist with a gap banner.
      stats.wholeVersesAbsent += 1
      stats.absentVerseTokens += verse.tokens.length
      books.set(verse.book, stats)
      continue
    }
    const expectedPositions = new Set(verse.tokens.map((token) => token.position))
    const maxStored = Math.max(...have)
    let missing = 0
    for (const position of expectedPositions) {
      if (have.has(position)) continue
      missing += 1
      if (position < maxStored) stats.internalMissing += 1
      else stats.finalMissing += 1
    }
    for (const position of have) if (!expectedPositions.has(position)) stats.extraPositions += 1
    if (missing > 0) stats.holeVerses += 1
    stats.totalMissing += missing
    books.set(verse.book, stats)
  }
  // Verses in the table that TAGNT does not cover still count as stored verses.
  for (const verse of stored.values()) {
    if (expected.has(`${verse.book}|${verse.chapter}|${verse.verse}`)) continue
    const stats = books.get(verse.book)
    if (stats) stats.verses += 1
  }
  return [...books.values()].sort((a, b) => a.book.localeCompare(b.book))
}

function missingTokens(verse: Verse, have: Set<number> | undefined): Token[] {
  return verse.tokens.filter((token) => !have?.has(token.position))
}

function report(
  stats: GapStats[],
  expected: Map<string, Verse>,
  stored: Map<string, StoredVerse>,
  uncoveredBooks: Map<string, number>,
  path: string | null,
) {
  const totals = stats.reduce(
    (acc, row) => ({
      verses: acc.verses + row.verses,
      holeVerses: acc.holeVerses + row.holeVerses,
      internalMissing: acc.internalMissing + row.internalMissing,
      finalMissing: acc.finalMissing + row.finalMissing,
      totalMissing: acc.totalMissing + row.totalMissing,
      extraPositions: acc.extraPositions + row.extraPositions,
      wholeVersesAbsent: acc.wholeVersesAbsent + row.wholeVersesAbsent,
      absentVerseTokens: acc.absentVerseTokens + row.absentVerseTokens,
    }),
    {
      verses: 0,
      holeVerses: 0,
      internalMissing: 0,
      finalMissing: 0,
      totalMissing: 0,
      extraPositions: 0,
      wholeVersesAbsent: 0,
      absentVerseTokens: 0,
    },
  )
  const width = Math.max(...stats.map((row) => row.book.length), 4)
  const out: string[] = [
    'Greek occurrences positional gap report',
    'Truth: STEPBible TAGNT (all editions, one token per position)',
    '',
    'verses = TAGNT verses for the book',
    'hole_verses = stored verses with at least one absent position (a real gap)',
    'internal_missing = holes below the highest stored position',
    'final_missing = holes above it (invisible to a max(position) scan)',
    'total_missing = internal_missing + final_missing (holes only)',
    'whole_verse_absent = TAGNT verses with no stored row at all (TR/Byz-only verses);',
    '  reported separately and not repaired, because no existing verse has a hole there',
    'absent_verse_tokens = tokens those absent verses would contribute',
    '',
    `${'book'.padEnd(width)}\tverses\thole_verses\tinternal_missing\tfinal_missing\ttotal_missing\textra_positions\twhole_verse_absent\tabsent_verse_tokens`,
  ]
  for (const row of stats) {
    out.push(
      `${row.book.padEnd(width)}\t${row.verses}\t${row.holeVerses}\t${row.internalMissing}\t${row.finalMissing}\t${row.totalMissing}\t${row.extraPositions}\t${row.wholeVersesAbsent}\t${row.absentVerseTokens}`,
    )
  }
  out.push(
    `${'TOTAL'.padEnd(width)}\t${totals.verses}\t${totals.holeVerses}\t${totals.internalMissing}\t${totals.finalMissing}\t${totals.totalMissing}\t${totals.extraPositions}\t${totals.wholeVersesAbsent}\t${totals.absentVerseTokens}`,
  )
  if (uncoveredBooks.size > 0) {
    out.push('', 'Books in greek_occurrences with no TAGNT coverage (left untouched):')
    for (const [book, count] of uncoveredBooks) out.push(`  ${book}\t${count} rows`)
  }
  out.push('', 'Sample gaps inside stored verses (first 20 verses):')
  let shown = 0
  for (const verse of expected.values()) {
    if (shown >= 20) break
    const have = stored.get(`${verse.book}|${verse.chapter}|${verse.verse}`)?.positions
    if (!have || have.size === 0) continue
    const missing = missingTokens(verse, have)
    if (missing.length === 0) continue
    out.push(
      `  ${verse.book} ${verse.chapter}:${verse.verse} missing ${missing.map((token) => `${token.position}=${token.form}${token.strongs ? `/${token.strongs}` : ''}`).join(', ')}`,
    )
    shown += 1
  }
  const text = `${out.join('\n')}\n`
  console.log(text)
  if (path) {
    writeFileSync(path, text)
    console.log(`Wrote ${path}`)
  }
  return totals
}

const CHECK_VERSES: Array<[string, number, number]> = [
  ['Acts', 10, 1],
  ['Acts', 19, 30],
  ['Acts', 2, 31],
]

async function printCheckVerses(db: SupabaseClient) {
  for (const [book, chapter, verse] of CHECK_VERSES) {
    const { data, error } = await db
      .from('greek_occurrences')
      .select('position,form,strongs_number')
      .eq('book', book)
      .eq('chapter', chapter)
      .eq('verse', verse)
      .order('position')
    if (error) throw new Error(`check ${book} ${chapter}:${verse}: ${error.message}`)
    console.log(`  ${book} ${chapter}:${verse}`, (data || []).map((row) => `${row.position}:${row.form}${row.strongs_number ? `/${row.strongs_number}` : ''}`).join(' '))
  }
}

async function main() {
  loadEnv()
  const args = process.argv.slice(2)
  const apply = args.includes('--apply')
  const reportOnly = args.includes('--report')
  const outArg = args.find((arg) => arg.startsWith('--out='))
  const outPath = outArg ? outArg.replace('--out=', '') : '/tmp/grk-gap-report.txt'
  const dryRun = !apply
  const bookFilterArg = args.find((arg) => arg.startsWith('--books='))
  const bookFilter = bookFilterArg
    ? new Set(bookFilterArg.replace('--books=', '').split(',').map((book) => book.trim()).filter(Boolean))
    : null

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service role is not configured')
  const db = createClient(url, key, { auth: { persistSession: false } })

  const parsed = parseComplete()
  if (parsed.unparsed.length > 0) {
    throw new Error(`Unparsed TAGNT references (${parsed.unparsed.length}); refusing to continue:\n  ${parsed.unparsed.slice(0, 20).join('\n  ')}`)
  }
  if (parsed.unknownBooks.length > 0) throw new Error(`Unknown TAGNT book codes: ${parsed.unknownBooks.join(', ')}`)

  const expected = new Map<string, Verse>()
  for (const [verseKey, verse] of parsed.verses) {
    if (!bookFilter || bookFilter.has(verse.book)) expected.set(verseKey, verse)
  }

  const scan = await scanStored(db)
  const stored = scan.grouped
  const storedRows = scan.rows
  const storedVerseCount = stored.size

  const expectedBooks = new Set([...expected.values()].map((verse) => verse.book))
  const uncoveredBooks = new Map<string, number>()
  for (const verse of stored.values()) {
    if (expectedBooks.has(verse.book)) continue
    uncoveredBooks.set(verse.book, (uncoveredBooks.get(verse.book) || 0) + verse.positions.size)
  }

  const stats = computeStats(expected, stored)
  console.log(
    `TAGNT tokens ${parsed.lines.toLocaleString()} across ${parsed.verses.size.toLocaleString()} verses; stored rows ${storedRows.toLocaleString()} in ${storedVerseCount.toLocaleString()} verses; duplicate (book, chapter, verse, position) cells ${scan.duplicates}.\n`,
  )
  const totals = report(stats, expected, stored, uncoveredBooks, reportOnly ? outPath : null)

  // A verse with no rows at all is a TR/Byz-only verse (for example John 5:4).
  // Filling it would mean inserting an entire verse, not a missing position in
  // an existing verse, so it is reported and left alone.
  const gaps = new Map<string, Token[]>()
  const wholeAbsent: string[] = []
  let planned = 0
  for (const [verseKey, verse] of expected) {
    const have = stored.get(verseKey)?.positions
    if (!have || have.size === 0) {
      wholeAbsent.push(verseKey)
      continue
    }
    const missing = missingTokens(verse, have)
    if (missing.length === 0) continue
    gaps.set(verseKey, missing)
    planned += missing.length
  }
  console.log(`Gaps: ${totals.holeVerses} stored verses with an absent position, ${planned} missing tokens (holes only).`)
  if (wholeAbsent.length > 0) {
    console.log(
      `Absent verses, reported separately and not repaired: ${wholeAbsent.length} verses, ${totals.absentVerseTokens} tokens (TR/Byz-only verses with no stored rows).`,
    )
    console.log(`  ${wholeAbsent.join(', ')}`)
  } else {
    console.log('Absent verses, reported separately and not repaired: 0')
  }
  const verify = args.includes('--verify')
  if (reportOnly) {
    if (verify) await printCheckVerses(db)
    return
  }
  if (verify) {
    await printCheckVerses(db)
    return
  }
  if (planned === 0) {
    console.log('Nothing to repair. ✅')
    return
  }
  if (dryRun) {
    console.log('Dry run: no rows written. Re-run with --apply to insert the missing positions.')
    return
  }

  const { ids, lemmas } = await wordIds(db)
  const rows: Array<Record<string, unknown>> = []
  for (const [verseKey, missing] of gaps) {
    const verse = expected.get(verseKey)!
    const context = verse.tokens.map((token) => token.form).join(' ')
    for (const token of missing) {
      const match = linkToken({ ...token }, ids, lemmas)
      rows.push({
        greek_word_id: match.id,
        passage: `${token.book} ${token.chapter}:${token.verse}`,
        book: token.book,
        chapter: token.chapter,
        verse: token.verse,
        form: token.form,
        position: token.position,
        strongs_number: match.strongs || null,
        morphological_code: token.morph || null,
        verse_text: token.form,
        context_window: context,
      })
    }
  }

  const batchSize = 400
  let inserted = 0
  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize)
    // `ignoreDuplicates` makes a concurrent/repeated run a no-op instead of a
    // duplicate-key failure. The unique index is created by
    // 20261018090000_greek_occurrence_tokens.sql.
    const { error } = await db.from('greek_occurrences').upsert(batch, {
      onConflict: 'book,chapter,verse,position',
      ignoreDuplicates: true,
    })
    if (error) throw new Error(`Insert at ${index}: ${error.message}`)
    inserted += batch.length
    if (index % 8000 === 0) console.log(`  inserted ${Math.min(index + batch.length, rows.length)} / ${rows.length}`)
  }

  // Re-scan and prove the repair.
  const afterScan = await scanStored(db)
  const afterStored = afterScan.grouped
  let afterGaps = 0
  let afterWholeAbsent = 0
  for (const verse of expected.values()) {
    const have = afterStored.get(`${verse.book}|${verse.chapter}|${verse.verse}`)?.positions
    if (!have || have.size === 0) {
      afterWholeAbsent += 1
      continue
    }
    afterGaps += missingTokens(verse, have).length
  }
  console.log(`\nInserted ${inserted} rows.`)
  console.log(`AFTER: ${afterGaps} missing tokens inside stored verses; stored rows ${storedRows} -> ${afterScan.rows}.`)
  console.log(`Duplicate (book, chapter, verse, position) cells after: ${afterScan.duplicates}`)
  if (afterWholeAbsent !== wholeAbsent.length) {
    console.log(`Whole-verse count changed: ${wholeAbsent.length} -> ${afterWholeAbsent}`)
  }
  await printCheckVerses(db)
  if (afterGaps !== 0) {
    console.log('Some positions are still missing — inspect the report before relying on the table.')
    process.exitCode = 2
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
