/**
 * Post-run proof for the 515 cross-verse regenerations.
 *
 * Checks, per target id:
 *   1. `original_text` and `transliteration` are byte-identical to the repaired
 *      values in `2026-11-16-greek-foreign-source-backup.json` (`derived_*`);
 *   2. `metadata.sourceTextHash` is the hash of that text and
 *      `metadata.promptVersion` is the current AIV prompt;
 *   3. the stored verification report is a current, generated `aiv-10` report;
 *   4. the prose changed from the recorded before-hash;
 *   5. the Greek surface forms in `word_studies` now match the repaired text
 *      and not the foreign text (the fingerprint that identified the damage).
 *
 * Read-only. Prints the grade distribution and exits non-zero if any check
 * fails for a row marked `done`.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/verify-crossverse-translations.ts
 */
import { readFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { AIV_PROMPT_VERSION } from '../lib/aiv/prompt'
import { aivSourceTextProvenance, sourceTextHash } from '../lib/aiv/source-text'
import { reportIsCurrent, VERIFIER_VERSION } from '../lib/verification'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const ARTIFACT = 'docs/audits/2026-11-16-crossverse-translation-targets.json'
const BACKUP = 'docs/audits/2026-11-16-greek-foreign-source-backup.json'
const DIAGNOSIS = 'docs/audits/2026-11-16-greek-foreign-tokens-diagnosis.json'
const PROGRESS_TABLE = '_aiv_xverse_progress'

function foldGreek(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[^α-ω]/g, '')
}

function greekTokens(text: string): string[] {
  return text
    .split(/[\s,.·;:!?()«»“”"'’—–⸀⸁⸂⸃⸄⸅¶]+/)
    .map(foldGreek)
    .filter(Boolean)
}

function wordStudyTokens(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const word = (entry as { word?: unknown }).word
    if (typeof word !== 'string') continue
    const folded = foldGreek(word)
    if (folded) out.push(folded)
  }
  return out
}

function greekRecall(needles: ReadonlyArray<string>, haystack: ReadonlyArray<string>): number {
  if (needles.length === 0) return 0
  const set = new Set(haystack)
  let hit = 0
  for (const needle of needles) {
    if (set.has(needle)) {
      hit += 1
      continue
    }
    if (
      haystack.some(
        (token) =>
          (needle.length >= 5 && token.startsWith(needle.slice(0, 5))) ||
          (token.length >= 5 && needle.startsWith(token.slice(0, 5))),
      )
    ) {
      hit += 1
    }
  }
  return hit / needles.length
}

function gradeOf(metadata: unknown): string {
  const verification = (metadata as { verification?: unknown } | null)?.verification
  const grade = (verification as { ledger?: { grade?: unknown } } | null)?.ledger?.grade
  return typeof grade === 'string' ? grade : 'none'
}

interface LiveRow {
  id: string
  reference: string
  original_text: string | null
  transliteration: string | null
  translation: string
  word_studies: unknown
  metadata: Record<string, unknown> | null
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

async function main(): Promise<void> {
  const artifact = JSON.parse(readFileSync(ARTIFACT, 'utf8')) as { ids: string[] }
  const backup = JSON.parse(readFileSync(BACKUP, 'utf8')) as {
    rows: Array<{ id: string; derived_text: string; derived_transliteration: string }>
  }
  const diagnosis = JSON.parse(readFileSync(DIAGNOSIS, 'utf8')) as {
    rows: Array<{ id: string; stored: string; reference: string }>
  }
  const backupById = new Map(backup.rows.map((row) => [row.id, row]))
  const foreignById = new Map(diagnosis.rows.map((row) => [row.id, row.stored]))
  const { url, key } = credentials()
  const client = createClient(url, key, { auth: { persistSession: false } })

  const rows: LiveRow[] = []
  for (let index = 0; index < artifact.ids.length; index += 100) {
    const batch = artifact.ids.slice(index, index + 100)
    const { data, error } = await client
      .from('cached_translations')
      .select('id,reference,original_text,transliteration,translation,word_studies,metadata')
      .in('id', batch)
    if (error) throw new Error(`live rows: ${error.message}`)
    rows.push(...((data ?? []) as LiveRow[]))
  }
  if (rows.length !== artifact.ids.length) {
    throw new Error(`expected ${artifact.ids.length} rows, fetched ${rows.length}`)
  }

  const progress = new Map<
    string,
    { status: string; before_translation_sha256: string; grade_before: string | null }
  >()
  for (let from = 0; ; from += 1_000) {
    const { data, error } = await client
      .from(PROGRESS_TABLE)
      .select('id,status,before_translation_sha256,grade_before')
      .order('id', { ascending: true })
      .range(from, from + 999)
    if (error) throw new Error(`progress: ${error.message}`)
    const batch = (data ?? []) as Array<{
      id: string
      status: string
      before_translation_sha256: string
      grade_before: string | null
    }>
    for (const row of batch) progress.set(row.id, row)
    if (batch.length < 1_000) break
  }

  const problems: string[] = []
  const grades: Record<string, number> = {}
  let sourceIdentical = 0
  let transliterationIdentical = 0
  let provenanceCurrent = 0
  let reportCurrent = 0
  let proseChanged = 0
  let fingerprintCorrect = 0
  let done = 0
  let failed = 0

  for (const row of rows) {
    const entry = progress.get(row.id)
    const original = backupById.get(row.id)
    const foreign = foreignById.get(row.id) ?? ''
    const isDone = entry?.status === 'done'
    if (isDone) done += 1
    else failed += 1

    const grade = gradeOf(row.metadata)
    grades[grade] = (grades[grade] ?? 0) + 1

    // Source identity is a hard requirement for every target, regenerated or
    // not: the repair must survive whatever else this job did.
    if ((row.original_text ?? '') === (original?.derived_text ?? '\u0000')) sourceIdentical += 1
    else problems.push(`${row.reference}: original_text is not the repaired text`)
    if ((row.transliteration ?? '') === (original?.derived_transliteration ?? '\u0000')) {
      transliterationIdentical += 1
    } else {
      problems.push(`${row.reference}: transliteration is not the repaired value`)
    }

    if (!isDone) continue

    const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
    const metadata = row.metadata as Record<string, unknown> | null
    if (provenance.status === 'current' && metadata?.promptVersion === AIV_PROMPT_VERSION) {
      provenanceCurrent += 1
    } else {
      problems.push(
        `${row.reference}: provenance ${provenance.status}, promptVersion ${String(metadata?.promptVersion)}`,
      )
    }

    const report = metadata?.verification
    if (
      reportIsCurrent(report) &&
      (report as { origin?: string }).origin === 'generated' &&
      (report as { verifierVersion?: string }).verifierVersion === VERIFIER_VERSION
    ) {
      reportCurrent += 1
    } else {
      problems.push(`${row.reference}: verification report is not current ${VERIFIER_VERSION}`)
    }

    const beforeHash = entry?.before_translation_sha256
    if (beforeHash && sourceTextHash(row.translation) !== beforeHash) proseChanged += 1
    else problems.push(`${row.reference}: prose did not change`)

    const studies = wordStudyTokens(row.word_studies)
    const own = greekRecall(studies, greekTokens(original?.derived_text ?? ''))
    const foreignScore = greekRecall(studies, greekTokens(foreign))
    if (studies.length === 0 || own >= foreignScore) fingerprintCorrect += 1
    else problems.push(
      `${row.reference}: word_studies still fingerprints the foreign text (own ${own.toFixed(2)} vs foreign ${foreignScore.toFixed(2)})`,
    )
  }

  const beforeGrades: Record<string, number> = {}
  for (const entry of progress.values()) {
    const grade = entry.grade_before ?? 'none'
    beforeGrades[grade] = (beforeGrades[grade] ?? 0) + 1
  }
  const sortKeys = (value: Record<string, number>): Record<string, number> =>
    Object.fromEntries(Object.entries(value).sort((left, right) => right[1] - left[1]))

  console.log(`targets: ${rows.length}`)
  console.log(`done:    ${done}, failed: ${failed}`)
  console.log('')
  console.log('grade before:', JSON.stringify(sortKeys(beforeGrades)))
  console.log('grade after: ', JSON.stringify(sortKeys(grades)))
  console.log('')
  console.log(`original_text matches the repair:   ${sourceIdentical}/${rows.length}`)
  console.log(`transliteration matches the repair: ${transliterationIdentical}/${rows.length}`)
  console.log(`sourceTextHash + promptVersion current: ${provenanceCurrent}/${done} done`)
  console.log(`verification report ${VERIFIER_VERSION} generated: ${reportCurrent}/${done} done`)
  console.log(`prose changed from the before-hash: ${proseChanged}/${done} done`)
  console.log(`word_studies fingerprints repaired Greek: ${fingerprintCorrect}/${done} done`)
  console.log('')
  if (problems.length === 0) {
    console.log('OK: every done row passes every check')
  } else {
    console.log(`PROBLEMS (${problems.length}):`)
    for (const problem of problems.slice(0, 40)) console.log(`  ${problem}`)
    if (problems.length > 40) console.log(`  ... ${problems.length - 40} more`)
  }

  // The one row the provider never produced a parseable response for.
  const notCurrent = rows.filter((row) => !isCurrentRow(row))
  if (notCurrent.length > 0) {
    console.log('')
    console.log(`rows not current: ${notCurrent.length}`)
    for (const row of notCurrent) console.log(`  ${row.reference} (${row.id})`)
  }

  const mustFail = problems.length > 0
  if (mustFail) process.exitCode = 1
}

function isCurrentRow(row: LiveRow): boolean {
  const provenance = aivSourceTextProvenance(row.metadata, row.original_text)
  const metadata = row.metadata as Record<string, unknown> | null
  return (
    provenance.status === 'current' &&
    metadata?.promptVersion === AIV_PROMPT_VERSION &&
    reportIsCurrent(metadata?.verification)
  )
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
