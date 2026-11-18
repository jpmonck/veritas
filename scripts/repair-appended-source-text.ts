/**
 * Repair the stored source text that `audit-appended-source-text.ts` proved
 * carries material its own verse does not have.
 *
 * Input is `docs/audits/2026-11-18-appended-source-text-triage.json`. Targets
 * are the rows whose verdict is `duplicated` or `foreign`: the stored token
 * sequence is not a subsequence of the verse's oracle sequence and is not
 * another verse's sequence either. Genesis 1:1 was the reader-visible case
 * (`אֱלֹהִים אֱלֹהִים` appended, "—the LORD God" in the English); it was
 * regenerated before this pass and is not in the target list.
 *
 * For each target this script
 *
 *   1. re-reads the row and refuses to write if `original_text` or
 *      `transliteration` moved since the audit (a concurrent regeneration must
 *      not be overwritten);
 *   2. re-reads the oracle for that reference and refuses to write unless the
 *      token list is a complete 1..N run and its joined forms equal the text the
 *      audit compared against;
 *   3. writes **only** `original_text` and `transliteration`, computed exactly
 *      as the read path computes them (`lib/verification/original-text.ts`
 *      `rederiveOriginalText`): the oracle's forms joined by spaces, and the
 *      oracle tokens' own lexicon transliterations joined by spaces, with the
 *      library transliterator as the fallback when a token has none. No model
 *      call, no cost. `metadata` is never part of the payload, so no key can be
 *      dropped (the read-modify-write that lost keys on 2026-11-17 cannot
 *      happen here).
 *   4. proves the blast radius: a digest over identity + `original_text,
 *      transliteration, translation, insights, word_studies`, a digest over
 *      metadata, and the row count, before and after. Prose may move only for
 *      the target ids; metadata and the row count must not move at all.
 *
 * `needsRegeneration` is deliberately not set. Every target's English was read
 * against its verse and is a faithful rendering of that verse; the surplus
 * tokens' transliterations and glosses do not appear in it (the audit records
 * that evidence per row). Fixing a source field the English did not follow does
 * not invalidate the English. The one exception is Exodus 34:6, whose English
 * runs on into Exodus 34:7; it is flagged for regeneration separately, by an
 * in-database jsonb merge, because the remedy there is new prose, not a column
 * rewrite.
 *
 * Default is a dry run that prints the plan and the before-digests. `--apply`
 * writes. Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-appended-source-text.ts [--apply]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'

import { combineDigests, diffSnapshots, snapshotRows, type DigestRow, type SnapshotDiff } from './lib/cached-prose-digest'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { getAllPossibleBookNames, normalizeBookName } from '../utils/book-helpers'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const AUDIT_PATH = 'docs/audits/2026-11-18-appended-source-text-triage.json'
const PROOF_PATH = 'docs/audits/2026-11-18-appended-source-text-repair.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 120_000

type Language = 'greek' | 'hebrew' | 'aramaic'

interface AuditRow {
  id: string
  reference: string
  source_language: string
  verdict: string
  storedText: string
  oracleText: string
  transliteration: string | null
  translation: string | null
  storedTokens: number
  oracleTokens: number
  surplus: Array<{ form: string; strongs: string | null; transliteration: string }>
  englishSignal: {
    transliterationInEnglish: string[]
    glossInEnglish: string[]
    divineNamesInEnglish: string[]
  }
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  position?: number | null
  form: string | null
  strongs_number?: string | null
  hebrew_word_id?: string | null
}

interface StoredToken {
  form: string
  strongs: string | null
  transliteration: string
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

async function allRows(supabase: ReturnType<typeof client>): Promise<DigestRow[]> {
  const rows: DigestRow[] = []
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
    const batch = (data ?? []) as unknown as DigestRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

function originalLanguage(value: string): Language | null {
  if (value === 'greek' || value === 'hebrew' || value === 'aramaic') return value
  return null
}

/** Canon order for reporting only: the audit's targets are already ordered. */
function coordLabel(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

async function oracleTokens(
  supabase: ReturnType<typeof client>,
  language: Language,
  bookName: string,
  chapter: number,
  verse: number,
): Promise<StoredToken[]> {
  const aliases = [...getAllPossibleBookNames(normalizeBookName(bookName))]
  const table = language === 'greek' ? 'greek_occurrences' : language === 'aramaic' ? 'aramaic_occurrences' : 'hebrew_occurrences'
  const select =
    language === 'greek'
      ? 'book,chapter,verse,position,form,strongs_number'
      : language === 'aramaic'
        ? 'book,chapter,verse,word_index,form,strongs_number'
        : 'book,chapter,verse,word_index,form,hebrew_word_id'

  const fetchRows = async (from: string, fromSelect: string): Promise<OccurrenceRow[]> => {
    let query = supabase
      .from(from)
      .select(fromSelect)
      .in('book', aliases)
      .eq('chapter', chapter)
      .eq('verse', verse)
      .not('word_index', 'is', null)
      .order('word_index', { ascending: true })
    if (language === 'greek') {
      query = supabase
        .from(from)
        .select(fromSelect)
        .in('book', aliases)
        .eq('chapter', chapter)
        .eq('verse', verse)
        .or('text_base.eq.na,text_base.is.null')
        .order('position', { ascending: true })
    }
    const { data, error } = await query
    if (error) throw new Error(`${from} ${coordLabel(bookName, chapter, verse)}: ${error.message}`)
    return (data ?? []) as unknown as OccurrenceRow[]
  }

  const rows = await fetchRows(table, select)
  if (language === 'aramaic') {
    // The route's Aramaic union: the Aramaic table first, the Hebrew backfill
    // only where the Aramaic table has no row at that position.
    const backfill = await fetchRows(
      'hebrew_occurrences',
      'book,chapter,verse,word_index,form,hebrew_word_id',
    )
    for (const row of backfill) {
      if (row.word_index !== null && rows.some((item) => item.word_index === row.word_index)) continue
      rows.push(row)
    }
  }

  const ordered = [...rows].sort(
    (left, right) => (left.word_index ?? left.position ?? 0) - (right.word_index ?? right.position ?? 0),
  )
  const positions = ordered.map((row) => row.word_index ?? row.position)
  const numeric = positions.filter((value): value is number => typeof value === 'number')
  const complete =
    numeric.length === ordered.length &&
    new Set(numeric).size === numeric.length &&
    numeric.includes(1) &&
    Math.max(...numeric) === numeric.length
  if (!complete) {
    throw new Error(
      `${coordLabel(bookName, chapter, verse)}: oracle positions are not a contiguous 1..N run ` +
        `(${ordered.length} rows); refusing to derive a text from a partial list`,
    )
  }

  const hebrewIds = ordered
    .map((row) => row.hebrew_word_id)
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
  const hebrewTransliterations = new Map<string, string>()
  if (language === 'hebrew' && hebrewIds.length > 0) {
    const { data, error } = await supabase
      .from('hebrew_words')
      .select('id,transliteration')
      .in('id', hebrewIds)
    if (error) throw new Error(`hebrew_words: ${error.message}`)
    for (const word of (data ?? []) as Array<{ id: string; transliteration: string | null }>) {
      if (word.transliteration) hebrewTransliterations.set(word.id, word.transliteration.trim())
    }
  }

  const numbers = ordered
    .map((row) => row.strongs_number?.trim())
    .filter((value): value is string => Boolean(value))
  const lexiconTransliterations = new Map<string, string>()
  if (language !== 'hebrew' && numbers.length > 0) {
    const lexiconTable = language === 'greek' ? 'greek_words' : 'aramaic_words'
    const { data, error } = await supabase
      .from(lexiconTable)
      .select('strongs_number,transliteration')
      .in('strongs_number', numbers)
    if (error) throw new Error(`${lexiconTable}: ${error.message}`)
    for (const word of (data ?? []) as Array<{ strongs_number: string; transliteration: string | null }>) {
      if (word.transliteration && !lexiconTransliterations.has(word.strongs_number)) {
        lexiconTransliterations.set(word.strongs_number, word.transliteration.trim())
      }
    }
  }

  return ordered.map((row) => {
    const strongs = row.strongs_number?.trim() || null
    const transliteration =
      (row.hebrew_word_id ? hebrewTransliterations.get(row.hebrew_word_id) : undefined) ??
      (strongs ? lexiconTransliterations.get(strongs) : undefined) ??
      ''
    return { form: (row.form ?? '').trim(), strongs, transliteration }
  })
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply')
  const audit = JSON.parse(readFileSync(AUDIT_PATH, 'utf8')) as { proseDigest: string; rows: number; flagged: AuditRow[] }
  const targets = audit.flagged.filter((row) => row.verdict === 'duplicated' || row.verdict === 'foreign')
  if (targets.length === 0) throw new Error('the audit contains no appended rows')

  const supabase = client()
  const before = await allRows(supabase)
  console.error(`snapshot: ${before.length} rows (audit saw ${audit.rows})`)
  if (before.length !== audit.rows) {
    throw new Error(`row count moved since the audit (${before.length} vs ${audit.rows}); re-run the audit before repairing`)
  }
  const beforeSnapshot = snapshotRows(before)
  if (beforeSnapshot.prose !== audit.proseDigest) {
    throw new Error(
      `prose digest moved since the audit (${beforeSnapshot.prose} vs ${audit.proseDigest}); ` +
        'another writer touched the table. Re-run the audit before repairing.',
    )
  }
  const byId = new Map(before.map((row) => [row.id, row]))

  const plan: Array<{
    id: string
    reference: string
    source_language: string
    verdict: string
    from_text: string
    to_text: string
    from_transliteration: string | null
    to_transliteration: string
    surplus: string
    english_checked: string
  }> = []

  for (const target of targets) {
    const language = originalLanguage(target.source_language)
    if (!language) throw new Error(`${target.reference}: unsupported source_language ${target.source_language}`)
    const row = byId.get(target.id)
    if (!row) throw new Error(`target ${target.reference} (${target.id}) is missing from the table`)
    if ((row.original_text ?? '') !== target.storedText) {
      throw new Error(`target ${target.reference}: original_text changed since the audit; refusing to overwrite`)
    }
    if ((row.transliteration ?? '') !== (target.transliteration ?? '')) {
      throw new Error(`target ${target.reference}: transliteration changed since the audit; refusing to overwrite`)
    }

    const parsed = /^(.+) (\d+):(\d+)$/.exec(target.reference)
    if (!parsed) throw new Error(`target ${target.reference}: reference is not Book C:V`)
    const [, book, chapterText, verseText] = parsed
    const chapter = Number(chapterText)
    const verse = Number(verseText)
    const mapped = storedOccurrenceCoordinates(normalizeBookName(book), chapter, verse, language)
    if (mapped.unresolved || mapped.combined || mapped.partial) {
      throw new Error(`target ${target.reference}: the reference does not map to a single stored verse`)
    }

    const tokens = await oracleTokens(supabase, language, book, mapped.chapter, mapped.verse)
    const correctedText = tokens.map((token) => token.form).join(' ')
    if (correctedText !== target.oracleText) {
      throw new Error(
        `target ${target.reference}: the oracle text differs from the audit's. ` +
          'The source table may have been reimported; re-run the audit.',
      )
    }
    if (tokens.some((token) => token.form.length === 0)) {
      throw new Error(`target ${target.reference}: the oracle returned an empty form`)
    }
    // The read path prefers the oracle tokens' own lexicon transliterations and
    // falls back to the library for the whole text when one is missing. That
    // fallback would put one row in academic IPA while the other 26 stay in the
    // lexicon's style, so a missing token is transliterated alone instead.
    // Deuteronomy 6:18 position 8 (לָ֔/ךְ) is the only such token in this set:
    // it has no `hebrew_word_id`, the documented unlinked-morpheme exclusion.
    const tokenTransliterations = tokens.map((token) => {
      if (token.transliteration.length > 0) return token.transliteration
      const form = token.form.replace(/\//g, '')
      return language === 'greek' ? greekTransliterate(form) : hebrewTransliterate(form)
    })
    const correctedTransliteration = tokenTransliterations
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
      .join(' ')
    if (!correctedTransliteration.trim()) {
      throw new Error(`target ${target.reference}: recomputed transliteration is empty`)
    }
    if (correctedText === target.storedText) {
      throw new Error(`target ${target.reference}: corrected text equals the stored text; nothing to repair`)
    }

    // The audit's per-row evidence: no surplus transliteration or gloss word
    // reaches the English. Exodus 34:6 is the known exception (its English runs
    // into v7) and is flagged for regeneration in the report, not here.
    const englishChecked =
      target.englishSignal.transliterationInEnglish.length === 0
        ? 'no surplus transliteration in the English'
        : `transliteration present: ${target.englishSignal.transliterationInEnglish.join(', ')}`
    plan.push({
      id: target.id,
      reference: target.reference,
      source_language: target.source_language,
      verdict: target.verdict,
      from_text: target.storedText,
      to_text: correctedText,
      from_transliteration: target.transliteration,
      to_transliteration: correctedTransliteration,
      surplus: target.surplus.map((token) => token.form).join(' '),
      english_checked: englishChecked,
    })
  }

  console.log(`targets: ${plan.length}`)
  console.log(`before prose digest:    ${beforeSnapshot.prose}`)
  console.log(`before metadata digest: ${beforeSnapshot.metadata}`)
  for (const step of plan) {
    console.log(
      `  ${step.verdict.padEnd(10)} ${step.reference.padEnd(22)} surplus=${step.surplus}\n` +
        `      text:  ${step.to_text}\n` +
        `      tl:    ${step.to_transliteration}`,
    )
  }
  if (!apply) {
    console.log('dry run: no writes. Pass --apply to repair.')
    return
  }

  const updated: string[] = []
  for (const step of plan) {
    // Two columns only. `metadata` is never in the payload, so every key it
    // holds survives untouched; the text predicate is the optimistic lock.
    const { error } = await supabase
      .from('cached_translations')
      .update({ original_text: step.to_text, transliteration: step.to_transliteration })
      .eq('id', step.id)
      .eq('original_text', step.from_text)
    if (error) throw new Error(`update ${step.reference}: ${error.message}`)
    updated.push(step.id)
  }
  console.error(`updated ${updated.length} rows`)

  const after = await allRows(supabase)
  const afterSnapshot = snapshotRows(after)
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
      'Every target English was read against its verse and renders that verse; the surplus token transliterations and glosses do not appear in it. The source column is the only field the English did not follow, so repairing it does not invalidate the English. Exodus 34:6 is the exception: its English carries Exodus 34:7 as well, which is a prose defect and is flagged by an in-database metadata merge, not by this script.',
    rows_detail: plan,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(PROOF_PATH, `${JSON.stringify(proof, null, 2)}\n`)

  console.log(`after prose digest:     ${afterSnapshot.prose}`)
  console.log(`after metadata digest:  ${afterSnapshot.metadata}`)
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
    missingProse.length > 0
  ) {
    process.exitCode = 1
    throw new Error('blast radius check failed; see the proof for the ids that moved')
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
