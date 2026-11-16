/**
 * Remove legacy inline `[verifier: …]` machine notes from stored prose.
 *
 * Before `aiv-6` the verifier appended its notes straight into the text it was
 * checking, so a word-studies field could end `… belongs to the preposition
 * rather than the genitive. [verifier: διά is parsed PREP, not genitive]`. A
 * reader sees that tag: it is prose, not metadata. `maskVerifierNotes()` stopped
 * new writes and masks stored tags during extraction, but it masks in memory
 * only — the stored and rendered text still carries the tag.
 *
 * Nothing needs salvaging. Measured 2026-11-16, every one of the 94 tags is
 * already recorded as a structured annotation on the same field of the same
 * report: 88 are verbatim, and the other 6 are two adjacent annotations on that
 * field joined with `"; "` into a single tag. So this is a pure prose cleanup.
 * The script *checks* that rather than assuming it, and refuses to stage a field
 * whose note has no annotation behind it — that case needs a decision, not a
 * deletion.
 *
 * The removal is surgical, not a regex sweep of the field: every measured tag
 * sits at the end of its field behind whitespace, so the tag and the whitespace
 * that introduced it are cut together and the sentence before it is left
 * byte-identical. A tag anywhere else fails the run rather than guessing at the
 * seam.
 *
 * Two phases, because the snapshot is the record the write is audited against:
 *
 *   `--snapshot`  scan `cached_translations` for tags and write
 *                 `docs/audits/2026-11-16-verifier-tag-cleanup.json` with the
 *                 complete original `word_studies` array and the exact
 *                 before/after prose of every tagged field — the rollback record.
 *   `--stage`     read that snapshot, re-check each tag against the row's current
 *                 annotations, and write the cleaned `word_studies` into the
 *                 transient `_verifier_tag_plan` table. The cached rows are
 *                 changed by one `update … from` issued through the Supabase MCP
 *                 `execute_sql` tool with `is distinct from`, so a re-run is a
 *                 no-op.
 *
 * Usage:
 *   node node_modules/tsx/dist/cli.mjs scripts/repair-verifier-tags.ts --snapshot
 *   node node_modules/tsx/dist/cli.mjs scripts/repair-verifier-tags.ts --stage
 *   node node_modules/tsx/dist/cli.mjs scripts/repair-verifier-tags.ts --counts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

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

const STAGE = process.argv.includes('--stage')
const SNAPSHOT = process.argv.includes('--snapshot')
const DOC = process.argv.includes('--doc')
const COUNTS = process.argv.includes('--counts')
if (!STAGE) process.env.SUPABASE_SERVICE_ROLE_KEY = ''

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !anonKey) throw new Error('Supabase URL / anon key missing from .env.local')
if (STAGE && !serviceKey) throw new Error('--stage needs SUPABASE_SERVICE_ROLE_KEY in .env.local')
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

/** A REST call may not hang the run; 30 s is the documented ceiling. */
function timeout(ms = 30_000): AbortSignal {
  return AbortSignal.timeout(ms)
}

/**
 * The 916 cross-verse-contaminated rows another worker owns. They are not
 * touched here, even though none of them currently carries a tag: the guard is
 * the point, not the coincidence.
 */
function foreignTokenIds(): Set<string> {
  const inventory = JSON.parse(
    readFileSync(resolve(process.cwd(), 'docs/audits/2026-11-15-greek-original-text-inventory.json'), 'utf8'),
  ) as { rows: Array<{ id: string; classification: string }> }
  return new Set(
    inventory.rows.filter((row) => row.classification === 'foreign-tokens').map((row) => row.id),
  )
}

/**
 * Row counts, probed through PostgREST. Column checksums are deliberately not
 * computed here: the anon role's `statement_timeout` cancels a 1000-row read of
 * `original_text`, and paging small enough to survive it makes the pass
 * unusably slow. The before/after protection for columns this run does not own
 * is an md5 aggregate over the whole table, issued through the Supabase MCP
 * `execute_sql` tool and recorded in `docs/audits/` — one statement, no timeout,
 * and it covers every row rather than the ones this script happened to read.
 */
async function counts(client: any): Promise<Record<string, number>> {
  const total = await client.from('cached_translations').select('id', { count: 'exact', head: true }).abortSignal(timeout())
  const english = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
    .abortSignal(timeout())
  const englishGreek = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
    .eq('source_language', 'greek')
    .abortSignal(timeout())
  // `auth.users` and `word_study_entries` are not reachable through PostgREST,
  // so those two invariants are probed separately with the Supabase MCP
  // `execute_sql` tool and reported from there.
  for (const result of [total, english, englishGreek]) {
    if (result.error) throw new Error(`count probe failed: ${result.error.message}`)
  }
  return {
    cachedTranslations: total.count ?? -1,
    english: english.count ?? -1,
    englishGreek: englishGreek.count ?? -1,
  }
}

const TAG = /\[verifier:[^\]]*\]/g
const AUDIT_JSON = 'docs/audits/2026-11-16-verifier-tag-cleanup.json'
const AUDIT_MD = 'docs/audits/2026-11-16-verifier-tag-cleanup.md'

/** The note `[verifier: x]` wraps, whitespace collapsed. */
function tagNote(tag: string): string {
  return tag.slice('[verifier:'.length, -1).replace(/\s+/g, ' ').trim()
}

function normaliseNote(note: unknown): string {
  return String(note ?? '')
    .replace(/\s+/g, ' ')
    .trim()
}

interface FieldHit {
  /** `wordStudies[2].contextualMeaning`, the field name the verifier uses. */
  path: string
  key: string
  index: number
  before: string
  after: string
  tag: string
  /** How the tag's note is already recorded as a structured annotation. */
  coveredBy: 'verbatim' | 'concatenation'
}

interface SnapshottedRow {
  id: string
  reference: string
  ui_language: string
  hits: FieldHit[]
  word_studies_before: unknown
  word_studies_after: unknown
  annotations_before: unknown[]
  ledger_annotations_before: unknown[] | null
}

/**
 * Cut one `[verifier: …]` tag off the end of `text`.
 *
 * Measured 2026-11-16: all 94 tags in the table sit at the very end of their
 * field, preceded by exactly one space, and the character before that space is
 * `.`, `'` or a letter — never a dangling comma. So the tag is removed together
 * with the whitespace that introduced it, and nothing else is rewritten.
 */
function cutTrailingTag(text: string): { after: string; tag: string } {
  const tags = text.match(TAG) ?? []
  if (tags.length !== 1) throw new Error(`expected exactly one tag, found ${tags.length}: ${text.slice(-160)}`)
  const tag = tags[0]!
  if (!new RegExp(`${escapeRegExp(tag)}\\s*$`).test(text)) {
    throw new Error(`tag is not at the end of the field: ${tag}`)
  }
  const after = text.replace(new RegExp(`\\s*${escapeRegExp(tag)}\\s*$`), '')
  if (after.includes('[verifier:')) throw new Error(`a tag survived the cut: ${after.slice(-160)}`)
  if (after.length === 0) throw new Error('the field was nothing but the tag')
  return { after, tag }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * A record an earlier run of this script appended when the plan was to migrate
 * every tag into a new annotation. Measurement then showed the annotation
 * already exists, so the record is noise and this pass removes it.
 */
function isLegacyTagRecord(record: any): boolean {
  return (
    record?.historical === true &&
    typeof record?.note === 'string' &&
    record.note.startsWith('an earlier verifier appended this machine note to the prose:')
  )
}

/**
 * The verifier names word-studies prose `wordStudies[2].significance`; an earlier
 * version of this script wrote `word_studies[2].significance` in its snapshot and
 * annotations. Field names are compared canonically so a snapshot taken by that
 * version still replays.
 */
function canonicalField(field: unknown): string {
  return String(field ?? '').replace(/^word_studies\[/, 'wordStudies[')
}

/**
 * Check that a tag's note is already recorded on the same field of the report.
 * Returns how, and throws when it is not — a note with no annotation behind it
 * needs a decision, not a deletion.
 */
function coverage(hit: FieldHit, annotations: any[]): 'verbatim' | 'concatenation' {
  const note = tagNote(hit.tag)
  const field = canonicalField(hit.path)
  const onField = annotations.filter((annotation) => canonicalField(annotation?.field) === field)
  if (onField.some((annotation) => normaliseNote(annotation.note) === note)) return 'verbatim'
  // A tag can hold two notes joined: `…not present; …not participle`.
  const joined = onField
    .map((annotation) => normaliseNote(annotation.note))
    .filter((candidate) => candidate.length > 0)
    .join('; ')
  if (joined === note) return 'concatenation'
  throw new Error(
    `${hit.path}: the tag's note is not recorded as an annotation (${note}); that needs a decision, not a deletion`,
  )
}

async function readPaged(client: any, select: string, ids?: string[]): Promise<any[]> {
  const rows: any[] = []
  const PAGE = 400
  for (let from = 0; ; from += PAGE) {
    let query = client.from('cached_translations').select(select).order('id').range(from, from + PAGE - 1)
    if (ids) query = query.in('id', ids)
    const { data, error } = await query.abortSignal(timeout())
    if (error) throw new Error(`read failed: ${error.message}`)
    const page = data ?? []
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return rows
}

/** Scan the table for tags and write the rollback record. */
async function takeSnapshot(client: any): Promise<void> {
  const excluded = foreignTokenIds()
  const rows = await readPaged(client, 'id,reference,ui_language,word_studies,metadata')
  const snapshots: SnapshottedRow[] = []
  let skippedForeign = 0
  for (const row of rows) {
    const studies = Array.isArray(row.word_studies) ? row.word_studies : []
    const hits: FieldHit[] = []
    const cleaned = studies.map((entry: any, index: number) => {
      if (!entry || typeof entry !== 'object') return entry
      const next: Record<string, unknown> = { ...entry }
      for (const [key, value] of Object.entries(entry)) {
        if (typeof value !== 'string' || !value.includes('[verifier:')) continue
        const { after, tag } = cutTrailingTag(value)
        hits.push({
          path: `wordStudies[${index}].${key}`,
          key,
          index,
          before: value,
          after,
          tag,
          coveredBy: 'verbatim',
        })
        next[key] = after
      }
      return next
    })
    if (hits.length === 0) continue
    if (excluded.has(row.id)) {
      skippedForeign += 1
      continue
    }
    const stored = row.metadata?.verification ?? {}
    const annotations: any[] = Array.isArray(stored.annotations) ? stored.annotations : []
    for (const hit of hits) hit.coveredBy = coverage(hit, annotations)
    snapshots.push({
      id: row.id,
      reference: row.reference,
      ui_language: row.ui_language,
      hits,
      word_studies_before: studies,
      word_studies_after: cleaned,
      annotations_before: annotations,
      ledger_annotations_before: Array.isArray(stored.ledger?.annotations)
        ? stored.ledger.annotations
        : stored.ledger
          ? []
          : null,
    })
  }

  const summary = summarise(snapshots, skippedForeign)
  writeFileSync(
    resolve(process.cwd(), AUDIT_JSON),
    `${JSON.stringify({ takenAt: new Date().toISOString(), summary, rows: snapshots, skippedForeignTokenRows: skippedForeign }, null, 2)}\n`,
    'utf8',
  )
  writeDocs(snapshots, skippedForeign)
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`)
  process.stdout.write(`wrote ${AUDIT_JSON} and ${AUDIT_MD}\n`)
}

/**
 * Rebuild the reader-facing note from the rollback record. `--doc` exists because
 * the snapshot is the source of truth once the prose has been cleaned: a second
 * scan would find no tags and could not describe what was removed.
 */
function writeDocs(snapshots: SnapshottedRow[], skippedForeign: number): void {
  const summary = summarise(snapshots, skippedForeign)
  const lines = [
    '# Verifier tag cleanup — `[verifier: …]` removal (2026-11-16)',
    '',
    `Before writing, the original \`word_studies\` array of ${snapshots.length} rows and the exact`,
    `before/after prose of all ${summary.tags} tagged fields were snapshotted to \`${AUDIT_JSON}\`.`,
    'That file is the rollback record: restore `word_studies_before` and the row is',
    'byte-identical to its pre-cleanup state.',
    '',
    '**Nothing was salvaged into annotations, because nothing was missing.** Every tag is',
    'already recorded as a structured annotation on the same field of the same stored report:',
    `${summary.byCoverage.verbatim ?? 0} verbatim, and ${summary.byCoverage.concatenation ?? 0} that are two adjacent`,
    'annotations on that field joined with `"; "` inside one tag. The script checks this per tag',
    'and refuses to write when a note has no annotation behind it.',
    '',
    'Every tag sat at the end of its field behind a space; the cut removes the tag and that',
    'space only, so the sentence before it is untouched.',
    '',
    '| reference | field | tag (inner note) | already recorded as |',
    '| --- | --- | --- | --- |',
    ...snapshots.flatMap((row) =>
      row.hits.map(
        (hit) =>
          `| ${row.reference} | \`${hit.path}\` | ${hit.tag.replace(/\|/g, '\\|')} | ${hit.coveredBy} |`,
      ),
    ),
    '',
  ]
  writeFileSync(resolve(process.cwd(), AUDIT_MD), `${lines.join('\n')}`, 'utf8')
}

function summarise(rows: SnapshottedRow[], skippedForeign: number) {
  const byKey: Record<string, number> = {}
  const byCoverage: Record<string, number> = {}
  for (const row of rows) {
    for (const hit of row.hits) {
      byKey[hit.key] = (byKey[hit.key] ?? 0) + 1
      byCoverage[hit.coveredBy] = (byCoverage[hit.coveredBy] ?? 0) + 1
    }
  }
  return {
    rows: rows.length,
    tags: rows.reduce((sum, row) => sum + row.hits.length, 0),
    byKey,
    byCoverage,
    rowsWithTwoTags: rows.filter((row) => row.hits.length > 1).length,
    skippedForeignTokenRows: skippedForeign,
  }
}

/** Read the rollback record, canonicalising field names from older snapshots. */
function loadSnapshot(): { rows: SnapshottedRow[]; skippedForeignTokenRows: number } {
  const snapshot = JSON.parse(readFileSync(resolve(process.cwd(), AUDIT_JSON), 'utf8')) as {
    rows: SnapshottedRow[]
    skippedForeignTokenRows?: number
  }
  return {
    rows: snapshot.rows.map((row) => {
      const annotations = Array.isArray(row.annotations_before) ? row.annotations_before : []
      return {
        ...row,
        hits: row.hits.map((hit) => {
          const path = canonicalField(hit.path)
          const normalised = { ...hit, path }
          // The first snapshot recorded the coverage verdicts nowhere; they are
          // derivable from the annotations that snapshot also stored.
          return { ...normalised, coveredBy: hit.coveredBy ?? coverage(normalised, annotations) }
        }),
      }
    }),
    skippedForeignTokenRows: snapshot.skippedForeignTokenRows ?? 0,
  }
}

/** Read the rollback record and stage the cleaned prose against the live rows. */
async function stage(client: any): Promise<void> {
  const snapshot = loadSnapshot()
  const ids = snapshot.rows.map((row) => row.id)
  const current = new Map<string, any>()
  for (const row of await readPaged(client, 'id,reference,word_studies,metadata', ids)) current.set(row.id, row)

  const plan: Array<{
    id: string
    reference: string
    word_studies: unknown
    annotations: unknown[]
    ledger_annotations: unknown[] | null
  }> = []
  const coverageTally: Record<string, number> = {}
  for (const row of snapshot.rows) {
    const live = current.get(row.id)
    if (!live) throw new Error(`${row.reference}: the row is gone`)
    const stored = live.metadata?.verification ?? {}
    // Read the annotations from the live row, not the snapshot: the only writer
    // of this metadata is this job, but a re-check on read may have replaced the
    // report since, and its list must survive. Only this script's own legacy
    // records are dropped.
    const annotations: any[] = (Array.isArray(stored.annotations) ? stored.annotations : []).filter(
      (annotation: any) => !isLegacyTagRecord(annotation),
    )
    const ledger: unknown[] | null = Array.isArray(stored.ledger?.annotations)
      ? stored.ledger.annotations.filter((annotation: any) => !isLegacyTagRecord(annotation))
      : stored.ledger
        ? []
        : null
    for (const hit of row.hits) {
      const how = coverage(hit, annotations)
      coverageTally[how] = (coverageTally[how] ?? 0) + 1
    }
    const cleaned = JSON.stringify(row.word_studies_after)
    if (cleaned.includes('[verifier:')) throw new Error(`${row.reference}: a tag survived into the plan`)
    plan.push({
      id: row.id,
      reference: row.reference,
      word_studies: row.word_studies_after,
      annotations,
      ledger_annotations: ledger,
    })
  }

  for (let from = 0; from < plan.length; from += 40) {
    const batch = plan.slice(from, from + 40)
    const { error } = await client.from('_verifier_tag_plan').upsert(batch, { onConflict: 'id' }).abortSignal(timeout())
    if (error) throw new Error(`staging failed: ${error.message}`)
  }
  process.stdout.write(
    `${JSON.stringify({ rows: plan.length, coverage: coverageTally }, null, 2)}\nrows staged: ${plan.length}\n`,
  )
}

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const readClient = createClient(url!, anonKey!)

  if (COUNTS) {
    process.stdout.write(`${JSON.stringify({ counts: await counts(readClient) }, null, 2)}\n`)
    if (refused > 0) throw new Error('a non-Supabase request was attempted')
    return
  }
  if (SNAPSHOT) {
    await takeSnapshot(readClient)
  }
  if (DOC) {
    const snapshot = loadSnapshot()
    writeDocs(snapshot.rows, snapshot.skippedForeignTokenRows)
    process.stdout.write(`rewrote ${AUDIT_MD} from ${AUDIT_JSON}\n`)
  }
  if (STAGE) {
    const writeClient = createClient(url!, serviceKey!)
    await stage(writeClient)
  }
  if (refused > 0) throw new Error('a non-Supabase request was attempted')
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exitCode = 1
})
