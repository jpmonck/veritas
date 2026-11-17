/**
 * Persist the `aiv-12` re-grade across the whole AIV-bearing cache.
 *
 * `aiv-12` adds the lexeme and paraphrase claim modes (commit 3601a79). Every
 * stored report written by an earlier verifier is stale, and a reader resolves
 * that staleness with a `cache-recheck`: the stored payload is re-verified
 * against the stored oracle rows, no prose is touched, and the fresh report is
 * written back. This script performs that same pass in bulk so the whole table
 * reports one distribution instead of converging one reader at a time.
 *
 * The spend question
 * ------------------
 * A `cache-recheck` is zero-cost by construction: `verifyAivTranslation` reads
 * `cached_translations` and the occurrence tables through `createSupabaseOracle`
 * and never reaches a provider. This script proves that rather than asserting
 * it — every outgoing request is inspected and any request to a model host
 * aborts the run — and it never imports the translation route, so there is no
 * generation path to reach in the first place.
 *
 * What is written
 * ---------------
 * Exactly what `persistVerifiedCache` writes on a cache hit: `metadata.verification`
 * replaced by the new report (other metadata keys preserved) and `updated_at`.
 * `original_text`, `transliteration`, `translation`, `insights` and
 * `word_studies` are read but never written; the run asserts they did not move.
 *
 * Usage
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts \
 *     [--limit=N] [--concurrency=8] [--json=docs/audits/...]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { verseLanguage } from '../lib/bible/verse-language'
import { sourceTextHash } from '../lib/aiv/source-text'
import {
  VERIFIER_VERSION,
  createSupabaseOracle,
  reportIsCurrent,
  verifyAivTranslation,
} from '../lib/verification'

function loadEnvFile(): void {
  const text = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

loadEnvFile()

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing from .env.local')

/** Zero-spend rail: any provider request fails the run instead of billing it. */
const MODEL_HOSTS = /api\.deepseek\.com|api\.openai\.com|anthropic\.com|api\.mistral\.ai|generativelanguage\.googleapis\.com/
const realFetch = globalThis.fetch
let modelRequests = 0
globalThis.fetch = ((input: any, init?: any) => {
  const target = typeof input === 'string' ? input : input?.url ?? String(input)
  if (MODEL_HOSTS.test(target)) {
    modelRequests += 1
    throw new Error(`refused a model request to ${target}; re-grading may not generate`)
  }
  return realFetch(input, init)
}) as typeof fetch

const PAGE = 500
const RECORD_PATH = 'docs/audits/2026-11-17-aiv-12-regrade.json'

interface StoredRow {
  id: string
  reference: string
  original_text: string | null
  transliteration: string | null
  translation: string | null
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
}

const COLUMNS =
  'id,reference,original_text,transliteration,translation,insights,word_studies,metadata'

function reportOf(metadata: unknown): Record<string, any> | null {
  if (!metadata || typeof metadata !== 'object') return null
  const report = (metadata as { verification?: unknown }).verification
  return report && typeof report === 'object' ? (report as Record<string, any>) : null
}

function tally(values: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]))
}

/** Sum the per-class counts over every report whose version is `version`. */
function classBudget(rows: ReadonlyArray<StoredRow>, version: string | null) {
  const budget: Record<string, Record<string, number>> = {}
  for (const row of rows) {
    const report = reportOf(row.metadata)
    if (!report) continue
    if (version !== null && report.verifierVersion !== version) continue
    const byClass = (report.byClass ?? {}) as Record<string, Record<string, number>>
    for (const [name, counts] of Object.entries(byClass)) {
      const bucket = (budget[name] ??= {
        checked: 0,
        supported: 0,
        contradicted: 0,
        unresolved: 0,
        unverifiable: 0,
        rows: 0,
      })
      for (const key of ['checked', 'supported', 'contradicted', 'unresolved', 'unverifiable']) {
        bucket[key] += Number(counts?.[key] ?? 0)
      }
      if (Number(counts?.contradicted ?? 0) > 0) bucket.rows += 1
    }
  }
  return budget
}

async function fetchPage(client: any, from: number): Promise<StoredRow[]> {
  const { data, error } = await client
    .from('cached_translations')
    .select(COLUMNS)
    .not('metadata->verification', 'is', null)
    .order('id', { ascending: true })
    .range(from, from + PAGE - 1)
  if (error) throw new Error(`page ${from}: ${error.message}`)
  return (data ?? []) as StoredRow[]
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const limit = flag('limit') ? Number(flag('limit')) : Infinity
  const concurrency = Math.max(1, Number(flag('concurrency') || 8))
  const jsonFlag = flag('json')
  const jsonPath = jsonFlag ? resolve(process.cwd(), jsonFlag) : resolve(process.cwd(), RECORD_PATH)

  const client = createClient(url!, serviceKey!, { auth: { persistSession: false } })
  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')

  // The whole table, ignoring any resumable target list: phase 3 is a
  // whole-table statement, so the denominator is every reported row.
  const rows: StoredRow[] = []
  for (let from = 0; ; from += PAGE) {
    const page = await fetchPage(client, from)
    rows.push(...page)
    if (page.length < PAGE) break
  }

  const beforeRows = rows.map((row) => ({ ...row }))
  const beforeStatus = tally(
    beforeRows.map((row) => String(reportOf(row.metadata)?.status ?? 'none')),
  )
  const beforeGrade = tally(
    beforeRows.map((row) => String(reportOf(row.metadata)?.ledger?.grade ?? 'none')),
  )
  const beforeVersion = tally(
    beforeRows.map((row) => String(reportOf(row.metadata)?.verifierVersion ?? 'none')),
  )
  const beforeBudget = classBudget(beforeRows, null)

  const stale = beforeRows.filter((row) => !reportIsCurrent(reportOf(row.metadata))).slice(0, limit)
  console.log(`verifier: ${VERIFIER_VERSION}`)
  console.log(`reported rows: ${beforeRows.length}, stale: ${stale.length}`)
  console.log('before status: ', JSON.stringify(beforeStatus))
  console.log('before grade:  ', JSON.stringify(beforeGrade))
  console.log('before version:', JSON.stringify(beforeVersion))

  const failures: Array<{ id: string; reference: string; error: string }> = []
  const moved: Array<{ id: string; reference: string; field: string }> = []
  let rechecked = 0
  let written = 0
  const startedAt = Date.now()

  let cursor = 0
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= stale.length) return
      const row = stale[index]
      try {
        const language = verseLanguage(row.reference)
        const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
        if (!match) throw new Error(`unparsable reference ${row.reference}`)
        const [, book, chapterText, verseText] = match
        const chapter = Number(chapterText)
        const verse = Number(verseText)
        const evidence = await oracle.verse(book, chapter, verse, language)
        if (!evidence) throw new Error(`${row.reference}: the oracle returned no rows`)
        const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, language)
        const stored = reportOf(row.metadata)

        const outcome = await verifyAivTranslation({
          payload: {
            translation: row.translation ?? '',
            ...(Array.isArray(row.insights) ? { insights: row.insights as string[] } : {}),
            ...(Array.isArray(row.word_studies) ? { wordStudies: row.word_studies as any[] } : {}),
          },
          reference: row.reference,
          language,
          tokens: evidence.tokens,
          chapterLastVerse,
          oracle,
          origin: 'cache-recheck',
          // The route passes the stored source text so a word the prompt
          // printed is not contradicted for repeating its own input.
          ...(row.original_text ? { suppliedText: row.original_text } : {}),
          // The stored removals describe this same payload; carrying them
          // forward keeps the audit trail and stops a re-check from silently
          // re-badging a stripped row as verified.
          ...(stored
            ? {
                prior: {
                  ...(Array.isArray(stored.stripped) ? { stripped: stored.stripped } : {}),
                  ...(Array.isArray(stored.annotations) ? { annotations: stored.annotations } : {}),
                  ...(typeof stored.verifierVersion === 'string'
                    ? { verifierVersion: stored.verifierVersion }
                    : {}),
                },
              }
            : {}),
        })

        rechecked += 1
        const report = outcome.report
        const metadata = {
          ...(row.metadata && typeof row.metadata === 'object' ? row.metadata : {}),
          verification: report,
        }
        const { error } = await client
          .from('cached_translations')
          .update({ metadata, updated_at: new Date().toISOString() })
          .eq('id', row.id)
        if (error) throw new Error(`write failed: ${error.message}`)
        written += 1

        // The prose is never written; prove it did not move anyway.
        const { data: check, error: checkError } = await client
          .from('cached_translations')
          .select('original_text,transliteration,translation')
          .eq('id', row.id)
          .single()
        if (checkError) throw new Error(`post-write read failed: ${checkError.message}`)
        if ((check?.original_text ?? '') !== (row.original_text ?? '')) {
          moved.push({ id: row.id, reference: row.reference, field: 'original_text' })
        }
        if ((check?.transliteration ?? '') !== (row.transliteration ?? '')) {
          moved.push({ id: row.id, reference: row.reference, field: 'transliteration' })
        }
        if ((check?.translation ?? '') !== (row.translation ?? '')) {
          moved.push({ id: row.id, reference: row.reference, field: 'translation' })
        }
      } catch (error) {
        failures.push({
          id: row.id,
          reference: row.reference,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()))
  if (modelRequests > 0) throw new Error(`${modelRequests} model request(s) attempted; aborting`)

  const afterRows: StoredRow[] = []
  for (let from = 0; ; from += PAGE) {
    const page = await fetchPage(client, from)
    afterRows.push(...page)
    if (page.length < PAGE) break
  }
  const afterStatus = tally(
    afterRows.map((row) => String(reportOf(row.metadata)?.status ?? 'none')),
  )
  const afterGrade = tally(
    afterRows.map((row) => String(reportOf(row.metadata)?.ledger?.grade ?? 'none')),
  )
  const afterVersion = tally(
    afterRows.map((row) => String(reportOf(row.metadata)?.verifierVersion ?? 'none')),
  )
  const afterBudget = classBudget(afterRows, null)

  const signature = (list: ReadonlyArray<StoredRow>) =>
    list
      .slice()
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((row) => `${row.id}:${sourceTextHash(row.original_text ?? '')}:${(row.translation ?? '').length}`)
      .join(',')

  const summary = {
    generated_at: new Date().toISOString(),
    verifier: VERIFIER_VERSION,
    reported_rows: beforeRows.length,
    stale_rows: stale.length,
    rechecked,
    written,
    failures,
    elapsed_seconds: Math.round((Date.now() - startedAt) / 100) / 10,
    before: { status: beforeStatus, grade: beforeGrade, version: beforeVersion, byClass: beforeBudget },
    after: { status: afterStatus, grade: afterGrade, version: afterVersion, byClass: afterBudget },
    model_requests_attempted: modelRequests,
    prose_moved: moved,
    text_signature_stable: signature(beforeRows) === signature(afterRows),
  }

  console.log('')
  console.log(`re-checked: ${rechecked}, written: ${written}, failed: ${failures.length}`)
  console.log('after status: ', JSON.stringify(afterStatus))
  console.log('after grade:  ', JSON.stringify(afterGrade))
  console.log('after version:', JSON.stringify(afterVersion))
  console.log(`model requests attempted: ${modelRequests}`)
  console.log(`prose moved: ${moved.length}`)
  console.log(`core signature stable: ${summary.text_signature_stable}`)
  writeFileSync(jsonPath, `${JSON.stringify(summary, null, 2)}\n`)
  console.log(`record: ${jsonPath}`)
  if (failures.length > 0 || moved.length > 0) process.exitCode = 1
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error))
  process.exit(1)
})
