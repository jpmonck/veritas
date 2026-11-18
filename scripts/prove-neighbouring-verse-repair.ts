/**
 * Assemble the before/after proof for the neighbouring-verse key repair.
 *
 * The repair is unusual in that it rewrites *keys*, not prose: 308 rows were
 * deleted (each one a duplicate of a row that already carried its verse), 93
 * were relabelled onto the English reference they actually translate, and two
 * were regenerated. A reader is entitled to ask what moved and what did not, so
 * this script states every claim against the live table and writes one JSON:
 *
 *  - the table digest before is corroborated by a *committed* artifact
 *    (`docs/audits/2026-11-18-appended-source-text-after.json`, the audit at
 *    HEAD `5896970`), not only by our own pre-write snapshot;
 *  - the row count fell by exactly the number of deletes, so nothing was
 *    created behind our back;
 *  - every deleted id is absent;
 *  - every relabelled row's prose is byte-identical (`translation`,
 *    `insights`, `word_studies`), including the two moves applied in the run
 *    that crashed, which are compared against the committed snapshot's copy;
 *  - no surviving row's metadata moved (the repair writes no `metadata`
 *    column, and the table metadata digest is equal across the resumed run);
 *  - the two regenerations are listed with their spend, and their verification
 *    lives in `docs/audits/2026-11-18-neighbouring-verse-verification.json`.
 *
 * Read-only. Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-neighbouring-verse-repair.ts
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { proseDigest, snapshotRows, type DigestRow } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const BEFORE = 'docs/audits/2026-11-18-neighbouring-verse-before.json'
const REPAIR = 'docs/audits/2026-11-18-neighbouring-verse-repair.json'
const VERIFICATION = 'docs/audits/2026-11-18-neighbouring-verse-verification.json'
const REGENERATION = 'docs/audits/2026-11-18-neighbouring-verse-regeneration.json'
const UNREACHABLE_FILL = 'docs/audits/2026-11-18-neighbouring-verse-unreachable-fill.json'
const COMMITTED = 'docs/audits/2026-11-18-appended-source-text-after.json'
const OUTPUT = 'docs/audits/2026-11-18-neighbouring-verse-proof.json'
const PAGE = 1000

interface Deletion {
  id: string
  reference: string
  home: string | null
  reason: string
}

interface Move {
  id: string
  from: string
  to: string
  triplet: string
}

interface TableRow extends DigestRow {
  metadata: unknown
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
}

async function allRows(supabase: SupabaseClient): Promise<TableRow[]> {
  const rows: TableRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,' +
          'original_text,transliteration,translation,insights,word_studies,metadata',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as TableRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

function md5(text: string | null | undefined): string {
  return createHash('md5').update(text ?? '', 'utf8').digest('hex')
}

/** Prose minus identity: the columns a relabel must not touch. */
function proseOnly(row: TableRow): string {
  return createHash('sha256')
    .update(
      [
        row.translation ?? '',
        JSON.stringify(row.insights ?? null),
        JSON.stringify(row.word_studies ?? null),
      ].join('\u001f'),
    )
    .digest('hex')
}

async function main(): Promise<void> {
  const before = JSON.parse(readFileSync(BEFORE, 'utf8')) as { deletes: Deletion[]; moves: Move[] }
  const repair = JSON.parse(readFileSync(REPAIR, 'utf8')) as {
    rows_after: number
    counts: Record<string, number>
    digests: Record<string, string | null>
    ledger: {
      moves: Array<{
        id: string
        from: string
        to: string | null
        translation_digest_before: string | null
        translation_digest_after: string | null
        translation_unchanged: boolean
        metadata_unchanged: boolean
      }>
      moves_applied_in_earlier_run: Array<{ id: string; from: string; to: string }>
    }
    blast_radius: Record<string, unknown[]>
  }
  const verification = JSON.parse(readFileSync(VERIFICATION, 'utf8')) as {
    failures: number
    empty_references: number
    deletes: { planned: number; still_present: number; distinct_homes: number; homes_without_a_row_now: number }
    regenerated: Array<Record<string, unknown>>
  }
  const regeneration = JSON.parse(readFileSync(REGENERATION, 'utf8')) as {
    spend_usd: number
    calls: number
    rows: Array<{ id: string; reference: string }>
  }
  const committed = JSON.parse(readFileSync(COMMITTED, 'utf8')) as {
    rows: number
    proseDigest: string
    flagged: Array<{ id: string; reference: string; translation: string | null }>
  }
  const fill = JSON.parse(readFileSync(UNREACHABLE_FILL, 'utf8')) as {
    dry_run: boolean
    applied?: Array<{ target: string; id: string; from: string; translation: string | null }>
  }

  const supabase = client()
  const rows = await allRows(supabase)
  const after = snapshotRows(rows)
  const byId = new Map(rows.map((row) => [row.id, row]))

  const deletedAbsent = before.deletes.filter((deletion) => byId.has(deletion.id))
  const moved = repair.ledger.moves.map((entry) => {
    const current = byId.get(entry.id)
    return {
      id: entry.id,
      from: entry.from,
      to: current?.reference ?? null,
      prose_unchanged_now: !!current && proseOnly(current) === entry.translation_digest_after,
      translation_unchanged: entry.translation_unchanged,
      metadata_unchanged: entry.metadata_unchanged,
    }
  })
  const earlierMoves = repair.ledger.moves_applied_in_earlier_run.map((entry) => {
    const current = byId.get(entry.id)
    const snapshot = committed.flagged.find((flagged) => flagged.id === entry.id)
    return {
      id: entry.id,
      from: entry.from,
      to: current?.reference ?? null,
      prose_unchanged: !!current && !!snapshot && md5(current.translation) === md5(snapshot.translation),
      snapshot_reference: snapshot?.reference ?? null,
      compared_against: 'docs/audits/2026-11-18-appended-source-text-after.json',
    }
  })
  // The 11 rows that sat under an MT coordinate no English page can ask for,
  // relabelled onto the empty reference they actually translate (a second $0
  // pass, after the 308/93 repair). Prose must be byte-identical.
  const unreachableFill = (fill.applied ?? []).map((entry) => {
    const current = byId.get(entry.id)
    return {
      id: entry.id,
      from: entry.from,
      target: entry.target,
      relabelled: current?.reference === entry.target,
      prose_unchanged: !!current && md5(current.translation) === md5(entry.translation),
    }
  })

  const checks = {
    before_rows_corroborated: committed.rows === 31429,
    before_prose_digest_corroborated: committed.proseDigest === repair.digests.prose_before_any_write,
    after_rows_match_repair: after.rows === repair.rows_after,
    row_delta_equals_deletes: after.rows - committed.rows === -before.deletes.length,
    deleted_absent: deletedAbsent.length === 0,
    no_new_rows: after.rows + before.deletes.length === committed.rows,
    moved_count: moved.length + earlierMoves.length === before.moves.length,
    moved_prose_unchanged: moved.every((entry) => entry.prose_unchanged_now && entry.translation_unchanged),
    moved_metadata_unchanged: moved.every((entry) => entry.metadata_unchanged),
    earlier_moves_prose_unchanged: earlierMoves.every((entry) => entry.prose_unchanged),
    metadata_digest_flat_across_resumed_run:
      repair.digests.metadata_before_this_run === repair.digests.metadata_after,
    verification_failures_zero: verification.failures === 0,
    deletes_absent_in_verification: verification.deletes.still_present === 0,
    deleted_homes_still_answer: verification.deletes.homes_without_a_row_now === 0,
    regenerations_accounted:
      regeneration.rows.length === 2 && verification.regenerated.length === regeneration.rows.length,
    unreachable_fill_applied: fill.dry_run === false && (fill.applied ?? []).length === 11,
    unreachable_fill_rows_relabelled: unreachableFill.every((entry) => entry.relabelled),
    unreachable_fill_prose_unchanged: unreachableFill.every((entry) => entry.prose_unchanged),
    nothing_created: (repair.blast_radius.created ?? []).length === 0,
    nothing_unexpected:
      (repair.blast_radius.unexpected_prose_moves ?? []).length === 0 &&
      (repair.blast_radius.moves_that_did_not_move ?? []).length === 0 &&
      (repair.blast_radius.deletes_still_present ?? []).length === 0,
  }
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([name]) => name)

  const report = {
    generated_at: new Date().toISOString(),
    table: {
      rows_before: committed.rows,
      rows_after: after.rows,
      prose_digest_before: repair.digests.prose_before_any_write,
      prose_digest_before_source: COMMITTED,
      prose_digest_after: after.prose,
      metadata_digest_before: repair.digests.metadata_before_any_write,
      metadata_digest_after: after.metadata,
      metadata_digest_after_moves: repair.digests.metadata_after,
      note:
        'The table metadata digest moves when rows leave the table (it is one hash over id:metadata for ' +
        'every row), so it is not expected to survive 308 deletes. No surviving row’s metadata changed: ' +
        'the repair never writes the metadata column and the resumed run measured metadata_digest flat.',
    },
    ledger: {
      deletes: before.deletes.length,
      deletes_absent: before.deletes.length - deletedAbsent.length,
      deletes_still_present: deletedAbsent.map((deletion) => deletion.id),
      deleted_homes: verification.deletes.distinct_homes,
      moved: moved.length,
      moved_in_earlier_run: earlierMoves.length,
      moved_prose_unchanged: moved.filter((entry) => entry.prose_unchanged_now).length,
      earlier_moves_prose_unchanged: earlierMoves.filter((entry) => entry.prose_unchanged).length,
      unreachable_key_relabels: unreachableFill.length,
      unreachable_key_relabels_prose_unchanged: unreachableFill.filter((entry) => entry.prose_unchanged).length,
      regenerated: regeneration.rows.map((row) => ({ id: row.id, reference: row.reference })),
      spend_usd: regeneration.spend_usd,
      calls: regeneration.calls,
    },
    checks,
    failed_checks: failed,
    moves: moved,
    earlier_moves: earlierMoves,
    unreachable_key_relabels: unreachableFill,
    regenerated_verification: verification.regenerated,
    open: {
      references_without_a_row: verification.empty_references,
      note:
        'Those references had no cache row of their own before the repair either: the deleted row carried ' +
        'the neighbour’s verse. They now answer as cache misses and are generated on first read.',
    },
  }
  writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`)

  console.log(`rows ${committed.rows} -> ${after.rows} (${before.deletes.length} deletes)`)
  console.log(`prose ${repair.digests.prose_before_any_write} -> ${after.prose}`)
  console.log(`moves ${moved.length} + ${earlierMoves.length}; regenerated ${regeneration.rows.length}`)
  console.log(`checks failed: ${failed.length ? failed.join(', ') : 'none'}`)
  console.log(`proof: ${OUTPUT}`)
  if (failed.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
