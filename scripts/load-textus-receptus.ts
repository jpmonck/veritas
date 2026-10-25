/**
 * Insert the sixteen KJV-only verses into greek_occurrences as `text_base = 'tr'`.
 *
 *   npx tsx scripts/load-textus-receptus.ts            # dry run
 *   npx tsx scripts/load-textus-receptus.ts --apply    # snapshot, then write
 *   npx tsx scripts/load-textus-receptus.ts --sql      # print the payload
 *
 * WHY A SEPARATE WRITER
 *
 * `scripts/load-stepbible-greek.ts` truncates and reloads the whole table (and
 * now tags whole-verse non-Nestle streams `tr`). This script exists for the
 * database that was loaded before `text_base` existed: the sixteen verses have
 * no rows there, and re-running the full 142k-row load is a much larger
 * operation than adding 206 known rows.
 *
 * ORDER OF OPERATIONS
 *
 *   1. Apply supabase/migrations/20261025130000_greek_occurrences_text_base.sql.
 *      The REST key cannot run DDL, so this script refuses to start if the
 *      column is missing rather than guessing.
 *   2. Run this script with --apply. It reads the current rows for the sixteen
 *      verses, writes them to data/textus-receptus/snapshot-*.json, then
 *      replaces only the `tr` rows for those verses.
 *
 * The Greek is derived from TAGNT (CC BY 4.0) at run time, never typed. See
 * `scripts/lib/textus-receptus.ts` for the source and the invariants.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import {
  download,
  linkToken,
  loadEnv,
  parseFile,
  resolveCollisions,
  wordIds,
} from './load-stepbible-greek'
import {
  TR_SOURCE,
  TR_TOTAL_TOKENS,
  extractTextusReceptusVerses,
  trInsertSql,
  type TrVerse,
} from './lib/textus-receptus'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SNAPSHOT_DIR = `${ROOT}data/textus-receptus/`

async function derivation(): Promise<TrVerse[]> {
  const cached = TR_SOURCE.files.map((name) => `${ROOT}data/stepbible/${name}`)
  const readable = await Promise.all(
    cached.map(async (path) => {
      try {
        return (await readFile(path)).length > 1_000_000 ? path : null
      } catch {
        return null
      }
    }),
  )
  const paths = readable.every((path): path is string => path !== null) ? readable : await download()
  const tokens = resolveCollisions(
    (await Promise.all(paths.map(async (path) => parseFile(await readFile(path, 'utf8'))))).flatMap(
      (file) => file.tokens,
    ),
  )
  return extractTextusReceptusVerses(tokens)
}

async function assertColumn(db: SupabaseClient) {
  const { error } = await db.from('greek_occurrences').select('text_base').limit(1)
  if (error) {
    throw new Error(
      `greek_occurrences.text_base is not readable (${error.message}). ` +
        'Apply supabase/migrations/20261025130000_greek_occurrences_text_base.sql first; ' +
        'this script does not run DDL.',
    )
  }
}

async function snapshot(db: SupabaseClient, verses: readonly TrVerse[]) {
  const capturedAt = new Date().toISOString()
  const state: Record<string, unknown[]> = {}
  for (const verse of verses) {
    const { data, error } = await db
      .from('greek_occurrences')
      .select('*')
      .eq('book', verse.book)
      .eq('chapter', verse.chapter)
      .eq('verse', verse.verse)
      .order('position', { ascending: true })
    if (error) throw new Error(`Snapshot ${verse.reference}: ${error.message}`)
    state[verse.reference] = data ?? []
  }
  await mkdir(SNAPSHOT_DIR, { recursive: true })
  const stamp = capturedAt.replace(/[:.]/g, '-')
  const path = `${SNAPSHOT_DIR}snapshot-${stamp}.json`
  await writeFile(path, JSON.stringify({ capturedAt, source: TR_SOURCE, state }, null, 2), 'utf8')
  console.log(`Snapshot of the affected verses: ${path}`)
}

async function apply(verses: readonly TrVerse[]) {
  loadEnv()
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service role is not configured')
  const db = createClient(url, key, { auth: { persistSession: false } })
  await assertColumn(db)

  // A critical-text row for one of these verses would be mixed provenance.
  // The migration re-tags such rows; this writer refuses instead of guessing.
  for (const verse of verses) {
    const { count, error } = await db
      .from('greek_occurrences')
      .select('id', { count: 'exact', head: true })
      .eq('book', verse.book)
      .eq('chapter', verse.chapter)
      .eq('verse', verse.verse)
      .neq('text_base', 'tr')
    if (error) throw new Error(`${verse.reference}: ${error.message}`)
    if (count && count > 0) {
      throw new Error(
        `${verse.reference} has ${count} row(s) tagged as critical text. ` +
          'Apply the migration (it re-tags these verses to tr) before running this script.',
      )
    }
  }

  await snapshot(db, verses)

  for (const verse of verses) {
    const { error } = await db
      .from('greek_occurrences')
      .delete()
      .eq('book', verse.book)
      .eq('chapter', verse.chapter)
      .eq('verse', verse.verse)
      .eq('text_base', 'tr')
    if (error) throw new Error(`Clear ${verse.reference}: ${error.message}`)
  }

  const { ids, lemmas } = await wordIds(db)
  const rows = verses.flatMap((verse) =>
    verse.words.map((token) => {
      const match = linkToken(token, ids, lemmas)
      return {
        greek_word_id: match.id,
        passage: verse.reference,
        book: verse.book,
        chapter: verse.chapter,
        verse: verse.verse,
        form: token.form,
        position: token.position,
        strongs_number: match.strongs,
        morphological_code: token.morph || null,
        verse_text: token.form,
        context_window: verse.text,
        text_base: 'tr' as const,
      }
    }),
  )
  const unlinked = rows.filter((row) => row.greek_word_id === null).length
  if (unlinked > 0) console.warn(`WARNING: ${unlinked} token(s) have no greek_words link`)

  for (let index = 0; index < rows.length; index += 200) {
    const batch = rows.slice(index, index + 200)
    const { error } = await db.from('greek_occurrences').insert(batch)
    if (error) throw new Error(`Insert at ${index}: ${error.message}`)
  }

  for (const verse of verses) {
    const { data, error } = await db
      .from('greek_occurrences')
      .select('position, form')
      .eq('book', verse.book)
      .eq('chapter', verse.chapter)
      .eq('verse', verse.verse)
      .eq('text_base', 'tr')
      .order('position', { ascending: true })
    if (error) throw new Error(`Verify ${verse.reference}: ${error.message}`)
    const positions = (data ?? []).map((row) => Number(row.position))
    const contiguous =
      positions.length === verse.tokens && positions.every((position, i) => position === i + 1)
    if (!contiguous) {
      throw new Error(
        `${verse.reference}: stored positions are ${positions.join(',')} but ${verse.tokens} contiguous tokens were written`,
      )
    }
  }
  console.log(`Inserted ${rows.length} TR tokens across ${verses.length} verses.`)
}

async function main() {
  const applyFlag = process.argv.includes('--apply')
  const sqlFlag = process.argv.includes('--sql')
  const verses = await derivation()
  const total = verses.reduce((sum, verse) => sum + verse.words.length, 0)
  if (total !== TR_TOTAL_TOKENS) throw new Error('Token total does not match the declared 206')
  console.log(`Derived ${total} TR tokens for ${verses.length} verses from ${TR_SOURCE.name}`)
  if (sqlFlag) {
    console.log(trInsertSql(verses))
    return
  }
  if (!applyFlag) {
    for (const verse of verses) console.log(`  ${verse.reference}: ${verse.words.length} tokens (dry run)`)
    console.log('Nothing written. Pass --apply to snapshot and insert, or --sql to print the payload.')
    return
  }
  await apply(verses)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
