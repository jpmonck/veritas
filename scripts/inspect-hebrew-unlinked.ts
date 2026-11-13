/**
 * READ-ONLY: describe the Hebrew occurrence rows that have no lexicon link.
 *
 * This is an investigation tool, not a repair. It prints the shapes of the
 * 5,951 `hebrew_occurrences` rows whose `hebrew_word_id` is NULL so a decision
 * about splitting or an explicit absence state is made from the stored data
 * rather than from a guess.
 *
 *   npx tsx scripts/inspect-hebrew-unlinked.ts
 */
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false } })

interface Row {
  id: string
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string
  morphological_code: string | null
  wlc_id: string | null
  hebrew_word_id: string | null
}

async function main() {
  const rows: Row[] = []
  const pageSize = 1000
  // Keyset paging on `id`, not `.range(from, to)`: offset cost grows with depth
  // (the 5,951-row lexicon audit once spent an hour in offset pages), and this
  // script is meant to stay usable if the unlinked set grows.
  let after: string | null = null
  for (;;) {
    let request = supabase
      .from('hebrew_occurrences')
      .select('id,book,chapter,verse,word_index,form,morphological_code,wlc_id,hebrew_word_id')
      .is('hebrew_word_id', null)
      .order('id', { ascending: true })
      .limit(pageSize)
    if (after) request = request.gt('id', after)
    const { data, error } = await request
    if (error) throw new Error(error.message)
    if (!data || data.length === 0) break
    rows.push(...(data as Row[]))
    if (data.length < pageSize) break
    after = (data[data.length - 1] as Row).id
  }

  console.log(`unlinked rows: ${rows.length}`)
  const verses = new Set(rows.map((row) => `${row.book}|${row.chapter}|${row.verse}`))
  console.log(`verses: ${verses.size}`)

  const morph = new Map<string, number>()
  const forms = new Map<string, number>()
  const books = new Map<string, number>()
  for (const row of rows) {
    const code = row.morphological_code ?? '(none)'
    morph.set(code, (morph.get(code) ?? 0) + 1)
    forms.set(row.form, (forms.get(row.form) ?? 0) + 1)
    books.set(row.book, (books.get(row.book) ?? 0) + 1)
  }
  console.log('\nmorphological_code:')
  for (const [code, count] of [...morph].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(count).padStart(5)}  ${code}`)
  }
  console.log('\nbooks:')
  for (const [book, count] of [...books].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(count).padStart(5)}  ${book}`)
  }
  console.log('\nmost frequent forms:')
  for (const [form, count] of [...forms].sort((a, b) => b[1] - a[1]).slice(0, 40)) {
    console.log(`  ${String(count).padStart(5)}  ${JSON.stringify(form)}`)
  }
  console.log('\nsample rows:')
  for (const row of rows.slice(0, 40)) {
    console.log(
      `  ${row.book} ${row.chapter}:${row.verse}#${row.word_index} ${JSON.stringify(row.form)} ` +
        `${row.morphological_code ?? ''} wlc=${row.wlc_id ?? 'null'}`,
    )
  }
}

void main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
