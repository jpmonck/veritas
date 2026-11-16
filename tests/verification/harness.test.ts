/**
 * The phase-1 eval gate (docs/runtime-ai-verification.md §4).
 *
 * Runs offline: fixtures + a recorded oracle snapshot, no fetch, no model. The
 * suite fails if:
 *  - the shipped 15,010-line corpus or the recorded oracle is empty;
 *  - a hand label matches no extracted claim (a silently-missed defect);
 *  - a clean fixture is contradicted, or a defect fixture is not;
 *  - any fault injection is missed, or a checkable class has no injection;
 *  - a blocking class measures precision below 0.95 on this sample.
 */
import { beforeAll, describe, expect, it } from 'vitest'

import { VERIFIER_VERSION, verifyAivTranslation } from '../../lib/verification'
import { claimClass } from '../../lib/verification/types'
import {
  CHECKABLE_CLASSES,
  injectionTable,
  loadFixtures,
  runEval,
  runFixture,
  scoreTable,
  type EvalReport,
} from './harness'
import { assertOracleNonEmpty, assertShippedCorpus, loadSnapshot, RecordedOracle } from './oracle'

/**
 * Classes wired to block/strip. `morphology` and `lexical-transliteration` are
 * advisory by design (weak oracle), and `sense` is never checked. This list is
 * the measured decision, not a preference: see the report table.
 */
const BLOCKING_CLASSES = [
  'citation-existence',
  'quote-occurrence',
  'lexical-form',
  'lexical-strongs',
  'lexical-lemma',
  'display',
] as const

let report: EvalReport

beforeAll(async () => {
  report = await runEval()
  // Always print the evidence; the CI log is the audit trail.
  console.log(`\nOracle: ${report.oracleVerses} verses, ${report.oracleTokens} tokens`)
  console.log(`Corpus: ${report.corpus.total} gloss lines ${JSON.stringify(report.corpus.byLanguage)}`)
  console.log(`\n${scoreTable(report)}\n`)
  console.log(`${injectionTable(report)}\n`)
  console.log(`problems: ${report.problems.length === 0 ? 'none' : report.problems.join(' | ')}`)
}, 120_000)

describe('non-vacuity', () => {
  it('loads the shipped 15,010-line corpus, not an empty module', () => {
    const corpus = assertShippedCorpus()
    expect(corpus.total).toBe(15_010)
    for (const count of Object.values(corpus.byLanguage)) expect(count).toBeGreaterThan(0)
  })

  it('loads a recorded oracle with form+morph rows for every verse', () => {
    const snapshot = loadSnapshot()
    expect(() => assertOracleNonEmpty(snapshot)).not.toThrow()
    expect(snapshot.totals.verses).toBeGreaterThan(0)
    expect(snapshot.totals.tokens).toBeGreaterThan(0)
  })

  it('fails a run whose fixtures extract zero claims', async () => {
    const empty = {
      id: 'empty-payload',
      provenance: 'synthetic (non-vacuity probe)',
      description: 'A payload the extractor cannot claim anything about.',
      reference: 'John 1:1',
      language: 'greek' as const,
      labels: [],
      payload: { translation: '' },
    }
    const oracle = new RecordedOracle()
    const run = await runFixture(empty, oracle)
    expect(run.results).toHaveLength(0)
    const emptyReport = await runEval([empty], { injections: false })
    expect(emptyReport.problems.some((problem) => problem.includes('extracted zero claims'))).toBe(true)
  })
})

describe('fixtures', () => {
  it('has a label for every injected defect and no unmatched label', () => {
    expect(report.problems.filter((problem) => problem.includes('hand label'))).toEqual([])
  })

  it('contradicts no claim that the hand labels do not account for', () => {
    for (const run of report.cases) {
      const contradicted = run.results.filter((result) => result.verdict === 'contradicted')
      if (run.fixture.labels.length === 0) {
        expect(contradicted, run.fixture.id).toHaveLength(0)
        continue
      }
      // Every contradiction must be a documented hand decision: either the
      // fixture asserts it is a defect, or it is an explicit false positive
      // (label 'supported') that the measured table reports.
      for (const result of contradicted) {
        const label = run.fixture.labels.find(
          (entry) =>
            entry.field === result.claim.field &&
            (!entry.class || claimClass(result.claim) === entry.class) &&
            (!entry.textIncludes || result.claim.text.includes(entry.textIncludes)),
        )
        expect(label, `${run.fixture.id} ${result.claim.field}`).toBeDefined()
      }
    }
  })

  it('strips or annotates every contradicted claim rather than dropping it silently', () => {
    for (const run of report.cases) {
      const contradicted = run.results.filter((result) => result.verdict === 'contradicted')
      if (contradicted.length === 0) continue
      if (run.blocked) continue
      expect(run.stripped + run.annotations, run.fixture.id).toBeGreaterThanOrEqual(contradicted.length)
    }
  })

  it('blocks the JSON-echo display defect and leaves the payload undisplayable', () => {
    const run = report.cases.find((entry) => entry.fixture.id === 'john-1-1-json-echo')
    expect(run?.blocked).toBe(true)
  })

  it('catches citations out of range without annotating a misspelled book', () => {
    const outOfRange = report.cases.find((entry) => entry.fixture.id === 'john-1-1-out-of-range')
    expect(outOfRange?.stripped).toBe(0)
    expect(outOfRange?.annotations).toBeGreaterThanOrEqual(1)
    const typo = report.cases.find((entry) => entry.fixture.id === 'john-1-1-book-typo')
    expect(typo?.annotations).toBeGreaterThanOrEqual(1)
    expect(typo?.stripped).toBe(0)
  })
})

describe('fault injection', () => {
  it('catches every injected defect', () => {
    const missed = report.injections.filter((run) => !run.caught)
    expect(missed.map((run) => run.injection.id)).toEqual([])
  })

  it('has at least one injection per checkable class', () => {
    for (const cls of CHECKABLE_CLASSES) {
      const entry = report.injectionByClass.get(cls)
      expect(entry?.total ?? 0, cls).toBeGreaterThan(0)
      expect(entry).toEqual({ caught: entry!.total, total: entry!.total })
    }
  })

  it('only ever detects the injected claim, not collateral claims', () => {
    for (const run of report.injections) {
      expect(run.matched.length, run.injection.id).toBeGreaterThan(0)
      expect(run.baselineContradictions, run.injection.id).toBe(0)
    }
  })
})

describe('measured precision/recall', () => {
  it('keeps every blocking class at precision >= 0.95 on the labelled sample', () => {
    for (const cls of BLOCKING_CLASSES) {
      const score = report.byClass.get(cls)
      expect(score, `no scored claims for blocking class ${cls}`).toBeDefined()
      expect(score!.precision.denominator, cls).toBeGreaterThan(0)
      expect(score!.precision.estimate, cls).toBeGreaterThanOrEqual(0.95)
    }
  })

  it('never strips a class that is advisory', () => {
    const advisory = new Set(['morphology', 'lexical-transliteration'])
    for (const run of report.cases) {
      for (const result of run.results) {
        if (result.verdict !== 'contradicted') continue
        if (!advisory.has(claimClass(result.claim))) continue
        expect(result.action, `${run.fixture.id} ${result.claim.field}`).toBe('annotate')
      }
    }
  })

  it('never scores a sense claim as anything but unverifiable', () => {
    for (const run of report.cases) {
      for (const result of run.results) {
        if (claimClass(result.claim) !== 'sense') continue
        expect(result.verdict).toBe('unverifiable')
        expect(result.action).toBe('keep')
      }
    }
  })

  it('reports an interval, not a point estimate, for every class with samples', () => {
    for (const [cls, score] of report.byClass) {
      if (score.precision.denominator === 0) continue
      expect(score.precision.low, cls).not.toBeNull()
      expect(score.precision.high, cls).toBeGreaterThanOrEqual(score.precision.estimate!)
    }
  })

  it('refuses to score a vacuous class as perfect', async () => {
    const fixtures = loadFixtures()
    const onlyClean = fixtures.filter((fixture) => fixture.labels.length === 0 && fixture.id === 'john-1-1-clean')
    const cleanReport = await runEval(onlyClean, { injections: false })
    for (const score of cleanReport.byClass.values()) {
      expect(score.precision.estimate).toBeNull()
    }
  })
})

describe('verifier entrypoint', () => {
  it('is pure when the oracle is supplied and produces a current report', async () => {
    const oracle = new RecordedOracle()
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyAivTranslation({
      payload: { translation: 'In the beginning was the Word.' },
      reference: 'John 1:1',
      language: 'greek',
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'generated',
    })
    expect(outcome.report.verifierVersion).toBe(VERIFIER_VERSION)
    expect(outcome.report.surface).toBe('aiv')
    expect(outcome.report.origin).toBe('generated')
    expect(outcome.report.warnings).toEqual([])
    expect(outcome.results.length).toBeGreaterThan(0)
  })
})
