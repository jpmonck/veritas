/**
 * Fill the references the neighbouring-verse repair emptied, from rows the
 * cache already holds under a key no English page can ask for.
 *
 * After the repair, a reference whose only row carried its neighbour's verse
 * has no row at all: its own verse was never cached. For most of those the
 * content exists nowhere and the page will generate it on first read. For a
 * few, the same token sequence is cached under a *stored* (MT) coordinate that
 * is not an English verse — `Micah 4:14` carries English Micah 5:1's Hebrew,
 * `Jonah 2:11` carries Jonah 2:10's, and so on. English has no such verse, so
 * nothing can read those keys; relabelling the row onto the reference it
 * actually renders is a $0 repair and removes an unreachable duplicate.
 *
 * Safety:
 *  - a candidate is only used when its own reference is **unreachable**, proven
 *    by mapping every stored verse of that book/chapter through
 *    `hebrewToEnglishVerse` and checking the reference is not in the result. A
 *    reachable duplicate (Psalm 60:12 for Psalm 108:13, 2 Samuel 22:9 for
 *    Psalm 18:8 — the parallel psalms) is never touched;
 *  - the target must be empty in the Hebrew/en/theological triplet, and the
 *    candidate's folded token sequence must equal the target's oracle sequence
 *    exactly;
 *  - writes are one row each, guarded by id + old reference + old
 *    `original_text`, and only `reference`, `original_text` and
 *    `transliteration` are in the payload.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/fill-unreachable-verse-keys.ts [--apply]
 */
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { hebrewToEnglishVerse } from '../lib/bible/hebrew-versification'
import { foldOriginalTextToken, rederiveOriginalText } from '../lib/verification/original-text'
import { SupabaseClaimOracle } from '../lib/verification/oracle'
import { getAllPossibleBookNames, normalizeBookName } from '../utils/book-helpers'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const VERIFICATION = 'docs/audits/2026-11-18-neighbouring-verse-verification.json'
const OUTPUT = 'docs/audits/2026-11-18-neighbouring-verse-unreachable-fill.json'
const PAGE = 1000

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

async function cachedRows(supabase: SupabaseClient): Promise<Row[]> {
  const rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation',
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

/** Every reference an English page can ask for, from the stored verse list. */
async function reachableReferences(supabase: SupabaseClient): Promise<Set<string>> {
  const coordinates = new Map<string, { book: string; chapter: number; verse: number }>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select('book,chapter,verse')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    const batch = (data ?? []) as Array<{ book: string; chapter: number; verse: number }>
    for (const row of batch) {
      const key = `${row.book}\u001f${row.chapter}\u001f${row.verse}`
      if (!coordinates.has(key)) coordinates.set(key, row)
    }
    if (batch.length < PAGE) break
  }
  const reachable = new Set<string>()
  for (const coordinate of coordinates.values()) {
    const canonical = normalizeBookName(coordinate.book)
    const mapped = hebrewToEnglishVerse(canonical, coordinate.chapter, coordinate.verse)
    if (mapped.superscription) continue
    for (const spelling of getAllPossibleBookNames(coordinate.book)) {
      reachable.add(`${spelling} ${mapped.chapter}:${mapped.verse}`)
    }
    for (const spelling of getAllPossibleBookNames(canonical)) {
      reachable.add(`${spelling} ${mapped.chapter}:${mapped.verse}`)
    }
  }
  return reachable
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply')
  const verification = JSON.parse(readFileSync(VERIFICATION, 'utf8')) as {
    references: Array<{ reference: string; rows: number }>
  }
  const empty = verification.references.filter((entry) => entry.rows === 0)
  const supabase = client()
  const rows = await cachedRows(supabase)
  const triplet = rows.filter(
    (row) => row.source_language === 'hebrew' && row.ui_language === 'en' && row.translation_style === 'theological',
  )
  const bySignature = new Map<string, Row[]>()
  for (const row of triplet) {
    const signature = folded(row.original_text).join('\u001f')
    if (!signature) continue
    const bucket = bySignature.get(signature) ?? []
    bucket.push(row)
    bySignature.set(signature, bucket)
  }
  const reachable = await reachableReferences(supabase)
  const oracle = new SupabaseClaimOracle(supabase, { verse: 512 })
  const occupied = new Set(triplet.map((row) => row.reference))

  const plan: Array<{
    target: string
    id: string
    from: string
    reason: string
    translation: string | null
  }> = []
  const skipped: Array<{ target: string; why: string }> = []

  for (const entry of empty) {
    const match = /^(.+) (\d+):(\d+)$/.exec(entry.reference)
    if (!match) continue
    const [, book, chapter, verse] = match
    if (occupied.has(entry.reference)) continue
    const evidence = await oracle.verse(book, Number(chapter), Number(verse), 'hebrew')
    if (!evidence) {
      skipped.push({ target: entry.reference, why: 'no oracle evidence' })
      continue
    }
    const signature = evidence.tokens.map((token) => foldOriginalTextToken(token.form, 'hebrew')).join('\u001f')
    // The candidate's own key is *in* `occupied` by definition — it is the row
    // being considered. Filtering on that set rejected every candidate and the
    // first dry run reported 0 recoverable out of 205 empty references. The
    // only property that matters is that no English page can ask for the
    // candidate's key; `reachable` is the set that proves it.
    const candidates = (bySignature.get(signature) ?? []).filter(
      (candidate) => !reachable.has(candidate.reference),
    )
    if (candidates.length === 0) {
      skipped.push({ target: entry.reference, why: 'no unreachable-key copy of the verse' })
      continue
    }
    const chosen = candidates[0]
    plan.push({
      target: entry.reference,
      id: chosen.id,
      from: chosen.reference,
      reason: `${chosen.reference} is not an English verse; its token sequence is exactly ${entry.reference}'s oracle`,
      translation: chosen.translation,
    })
  }

  console.log(`empty references: ${empty.length}; recoverable: ${plan.length}; skipped: ${skipped.length}`)
  for (const step of plan) console.log(`  ${step.from} -> ${step.target}  ${String(step.translation).slice(0, 60)}`)

  if (!apply) {
    writeFileSync(OUTPUT, `${JSON.stringify({ dry_run: true, plan, skipped }, null, 2)}\n`)
    console.log(`dry run: ${OUTPUT}`)
    return
  }

  const applied: string[] = []
  for (const step of plan) {
    const row = triplet.find((candidate) => candidate.id === step.id) as Row
    const match = /^(.+) (\d+):(\d+)$/.exec(step.target)
    if (!match) continue
    const evidence = await oracle.verse(match[1], Number(match[2]), Number(match[3]), 'hebrew')
    const reconciliation = rederiveOriginalText({
      storedText: row.original_text,
      storedTransliteration: row.transliteration,
      evidence,
      language: 'hebrew',
    })
    const { data, error } = await supabase
      .from('cached_translations')
      .update({
        reference: step.target,
        original_text: reconciliation.originalText,
        transliteration: reconciliation.transliteration,
      })
      .eq('id', step.id)
      .eq('reference', step.from)
      .eq('original_text', row.original_text ?? '')
      .select('id')
    if (error) throw new Error(`fill ${step.from} -> ${step.target}: ${error.message}`)
    if ((data ?? []).length !== 1) {
      throw new Error(`fill ${step.from} -> ${step.target}: matched ${(data ?? []).length} rows`)
    }
    applied.push(step.id)
  }
  writeFileSync(OUTPUT, `${JSON.stringify({ dry_run: false, applied: plan, skipped }, null, 2)}\n`)
  console.log(`relabelled ${applied.length} rows; ${OUTPUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
