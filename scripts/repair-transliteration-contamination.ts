/**
 * Repair the stored transliterations the audit proved wrong.
 *
 * Input is `docs/audits/2026-11-17-transliteration-integrity.json`: rows whose
 * `verdict` is `contaminated`. For each one this script
 *
 *   1. re-checks that the row still holds the transliteration the audit saw
 *      (a concurrent regeneration must not be overwritten);
 *   2. recomputes the transliteration from the row's own `original_text` with
 *      the same libraries the read path uses — a pure function of the text, no
 *      model call, no cost;
 *   3. writes **only** the `transliteration` column. Metadata is not read,
 *      merged or rewritten, so no key can be dropped (the read-modify-write
 *      that lost keys on 2026-11-17 cannot happen here);
 *   4. proves the blast radius: a digest over identity + `original_text,
 *      transliteration, translation, insights, word_studies`, one over the same
 *      columns *minus* `transliteration`, and one over metadata, before and
 *      after. The first may move only for the target ids; the other two must
 *      not move at all.
 *
 * `needsRegeneration` is deliberately not set. The English prose was checked
 * against the foreign phrase for every target row: the translations name the
 * verse's own referents (Timnath-serah, Beth-meon, "my shepherd") and never the
 * lexicon lemma, so the English was not derived from the bad transliteration.
 * Fixing a column the English never depended on does not invalidate it.
 *
 * Default is a dry run that prints the plan and the before-digest. `--apply`
 * writes. Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-transliteration-contamination.ts [--apply]
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'

import { proseDigest, snapshotRows, type DigestRow, type SnapshotDiff } from './lib/cached-prose-digest'
import { diffSnapshots } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const AUDIT_PATH = 'docs/audits/2026-11-17-transliteration-integrity.json'
const PROOF_PATH = 'docs/audits/2026-11-17-transliteration-repair.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 120_000

interface AuditRow {
  id: string
  reference: string
  source_language: string
  verdict: string
  original_text: string | null
  stored: string
  expected: string | null
  foreign: Array<{ phrase: string; strongsNumber: string; lemma: string; belongs_to: string | null }>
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

async function allRows(supabase: ReturnType<typeof client>): Promise<Array<DigestRow & { created_at: string }>> {
  const rows: Array<DigestRow & { created_at: string }> = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as Array<DigestRow & { created_at: string }>
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/**
 * The same digest as `proseDigest` with `transliteration` removed: it must be
 * identical before and after, which is the proof that the repair moved one
 * column and nothing else.
 */
function proseWithoutTransliteration(row: DigestRow): string {
  return sha256(
    JSON.stringify([
      row.reference,
      row.source_language,
      row.ui_language,
      row.translation_style,
      row.generation_mode,
      row.original_text ?? null,
      row.translation ?? null,
      row.insights ?? null,
      row.word_studies ?? null,
    ]),
  )
}

function combine(map: Map<string, string>): string {
  return sha256(
    [...map.entries()]
      .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
      .map(([id, hash]) => `${id}:${hash}`)
      .join('\n'),
  )
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply')
  const audit = JSON.parse(readFileSync(AUDIT_PATH, 'utf8')) as {
    contaminated_rows: AuditRow[]
    row_count: number
  }
  const targets = audit.contaminated_rows ?? []
  if (targets.length === 0) throw new Error('the audit contains no contaminated rows')

  const supabase = client()
  const before = await allRows(supabase)
  console.error(`snapshot: ${before.length} rows (audit saw ${audit.row_count})`)
  if (before.length !== audit.row_count) {
    throw new Error(
      `row count moved since the audit (${before.length} vs ${audit.row_count}); re-run the audit before repairing`,
    )
  }

  const beforeSnapshot = snapshotRows(before)
  const beforeWithout = combine(new Map(before.map((row) => [row.id, proseWithoutTransliteration(row)])))
  const byId = new Map(before.map((row) => [row.id, row]))

  const plan: Array<{ id: string; reference: string; from: string; to: string; phrase: string }> = []
  for (const target of targets) {
    const row = byId.get(target.id)
    if (!row) throw new Error(`target ${target.reference} (${target.id}) is missing from the table`)
    if (!row.original_text || !row.original_text.trim()) {
      throw new Error(`target ${target.reference} has no original_text`)
    }
    if ((row.transliteration ?? '') !== target.stored) {
      throw new Error(
        `target ${target.reference} changed since the audit; refusing to overwrite. Re-run the audit.`,
      )
    }
    const recomputed =
      row.source_language === 'greek'
        ? greekTransliterate(row.original_text)
        : hebrewTransliterate(row.original_text)
    if (target.expected && recomputed !== target.expected) {
      throw new Error(`target ${target.reference}: recomputed transliteration differs from the audit`)
    }
    if (recomputed === target.stored) throw new Error(`target ${target.reference} recomputed unchanged`)
    plan.push({
      id: target.id,
      reference: target.reference,
      from: target.stored,
      to: recomputed,
      phrase: target.foreign.map((hit) => hit.phrase).join('; '),
    })
  }

  console.log(`targets:   ${plan.length}`)
  console.log(`before prose digest:             ${beforeSnapshot.prose}`)
  console.log(`before prose-without-translit:   ${beforeWithout}`)
  console.log(`before metadata digest:          ${beforeSnapshot.metadata}`)
  if (!apply) {
    console.log('dry run: no writes. Pass --apply to repair.')
    return
  }

  const updated: string[] = []
  for (const step of plan) {
    // Single-column update. `metadata` is never part of the payload, so every
    // key it holds survives untouched; this is stronger than a merge.
    const { error } = await supabase
      .from('cached_translations')
      .update({ transliteration: step.to })
      .eq('id', step.id)
      .eq('transliteration', step.from)
    if (error) throw new Error(`update ${step.reference}: ${error.message}`)
    updated.push(step.id)
  }
  console.error(`updated ${updated.length} rows`)

  const after = await allRows(supabase)
  const afterSnapshot = snapshotRows(after)
  const afterWithout = combine(new Map(after.map((row) => [row.id, proseWithoutTransliteration(row)])))
  const diff: SnapshotDiff = diffSnapshots(beforeSnapshot, afterSnapshot)
  const targetIds = new Set(plan.map((step) => step.id))
  const unexpectedProse = diff.proseMoved.filter((id) => !targetIds.has(id))
  const missingProse = [...targetIds].filter((id) => !diff.proseMoved.includes(id))

  const proof = {
    generated_at: new Date().toISOString(),
    audit: AUDIT_PATH,
    rows: before.length,
    targets: plan.length,
    digests: {
      prose_before: beforeSnapshot.prose,
      prose_after: afterSnapshot.prose,
      prose_without_transliteration_before: beforeWithout,
      prose_without_transliteration_after: afterWithout,
      metadata_before: beforeSnapshot.metadata,
      metadata_after: afterSnapshot.metadata,
    },
    blast_radius: {
      row_delta: diff.rowDelta,
      created: diff.created,
      deleted: diff.deleted,
      prose_moved: diff.proseMoved,
      metadata_moved: diff.metadataMoved,
      unexpected_prose_moves: unexpectedProse,
      targets_that_did_not_move: missingProse,
    },
    needs_regeneration: false,
    needs_regeneration_reason:
      'English prose was checked against the foreign phrase for every target; none names the lexicon lemma (Jer 48:23 says Beth-meon, Josh 24:30 says Timnath-serah, Ps 23:1 says "my shepherd"). The translation never depended on the transliteration column, so repairing it does not invalidate the English.',
    rows_detail: plan,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(PROOF_PATH, `${JSON.stringify(proof, null, 2)}\n`)

  console.log(`after prose digest:              ${afterSnapshot.prose}`)
  console.log(`after prose-without-translit:    ${afterWithout}`)
  console.log(`after metadata digest:           ${afterSnapshot.metadata}`)
  console.log(`row delta: ${diff.rowDelta}, created: ${diff.created.length}, deleted: ${diff.deleted.length}`)
  console.log(`prose moved: ${diff.proseMoved.length} (targets ${plan.length})`)
  console.log(`metadata moved: ${diff.metadataMoved.length}`)
  console.log(`unexpected prose moves: ${unexpectedProse.length}`)
  console.log(`targets that did not move: ${missingProse.length}`)
  console.log(`proof: ${PROOF_PATH}`)

  if (
    diff.rowDelta !== 0 ||
    diff.created.length > 0 ||
    diff.deleted.length > 0 ||
    diff.metadataMoved.length > 0 ||
    unexpectedProse.length > 0 ||
    missingProse.length > 0 ||
    beforeWithout !== afterWithout
  ) {
    process.exitCode = 1
    throw new Error('blast radius check failed; see the proof for the ids that moved')
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
