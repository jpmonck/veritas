/**
 * Verse-level verification of the neighbouring-verse repair.
 *
 * The repair (`repair-neighbouring-verse-rows.ts`) is a key fix plus two
 * regenerations. It is only complete if, for every reference it touched, the
 * row that now answers that reference (a) stores the source the oracle holds
 * for that English verse and (b) has English that renders that verse rather
 * than its neighbour. This script measures both, read-only, and writes
 * `docs/audits/2026-11-18-neighbouring-verse-verification.json`.
 *
 * For each reference it records:
 *  - `source`: `exact` (stored token sequence equals the oracle at the mapped
 *    storage coordinate), `short`/`long` (a strict subsequence either way),
 *    `mismatch`, or `no-oracle`;
 *  - `gloss`: how much of the verse's own lexicon gloss the English contains;
 *  - `next_gloss`: the same measurement against the following verse, which is
 *    how an over-run English is caught (Exodus 34:6 used to score high here);
 *  - `rows`: how many rows answer the reference in the Hebrew/en/theological
 *    triplet, and whether that is exactly one (zero is only expected for the
 *    superscription, which has no English verse).
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/verify-neighbouring-verse-rows.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { SupabaseClaimOracle } from '../lib/verification/oracle'
import { normalizeBookName } from '../utils/book-helpers'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const TRIAGE = 'docs/audits/2026-11-18-neighbouring-verse-triage.json'
const BEFORE = 'docs/audits/2026-11-18-neighbouring-verse-before.json'
const REGENERATION = 'docs/audits/2026-11-18-neighbouring-verse-regeneration.json'
const OUTPUT = 'docs/audits/2026-11-18-neighbouring-verse-verification.json'
const PAGE = 1000

const STOPWORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'a', 'an', 'that', 'he', 'she', 'it', 'they', 'his', 'her',
  'their', 'for', 'with', 'as', 'is', 'was', 'were', 'are', 'be', 'been', 'by', 'on', 'at',
  'from', 'which', 'who', 'whom', 'this', 'these', 'those', 'but', 'or', 'not', 'all', 'so',
  'then', 'when', 'there', 'now', 'will', 'shall', 'you', 'your', 'we', 'our', 'us', 'i',
  'my', 'me', 'him', 'them', 'its', 'had', 'has', 'have', 'did', 'does', 'do', 'if', 'into',
  'out', 'up', 'down', 'over', 'upon', 'also', 'even', 'after', 'before', 'because', 'than',
  'thee', 'thou', 'thy', 'ye', 'hath', 'unto', 'may', 'let', 'one', 'what', 'like', 'more',
  'such', 'own', 'nor', 'cannot', 'can', 'could', 'would', 'should', 'whoever', 'whatever',
])

interface Row {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string | null
  original_text: string | null
  transliteration: string | null
  translation: string | null
  updated_at: string | null
  metadata: Record<string, unknown> | null
}

function client(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return createClient(url, key, { auth: { persistSession: false } })
}

function folded(text: string | null | undefined): string[] {
  return (text ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => foldOriginalTextToken(token, 'hebrew'))
}

function isSubsequence(left: string[], right: string[]): boolean {
  let index = 0
  for (const token of right) {
    if (token === left[index]) index += 1
    if (index === left.length) return true
  }
  return left.length === 0
}

function wordsOf(text: string | null | undefined): Set<string> {
  if (!text) return new Set()
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2),
  )
}

function glossWords(definition: string): string[] {
  return definition
    .toLowerCase()
    .split(/[,;:.()\[\]/]/)
    .flatMap((chunk) => chunk.split(/\s+/))
    .map((word) => word.replace(/^[^a-z]+|[^a-z]+$/g, ''))
    .filter((word) => word.length > 3 && !STOPWORDS.has(word))
}

function glossCoverage(
  tokens: ReadonlyArray<{ definition?: string | null }>,
  prose: Set<string>,
): number {
  const content = tokens.filter((token) => (token.definition ?? '').length > 0)
  if (content.length === 0) return 0
  let hits = 0
  for (const token of content) {
    const hit = glossWords(token.definition as string).find(
      (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
    )
    if (hit) hits += 1
  }
  return Number((hits / content.length).toFixed(3))
}

/** Every distinct content word the verse's own lexicon glosses use. */
function glossVocabulary(tokens: ReadonlyArray<{ definition?: string | null }>): string[] {
  const words = new Set<string>()
  for (const token of tokens) {
    for (const word of glossWords(token.definition ?? '')) words.add(word)
  }
  return [...words]
}

function glossHits(words: ReadonlyArray<string>, prose: Set<string>): number {
  return words.filter(
    (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
  ).length
}

/**
 * An over-run test that only fires on words *unique* to the neighbour.
 *
 * The first pass compared whole-verse gloss coverage and fired on 13 rows whose
 * source is byte-exact. Eight of them were an artefact: the last verse of a
 * psalm has no next verse, `storedOccurrenceCoordinates` ran past the chapter
 * and the oracle's unmapped fallback returned *the same stored verse* again, so
 * `next_gloss` was identical to `gloss` and `next >= gloss` was true by
 * construction. The other five were ordinary shared vocabulary (`husband`,
 * `vow`; `vowed`, `sin`) in adjacent verses.
 *
 * The discriminative question is whether the English renders any word that the
 * neighbour's glosses use and the verse's own do not. An English that translates
 * its own verse cannot answer the neighbour's distinctive vocabulary; an
 * over-run does so repeatedly. Two distinct hits, and a higher rate than the
 * verse's own distinctive vocabulary, is required — one accidental cognate is
 * not evidence.
 */
function distinctiveOverrun(input: {
  ownTokens: ReadonlyArray<{ definition?: string | null }>
  nextTokens: ReadonlyArray<{ definition?: string | null }> | null
  prose: Set<string>
}): { nextSameAsOwn: boolean; own: number; ownWords: number; next: number; nextWords: number } {
  const ownForms = input.ownTokens.map((token) => (token as { form?: string }).form ?? '').join(' ')
  const nextForms = (input.nextTokens ?? []).map((token) => (token as { form?: string }).form ?? '').join(' ')
  const nextSameAsOwn = ownForms.length > 0 && ownForms === nextForms
  if (!input.nextTokens || nextSameAsOwn) {
    return { nextSameAsOwn, own: 0, ownWords: 0, next: 0, nextWords: 0 }
  }
  const ownVocabulary = glossVocabulary(input.ownTokens)
  const nextVocabulary = glossVocabulary(input.nextTokens)
  const ownOnly = ownVocabulary.filter((word) => !nextVocabulary.includes(word))
  const nextOnly = nextVocabulary.filter((word) => !ownVocabulary.includes(word))
  return {
    nextSameAsOwn,
    own: glossHits(ownOnly, input.prose),
    ownWords: ownOnly.length,
    next: glossHits(nextOnly, input.prose),
    nextWords: nextOnly.length,
  }
}

async function allRows(supabase: SupabaseClient): Promise<Row[]> {
  const rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,' +
          'original_text,transliteration,translation,updated_at,metadata',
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
  const triage = JSON.parse(readFileSync(TRIAGE, 'utf8')) as {
    plan: Array<{ id: string; reference: string; action: string; target: string | null }>
    assignments: Array<{ id: string; reference: string; action: string; target: string | null }>
  }
  const before = JSON.parse(readFileSync(BEFORE, 'utf8')) as {
    deletes: Array<{ id: string; reference: string; home: string | null }>
    moves: Array<{ id: string; from: string; to: string }>
  }

  const supabase = client()
  const rows = await allRows(supabase)
  const oracle = new SupabaseClaimOracle(supabase, { verse: 512 })
  const byReference = new Map<string, Row[]>()
  for (const row of rows) {
    if (
      row.source_language !== 'hebrew' ||
      row.ui_language !== 'en' ||
      row.translation_style !== 'theological'
    ) {
      continue
    }
    const bucket = byReference.get(row.reference) ?? []
    bucket.push(row)
    byReference.set(row.reference, bucket)
  }

  const checked: Array<Record<string, unknown>> = []
  const failures: Array<{ reference: string; why: string }> = []
  const empty: Array<{ reference: string; action: string }> = []
  const warnings: Array<{ reference: string; why: string }> = []

  for (const entry of triage.plan) {
    const reference = entry.reference
    const map = /^(.+) (\d+):(\d+)$/.exec(reference)
    if (!map) continue
    const book = map[1]
    const chapter = Number(map[2])
    const verse = Number(map[3])
    const tripletRows = byReference.get(reference) ?? []
    const superscription = entry.action === 'delete-superscription'
    const stored = storedOccurrenceCoordinates(normalizeBookName(book), chapter, verse, 'hebrew')
    const mapped = !stored.unresolved && !stored.partial
    const evidence = mapped ? await oracle.verse(book, chapter, verse, 'hebrew') : null
    const wanted = evidence ? evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew')) : []
    const nextEvidence = await oracle.verse(book, chapter, verse + 1, 'hebrew')

    if (superscription) {
      if (tripletRows.length > 0) {
        failures.push({ reference, why: 'superscription still has a cached row' })
      }
      checked.push({
        reference,
        kind: 'superscription',
        action: entry.action,
        rows: tripletRows.length,
        display: null,
      })
      continue
    }

    if (tripletRows.length === 0) {
      // Not a corruption: the deleted row carried the neighbour's verse and
      // this reference's own verse was never cached. The page generates it on
      // first read. Counted separately so "empty" is never read as "wrong".
      empty.push({ reference, action: entry.action })
      checked.push({
        reference,
        kind: 'target',
        action: entry.action,
        rows: 0,
        display: null,
      })
      continue
    }
    if (tripletRows.length !== 1) {
      failures.push({
        reference,
        why: `${tripletRows.length} rows answer this reference`,
      })
      checked.push({
        reference,
        kind: 'target',
        action: entry.action,
        rows: tripletRows.length,
        display: null,
      })
      continue
    }

    const row = tripletRows[0]
    const storedTokens = folded(row.original_text)
    let source: string
    if (!evidence || wanted.length === 0) source = 'no-oracle'
    else if (storedTokens.join(' ') === wanted.join(' ')) source = 'exact'
    else if (isSubsequence(storedTokens, wanted)) source = 'short'
    else if (isSubsequence(wanted, storedTokens)) source = 'long'
    else source = 'mismatch'
    if (source !== 'exact') failures.push({ reference, why: `source ${source}` })

    const prose = wordsOf(row.translation)
    const gloss = evidence ? glossCoverage(evidence.tokens, prose) : 0
    const nextGloss = nextEvidence ? glossCoverage(nextEvidence.tokens, prose) : 0
    const distinctive = evidence
      ? distinctiveOverrun({ ownTokens: evidence.tokens, nextTokens: nextEvidence?.tokens ?? null, prose })
      : { nextSameAsOwn: false, own: 0, ownWords: 0, next: 0, nextWords: 0 }
    const overrun =
      distinctive.nextWords > 0 &&
      distinctive.next >= 2 &&
      distinctive.next / distinctive.nextWords > distinctive.own / Math.max(distinctive.ownWords, 1)
    if (overrun) {
      failures.push({
        reference,
        why:
          `English renders ${distinctive.next}/${distinctive.nextWords} words unique to the next verse ` +
          `vs ${distinctive.own}/${distinctive.ownWords} of its own`,
      })
    }
    if (gloss < 0.34) {
      // A warning, not a failure: the gloss metric averages over every content
      // word in long BDB definitions, so a short legal verse of three-letter
      // words (Deuteronomy 23:22: "vow", "sin") scores 0 while reading exactly
      // right. The distinctive test above is the one that can convict.
      warnings.push({ reference, why: `English glosses only ${gloss} of its own verse` })
    }

    checked.push({
      reference,
      kind: 'target',
      action: entry.action,
      source,
      stored_tokens: storedTokens.length,
      oracle_tokens: wanted.length,
      gloss,
      next_gloss: nextGloss,
      next_same_as_own: distinctive.nextSameAsOwn,
      distinctive_own_hits: distinctive.own,
      distinctive_own_words: distinctive.ownWords,
      distinctive_next_hits: distinctive.next,
      distinctive_next_words: distinctive.nextWords,
      overrun,
      rows: tripletRows.length,
      id: row.id,
      translation: row.translation,
      updated_at: row.updated_at,
    })
  }

  // Every reference the repair moved a row onto is checked the same way, even
  // when it is not one of the audited 293 (the chained rows the audit's window
  // did not include).
  const targetReferences = new Set(triage.plan.map((row) => row.reference))
  const extraMoves = before.moves.filter((move) => !targetReferences.has(move.to))
  const extraChecked: Array<Record<string, unknown>> = []
  for (const move of extraMoves) {
    const rowsAtTarget = byReference.get(move.to) ?? []
    const map = /^(.+) (\d+):(\d+)$/.exec(move.to)
    if (!map) continue
    const evidence = await oracle.verse(map[1], Number(map[2]), Number(map[3]), 'hebrew')
    const wanted = evidence ? evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew')) : []
    const row = rowsAtTarget[0]
    const storedTokens = folded(row?.original_text)
    const source =
      !evidence || wanted.length === 0
        ? 'no-oracle'
        : storedTokens.join(' ') === wanted.join(' ')
          ? 'exact'
          : isSubsequence(storedTokens, wanted)
            ? 'short'
            : isSubsequence(wanted, storedTokens)
              ? 'long'
              : 'mismatch'
    if (source !== 'exact') failures.push({ reference: move.to, why: `chained move source ${source}` })
    extraChecked.push({
      reference: move.to,
      kind: 'chained',
      from: move.from,
      source,
      rows: rowsAtTarget.length,
      id: row?.id ?? null,
      translation: row?.translation ?? null,
    })
  }

  // Every regenerated row: source re-derived from the oracle, English read
  // against the verse (not the neighbour), and provenance current.
  const regeneration = JSON.parse(readFileSync(REGENERATION, 'utf8')) as {
    rows: Array<{ id: string; reference: string }>
  }
  const byId = new Map(rows.map((row) => [row.id, row]))
  const regenerated: Array<Record<string, unknown>> = []
  for (const entry of regeneration.rows) {
    const row = byId.get(entry.id)
    const map = /^(.+) (\d+):(\d+)$/.exec(entry.reference)
    if (!row || !map) {
      failures.push({ reference: entry.reference, why: 'regenerated row is missing from the table' })
      continue
    }
    const book = map[1]
    const chapter = Number(map[2])
    const verse = Number(map[3])
    const evidence = await oracle.verse(book, chapter, verse, 'hebrew')
    const nextEvidence = await oracle.verse(book, chapter, verse + 1, 'hebrew')
    const wanted = evidence ? evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew')) : []
    const storedTokens = folded(row.original_text)
    const source =
      wanted.length === 0 ? 'no-oracle' : storedTokens.join(' ') === wanted.join(' ') ? 'exact' : 'mismatch'
    if (source !== 'exact') failures.push({ reference: entry.reference, why: `regenerated source ${source}` })
    const prose = wordsOf(row.translation)
    const distinctive = evidence
      ? distinctiveOverrun({ ownTokens: evidence.tokens, nextTokens: nextEvidence?.tokens ?? null, prose })
      : { nextSameAsOwn: false, own: 0, ownWords: 0, next: 0, nextWords: 0 }
    const overrun =
      distinctive.nextWords > 0 &&
      distinctive.next >= 2 &&
      distinctive.next / distinctive.nextWords > distinctive.own / Math.max(distinctive.ownWords, 1)
    if (overrun) failures.push({ reference: entry.reference, why: 'regenerated English runs into the next verse' })
    const metadata = (row.metadata ?? {}) as Record<string, unknown>
    const report = (metadata.verification ?? {}) as { origin?: string }
    const provenance = {
      source_text_hash: typeof metadata.sourceTextHash === 'string',
      prompt_version: typeof metadata.promptVersion === 'string',
      report_origin: report.origin ?? null,
      needs_regeneration_cleared: metadata.needsRegeneration !== true,
    }
    if (!provenance.source_text_hash) failures.push({ reference: entry.reference, why: 'regenerated row has no sourceTextHash' })
    if (provenance.report_origin !== 'generated')
      failures.push({ reference: entry.reference, why: `regenerated report origin is ${provenance.report_origin}` })
    if (!provenance.needs_regeneration_cleared)
      failures.push({ reference: entry.reference, why: 'regenerated row still carries needsRegeneration' })
    regenerated.push({
      reference: entry.reference,
      id: entry.id,
      source,
      stored_tokens: storedTokens.length,
      oracle_tokens: wanted.length,
      next_same_as_own: distinctive.nextSameAsOwn,
      distinctive_own_hits: distinctive.own,
      distinctive_own_words: distinctive.ownWords,
      distinctive_next_hits: distinctive.next,
      distinctive_next_words: distinctive.nextWords,
      overrun,
      provenance,
      translation: row.translation,
      updated_at: row.updated_at,
    })
  }

  // Every delete is gone, and its home still carries the verse.
  const deletedGone = before.deletes.filter((deletion) => rows.some((row) => row.id === deletion.id))
  const homes = new Map<string, { references: number; withRow: number }>()
  for (const deletion of before.deletes) {
    if (!deletion.home) continue
    const entry = homes.get(deletion.home) ?? { references: 0, withRow: 0 }
    entry.references += 1
    if ((byReference.get(deletion.home) ?? []).length > 0) entry.withRow += 1
    homes.set(deletion.home, entry)
  }
  const homesWithoutRow = [...homes.entries()].filter(([, entry]) => entry.withRow === 0)

  const report = {
    generated_at: new Date().toISOString(),
    rows_in_table: rows.length,
    audited_references: triage.plan.length,
    checked: checked.length,
    chained_moves_checked: extraChecked.length,
    failures: failures.length,
    failure_list: failures,
    empty_references: empty.length,
    empty,
    warnings: warnings.length,
    warning_list: warnings,
    deletes: {
      planned: before.deletes.length,
      still_present: deletedGone.length,
      still_present_ids: deletedGone.map((deletion) => deletion.id),
      distinct_homes: homes.size,
      homes_without_a_row_now: homesWithoutRow.length,
      homes_without_a_row: homesWithoutRow,
    },
    chained: extraChecked,
    regenerated,
    references: checked,
  }
  writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`)

  const counts: Record<string, number> = {}
  for (const entry of checked) {
    const key = String(entry.source ?? entry.kind)
    counts[key] = (counts[key] ?? 0) + 1
  }
  console.log(`audited references: ${checked.length}; sources ${JSON.stringify(counts)}`)
  console.log(`chained moves checked: ${extraChecked.length}`)
  console.log(`deletes still present: ${deletedGone.length}; homes without a row: ${homesWithoutRow.length}`)
  console.log(`empty references (cache miss, not corruption): ${empty.length}`)
  console.log(`warnings: ${warnings.length}`)
  console.log(`failures: ${failures.length}`)
  if (failures.length) console.log(failures.slice(0, 20))
  console.log(`report: ${OUTPUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
