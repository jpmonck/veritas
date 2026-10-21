/**
 * Audit and repair hebrew_occurrences.form values that were truncated by the
 * WLC importer.
 *
 * Cause: scripts/populate-hebrew-occurrences.ts read `<w>` text with
 * fast-xml-parser in default (object) mode, which drops letters wrapped in
 * nested `<seg>` elements (WLC large / small / suspended letters). E.g. the ע of
 * the Shema was lost: `שְׁמַ֖ע` was stored as `שְׁמַ֖`.
 *
 * This script re-parses the WLC source in document order (see
 * scripts/lib/wlc-word-forms.ts), compares every stored form against the
 * source, writes the complete list to /tmp/heb-truncated-forms.txt, and - with
 * --apply - updates only the offending `form` values, by primary key.
 *
 * Usage:
 *   npx tsx scripts/fix-hebrew-truncated-forms.ts                 # audit only
 *   npx tsx scripts/fix-hebrew-truncated-forms.ts --apply         # audit + update
 *   npx tsx scripts/fix-hebrew-truncated-forms.ts --dir=/tmp --apply
 */

import fs from 'fs'
import path from 'path'
import { loadOrderedVerses, type OrderedWord } from './lib/wlc-word-forms'

function envLoad(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const line of fs.readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
  return env
}

const env = envLoad()
const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}
const REST = `${SUPABASE_URL}/rest/v1`
const HEADERS = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }

const args = process.argv.slice(2)
const APPLY = args.includes('--apply')
const dirArg = args.find((a) => a.startsWith('--dir='))
const WLC_DIR = path.join(dirArg ? dirArg.replace('--dir=', '').trim() : '/tmp', 'wlc')
const REPORT = '/tmp/heb-truncated-forms.txt'

const BOOKS: { code: string; book: string }[] = [
  { code: 'Gen', book: 'Genesis' },
  { code: 'Exod', book: 'Exodus' },
  { code: 'Lev', book: 'Leviticus' },
  { code: 'Num', book: 'Numbers' },
  { code: 'Deut', book: 'Deuteronomy' },
  { code: 'Josh', book: 'Joshua' },
  { code: 'Judg', book: 'Judges' },
  { code: 'Ruth', book: 'Ruth' },
  { code: '1Sam', book: '1 Samuel' },
  { code: '2Sam', book: '2 Samuel' },
  { code: '1Kgs', book: '1 Kings' },
  { code: '2Kgs', book: '2 Kings' },
  { code: '1Chr', book: '1 Chronicles' },
  { code: '2Chr', book: '2 Chronicles' },
  { code: 'Ezra', book: 'Ezra' },
  { code: 'Neh', book: 'Nehemiah' },
  { code: 'Esth', book: 'Esther' },
  { code: 'Job', book: 'Job' },
  { code: 'Ps', book: 'Psalms' },
  { code: 'Prov', book: 'Proverbs' },
  { code: 'Eccl', book: 'Ecclesiastes' },
  { code: 'Song', book: 'Song of Songs' },
  { code: 'Isa', book: 'Isaiah' },
  { code: 'Jer', book: 'Jeremiah' },
  { code: 'Lam', book: 'Lamentations' },
  { code: 'Ezek', book: 'Ezekiel' },
  { code: 'Dan', book: 'Daniel' },
  { code: 'Hos', book: 'Hosea' },
  { code: 'Joel', book: 'Joel' },
  { code: 'Amos', book: 'Amos' },
  { code: 'Obad', book: 'Obadiah' },
  { code: 'Jonah', book: 'Jonah' },
  { code: 'Mic', book: 'Micah' },
  { code: 'Nah', book: 'Nahum' },
  { code: 'Hab', book: 'Habakkuk' },
  { code: 'Zeph', book: 'Zephaniah' },
  { code: 'Hag', book: 'Haggai' },
  { code: 'Zech', book: 'Zechariah' },
  { code: 'Mal', book: 'Malachi' },
]

/** (book|chapter|verse) -> words in source order (index i is word_index i+1). */
type SourceIndex = Map<string, OrderedWord[]>

interface DbRow {
  id: string
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string
  wlc_id: string | null
}

function buildSourceIndex(): SourceIndex {
  const index: SourceIndex = new Map()
  for (const { code, book } of BOOKS) {
    const file = path.join(WLC_DIR, `${code}.xml`)
    if (!fs.existsSync(file)) throw new Error(`Missing WLC source ${file}`)
    for (const verse of loadOrderedVerses(fs.readFileSync(file, 'utf8'))) {
      const ref = verse.osisID.split('.')
      if (ref.length < 3) continue
      const chapter = parseInt(ref[1], 10)
      const verseNo = parseInt(ref[2], 10)
      index.set(`${book}|${chapter}|${verseNo}`, verse.words)
    }
  }
  return index
}

async function loadAllRows(): Promise<DbRow[]> {
  const rows: DbRow[] = []
  const pageSize = 1000
  let from = 0
  for (;;) {
    const res = await fetch(
      `${REST}/hebrew_occurrences?select=id,book,chapter,verse,word_index,form,wlc_id&order=book,chapter,verse,word_index,id&offset=${from}&limit=${pageSize}`,
      { headers: HEADERS },
    )
    if (!res.ok) throw new Error(`row fetch failed: HTTP ${res.status}`)
    const batch: any[] = await res.json()
    if (!Array.isArray(batch)) throw new Error('row fetch returned non-array')
    if (!batch.length) break
    rows.push(...batch)
    if (batch.length < pageSize) break
    from += pageSize
    if (from % 50000 === 0) process.stderr.write(`  fetched ${rows.length} rows\n`)
  }
  return rows
}

interface Mismatch {
  row: DbRow
  correct: string
  sourceWlcId: string
}

async function main() {
  console.log(`🔎 Auditing hebrew_occurrences.form against WLC (${APPLY ? 'APPLY' : 'audit only'})\n`)

  const source = buildSourceIndex()
  console.log(`WLC source: ${source.size} verses from ${WLC_DIR}`)
  const sourceWords = [...source.values()].reduce((sum, words) => sum + words.length, 0)
  console.log(`WLC source words: ${sourceWords}`)

  console.log('Loading table rows...')
  const rows = await loadAllRows()
  console.log(`Table rows: ${rows.length}`)

  const mismatches: Mismatch[] = []
  const nullIndexRows: DbRow[] = []
  let compared = 0

  for (const row of rows) {
    const key = `${row.book}|${row.chapter}|${row.verse}`
    const words = source.get(key)
    if (!words) continue
    if (row.word_index === null || row.word_index === undefined) {
      nullIndexRows.push(row)
      continue
    }
    const word = words[row.word_index - 1]
    if (!word) continue // stale index beyond source length; not a form issue
    compared += 1
    if (row.form !== word.form) mismatches.push({ row, correct: word.form, sourceWlcId: word.wlcId })
  }

  mismatches.sort(
    (a, b) =>
      a.row.book.localeCompare(b.row.book) ||
      a.row.chapter - b.row.chapter ||
      a.row.verse - b.row.verse ||
      Number(a.row.word_index) - Number(b.row.word_index),
  )

  const report: string[] = []
  report.push('# hebrew_occurrences rows whose stored form differs from the WLC source')
  report.push(`# generated: ${new Date().toISOString()}`)
  report.push(`# compared: ${compared} numbered rows; mismatches: ${mismatches.length}`)
  report.push('book\tchapter\tverse\tword_index\tstored_form\tcorrect_form')
  for (const m of mismatches) {
    report.push(
      `${m.row.book}\t${m.row.chapter}\t${m.row.verse}\t${m.row.word_index}\t${m.row.form}\t${m.correct}`,
    )
  }
  report.push('')
  report.push(`# rows with word_index = NULL (not mapped to a source position): ${nullIndexRows.length}`)
  fs.writeFileSync(REPORT, report.join('\n') + '\n')

  console.log(`\nCompared ${compared} numbered rows.`)
  console.log(`Mismatched forms: ${mismatches.length}`)
  for (const m of mismatches) {
    console.log(
      `  ${m.row.book} ${m.row.chapter}:${m.row.verse}#${m.row.word_index}  "${m.row.form}" -> "${m.correct}"`,
    )
  }
  console.log(`Report: ${REPORT}`)

  if (!mismatches.length) {
    console.log('\n✅ No truncated forms found.')
    return
  }

  if (!APPLY) {
    console.log('\nAudit only. Re-run with --apply to update these form values.')
    return
  }

  console.log('\nApplying targeted updates...')
  for (const m of mismatches) {
    const res = await fetch(
      `${REST}/hebrew_occurrences?id=eq.${encodeURIComponent(m.row.id)}&select=id,form`,
      {
        method: 'PATCH',
        headers: { ...HEADERS, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({ form: m.correct }),
      },
    )
    if (!res.ok) throw new Error(`update failed for ${m.row.id}: HTTP ${res.status} ${await res.text()}`)
    const updated: any[] = await res.json()
    if (updated.length !== 1 || updated[0].form !== m.correct) {
      throw new Error(`update not confirmed for ${m.row.id}: ${JSON.stringify(updated)}`)
    }
  }
  console.log(`Updated ${mismatches.length} rows.`)

  console.log('\nRe-reading the table to confirm only those forms changed...')
  const after = await loadAllRows()
  console.log(`Table rows after: ${after.length}`)
  if (after.length !== rows.length) throw new Error('row count changed!')

  const beforeById = new Map(rows.map((row) => [row.id, row]))
  const allowed = new Set(mismatches.map((m) => m.row.id))
  const changed: string[] = []
  for (const row of after) {
    const before = beforeById.get(row.id)
    if (!before) throw new Error(`new row appeared: ${row.id}`)
    if (before.form !== row.form && !allowed.has(row.id)) changed.push(row.id)
  }
  for (const m of mismatches) {
    const row = after.find((r) => r.id === m.row.id)
    if (!row || row.form !== m.correct) throw new Error(`row ${m.row.id} does not hold the corrected form`)
  }

  console.log(`Rows whose form changed unexpectedly: ${changed.length}`)
  console.log(`Row count unchanged: ${rows.length} -> ${after.length}`)
  if (changed.length) {
    console.error('Unexpected changes:', changed.slice(0, 10))
    process.exitCode = 1
  } else {
    console.log('\n✅ Targeted update verified: only the listed forms changed.')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
