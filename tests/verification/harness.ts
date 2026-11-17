/**
 * Offline eval harness for the AIV verifier (docs/runtime-ai-verification.md
 * §4). Every run:
 *
 *  1. asserts the shipped corpus (15,010 gloss lines) and the recorded oracle
 *     actually loaded — a verifier over an empty oracle passes everything;
 *  2. replays the hand-labelled fixtures and checks that every label matched a
 *     claim, so a defect the extractor silently missed cannot count as caught;
 *  3. mutates clean fixtures on every run and requires each injected defect to
 *     be caught, printing `caught/total` per class and failing on a zero-sample
 *     class;
 *  4. builds the 2×2 per class and reports Wilson 95% intervals.
 *
 * There is no network and no model call in this file.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { verifyAivTranslation } from '../../lib/verification'
import type {
  ClaimClass,
  ClaimResult,
  Language,
  NormalizedAivPayload,
  VerseToken,
} from '../../lib/verification/types'
import { claimClass } from '../../lib/verification/types'
import { parseReference } from '../../scripts/lib/scripture-reference'

import {
  addToMatrix,
  emptyMatrix,
  formatInterval,
  precision,
  recall,
  type ConfusionMatrix,
} from './metrics'
import { assertOracleNonEmpty, assertShippedCorpus, loadSnapshot, RecordedOracle } from './oracle'

export type HandVerdict = 'supported' | 'contradicted' | 'unverifiable'

export interface FixtureLabel {
  field: string
  class?: ClaimClass
  textIncludes?: string
  verdict: HandVerdict
  note?: string
}

export interface Fixture {
  id: string
  provenance: string
  description: string
  reference: string
  language: Language
  labels: FixtureLabel[]
  payload: NormalizedAivPayload
}

export interface CaseRun {
  fixture: Fixture
  results: ClaimResult[]
  stripped: number
  annotations: number
  blocked: boolean
  unmatchedLabels: FixtureLabel[]
}

export interface ClassScore {
  matrix: ConfusionMatrix
  precision: ReturnType<typeof precision>
  recall: ReturnType<typeof recall>
}

export interface EvalReport {
  cases: CaseRun[]
  byClass: Map<ClaimClass, ClassScore>
  injections: InjectionRun[]
  injectionByClass: Map<ClaimClass, { caught: number; total: number }>
  corpus: { total: number; byLanguage: Record<string, number> }
  oracleVerses: number
  oracleTokens: number
  problems: string[]
}

export interface Injection {
  id: string
  /** Class the injected defect must produce. */
  class: ClaimClass
  field: string
  textIncludes?: string
  base: string
  mutate(payload: NormalizedAivPayload): NormalizedAivPayload
}

export interface InjectionRun {
  injection: Injection
  caught: boolean
  baselineContradictions: number
  matched: ClaimResult[]
}

const FIXTURE_PATH = fileURLToPath(new URL('../fixtures/runtime-claims.jsonl', import.meta.url))

export const CHECKABLE_CLASSES: ClaimClass[] = [
  'citation-existence',
  'quote-occurrence',
  'lexical-form',
  'lexical-strongs',
  'lexical-lemma',
  'lexical-transliteration',
  'morphology',
  'display',
]

/** `sense` is recorded but never scored: no oracle exists for a gloss. */
export const UNVERIFIABLE_CLASSES: ClaimClass[] = ['sense']

export function loadFixtures(path = FIXTURE_PATH): Fixture[] {
  const text = readFileSync(path, 'utf8')
  const fixtures: Fixture[] = []
  for (const [index, line] of text.split('\n').entries()) {
    const trimmed = line.trim()
    if (!trimmed) continue
    let parsed: Fixture
    try {
      parsed = JSON.parse(trimmed) as Fixture
    } catch (error) {
      throw new Error(`fixture line ${index + 1} is not JSON: ${(error as Error).message}`)
    }
    if (!parsed.id || !parsed.reference || !parsed.payload) {
      throw new Error(`fixture line ${index + 1} is missing id/reference/payload`)
    }
    fixtures.push(parsed)
  }
  if (fixtures.length === 0) throw new Error('no fixtures loaded')
  return fixtures
}

function verseKeyOf(reference: string): { book: string; chapter: number; verse: number } {
  const part = parseReference(reference)[0]
  if (!part) throw new Error(`fixture reference "${reference}" is not parseable`)
  const verse = part.verses?.[0]
  if (!verse) throw new Error(`fixture reference "${reference}" names no verse`)
  return { book: part.book, chapter: part.chapter, verse }
}

async function evidenceFor(
  oracle: RecordedOracle,
  fixture: Fixture,
): Promise<{ tokens: VerseToken[]; chapterLastVerse: number | null }> {
  const { book, chapter, verse } = verseKeyOf(fixture.reference)
  const evidence = await oracle.verse(book, chapter, verse, fixture.language)
  if (!evidence) {
    throw new Error(`oracle has no recorded verse for ${fixture.id} (${fixture.reference})`)
  }
  const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, fixture.language)
  if (!chapterLastVerse) {
    throw new Error(`oracle has no chapter length for ${fixture.id} (${book} ${chapter})`)
  }
  return { tokens: evidence.tokens, chapterLastVerse }
}

function matchesLabel(result: ClaimResult, label: FixtureLabel): boolean {
  if (result.claim.field !== label.field) return false
  if (label.class && claimClass(result.claim) !== label.class) return false
  if (label.textIncludes && !result.claim.text.includes(label.textIncludes)) return false
  return true
}

function humanVerdictFor(result: ClaimResult, labels: FixtureLabel[], used: Set<number>): HandVerdict {
  for (let index = 0; index < labels.length; index += 1) {
    if (used.has(index)) continue
    if (!matchesLabel(result, labels[index])) continue
    used.add(index)
    return labels[index].verdict
  }
  // Unlabelled claims are supported by construction: a fixture only carries a
  // label when the hand label differs from "the model said something true".
  return claimClass(result.claim) === 'sense' ? 'unverifiable' : 'supported'
}

export async function runFixture(fixture: Fixture, oracle: RecordedOracle): Promise<CaseRun> {
  const { tokens, chapterLastVerse } = await evidenceFor(oracle, fixture)
  const outcome = await verifyAivTranslation({
    payload: fixture.payload,
    reference: fixture.reference,
    language: fixture.language,
    tokens,
    chapterLastVerse,
    oracle,
    origin: 'cache-recheck',
  })
  const used = new Set<number>()
  const unmatchedLabels: FixtureLabel[] = []
  const results = outcome.results
  for (const result of results) humanVerdictFor(result, fixture.labels, used)
  fixture.labels.forEach((label, index) => {
    if (!used.has(index)) unmatchedLabels.push(label)
  })
  return {
    fixture,
    results,
    stripped: outcome.report.stripped.length,
    annotations: outcome.report.annotations.length,
    blocked: !!outcome.report.blocked,
    unmatchedLabels,
  }
}

function clone(payload: NormalizedAivPayload): NormalizedAivPayload {
  return JSON.parse(JSON.stringify(payload)) as NormalizedAivPayload
}

function study(payload: NormalizedAivPayload, index: number): Record<string, unknown> {
  const studies = payload.wordStudies
  if (!Array.isArray(studies) || !studies[index] || typeof studies[index] !== 'object') {
    throw new Error(`injection base has no wordStudies[${index}]`)
  }
  return studies[index] as Record<string, unknown>
}

function setStudyField(payload: NormalizedAivPayload, index: number, property: string, value: unknown): void {
  study(payload, index)[property] = value
}

function setInsight(payload: NormalizedAivPayload, index: number, value: string): void {
  if (!Array.isArray(payload.insights)) throw new Error('injection base has no insights')
  payload.insights[index] = value
}

/**
 * Mutations of the two clean payloads. They are applied on every run rather
 * than stored pre-mutated, so a fixture cannot go stale and a passing fixture
 * is proven to be a passing baseline first.
 */
export const INJECTIONS: Injection[] = [
  {
    // `aiv-15`: eliding a postpositive particle, copula, article or pronoun is
    // graded unresolved, not contradicted, so the defect this injection must
    // carry is a quotation that skips a clause rather than a dropped article.
    id: 'quote-dropped-clause',
    class: 'quote-occurrence',
    field: 'insights[0]',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setInsight(
        copy,
        0,
        'John 1:1 opens with Ἐν ἀρχῇ ἦν ὁ λόγος πρὸς τὸν θεόν, placing the Word in the beginning.',
      )
      return copy
    },
  },
  {
    id: 'quote-citation-shift',
    class: 'quote-occurrence',
    field: 'insights[0]',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setInsight(copy, 0, 'John 1:2 opens with Ἐν ἀρχῇ ἦν ὁ λόγος, placing the Word in the beginning.')
      return copy
    },
  },
  {
    id: 'strongs-swap',
    class: 'lexical-strongs',
    field: 'wordStudies[0].strongs',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'word', 'λόγος (G2316)')
      return copy
    },
  },
  {
    // `aiv-12`: a word study's header names the entry, so this injection is a
    // lexeme claim; it must still be caught.
    id: 'lexeme-absent',
    class: 'lexical-lemma',
    field: 'wordStudies[0].word',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'word', 'ἀγάπη')
      return copy
    },
  },
  {
    // A bare word in prose carries no lexeme frame, so it stays a claim about
    // the written form. This keeps the class exercised.
    id: 'form-absent',
    class: 'lexical-form',
    field: 'insights[0]',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setInsight(copy, 0, 'Here ἀγάπη carries the sense of divine love.')
      return copy
    },
  },
  {
    id: 'lemma-swap',
    class: 'lexical-lemma',
    field: 'wordStudies[0].lemma',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'lemma', 'θεός')
      return copy
    },
  },
  {
    id: 'tense-swap',
    class: 'morphology',
    field: 'wordStudies[1].contextualMeaning',
    textIncludes: 'aorist',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 1, 'contextualMeaning', 'ἦν is an aorist verb, describing continuing existence.')
      return copy
    },
  },
  {
    id: 'transliteration-swap',
    class: 'lexical-transliteration',
    field: 'wordStudies[0].transliteration',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'transliteration', 'theos')
      return copy
    },
  },
  {
    id: 'citation-out-of-range',
    class: 'citation-existence',
    field: 'insights[1]',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setInsight(copy, 1, 'The Word is θεός. Compare John 1:99 for a parallel.')
      return copy
    },
  },
  {
    id: 'display-json-echo',
    class: 'display',
    field: 'translation',
    base: 'john-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      copy.translation = '{"translation":"In the beginning was the Word","insights":[]}'
      return copy
    },
  },
  {
    id: 'hebrew-stem-piel',
    class: 'morphology',
    field: 'wordStudies[0].contextualMeaning',
    textIncludes: 'Piel',
    base: 'genesis-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'contextualMeaning', 'בָּרָא is a Piel verb with God as its subject.')
      return copy
    },
  },
  {
    id: 'aramaic-stem-pael',
    class: 'morphology',
    field: 'wordStudies[0].contextualMeaning',
    textIncludes: 'Pael',
    base: 'daniel-7-13-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      setStudyField(copy, 0, 'contextualMeaning', 'חָזֵה is a Pael participle.')
      return copy
    },
  },
]

export async function runInjection(
  injection: Injection,
  fixtures: Fixture[],
  oracle: RecordedOracle,
): Promise<InjectionRun> {
  const base = fixtures.find((fixture) => fixture.id === injection.base)
  if (!base) throw new Error(`injection ${injection.id} names unknown base ${injection.base}`)
  const baseline = await runFixture(base, oracle)
  const baselineContradictions = baseline.results.filter((result) => result.verdict === 'contradicted').length

  const mutated: Fixture = {
    ...base,
    id: `${base.id}__injected__${injection.id}`,
    labels: [],
    payload: injection.mutate(clone(base.payload)),
  }
  const run = await runFixture(mutated, oracle)
  const matched = run.results.filter((result) => {
    if (result.verdict !== 'contradicted') return false
    if (claimClass(result.claim) !== injection.class) return false
    if (result.claim.field !== injection.field) return false
    if (injection.textIncludes && !result.claim.text.includes(injection.textIncludes)) return false
    return true
  })
  return { injection, caught: matched.length > 0, baselineContradictions, matched }
}

export async function runEval(
  fixtures = loadFixtures(),
  options: { injections?: boolean } = {},
): Promise<EvalReport> {
  const problems: string[] = []
  const corpus = assertShippedCorpus()
  const snapshot = loadSnapshot()
  assertOracleNonEmpty(snapshot)
  const oracle = new RecordedOracle(snapshot)

  const cases: CaseRun[] = []
  for (const fixture of fixtures) {
    const run = await runFixture(fixture, oracle)
    cases.push(run)
    if (run.unmatchedLabels.length > 0) {
      problems.push(
        `${fixture.id}: ${run.unmatchedLabels.length} hand label(s) matched no claim: ` +
          run.unmatchedLabels.map((label) => `${label.field}/${label.class ?? '*'}`).join(', '),
      )
    }
    if (run.results.length === 0) problems.push(`${fixture.id}: extracted zero claims`)
  }

  const byClass = new Map<ClaimClass, ClassScore>()
  for (const run of cases) {
    const used = new Set<number>()
    for (const result of run.results) {
      const hand = humanVerdictFor(result, run.fixture.labels, used)
      if (hand === 'unverifiable') continue
      const cls = claimClass(result.claim)
      const score = byClass.get(cls) ?? { matrix: emptyMatrix(), precision: precision(emptyMatrix()), recall: recall(emptyMatrix()) }
      addToMatrix(score.matrix, result.verdict === 'contradicted', hand === 'contradicted')
      byClass.set(cls, score)
    }
  }
  for (const score of byClass.values()) {
    score.precision = precision(score.matrix)
    score.recall = recall(score.matrix)
  }

  const injections: InjectionRun[] = []
  for (const injection of options.injections === false ? [] : INJECTIONS) {
    const run = await runInjection(injection, fixtures, oracle)
    injections.push(run)
    if (run.baselineContradictions > 0) {
      problems.push(`${injection.id}: base fixture already contradicts ${run.baselineContradictions} claim(s)`)
    }
    if (!run.caught) problems.push(`${injection.id}: injected ${injection.class} defect was not caught`)
  }

  const injectionByClass = new Map<ClaimClass, { caught: number; total: number }>()
  for (const run of injections) {
    const entry = injectionByClass.get(run.injection.class) ?? { caught: 0, total: 0 }
    entry.total += 1
    if (run.caught) entry.caught += 1
    injectionByClass.set(run.injection.class, entry)
  }
  for (const cls of CHECKABLE_CLASSES) {
    const entry = injectionByClass.get(cls)
    if (!entry || entry.total === 0) problems.push(`no fault injection for checkable class ${cls}`)
  }

  return {
    cases,
    byClass,
    injections,
    injectionByClass,
    corpus,
    oracleVerses: snapshot.totals.verses,
    oracleTokens: snapshot.totals.tokens,
    problems,
  }
}

export function injectionTable(report: EvalReport): string {
  const rows: string[] = ['class                 caught/total']
  for (const cls of [...CHECKABLE_CLASSES, ...UNVERIFIABLE_CLASSES]) {
    const entry = report.injectionByClass.get(cls)
    if (!entry) continue
    rows.push(`${cls.padEnd(21)} ${entry.caught}/${entry.total}`)
  }
  return rows.join('\n')
}

export function scoreTable(report: EvalReport): string {
  const rows: string[] = ['class                  n   TP  FP  FN  TN  precision               recall']
  const classes = [...report.byClass.keys()].sort()
  for (const cls of classes) {
    const score = report.byClass.get(cls)!
    const m = score.matrix
    const n = m.truePositive + m.falsePositive + m.falseNegative + m.trueNegative
    rows.push(
      [
        cls.padEnd(22),
        String(n).padStart(2),
        String(m.truePositive).padStart(3),
        String(m.falsePositive).padStart(3),
        String(m.falseNegative).padStart(3),
        String(m.trueNegative).padStart(3),
        formatInterval(score.precision).padEnd(23),
        formatInterval(score.recall),
      ].join(' '),
    )
  }
  return rows.join('\n')
}
