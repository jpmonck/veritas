/**
 * Read-only audit: the bucket-4 filings still hold.
 *
 * `docs/audits/2026-11-18-lexicon-bucket4.md` adjudicated the 29 lexicon/data
 * rows of `docs/audits/2026-11-18-contradicted-219.md`. Fourteen of them were a
 * missing filing, not a wrong gloss: the study names the lexicon's citation
 * form (`γαμίζω`, `πίπλημι`, `λακέω`) while this corpus stores a different
 * spelling of that entry's lemma (`γαμίσκω`, `πλήθω`, `λάσχω`), so the
 * written-form index answered "no entry" and `corpusLexeme`
 * (`lib/verification/verify.ts`) reported the claim `absent`.
 *
 * `supabase/migrations/20261118060000_lexicon_form_filings_bucket4.sql` files
 * those thirteen forms. This script re-checks the three structural conditions a
 * later change could break, using reads only:
 *
 *   1. the filing row is present, for the expected Strong's number;
 *   2. that entry exists in `greek_words` with a non-empty definition — the
 *      filing is only a link, never a gloss;
 *   3. a token of the verse the study annotates carries that entry, which is
 *      the test `studyVerseEntry` applies to turn the claim into `supported`.
 *
 * It also checks the one condition that would re-open the row: the asserted
 * form must not itself be a stored occurrence form, because `lexicon_forms_for`
 * unions the filing with the occurrence index and two answers are `ambiguous`
 * — never a pass.
 *
 * Why no `rpc('lexicon_forms_for')`: `scripts/lib/read-only-client.ts` refuses
 * `rpc` at any depth (a PostgREST rpc is a POST), and that rail is not worth
 * weakening for an audit script. The resolved answer was measured directly in
 * SQL on 2026-11-18 and is recorded in the audit doc and its JSON; this script
 * fences the preconditions that would change it.
 *
 * Read-only, $0, no model call, no writes:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-bucket4-filings.ts [--json=path]
 *
 * Exit 1 when any condition fails.
 */
import { createClient } from '@supabase/supabase-js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { readOnlyClient } from './lib/read-only-client'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const DEFAULT_OUTPUT = 'docs/audits/2026-11-18-lexicon-bucket4-filings.json'

interface Filing {
  /** The form the study asserts, verbatim from the payload. */
  asserted: string
  /** The entry the corpus files the annotated verse's token under. */
  strongs: string
  book: string
  chapter: number
  verse: number
  /** The token in the verse that carries `strongs`. */
  carrier: string
  /** The entry's lemma spelling in this corpus. */
  lemma: string
  note: string
}

/**
 * The fourteen rows closed by the filing migration. Three bucket-4 rows are
 * deliberately absent: `πραΰτης` already resolves to G4240, `προεῖπον` to
 * G4277 and `τελῶναι` to G5057, so a filing there would make the form
 * ambiguous rather than prove it.
 */
const FILINGS: readonly Filing[] = [
  { asserted: 'γαμίζω', strongs: 'G1061', book: '1 Corinthians', chapter: 7, verse: 38, carrier: 'γαμίζων', lemma: 'γαμίσκω', note: 'Strong’s heads G1061 γαμίζω; the corpus spells the lemma γαμίσκω' },
  { asserted: 'γαμίζω', strongs: 'G1061', book: 'Matthew', chapter: 24, verse: 38, carrier: 'γαμίζοντες', lemma: 'γαμίσκω', note: 'same entry, second verse' },
  { asserted: 'στρατεύω', strongs: 'G4754', book: '1 Timothy', chapter: 1, verse: 18, carrier: 'στρατεύῃ', lemma: 'στρατεύομαι', note: 'active citation of a deponent entry' },
  { asserted: 'λακέω', strongs: 'G2997', book: 'Acts', chapter: 1, verse: 18, carrier: 'ἐλάκησεν', lemma: 'λάσχω', note: 'Strong’s heads G2997 λακέω; TAGNT lemma λάσχω' },
  { asserted: 'πίμπλημι', strongs: 'G4130', book: 'Acts', chapter: 9, verse: 17, carrier: 'πλησθῇς', lemma: 'πλήθω', note: 'Strong’s G4130 names πίμπλημι as the alternate of πλήθω' },
  { asserted: 'κράβαττος', strongs: 'G2895', book: 'Mark', chapter: 2, verse: 9, carrier: 'κράβαττόν', lemma: 'κράββατος', note: 'both -ττ- and -ββ- spellings already file under the number' },
  { asserted: 'μαμωνᾶς', strongs: 'G3126', book: 'Matthew', chapter: 6, verse: 24, carrier: 'μαμωνᾷ', lemma: 'μαμμωνᾶς', note: 'single/double mu' },
  { asserted: 'μαμωνᾶς', strongs: 'G3126', book: 'Luke', chapter: 16, verse: 9, carrier: 'μαμωνᾶ', lemma: 'μαμμωνᾶς', note: 'same entry, second verse' },
  { asserted: 'βατταλογέω', strongs: 'G945', book: 'Matthew', chapter: 6, verse: 7, carrier: 'βατταλογήσητε', lemma: 'βαττολογέω', note: 'the verse prints the study’s -ττα- spelling' },
  { asserted: 'ἄρσην', strongs: 'G730', book: 'Romans', chapter: 1, verse: 27, carrier: 'ἄρσενες', lemma: 'ἄῤῥην', note: 'smooth breathing and single rho' },
  { asserted: 'τετρααρχέω', strongs: 'G5075', book: 'Luke', chapter: 3, verse: 1, carrier: 'τετρααρχοῦντος', lemma: 'τετραρχέω', note: '-ααρχ- is the edition’s spelling' },
  { asserted: 'διελογίζομαι', strongs: 'G1260', book: 'Mark', chapter: 8, verse: 16, carrier: 'διελογίζοντο', lemma: 'διαλογίζομαι', note: 'the corpus files the compounded forms under the number too' },
  { asserted: 'προεφητεύω', strongs: 'G4395', book: 'Jude', chapter: 1, verse: 14, carrier: 'προεφήτευσεν', lemma: 'προφητεύω', note: 'prothetic-augment citation' },
  { asserted: 'στασιαστής', strongs: 'G4955', book: 'Mark', chapter: 15, verse: 7, carrier: 'στασιαστῶν', lemma: 'συστασιαστής', note: 'LSJ heads the number στασιαστής' },
  { asserted: 'συστασιαστής', strongs: 'G4955', book: 'Mark', chapter: 15, verse: 7, carrier: 'στασιαστῶν', lemma: 'συστασιαστής', note: 'the Strong’s/TBESG headword itself' },
]

const HEBREW_WRITE = {
  occurrenceId: '0822a837-3373-4cb5-a15f-01c7232bd046',
  reference: '2 Chronicles 25:17',
  form: 'לך',
  morphCode: 'HVqv2ms',
  expectedStrongs: 'H3212',
}

function client() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return readOnlyClient(createClient(url, key, { auth: { persistSession: false } }))
}

async function main(): Promise<void> {
  const started = Date.now()
  const supabase = client()
  const arg = process.argv.find((value) => value.startsWith('--json='))
  const output = arg ? arg.slice('--json='.length) : DEFAULT_OUTPUT

  const results: Array<Record<string, unknown>> = []
  let failures = 0

  for (const filing of FILINGS) {
    const problems: string[] = []

    const { data: filingRows, error: filingError } = await supabase
      .from('lexicon_form_filings')
      .select('strongs_number, reason')
      .eq('language', 'greek')
      .eq('asserted_form', filing.asserted)
      .returns<Array<{ strongs_number: string; reason: string }>>()
    if (filingError) throw new Error(`lexicon_form_filings: ${filingError.message}`)
    const filings = (filingRows ?? []).filter((row) => row.strongs_number === filing.strongs)
    if (filings.length !== 1) {
      problems.push(`expected one filing to ${filing.strongs}, found ${filings.length}`)
    }

    const { data: entryRows, error: entryError } = await supabase
      .from('greek_words')
      .select('strongs_number, lemma, definition')
      .eq('strongs_number', filing.strongs)
      .returns<Array<{ strongs_number: string; lemma: string | null; definition: string | null }>>()
    if (entryError) throw new Error(`greek_words: ${entryError.message}`)
    const entry = (entryRows ?? [])[0]
    if (!entry) problems.push(`${filing.strongs} is not in greek_words`)
    else if (!(entry.definition ?? '').trim()) problems.push(`${filing.strongs} has no definition`)

    const { data: tokens, error: tokenError } = await supabase
      .from('greek_occurrences')
      .select('form, strongs_number')
      .eq('book', filing.book)
      .eq('chapter', filing.chapter)
      .eq('verse', filing.verse)
      .returns<Array<{ form: string | null; strongs_number: string | null }>>()
    if (tokenError) throw new Error(`${filing.book} ${filing.chapter}:${filing.verse}: ${tokenError.message}`)
    const carriers = (tokens ?? []).filter(
      (token) => (token.strongs_number ?? '').trim().toUpperCase() === filing.strongs,
    )
    if (carriers.length === 0) {
      problems.push(`no token of ${filing.book} ${filing.chapter}:${filing.verse} carries ${filing.strongs}`)
    }

    // The ambiguity fence: an occurrence that already spells the asserted form
    // would resolve without the filing, and the union would then hold two
    // answers. `lexicon_forms_for` normalises, so an exact equal is the strict
    // subset this read can see; the full normalised answer is in the doc.
    const { count, error: exactError } = await supabase
      .from('greek_occurrences')
      .select('id', { count: 'exact', head: true })
      .eq('form', filing.asserted)
    if (exactError) throw new Error(`greek_occurrences(form): ${exactError.message}`)
    if ((count ?? 0) > 0) problems.push(`"${filing.asserted}" is itself a stored form (${count}) — filing would be ambiguous`)

    if (problems.length) failures += 1
    results.push({
      asserted: filing.asserted,
      expectedStrongs: filing.strongs,
      entry: entry ? { lemma: entry.lemma, definitionHead: (entry.definition ?? '').split('\n')[0].slice(0, 80) } : null,
      corpusLemma: filing.lemma,
      verse: `${filing.book} ${filing.chapter}:${filing.verse}`,
      expectedCarrier: filing.carrier,
      carrier: carriers.map((token) => token.form).join(', ') || null,
      note: filing.note,
      ok: problems.length === 0,
      problems,
    })
  }

  const { data: morpheme, error: morphemeError } = await supabase
    .from('hebrew_occurrence_morphemes')
    .select('state, hebrew_word_id, hebrew_words(strongs_number, lemma)')
    .eq('occurrence_id', HEBREW_WRITE.occurrenceId)
    .eq('morpheme_index', 1)
    .returns<Array<{ state: string; hebrew_word_id: string | null; hebrew_words: unknown }>>()
  if (morphemeError) throw new Error(`hebrew_occurrence_morphemes: ${morphemeError.message}`)
  const part = (morpheme ?? [])[0]
  const joined = (Array.isArray(part?.hebrew_words) ? part.hebrew_words[0] : part?.hebrew_words) as
    | { strongs_number?: string; lemma?: string }
    | null
    | undefined
  const hebrewOk =
    part?.state === 'linked' &&
    (joined?.strongs_number ?? '').trim() === HEBREW_WRITE.expectedStrongs
  if (!hebrewOk) failures += 1

  const report = {
    generatedAt: new Date().toISOString(),
    project: 'quxkresmbyfgfzaemadj',
    path: 'asserted form -> lexicon_form_filings (one row, expected number) -> greek_words entry with a definition -> a token of the annotated verse carries it',
    note: 'The normalised resolution (lexicon_forms_for) was measured in SQL on 2026-11-18: all thirteen forms return exactly one entry. This script fences the preconditions; the read-only client forbids rpc().',
    filings: results,
    hebrew: {
      reference: HEBREW_WRITE.reference,
      occurrenceId: HEBREW_WRITE.occurrenceId,
      form: HEBREW_WRITE.form,
      morphCode: HEBREW_WRITE.morphCode,
      state: part?.state ?? null,
      strongs: joined?.strongs_number ?? null,
      lemma: joined?.lemma ?? null,
      ok: hebrewOk,
    },
    ok: failures === 0,
    failures,
  }

  mkdirSync(dirname(output), { recursive: true })
  writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`)

  for (const row of results) {
    const status = row.ok ? 'ok' : 'FAIL'
    const entry = row.entry as { lemma: string | null } | null
    console.log(
      `${status.padEnd(4)} ${String(row.asserted).padEnd(16)} -> ${row.expectedStrongs} ${entry?.lemma ?? ''} · ${row.verse} · carrier ${row.carrier ?? '—'}`,
    )
  }
  console.log(
    `${hebrewOk ? 'ok  ' : 'FAIL'} ${HEBREW_WRITE.reference} ${HEBREW_WRITE.form} (${HEBREW_WRITE.morphCode}) -> ${report.hebrew.strongs ?? '—'} ${report.hebrew.lemma ?? ''}`,
  )
  console.log(`${FILINGS.length + 1} checks, ${failures} failure(s), wrote ${output} in ${Date.now() - started}ms`)

  if (failures > 0) process.exit(1)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error))
  process.exit(1)
})
