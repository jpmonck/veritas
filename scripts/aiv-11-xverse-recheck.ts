/**
 * Read-only re-check of the 515 cross-verse rows under the current verifier.
 *
 * `aiv-11` stopped the extractor from reading five prose frames as presence
 * claims (denial + English gloss, manuscript variant, explicit absence,
 * "implied" language, another verse), split a comma-separated enumeration into
 * its members, and let a grammar note about "the phrase …" be checked against
 * the phrase. This script measures what that changes on the cohort the audit
 * examined, without writing a single row.
 *
 * It is the same discipline as `scripts/aiv-recheck-stored-reports.ts`:
 *  1. `fetch` refuses any host that is not the Supabase project, so a model
 *     call fails loudly instead of spending money.
 *  2. `readOnlyClient` throws on `insert`/`update`/`upsert`/`delete`/`rpc`, so
 *     the process cannot write at all.
 *  3. A before/after `updated_at` probe on the exact ids read is a tripwire;
 *     if it fires the run exits non-zero.
 *
 * Usage:
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-11-xverse-recheck.ts [--json <path>]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { readOnlyClient } from './lib/read-only-client'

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
process.env.SUPABASE_SERVICE_ROLE_KEY = ''

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !anonKey) throw new Error('Supabase URL / anon key missing from .env.local')
const allowedHost = new URL(url).host

const realFetch = globalThis.fetch
let refused = 0
globalThis.fetch = ((input: any, init?: any) => {
  const target = typeof input === 'string' ? input : input?.url ?? String(input)
  const host = (() => {
    try {
      return new URL(target).host
    } catch {
      return ''
    }
  })()
  if (host !== allowedHost) {
    refused += 1
    throw new Error(`refused a non-Supabase request to ${target}; this script may not generate`)
  }
  return realFetch(input, init)
}) as typeof fetch

const JSON_FLAG = process.argv.indexOf('--json')
const JSON_PATH = JSON_FLAG > -1 ? resolve(process.cwd(), process.argv[JSON_FLAG + 1]) : null
const TARGETS = 'docs/audits/2026-11-16-crossverse-translation-targets.json'

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')

  const targets = JSON.parse(readFileSync(resolve(process.cwd(), TARGETS), 'utf8')) as { ids: string[] }
  const client = readOnlyClient(createClient(url!, anonKey!))
  const oracle = verification.createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const stamp = new Date().toISOString()
  const records: any[] = []
  const watched = new Map<string, string | null>()

  for (let index = 0; index < targets.ids.length; index += 100) {
    const batch = targets.ids.slice(index, index + 100)
    const { data, error } = await client
      .from('cached_translations')
      .select('id, reference, translation, insights, word_studies, metadata, updated_at')
      .in('id', batch)
    if (error) throw new Error(`read failed: ${error.message}`)
    for (const row of (data ?? []) as any[]) {
      const stored = row.metadata?.verification ?? {}
      if (stored.status !== 'contradicted' && stored.status !== 'partial') continue
      watched.set(row.id, row.updated_at)
      const language = verseLanguage(row.reference)
      const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
      if (!match) throw new Error(`unparsable reference ${row.reference}`)
      const [, book, chapterText, verseText] = match
      const chapter = Number(chapterText)
      const verse = Number(verseText)
      const evidence = await oracle.verse(book, chapter, verse, language)
      if (!evidence) throw new Error(`${row.reference}: the oracle returned no rows`)
      const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, language)
      const payload = {
        translation: row.translation ?? '',
        insights: Array.isArray(row.insights) ? row.insights : undefined,
        wordStudies: Array.isArray(row.word_studies) ? row.word_studies : undefined,
      }
      const outcome = await verification.verifyAivTranslation({
        payload,
        reference: row.reference,
        language,
        tokens: evidence.tokens,
        chapterLastVerse,
        oracle,
        origin: 'cache-recheck',
        prior: {
          ...(Array.isArray(stored.stripped) ? { stripped: stored.stripped } : {}),
          ...(Array.isArray(stored.annotations) ? { annotations: stored.annotations } : {}),
        },
      })
      const after = outcome.report
      const afterContradicted = outcome.results
        .filter((result) => result.verdict === 'contradicted')
        .map((result) => ({ field: result.claim.field, text: result.claim.text }))
      records.push({
        id: row.id,
        reference: row.reference,
        verifier: verification.VERIFIER_VERSION,
        before: {
          status: stored.status,
          grade: stored.ledger?.grade ?? null,
          stripped: Array.isArray(stored.stripped) ? stored.stripped.length : 0,
        },
        after: {
          status: after.status,
          grade: after.ledger?.grade ?? null,
          stripped: after.stripped.length,
          contradicted: afterContradicted,
        },
        flipped: stored.status !== after.status,
      })
    }
  }

  const distribution = (key: 'before' | 'after') =>
    records.reduce<Record<string, number>>((totals, record) => {
      totals[record[key].status] = (totals[record[key].status] ?? 0) + 1
      return totals
    }, {})

  const touched: string[] = []
  const watchedIds = [...watched.keys()]
  for (let index = 0; index < watchedIds.length; index += 100) {
    const batch = watchedIds.slice(index, index + 100)
    const probe = await client.from('cached_translations').select('id, updated_at').in('id', batch)
    if (probe.error) throw new Error(`post-run probe failed: ${probe.error.message}`)
    for (const row of (probe.data ?? []) as Array<{ id: string; updated_at: string | null }>) {
      if (watched.get(row.id) !== row.updated_at) touched.push(row.id)
    }
  }

  const summary = {
    stampedAt: stamp,
    verifier: records[0]?.verifier ?? null,
    rows: records.length,
    before: distribution('before'),
    after: distribution('after'),
    flipped: records.filter((record) => record.flipped),
    records,
    refusedNonSupabaseRequests: refused,
    rowsReadThatChanged: touched,
  }

  process.stdout.write(`${verification.VERIFIER_VERSION}: ${records.length} stored contradicted/partial cross-verse rows\n`)
  process.stdout.write(`before ${JSON.stringify(summary.before)}\n`)
  process.stdout.write(`after  ${JSON.stringify(summary.after)}\n`)
  for (const record of summary.flipped) {
    process.stdout.write(
      `${record.reference.padEnd(16)} ${record.before.status} -> ${record.after.status} ` +
        `(stripped ${record.before.stripped} -> ${record.after.stripped})\n`,
    )
  }
  process.stdout.write(`refused non-Supabase requests: ${refused}\n`)
  process.stdout.write(`rows this run read that changed: ${touched.length}\n`)

  if (JSON_PATH) {
    writeFileSync(JSON_PATH, `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
    process.stdout.write(`wrote ${JSON_PATH}\n`)
  }
  if (touched.length > 0) throw new Error(`the read rows changed during the run (${touched.slice(0, 5).join(', ')})`)
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exitCode = 1
})
