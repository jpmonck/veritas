/**
 * READ-ONLY: explain the Aramaic standalone contiguity gap and prove the union.
 *
 * Run:
 *   npx tsx scripts/audit-aramaic-contiguity.ts
 *   npx tsx scripts/audit-aramaic-contiguity.ts --list
 *
 * It reads `aramaic_occurrences`, the Hebrew companion rows for the same
 * verses, and the two lexicon catalogs. It never writes.
 *
 * The decision this script supports: `aramaic_occurrences` is a partial
 * derivative, so the union is the documented source of truth. The script fails
 * (exit 1) only if the union itself has a hole, or if a missing position is an
 * `aramaic_import_gap`/`unknown` rather than documented lexicon scope. A
 * non-contiguous standalone table is reported, not failed: it is the known
 * structural state, and failing on it forever would make the gate useless.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

import {
  analyseAramaicVerse,
  isDefectCause,
  summarizeAramaicContiguity,
  type AnalysedVerse,
  type AramaicGapCause,
} from './lib/aramaic-contiguity'

dotenv.config({ path: '.env.local' })

const PAGE_SIZE = 1000

interface AramaicRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
}

interface HebrewRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string
  morphological_code: string | null
  hebrew_word_id: string | null
}

function client(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('missing NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

async function collect<T>(
  label: string,
  // Supabase's query builder is a thenable, not a Promise; awaiting it is fine,
  // but typing the parameter as Promise rejects it. PromiseLike is the honest type.
  build: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const out: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await build(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(`${label}: ${error.message}`)
    if (!data?.length) break
    out.push(...(data as T[]))
    if (data.length < PAGE_SIZE) break
  }
  return out
}

function keyOf(row: { book: string; chapter: number; verse: number }): string {
  return `${row.book}|${row.chapter}|${row.verse}`
}

function verseLabel(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

async function main(): Promise<void> {
  const list = process.argv.slice(2).includes('--list')
  const supabase = client()

  const aramaic = await collect<AramaicRow>('aramaic_occurrences', (from, to) =>
    supabase
      .from('aramaic_occurrences')
      .select('book,chapter,verse,word_index')
      .order('id', { ascending: true })
      .range(from, to),
  )
  if (aramaic.length === 0) throw new Error('aramaic_occurrences returned no rows; nothing was judged')

  const books = [...new Set(aramaic.map((row) => row.book))].sort()

  const hebrew = await collect<HebrewRow>('hebrew_occurrences', (from, to) =>
    supabase
      .from('hebrew_occurrences')
      .select('book,chapter,verse,word_index,form,morphological_code,hebrew_word_id')
      .in('book', books)
      .order('id', { ascending: true })
      .range(from, to),
  )

  const hebrewWords = await collect<{ id: string; strongs_number: string | null }>(
    'hebrew_words',
    (from, to) =>
      supabase
        .from('hebrew_words')
        .select('id,strongs_number')
        .order('id', { ascending: true })
        .range(from, to),
  )
  const strongsById = new Map(hebrewWords.map((row) => [row.id, row.strongs_number]))

  const aramaicWords = await collect<{ strongs_number: string | null }>(
    'aramaic_words',
    (from, to) =>
      supabase
        .from('aramaic_words')
        .select('strongs_number')
        .order('strongs_number', { ascending: true })
        .range(from, to),
  )
  const aramaicLexicon = new Set(
    aramaicWords.map((row) => row.strongs_number).filter((value): value is string => Boolean(value)),
  )

  const aramaicByVerse = new Map<string, AramaicRow[]>()
  for (const row of aramaic) {
    const key = keyOf(row)
    const rows = aramaicByVerse.get(key) ?? []
    rows.push(row)
    aramaicByVerse.set(key, rows)
  }
  const hebrewByVerse = new Map<string, HebrewRow[]>()
  for (const row of hebrew) {
    const key = keyOf(row)
    const rows = hebrewByVerse.get(key) ?? []
    rows.push(row)
    hebrewByVerse.set(key, rows)
  }

  const analysed: AnalysedVerse[] = []
  for (const [key, rows] of aramaicByVerse) {
    const [book, chapter, verse] = key.split('|')
    const companion = hebrewByVerse.get(key) ?? []
    analysed.push({
      book,
      chapter: Number(chapter),
      verse: Number(verse),
      analysis: analyseAramaicVerse({
        aramaic: rows,
        aramaicLexicon,
        hebrew: companion.map((row) => ({
          position: row.word_index,
          morphologicalCode: row.morphological_code,
          form: row.form,
          lexiconLinked: row.hebrew_word_id !== null,
          strongsNumber: row.hebrew_word_id ? strongsById.get(row.hebrew_word_id) ?? null : null,
        })),
      }),
    })
  }
  analysed.sort(
    (left, right) =>
      left.book.localeCompare(right.book) || left.chapter - right.chapter || left.verse - right.verse,
  )

  const summary = summarizeAramaicContiguity(analysed)
  console.log('Aramaic standalone contiguity (read-only)')
  console.log(`  verses in aramaic_occurrences:          ${summary.verses}`)
  console.log(`  positioned standalone rows:             ${summary.standaloneRows}`)
  console.log(
    `  unpositioned legacy rows (dropped):     ${summary.unpositionedStandaloneRows} standalone, ` +
      `${summary.unpositionedCompanionRows} companion`,
  )
  console.log(`  union rows (standalone + backfill):     ${summary.unionRows}`)
  console.log(
    `  standalone NOT a contiguous 1..N run:   ${summary.nonContiguousStandalone} of ${summary.verses}` +
      ` (${((summary.nonContiguousStandalone / summary.verses) * 100).toFixed(1)}%)`,
  )
  console.log(`    starts after word 1:                  ${summary.startsLate}`)
  console.log(`    ends before the companion's last word:${String(summary.endsEarly).padStart(5)}`)
  console.log(
    `  union NOT contiguous:                   ${summary.unionGapVerses} verse(s), ` +
      `${summary.unionGapPositions} missing position(s)`,
  )
  console.log('')
  console.log('  absent standalone positions, by cause:')
  for (const [cause, count] of Object.entries(summary.gapsByCause).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${String(count).padStart(5)}  ${cause}`)
  }
  console.log('')
  console.log('  verses by cause mix:')
  for (const [mix, count] of Object.entries(summary.versesByCauseMix).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${String(count).padStart(5)}  ${mix}`)
  }

  const affected = analysed.filter((verse) => verse.analysis.missing.length > 0)
  const shown = list ? affected : affected.slice(0, 20)
  console.log('')
  console.log(
    `  affected verses: ${affected.length}` + (list ? '' : ` (first ${shown.length}; pass --list for all)`),
  )
  for (const verse of shown) {
    const causes = [...new Set(verse.analysis.missing.map((gap) => gap.cause))].join(',')
    const missing = verse.analysis.missing.map((gap) => gap.position).join(',')
    console.log(
      `    ${verseLabel(verse.book, verse.chapter, verse.verse)} ` +
        `standalone ${verse.analysis.aramaicPositions.length}/${verse.analysis.unionPositions.length} ` +
        `missing ${missing} [${causes}]`,
    )
  }

  const defects = (Object.entries(summary.gapsByCause) as [AramaicGapCause, number][]).filter(
    ([cause, count]) => count > 0 && isDefectCause(cause),
  )
  if (summary.unionGapVerses > 0 || defects.length > 0) {
    console.error('')
    if (summary.unionGapVerses > 0) {
      console.error(`FAIL: the union has ${summary.unionGapVerses} non-contiguous verse(s); that is real data loss`)
    }
    for (const [cause, count] of defects) {
      console.error(`FAIL: ${count} position(s) classified as ${cause}; that is an import defect, not lexicon scope`)
    }
    process.exitCode = 1
    return
  }

  console.log('')
  console.log(
    'PASS (documented partial table): every absent position is explained by lexicon scope or a language switch, ' +
      'and the union is a contiguous 1..N run. aramaic_occurrences alone must not be presented as the whole verse.',
  )
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
