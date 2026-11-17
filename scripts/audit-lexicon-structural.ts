/**
 * Read-only audit: is every lexicon entry consistent with the occurrences that
 * cite it, and with the reference works filed under its number?
 *
 * The class (2026-11-07/18): a `hebrew_words` row was overwritten with another
 * number's entry, so lemma, transliteration and reader head gloss all described
 * a different word while the occurrence rows went on citing the number.
 * `scripts/audit-transliteration-integrity.ts` catches the damage that leaks
 * into a stored transliteration; `scripts/audit-lexicon-gloss-support.ts`
 * catches a head gloss borrowed from another number. Both are necessary and
 * neither is sufficient: a corrupted entry whose lemma and transliteration
 * agree with each other (H7462 before 2026-11-17) passes both until the gloss
 * happens to be recognisable.
 *
 * This audit asks two independent questions per entry, and treats a row as a
 * confirmed defect only when *both* fail — that is what keeps the census small
 * enough to act on:
 *
 *   1. `lemma-vs-forms` — do the written forms cited under this number cover
 *      this entry's own lemma? Every word of a multi-word lemma must be matched
 *      by some cited token. The corpus stores compound names as separate tokens
 *      (`בֵּ֣ית` and `הָרָם֩` are two rows for H1027), so a run test produces
 *      hundreds of false positives; coverage does not. This is the check that
 *      would have caught H7462 the day the row was overwritten.
 *   2. `lemma-vs-reference` — does the entry's lemma match a headword in
 *      `lexicon_reference_entries` for the same number? These are the works the
 *      app itself cites (BDB, Strong's, TBESH, TBESG, Gesenius). A row whose
 *      lemma is not any of its reference headwords is not the number's word.
 *      It is also the decisive test for a wrong-language filing: H450 in
 *      `aramaic_words` says Elijah, while H450's reference headword is Eliada.
 *
 * Supporting checks:
 *
 *   3. `number-split` — a number carried by both `hebrew_words` and
 *      `aramaic_words` with two different lemmas. Which side the written forms
 *      support decides the repair (H1113, H783).
 *   4. `aramaic-unattested` — an `aramaic_words` row no Aramaic occurrence
 *      cites. Cross-referenced against the reference headword and the Hebrew
 *      occurrence count to separate a misfiled Hebrew word from a catalog-only
 *      Aramaic one.
 *   5. `gloss-provenance` — the standing head-gloss check, run over the whole
 *      lexicon so the two audits agree (H7462, H2204, H2256 were found here).
 *   6. `place-name-on-inflecting-word` — the fatal sub-case of (5).
 *
 * A per-entry transliteration comparison was tried and rejected: 6,299 of
 * 15,097 rows flag because stored transliterations use several schemes and the
 * lemma is vocalised. The precise test already exists at the verse level, where
 * a stored transliteration is compared to the written form it actually sits on
 * (`audit-transliteration-integrity.ts`). This audit does not repeat it.
 *
 * Read-only, $0, no model call, no writes. Pages the corpus once per language,
 * then groups in memory. Run after any lexicon import or repair:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-lexicon-structural.ts
 *
 * Exit 2 when `--fail-on-defect` is passed and a confirmed defect exists. The
 * script never edits a row; repair is a separate, proved write.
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
import {
  hasLexicalLetters,
  lemmaAlternatives,
  lemmaCoverage,
  referenceAgrees,
  sameLetters,
  wordCorresponds,
} from './lib/lexicon-structural'
import { writtenWords } from './lib/transliteration-integrity'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const OUTPUT_PATH = 'docs/audits/2026-11-18-lexicon-structural.json'
const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 120_000
/** Distinct written forms kept per number; a real lemma matches early. */
const FORM_CAP = 120

type Language = 'hebrew' | 'greek' | 'aramaic'

interface WordRow {
  id: string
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
  headword: string | null
  body_text: string | null
  gloss: string | null
}

interface CorpusRow {
  strongs_number: string
  form: string | null
}

interface OccurrenceRow {
  origin: string
  occurrence_id: string
  strongs_number: string | null
  form: string | null
}

interface LemmaFormFinding {
  language: Language
  strongsNumber: string
  lemma: string
  transliteration: string | null
  partOfSpeech: string | null
  frequency: number | null
  forms: number
  /** How many of the lemma's words some cited token covers. */
  covered: number
  sample: string[]
}

interface ReferenceFinding {
  language: Language
  strongsNumber: string
  lemma: string
  transliteration: string | null
  definition: string | null
  frequency: number | null
  headwords: string[]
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

const WORD_SELECT = 'id,strongs_number,lemma,transliteration,definition,part_of_speech,frequency'

interface FormIndex {
  forms: Map<string, Set<string>>
  counts: Map<string, number>
}

function indexForms(rows: ReadonlyArray<CorpusRow>): FormIndex {
  const forms = new Map<string, Set<string>>()
  const counts = new Map<string, number>()
  for (const row of rows) {
    if (row.form) {
      const bucket = forms.get(row.strongs_number) ?? new Set<string>()
      if (bucket.size < FORM_CAP) bucket.add(row.form)
      forms.set(row.strongs_number, bucket)
    }
    counts.set(row.strongs_number, (counts.get(row.strongs_number) ?? 0) + 1)
  }
  return { forms, counts }
}

async function main(): Promise<void> {
  const started = Date.now()
  const supabase = client()

  const [hebrewWords, greekWords, aramaicWords] = await Promise.all([
    pageRows<WordRow>(supabase, 'hebrew_words', WORD_SELECT, 'strongs_number'),
    pageRows<WordRow>(supabase, 'greek_words', WORD_SELECT, 'strongs_number'),
    pageRows<WordRow>(supabase, 'aramaic_words', WORD_SELECT, 'strongs_number'),
  ])
  console.error(`words ${hebrewWords.length}/${greekWords.length}/${aramaicWords.length} in ${Date.now() - started}ms`)

  const referenceRows = await pageRows<ReferenceRow>(
    supabase,
    'lexicon_reference_entries',
    'strongs_number,source_id,headword,body_text,gloss',
    'id',
  )

  const corpusByLanguage = await Promise.all(
    (['hebrew', 'greek', 'aramaic'] as const).map((language) =>
      pageRows<CorpusRow>(supabase, 'lexicon_corpus_tokens', 'strongs_number,form', 'strongs_number', (query) =>
        query.eq('language', language),
      ),
    ),
  )
  const forms: Record<Language, FormIndex> = {
    hebrew: indexForms(corpusByLanguage[0]),
    greek: indexForms(corpusByLanguage[1]),
    aramaic: indexForms(corpusByLanguage[2]),
  }
  const corpusTotal = corpusByLanguage.reduce((sum, rows) => sum + rows.length, 0)
  const allForms = new Map<string, Set<string>>()
  for (const index of Object.values(forms)) {
    for (const [number, bucket] of index.forms) {
      const target = allForms.get(number) ?? new Set<string>()
      for (const form of bucket) target.add(form)
      allForms.set(number, target)
    }
  }
  console.error(`references ${referenceRows.length}, corpus ${corpusTotal} in ${Date.now() - started}ms`)

  const occurrenceRows = await pageRows<OccurrenceRow>(
    supabase,
    'aramaic_occurrence_union',
    'origin,occurrence_id,strongs_number,form',
    'occurrence_id',
  )
  const aramaicCitedById = new Set<string>()
  {
    const citations = await pageRows<{ aramaic_word_id: string | null }>(
      supabase,
      'aramaic_occurrences',
      'aramaic_word_id',
      'id',
    )
    for (const row of citations) if (row.aramaic_word_id) aramaicCitedById.add(row.aramaic_word_id)
  }
  const aramaicCitedNumbers = new Set<string>()
  for (const row of occurrenceRows) if (row.strongs_number) aramaicCitedNumbers.add(row.strongs_number)

  const headwords = new Map<string, string[]>()
  const own = new Map<string, ReferenceSource>()
  for (const row of referenceRows) {
    if (!row.strongs_number) continue
    if (row.headword) headwords.set(row.strongs_number, [...(headwords.get(row.strongs_number) ?? []), row.headword])
    const language = languageOf(row.strongs_number, new Set(aramaicWords.map((word) => word.strongs_number)))
    const id = `${language}\u001f${row.strongs_number}`
    const entry = own.get(id) ?? { strongsNumber: row.strongs_number, text: '', works: [] }
    entry.text = `${entry.text} ${glossTokens(`${row.gloss ?? ''} ${row.body_text ?? ''}`).join(' ')}`.trim()
    if (!entry.works.includes(row.source_id)) entry.works.push(row.source_id)
    own.set(id, entry)
  }

  const wordsByLanguage: Record<Language, WordRow[]> = {
    hebrew: hebrewWords,
    greek: greekWords,
    aramaic: aramaicWords,
  }

  // ---- Check 1: lemma vs the forms its number actually cites --------------
  const lemmaFindings: LemmaFormFinding[] = []
  const noForms: Record<Language, number> = { hebrew: 0, greek: 0, aramaic: 0 }
  for (const language of ['hebrew', 'greek', 'aramaic'] as const) {
    for (const word of wordsByLanguage[language]) {
      if (!word.lemma || !hasLexicalLetters(word.lemma)) continue
      const bucket = forms[language].forms.get(word.strongs_number)
      if (!bucket || bucket.size === 0) {
        noForms[language] += 1
        continue
      }
      const sample = [...bucket]
      const coverage = lemmaCoverage(language, word.lemma, sample)
      if (coverage < 1) {
        lemmaFindings.push({
          language,
          strongsNumber: word.strongs_number,
          lemma: word.lemma,
          transliteration: word.transliteration,
          partOfSpeech: word.part_of_speech,
          frequency: word.frequency,
          forms: bucket.size,
          covered: Number(coverage.toFixed(2)),
          sample: sample.slice(0, 12),
        })
      }
    }
  }

  // ---- Check 2: lemma vs the reference headwords for the number ----------
  const referenceFindings: ReferenceFinding[] = []
  for (const language of ['hebrew', 'greek', 'aramaic'] as const) {
    for (const word of wordsByLanguage[language]) {
      if (!word.lemma || !hasLexicalLetters(word.lemma)) continue
      const words = headwords.get(word.strongs_number)
      if (!words || words.length === 0) continue
      if (referenceAgrees(language, word.lemma, words)) continue
      referenceFindings.push({
        language,
        strongsNumber: word.strongs_number,
        lemma: word.lemma,
        transliteration: word.transliteration,
        definition: word.definition,
        frequency: word.frequency,
        headwords: [...new Set(words)].slice(0, 6),
      })
    }
  }

  // ---- Check 3: one number, two lemmas -----------------------------------
  const hebrewByNumber = new Map(hebrewWords.map((word) => [word.strongs_number, word]))
  const splitFindings: Array<{
    strongsNumber: string
    hebrew: { lemma: string | null; transliteration: string | null; forms: number; supported: boolean }
    aramaic: { lemma: string | null; transliteration: string | null; forms: number; supported: boolean }
    supportedSide: 'hebrew' | 'aramaic' | 'neither' | 'both'
  }> = []
  /**
   * The same name in both tables (Belshazzar, Artaxerxes): legitimate, because a
   * name is cited from Hebrew verses and Aramaic verses under one number. Some
   * rows spell the variants in the lemma (`X, Y`) and the other table carries one
   * of them, so compare alternative by alternative on bare letters.
   */
  const sameName = (left: string | null, right: string | null) =>
    !!left &&
    !!right &&
    lemmaAlternatives('hebrew', left).some((words) =>
      lemmaAlternatives('hebrew', right).some(
        (other) => words.length === other.length && words.every((word, index) => sameLetters(word, other[index])),
      ),
    )
  for (const aramaic of aramaicWords) {
    const hebrew = hebrewByNumber.get(aramaic.strongs_number)
    if (!hebrew || hebrew.lemma === aramaic.lemma || sameName(hebrew.lemma, aramaic.lemma)) continue
    const support = (lemma: string | null) => {
      const bucket = allForms.get(aramaic.strongs_number)
      if (!lemma || !bucket || bucket.size === 0) return { forms: 0, supported: false }
      return { forms: bucket.size, supported: lemmaCoverage('hebrew', lemma, [...bucket]) >= 1 }
    }
    const h = support(hebrew.lemma)
    const a = support(aramaic.lemma)
    splitFindings.push({
      strongsNumber: aramaic.strongs_number,
      hebrew: { lemma: hebrew.lemma, transliteration: hebrew.transliteration, ...h },
      aramaic: { lemma: aramaic.lemma, transliteration: aramaic.transliteration, ...a },
      supportedSide:
        h.supported && a.supported ? 'both' : h.supported ? 'hebrew' : a.supported ? 'aramaic' : 'neither',
    })
  }

  // ---- Check 4: Aramaic rows no Aramaic occurrence cites -----------------
  const unattested = aramaicWords
    .filter(
      (word) =>
        !aramaicCitedById.has(word.id) && !aramaicCitedNumbers.has(word.strongs_number),
    )
    .map((word) => {
      const hebrew = hebrewByNumber.get(word.strongs_number)
      const references = headwords.get(word.strongs_number) ?? []
      return {
        strongsNumber: word.strongs_number,
        lemma: word.lemma,
        transliteration: word.transliteration,
        definition: word.definition?.split('\n')[0] ?? null,
        frequency: word.frequency,
        hebrewLemma: hebrew?.lemma ?? null,
        hebrewOccurrences: forms.hebrew.counts.get(word.strongs_number) ?? 0,
        referenceAgrees: word.lemma ? referenceAgrees('aramaic', word.lemma, references) : false,
        referenceHeadwords: [...new Set(references)].slice(0, 4),
        duplicateOfHebrew:
          Boolean(hebrew?.lemma) &&
          Boolean(word.lemma) &&
          writtenWords(hebrew!.lemma!).some((a) => writtenWords(word.lemma!).some((b) => wordCorresponds(a, b))),
      }
    })

  // ---- Check 5: head-gloss provenance (the standing guard) ---------------
  const aramaicNumbers = new Set(aramaicWords.map((word) => word.strongs_number))
  const foreign: Record<Language, ReferenceSource[]> = { hebrew: [], greek: [], aramaic: [] }
  for (const [id, source] of own) {
    const language = id.slice(0, id.indexOf('\u001f')) as Language
    foreign[language].push(source)
  }
  const glossFindings: Array<
    GlossVerdict & { language: Language; strongsNumber: string; lemma: string | null; partOfSpeech: string | null }
  > = []
  const glossCounts: Record<string, Record<string, number>> = {
    hebrew: {},
    aramaic: {},
    greek: { 'not-covered': greekWords.length },
  }
  for (const language of ['hebrew', 'aramaic'] as const) {
    for (const word of wordsByLanguage[language]) {
      const ownSource = own.get(`${language}\u001f${word.strongs_number}`) ?? null
      const verdict = classifyGloss(word.strongs_number, word.definition, ownSource, foreign[language])
      glossCounts[language][verdict.verdict] = (glossCounts[language][verdict.verdict] ?? 0) + 1
      if (['borrowed', 'ambiguous', 'unsupported'].includes(verdict.verdict)) {
        glossFindings.push({
          ...verdict,
          language,
          strongsNumber: word.strongs_number,
          lemma: word.lemma,
          partOfSpeech: word.part_of_speech,
        })
      }
    }
  }

  // ---- Check 6: place-name head on a word that inflects like a verb ------
  const placeShaped = glossFindings.filter((finding) => placeNameHead(finding.head))
  const implausible = placeShaped
    .map((finding) => {
      const index = forms[finding.language]
      const distinctForms = index.forms.get(finding.strongsNumber)?.size ?? 0
      const occurrences = index.counts.get(finding.strongsNumber) ?? 0
      return {
        ...finding,
        occurrences,
        distinctForms,
        implausible: inflectedLikeAVerb(occurrences, distinctForms),
      }
    })
    .filter((finding) => finding.implausible)

  // ---- Confirmed vs triage ------------------------------------------------
  const formsFailed = new Set(lemmaFindings.map((finding) => `${finding.language}:${finding.strongsNumber}`))
  const referenceFailed = new Set(referenceFindings.map((finding) => `${finding.language}:${finding.strongsNumber}`))
  const confirmed = lemmaFindings.filter((finding) =>
    referenceFailed.has(`${finding.language}:${finding.strongsNumber}`),
  )
  const confirmedReferenceOnly = referenceFindings.filter(
    (finding) => !formsFailed.has(`${finding.language}:${finding.strongsNumber}`),
  )

  const output = {
    generated_at: new Date().toISOString(),
    read_only: true,
    reference_rows: referenceRows.length,
    corpus_tokens: corpusTotal,
    words: {
      hebrew: hebrewWords.length,
      greek: greekWords.length,
      aramaic: aramaicWords.length,
    },
    triage_rule:
      'A row is a confirmed defect only when the written forms it is cited by do not cover its lemma AND its lemma is not a reference headword for the number. Reference-only and form-only flags are triage items: they are caused by inflection, alternate vocalisation or reference-work variants.',
    checks: {
      'lemma-vs-forms': {
        examined: hebrewWords.length + greekWords.length + aramaicWords.length,
        no_forms: noForms,
        flagged: lemmaFindings.length,
        by_language: countBy(lemmaFindings, (finding) => finding.language),
        findings: lemmaFindings,
      },
      'lemma-vs-reference': {
        examined: hebrewWords.length + greekWords.length + aramaicWords.length,
        flagged: referenceFindings.length,
        by_language: countBy(referenceFindings, (finding) => finding.language),
        findings: referenceFindings,
      },
      'number-split': {
        examined: aramaicWords.length,
        flagged: splitFindings.length,
        supported_side: countBy(splitFindings, (finding) => finding.supportedSide),
        findings: splitFindings,
      },
      'aramaic-unattested': {
        examined: aramaicWords.length,
        flagged: unattested.length,
        findings: unattested,
      },
      'gloss-provenance': {
        counts: glossCounts,
        borrowed: glossFindings.filter((finding) => finding.verdict === 'borrowed'),
        ambiguous: glossFindings.filter((finding) => finding.verdict === 'ambiguous'),
        unsupported: glossFindings.filter((finding) => finding.verdict === 'unsupported'),
      },
      'place-name-on-inflecting-word': {
        place_shaped: placeShaped.length,
        flagged: implausible.length,
        findings: implausible,
      },
    },
    verdict: {
      confirmed_lemma_vs_forms: confirmed,
      reference_only: confirmedReferenceOnly,
      forms_only: lemmaFindings.filter(
        (finding) => !referenceFailed.has(`${finding.language}:${finding.strongsNumber}`),
      ),
    },
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`)

  console.log(`words:                 ${JSON.stringify(output.words)}`)
  console.log(`corpus tokens:         ${corpusTotal}`)
  console.log(
    `lemma-vs-forms:        ${lemmaFindings.length} flagged ` +
      `(${JSON.stringify(output.checks['lemma-vs-forms'].by_language)}, no-forms ${JSON.stringify(noForms)})`,
  )
  console.log(
    `lemma-vs-reference:    ${referenceFindings.length} flagged ` +
      `(${JSON.stringify(output.checks['lemma-vs-reference'].by_language)})`,
  )
  console.log(`confirmed (both fail): ${confirmed.length}`)
  for (const finding of confirmed) {
    console.log(
      `  CONFIRMED ${finding.language[0].toUpperCase()} ${finding.strongsNumber} "${finding.lemma}" ` +
        `coverage ${finding.covered}: ${finding.sample.slice(0, 5).join(' ')}`,
    )
  }
  console.log(`reference-only triage: ${confirmedReferenceOnly.length}`)
  for (const finding of confirmedReferenceOnly) {
    console.log(
      `  REF ${finding.language[0].toUpperCase()} ${finding.strongsNumber} "${finding.lemma}" ` +
        `vs ${finding.headwords.slice(0, 2).join(' | ')}`,
    )
  }
  console.log(
    `number-split:          ${splitFindings.length} flagged ` +
      `(${JSON.stringify(output.checks['number-split'].supported_side)})`,
  )
  for (const finding of splitFindings) {
    console.log(
      `  ${finding.strongsNumber} H="${finding.hebrew.lemma}" (${finding.hebrew.supported ? 'yes' : 'no'}) / ` +
        `A="${finding.aramaic.lemma}" (${finding.aramaic.supported ? 'yes' : 'no'}) -> ${finding.supportedSide}`,
    )
  }
  console.log(`aramaic-unattested:    ${unattested.length} flagged`)
  for (const finding of unattested) {
    console.log(
      `  ${finding.strongsNumber} "${finding.lemma}" refs=${finding.referenceAgrees ? 'agree' : 'DISAGREE'} ` +
        `heb=${finding.hebrewOccurrences} dup=${finding.duplicateOfHebrew}`,
    )
  }
  console.log(
    `gloss:                 borrowed ${output.checks['gloss-provenance'].borrowed.length}, ` +
      `ambiguous ${output.checks['gloss-provenance'].ambiguous.length}, ` +
      `unsupported ${output.checks['gloss-provenance'].unsupported.length}`,
  )
  console.log(`place-on-inflecting:   ${implausible.length} flagged`)
  console.log(`output:                ${OUTPUT_PATH}`)

  if (process.argv.includes('--fail-on-defect')) {
    const fatal = confirmed.length + splitFindings.filter((f) => f.supportedSide === 'neither').length
    if (fatal > 0) {
      console.error(`FAIL: ${fatal} lexicon entries are inconsistent with the occurrences that cite them`)
      process.exitCode = 2
    }
  }
}

function languageOf(strongsNumber: string, aramaicNumbers: ReadonlySet<string>): Language {
  if (strongsNumber.startsWith('G')) return 'greek'
  return aramaicNumbers.has(strongsNumber) ? 'aramaic' : 'hebrew'
}

function countBy<T>(items: ReadonlyArray<T>, key: (item: T) => string): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of items) {
    const value = key(item)
    counts[value] = (counts[value] ?? 0) + 1
  }
  return counts
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
