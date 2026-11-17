/**
 * Offline eval harness for the commentary surface (docs/runtime-ai-verification.md
 * §4, phase 2). Same contract as the AIV harness in `harness.ts`:
 *
 *  1. assert the shipped 15,010-line corpus and the recorded oracle loaded;
 *  2. replay hand-labelled fixtures and fail when a label matches no claim, so
 *     a defect the extractor silently missed cannot count as caught;
 *  3. mutate clean fixtures on every run, print `caught/total` per class, and
 *     fail when a checkable class has no eligible injection;
 *  4. build a 2×2 per class and report Wilson 95% intervals;
 *  5. distinguish `unverifiable` (a commentary that made no checkable claim)
 *     from `verified` (at least one claim settled).
 *
 * No network, no model call. The captured fixture is a real generation; the
 * rest are synthetic or injected, and each says which in `provenance`.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { verifyCommentary } from '../../lib/verification'
import type {
  ClaimClass,
  ClaimResult,
  Language,
  NormalizedCommentaryPayload,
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

export interface CommentaryFixture {
  id: string
  provenance: string
  description: string
  reference: string
  language: Language
  /** Verses whose text the prompt already contained (passage + cross-refs). */
  suppliedRefs: string[]
  labels: FixtureLabel[]
  /** True only for the non-vacuity probe; a run with 0 claims must say so. */
  expectUnverifiable?: boolean
  payload: NormalizedCommentaryPayload
}

export interface CommentaryCaseRun {
  fixture: CommentaryFixture
  status: string
  claims: number
  independent: number
  echo: number
  results: ClaimResult[]
  stripped: number
  annotations: number
  blocked: boolean
  unmatchedLabels: FixtureLabel[]
  /** Claims with no label; scored as "the model said something true" like AIV. */
  unlabelled: number
}

export interface ClassScore {
  matrix: ConfusionMatrix
  precision: ReturnType<typeof precision>
  recall: ReturnType<typeof recall>
}

export interface CommentaryInjection {
  id: string
  /** Class the injected defect must produce. */
  class: ClaimClass
  field: string
  textIncludes?: string
  base: string
  mutate(payload: NormalizedCommentaryPayload): NormalizedCommentaryPayload
}

export interface CommentaryInjectionRun {
  injection: CommentaryInjection
  caught: boolean
  baselineContradictions: number
  matched: ClaimResult[]
}

export interface CommentaryEvalReport {
  cases: CommentaryCaseRun[]
  byClass: Map<ClaimClass, ClassScore>
  injections: CommentaryInjectionRun[]
  injectionByClass: Map<ClaimClass, { caught: number; total: number }>
  corpus: { total: number; byLanguage: Record<string, number> }
  oracleVerses: number
  oracleTokens: number
  totalClaims: number
  labelledClaims: number
  byLanguage: Record<string, number>
  problems: string[]
}

const FIXTURE_PATH = fileURLToPath(new URL('../fixtures/commentary-claims.jsonl', import.meta.url))

/**
 * The classes this surface actually extracts. Morphology, transliteration and
 * sense have no extractor here:
 *  - grammar terms need a structured "this note is about form X" field the
 *    commentary contract does not have (design §3.3 forbids regexing them);
 *  - transliteration and sense are weak/none and are not present in the
 *    structured draft.
 */
export const COMMENTARY_CHECKABLE_CLASSES: ClaimClass[] = [
  'citation-existence',
  'quote-occurrence',
  'lexical-form',
  'lexical-lemma',
  'lexical-strongs',
]

export function loadCommentaryFixtures(path = FIXTURE_PATH): CommentaryFixture[] {
  const text = readFileSync(path, 'utf8')
  const fixtures: CommentaryFixture[] = []
  for (const [index, line] of text.split('\n').entries()) {
    const trimmed = line.trim()
    if (!trimmed) continue
    let parsed: CommentaryFixture
    try {
      parsed = JSON.parse(trimmed) as CommentaryFixture
    } catch (error) {
      throw new Error(`commentary fixture line ${index + 1} is not JSON: ${(error as Error).message}`)
    }
    if (!parsed.id || !parsed.reference || !parsed.payload) {
      throw new Error(`commentary fixture line ${index + 1} is missing id/reference/payload`)
    }
    fixtures.push(parsed)
  }
  if (fixtures.length === 0) throw new Error('no commentary fixtures loaded')
  return fixtures
}

function verseKeyOf(reference: string): { book: string; chapter: number; verse: number } {
  const part = parseReference(reference)[0]
  if (!part) throw new Error(`fixture reference "${reference}" is not parseable`)
  const verse = part.verses?.[0]
  if (!verse) throw new Error(`fixture reference "${reference}" names no verse`)
  return { book: part.book, chapter: part.chapter, verse }
}

function matchesLabel(result: ClaimResult, label: FixtureLabel): boolean {
  if (result.claim.field !== label.field) return false
  if (label.class && claimClass(result.claim) !== label.class) return false
  if (label.textIncludes && !result.claim.text.includes(label.textIncludes)) return false
  return true
}

function humanVerdictFor(
  result: ClaimResult,
  labels: FixtureLabel[],
  used: Set<number>,
): { verdict: HandVerdict; labelled: boolean } {
  for (let index = 0; index < labels.length; index += 1) {
    if (used.has(index)) continue
    if (!matchesLabel(result, labels[index])) continue
    used.add(index)
    return { verdict: labels[index].verdict, labelled: true }
  }
  return {
    verdict: claimClass(result.claim) === 'sense' ? 'unverifiable' : 'supported',
    labelled: false,
  }
}

export async function runCommentaryFixture(
  fixture: CommentaryFixture,
  oracle: RecordedOracle,
): Promise<CommentaryCaseRun> {
  const { book, chapter, verse } = verseKeyOf(fixture.reference)
  const evidence = await oracle.verse(book, chapter, verse, fixture.language)
  if (!evidence || !evidence.tokens.length) {
    throw new Error(`oracle has no recorded verse for ${fixture.id} (${fixture.reference})`)
  }
  const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, fixture.language)
  if (!chapterLastVerse) {
    throw new Error(`oracle has no chapter length for ${fixture.id} (${book} ${chapter})`)
  }

  const outcome = await verifyCommentary({
    payload: fixture.payload,
    reference: fixture.reference,
    language: fixture.language,
    tokens: evidence.tokens,
    chapterLastVerse,
    oracle,
    origin: 'cache-recheck',
    suppliedRefs: fixture.suppliedRefs,
  })

  const used = new Set<number>()
  let unlabelled = 0
  for (const result of outcome.results) {
    const hand = humanVerdictFor(result, fixture.labels, used)
    if (!hand.labelled) unlabelled += 1
  }
  const unmatchedLabels = fixture.labels.filter((_, index) => !used.has(index))

  return {
    fixture,
    status: outcome.report.status,
    claims: outcome.report.claimsEvaluated,
    independent: outcome.report.independent,
    echo: outcome.report.echo,
    results: outcome.results,
    stripped: outcome.report.stripped.length,
    annotations: outcome.report.annotations.length,
    blocked: !!outcome.report.blocked,
    unmatchedLabels,
    unlabelled,
  }
}

function clone(payload: NormalizedCommentaryPayload): NormalizedCommentaryPayload {
  return JSON.parse(JSON.stringify(payload)) as NormalizedCommentaryPayload
}

function note(payload: NormalizedCommentaryPayload, section: 'lexical' | 'discourse' | 'theological' | 'historical'): string[] {
  payload.scholarlyNotes ??= {}
  payload.scholarlyNotes[section] ??= []
  return payload.scholarlyNotes[section]!
}

/**
 * Mutations of the two clean payloads, applied on every run. Each is the same
 * defect as the corresponding hand-labelled fixture, but run from the clean
 * base so a fixture cannot go stale and a passing base is proven first.
 */
export const COMMENTARY_INJECTIONS: CommentaryInjection[] = [
  {
    // `aiv-15`: eliding an article is unresolved by policy, so the injected
    // defect is a quotation that skips a clause.
    id: 'commentary-quote-dropped-clause',
    class: 'quote-occurrence',
    field: 'pastoralCommentary',
    textIncludes: 'Ἐν ἀρχῇ ἦν ὁ λόγος πρὸς τὸν θεόν',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      copy.pastoralCommentary +=
        ' John 1:1 opens with Ἐν ἀρχῇ ἦν ὁ λόγος πρὸς τὸν θεόν, and the rest follows.'
      return copy
    },
  },
  {
    id: 'commentary-hebrew-quote-absent',
    class: 'quote-occurrence',
    field: 'scholarlyNotes.lexical[3]',
    textIncludes: 'וַיֹּאמֶר',
    base: 'commentary-genesis-1-1-clean',
    mutate: (payload) => {
      const copy = clone(payload)
      note(copy, 'lexical').push(
        'Isaiah 53:5 reads וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר, which is not its wording.',
      )
      return copy
    },
  },
  {
    id: 'commentary-citation-out-of-range',
    class: 'citation-existence',
    field: 'citations[5].reference',
    textIncludes: 'John 1:99',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      copy.citations ??= []
      copy.citations.push({ reference: 'John 1:99', category: 'parallel', note: 'A final parallel.' })
      return copy
    },
  },
  {
    id: 'commentary-citation-miscite',
    class: 'quote-occurrence',
    field: 'pastoralCommentary',
    textIncludes: 'ὁ λόγος ἦν πρὸς τὸν θεόν',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      copy.pastoralCommentary += ' At the same time, John 1:2 reads ὁ λόγος ἦν πρὸς τὸν θεόν.'
      return copy
    },
  },
  {
    id: 'commentary-strongs-swap',
    class: 'lexical-strongs',
    field: 'scholarlyNotes.lexical[5]',
    textIncludes: 'G2316',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      note(copy, 'lexical').push('The term λόγος (G2316) is the Word in this verse.')
      return copy
    },
  },
  {
    id: 'commentary-fabricated-crossref',
    class: 'quote-occurrence',
    field: 'citations[5].note',
    textIncludes: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      copy.citations ??= []
      copy.citations.push({
        reference: 'Romans 3:24',
        category: 'parallel',
        note: 'As Romans 3:24 says, Ἐν ἀρχῇ ἦν ὁ λόγος.',
      })
      return copy
    },
  },
  {
    id: 'commentary-lexical-lemma-absent',
    class: 'lexical-lemma',
    field: 'scholarlyNotes.lexical[5]',
    textIncludes: 'ἀγάπη',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      note(copy, 'lexical').push('The noun ἀγάπη carries the sense of divine love in this verse.')
      return copy
    },
  },
  {
    // `aiv-12`: a bare word in prose is still a claim about the written form —
    // there is no lexical-category frame here, so it is not a lexeme claim.
    id: 'commentary-lexical-form-absent',
    class: 'lexical-form',
    field: 'scholarlyNotes.lexical[5]',
    textIncludes: 'ἀγάπη',
    base: 'commentary-john-1-1-captured',
    mutate: (payload) => {
      const copy = clone(payload)
      note(copy, 'lexical').push('As ἀγάπη shows, the passage is about love.')
      return copy
    },
  },
]

export async function runCommentaryInjection(
  injection: CommentaryInjection,
  fixtures: CommentaryFixture[],
  oracle: RecordedOracle,
): Promise<CommentaryInjectionRun> {
  const base = fixtures.find((fixture) => fixture.id === injection.base)
  if (!base) throw new Error(`injection ${injection.id} names unknown base ${injection.base}`)
  const baseline = await runCommentaryFixture(base, oracle)
  const baselineContradictions = baseline.results.filter(
    (result) => result.verdict === 'contradicted',
  ).length

  const mutated: CommentaryFixture = {
    ...base,
    id: `${base.id}__injected__${injection.id}`,
    labels: [],
    expectUnverifiable: false,
    payload: injection.mutate(clone(base.payload)),
  }
  const run = await runCommentaryFixture(mutated, oracle)
  const matched = run.results.filter((result) => {
    if (result.verdict !== 'contradicted') return false
    if (claimClass(result.claim) !== injection.class) return false
    if (result.claim.field !== injection.field) return false
    if (injection.textIncludes && !result.claim.text.includes(injection.textIncludes)) return false
    return true
  })
  return { injection, caught: matched.length > 0, baselineContradictions, matched }
}

export async function runCommentaryEval(
  fixtures = loadCommentaryFixtures(),
  options: { injections?: boolean } = {},
): Promise<CommentaryEvalReport> {
  const problems: string[] = []
  const corpus = assertShippedCorpus()
  const snapshot = loadSnapshot()
  assertOracleNonEmpty(snapshot)
  const oracle = new RecordedOracle(snapshot)

  const cases: CommentaryCaseRun[] = []
  const byLanguage: Record<string, number> = {}
  let totalClaims = 0
  let labelledClaims = 0

  for (const fixture of fixtures) {
    const run = await runCommentaryFixture(fixture, oracle)
    cases.push(run)
    totalClaims += run.results.length
    labelledClaims += fixture.labels.length
    byLanguage[fixture.language] = (byLanguage[fixture.language] ?? 0) + run.results.length

    if (run.unmatchedLabels.length > 0) {
      problems.push(
        `${fixture.id}: ${run.unmatchedLabels.length} hand label(s) matched no claim: ` +
          run.unmatchedLabels.map((label) => `${label.field}/${label.class ?? '*'}`).join(', '),
      )
    }
    if (fixture.expectUnverifiable) {
      if (run.status !== 'unverifiable' || run.claims !== 0) {
        problems.push(
          `${fixture.id}: expected unverifiable with 0 claims, got ${run.status} with ${run.claims}`,
        )
      }
    } else if (run.claims === 0) {
      problems.push(`${fixture.id}: extracted zero claims`)
    } else if (run.status === 'unverifiable') {
      problems.push(`${fixture.id}: nothing was settled; reported unverifiable (vacuity)`)
    }

    const clean = fixture.labels.every((label) => label.verdict !== 'contradicted')
    if (clean) {
      const contradicted = run.results.filter((result) => result.verdict === 'contradicted')
      if (contradicted.length > 0) {
        problems.push(`${fixture.id}: clean fixture contradicted ${contradicted.length} claim(s)`)
      }
    }
    // A contradiction that no hand label predicted is a false positive, even
    // when the sample is small; the measured table would also see it as an FP,
    // but fail the run so it cannot be quietly averaged away.
    for (const result of run.results.filter((entry) => entry.verdict === 'contradicted')) {
      const label = fixture.labels.find(
        (entry) =>
          entry.field === result.claim.field &&
          (!entry.class || claimClass(result.claim) === entry.class) &&
          (!entry.textIncludes || result.claim.text.includes(entry.textIncludes)),
      )
      if (!label) problems.push(`${fixture.id}: contradiction at ${result.claim.field} has no label`)
      else if (label.verdict !== 'contradicted') {
        problems.push(`${fixture.id}: contradiction at ${result.claim.field} is labelled supported`)
      }
    }
  }

  const byClass = new Map<ClaimClass, ClassScore>()
  for (const run of cases) {
    const used = new Set<number>()
    for (const result of run.results) {
      const hand = humanVerdictFor(result, run.fixture.labels, used)
      if (hand.verdict === 'unverifiable') continue
      const cls = claimClass(result.claim)
      const score =
        byClass.get(cls) ?? {
          matrix: emptyMatrix(),
          precision: precision(emptyMatrix()),
          recall: recall(emptyMatrix()),
        }
      addToMatrix(score.matrix, result.verdict === 'contradicted', hand.verdict === 'contradicted')
      byClass.set(cls, score)
    }
  }
  for (const score of byClass.values()) {
    score.precision = precision(score.matrix)
    score.recall = recall(score.matrix)
  }

  // Non-vacuity per rule: every checkable class needs at least one labelled
  // positive and one labelled negative. A rule with no failing fixture is
  // unproven; a rule with no passing fixture cannot measure precision.
  for (const cls of COMMENTARY_CHECKABLE_CLASSES) {
    const score = byClass.get(cls)
    if (!score) {
      problems.push(`checkable class ${cls} produced no claims`)
      continue
    }
    const positives = cases
      .flatMap((run) => run.fixture.labels)
      .filter((label) => label.class === cls && label.verdict === 'contradicted').length
    const negatives = cases
      .flatMap((run) => run.fixture.labels)
      .filter((label) => label.class === cls && label.verdict === 'supported').length
    if (positives === 0) problems.push(`checkable class ${cls} has no contradictory fixture`)
    if (negatives === 0) problems.push(`checkable class ${cls} has no supporting fixture`)
  }

  const injections: CommentaryInjectionRun[] = []
  for (const injection of options.injections === false ? [] : COMMENTARY_INJECTIONS) {
    const run = await runCommentaryInjection(injection, fixtures, oracle)
    injections.push(run)
    if (run.baselineContradictions > 0) {
      problems.push(
        `${injection.id}: base fixture already contradicts ${run.baselineContradictions} claim(s)`,
      )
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
  for (const cls of COMMENTARY_CHECKABLE_CLASSES) {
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
    totalClaims,
    labelledClaims,
    byLanguage,
    problems,
  }
}

export function commentaryInjectionTable(report: CommentaryEvalReport): string {
  const rows: string[] = ['class                 caught/total']
  for (const cls of COMMENTARY_CHECKABLE_CLASSES) {
    const entry = report.injectionByClass.get(cls)
    if (!entry) continue
    rows.push(`${cls.padEnd(21)} ${entry.caught}/${entry.total}`)
  }
  return rows.join('\n')
}

export function commentaryStatusTable(report: CommentaryEvalReport): string {
  const rows: string[] = ['fixture                              status        claims  indep  echo']
  for (const run of report.cases) {
    rows.push(
      [
        run.fixture.id.padEnd(36),
        run.status.padEnd(13),
        String(run.claims).padStart(6),
        String(run.independent).padStart(6),
        String(run.echo).padStart(5),
      ].join(' '),
    )
  }
  return rows.join('\n')
}

export function commentaryScoreTable(report: CommentaryEvalReport): string {
  const rows: string[] = ['class                  n   TP  FP  FN  TN  precision               recall']
  for (const cls of [...report.byClass.keys()].sort()) {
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
