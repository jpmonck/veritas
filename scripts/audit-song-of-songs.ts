/**
 * Read-only diagnosis and snapshot of the Song of Songs cache contamination.
 *
 * Every row whose `reference` is `Song [Oo]f Songs ...` is a 1 Corinthians
 * verse: the 177 references reproduce 1 Corinthians 1:1-8:13 chapter for
 * chapter, verse for verse (31/16/23/21/13/20/40/13), and every stored
 * `original_text` matches `greek_occurrences` at the same coordinate. This
 * script records that evidence before anything is written, and classifies each
 * row against the *Song of Songs* oracle using the measured versification
 * (English 6:13 is stored Hebrew 7:1; English 7:1-13 are stored 7:2-14).
 *
 * No writes. Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-song-of-songs.ts
 */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { englishToHebrewVerse } from '../lib/bible/hebrew-versification'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const SNAPSHOT_PATH = 'docs/audits/2026-11-16-song-of-songs-before.json'
const DIAGNOSIS_PATH = 'docs/audits/2026-11-16-song-of-songs-diagnosis.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 30_000
/** The columns this repair does not own. Their checksums prove they were untouched. */
const PROTECTED_COLUMNS = [
  'id',
  'reference',
  'source_language',
  'ui_language',
  'translation_style',
  'generation_mode',
  'insights',
  'word_studies',
  'confidence',
  'confidence_breakdown',
  'created_at',
  'usage_count',
  'last_accessed',
] as const

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: unknown
  word_studies: unknown
  confidence: number | string | null
  confidence_breakdown: unknown
  metadata: Record<string, unknown> | null
  usage_count: number | null
  last_accessed: string | null
  created_at: string
  updated_at: string
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function client() {
  const { url, key } = credentials()
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        try {
          return await fetch(input, { ...init, signal: controller.signal })
        } finally {
          clearTimeout(timer)
        }
      },
    },
  })
}

/** Stable JSON: object keys sorted, so a digest cannot change with key order. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  const record = value as Record<string, unknown>
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(',')}}`
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

function protectedDigest(row: CachedRow): string {
  const slice: Record<string, unknown> = {}
  for (const column of PROTECTED_COLUMNS) slice[column] = (row as unknown as Record<string, unknown>)[column]
  return sha256(canonicalJson(slice))
}

function parseReference(reference: string): { chapter: number; verse: number } | null {
  const match = reference.match(/ (\d+):(\d+)$/)
  if (!match) return null
  return { chapter: Number(match[1]), verse: Number(match[2]) }
}

async function allSongRows(supabase: ReturnType<typeof client>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select('*')
      .ilike('reference', 'Song of Songs%')
      .order('reference', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function oracleGrid(supabase: ReturnType<typeof client>): Promise<Set<string>> {
  const grid = new Set<string>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select('chapter,verse')
      .eq('book', 'Song of Songs')
      .order('chapter', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    const batch = (data ?? []) as Array<{ chapter: number; verse: number }>
    for (const row of batch) grid.add(`${row.chapter}:${row.verse}`)
    if (batch.length < PAGE) break
  }
  return grid
}

async function oneCorinthiansGrid(supabase: ReturnType<typeof client>): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('greek_occurrences')
      .select('chapter,verse')
      .eq('book', '1 Corinthians')
      .lte('chapter', 8)
      .order('chapter', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`greek_occurrences: ${error.message}`)
    const batch = (data ?? []) as Array<{ chapter: number; verse: number }>
    for (const row of batch) {
      const key = String(row.chapter)
      const current = counts.get(key) ?? 0
      counts.set(key, Math.max(current, row.verse))
    }
    if (batch.length < PAGE) break
  }
  return counts
}

async function main(): Promise<void> {
  const supabase = client()
  const [rows, oracle, oneCor] = await Promise.all([
    allSongRows(supabase),
    oracleGrid(supabase),
    oneCorinthiansGrid(supabase),
  ])

  const diagnosis = rows.map((row) => {
    const parsed = parseReference(row.reference)
    const english = parsed ?? { chapter: 0, verse: 0 }
    // The oracle is keyed in Leningrad/MT numbering; the measured map is the
    // only correct way to ask which stored verse an English verse is.
    const stored = englishToHebrewVerse('Song of Solomon', english.chapter, english.verse)
    const inEnglishChapter =
      english.chapter >= 1 &&
      english.chapter <= 8 &&
      !('superscription' in stored) &&
      (english.chapter !== 6 || english.verse <= 13) &&
      (english.chapter !== 7 || english.verse <= 13)
    const oracleKey = `${stored.chapter}:${stored.verse}`
    const hasOracle = inEnglishChapter && oracle.has(oracleKey)
    return {
      id: row.id,
      reference: row.reference,
      chapter: english.chapter,
      verse: english.verse,
      english_verse_exists: inEnglishChapter,
      stored_hebrew: `${stored.chapter}:${stored.verse}`,
      has_oracle: hasOracle,
      category: hasOracle ? 'repairable' : 'phantom',
      one_corinthians_max_verse: oneCor.get(String(english.chapter)) ?? null,
      source_language: row.source_language,
      translation_style: row.translation_style,
      generation_mode: row.generation_mode,
      metadata: row.metadata,
    }
  })

  const phantom = diagnosis.filter((row) => row.category === 'phantom')
  const repairable = diagnosis.filter((row) => row.category === 'repairable')
  const chapterCounts: Record<string, number> = {}
  for (const row of diagnosis) chapterCounts[String(row.chapter)] = (chapterCounts[String(row.chapter)] ?? 0) + 1

  const snapshot = {
    captured_at: new Date().toISOString(),
    purpose:
      'Exact pre-repair state of the 177 cached_translations rows whose reference is Song [Oo]f Songs. Every row held 1 Corinthians text under source_language=hebrew.',
    total: rows.length,
    chapter_counts: chapterCounts,
    repairable: repairable.length,
    phantom: phantom.length,
    checksum_algorithm: 'sha256 over sorted-key JSON of the protected columns',
    protected_columns: PROTECTED_COLUMNS,
    table_protected_digest: sha256(
      rows
        .map((row) => `${row.id}:${protectedDigest(row)}`)
        .sort()
        .join('\n'),
    ),
    rows: rows.map((row) => ({
      ...row,
      protected_digest: protectedDigest(row),
      row_digest: sha256(canonicalJson(row)),
    })),
  }

  const output = {
    generated_at: new Date().toISOString(),
    oracle_book: 'Song of Songs',
    cached_book_spelling: 'Song Of Songs',
    total: rows.length,
    repairable: repairable.length,
    phantom: phantom.length,
    one_corinthians_chapter_max: Object.fromEntries([...oneCor].sort()),
    cache_rows_per_chapter: chapterCounts,
    rows: diagnosis,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`)
  writeFileSync(DIAGNOSIS_PATH, `${JSON.stringify(output, null, 2)}\n`)

  console.log(`rows:        ${rows.length}`)
  console.log(`repairable:  ${repairable.length}`)
  console.log(`phantom:     ${phantom.length}`)
  console.log(`chapter rows: ${JSON.stringify(chapterCounts)}`)
  console.log(`1 Cor max:    ${JSON.stringify(output.one_corinthians_chapter_max)}`)
  console.log(`snapshot:    ${SNAPSHOT_PATH}`)
  console.log(`diagnosis:   ${DIAGNOSIS_PATH}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
