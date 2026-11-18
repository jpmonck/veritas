/**
 * Read-only audit: how many word lookups resolve to no gloss?
 *
 * The reader's complaint (2026-11-18, verbatim): "so many Greek words on hover
 * say 'THERE IS NO GLOSS FOR THIS WORD' and it just tells me NOTHING." The
 * hover card says `reader.word.noGloss` exactly when the token it was handed
 * carries no `gloss` and no `strongs` — see `lib/bible/word-meaning.ts`. So the
 * question is mechanical: of every stored token, how many reach the card with
 * no gloss?
 *
 * This script answers it through the *same* code the surfaces use, not a
 * reimplementation:
 *
 *   - `shortGloss` / `headGlossIsFragment` from
 *     `lib/services/chapter-lexicon.ts`, which is what `getChapterLexicon` and
 *     `lib/services/verse-unit.ts` both call;
 *   - the TBESG reference fallback (`lexicon_reference_entries`) for a head the
 *     stored record left as a fragment.
 *
 * What the three corpora actually do (measured 2026-11-18):
 *
 *   greek_occurrences     every row carries `greek_word_id` (0 unlinked), and
 *                         every `greek_words` row has a non-empty definition —
 *                         so Greek is a closed path: the gloss can only be
 *                         absent if `shortGloss` returns empty.
 *   hebrew_occurrences    299,556 rows link a `hebrew_words` row; 5,951 are
 *                         bound chains with no single entry, and those are read
 *                         through `hebrew_occurrence_morphemes`, one row per
 *                         component. A component is `linked`,
 *                         `no_lexicon_entry` or `unresolved`; the chain's gloss
 *                         is the composition of its parts (`to/for me`), with an
 *                         em dash standing for a part the lexicon does not
 *                         number, so the card states which piece is missing
 *                         instead of saying the whole word has no gloss.
 *   aramaic_occurrences   every row links an `aramaic_words` row.
 *
 * Read-only, $0, no model call, no writes:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-gloss-coverage.ts [--json=path] [--fail-on-empty]
 *
 * Exit 2 with `--fail-on-empty` when a Greek entry resolves to no gloss (there
 * is none today; the flag exists so a regression fails a build).
 */
import { createClient } from '@supabase/supabase-js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { readOnlyClient } from './lib/read-only-client'
import {
  composeMorphemeGloss,
  headGlossIsFragment,
  morphemeGloss,
  morphemesCarryGloss,
  shortGloss,
} from '@/lib/services/chapter-lexicon'
import { hasRealDefinition } from './lib/lexicon-completeness'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const DEFAULT_OUTPUT = 'docs/audits/2026-11-18-lexicon-bucket4-gloss-coverage.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 120_000

type Language = 'greek' | 'hebrew' | 'aramaic'

interface WordRow {
  id: string
  strongs_number: string
  lemma: string | null
  definition: string | null
}

interface OccurrenceRow {
  id?: string
  form: string | null
  strongs_number: string | null
  greek_word_id?: string | null
  hebrew_word_id?: string | null
  aramaic_word_id?: string | null
}

interface MorphemeRow {
  occurrence_id: string
  morpheme_index: number
  role: string
  state: string
  hebrew_word_id: string | null
}

interface ReferenceRow {
  strongs_number: string | null
  gloss: string | null
  source_order: number | null
}

interface WordReading {
  strongs: string
  lemma: string
  short: string
  outcome: 'gloss' | 'reference-gloss' | 'fragment-no-reference'
}

interface LanguageCoverage {
  language: Language
  occurrenceRows: number
  distinctForms: number
  distinctEntries: number
  /** Rows whose selected word carries a stored or reference gloss. */
  rowsWithGloss: number
  /** Rows whose selected word carries none (the card can only state that). */
  rowsWithoutGloss: number
  /** Rows read through morpheme children instead of one entry. */
  rowsViaMorphemes: number
  formsWithGloss: number
  formsWithoutGloss: number
  entriesWithGloss: number
  entriesWithoutGloss: number
  byOutcome: Record<string, number>
  residualForms: Array<{ form: string; strongs: string | null; lemma: string | null; reason: string }>
  referenceRescuedEntries: number
  fragmentOnlyEntries: Array<{ strongs: string; lemma: string; shortGloss: string }>
}

interface CoverageReport {
  generatedAt: string
  project: 'quxkresmbyfgfzaemadj'
  path: string[]
  languages: LanguageCoverage[]
  latin: { available: false; note: string }
  notes: string[]
}

function client() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return readOnlyClient(
    createClient(url, key, {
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
    }),
  )
}

async function pageRows<T>(
  supabase: ReturnType<typeof client>,
  table: string,
  select: string,
  order: string,
  filter?: (query: any) => any,
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from(table).select(select)
    if (filter) query = filter(query)
    const { data, error } = await query.order(order, { ascending: true }).range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as unknown as T[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

/** The TBESG head gloss per number, the same read `loadReferenceGlosses` makes. */
async function referenceGlosses(
  supabase: ReturnType<typeof client>,
  numbers: readonly string[],
): Promise<Map<string, string>> {
  const readings = new Map<string, string>()
  const wanted = [...new Set(numbers.map((value) => value.trim().toUpperCase()).filter(Boolean))]
  for (let start = 0; start < wanted.length; start += 150) {
    const slice = wanted.slice(start, start + 150)
    const { data, error } = await supabase
      .from('lexicon_reference_entries')
      .select('strongs_number, gloss, source_order')
      .eq('source_id', 'tbesg')
      .in('strongs_number', slice)
      .order('source_order', { ascending: true })
      .returns<ReferenceRow[]>()
    if (error) throw new Error(`lexicon_reference_entries: ${error.message}`)
    for (const row of data ?? []) {
      const key = (row.strongs_number ?? '').trim().toUpperCase()
      const gloss = (row.gloss ?? '').trim()
      if (!key || !gloss || readings.has(key)) continue
      readings.set(key, gloss)
    }
  }
  return readings
}

/** Resolve one lexicon row exactly as `getChapterLexicon` / `verse-unit` do. */
function readWord(row: WordRow, reference: Map<string, string>): WordReading {
  const strongs = (row.strongs_number ?? '').trim()
  const short = shortGloss(row.definition ?? '')
  const fragment = headGlossIsFragment(short)
  const fallback = fragment ? reference.get(strongs.toUpperCase()) ?? '' : ''
  const resolved = short || fallback
  const outcome: WordReading['outcome'] = !fragment
    ? 'gloss'
    : fallback
      ? 'reference-gloss'
      : 'fragment-no-reference'
  return { strongs, lemma: (row.lemma ?? '').trim(), short: resolved, outcome }
}

function summarise(
  language: Language,
  occurrences: readonly OccurrenceRow[],
  words: readonly WordRow[],
  reference: Map<string, string>,
  key: 'greek_word_id' | 'hebrew_word_id' | 'aramaic_word_id',
  morphemes?: { byOccurrence: Map<string, MorphemeRow[]>; wordGloss: Map<string, string> },
): LanguageCoverage {
  const byId = new Map<string, WordReading>()
  const entries = new Map<string, WordReading>()
  for (const row of words) {
    const reading = readWord(row, reference)
    byId.set(row.id, reading)
    entries.set(row.strongs_number, reading)
  }

  const byOutcome: Record<string, number> = {}
  const formRows = new Map<string, number>()
  const formCovered = new Map<string, number>()
  const residualForms = new Map<string, LanguageCoverage['residualForms'][number]>()
  let rowsWithoutGloss = 0
  let rowsViaMorphemes = 0

  for (const occurrence of occurrences) {
    const form = (occurrence.form ?? '').trim()
    const id = (occurrence[key] ?? null) as string | null
    const reading = id ? byId.get(id) : undefined
    const resolved = reading?.short ?? ''
    let outcome = resolved ? reading!.outcome : reading ? 'no-gloss' : 'no-strongs'
    // The text a reader would actually see for this row, whether it came from
    // one entry or from the composition of the parts.
    let shown = resolved

    if (language === 'hebrew' && !reading && morphemes && occurrence.id) {
      const parts = (morphemes.byOccurrence.get(occurrence.id) ?? []).map((part) => ({
        index: part.morpheme_index,
        role: part.role,
        state: part.state,
        definition: part.hebrew_word_id ? (morphemes.wordGloss.get(part.hebrew_word_id) ?? '') : '',
      }))
      rowsViaMorphemes += 1
      // The same composition the chapter payload publishes: a part with a
      // gloss contributes it, a part without one contributes an em dash. A
      // chain where *no* part is glossed is not a gloss, however honest its
      // dashes are, so it still counts as a row without one.
      if (morphemesCarryGloss(parts)) {
        const everyPartGlossed = parts.every((part) => part.state === 'linked' && part.definition)
        shown = composeMorphemeGloss(parts)
        outcome = everyPartGlossed ? 'morpheme-gloss' : 'morpheme-composed'
      } else {
        outcome = 'morpheme-marker'
        rowsWithoutGloss += 1
      }
    } else if (!resolved) {
      rowsWithoutGloss += 1
    }

    byOutcome[outcome] = (byOutcome[outcome] ?? 0) + 1

    const formKey = `${form}|${reading?.strongs ?? ''}`
    formRows.set(formKey, (formRows.get(formKey) ?? 0) + 1)
    if (shown) {
      formCovered.set(formKey, (formCovered.get(formKey) ?? 0) + 1)
    } else if (residualForms.size < 200 && form) {
      residualForms.set(formKey, {
        form,
        strongs: reading?.strongs ?? null,
        lemma: reading?.lemma ?? null,
        reason:
          outcome === 'morpheme-marker'
            ? 'bound form: no component of the chain has a lexicon entry'
            : outcome === 'no-strongs'
              ? 'no lexicon link'
              : 'linked entry produced no gloss',
      })
    }
  }

  const readings = [...entries.values()]
  return {
    language,
    occurrenceRows: occurrences.length,
    distinctForms: formRows.size,
    distinctEntries: readings.filter((reading) => Boolean(reading.strongs)).length,
    rowsWithGloss: occurrences.length - rowsWithoutGloss,
    rowsWithoutGloss,
    rowsViaMorphemes,
    formsWithGloss: [...formRows.keys()].filter((formKey) => (formCovered.get(formKey) ?? 0) > 0).length,
    formsWithoutGloss: [...formRows.keys()].filter((formKey) => (formCovered.get(formKey) ?? 0) === 0).length,
    entriesWithGloss: readings.filter((reading) => Boolean(reading.short)).length,
    entriesWithoutGloss: readings.filter((reading) => !reading.short).length,
    byOutcome,
    residualForms: [...residualForms.values()],
    referenceRescuedEntries: readings.filter((reading) => reading.outcome === 'reference-gloss').length,
    fragmentOnlyEntries: readings
      .filter((reading) => reading.outcome === 'fragment-no-reference')
      .map((reading) => ({ strongs: reading.strongs, lemma: reading.lemma, shortGloss: reading.short })),
  }
}

async function main(): Promise<void> {
  const started = Date.now()
  const supabase = client()
  const arg = process.argv.find((value) => value.startsWith('--json='))
  const output = arg ? arg.slice('--json='.length) : DEFAULT_OUTPUT
  const failOnEmpty = process.argv.includes('--fail-on-empty')

  const [greekWords, hebrewWords, aramaicWords, greekOcc] = await Promise.all([
    pageRows<WordRow>(supabase, 'greek_words', 'id,strongs_number,lemma,definition', 'id'),
    pageRows<WordRow>(supabase, 'hebrew_words', 'id,strongs_number,lemma,definition', 'id'),
    pageRows<WordRow>(supabase, 'aramaic_words', 'id,strongs_number,lemma,definition', 'id'),
    pageRows<OccurrenceRow>(supabase, 'greek_occurrences', 'form,strongs_number,greek_word_id', 'id'),
  ])
  console.error(
    `words ${greekWords.length}/${hebrewWords.length}/${aramaicWords.length}, greek occurrences ${greekOcc.length} in ${Date.now() - started}ms`,
  )

  const fragmentNumbers = [...greekWords, ...hebrewWords, ...aramaicWords]
    .filter((row) => headGlossIsFragment(shortGloss(row.definition ?? '')))
    .map((row) => row.strongs_number)
  const reference = await referenceGlosses(supabase, fragmentNumbers)

  const greek = summarise('greek', greekOcc, greekWords, reference, 'greek_word_id')

  const [hebrewOcc, aramaicOcc, morphemeRows] = await Promise.all([
    pageRows<OccurrenceRow>(
      supabase,
      'hebrew_occurrences',
      'id,form,hebrew_word_id',
      'id',
    ),
    pageRows<OccurrenceRow>(
      supabase,
      'aramaic_occurrences',
      'id,form,aramaic_word_id,strongs_number',
      'id',
    ),
    pageRows<MorphemeRow>(
      supabase,
      'hebrew_occurrence_morphemes',
      'occurrence_id,morpheme_index,role,state,hebrew_word_id',
      'id',
    ),
  ])
  console.error(
    `occurrences hebrew ${hebrewOcc.length}, aramaic ${aramaicOcc.length}, morphemes ${morphemeRows.length} in ${Date.now() - started}ms`,
  )

  const byOccurrence = new Map<string, MorphemeRow[]>()
  for (const row of morphemeRows) {
    const list = byOccurrence.get(row.occurrence_id) ?? []
    list.push(row)
    byOccurrence.set(row.occurrence_id, list)
  }
  const hebrewWordGloss = new Map<string, string>()
  for (const row of hebrewWords) {
    hebrewWordGloss.set(
      row.id,
      hasRealDefinition(row.definition) ? morphemeGloss(row.definition ?? '') : '',
    )
  }

  const hebrew = summarise('hebrew', hebrewOcc, hebrewWords, reference, 'hebrew_word_id', {
    byOccurrence,
    wordGloss: hebrewWordGloss,
  })
  const aramaic = summarise('aramaic', aramaicOcc, aramaicWords, reference, 'aramaic_word_id')

  const notes = [
    'Greek is a closed path: every greek_occurrences row links a greek_word_id and every greek_words row has a non-empty definition, so the only way a Greek token reaches the card with no gloss is shortGloss() returning empty.',
    'A row counted as fragment-no-reference is not blank: the stored head is a fragment and TBESG has no entry for the number, so the fragment itself is published (the honest degradation documented in chapter-lexicon.ts).',
    'Hebrew rows with no single hebrew_word_id are read through hebrew_occurrence_morphemes and answered by composition: a part the lexicon numbers contributes its gloss (H9005 to/for + H9030 me = "to/for me"), and a part it does not number contributes an em dash, so the line names the missing piece instead of leaving the word blank. A chain with no glossed part at all is still counted as a row without a gloss.',
    "Latin has no database corpus and no Strong's numbers; the heard-word surface says so on its face (translate.heard.group.latinNote).",
    'run: node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/audit-gloss-coverage.ts',
  ]

  const report: CoverageReport = {
    generatedAt: new Date().toISOString(),
    project: 'quxkresmbyfgfzaemadj',
    path: [
      'greek: greek_occurrences.greek_word_id -> greek_words.definition -> shortGloss() -> when headGlossIsFragment, lexicon_reference_entries(source_id=tbesg) head gloss',
      'hebrew: hebrew_occurrences.hebrew_word_id -> hebrew_words.definition, or hebrew_occurrence_morphemes parts composed by composeMorphemeGloss() when the row is a bound chain',
      'aramaic: aramaic_occurrences.aramaic_word_id -> aramaic_words.definition -> shortGloss()',
    ],
    languages: [greek, hebrew, aramaic],
    latin: {
      available: false,
      note: "No Latin corpus table and no Strong's numbers; lib/services/latin-lexicon.ts serves a curated file lexicon and the heard-word surface states no gloss is claimed.",
    },
    notes,
  }

  mkdirSync(dirname(output), { recursive: true })
  writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`)

  for (const coverage of report.languages) {
    console.error(
      `${coverage.language}: rows ${coverage.occurrenceRows}, noGloss ${coverage.rowsWithoutGloss}, ` +
        `forms ${coverage.distinctForms} (no gloss ${coverage.formsWithoutGloss}), ` +
        `entries ${coverage.distinctEntries} (no gloss ${coverage.entriesWithoutGloss}), outcomes ${JSON.stringify(coverage.byOutcome)}`,
    )
  }
  console.error(`wrote ${output} in ${Date.now() - started}ms`)

  if (failOnEmpty && greek.entriesWithoutGloss > 0) {
    console.error(`FAIL: ${greek.entriesWithoutGloss} Greek entries resolve to no gloss`)
    process.exit(2)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error))
  process.exit(1)
})
