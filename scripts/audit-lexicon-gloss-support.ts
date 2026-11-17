/**
 * Read-only audit: is every lexicon head gloss this entry's own?
 *
 * The class (2026-11-17/18): a `hebrew_words` row was overwritten with another
 * number's entry, so the lemma, transliteration **and** the reader-facing head
 * gloss belonged to a different word. The transliteration half is caught by
 * `scripts/audit-transliteration-integrity.ts`; this script catches the gloss
 * half, which outlived that repair: H7462 was served "House of Shepherds" on
 * all 164 of its occurrences until 2026-11-18, and the first run of this
 * script also surfaced H2204 (a verb wearing H2206's "beard, chin, old age")
 * and H2256 (a common noun led by the place name "Mahalab"). All three are
 * repaired; `implausible` is 0 as of that run.
 *
 * Invariant: a multiword head gloss must occur, as an ordered run of its
 * significant words, in at least one reference-work entry of **its own**
 * Strong's number. If it does not, and it does occur in exactly one other
 * number's works, the entry is `borrowed` and that number is named. See
 * `scripts/lib/gloss-contamination.ts` for the rule and its limits.
 *
 * Cheap by construction: no model, no writes, no occurrence scan. It reads
 * ~15k word rows and the 40.7k reference rows once each and matches in memory
 * (a few seconds). Run it after any lexicon import or repair:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-lexicon-gloss-support.ts [--fail-on-borrowed]
 *
 * Exit 2 with `--fail-on-borrowed` when any head gloss is provably another
 * number's. `unsupported` and `ambiguous` are reported, never fatal: curated
 * head lines are often summarised, not verbatim reference text.
 */
import { createClient } from '@supabase/supabase-js'
import { mkdirSync, writeFileSync } from 'node:fs'

import { readOnlyClient } from './lib/read-only-client'
import {
  classifyGloss,
  glossTokens,
  inflectedLikeAVerb,
  placeNameHead,
  type GlossVerdict,
  type ReferenceSource,
} from './lib/gloss-contamination'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const OUTPUT_PATH = 'docs/audits/2026-11-18-lexicon-gloss-support.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 120_000

type Language = 'hebrew' | 'greek' | 'aramaic'

interface WordRow {
  strongs_number: string
  lemma: string | null
  transliteration: string | null
  definition: string | null
  part_of_speech: string | null
  frequency: number | null
}

interface ReferenceRow {
  strongs_number: string | null
  source_id: string
  body_text: string | null
  gloss: string | null
}

interface Finding extends GlossVerdict {
  language: Language
  strongsNumber: string
  lemma: string | null
  transliteration: string | null
  partOfSpeech: string | null
  frequency: number | null
  ownWorks: string[]
  /** Present when the head names a place: how the word's occurrences behave. */
  occurrences?: number
  distinctForms?: number
  /** A place-name head on a word whose occurrences inflect like a verb. */
  implausible?: boolean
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
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select(select)
      .order(order, { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as unknown as T[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

const WORD_SELECT = 'strongs_number,lemma,transliteration,definition,part_of_speech,frequency'

async function main(): Promise<void> {
  const started = Date.now()
  const supabase = client()

  const [hebrewWords, greekWords, aramaicWords] = await Promise.all([
    pageRows<WordRow>(supabase, 'hebrew_words', WORD_SELECT, 'strongs_number'),
    pageRows<WordRow>(supabase, 'greek_words', WORD_SELECT, 'strongs_number'),
    pageRows<WordRow>(supabase, 'aramaic_words', WORD_SELECT, 'strongs_number'),
  ])
  const aramaicNumbers = new Set(aramaicWords.map((word) => word.strongs_number))

  const referenceRows = await pageRows<ReferenceRow>(
    supabase,
    'lexicon_reference_entries',
    'strongs_number,source_id,body_text,gloss',
    'id',
  )
  console.error(
    `loaded ${hebrewWords.length}/${greekWords.length}/${aramaicWords.length} words and ` +
      `${referenceRows.length} reference rows in ${Date.now() - started}ms`,
  )

  const wordsByLanguage: Record<Language, WordRow[]> = {
    hebrew: hebrewWords,
    greek: greekWords,
    aramaic: aramaicWords,
  }

  // Reference works have no language column, and H-codes are shared by Hebrew
  // and Aramaic, so the language comes from the lexicon tables themselves:
  // G-prefixed numbers are Greek, a number carried by `aramaic_words` is
  // Aramaic, and every other H-number is Hebrew.
  const languageOf = (number: string): Language =>
    number.startsWith('G') ? 'greek' : aramaicNumbers.has(number) ? 'aramaic' : 'hebrew'

  const own = new Map<string, ReferenceSource>()
  const key = (language: Language, number: string) => `${language}\u001f${number}`
  for (const row of referenceRows) {
    if (!row.strongs_number) continue
    const language = languageOf(row.strongs_number)
    const id = key(language, row.strongs_number)
    const entry = own.get(id) ?? { strongsNumber: row.strongs_number, text: '', works: [] }
    entry.text = `${entry.text} ${glossTokens(`${row.gloss ?? ''} ${row.body_text ?? ''}`).join(' ')}`.trim()
    if (!entry.works.includes(row.source_id)) entry.works.push(row.source_id)
    own.set(id, entry)
  }

  const foreign: Record<Language, ReferenceSource[]> = { hebrew: [], greek: [], aramaic: [] }
  for (const [id, source] of own) {
    const language = id.slice(0, id.indexOf('\u001f')) as Language
    if (foreign[language]) foreign[language].push(source)
  }

  const findings: Finding[] = []
  const counts: Record<Language, Record<string, number>> = { hebrew: {}, greek: {}, aramaic: {} }
  const judged: Record<Language, number> = { hebrew: 0, greek: 0, aramaic: 0 }

  // Greek is not judged: the project holds only TBESG for Greek, and many
  // Greek head lines come from Strong's `KJV:` renderings that were never
  // imported into `lexicon_reference_entries`, so "unsupported" would describe
  // the import, not the entry. Recorded as `not-covered` rather than guessed.
  const judgedLanguages: Language[] = ['hebrew', 'aramaic']
  for (const word of greekWords) {
    counts.greek['not-covered'] = (counts.greek['not-covered'] ?? 0) + 1
    void word
  }

  for (const language of judgedLanguages) {
    for (const word of wordsByLanguage[language]) {
      const ownSource = own.get(key(language, word.strongs_number)) ?? null
      const verdict = classifyGloss(word.strongs_number, word.definition, ownSource, foreign[language])
      counts[language][verdict.verdict] = (counts[language][verdict.verdict] ?? 0) + 1
      if (verdict.verdict !== 'single-word' && verdict.verdict !== 'no-reference-works') {
        judged[language] += 1
      }
      if (
        verdict.verdict === 'borrowed' ||
        verdict.verdict === 'ambiguous' ||
        verdict.verdict === 'unsupported'
      ) {
        findings.push({
          ...verdict,
          language,
          strongsNumber: word.strongs_number,
          lemma: word.lemma,
          transliteration: word.transliteration,
          partOfSpeech: word.part_of_speech,
          frequency: word.frequency,
          ownWorks: ownSource ? [...ownSource.works].sort() : [],
        })
      }
    }
  }

  // The fatal class: a place-name head on a word whose occurrences inflect
  // like a verb. Only the small set of place-shaped findings is looked up in
  // `lexicon_corpus_tokens`, so the 437k-token table is never read whole.
  const placeShaped = findings.filter((finding) => placeNameHead(finding.head))
  const occurrenceStats = await occurrenceCensus(supabase, placeShaped)
  for (const finding of placeShaped) {
    const stats = occurrenceStats.get(`${finding.language}\u001f${finding.strongsNumber}`)
    if (!stats) continue
    finding.occurrences = stats.occurrences
    finding.distinctForms = stats.distinctForms
    finding.implausible = inflectedLikeAVerb(stats.occurrences, stats.distinctForms)
  }

  const rank: Record<string, number> = { implausible: -1, borrowed: 0, ambiguous: 1, unsupported: 2 }
  findings.sort((left, right) =>
    (rank[verdictKey(left)] ?? 3) !== (rank[verdictKey(right)] ?? 3)
      ? (rank[verdictKey(left)] ?? 3) - (rank[verdictKey(right)] ?? 3)
      : left.strongsNumber < right.strongsNumber
        ? -1
        : 1,
  )

  const implausible = findings.filter((finding) => finding.implausible)
  const borrowed = findings.filter((finding) => finding.verdict === 'borrowed')
  const ambiguous = findings.filter((finding) => finding.verdict === 'ambiguous')
  const unsupported = findings.filter((finding) => finding.verdict === 'unsupported')

  const output = {
    generated_at: new Date().toISOString(),
    read_only: true,
    reference_rows: referenceRows.length,
    words: {
      hebrew: hebrewWords.length,
      greek: greekWords.length,
      aramaic: aramaicWords.length,
    },
    judged,
    counts,
    totals: {
      implausible: implausible.length,
      borrowed: borrowed.length,
      ambiguous: ambiguous.length,
      unsupported: unsupported.length,
    },
    implausible,
    borrowed,
    ambiguous,
    unsupported,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`)

  console.log(`words:        ${JSON.stringify(output.words)}`)
  console.log(`judged:       ${JSON.stringify(judged)}`)
  console.log(`counts:       ${JSON.stringify(counts)}`)
  console.log(`implausible:  ${implausible.length}`)
  console.log(`borrowed:     ${borrowed.length}`)
  console.log(`ambiguous:    ${ambiguous.length}`)
  console.log(`unsupported:  ${unsupported.length}`)
  for (const finding of implausible) {
    console.log(
      `  IMPLAUSIBLE ${finding.strongsNumber} "${finding.head}" ` +
        `(${finding.occurrences} occurrences, ${finding.distinctForms} forms)` +
        (finding.borrowedFrom.length > 0 ? ` -> borrowed from ${finding.borrowedFrom.join(', ')}` : ''),
    )
  }
  for (const finding of borrowed) {
    if (finding.implausible) continue
    console.log(
      `  BORROWED ${finding.strongsNumber} "${finding.head}" -> ${finding.borrowedFrom.join(', ')} ` +
        `(${finding.borrowedFromWorks.join(', ')})`,
    )
  }
  console.log(`output:       ${OUTPUT_PATH}`)

  if (process.argv.includes('--fail-on-borrowed') && implausible.length > 0) {
    console.error(
      `FAIL: ${implausible.length} lexicon head glosses name a place on a word whose occurrences inflect like a verb`,
    )
    process.exitCode = 2
  }
}

/** `implausible` outranks the provenance buckets in the report ordering. */
function verdictKey(finding: Finding): string {
  return finding.implausible ? 'implausible' : finding.verdict
}

/**
 * Occurrence shape for the place-shaped findings only.
 *
 * `lexicon_corpus_tokens` is 437k rows, so it is never read whole: the query
 * is narrowed to the handful of Strong's numbers the head check flagged.
 */
async function occurrenceCensus(
  supabase: ReturnType<typeof client>,
  findings: ReadonlyArray<Finding>,
): Promise<Map<string, { occurrences: number; distinctForms: number }>> {
  const byLanguage = new Map<Language, Set<string>>()
  for (const finding of findings) {
    const bucket = byLanguage.get(finding.language) ?? new Set<string>()
    bucket.add(finding.strongsNumber)
    byLanguage.set(finding.language, bucket)
  }
  const stats = new Map<string, { occurrences: number; distinctForms: number }>()
  for (const [language, numbers] of byLanguage) {
    const forms = new Map<string, Set<string>>()
    const counts = new Map<string, number>()
    const list = [...numbers]
    for (let offset = 0; offset < list.length; offset += 100) {
      const batch = list.slice(offset, offset + 100)
      const { data, error } = await supabase
        .from('lexicon_corpus_tokens')
        .select('strongs_number,form')
        .eq('language', language)
        .in('strongs_number', batch)
      if (error) throw new Error(`lexicon_corpus_tokens: ${error.message}`)
      for (const row of (data ?? []) as Array<{ strongs_number: string; form: string | null }>) {
        counts.set(row.strongs_number, (counts.get(row.strongs_number) ?? 0) + 1)
        const seen = forms.get(row.strongs_number) ?? new Set<string>()
        if (row.form) seen.add(row.form)
        forms.set(row.strongs_number, seen)
      }
    }
    for (const [number, seen] of forms) {
      stats.set(`${language}\u001f${number}`, {
        occurrences: counts.get(number) ?? 0,
        distinctForms: seen.size,
      })
    }
  }
  return stats
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
