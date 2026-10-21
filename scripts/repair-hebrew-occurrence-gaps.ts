/**
 * Repair missing `hebrew_occurrences` word_index positions.
 *
 * Background
 * ----------
 * `scripts/populate-hebrew-occurrences.ts` builds `word_index` from the position
 * of every `<w>` element in the WLC (morphhb) source, but it *skips* words whose
 * `lemma` attribute carries no Strong's number (e.g. `lemma="l"` for the
 * preposition + pronominal suffix written `ל֣/וֹ`).  The skip happens at
 * scripts/populate-hebrew-occurrences.ts:168-174, after the index has already
 * been assigned.  Result: holes in the 1..N sequence for exactly those tokens.
 *
 * This script re-reads the same WLC source, finds every position that has no
 * row, and inserts it.  It never deletes and never updates an existing row.
 *
 * Text authority
 * --------------
 * Positional alignment comes from WLC because that is what the existing rows
 * (and their `wlc_id`) were generated from.  The text of every verse that is
 * about to be modified is validated against Sefaria's pointed Masoretic text
 * (https://www.sefaria.org/api/v3/texts/<ref>) - each inserted word's
 * consonantal skeleton must occur in Sefaria's verse.  Verses that fail
 * validation are skipped and reported instead of being written blindly.
 *
 * Usage
 * -----
 *   npx tsx scripts/repair-hebrew-occurrence-gaps.ts --dry-run
 *   npx tsx scripts/repair-hebrew-occurrence-gaps.ts --books=Ruth,Jonah,Genesis
 *   npx tsx scripts/repair-hebrew-occurrence-gaps.ts            # apply all books
 *
 * Caches (safe to delete, they are only for politeness/speed):
 *   /tmp/wlc/*.xml                 WLC source
 *   /tmp/heb-sefaria-cache/*.json  Sefaria chapter responses
 */

import fs from 'fs'
import path from 'path'
import { XMLParser } from 'fast-xml-parser'
import { loadOrderedWordForms } from './lib/wlc-word-forms'

// ---------------------------------------------------------------- env / REST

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
const REST_HEADERS = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }

const WLC_DIR = '/tmp/wlc'
const SEFARIA_DIR = '/tmp/heb-sefaria-cache'
fs.mkdirSync(SEFARIA_DIR, { recursive: true })

const args = process.argv.slice(2)
const DRY_RUN = args.includes('--dry-run')
const bookFilterArg = args.find((a) => a.startsWith('--books='))
const BOOK_FILTER = bookFilterArg
  ? new Set(bookFilterArg.replace('--books=', '').split(',').map((b) => b.trim()).filter(Boolean))
  : null
const DELAY_MS = Number(args.find((a) => a.startsWith('--delay='))?.split('=')[1] ?? '150')

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ------------------------------------------------------------------- sources

interface BookInfo {
  code: string
  book: string
  sefaria: string
}

const BOOKS: BookInfo[] = [
  { code: 'Gen', book: 'Genesis', sefaria: 'Genesis' },
  { code: 'Exod', book: 'Exodus', sefaria: 'Exodus' },
  { code: 'Lev', book: 'Leviticus', sefaria: 'Leviticus' },
  { code: 'Num', book: 'Numbers', sefaria: 'Numbers' },
  { code: 'Deut', book: 'Deuteronomy', sefaria: 'Deuteronomy' },
  { code: 'Josh', book: 'Joshua', sefaria: 'Joshua' },
  { code: 'Judg', book: 'Judges', sefaria: 'Judges' },
  { code: 'Ruth', book: 'Ruth', sefaria: 'Ruth' },
  { code: '1Sam', book: '1 Samuel', sefaria: 'I Samuel' },
  { code: '2Sam', book: '2 Samuel', sefaria: 'II Samuel' },
  { code: '1Kgs', book: '1 Kings', sefaria: 'I Kings' },
  { code: '2Kgs', book: '2 Kings', sefaria: 'II Kings' },
  { code: '1Chr', book: '1 Chronicles', sefaria: 'I Chronicles' },
  { code: '2Chr', book: '2 Chronicles', sefaria: 'II Chronicles' },
  { code: 'Ezra', book: 'Ezra', sefaria: 'Ezra' },
  { code: 'Neh', book: 'Nehemiah', sefaria: 'Nehemiah' },
  { code: 'Esth', book: 'Esther', sefaria: 'Esther' },
  { code: 'Job', book: 'Job', sefaria: 'Job' },
  { code: 'Ps', book: 'Psalms', sefaria: 'Psalms' },
  { code: 'Prov', book: 'Proverbs', sefaria: 'Proverbs' },
  { code: 'Eccl', book: 'Ecclesiastes', sefaria: 'Ecclesiastes' },
  { code: 'Song', book: 'Song of Songs', sefaria: 'Song of Songs' },
  { code: 'Isa', book: 'Isaiah', sefaria: 'Isaiah' },
  { code: 'Jer', book: 'Jeremiah', sefaria: 'Jeremiah' },
  { code: 'Lam', book: 'Lamentations', sefaria: 'Lamentations' },
  { code: 'Ezek', book: 'Ezekiel', sefaria: 'Ezekiel' },
  { code: 'Dan', book: 'Daniel', sefaria: 'Daniel' },
  { code: 'Hos', book: 'Hosea', sefaria: 'Hosea' },
  { code: 'Joel', book: 'Joel', sefaria: 'Joel' },
  { code: 'Amos', book: 'Amos', sefaria: 'Amos' },
  { code: 'Obad', book: 'Obadiah', sefaria: 'Obadiah' },
  { code: 'Jonah', book: 'Jonah', sefaria: 'Jonah' },
  { code: 'Mic', book: 'Micah', sefaria: 'Micah' },
  { code: 'Nah', book: 'Nahum', sefaria: 'Nahum' },
  { code: 'Hab', book: 'Habakkuk', sefaria: 'Habakkuk' },
  { code: 'Zeph', book: 'Zephaniah', sefaria: 'Zephaniah' },
  { code: 'Hag', book: 'Haggai', sefaria: 'Haggai' },
  { code: 'Zech', book: 'Zechariah', sefaria: 'Zechariah' },
  { code: 'Mal', book: 'Malachi', sefaria: 'Malachi' },
]

interface WlcWord {
  index: number
  form: string
  lemma: string
  morph: string
  wlcId: string
}

interface VerseEntry {
  book: string
  chapter: number
  verse: number
  words: WlcWord[]
}

async function ensureWlc(code: string): Promise<string> {
  const file = path.join(WLC_DIR, `${code}.xml`)
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').trimEnd().endsWith('</osis>')) {
    return file
  }
  fs.mkdirSync(WLC_DIR, { recursive: true })
  const url = `https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/${code}.xml`
  for (let attempt = 1; attempt <= 5; attempt++) {
    const existing = fs.existsSync(file) ? fs.statSync(file).size : 0
    const res = await fetch(url, { headers: existing ? { Range: `bytes=${existing}-` } : {} })
    if (!res.ok && res.status !== 206) {
      console.warn(`  WLC ${code}: HTTP ${res.status} (attempt ${attempt})`)
    } else {
      const buf = Buffer.from(await res.arrayBuffer())
      if (existing) fs.appendFileSync(file, buf)
      else fs.writeFileSync(file, buf)
      const text = fs.readFileSync(file, 'utf8')
      if (text.trimEnd().endsWith('</osis>')) return file
    }
    await sleep(1000 * attempt)
  }
  throw new Error(`Could not download WLC ${code}.xml`)
}

const xmlParser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text' })

function parseWlc(file: string, book: string): VerseEntry[] {
  const xml = fs.readFileSync(file, 'utf8')
  const doc = xmlParser.parse(xml)
  // Full surface forms, including letters WLC nests inside <seg> elements
  // (large / small / suspended letters); see scripts/lib/wlc-word-forms.ts.
  const orderedForms = loadOrderedWordForms(xml)
  const chapters = doc?.osis?.osisText?.div?.chapter
  const chapterList = Array.isArray(chapters) ? chapters : chapters ? [chapters] : []
  const out: VerseEntry[] = []
  for (const ch of chapterList) {
    const verses = Array.isArray(ch.verse) ? ch.verse : ch.verse ? [ch.verse] : []
    const chapterNo = parseInt(String(ch.osisID?.split('.')[1] ?? '0'), 10)
    for (const v of verses) {
      const ref = String(v.osisID ?? '').split('.')
      const verseNo = parseInt(ref[2] ?? '0', 10)
      const words = Array.isArray(v.w) ? v.w : v.w ? [v.w] : []
      const parsed: WlcWord[] = words.map((w: any, i: number) => {
        const wlcId = typeof w === 'object' ? String(w?.id ?? `${v.osisID}:${i + 1}`) : `${v.osisID}:${i + 1}`
        return {
          index: i + 1,
          form: orderedForms.get(wlcId) ?? (typeof w === 'string' ? w : String(w?.text ?? '')),
          lemma: typeof w === 'object' ? String(w?.lemma ?? '') : '',
          morph: typeof w === 'object' ? String(w?.morph ?? '') : '',
          wlcId,
        }
      })
      out.push({ book, chapter: chapterNo, verse: verseNo, words: parsed })
    }
  }
  return out
}

// Sefaria -------------------------------------------------------------------

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

/** Consonantal skeleton: drop points, cantillation, maqqef, punctuation, qere brackets. */
function consonants(s: string): string {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/\{[^}]*\}/g, '') // {ס} / {פ} section markers
    .replace(/\[[^\]]*\]/g, '') // qere reading in Sefaria's "(ketiv) [qere]" notation
    .replace(/[A-Za-z]/g, '')
    .replace(/[\/\\]/g, '') // WLC prefix/stem separator convention
    .replace(/[\u0591-\u05C7\u05F3\u05F4\u200E\u200F]/g, '') // points, cantillation, geresh/gershayim
    .replace(/[\s\u05BE\u05C0\u05C3\u05C6.,;:!?'"׀׃־()]/g, '')
    .trim()
}

async function sefariaChapter(book: BookInfo, chapter: number): Promise<string[] | null> {
  const cache = path.join(SEFARIA_DIR, `${book.book.replace(/\s+/g, '_')}.${chapter}.json`)
  if (fs.existsSync(cache)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cache, 'utf8'))
      if (cached.error) return null
      return cached.text as string[]
    } catch {
      /* refetch corrupt cache */
    }
  }
  const ref = `${book.sefaria}.${chapter}`
  const url = `https://www.sefaria.org/api/v3/texts/${encodeURIComponent(ref)}`
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json: any = await res.json()
      const versions = json?.versions
      const raw = versions?.[0]?.text
      if (!raw) throw new Error('no versions[0].text')
      const text = (Array.isArray(raw) ? raw : [raw]).map((t: any) => stripHtml(String(t ?? '')))
      fs.writeFileSync(cache, JSON.stringify({ ref, versionTitle: versions[0]?.versionTitle, text }))
      return text
    } catch (err: any) {
      console.warn(`  Sefaria ${ref}: ${err.message} (attempt ${attempt})`)
      await sleep(800 * attempt)
    }
  }
  fs.writeFileSync(cache, JSON.stringify({ error: true }))
  return null
}

// Table helpers -------------------------------------------------------------

function normalizeStrong(value: string | undefined): string | undefined {
  if (!value) return undefined
  const digits = value.match(/\d+/g)
  if (!digits || !digits.length) return undefined
  return `H${parseInt(digits[digits.length - 1], 10)}`
}

async function loadStrongsMap(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  let from = 0
  const pageSize = 1000
  for (;;) {
    const res = await fetch(`${REST}/hebrew_words?select=id,strongs_number&order=strongs_number`, {
      headers: { ...REST_HEADERS, Range: `${from}-${from + pageSize - 1}`, 'Range-Unit': 'items' },
    })
    const batch: any[] = await res.json()
    if (!Array.isArray(batch)) throw new Error(`hebrew_words fetch failed: ${JSON.stringify(batch).slice(0, 200)}`)
    if (!batch.length) break
    for (const row of batch) map.set(row.strongs_number, row.id)
    if (batch.length < pageSize) break
    from += pageSize
  }
  return map
}

/** Existing word_index values for every verse, cached under /tmp after one full paged scan. */
const EXISTING_CACHE = '/tmp/heb-existing-index.json'
const REFRESH = args.includes('--refresh')

async function tableRowCount(): Promise<number> {
  const res = await fetch(`${REST}/hebrew_occurrences?select=id&limit=1`, {
    headers: { ...REST_HEADERS, Prefer: 'count=exact', Range: '0-0', 'Range-Unit': 'items' },
  })
  const range = res.headers.get('content-range')
  const total = range ? Number(range.split('/')[1]) : NaN
  if (!Number.isFinite(total)) throw new Error(`could not read table row count (content-range: ${range})`)
  return total
}

async function loadExistingIndexes(): Promise<Map<string, Set<number>>> {
  const total = await tableRowCount()
  if (!REFRESH && fs.existsSync(EXISTING_CACHE)) {
    try {
      const cached = JSON.parse(fs.readFileSync(EXISTING_CACHE, 'utf8'))
      if (cached.total === total && cached.verses) {
        const map = new Map<string, Set<number>>()
        for (const [key, idx] of Object.entries(cached.verses as Record<string, number[]>)) {
          map.set(key, new Set(idx))
        }
        console.log(`  table has ${total} rows; using cached index (${map.size} verses)`)
        return map
      }
      console.log(`  cache stale (table now ${total} rows) — rescanning`)
    } catch {
      /* corrupt cache: rescan */
    }
  }
  const map = new Map<string, Set<number>>()
  let from = 0
  const pageSize = 1000
  let scanned = 0
  for (;;) {
    const res = await fetch(
      `${REST}/hebrew_occurrences?select=book,chapter,verse,word_index&word_index=not.is.null&order=book,chapter,verse,word_index`,
      { headers: { ...REST_HEADERS, Range: `${from}-${from + pageSize - 1}`, 'Range-Unit': 'items' } },
    )
    if (!res.ok) throw new Error(`existing rows fetch failed: HTTP ${res.status}`)
    const batch: any[] = await res.json()
    if (!Array.isArray(batch)) throw new Error('existing rows fetch returned non-array')
    if (!batch.length) break
    for (const row of batch) {
      const key = `${row.book}|${row.chapter}|${row.verse}`
      if (!map.has(key)) map.set(key, new Set())
      map.get(key)!.add(Number(row.word_index))
    }
    scanned += batch.length
    if (batch.length < pageSize) break
    from += pageSize
    if (from % 50000 === 0) process.stderr.write(`  scanned ${scanned} rows\n`)
  }
  const plain: Record<string, number[]> = {}
  for (const [key, set] of map) plain[key] = [...set]
  fs.writeFileSync(EXISTING_CACHE, JSON.stringify({ total, verses: plain }))
  console.log(`  scanned ${scanned} numbered rows across ${map.size} verses (table total ${total})`)
  return map
}

/**
 * Re-check the exact positions we are about to write.  The cache above is only
 * a hint: this guarantees idempotency even if the cache is stale or another
 * process inserted rows in the meantime.
 */
async function loadIndexesForVerses(keys: string[]): Promise<Map<string, Set<number>>> {
  const map = new Map<string, Set<number>>()
  const chunkSize = 40
  for (let i = 0; i < keys.length; i += chunkSize) {
    const chunk = keys.slice(i, i + chunkSize)
    const or = chunk
      .map((k) => {
        const [book, chapter, verse] = k.split('|')
        return `and(book.eq.${encodeURIComponent(book)},chapter.eq.${chapter},verse.eq.${verse})`
      })
      .join(',')
    const res = await fetch(
      `${REST}/hebrew_occurrences?select=book,chapter,verse,word_index&word_index=not.is.null&or=(${or})`,
      { headers: REST_HEADERS },
    )
    if (!res.ok) throw new Error(`re-check fetch failed: HTTP ${res.status}`)
    const rows: any[] = await res.json()
    for (const row of rows) {
      const key = `${row.book}|${row.chapter}|${row.verse}`
      if (!map.has(key)) map.set(key, new Set())
      map.get(key)!.add(Number(row.word_index))
    }
  }
  return map
}

interface InsertRow {
  hebrew_word_id: string | null
  passage: string
  book: string
  chapter: number
  verse: number
  form: string
  morphological_code: string | null
  context_window: string
  syntax_role: null
  semantic_tags: string[]
  wlc_id: string
  word_index: number
}

function contextWindow(forms: string[], index: number, radius = 3): string {
  return forms.slice(Math.max(0, index - radius), Math.min(forms.length, index + radius + 1)).join(' ')
}

async function insertRows(rows: InsertRow[]): Promise<number> {
  const batchSize = 200
  let inserted = 0
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const res = await fetch(`${REST}/hebrew_occurrences`, {
      method: 'POST',
      headers: { ...REST_HEADERS, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(batch),
    })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`insert failed (HTTP ${res.status}): ${body.slice(0, 500)}`)
    }
    inserted += batch.length
    process.stderr.write(`  inserted ${inserted}/${rows.length}\n`)
  }
  return inserted
}

// ---------------------------------------------------------------------- main

async function main() {
  const started = Date.now()
  console.log(DRY_RUN ? '🔎 DRY RUN — no writes\n' : '🛠  Repairing hebrew_occurrences gaps\n')

  const books = BOOKS.filter((b) => !BOOK_FILTER || BOOK_FILTER.has(b.book))
  if (!books.length) throw new Error('No books matched --books=')

  console.log('Loading Strong\'s → hebrew_word_id map...')
  const strongsMap = await loadStrongsMap()
  console.log(`  ${strongsMap.size} lexicon entries`)

  const plan: VerseEntry[] = []
  for (const book of books) {
    const file = await ensureWlc(book.code)
    const verses = parseWlc(file, book.book)
    plan.push(...verses)
    console.log(`  ${book.book}: ${verses.length} WLC verses`)
  }

  console.log('\nQuerying existing row indexes...')
  const existing = await loadExistingIndexes()

  // Genuinely missing positions per verse.
  const gapsByVerse = new Map<string, VerseEntry & { missing: WlcWord[] }>()
  let beforeMissing = 0
  let versesWithGaps = 0
  let extraIndexVerses = 0
  for (const verse of plan) {
    const key = `${verse.book}|${verse.chapter}|${verse.verse}`
    const have = existing.get(key) ?? new Set<number>()
    if (!have.size) continue // whole verse absent: reported separately, not repaired here
    const missing = verse.words.filter((w) => !have.has(w.index))
    if (verse.words.length && Math.max(...have) > verse.words.length) extraIndexVerses++
    if (missing.length) {
      gapsByVerse.set(key, { ...verse, missing })
      beforeMissing += missing.length
      versesWithGaps++
    }
  }
  console.log(`\nBEFORE: ${versesWithGaps} verses with gaps, ${beforeMissing} missing tokens (${books.length} books)`)
  if (extraIndexVerses) console.log(`WARNING: ${extraIndexVerses} verses have word_index values beyond the WLC word count`)

  if (!gapsByVerse.size) {
    console.log('Nothing to repair. ✅')
    return
  }

  // Sefaria validation, one request per affected chapter (cached).
  console.log('\nValidating affected verses against Sefaria...')
  const chapters = new Map<string, { book: BookInfo; chapter: number }>()
  for (const verse of gapsByVerse.values()) {
    const info = books.find((b) => b.book === verse.book)!
    chapters.set(`${info.code}|${verse.chapter}`, { book: info, chapter: verse.chapter })
  }
  const chapterText = new Map<string, string[] | null>()
  const chapterList = [...chapters.entries()]
  let done = 0
  for (let i = 0; i < chapterList.length; i += 4) {
    const slice = chapterList.slice(i, i + 4)
    await Promise.all(
      slice.map(async ([key, { book, chapter }]) => {
        chapterText.set(key, await sefariaChapter(book, chapter))
      }),
    )
    done += slice.length
    process.stderr.write(`  Sefaria chapters ${done}/${chapterList.length}\n`)
    await sleep(DELAY_MS)
  }

  const rows: InsertRow[] = []
  const skipped: string[] = []
  let unlinked = 0
  let linked = 0
  for (const verse of gapsByVerse.values()) {
    const info = books.find((b) => b.book === verse.book)!
    const texts = chapterText.get(`${info.code}|${verse.chapter}`)
    if (!texts || !texts.length) {
      skipped.push(`${verse.book} ${verse.chapter}:${verse.verse} (no Sefaria text)`)
      continue
    }
    // Chapter-wide consonantal text: WLC (morphhb) and Sefaria disagree on verse
    // numbering in a few places (e.g. Exodus 20:18-26 vs 20:15-23), but the
    // consonantal chapter content is the same. Validate against the chapter so
    // an off-by-N verse division cannot cause a false mismatch.
    const target = consonants(texts.join(' '))
    if (!target) {
      skipped.push(`${verse.book} ${verse.chapter}:${verse.verse} (empty Sefaria text)`)
      continue
    }
    const bad = verse.missing.filter((w) => !target.includes(consonants(w.form)))
    if (bad.length) {
      skipped.push(
        `${verse.book} ${verse.chapter}:${verse.verse} (Sefaria mismatch: ${bad
          .map((w) => `${w.index}:${w.form}`)
          .join(', ')})`,
      )
      continue
    }
    const forms = verse.words.map((w) => w.form)
    for (const word of verse.missing) {
      const strong = normalizeStrong(word.lemma)
      const id = strong ? strongsMap.get(strong) ?? null : null
      if (id) linked++
      else unlinked++
      rows.push({
        hebrew_word_id: id,
        passage: `${verse.book} ${verse.chapter}:${verse.verse}`,
        book: verse.book,
        chapter: verse.chapter,
        verse: verse.verse,
        form: word.form,
        morphological_code: word.morph || null,
        context_window: contextWindow(forms, word.index - 1),
        syntax_role: null,
        semantic_tags: [],
        wlc_id: word.wlcId,
        word_index: word.index,
      })
    }
  }

  // Final idempotency guard: only positions still absent are written.
  const plannedVerses = [...new Set(rows.map((r) => `${r.book}|${r.chapter}|${r.verse}`))]
  const presentNow = await loadIndexesForVerses(plannedVerses)
  const rowsToWrite = rows.filter((r) => !presentNow.get(`${r.book}|${r.chapter}|${r.verse}`)?.has(r.word_index))
  const alreadyPresent = rows.length - rowsToWrite.length

  console.log(`\nPlanned inserts: ${rows.length}`)
  console.log(`  linked to lexicon: ${linked}`)
  console.log(`  hebrew_word_id NULL: ${unlinked}`)
  if (alreadyPresent) console.log(`  already present (skipped): ${alreadyPresent}`)
  if (skipped.length) {
    console.log(`  skipped verses: ${skipped.length}`)
    skipped.slice(0, 40).forEach((s) => console.log(`    - ${s}`))
    if (skipped.length > 40) console.log(`    ... and ${skipped.length - 40} more`)
  }

  if (DRY_RUN) {
    console.log('\nDry run: no rows written.')
    return
  }

  if (!rowsToWrite.length) {
    console.log('\nNo insertable rows. ✅')
    return
  }

  console.log('\nInserting...')
  const inserted = await insertRows(rowsToWrite)
  console.log(`\nAFTER: inserted ${inserted} rows; ${beforeMissing - inserted} planned positions still un-repaired`)
  console.log(`Elapsed ${((Date.now() - started) / 1000).toFixed(0)}s`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
