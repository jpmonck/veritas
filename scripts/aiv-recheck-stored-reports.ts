/**
 * Re-adjudicate the stored AIV reports, offline.
 *
 * The audit that produced `aiv-3` examined the 8 contradicted and 16 partial
 * English payloads by hand. This script answers the same question with the code:
 * for every stored row whose report is `contradicted` or `partial`, take the
 * payload exactly as it is stored, take the oracle rows for the verse, and run
 * `verifyAivTranslation` on the `cache-recheck` path — the path a reader's cache
 * hit takes once `reportIsCurrent` sees an older `verifierVersion`.
 *
 * Safety rail (same discipline as `aiv-dedup-claim-diff.ts`)
 * --------------------------------------------------------
 *  1. Nothing here can generate. `fetch` is wrapped and refuses any host that
 *     is not the Supabase project, so a model call fails loudly instead of
 *     spending money.
 *  2. The client is wrapped by `readOnlyClient()`: `insert`/`update`/`upsert`/
 *     `delete`/`rpc` throw before a request is built, so the process cannot
 *     write *at all*. `SUPABASE_SERVICE_ROLE_KEY` is blanked and the anon key is
 *     used as well, but that is no longer the guarantee — the 89-row incident on
 *     2026-11-16 proved the anon key was not SELECT-only.
 *  3. The cache is probed before and after the run. This is now a tripwire for
 *     "the rail was bypassed somehow", not the rail itself; if it fires the
 *     exit is non-zero.
 *
 * Usage: node node_modules/tsx/dist/cli.mjs scripts/aiv-recheck-stored-reports.ts [--json <path>]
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

/** Rail 1: only the project's own API is reachable from this process. */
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

async function probeCache(client: any, stamp: string) {
  const total = await client.from('cached_translations').select('id', { count: 'exact', head: true })
  if (total.error) throw new Error(`cache probe failed: ${total.error.message}`)
  const english = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
  if (english.error) throw new Error(`cache probe failed: ${english.error.message}`)
  const newest = await client
    .from('cached_translations')
    .select('updated_at')
    .order('updated_at', { ascending: false })
    .limit(1)
  if (newest.error) throw new Error(`cache probe failed: ${newest.error.message}`)
  const updated = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .gte('updated_at', stamp)
  if (updated.error) throw new Error(`cache probe failed: ${updated.error.message}`)
  return {
    stamp,
    total: total.count ?? -1,
    english: english.count ?? -1,
    updatedOnOrAfterStamp: updated.count ?? -1,
    maxUpdatedAt: (newest.data?.[0] as { updated_at?: string } | undefined)?.updated_at ?? null,
  }
}

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')

  const client = readOnlyClient(createClient(url!, anonKey!))
  const oracle = verification.createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const stamp = new Date().toISOString()
  const before = await probeCache(client, stamp)

  const { data, error } = await client
    .from('cached_translations')
    .select('id, reference, translation_style, generation_mode, translation, insights, word_studies, metadata, updated_at')
    // PostgREST filters on the JSON path, so the run reads 24 rows rather than
    // paging the whole cache to find them.
    .filter('metadata->verification->>status', 'in', '(contradicted,partial)')
  if (error) throw new Error(`read failed: ${error.message}`)

  const rows = (data ?? []).filter((row: any) => {
    const status = row.metadata?.verification?.status
    return status === 'contradicted' || status === 'partial'
  })

  // Tripwire, scoped to the rows this run reads. A table-wide `updated_at`
  // probe is unsound: other writers (the source-repair and re-grade scripts)
  // legitimately touch the table while this runs, and the first version of
  // this rail mistook their writes for ours. Watching the exact ids this run
  // read is the narrowest question that can only be true if *this* process
  // wrote.
  const watched = new Map((rows as any[]).map((row) => [row.id as string, row.updated_at as string | null]))

  const records: any[] = []
  for (const row of rows as any[]) {
    const stored = row.metadata?.verification ?? {}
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
    records.push({
      id: row.id,
      reference: row.reference,
      style: row.translation_style,
      mode: row.generation_mode,
      language,
      tokens: evidence.tokens.length,
      before: {
        status: stored.status,
        grade: stored.ledger?.grade ?? null,
        stripped: (stored.stripped ?? []).map((record: any) => ({
          class: record.class,
          field: record.field,
          removed: record.removed,
        })),
      },
      after: {
        status: after.status,
        grade: after.ledger?.grade ?? null,
        stripped: after.stripped.map((record) => ({
          class: record.class,
          field: record.field,
          removed: record.removed,
        })),
        retired: after.ledger?.retired ?? 0,
        annotations: after.annotations.map((record) => ({ class: record.class, field: record.field })),
        byClass: after.byClass,
      },
      flipped: stored.status !== after.status,
    })
  }

  const after = await probeCache(client, stamp)
  // Tripwire, not rail: `readOnlyClient` already made `update`/`insert`/`rpc`
  // unreachable. If this fires, something obtained the unwrapped client.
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
  const wrote = touched.length > 0

  const distribution = (key: 'before' | 'after') =>
    records.reduce<Record<string, number>>((totals, record) => {
      totals[record[key].status] = (totals[record[key].status] ?? 0) + 1
      return totals
    }, {})

  for (const record of records) {
    const delta = record.flipped ? `${record.before.status} -> ${record.after.status}` : record.after.status
    process.stdout.write(
      `${record.reference.padEnd(12)} ${String(record.style).padEnd(10)} ${String(record.mode).padEnd(8)} ` +
        `${delta.padEnd(26)} grade=${String(record.after.grade).padEnd(18)} ` +
        `retired=${record.after.retired} stripped=${record.after.stripped.length}\n`,
    )
  }

  const summary = {
    stampedAt: stamp,
    rows: records.length,
    before: distribution('before'),
    after: distribution('after'),
    flipped: records.filter((record) => record.flipped).map((record) => record.reference),
    refusedNonSupabaseRequests: refused,
    cache: {
      before,
      after,
      rowsReadThatChanged: touched,
      wroteAnything: wrote,
    },
    records,
  }
  process.stdout.write(`\nbefore ${JSON.stringify(summary.before)}\nafter  ${JSON.stringify(summary.after)}\n`)
  process.stdout.write(`flipped: ${summary.flipped.join(', ') || 'none'}\n`)
  process.stdout.write(`fixed output held only ${records.length} rows\n`)
  process.stdout.write(`refused non-Supabase requests: ${refused}\n`)
  process.stdout.write(
    `rows this run read that changed: ${touched.length}${touched.length > 0 ? ` (${touched.slice(0, 5).join(', ')})` : ''}\n`,
  )

  if (JSON_PATH) {
    writeFileSync(JSON_PATH, `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
    process.stdout.write(`wrote ${JSON_PATH}\n`)
  }
  if (wrote) {
    throw new Error(
      `the read rows changed during the run (${touched.length}: ${touched.slice(0, 5).join(', ')}); ` +
        'the read-only proxy was bypassed or another writer touched the same rows',
    )
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exitCode = 1
})
