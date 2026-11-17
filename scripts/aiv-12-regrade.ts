/**
 * Persist the AIV re-grade over the AIV-bearing cache.
 *
 * The script is version-agnostic: it stamps whatever `VERIFIER_VERSION` the
 * library reports. It was written for the `aiv-12` pass (2026-11-17), and the
 * same tooling serves the `aiv-14` bump that followed.
 *
 * A `cache-recheck` is zero-cost by construction: `verifyAivTranslation` reads
 * `cached_translations` and the occurrence tables through `createSupabaseOracle`
 * and never reaches a provider. This script proves that rather than asserting
 * it — every outgoing request is inspected and any request to a model host
 * aborts the run — and it never imports the translation route, so there is no
 * generation path to reach in the first place.
 *
 * Why a `--dry` mode exists
 * -------------------------
 * The 2026-11-17 extractor/frame fix (`4661b83`) changed grades without bumping
 * `VERIFIER_VERSION`, so `reportIsCurrent()` answered `true` for every stored
 * report and the reader never refreshed them. A bulk pass is the only way the
 * stored badges become truthful, and a bulk pass that cannot be previewed is
 * exactly the wrong tool: the triage's own rule is "do not bulk-regrade until a
 * `--dry` mode exists and the output has been diffed against the triage".
 * `--dry` computes every outcome, prints each row's before/after grade, and
 * writes nothing to the database.
 *
 * A degradation stops the write
 * -----------------------------
 * A row that currently holds `verified` or `partially_verified` and would lose
 * it means the verifier change is not purely corrective. The whole candidate
 * set is computed before the first write, and a degradation aborts the write
 * phase entirely — reporting is not a substitute for not writing.
 *
 * `--allow-degradations` is the explicit exception. It exists for a pass whose
 * downgrades have been adjudicated row by row (2026-11-17: the 22 rows the
 * full-table dry run found, each re-read against the verse and its asserted
 * claim). The flag never becomes the default, the audit record says it was
 * used, and `degradations` still lists every row it wrote.
 *
 * What is written
 * ---------------
 * `metadata.verification` and `updated_at`, through
 * `public.regrade_cached_translation`, whose UPDATE computes
 * `metadata || jsonb_build_object('verification', report)` under the row lock.
 * Every other metadata key — including `needsRegeneration`, `unservable`,
 * `sourceTextHash` and `promptVersion` — is preserved, and no prose column is
 * in the statement at all. The report itself is `origin: 'cache-recheck'`;
 * this pass stamps no `sourceTextHash`, no `promptVersion`, and clears no
 * regeneration flag.
 *
 * Usage
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts \
 *     [--limit=N] [--concurrency=8] [--dry] [--all] [--ids-file=ids.json] \
 *     [--allow-degradations] [--json=<path>]
 *
 *   --dry         compute and print, write nothing; the record defaults to
 *                 /tmp/aiv-12-regrade-dry.json
 *   --all         consider every reported row, even one whose report is
 *                 `reportIsCurrent` (the default is only version-stale rows)
 *   --ids-file    JSON array of row ids (strings, or objects with `id`) to pin
 *                 the candidate set; the ids are read through the primary key
 *   --allow-degradations
 *                 write even when a row loses a badge (only after adjudication)
 *   --json        required for a write run: the audit record path
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { verseLanguage } from '../lib/bible/verse-language'
import {
  VERIFIER_VERSION,
  createSupabaseOracle,
  reportIsCurrent,
  verifyAivTranslation,
} from '../lib/verification'
import {
  gradeOf,
  isDegradation,
  isNewContradiction,
  runRegradePhase,
  stableStringify,
  type RegradeOutcome,
  type RegradePersister,
} from './lib/aiv-regrade'
import {
  diffSnapshots,
  snapshotRows,
  type DigestRow,
  type TableSnapshot,
} from './lib/cached-prose-digest'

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
const MODEL_HOSTS =
  /api\.deepseek\.com|api\.openai\.com|anthropic\.com|api\.mistral\.ai|generativelanguage\.googleapis\.com/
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
const DRY_RECORD_PATH = '/tmp/aiv-12-regrade-dry.json'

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

async function fetchReportedPage(client: any, from: number): Promise<StoredRow[]> {
  const { data, error } = await client
    .from('cached_translations')
    .select(COLUMNS)
    .not('metadata->verification', 'is', null)
    .order('id', { ascending: true })
    .range(from, from + PAGE - 1)
  if (error) throw new Error(`page ${from}: ${error.message}`)
  return (data ?? []) as StoredRow[]
}

async function fetchAllReported(client: any): Promise<StoredRow[]> {
  const rows: StoredRow[] = []
  for (let from = 0; ; from += PAGE) {
    const page = await fetchReportedPage(client, from)
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return rows
}

/** Rows read by primary key, including one that carries no report at all. */
async function fetchByIds(client: any, ids: ReadonlyArray<string>): Promise<StoredRow[]> {
  const rows: StoredRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client.from('cached_translations').select(COLUMNS).in('id', batch)
    if (error) throw new Error(`id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as StoredRow[]))
  }
  return rows
}

/** The whole table, one hash of identity+prose and one of metadata. */
async function snapshotTable(client: any): Promise<TableSnapshot> {
  const rows: DigestRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(`${COLUMNS},source_language,ui_language,translation_style,generation_mode`)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`snapshot page ${from}: ${error.message}`)
    rows.push(...((data ?? []) as DigestRow[]))
    if (!data || data.length < PAGE) break
  }
  return snapshotRows(rows)
}

function proseOf(row: StoredRow): string {
  return stableStringify({
    original_text: row.original_text ?? '',
    transliteration: row.transliteration ?? '',
    translation: row.translation ?? '',
    insights: row.insights ?? null,
    word_studies: row.word_studies ?? null,
  })
}

interface Computed {
  row: StoredRow
  stored: Record<string, any> | null
  outcome: RegradeOutcome | null
  error: string | null
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const dry = flag('dry') !== null
  const all = flag('all') !== null
  const allowDegradations = flag('allow-degradations') !== null
  const idsFlag = flag('ids-file')
  const limit = flag('limit') ? Number(flag('limit')) : Infinity
  const concurrency = Math.max(1, Number(flag('concurrency') || 8))
  const jsonFlag = flag('json')
  // A write mode run must name its record: the default used to be the 2026-11-17
  // `aiv-12` record, which is now history and must not be overwritten by a later
  // pass. A dry run writes only a throwaway file.
  if (!dry && !jsonFlag) {
    throw new Error('write mode requires --json=<path>; refusing to choose an audit record')
  }
  const jsonPath = jsonFlag
    ? resolve(process.cwd(), jsonFlag)
    : resolve(process.cwd(), DRY_RECORD_PATH)

  const client = createClient(url!, serviceKey!, { auth: { persistSession: false } })
  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')

  const pinnedIds: string[] | null = idsFlag
    ? (JSON.parse(readFileSync(resolve(process.cwd(), idsFlag), 'utf8')) as Array<string | { id: string }>).map(
        (entry) => (typeof entry === 'string' ? entry : entry.id),
      )
    : null

  const reported = pinnedIds ? [] : await fetchAllReported(client)
  const fetched = pinnedIds ? await fetchByIds(client, pinnedIds) : reported
  if (pinnedIds) {
    const found = new Set(fetched.map((row) => row.id))
    const missing = pinnedIds.filter((id) => !found.has(id))
    if (missing.length > 0) throw new Error(`${missing.length} pinned id(s) not found: ${missing.slice(0, 5).join(', ')}`)
  }

  const candidates = (pinnedIds
    ? fetched
    : all
      ? reported
      : reported.filter((row) => !reportIsCurrent(reportOf(row.metadata)))
  ).slice(0, limit)

  const beforeStatus = tally(candidates.map((row) => String(reportOf(row.metadata)?.status ?? 'none')))
  const beforeGrade = tally(candidates.map((row) => String(gradeOf(reportOf(row.metadata)))))
  console.log(`verifier: ${VERIFIER_VERSION}`)
  console.log(
    `mode: ${dry ? 'dry (no database writes)' : 'write'}; reported rows: ${reported.length || 'n/a'}; candidates: ${candidates.length}`,
  )
  console.log('before status: ', JSON.stringify(beforeStatus))
  console.log('before grade:  ', JSON.stringify(beforeGrade))

  if (candidates.length === 0) {
    console.log('nothing to re-grade')
    return
  }

  const failures: Computed[] = []
  const computed: Computed[] = []
  let cursor = 0
  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= candidates.length) return
      const row = candidates[index]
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
        const report = outcome.report as unknown as Record<string, unknown>
        computed.push({
          row,
          stored,
          outcome: {
            id: row.id,
            reference: row.reference,
            stored,
            fresh: report,
            before: gradeOf(stored),
            after: gradeOf(report),
          },
          error: null,
        })
      } catch (error) {
        failures.push({
          row,
          stored: reportOf(row.metadata),
          outcome: null,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, candidates.length) }, () => worker()))

  const outcomes = computed.map((entry) => entry.outcome!)
  computed.sort((left, right) => left.row.reference.localeCompare(right.row.reference))
  outcomes.sort((left, right) => left.reference.localeCompare(right.reference))
  const transitions: Record<string, number> = {}
  for (const outcome of outcomes) {
    const key = `${outcome.before} -> ${outcome.after}`
    transitions[key] = (transitions[key] ?? 0) + 1
  }

  console.log('')
  for (const entry of computed) {
    const outcome = entry.outcome!
    const changed = outcome.before !== outcome.after
    console.log(
      `${changed ? '*' : ' '} ${entry.row.reference.padEnd(24)} ${outcome.before.padEnd(19)} -> ${outcome.after}`,
    )
  }
  for (const failure of failures) {
    console.log(`! ${failure.row.reference.padEnd(24)} ${failure.error}`)
  }

  const degraded = outcomes.filter((outcome) => isDegradation(outcome.before, outcome.after))
  const freshContradictions = outcomes.filter((outcome) =>
    isNewContradiction(outcome.before, outcome.after),
  )

  console.log('')
  console.log('transitions:')
  for (const [key, count] of Object.entries(transitions).sort()) {
    console.log(`  ${key.padEnd(42)} ${count}`)
  }
  console.log(`failed to compute: ${failures.length}`)
  console.log(`would move to contradicted: ${freshContradictions.length}`)
  if (degraded.length > 0) {
    console.log(allowDegradations ? 'DEGRADATIONS (adjudicated; writing anyway):' : 'DEGRADATIONS (write must stop):')
    for (const outcome of degraded) {
      console.log(`  ${outcome.reference}: ${outcome.before} -> ${outcome.after}`)
    }
  }

  let writePlan: Awaited<ReturnType<typeof runRegradePhase>> | null = null
  let digest: {
    before: TableSnapshot
    after: TableSnapshot
    diff: ReturnType<typeof diffSnapshots>
  } | null = null
  const metadataMoved: Array<{ id: string; reference: string; keys: string[] }> = []
  const proseMoved: Array<{ id: string; reference: string; field: string }> = []
  const regenerationFlagMoved: Array<{ id: string; reference: string }> = []
  const writtenAt = new Map<string, string>()

  if (dry) {
    writePlan = await runRegradePhase({ dry: true, outcomes, persist: { persist: async () => {} } })
  } else if (failures.length > 0) {
    console.log('aborting: a candidate could not be computed, so the writable set is not known')
  } else {
    const beforeSnapshot = await snapshotTable(client)
    const byId = new Map(candidates.map((row) => [row.id, row]))

    const persist: RegradePersister = {
      persist: async (id, report) => {
        const row = byId.get(id)
        if (!row) throw new Error(`${id}: no phase-A row`)
        // A concurrent writer may have replaced the payload between phase A and
        // here. A report computed for a different payload must not be stamped.
        const { data: current, error: readError } = await client
          .from('cached_translations')
          .select(COLUMNS)
          .eq('id', id)
          .single()
        if (readError) throw new Error(`${row.reference}: pre-write read failed: ${readError.message}`)
        if (proseOf(current as StoredRow) !== proseOf(row)) {
          throw new Error(`${row.reference}: prose changed during the run; refusing to stamp a stale report`)
        }

        const { data: updated, error } = await client.rpc('regrade_cached_translation', {
          p_id: id,
          p_report: report,
        })
        if (error) throw new Error(`${row.reference}: write failed: ${error.message}`)
        if (Number(updated) !== 1) throw new Error(`${row.reference}: row was not updated`)
        writtenAt.set(id, new Date().toISOString())

        const { data: after, error: checkError } = await client
          .from('cached_translations')
          .select(COLUMNS)
          .eq('id', id)
          .single()
        if (checkError) throw new Error(`${row.reference}: post-write read failed: ${checkError.message}`)
        const afterRow = after as StoredRow
        for (const [field, value] of Object.entries({
          original_text: row.original_text,
          transliteration: row.transliteration,
          translation: row.translation,
        })) {
          if (((afterRow as any)[field] ?? '') !== (value ?? '')) {
            proseMoved.push({ id, reference: row.reference, field })
          }
        }
        if (stableStringify(afterRow.insights ?? null) !== stableStringify(row.insights ?? null)) {
          proseMoved.push({ id, reference: row.reference, field: 'insights' })
        }
        if (stableStringify(afterRow.word_studies ?? null) !== stableStringify(row.word_studies ?? null)) {
          proseMoved.push({ id, reference: row.reference, field: 'word_studies' })
        }

        const beforeMetadata = (row.metadata ?? {}) as Record<string, unknown>
        const afterMetadata = (afterRow.metadata ?? {}) as Record<string, unknown>
        if (stableStringify(afterMetadata.verification) !== stableStringify(report)) {
          metadataMoved.push({ id, reference: row.reference, keys: ['verification (not the computed report)'] })
        }
        const keys = new Set([
          ...Object.keys(beforeMetadata).filter((key) => key !== 'verification'),
          ...Object.keys(afterMetadata).filter((key) => key !== 'verification'),
        ])
        const moved = [...keys].filter(
          (key) => stableStringify(beforeMetadata[key]) !== stableStringify(afterMetadata[key]),
        )
        if (moved.length > 0) metadataMoved.push({ id, reference: row.reference, keys: moved })
        if (
          Boolean(beforeMetadata.needsRegeneration) &&
          Boolean(afterMetadata.needsRegeneration) !== true
        ) {
          regenerationFlagMoved.push({ id, reference: row.reference })
        }
      },
    }

    writePlan = await runRegradePhase({
      dry: false,
      outcomes,
      persist,
      concurrency: 4,
      allowDegradations,
    })
    const afterSnapshot = await snapshotTable(client)
    digest = { before: beforeSnapshot, after: afterSnapshot, diff: diffSnapshots(beforeSnapshot, afterSnapshot) }
  }

  const changed = writePlan?.changed ?? outcomes.filter((outcome) => stableStringify(outcome.stored) !== stableStringify(outcome.fresh))
  const written = writePlan?.written ?? []
  const stopped = writePlan?.action === 'stopped'

  console.log('')
  console.log(
    `write phase: ${writePlan?.action ?? 'none'}; reports differing: ${changed.length}; written: ${written.length}`,
  )
  console.log(`model requests attempted: ${modelRequests}`)
  if (digest) {
    console.log(`rows before/after: ${digest.before.rows}/${digest.after.rows}`)
    console.log(`prose digest before: ${digest.before.prose}`)
    console.log(`prose digest after:  ${digest.after.prose}`)
    console.log(`prose digest equal: ${digest.before.prose === digest.after.prose}`)
    console.log(`metadata digest equal: ${digest.before.metadata === digest.after.metadata}`)
    console.log(`prose moved rows: ${digest.diff.proseMoved.length}`)
    console.log(`metadata moved rows: ${digest.diff.metadataMoved.length}`)
    console.log(`rows created: ${digest.diff.created.length}, deleted: ${digest.diff.deleted.length}`)
    const writtenSet = new Set(written)
    const outside = digest.diff.metadataMoved.filter((id) => !writtenSet.has(id))
    console.log(`metadata moved outside the written set: ${outside.length}`)
    for (const id of outside.slice(0, 10)) {
      const row = candidates.find((candidate) => candidate.id === id)
      console.log(`  ${id} ${row?.reference ?? '(not a candidate)'}`)
    }
  }
  console.log(`metadata keys moved on a written row: ${metadataMoved.length}`)
  for (const entry of metadataMoved.slice(0, 10)) {
    console.log(`  ${entry.reference}: ${entry.keys.join(', ')}`)
  }
  console.log(`prose moved on a written row: ${proseMoved.length}`)
  console.log(`needsRegeneration cleared on a written row: ${regenerationFlagMoved.length}`)

  const summary = {
    generated_at: new Date().toISOString(),
    mode: dry ? 'dry' : 'write',
    verifier: VERIFIER_VERSION,
    allow_degradations: allowDegradations,
    reported_rows: reported.length || null,
    candidates: candidates.length,
    before: { status: beforeStatus, grade: beforeGrade },
    after: tally(outcomes.map((outcome) => outcome.after)),
    transitions,
    changed: changed.map((outcome) => ({
      id: outcome.id,
      reference: outcome.reference,
      before: outcome.before,
      after: outcome.after,
    })),
    degradations: (writePlan?.degraded ?? []).map((outcome) => ({
      id: outcome.id,
      reference: outcome.reference,
      before: outcome.before,
      after: outcome.after,
    })),
    new_contradictions: freshContradictions.map((outcome) => ({
      id: outcome.id,
      reference: outcome.reference,
      before: outcome.before,
      after: outcome.after,
    })),
    failures: failures.map((entry) => ({
      id: entry.row.id,
      reference: entry.row.reference,
      error: entry.error,
    })),
    write: {
      action: writePlan?.action ?? 'none',
      written: written.length,
      ids: written,
      written_at: Object.fromEntries(writtenAt),
    },
    metadata_moved: metadataMoved,
    prose_moved: proseMoved,
    needs_regeneration_cleared: regenerationFlagMoved,
    digests: digest
      ? {
          rows_before: digest.before.rows,
          rows_after: digest.after.rows,
          prose_before: digest.before.prose,
          prose_after: digest.after.prose,
          prose_equal: digest.before.prose === digest.after.prose,
          metadata_before: digest.before.metadata,
          metadata_after: digest.after.metadata,
          metadata_equal: digest.before.metadata === digest.after.metadata,
          prose_moved: digest.diff.proseMoved,
          metadata_moved: digest.diff.metadataMoved,
          created: digest.diff.created,
          deleted: digest.diff.deleted,
        }
      : null,
    model_requests_attempted: modelRequests,
  }

  writeFileSync(jsonPath, `${JSON.stringify(summary, null, 2)}\n`)
  console.log(`record: ${jsonPath}`)

  if (failures.length > 0 || proseMoved.length > 0 || metadataMoved.length > 0 || stopped) {
    process.exitCode = 1
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error))
  process.exit(1)
})
