/**
 * Read-only audit: does every stored transliteration describe its own verse?
 *
 * The defect (2026-11-17): `cached_translations` holds Ps 23:1 with
 * `miz.mor david YHWH bet-e.qed ha.ro.im lo cha.ser`. `bet-e.qed ha.ro.im` is
 * the place name Beth-eked of the shepherds (2 Kings 10:12), not vocabulary of
 * Psalm 23. The write path builds the transliteration by joining
 * `hebrew_words.transliteration` over the verse's occurrences
 * (`app/api/translation/ai/route.ts:fetchOriginalText`), and the lexicon row for
 * H7462 ("pasture, tend") had been overwritten on 2025-11-07 with H1044's
 * lemma, so every verse containing a form of רעה received a foreign phrase.
 *
 * This script classifies every row without writing:
 *
 *   exact         stored equals `hebrewTransliterate`/`greekTransliterate` of
 *                 the stored `original_text` (normalised)
 *   scheme-drift  same verse, different scheme or inflection (the lexicon
 *                 spells lemmas dotted and uninflected: `na.vat` for וַיַּבֵּט)
 *   contaminated  the stored value contains a multiword lexicon phrase whose
 *                 lemma is absent from the row's own `original_text`
 *   absent        no stored transliteration
 *   unclassifiable no source text, or text of a different language
 *
 * `contaminated` is proved from the row's own text and the lexicon, never from
 * a string distance, so a future transliterator change cannot manufacture one.
 * See `scripts/lib/transliteration-integrity.ts` for the discriminator.
 *
 * Why the work is chunked across child processes: `hebrew-transliteration`
 * retains roughly 50 KB per `transliterate()` call for the life of the process
 * (measured 2026-11-17: 2,000 calls → 115 MB retained after a forced gc, 5,000
 * → ~800 MB). Calling it 23,000 times in one process turns the audit into a GC
 * death spiral. Each worker handles a bounded batch, so the leak is capped; the
 * parent never transliterates.
 *
 * No writes. Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-transliteration-integrity.ts [--limit=2000] [--workers=4]
 */
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import {
  classifyTransliteration,
  indexMultiwordPhrases,
  type IndexedPhrase,
  type IntegrityResult,
  type MultiwordLexiconEntry,
  writtenWords,
} from './lib/transliteration-integrity'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const OUTPUT_PATH = 'docs/audits/2026-11-17-transliteration-integrity.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 60_000
const DEFAULT_CHUNK = 2_000
const DEFAULT_WORKERS = 4

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  created_at: string
}

interface AuditedRow extends IntegrityResult {
  id: string
  reference: string
  source_language: string
  translation_style: string
  generation_mode: string
  created_at: string
  original_text: string | null
  stored: string
  expected: string | null
  transliteration_error: string | null
  foreign: Array<{ phrase: string; strongsNumber: string; lemma: string; unmatched: string[]; belongs_to: string | null }>
  variants: Array<{ phrase: string; strongsNumber: string; lemma: string; unmatched: string[] }>
}

function argument(name: string, fallback: number): number {
  const match = process.argv.find((value) => value.startsWith(`--${name}=`))
  if (!match) return fallback
  const parsed = Number(match.slice(name.length + 3))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function client() {
  const { url, key } = credentials()
  return readOnlyClient(
    createClient(url, key, {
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
    }),
  )
}

async function allCachedRows(supabase: ReturnType<typeof client>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,created_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function lexiconMultiwordEntries(
  supabase: ReturnType<typeof client>,
  table: 'hebrew_words' | 'greek_words' | 'aramaic_words',
  language: MultiwordLexiconEntry['language'],
): Promise<MultiwordLexiconEntry[]> {
  const entries: MultiwordLexiconEntry[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select('strongs_number,lemma,transliteration')
      .like('lemma', '% %')
      .order('strongs_number', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as Array<{
      strongs_number: string | null
      lemma: string | null
      transliteration: string | null
    }>
    for (const row of batch) {
      if (!row.lemma || !row.transliteration || !row.strongs_number) continue
      entries.push({
        strongsNumber: row.strongs_number,
        language,
        lemma: row.lemma,
        transliteration: row.transliteration,
      })
    }
    if (batch.length < PAGE) break
  }
  return entries
}

function bucket(result: AuditedRow): string {
  if (result.verdict !== 'scheme-drift') return result.verdict
  return result.created_at < '2026-11-01' ? 'scheme-drift (legacy)' : 'scheme-drift (recent)'
}

/* -------------------------------------------------------------------------- */
/* Worker: classify a bounded batch. Never touches the database.               */
/* -------------------------------------------------------------------------- */

interface WorkerRequest {
  rows: CachedRow[]
  phrases: IndexedPhrase[]
}

async function runWorker(requestPath: string): Promise<void> {
  const request = JSON.parse(readFileSync(requestPath, 'utf8')) as WorkerRequest
  // The libraries are imported lazily so the parent process never pays the
  // ~800 MB retained-table cost.
  const [{ transliterate: greekTransliterate }, { transliterate: hebrewTransliterate }] = await Promise.all([
    import('greek-transliteration'),
    import('hebrew-transliteration'),
  ])
  const expectedCache = new Map<string, string>()
  const expectedFor = (row: CachedRow): { expected: string | null; error: string | null } => {
    if (!row.original_text || !row.original_text.trim()) return { expected: null, error: null }
    const cached = expectedCache.get(row.original_text)
    if (cached !== undefined) return { expected: cached, error: null }
    try {
      let expected: string
      if (row.source_language === 'greek') {
        expected = greekTransliterate(row.original_text)
      } else if (row.source_language === 'hebrew' || row.source_language === 'aramaic') {
        expected = hebrewTransliterate(row.original_text)
      } else {
        return { expected: null, error: `unsupported language ${row.source_language}` }
      }
      expectedCache.set(row.original_text, expected)
      return { expected, error: null }
    } catch (error) {
      return { expected: null, error: error instanceof Error ? error.message : String(error) }
    }
  }

  const audited: AuditedRow[] = request.rows.map((row) => {
    const { expected, error } = expectedFor(row)
    const result = classifyTransliteration(row, expected, request.phrases)
    return {
      ...result,
      id: row.id,
      reference: row.reference,
      source_language: row.source_language,
      translation_style: row.translation_style,
      generation_mode: row.generation_mode,
      created_at: row.created_at,
      original_text: row.original_text,
      stored: row.transliteration ?? '',
      expected,
      transliteration_error: error,
      foreign: result.foreign.map((hit) => ({ ...hit, belongs_to: null })),
      variants: result.variants,
    }
  })

  writeFileSync(`${requestPath}.result`, JSON.stringify(audited))
}

/* -------------------------------------------------------------------------- */
/* Parent                                                                      */
/* -------------------------------------------------------------------------- */

function runChild(scriptPath: string, requestPath: string): Promise<void> {
  return new Promise((done, fail) => {
    // Spawn through the tsx CLI so the worker gets the same TypeScript loader as
    // the parent, without replaying `process.execArgv` (which would inherit
    // `--env-file` and other parent-only flags).
    const child = spawn(
      process.execPath,
      [resolve('node_modules/tsx/dist/cli.mjs'), scriptPath, '--worker', requestPath],
      { stdio: ['ignore', 'inherit', 'inherit'] },
    )
    child.on('error', fail)
    child.on('exit', (code) => {
      if (code === 0) done()
      else fail(new Error(`worker exited with ${code} for ${requestPath}`))
    })
  })
}

async function main(): Promise<void> {
  const workerIndex = process.argv.indexOf('--worker')
  if (workerIndex !== -1) {
    const requestPath = process.argv[workerIndex + 1]
    if (!requestPath) throw new Error('--worker requires a request path')
    await runWorker(requestPath)
    return
  }

  const limit = argument('limit', Number.POSITIVE_INFINITY)
  const chunkSize = argument('chunk', DEFAULT_CHUNK)
  const workerCount = argument('workers', DEFAULT_WORKERS)
  const started = Date.now()
  const supabase = client()
  const [allRows, hebrewEntries, greekEntries, aramaicEntries] = await Promise.all([
    allCachedRows(supabase),
    lexiconMultiwordEntries(supabase, 'hebrew_words', 'hebrew'),
    lexiconMultiwordEntries(supabase, 'greek_words', 'greek'),
    lexiconMultiwordEntries(supabase, 'aramaic_words', 'aramaic'),
  ])
  const rows = limit < allRows.length ? allRows.slice(0, limit) : allRows
  const phrases = indexMultiwordPhrases([...hebrewEntries, ...greekEntries, ...aramaicEntries])
  console.error(
    `loaded ${rows.length}/${allRows.length} rows in ${Date.now() - started}ms; ` +
      `${hebrewEntries.length}/${greekEntries.length}/${aramaicEntries.length} multiword lexicon entries, ${phrases.length} phrase variants`,
  )

  const directory = mkdtempSync(join(tmpdir(), 'tr-integrity-'))
  const chunks: string[] = []
  for (let offset = 0; offset < rows.length; offset += chunkSize) {
    const path = join(directory, `chunk-${String(offset).padStart(6, '0')}.json`)
    const request: WorkerRequest = { rows: rows.slice(offset, offset + chunkSize), phrases }
    writeFileSync(path, JSON.stringify(request))
    chunks.push(path)
  }

  const audited: AuditedRow[] = []
  let cursor = 0
  let completed = 0
  const pool = Array.from({ length: Math.min(workerCount, chunks.length) }, async () => {
    for (;;) {
      const index = cursor++
      if (index >= chunks.length) return
      const path = chunks[index]
      await runChild(resolve(process.argv[1] ?? 'scripts/audit-transliteration-integrity.ts'), path)
      audited.push(...(JSON.parse(readFileSync(`${path}.result`, 'utf8')) as AuditedRow[]))
      completed += 1
      if (completed % 4 === 0) {
        console.error(`  classified ${audited.length}/${rows.length} at ${Date.now() - started}ms`)
      }
    }
  })
  await Promise.all(pool)
  rmSync(directory, { recursive: true, force: true })
  console.error(`classified ${audited.length}/${rows.length} in ${Date.now() - started}ms`)

  // Provenance, from data: the row where the same phrase is *legitimate* is
  // the verse it actually belongs to. An `exact` row wins over any other.
  const flaggedPhrases = new Set<string>()
  for (const row of audited) for (const hit of row.foreign) flaggedPhrases.add(hit.phrase)
  const belongsTo = new Map<string, string>()
  for (const pass of ['exact', 'other'] as const) {
    for (const row of audited) {
      if (pass === 'exact' ? row.verdict !== 'exact' : row.verdict === 'contaminated') continue
      const haystack = ` ${row.stored.replace(/\s+/g, ' ').toLowerCase()} `
      for (const phrase of flaggedPhrases) {
        if (!belongsTo.has(phrase) && haystack.includes(` ${phrase} `)) {
          belongsTo.set(phrase, row.reference)
        }
      }
    }
  }
  for (const row of audited) {
    for (const hit of row.foreign) hit.belongs_to = belongsTo.get(hit.phrase) ?? null
  }

  const counts: Record<string, Record<string, number>> = {}
  for (const row of audited) {
    counts[row.source_language] ??= {}
    const key = bucket(row)
    counts[row.source_language][key] = (counts[row.source_language][key] ?? 0) + 1
  }
  const totals: Record<string, number> = {}
  for (const row of audited) {
    const key = bucket(row)
    totals[key] = (totals[key] ?? 0) + 1
  }

  const contaminated = audited.filter((row) => row.verdict === 'contaminated')
  const byPhrase = new Map<
    string,
    { phrase: string; strongsNumber: string; lemma: string; belongs_to: string | null; rows: string[] }
  >()
  for (const row of contaminated) {
    for (const hit of row.foreign) {
      const key = `${hit.phrase}\u001f${hit.strongsNumber}`
      const entry = byPhrase.get(key) ?? {
        phrase: hit.phrase,
        strongsNumber: hit.strongsNumber,
        lemma: hit.lemma,
        belongs_to: hit.belongs_to,
        rows: [],
      }
      if (!entry.rows.includes(row.reference)) entry.rows.push(row.reference)
      byPhrase.set(key, entry)
    }
  }

  const variantCounts = new Map<string, { phrase: string; strongsNumber: string; lemma: string; rows: string[] }>()
  for (const row of audited) {
    for (const hit of row.variants) {
      const key = `${hit.phrase}\u001f${hit.strongsNumber}`
      const entry = variantCounts.get(key) ?? {
        phrase: hit.phrase,
        strongsNumber: hit.strongsNumber,
        lemma: hit.lemma,
        rows: [],
      }
      if (!entry.rows.includes(row.reference)) entry.rows.push(row.reference)
      variantCounts.set(key, entry)
    }
  }

  const drift = audited.filter((row) => row.verdict === 'scheme-drift')
  const coverageStats = (rowsIn: AuditedRow[]) => {
    if (rowsIn.length === 0) return { min: null, median: null, mean: null }
    const sorted = rowsIn.map((row) => row.coverage).sort((a, b) => a - b)
    return {
      min: Number(sorted[0].toFixed(4)),
      median: Number(sorted[Math.floor(sorted.length / 2)].toFixed(4)),
      mean: Number((sorted.reduce((sum, value) => sum + value, 0) / sorted.length).toFixed(4)),
    }
  }

  const verdictDigest = (() => {
    const ordered = [...audited].sort((left, right) => (left.id < right.id ? -1 : 1))
    return ordered.map((row) => `${row.id}:${row.verdict}`).join('\n')
  })()

  const output = {
    generated_at: new Date().toISOString(),
    read_only: true,
    partial: limit < allRows.length,
    row_count: audited.length,
    table_row_count: allRows.length,
    // The canonical all-night digest for 31,429 rows. It is recorded, not
    // recomputed: this audit writes nothing.
    canonical_prose_digest_baseline: 'a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1',
    expected_source: {
      hebrew: 'hebrew-transliteration transliterate(original_text)',
      aramaic: 'hebrew-transliteration transliterate(original_text)',
      greek: 'greek-transliteration transliterate(original_text)',
      stored_source: 'hebrew_words.transliteration / greek_words.transliteration joined per occurrence',
    },
    lexicon_multiword_phrases: {
      hebrew: hebrewEntries.length,
      greek: greekEntries.length,
      aramaic: aramaicEntries.length,
      indexed: phrases.length,
    },
    totals,
    by_language: counts,
    drift_coverage: coverageStats(drift),
    verdict_digest: createHash('sha256').update(verdictDigest, 'utf8').digest('hex'),
    contaminated_phrases: [...byPhrase.values()].map((entry) => ({ ...entry, row_count: entry.rows.length })),
    // One unmatched word is a spelling variant, not proof. Recorded so a reader
    // can see what was considered and accepted.
    variant_phrases: [...variantCounts.values()].map((entry) => ({ ...entry, row_count: entry.rows.length })),
    // Full detail only where it is evidence. Every row's verdict is still
    // folded into `verdict_digest`, so two runs are comparable without storing
    // 31,429 copies of the text.
    contaminated_rows: audited.filter((row) => row.verdict === 'contaminated'),
    variant_rows: audited
      .filter((row) => row.variants.length > 0)
      .map((row) => ({ id: row.id, reference: row.reference, stored: row.stored, variants: row.variants })),
    unclassifiable_rows: audited
      .filter((row) => row.verdict === 'unclassifiable')
      .map((row) => ({ id: row.id, reference: row.reference, source_language: row.source_language, detail: row.detail })),
    absent_rows: audited
      .filter((row) => row.verdict === 'absent')
      .map((row) => ({ id: row.id, reference: row.reference, source_language: row.source_language })),
    ...(process.argv.includes('--full')
      ? { rows: audited.sort((left, right) => (left.id < right.id ? -1 : 1)) }
      : {}),
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`)

  console.log(`rows:            ${audited.length} (table ${allRows.length})`)
  console.log(`totals:          ${JSON.stringify(totals)}`)
  console.log('by language:')
  for (const [language, languageCounts] of Object.entries(counts)) {
    console.log(`  ${language.padEnd(10)} ${JSON.stringify(languageCounts)}`)
  }
  console.log(`multiword lexicon phrases indexed: ${phrases.length}`)
  console.log(`contaminated rows: ${contaminated.length}`)
  console.log(`single-word variant phrases considered: ${variantCounts.size}`)
  for (const entry of byPhrase.values()) {
    console.log(
      `  ${entry.strongsNumber} "${entry.phrase}" (${entry.lemma}) -> ${entry.rows.length} rows, belongs to ${entry.belongs_to}`,
    )
  }
  console.log(`verdict digest:  ${output.verdict_digest}`)
  console.log(`output:          ${OUTPUT_PATH}`)

  if (process.argv.includes('--fail-on-contaminated') && contaminated.length > 0) {
    console.error(
      `FAIL: ${contaminated.length} cached_translations rows store a transliteration that does not describe their own text`,
    )
    process.exitCode = 2
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
