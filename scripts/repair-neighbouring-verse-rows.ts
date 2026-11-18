/**
 * Repair the rows `audit-neighbouring-verse-rows.ts` classified as a
 * neighbouring verse, without a model call.
 *
 * Background. Before `lib/bible/hebrew-versification.ts` existed the generator
 * read the occurrence table at the cache row's own *number*, so English Psalm
 * 30:11 was cached with stored Hebrew 30:11 (`Psalms 30:11` → display 30:10).
 * The stored pair is internally consistent — the English translates the stored
 * Hebrew — but the key names the wrong English verse. `audit-…` measured, for
 * every cached Hebrew/en/theological row, which stored verse its token sequence
 * is, which English verse that stored verse prints as, and whether the English
 * follows the stored verse or the labelled one. This script applies the verdict:
 *
 *  - `delete-duplicate`     the correct row for the display already exists
 *                           (another row at that reference whose own source
 *                           exactly equals the oracle). Deleting the mis-keyed
 *                           row is the whole repair; $0.
 *  - `delete-superscription` the stored verse is a superscription English prints
 *                           as an unnumbered heading, so no English verse owns
 *                           it; deleted; $0.
 *  - `move`                 the display has no correct row, so the row is
 *                           relabelled onto it. `original_text` and
 *                           `transliteration` are re-derived from the oracle at
 *                           the target (the stored text can be a token short);
 *                           prose, insights, word studies and metadata are not
 *                           touched; $0.
 *  - `regenerate`           the prose translates the *labelled* verse, not the
 *                           stored one: the pair is genuinely inconsistent and
 *                           only new prose repairs it. `--generate` calls the
 *                           route (warm path conventions, explicit
 *                           `sourceLanguage`, `x-hot-passage-warm: 1`) for these.
 *
 * Two rows are adjudicated by hand, with the evidence in the report:
 *  - `1 Samuel 24:12` (regenerate in the triage) is instead deleted: the row at
 *    `1 Samuel 24:13` already carries exactly English 24:12's Hebrew and prose,
 *    so the chain fills the slot at $0 and the corrupt row (whose English runs
 *    into 24:15) does not need replacing by a model call.
 *  - `Exodus 34:6` (approved separately; its English carries 34:7) is added to
 *    the regeneration list.
 *
 * Guards. Every write is an id + old-reference + old-`original_text` predicate,
 * so a concurrent writer is refused rather than overwritten. `metadata` is never
 * in a payload. Deletes run before moves, and moves run in dependency order,
 * because `idx_cached_translations_unique` is on
 * (reference, source_language, ui_language, translation_style, generation_mode).
 *
 * Proof. Before/after snapshots through `scripts/lib/cached-prose-digest.ts`
 * (identity + five prose columns per row), a per-row digest of `translation`
 * alone, and the full mv/deleted ledger. A moved row must keep its translation
 * byte for byte; a deleted row must be a duplicate of a named surviving row.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-neighbouring-verse-rows.ts                # dry run
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-neighbouring-verse-rows.ts --apply        # deletes + moves
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-neighbouring-verse-rows.ts --generate     # 2 model calls
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { sourceTextHash } from '../lib/aiv/source-text'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken, rederiveOriginalText } from '../lib/verification/original-text'
import { SupabaseClaimOracle } from '../lib/verification/oracle'
import { normalizeBookName } from '../utils/book-helpers'
import { diffSnapshots, snapshotRows, type DigestRow, type SnapshotDiff } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TRIAGE = 'docs/audits/2026-11-18-neighbouring-verse-triage.json'
const BEFORE = 'docs/audits/2026-11-18-neighbouring-verse-before.json'
const PROOF = 'docs/audits/2026-11-18-neighbouring-verse-repair.json'
const PLAN = 'docs/audits/2026-11-18-neighbouring-verse-plan.json'
const PAGE = 1000

/** Hand adjudication, each citing the measurement that decided it. */
const DELETED_INSTEAD_OF_REGENERATED = new Map([
  [
    '18d77fb1-3c29-494c-bd7e-7bdd630d20b5',
    '1 Samuel 24:12: stored Hebrew is MT 24:12 (English 24:11) while the English renders 24:12-24:15; ' +
      'the row at 1 Samuel 24:13 already carries MT 24:13 (English 24:12) with exactly English 24:12 prose, ' +
      'so the chain fills this slot at $0 and the corrupt row is deleted, not regenerated',
  ],
])
const MOVED_INSTEAD_OF_DELETED = new Map([
  [
    'be899f00-6ffe-43e1-bc8d-33137b406b34',
    '1 Samuel 24:13: carries MT 24:13 (= English 24:12) and exactly English 24:12 prose; moved onto the ' +
      'slot the deleted 1 Samuel 24:12 row held',
  ],
])
const REGENERATE_EXTRA = [
  {
    id: '0ea8776f-0813-4e73-be4c-9d0c4b9fded0',
    reference: 'Exodus 34:6',
    reason:
      'Approved separately: the English carries Exodus 34:7 (maintaining steadfast love to thousands, ' +
      'visiting the iniquity…) while the stored Hebrew is 34:6 only',
  },
]

interface TriageRow {
  id: string
  reference: string
  action: string
  target: string | null
  reason: string
  display?: string | null
  storedText?: string
  contentOracleText?: string
}

interface Row extends DigestRow {
  updated_at: string | null
}

interface Deletion {
  id: string
  reference: string
  triplet: string
  reason: string
  home: string | null
}

interface Move {
  id: string
  from: string
  to: string
  triplet: string
  reason: string
  storedText: string
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
}

function tripletOf(row: { source_language: string; ui_language: string; translation_style: string; generation_mode: string | null }): string {
  return `${row.source_language}|${row.ui_language}|${row.translation_style}|${row.generation_mode ?? ''}`
}

function parsedReference(reference: string): { book: string; chapter: number; verse: number } {
  const match = /^(.+) (\d+):(\d+)$/.exec(reference)
  if (!match) throw new Error(`not a Book C:V reference: ${reference}`)
  return { book: match[1], chapter: Number(match[2]), verse: Number(match[3]) }
}

function foldedTokens(text: string | null | undefined): string[] {
  return (text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => foldOriginalTextToken(token, 'hebrew'))
}

/** Longest common subsequence length, for the "is this the same verse" test. */
function lcs(left: string[], right: string[]): number {
  const rows = left.length
  const columns = right.length
  if (rows === 0 || columns === 0) return 0
  let previous = new Array<number>(columns + 1).fill(0)
  for (let row = 1; row <= rows; row += 1) {
    const current = new Array<number>(columns + 1).fill(0)
    for (let column = 1; column <= columns; column += 1) {
      current[column] =
        left[row - 1] === right[column - 1]
          ? previous[column - 1] + 1
          : Math.max(previous[column], current[column - 1])
    }
    previous = current
  }
  return previous[columns]
}

function coverage(left: string[], right: string[]): number {
  if (left.length === 0) return 0
  return lcs(left, right) / left.length
}

async function allRows(supabase: SupabaseClient): Promise<Row[]> {
  const rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,' +
          'original_text,transliteration,translation,insights,word_studies,metadata,updated_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as Row[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply')
  const generate = process.argv.includes('--generate')
  const resume = process.argv.includes('--resume')
  const triage = JSON.parse(readFileSync(TRIAGE, 'utf8')) as { assignments: TriageRow[] }
  const supabase = client()
  const rows = await allRows(supabase)
  const byId = new Map(rows.map((row) => [row.id, row]))
  const byKey = new Map<string, Row[]>()
  for (const row of rows) {
    const key = `${row.reference}\u001f${tripletOf(row)}`
    const bucket = byKey.get(key) ?? []
    bucket.push(row)
    byKey.set(key, bucket)
  }
  console.log(`cached rows: ${rows.length}`)

  // --- Build the three lists ------------------------------------------------
  // `--resume` reuses the archived plan (the table already carries part of it)
  // and reconciles it against the current rows instead of re-deriving it from
  // the triage, where already-applied rows look like changes by someone else.
  const deletions: Deletion[] = []
  const moves: Move[] = []
  const regenerations: Array<{ id: string; reference: string; reason: string }> = []
  const refusals: Array<{ id: string; reference: string; why: string }> = []

  if (resume) {
    const archived = JSON.parse(readFileSync(BEFORE, 'utf8')) as {
      deletes: Deletion[]
      moves: Move[]
      regenerations: Array<{ id: string; reference: string; reason: string }>
    }
    deletions.push(...archived.deletes)
    for (const move of archived.moves) {
      const row = byId.get(move.id)
      if (!row) {
        refusals.push({ id: move.id, reference: move.from, why: 'row is no longer in the table' })
        continue
      }
      moves.push({ ...move, storedText: row.original_text ?? '' })
    }
    regenerations.push(...archived.regenerations)
  } else {
    for (const entry of triage.assignments) {
      const row = byId.get(entry.id)
      if (!row) {
        refusals.push({ id: entry.id, reference: entry.reference, why: 'row is no longer in the table' })
        continue
      }
      if (row.reference !== entry.reference) {
        refusals.push({
          id: entry.id,
          reference: entry.reference,
          why: `row reference moved to ${row.reference} since the audit`,
        })
        continue
      }
      const triplet = tripletOf(row)

      if (entry.action === 'delete-duplicate' || entry.action === 'delete-superscription') {
        if (DELETED_INSTEAD_OF_REGENERATED.has(row.id)) {
          deletions.push({
            id: row.id,
            reference: row.reference,
            triplet,
            reason: DELETED_INSTEAD_OF_REGENERATED.get(row.id) as string,
            home: null,
          })
          continue
        }
        const home = entry.target ?? entry.display ?? null
        deletions.push({ id: row.id, reference: row.reference, triplet, reason: entry.reason, home })
        continue
      }

      if (entry.action === 'move') {
        if (MOVED_INSTEAD_OF_DELETED.has(row.id)) continue // same row, handled below
        if (!entry.target) {
          refusals.push({ id: row.id, reference: row.reference, why: 'move has no target' })
          continue
        }
        moves.push({
          id: row.id,
          from: row.reference,
          to: entry.target,
          triplet,
          reason: entry.reason,
          storedText: row.original_text ?? '',
        })
        continue
      }

      if (entry.action === 'regenerate') {
        const override = DELETED_INSTEAD_OF_REGENERATED.get(row.id)
        if (override) {
          deletions.push({ id: row.id, reference: row.reference, triplet, reason: override, home: null })
          continue
        }
        regenerations.push({ id: row.id, reference: row.reference, reason: entry.reason })
        continue
      }

      if (entry.action === 'open') {
        // Not adjudicated. Left exactly as it is; counted in the report.
        continue
      }
      refusals.push({ id: row.id, reference: row.reference, why: `unexpected action ${entry.action}` })
    }

    // Hand adjudications that are not in the triage at all.
    for (const [id, why] of MOVED_INSTEAD_OF_DELETED) {
      const row = byId.get(id)
      if (!row) {
        refusals.push({ id, reference: '1 Samuel 24:13', why: 'row is missing' })
        continue
      }
      moves.push({
        id,
        from: row.reference,
        to: '1 Samuel 24:12',
        triplet: tripletOf(row),
        reason: why,
        storedText: row.original_text ?? '',
      })
    }
    for (const extra of REGENERATE_EXTRA) {
      const row = byId.get(extra.id)
      if (row) regenerations.push({ id: extra.id, reference: row.reference, reason: extra.reason })
      else refusals.push({ id: extra.id, reference: extra.reference, why: 'row is missing' })
    }
  }

  // The 1 Samuel 24:13 row would otherwise be deleted as a duplicate of the
  // corrupt 24:12 row this pass deletes; drop that deletion, keep the move.
  const movedIds = new Set(moves.map((move) => move.id))
  const deletionsFinal = deletions.filter((deletion) => !movedIds.has(deletion.id))

  // Already-applied work is not re-validated; it is reported as done.
  const pendingDeletions = deletionsFinal.filter((deletion) => byId.has(deletion.id))
  const alreadyDeleted = deletionsFinal.filter((deletion) => !byId.has(deletion.id))
  const pendingMoves: Move[] = []
  const alreadyMoved: Array<{ id: string; from: string; to: string }> = []
  for (const move of moves) {
    const row = byId.get(move.id)
    if (!row) continue
    if (row.reference === move.to) alreadyMoved.push({ id: move.id, from: move.from, to: move.to })
    else if (row.reference === move.from) pendingMoves.push(move)
    else
      refusals.push({
        id: move.id,
        reference: move.from,
        why: `row is at ${row.reference}, neither ${move.from} nor ${move.to}`,
      })
  }

  // --- Validate against the current table -----------------------------------
  const oracle = new SupabaseClaimOracle(supabase, { verse: 256 })
  const deletedIds = new Set(pendingDeletions.map((deletion) => deletion.id))
  const movingIds = new Set(pendingMoves.map((move) => move.id))

  /** Rows that will still hold a key once this pass has finished. */
  const survivors = new Map<string, Row[]>()
  for (const row of rows) {
    if (deletedIds.has(row.id) || movingIds.has(row.id)) continue
    const key = `${row.reference}\u001f${tripletOf(row)}`
    const bucket = survivors.get(key) ?? []
    bucket.push(row)
    survivors.set(key, bucket)
  }

  const validatedDeletions: Deletion[] = []
  for (const deletion of pendingDeletions) {
    const row = byId.get(deletion.id) as Row
    if (!deletion.home) {
      validatedDeletions.push(deletion)
      continue
    }
    const candidates = (survivors.get(`${deletion.home}\u001f${deletion.triplet}`) ?? []).filter(
      (candidate) => candidate.id !== deletion.id,
    )
    if (candidates.length === 0) {
      refusals.push({
        id: deletion.id,
        reference: deletion.reference,
        why: `no surviving row at ${deletion.home} to carry the verse`,
      })
      continue
    }
    const parsed = parsedReference(deletion.home)
    const evidence = await oracle.verse(parsed.book, parsed.chapter, parsed.verse, 'hebrew')
    const wanted = evidence ? evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew')) : []
    const sourced = candidates.find((candidate) => {
      const stored = foldedTokens(candidate.original_text)
      return wanted.length > 0 && stored.join(' ') === wanted.join(' ')
    })
    if (!sourced) {
      refusals.push({
        id: deletion.id,
        reference: deletion.reference,
        why: `the row at ${deletion.home} does not carry that verse's oracle source`,
      })
      continue
    }
    void row
    validatedDeletions.push({ ...deletion, home: deletion.home })
  }

  const validatedMoves: Move[] = []
  for (const move of pendingMoves) {
    const row = byId.get(move.id) as Row
    const targetKey = `${move.to}\u001f${move.triplet}`
    const occupied = (survivors.get(targetKey) ?? []).length > 0
    if (occupied) {
      refusals.push({ id: move.id, reference: move.from, why: `${move.to} is already occupied` })
      continue
    }
    const parsed = parsedReference(move.to)
    const evidence = await oracle.verse(parsed.book, parsed.chapter, parsed.verse, 'hebrew')
    if (!evidence || evidence.tokens.length === 0) {
      refusals.push({ id: move.id, reference: move.from, why: `${move.to} has no oracle evidence` })
      continue
    }
    const wanted = evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew'))
    const stored = foldedTokens(row.original_text)
    const score = coverage(stored, wanted)
    if (score < 0.85) {
      refusals.push({
        id: move.id,
        reference: move.from,
        why: `stored source only ${(score * 100).toFixed(0)}% matches the oracle at ${move.to}`,
      })
      continue
    }
    validatedMoves.push(move)
  }

  // --- Report the plan ------------------------------------------------------
  const triagePlan = JSON.parse(readFileSync(TRIAGE, 'utf8')).plan as TriageRow[]
  const triageTargetIds = new Set(triagePlan.map((row) => row.id))
  const triageTranslation = new Map(triagePlan.map((row) => [row.id, row]))
  const targetDeletes = validatedDeletions.filter((deletion) => triageTargetIds.has(deletion.id))
  const targetMoves = validatedMoves.filter((move) => triageTargetIds.has(move.id))
  console.log(`deletes: ${validatedDeletions.length} pending, ${alreadyDeleted.length} already applied (293: ${targetDeletes.length})`)
  console.log(`moves:   ${validatedMoves.length} pending, ${alreadyMoved.length} already applied (293: ${targetMoves.length})`)
  console.log(`regenerations: ${regenerations.length}`)
  console.log(`refusals: ${refusals.length}`)
  if (refusals.length) console.log(refusals.slice(0, 20))

  if (!apply && !generate) {
    const before = snapshotRows(rows)
    const plan = {
      dry_run: true,
      rows: rows.length,
      deletes: validatedDeletions,
      moves: validatedMoves,
      regenerations,
      refusals,
      prose_digest: before.prose,
      metadata_digest: before.metadata,
    }
    writeFileSync(PLAN, `${JSON.stringify(plan, null, 2)}\n`)
    console.log(`dry run: no writes. Plan: ${PLAN}`)
    return
  }

  if (generate) {
    const spend = await regenerate(supabase, regenerations)
    const audit = { generated_at: new Date().toISOString(), spend_usd: spend.usd, calls: spend.rows, rows: [] as unknown[] }
    for (const target of regenerations) {
      const { data } = await supabase
        .from('cached_translations')
        .select('id,reference,original_text,transliteration,translation,metadata')
        .eq('id', target.id)
        .single()
      audit.rows.push(data)
    }
    writeFileSync(
      'docs/audits/2026-11-18-neighbouring-verse-regeneration.json',
      `${JSON.stringify(audit, null, 2)}\n`,
    )
    console.log(`generated ${spend.rows} rows; approx $${spend.usd.toFixed(4)} at $0.0022/row`)
    return
  }

  const archivedBefore = (() => {
    try {
      const parsed = JSON.parse(readFileSync(BEFORE, 'utf8')) as { digests?: { prose?: string; metadata?: string } }
      return parsed.digests ?? null
    } catch {
      return null
    }
  })()
  const before = snapshotRows(rows)
  mkdirSync('docs/audits', { recursive: true })

  // --- Deletes first: they free the keys the moves land on ------------------
  const deleted: string[] = []
  for (const deletion of validatedDeletions) {
    const row = byId.get(deletion.id) as Row
    const { data, error } = await supabase
      .from('cached_translations')
      .delete()
      .eq('id', deletion.id)
      .eq('reference', deletion.reference)
      .eq('original_text', row.original_text ?? '')
      .select('id')
    if (error) throw new Error(`delete ${deletion.reference}: ${error.message}`)
    if ((data ?? []).length !== 1) {
      throw new Error(`delete ${deletion.reference}: matched ${(data ?? []).length} rows, expected exactly 1`)
    }
    deleted.push(deletion.id)
  }
  console.error(`deleted ${deleted.length} rows`)

  // --- Moves in dependency order (the target must be free) ------------------
  // The unique index is on (reference, triplet), so a chain has to be walked
  // from the key that has already been freed. A moving row still occupies its
  // own key until its update lands, which is why every current row seeds the
  // occupancy set and each success swaps the source key for the target key.
  const pending = [...validatedMoves]
  const moved: Array<{ id: string; from: string; to: string; changedSource: boolean }> = []
  const occupancy = new Set<string>()
  for (const row of rows) {
    if (deletedIds.has(row.id)) continue
    occupancy.add(`${row.reference}\u001f${tripletOf(row)}`)
  }
  let progress = true
  while (pending.length > 0 && progress) {
    progress = false
    for (let index = 0; index < pending.length; index += 1) {
      const move = pending[index]
      const targetKey = `${move.to}\u001f${move.triplet}`
      if (occupancy.has(targetKey)) continue
      const row = byId.get(move.id) as Row
      const parsed = parsedReference(move.to)
      const evidence = await oracle.verse(parsed.book, parsed.chapter, parsed.verse, 'hebrew')
      const reconciliation = rederiveOriginalText({
        storedText: row.original_text,
        storedTransliteration: row.transliteration,
        evidence,
        language: 'hebrew',
      })
      const { data, error } = await supabase
        .from('cached_translations')
        .update({
          reference: move.to,
          original_text: reconciliation.originalText,
          transliteration: reconciliation.transliteration,
        })
        .eq('id', move.id)
        .eq('reference', move.from)
        .eq('original_text', row.original_text ?? '')
        .select('id')
      if (error) throw new Error(`move ${move.from} -> ${move.to}: ${error.message}`)
      if ((data ?? []).length !== 1) {
        throw new Error(`move ${move.from} -> ${move.to}: matched ${(data ?? []).length} rows, expected exactly 1`)
      }
      occupancy.delete(`${move.from}\u001f${move.triplet}`)
      occupancy.add(targetKey)
      moved.push({ id: move.id, from: move.from, to: move.to, changedSource: reconciliation.changed })
      pending.splice(index, 1)
      index -= 1
      progress = true
    }
  }
  if (pending.length > 0) {
    throw new Error(
      `could not order ${pending.length} moves without colliding: ${pending
        .map((move) => `${move.from}->${move.to}`)
        .join(', ')}`,
    )
  }
  console.error(`moved ${moved.length} rows`)

  // --- Proof ----------------------------------------------------------------
  const after = await allRows(supabase)
  const afterSnapshot = snapshotRows(after)
  const diff: SnapshotDiff = diffSnapshots(before, afterSnapshot)
  const afterById = new Map(after.map((row) => [row.id, row]))

  const translationDigest = (row: Row | undefined) =>
    row
      ? sourceTextHash(
          [row.translation ?? '', JSON.stringify(row.insights ?? null), JSON.stringify(row.word_studies ?? null)].join(
            '\u001f',
          ),
        )
      : null

  const ledger = {
    deletes: validatedDeletions.map((deletion) => {
      const row = byId.get(deletion.id) as Row
      return {
        id: deletion.id,
        reference: deletion.reference,
        reason: deletion.reason,
        home: deletion.home,
        translation_digest: translationDigest(row),
        present_after: afterById.has(deletion.id),
      }
    }),
    deletes_applied_in_earlier_run: alreadyDeleted.map((deletion) => ({
      id: deletion.id,
      reference: deletion.reference,
      reason: deletion.reason,
      home: deletion.home,
    })),
    moves: moved.map((entry) => {
      const original = byId.get(entry.id) as Row
      const current = afterById.get(entry.id)
      return {
        id: entry.id,
        from: entry.from,
        to: current?.reference ?? null,
        reason: validatedMoves.find((move) => move.id === entry.id)?.reason,
        translation_digest_before: translationDigest(original),
        translation_digest_after: translationDigest(current),
        translation_unchanged: translationDigest(original) === translationDigest(current),
        metadata_unchanged:
          JSON.stringify(original.metadata ?? null) === JSON.stringify(current?.metadata ?? null),
        source_rederived: entry.changedSource,
      }
    }),
    moves_applied_in_earlier_run: alreadyMoved,
  }

  const unexpectedProse = diff.proseMoved.filter((id) => !movingIds.has(id) && !deletedIds.has(id))
  const movedWithProseChange = diff.proseMoved.filter((id) => movingIds.has(id))
  const targetsThatDidNotMove = [...movingIds].filter((id) => !movedWithProseChange.includes(id))
  const missingDeletes = [...deletedIds].filter((id) => afterById.has(id))
  const proseMovedIntact = ledger.moves.filter((entry) => entry.translation_unchanged === false)

  const proof = {
    generated_at: new Date().toISOString(),
    triage: TRIAGE,
    resumed: resume,
    rows_before_this_run: rows.length,
    rows_after: after.length,
    row_delta: diff.rowDelta,
    counts: {
      deletes_this_run: validatedDeletions.length,
      deletes_earlier: alreadyDeleted.length,
      deletes_in_293: targetDeletes.length,
      moves_this_run: validatedMoves.length,
      moves_earlier: alreadyMoved.length,
      moves_in_293: targetMoves.length,
      regenerations: regenerations.length,
      refusals: refusals.length,
    },
    digests: {
      prose_before_this_run: before.prose,
      prose_after: afterSnapshot.prose,
      metadata_before_this_run: before.metadata,
      metadata_after: afterSnapshot.metadata,
      prose_before_any_write: archivedBefore?.prose ?? null,
      metadata_before_any_write: archivedBefore?.metadata ?? null,
    },
    blast_radius: {
      created: diff.created,
      deleted: diff.deleted,
      prose_moved: diff.proseMoved,
      metadata_moved: diff.metadataMoved,
      unexpected_prose_moves: unexpectedProse,
      moves_that_did_not_move: targetsThatDidNotMove,
      deletes_still_present: missingDeletes,
      moves_whose_prose_changed: proseMovedIntact.map((entry) => entry.id),
    },
    spend_usd: 0,
    ledger,
    refusals,
  }
  writeFileSync(PROOF, `${JSON.stringify(proof, null, 2)}\n`)

  console.log(`before prose digest: ${before.prose}`)
  console.log(`after  prose digest: ${afterSnapshot.prose}`)
  console.log(`row delta: ${diff.rowDelta} (deleted ${diff.deleted.length}, created ${diff.created.length})`)
  console.log(`prose moves: ${diff.proseMoved.length} (all must be moves: ${movedWithProseChange.length})`)
  console.log(`metadata moves: ${diff.metadataMoved.length}`)
  console.log(`unexpected: ${unexpectedProse.length}; moves that did not move: ${targetsThatDidNotMove.length}; deletes still present: ${missingDeletes.length}`)
  console.log(`proof: ${PROOF}`)

  if (
    diff.rowDelta !== -validatedDeletions.length ||
    diff.created.length > 0 ||
    unexpectedProse.length > 0 ||
    targetsThatDidNotMove.length > 0 ||
    missingDeletes.length > 0 ||
    diff.metadataMoved.length > 0
  ) {
    process.exitCode = 1
    throw new Error('blast radius check failed; see the proof for the ids that moved')
  }
}

interface Spend {
  rows: number
  usd: number
}

/** The warm path's request shape: in-process route call, explicit language. */
async function regenerate(
  supabase: SupabaseClient,
  targets: Array<{ id: string; reference: string; reason: string }>,
): Promise<Spend> {
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to regenerate')
  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as {
    POST: (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>
  }
  let rows = 0
  for (const target of targets) {
    const before = await supabase
      .from('cached_translations')
      .select('id,reference,original_text,translation')
      .eq('id', target.id)
      .single()
    if (before.error) throw new Error(`read ${target.reference}: ${before.error.message}`)
    const response = await POST({
      json: async () => ({
        passage: target.reference,
        sourceLanguage: 'hebrew',
        translationStyle: 'theological',
        mode: 'auto',
        context: { uiLanguage: 'en' },
      }),
      nextUrl: { origin: 'http://localhost' },
      headers: new Headers({
        'content-type': 'application/json',
        'x-hot-passage-warm': '1',
        'x-aiv-regenerate': secret,
      }),
    })
    const payload = (await response.json().catch(() => ({}))) as {
      success?: boolean
      cached?: boolean
      error?: string
      message?: string
    }
    if (response.status !== 200 || payload.success !== true || payload.cached) {
      throw new Error(
        `${target.reference}: ${response.status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim(),
      )
    }
    rows += 1
    console.log(`regenerated ${target.reference}`)
  }
  return { rows, usd: rows * 0.0022 }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
