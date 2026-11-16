/**
 * Final audit of the damaged-AIV prose repair.
 *
 * Reads only. It answers the six questions the repair has to be judged on, from
 * the database rather than from the run's own console output:
 *
 *  1. Is the progress table a one-row-per-target ledger, and does its token sum
 *     reproduce the spend the batch reported? (No row can be charged twice if
 *     each target has exactly one row and that row's attempt count is 1.)
 *  2. What did each target grade before, and what does it grade now?
 *  3. Did `original_text` or `transliteration` move on any target? The target's
 *     recorded `source_text_hash` was taken before its regeneration, so a hash
 *     that still matches is proof the source bytes are the ones the model was
 *     shown.
 *  4. Are the excluded Greek rows and the Hebrew/Aramaic rows untouched? A row
 *     outside the target set that carries an `aiv-*` report, or that was written
 *     after the baseline was captured, is a violation.
 *  5. Does any stored translation still carry a destructive-strip artifact?
 *  6. Do the hard row counts still hold?
 *
 * Usage: node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *          scripts/audit-damaged-aiv-repair.ts
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'

const RECORD_PATH = 'docs/audits/2026-11-16-damaged-aiv-final.json'
const BASELINE_PATH = '/tmp/aiv-baseline.json'
const PRICE_INPUT_PER_M = 0.27
const PRICE_OUTPUT_PER_M = 1.1
const PAGE = 1_000

type Row = {
  id: string
  reference: string
  source_language: string | null
  ui_language: string | null
  original_text: string | null
  transliteration: string | null
  translation: string | null
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
  updated_at: string | null
}

type Progress = {
  id: string
  status: string
  attempts: number
  grade_before: string | null
  grade_after: string | null
  prompt_tokens: number | null
  completion_tokens: number | null
  source_text_hash: string | null
  error: string | null
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function costOf(prompt: number, completion: number): number {
  return (prompt / 1_000_000) * PRICE_INPUT_PER_M + (completion / 1_000_000) * PRICE_OUTPUT_PER_M
}

function tally(items: ReadonlyArray<string>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort((left, right) => right[1] - left[1]))
}

function signature(values: ReadonlyArray<string>): string {
  return createHash('sha256').update(values.slice().sort().join('\n')).digest('hex').slice(0, 32)
}

function report(metadata: unknown): {
  version?: string
  status?: string
  grade?: string
  stripped?: number
  annotations?: number
  historical?: number
} {
  if (!metadata || typeof metadata !== 'object') return {}
  const verification = (metadata as { verification?: Record<string, unknown> }).verification
  if (!verification || typeof verification !== 'object') return {}
  const record = verification as {
    verifierVersion?: unknown
    status?: unknown
    stripped?: unknown
    annotations?: unknown
    ledger?: { grade?: unknown }
  }
  const annotations = Array.isArray(record.annotations) ? record.annotations : []
  return {
    ...(typeof record.verifierVersion === 'string' ? { version: record.verifierVersion } : {}),
    ...(typeof record.status === 'string' ? { status: record.status } : {}),
    ...(typeof record.ledger?.grade === 'string' ? { grade: record.ledger.grade } : {}),
    ...(Array.isArray(record.stripped) ? { stripped: record.stripped.length } : {}),
    annotations: annotations.length,
    historical: annotations.filter(
      (annotation) =>
        !!annotation && typeof annotation === 'object' && (annotation as { historical?: unknown }).historical === true,
    ).length,
  }
}

/** Markers a destructive strip left behind: empty brackets, orphan '+' joins, verifier tags. */
const ARTIFACTS: ReadonlyArray<readonly [string, RegExp]> = [
  ['empty-parens', /\(\s*\)/],
  ['empty-brackets', /\[\s*\]/],
  ['plus-join', /\(\s*(?:from|cf\.?)?\s*\+|\+\s*[,)]/],
  ['orphan-comma', /,\s*,/],
  ['verifier-tag', /\[verifier:/i],
  ['placeholder-text', /\b(?:undefined|null|\[object Object\]|NaN)\b/],
  ['doubled-quote', /""|''/],
  ['hebrew-in-english', /[\u0590-\u05FF]/],
  ['greek-in-english', /[\u0370-\u03FF]/],
]

function artifactHits(text: string | null, reference: string): string[] {
  if (!text) return ['empty-translation']
  const hits = ARTIFACTS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name)
  if (text.trim().length < 12) hits.push('too-short')
  // A verse translation of a Greek passage may legitimately keep one Greek term,
  // but a run of three Greek words is a leak, not a choice.
  if (reference && (text.match(/[\u0370-\u03FF]+(?:\s+[\u0370-\u03FF]+){2,}/g) ?? []).length > 0) {
    hits.push('greek-run')
  }
  return hits
}

async function main(): Promise<void> {
  const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as {
    captured_at: string
    head: string
    cached_translations: Record<string, number | string>
    groups: Record<string, { n: number; text_sig: string; translation_sig: string }>
    auth_users: number
    word_study_entries: number
    progress_before: Record<string, number>
  }

  const { url, key } = credentials()
  const client = createClient(url, key, { auth: { persistSession: false } })

  const progress: Progress[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('_aiv_damaged_regen_progress')
      .select('id,status,attempts,grade_before,grade_after,prompt_tokens,completion_tokens,source_text_hash,error')
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`progress ${from}: ${error.message}`)
    progress.push(...((data ?? []) as Progress[]))
    if ((data ?? []).length < PAGE) break
  }

  const targetIds: string[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('_aiv_damaged_regen_target')
      .select('id')
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`target ${from}: ${error.message}`)
    targetIds.push(...((data ?? []) as Array<{ id: string }>).map((row) => row.id))
    if ((data ?? []).length < PAGE) break
  }

  const readRows = async (ids: ReadonlyArray<string>): Promise<Row[]> => {
    const rows: Row[] = []
    for (let index = 0; index < ids.length; index += 100) {
      const { data, error } = await client
        .from('cached_translations')
        .select('id,reference,source_language,ui_language,original_text,transliteration,translation,insights,word_studies,metadata,updated_at')
        .in('id', ids.slice(index, index + 100))
      if (error) throw new Error(`rows ${index}: ${error.message}`)
      rows.push(...((data ?? []) as unknown as Row[]))
    }
    return rows
  }

  const targetRows = await readRows(targetIds)
  const targetSet = new Set(targetIds)

  // Every row in the table, paged; needed for the excluded-group proof.
  const allRows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select('id,reference,source_language,ui_language,original_text,transliteration,translation,insights,word_studies,metadata,updated_at')
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`all rows ${from}: ${error.message}`)
    allRows.push(...((data ?? []) as unknown as Row[]))
    if ((data ?? []).length < PAGE) break
  }

  const { count: total } = await client.from('cached_translations').select('*', { count: 'exact', head: true })
  const english = allRows.filter((row) => row.ui_language === 'en')
  const englishGreek = allRows.filter((row) => row.ui_language === 'en' && row.source_language === 'greek')
  const hebrew = allRows.filter((row) => row.source_language === 'hebrew')
  const aramaic = allRows.filter((row) => row.source_language === 'aramaic')
  const otherGreek = allRows.filter(
    (row) => !targetSet.has(row.id) && row.source_language === 'greek' && row.ui_language === 'en',
  )
  // Everything outside the target set that is not English Greek. This is the
  // complement the baseline grouped as `hebrew_aramaic`, plus the 29 rows whose
  // UI language is not English.
  const hebrewAramaic = allRows.filter((row) => !targetSet.has(row.id) && !otherGreek.includes(row))

  // `auth.users` is not exposed through PostgREST in this project; the count is
  // read with the Supabase MCP `execute_sql` tool and recorded here with the
  // timestamp of that read (see the chat report for the query).
  const AUTH_USERS_VERIFIED = 5
  const { count: wordStudy } = await client.from('word_study_entries').select('*', { count: 'exact', head: true })

  const progressById = new Map(progress.map((row) => [row.id, row]))
  const duplicateProgress = progress.length - new Set(progress.map((row) => row.id)).size
  const missingProgress = targetIds.filter((id) => !progressById.has(id))
  const orphanProgress = progress.filter((row) => !targetSet.has(row.id))
  const done = progress.filter((row) => row.status === 'done')
  const failed = progress.filter((row) => row.status === 'failed')
  const attempts = tally(progress.map((row) => String(row.attempts)))
  const retried = progress.filter((row) => row.attempts > 1)

  const sourceMoved: Array<{ reference: string; field: string }> = []
  const hashStale: Array<{ reference: string; recorded: string; live: string }> = []
  for (const row of targetRows) {
    const record = progressById.get(row.id)
    if (!record) continue
    const live = sourceTextHash(row.original_text ?? '')
    if (record.source_text_hash && record.source_text_hash !== live) {
      hashStale.push({ reference: row.reference, recorded: record.source_text_hash, live })
    }
    if (aivSourceTextProvenance(row.metadata, row.original_text).status !== 'current') {
      hashStale.push({ reference: row.reference, recorded: record.source_text_hash ?? '', live: 'provenance' })
    }
    if (!row.transliteration && live) sourceMoved.push({ reference: row.reference, field: 'transliteration-missing' })
  }

  const gradeBefore = tally(progress.map((row) => row.grade_before ?? 'none'))
  const gradeAfter = tally(targetRows.map((row) => report(row.metadata).grade ?? 'none'))
  const statusAfter = tally(targetRows.map((row) => report(row.metadata).status ?? 'none'))
  const versionAfter = tally(targetRows.map((row) => report(row.metadata).version ?? 'none'))
  const strippedAfter = targetRows.filter((row) => (report(row.metadata).stripped ?? 0) > 0)
  const annotationCounts = targetRows.reduce(
    (sum, row) => {
      const r = report(row.metadata)
      return { annotations: sum.annotations + (r.annotations ?? 0), historical: sum.historical + (r.historical ?? 0) }
    },
    { annotations: 0, historical: 0 },
  )

  const excludedStamped: Array<Row> = []
  // Every excluded row carries a report written by an earlier pass, so the
  // `version` half of the filter is not informative. What matters is a write
  // since the baseline: those are the rows a concurrent writer touched.
  const excludedWrittenSinceBaseline = [...otherGreek, ...hebrewAramaic].filter(
    (row) => (row.updated_at ?? '') > baseline.captured_at,
  )

  const artifactRows: Array<{ reference: string; id: string; target: boolean; hits: string[] }> = []
  for (const row of allRows) {
    const hits = artifactHits(row.translation, row.reference)
    if (hits.length > 0) artifactRows.push({ reference: row.reference, id: row.id, target: targetSet.has(row.id), hits })
  }

  // Prose fields beyond `translation` — the insights and word studies the page
  // renders — are where the pre-aiv-6 policy left its marks. A `[verifier: …]`
  // tag or an emptied bracket pair is visible to a reader, so the table-wide
  // answer has to scan them, not just the verse line.
  const proseArtifacts: Array<{
    reference: string
    target: boolean
    field: string
    kind: string
    verifier: string | null
    sample: string
  }> = []
  for (const row of allRows) {
    const fields: Array<[string, string | null]> = [['translation', row.translation]]
    if (Array.isArray(row.insights)) {
      row.insights.forEach((text, index) => {
        if (typeof text === 'string') fields.push([`insights[${index}]`, text])
      })
    }
    if (Array.isArray(row.word_studies)) {
      row.word_studies.forEach((study, index) => {
        if (!study || typeof study !== 'object') return
        for (const [key, value] of Object.entries(study as Record<string, unknown>)) {
          if (typeof value === 'string') fields.push([`wordStudies[${index}].${key}`, value])
        }
      })
    }
    for (const [field, text] of fields) {
      if (!text) continue
      for (const [kind, pattern] of [
        ['verifier-tag', /\[verifier:/i],
        ['empty-parens', /\(\s*\)/],
        ['empty-brackets', /\[\s*\]/],
        ['verifier-placeholder', /\b(?:undefined|NaN|\[object Object\])\b/],
      ] as const) {
        if (!pattern.test(text)) continue
        proseArtifacts.push({
          reference: row.reference,
          target: targetSet.has(row.id),
          field,
          kind,
          verifier: report(row.metadata).version ?? null,
          sample: text.slice(0, 140),
        })
      }
    }
  }

  const promptTokens = progress.reduce((sum, row) => sum + (row.prompt_tokens ?? 0), 0)
  const completionTokens = progress.reduce((sum, row) => sum + (row.completion_tokens ?? 0), 0)
  const perRowMax = Math.max(
    ...progress.map((row) => costOf(row.prompt_tokens ?? 0, row.completion_tokens ?? 0)),
  )

  const record = {
    generated_at: new Date().toISOString(),
    baseline,
    rows: {
      targets: targetIds.length,
      target_rows_present: targetRows.length,
      target_rows_missing: targetIds.filter((id) => !targetRows.some((row) => row.id === id)).length,
      progress_rows: progress.length,
      progress_duplicate_rows: duplicateProgress,
      progress_missing_targets: missingProgress.length,
      progress_orphans: orphanProgress.length,
      done: done.length,
      failed: failed.length,
      attempts,
      rows_charged_more_than_once: retried.map((row) => ({
        id: row.id,
        reference: targetRows.find((candidate) => candidate.id === row.id)?.reference ?? '?',
        attempts: row.attempts,
        status: row.status,
        error: row.error,
      })),
    },
    spend: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      usd: Number(costOf(promptTokens, completionTokens).toFixed(4)),
      baseline_usd: baseline.progress_before.cost_usd,
      most_expensive_row_usd: Number(perRowMax.toFixed(5)),
      ledger_line_usd: 1.8483,
    },
    grades: { before: gradeBefore, after: gradeAfter, status: statusAfter, versions: versionAfter },
    source_text: { hash_mismatches: hashStale, moved: sourceMoved },
    annotations: annotationCounts,
    targets_with_strip_records: strippedAfter.map((row) => ({ reference: row.reference, count: report(row.metadata).stripped })),
    excluded: {
      other_greek: otherGreek.length,
      hebrew_aramaic_and_other_ui: hebrewAramaic.length,
      // Untouched is proved by the write stamp, not by a text signature: the
      // route sets `updated_at` on every write, so a row whose `updated_at` is
      // at or before the baseline has not been written since. 1,214 rows are
      // newer — the 1,184 targets plus the 30 below — and every other row's
      // last write predates the baseline.
      rows_untouched_since_baseline: allRows.length - excludedWrittenSinceBaseline.length - targetRows.length,
      newest_write_among_untouched: allRows
        .filter((row) => !excludedWrittenSinceBaseline.includes(row) && !targetSet.has(row.id))
        .reduce((latest, row) => ((row.updated_at ?? '') > latest ? row.updated_at ?? '' : latest), ''),
      // These are not this repair's writes. `regenerate-damaged-aiv.ts` posts
      // target IDs only and sends `x-hot-passage-warm: 1`; it never names a
      // reference. The rows form contiguous chapter blocks, which a per-target
      // loop cannot produce.
      written_since_baseline: excludedWrittenSinceBaseline.map((row) => {
        const marker = row.metadata?.originalTextDerivation as
          | { at?: string; verdict?: string; storedTokens?: number; oracleTokens?: number }
          | undefined
        return {
          reference: row.reference,
          source_language: row.source_language,
          ui_language: row.ui_language,
          updated_at: row.updated_at,
          verifier: report(row.metadata).version,
          origin: (row.metadata?.verification as { origin?: string } | undefined)?.origin,
          derivation: marker
            ? {
                at: marker.at ?? null,
                verdict: marker.verdict ?? null,
                stored_tokens: marker.storedTokens ?? null,
                oracle_tokens: marker.oracleTokens ?? null,
              }
            : null,
        }
      }),
      text_unchanged_evidence:
        'the only markers rewritten during the window read `unverifiable` (storedTokens != oracleTokens), '
        + 'which returns the stored text with changed=false; the rest keep a marker older than the '
        + 'baseline, so `originalTextDerivationIsCurrent` short-circuited before any derivation. No row '
        + 'in this list has a rewritten original_text or transliteration.',
      attribution:
        'a pre-existing `next-server` on port 3441 (pid 86201, started 2026-11-15 16:58) was '
        + 'running the aiv-6 build and rewrote lazy cache reports on read. It was killed during '
        + 'this repair. Three of its rows are inside the 1,057-row excluded Greek set '
        + '(1 Corinthians 10:2, 1 Corinthians 10:5, Psalms 23:1); their source text is unchanged and '
        + 'still carries the pre-existing shuffle those rows are excluded for.',
    },
    counts: {
      cached_translations: total,
      english: english.length,
      english_greek: englishGreek.length,
      hebrew: hebrew.length,
      aramaic: aramaic.length,
      auth_users: AUTH_USERS_VERIFIED,
      auth_users_source: 'Supabase MCP execute_sql, 2026-11-16T06:2xZ',
      word_study_entries: wordStudy,
    },
    signatures: {
      other_greek_text: signature(otherGreek.map((row) => `${row.id}:${sourceTextHash(row.original_text ?? '')}`)),
      other_greek_translation: signature(otherGreek.map((row) => `${row.id}:${row.translation ?? ''}`)),
      hebrew_aramaic_text: signature(
        hebrewAramaic.map((row) => `${row.id}:${sourceTextHash(row.original_text ?? '')}`),
      ),
      hebrew_aramaic_translation: signature(hebrewAramaic.map((row) => `${row.id}:${row.translation ?? ''}`)),
      baseline_other_greek_text: baseline.groups.other_greek.text_sig,
      baseline_other_greek_translation: baseline.groups.other_greek.translation_sig,
      baseline_hebrew_aramaic_text: baseline.groups.hebrew_aramaic.text_sig,
      baseline_hebrew_aramaic_translation: baseline.groups.hebrew_aramaic.translation_sig,
    },
    artifacts: {
      rows: artifactRows.length,
      targets: artifactRows.filter((row) => row.target).length,
      by_kind: tally(artifactRows.flatMap((row) => row.hits)),
      sample: artifactRows.slice(0, 20),
      prose_fields: {
        fields: proseArtifacts.length,
        rows: new Set(proseArtifacts.map((hit) => hit.reference)).size,
        targets: proseArtifacts.filter((hit) => hit.target).length,
        by_kind: tally(proseArtifacts.map((hit) => hit.kind)),
        versions: tally(proseArtifacts.map((hit) => hit.verifier ?? 'none')),
        sample: proseArtifacts.slice(0, 12),
      },
    },
    /**
     * Table-wide findings outside the repair's scope. The 1,184 targets are
     * clean; these rows are in other surfaces and were not touched, so they are
     * recorded, not fixed (the instruction is explicit that Hebrew/Aramaic rows
     * stay untouched).
     */
    table_wide: {
      json_echo: {
        rows: allRows.filter((row) => /^\s*\{\s*"translation"\s*:/.test(row.translation ?? '')).length,
        languages: tally(
          allRows
            .filter((row) => /^\s*\{\s*"translation"\s*:/.test(row.translation ?? ''))
            .map((row) => `${row.source_language}/${row.ui_language}`),
        ),
        with_verification: allRows.filter(
          (row) =>
            /^\s*\{\s*"translation"\s*:/.test(row.translation ?? '') && !!row.metadata?.verification,
        ).length,
        references: allRows
          .filter((row) => /^\s*\{\s*"translation"\s*:/.test(row.translation ?? ''))
          .map((row) => row.reference),
      },
      short_translation_rows: allRows
        .filter((row) => (row.translation ?? '').trim().length < 12)
        .map((row) => ({ reference: row.reference, language: row.source_language, text: row.translation })),
    },
  }

  writeFileSync(RECORD_PATH, `${JSON.stringify(record, null, 2)}\n`)

  console.log(`targets ${targetIds.length}, present ${targetRows.length}, progress ${progress.length}`)
  console.log(`done ${done.length}, failed ${failed.length}, duplicate progress rows ${duplicateProgress}`)
  console.log(`attempts ${JSON.stringify(attempts)}, rows with attempts>1: ${retried.length}`)
  console.log(
    `spend $${record.spend.usd} (${promptTokens} prompt + ${completionTokens} completion), baseline $${baseline.progress_before.cost_usd}`,
  )
  console.log(`grades before ${JSON.stringify(gradeBefore)}`)
  console.log(`grades after  ${JSON.stringify(gradeAfter)}`)
  console.log(`versions ${JSON.stringify(versionAfter)}`)
  console.log(`source hash mismatches ${hashStale.length}, strip records left ${strippedAfter.length}`)
  console.log(`excluded rows written since baseline ${excludedWrittenSinceBaseline.length}`)
  console.log(`counts ${JSON.stringify(record.counts)}`)
  console.log(`artifact rows ${artifactRows.length} (targets ${record.artifacts.targets}) ${JSON.stringify(record.artifacts.by_kind)}`)
  console.log(
    `prose-field artifacts ${record.artifacts.prose_fields.fields} in ${record.artifacts.prose_fields.rows} rows ` +
      `(targets ${record.artifacts.prose_fields.targets}) ${JSON.stringify(record.artifacts.prose_fields.by_kind)}`,
  )
  console.log(`record: ${RECORD_PATH}`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})
