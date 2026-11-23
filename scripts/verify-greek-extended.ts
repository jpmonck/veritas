/**
 * Verify the greek_words extended-number fill and occurrence linking.
 *
 *   npx tsx scripts/verify-greek-extended.ts
 *
 * Read-only. Prints counts and sample rows.
 */
import { readFileSync } from 'node:fs'

const SAMPLE_NUMBERS = ['G6053', 'G9996', 'G20447', 'G6013', 'G7530']

function loadEnv() {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

async function main() {
  loadEnv()
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase URL or service role key is missing')
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

  const count = async (path: string) => {
    const response = await fetch(`${url}/rest/v1/${path}`, {
      headers: { ...headers, Prefer: 'count=exact', Range: '0-0' },
    })
    if (!response.ok) throw new Error(`COUNT ${path} -> ${response.status}`)
    return Number((response.headers.get('content-range') || '*/0').split('/')[1])
  }
  const get = async <T>(path: string): Promise<T[]> => {
    const response = await fetch(`${url}/rest/v1/${path}`, { headers })
    const text = await response.text()
    if (!response.ok) throw new Error(`GET ${path} -> ${response.status}: ${text.slice(0, 300)}`)
    return JSON.parse(text) as T[]
  }
  const inList = SAMPLE_NUMBERS.map((n) => `"${n}"`).join(',')

  const words = await count('greek_words?select=id')
  const occurrences = await count('greek_occurrences?select=id')
  const orphans = await count('greek_occurrences?select=id&greek_word_id=is.null')
  const blankLemma = await count('greek_words?select=id&or=(lemma.is.null,lemma.eq.)')
  const blankDefinition = await count('greek_words?select=id&or=(definition.is.null,definition.eq.)')

  console.log(`greek_words rows: ${words} (expected 5699)`)
  console.log(`greek_occurrences rows: ${occurrences} (expected 137700)`)
  console.log(`greek_occurrences with null greek_word_id: ${orphans} (expected 0)`)
  console.log(`greek_words blank lemma: ${blankLemma} (expected 0)`)
  console.log(`greek_words blank definition: ${blankDefinition} (expected 0)`)

  const samples = await get<{
    strongs_number: string
    lemma: string
    definition: string
    transliteration: string | null
    part_of_speech: string | null
    frequency: number
  }>(`greek_words?select=strongs_number,lemma,definition,transliteration,part_of_speech,frequency&strongs_number=in.(${inList})&order=strongs_number`)
  console.log('\nSample new lexicon rows:')
  for (const row of samples) {
    console.log(`  ${row.strongs_number}\t${row.lemma}\t${row.definition}\t${row.transliteration || '-'}\t${row.part_of_speech || '-'}\tfreq ${row.frequency}`)
  }

  const sampleOccurrences = await get<{
    passage: string
    form: string
    strongs_number: string
    greek_word_id: string | null
    greek_words: { lemma: string; definition: string } | null
  }>(`greek_occurrences?select=passage,form,strongs_number,greek_word_id,greek_words(lemma,definition)&strongs_number=in.(${inList})&order=strongs_number&limit=5`)
  console.log('\nLinked sample occurrences:')
  for (const row of sampleOccurrences) {
    console.log(`  ${row.passage}\t${row.form}\t${row.strongs_number}\t${row.greek_word_id ? 'linked' : 'NULL'}\t${row.greek_words?.lemma || '-'} / ${row.greek_words?.definition || '-'}`)
  }

  const byNumber = await get<{ strongs_number: string; frequency: number }>(
    `greek_words?select=strongs_number,frequency&strongs_number=in.(${inList})`,
  )
  for (const row of byNumber) {
    const actual = await count(`greek_occurrences?select=id&strongs_number=eq.${encodeURIComponent(row.strongs_number)}`)
    console.log(`  ${row.strongs_number} frequency ${row.frequency}, occurrence rows ${actual}${row.frequency === actual ? ' ✓' : ' MISMATCH'}`)
  }

  const allWords: Array<{ strongs_number: string; frequency: number; lemma: string; definition: string }> = []
  for (let offset = 0; ; offset += 1000) {
    const page = await get<{ strongs_number: string; frequency: number; lemma: string; definition: string }>(
      `greek_words?select=strongs_number,frequency,lemma,definition&order=strongs_number&limit=1000&offset=${offset}`,
    )
    allWords.push(...page)
    if (page.length < 1000) break
  }
  // G5625 (a second ὠφελέω row, no occurrences, outside Strong's G1–G5624) was
  // deleted on 2026-11-23 with the 99 unused rows in the unassigned G3203–G3302
  // block. The filter stays so a future import cannot silently join the census.
  const extended = allWords.filter(
    (row) => Number(row.strongs_number.replace(/\D/g, '')) > 5624 && row.strongs_number !== 'G5625',
  )
  const extendedList = extended.map((row) => `"${row.strongs_number}"`).join(',')
  const extendedOccurrences = await get<{ strongs_number: string }>(
    `greek_occurrences?select=strongs_number&strongs_number=in.(${extendedList})&limit=1000`,
  )
  console.log(`\nExtended rows (numeric > 5624): ${extended.length} (expected 75)`)
  const actualCounts = new Map<string, number>()
  for (const row of extendedOccurrences) actualCounts.set(row.strongs_number, (actualCounts.get(row.strongs_number) || 0) + 1)
  let mismatches = 0
  for (const row of extended) {
    const actual = actualCounts.get(row.strongs_number) || 0
    if (actual !== row.frequency) {
      mismatches += 1
      console.log(`  ${row.strongs_number} frequency ${row.frequency}, occurrence rows ${actual} MISMATCH`)
    }
    if (!row.lemma.trim() || !row.definition.trim()) {
      mismatches += 1
      console.log(`  ${row.strongs_number} blank lemma/definition`)
    }
  }
  console.log(`Extended frequency mismatches: ${mismatches} (expected 0)`)

  const ok = words === 5699 && occurrences === 137700 && orphans === 0 && blankLemma === 0 && blankDefinition === 0 && extended.length === 75 && mismatches === 0

  console.log(`\n${ok ? 'PASS' : 'FAIL'}`)
  if (!ok) process.exit(1)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
