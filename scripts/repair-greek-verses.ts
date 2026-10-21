/**
 * Repair greek_occurrences verses that STEPBible's alternate-versification
 * suffixes knocked out of the loader.
 *
 * Superseded by `scripts/repair-greek-occurrence-gaps.ts`, which also fills the
 * positions that only a TR/Byz edition attests. The loader no longer filters on
 * edition, so this script's "expected" set now equals TAGNT and it will treat a
 * wholly absent TR/Byz-only verse (e.g. John 5:4) as fully missing. Prefer the
 * newer script.
 *
 * A TAGNT word line can carry bracketed alternates after the primary
 * reference — `( )` for the NA editions, `[ ]` for the KJV, `{ }` for others.
 * The old loader required a bare `Book.Chapter.Verse#Position=` and dropped
 * every line with a suffix. This script re-parses the cached TAGNT files with
 * the corrected parser, finds verses that store fewer tokens than the source
 * yields, and INSERTs only the missing positions. Nothing is deleted, truncated
 * or overwritten, so a second run is a no-op.
 *
 * Purely derived: it does not re-run the full corpus load.
 *
 *   npx tsx scripts/repair-greek-verses.ts            # dry run
 *   npx tsx scripts/repair-greek-verses.ts --apply    # insert missing tokens
 *
 * The source files stay in data/stepbible/ and are not committed (CC BY 4.0,
 * STEPBible.org).
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { parseFile, resolveCollisions, wordIds, linkToken, type Token } from './load-stepbible-greek'

const FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]
const DATA_DIR = fileURLToPath(new URL('../data/stepbible/', import.meta.url))

interface StoredRow {
  id: string
  position: number | null
  form: string
  strongs_number: string | null
  morphological_code: string | null
  context_window: string | null
  greek_word_id: string | null
  verse_text: string | null
  passage: string
}

function loadEnv() {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

async function allStored(db: SupabaseClient): Promise<Map<string, StoredRow[]>> {
  const grouped = new Map<string, StoredRow[]>()
  const page = 1000
  for (let from = 0; ; from += page) {
    const { data, error } = await db
      .from('greek_occurrences')
      .select('id, position, form, strongs_number, morphological_code, context_window, greek_word_id, verse_text, passage, book, chapter, verse')
      .order('book')
      .order('chapter')
      .order('verse')
      .order('position')
      .range(from, from + page - 1)
    if (error) throw new Error(error.message)
    for (const row of (data || []) as Array<StoredRow & { book: string; chapter: number; verse: number }>) {
      const key = `${row.book}|${row.chapter}|${row.verse}`
      const list = grouped.get(key) || []
      list.push(row)
      grouped.set(key, list)
    }
    if (!data || data.length < page) break
  }
  return grouped
}

async function main() {
  loadEnv()
  const apply = process.argv.includes('--apply')

  const parsed = FILES.map((name) => parseFile(readFileSync(`${DATA_DIR}${name}`, 'utf8')))
  const unparsed = parsed.flatMap((file) => file.unparsed)
  if (unparsed.length > 0) throw new Error(`Unparsed TAGNT references:\n  ${unparsed.join('\n  ')}`)
  const tokens = resolveCollisions(parsed.flatMap((file) => file.tokens))

  const byVerse = new Map<string, Token[]>()
  for (const token of tokens) {
    const key = `${token.book}|${token.chapter}|${token.verse}`
    const list = byVerse.get(key) || []
    list.push(token)
    byVerse.set(key, list)
  }
  for (const list of byVerse.values()) list.sort((a, b) => a.position - b.position)

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service role is not configured')
  const db = createClient(url, key, { auth: { persistSession: false } })

  console.log(`Source tokens ${tokens.length} across ${byVerse.size} verses. Checking stored verses…`)

  const damaged: Array<{ token: Token; expected: Token[]; stored: StoredRow[]; missing: Token[] }> = []
  const storedByVerse = await allStored(db)
  console.log(`Stored rows ${[...storedByVerse.values()].reduce((sum, rows) => sum + rows.length, 0)} across ${storedByVerse.size} verses.`)
  for (const [key, expected] of byVerse) {
    const [book, chapter, verse] = key.split('|').map((part, index) => (index === 0 ? part : Number(part)))
    const stored = storedByVerse.get(key) || []
    const present = new Set(stored.map((row) => row.position))
    const missing = expected.filter((token) => !present.has(token.position))
    if (missing.length > 0) damaged.push({ token: { ...expected[0], book: book as string, chapter: chapter as number, verse: verse as number }, expected, stored, missing })
  }

  const totalMissing = damaged.reduce((sum, verse) => sum + verse.missing.length, 0)
  console.log(`Verses storing fewer tokens than the source: ${damaged.length}, missing tokens ${totalMissing}`)
  for (const verse of damaged) {
    console.log(`  ${verse.token.book} ${verse.token.chapter}:${verse.token.verse} stored ${verse.stored.length} / source ${verse.expected.length}, missing ${verse.missing.length} (positions ${verse.missing.map((t) => t.position).join(',')})`)
  }
  if (damaged.length === 0) {
    console.log('Nothing to repair — every verse already matches its source token count.')
    return
  }
  if (!apply) {
    console.log('\nDry run. Re-run with --apply to insert the missing tokens.')
    return
  }

  const { ids, lemmas } = await wordIds(db)
  let inserted = 0
  let contextUpdated = 0
  for (const verse of damaged) {
    const { token, expected, stored } = verse
    // The loader's context_window is every form of the verse in position order.
    const context = expected.map((item) => item.form).join(' ')
    const rows = verse.missing.map((item) => {
      const match = linkToken(item, ids, lemmas)
      return {
        greek_word_id: match.id,
        passage: `${item.book} ${item.chapter}:${item.verse}`,
        book: item.book,
        chapter: item.chapter,
        verse: item.verse,
        form: item.form,
        position: item.position,
        strongs_number: match.strongs,
        morphological_code: item.morph || null,
        verse_text: item.form,
        context_window: context,
      }
    })
    const { error } = await db.from('greek_occurrences').insert(rows)
    if (error) throw new Error(`Insert ${token.book} ${token.chapter}:${token.verse}: ${error.message}`)
    inserted += rows.length

    // Existing rows of a repaired verse still carry the truncated verse string
    // in context_window. Refresh that derived column only; forms, positions,
    // morphology and Strong's numbers are left untouched.
    const stale = stored.filter((row) => row.context_window !== context)
    if (stale.length > 0) {
      const { error: updateError } = await db
        .from('greek_occurrences')
        .update({ context_window: context })
        .in('id', stale.map((row) => row.id))
      if (updateError) throw new Error(`Context refresh ${token.book} ${token.chapter}:${token.verse}: ${updateError.message}`)
      contextUpdated += stale.length
    }
  }
  console.log(`\nInserted ${inserted} tokens across ${damaged.length} verses. Refreshed context_window on ${contextUpdated} existing rows.`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
