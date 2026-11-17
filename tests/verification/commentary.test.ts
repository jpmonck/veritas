/**
 * The phase-2 eval gate (docs/runtime-ai-verification.md §4).
 *
 * Runs offline: fixtures + the recorded oracle, no fetch, no model. The suite
 * fails if:
 *  - the shipped 15,010-line corpus or the recorded oracle is empty;
 *  - a commentary with no checkable claim is reported as verified;
 *  - a hand label matches no extracted claim;
 *  - a clean commentary is contradicted, or a defect is not;
 *  - any fault injection is missed, or a checkable class has no injection;
 *  - a blocking class measures precision below 0.95 on this sample.
 */
import { beforeAll, describe, expect, it } from 'vitest'

import { verifyCommentary } from '../../lib/verification'
import { claimClass } from '../../lib/verification/types'
import {
  COMMENTARY_CHECKABLE_CLASSES,
  commentaryInjectionTable,
  commentaryScoreTable,
  commentaryStatusTable,
  loadCommentaryFixtures,
  runCommentaryEval,
  runCommentaryFixture,
  type CommentaryEvalReport,
} from './commentary-harness'
import { assertOracleNonEmpty, assertShippedCorpus, loadSnapshot, RecordedOracle } from './oracle'

/**
 * Classes wired to strip. The measured decision, not a preference: every one
 * is at precision 1.000 on this sample (see the printed table). Nothing on this
 * surface is advisory because nothing weak survived extraction: grammar terms
 * and sense are not extracted at all.
 */
const BLOCKING_CLASSES = [
  'citation-existence',
  'quote-occurrence',
  'lexical-form',
  'lexical-lemma',
  'lexical-strongs',
] as const

let report: CommentaryEvalReport

beforeAll(async () => {
  report = await runCommentaryEval()
  // Always print the evidence; the CI log is the audit trail.
  console.log(`\nCommentary oracle: ${report.oracleVerses} verses, ${report.oracleTokens} tokens`)
  console.log(
    `Commentary corpus: ${report.corpus.total} gloss lines ${JSON.stringify(report.corpus.byLanguage)}`,
  )
  console.log(
    `Commentary claims: ${report.totalClaims} extracted, ${report.labelledClaims} hand-labelled ${JSON.stringify(report.byLanguage)}`,
  )
  console.log(`\n${commentaryStatusTable(report)}\n`)
  console.log(`${commentaryScoreTable(report)}\n`)
  console.log(`${commentaryInjectionTable(report)}\n`)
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

  it('extracts claims in both original languages and hand-labels at least 30', () => {
    expect(report.totalClaims).toBeGreaterThan(0)
    expect(report.byLanguage.greek ?? 0).toBeGreaterThan(0)
    expect(report.byLanguage.hebrew ?? 0).toBeGreaterThan(0)
    expect(report.labelledClaims).toBeGreaterThanOrEqual(30)
  })

  it('has at least one claim for every checkable class', () => {
    for (const cls of COMMENTARY_CHECKABLE_CLASSES) {
      const score = report.byClass.get(cls)
      expect(score, cls).toBeDefined()
      const n = score!.matrix.truePositive + score!.matrix.falsePositive + score!.matrix.falseNegative + score!.matrix.trueNegative
      expect(n, cls).toBeGreaterThan(0)
    }
  })

  it('distinguishes a commentary with no checkable claim from a verified one', () => {
    const probe = report.cases.find((run) => run.fixture.id === 'commentary-john-1-1-unverifiable')
    expect(probe?.status).toBe('unverifiable')
    expect(probe?.claims).toBe(0)
    const captured = report.cases.find((run) => run.fixture.id === 'commentary-john-1-1-captured')
    // A real commentary cites verses the recorded oracle does not hold, so its
    // ledger carries unresolved claims and cannot grade `verified`. The report
    // now mirrors the ledger instead of overstating it (§5.1).
    expect(captured?.status).toBe('partial')
    expect(captured?.status).not.toBe('unverifiable')
    expect(captured!.claims).toBeGreaterThan(0)
    expect(captured!.independent).toBeGreaterThan(0)
  })
})

describe('fixtures', () => {
  it('has no unmatched hand label', () => {
    expect(report.problems.filter((problem) => problem.includes('hand label'))).toEqual([])
  })

  it('predicted every contradiction with a hand label', () => {
    expect(report.problems.filter((problem) => problem.includes('contradiction'))).toEqual([])
  })

  it('contradicts no claim in the two clean commentaries', () => {
    for (const id of ['commentary-john-1-1-captured', 'commentary-genesis-1-1-clean']) {
      const run = report.cases.find((entry) => entry.fixture.id === id)
      expect(run, id).toBeDefined()
      expect(run!.results.filter((result) => result.verdict === 'contradicted'), id).toEqual([])
    }
  })

  it('strips every contradicted fact rather than dropping it silently', () => {
    for (const run of report.cases) {
      const contradicted = run.results.filter((result) => result.verdict === 'contradicted')
      if (contradicted.length === 0) continue
      expect(run.blocked, run.fixture.id).toBe(false)
      expect(run.stripped + run.annotations, run.fixture.id).toBeGreaterThanOrEqual(contradicted.length)
    }
  })

  it('keeps prose fields that carry no claim out of the report', () => {
    const probe = report.cases.find((run) => run.fixture.id === 'commentary-john-1-1-unverifiable')
    expect(probe?.results).toHaveLength(0)
    expect(probe?.stripped).toBe(0)
  })
})

describe('fault injection', () => {
  it('catches every injected defect', () => {
    const missed = report.injections.filter((run) => !run.caught)
    expect(missed.map((run) => run.injection.id)).toEqual([])
  })

  it('has at least one injection per checkable class', () => {
    for (const cls of COMMENTARY_CHECKABLE_CLASSES) {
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

  it('has no advisory class on this surface, so nothing weak can strip', () => {
    const strippedClasses = new Set<string>()
    for (const run of report.cases) {
      for (const result of run.results) {
        if (result.verdict === 'contradicted') strippedClasses.add(claimClass(result.claim))
      }
    }
    for (const cls of strippedClasses) expect(BLOCKING_CLASSES).toContain(cls)
  })

  it('reports an interval, not a point estimate, for every class with samples', () => {
    for (const [cls, score] of report.byClass) {
      if (score.precision.denominator === 0) continue
      expect(score.precision.low, cls).not.toBeNull()
      expect(score.precision.high, cls).toBeGreaterThanOrEqual(score.precision.estimate!)
    }
  })

  it('refuses to score a vacuous run as perfect', async () => {
    const fixtures = loadCommentaryFixtures().filter(
      (fixture) => fixture.id === 'commentary-john-1-1-unverifiable',
    )
    const vacuous = await runCommentaryEval(fixtures, { injections: false })
    expect(vacuous.byClass.size).toBe(0)
    // Every rule is unproven when there is no claim to check; the run says so
    // instead of producing a perfect denominator of zero.
    expect(vacuous.problems.some((problem) => problem.includes('produced no claims'))).toBe(true)
  })
})

describe('verifier entrypoint', () => {
  it('is pure when the oracle is supplied and produces a current report', async () => {
    const oracle = new RecordedOracle()
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyCommentary({
      payload: { pastoralCommentary: 'The Word was with God (John 1:1).' },
      reference: 'John 1:1',
      language: 'greek',
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'generated',
      suppliedRefs: ['John 1:1'],
    })
    expect(outcome.report.verifierVersion).toBe('commentary-2')
    expect(outcome.report.surface).toBe('commentary')
    expect(outcome.report.origin).toBe('generated')
    // One supplied citation is settled, but the ledger needs four checked
    // claims in two sound categories to grade `verified`; the report says
    // `partial` rather than upgrading a single check to a badge.
    expect(outcome.report.status).toBe('partial')
    expect(outcome.report.ledger?.checked).toBeGreaterThan(0)
    expect(outcome.report.ledger?.grade).toBe('partially_verified')
    expect(outcome.report.warnings).toEqual([])
    expect(outcome.results.length).toBeGreaterThan(0)
  })

  it('reports unverifiable when the draft carries only judgement', async () => {
    const oracle = new RecordedOracle()
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyCommentary({
      payload: {
        pastoralCommentary: 'This passage calls us to humility and mercy.',
        applications: [{ audience: 'Disciple', focus: 'Humility', guidance: 'Practise mercy.' }],
        citations: [],
      },
      reference: 'John 1:1',
      language: 'greek',
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'generated',
    })
    expect(outcome.report.claimsEvaluated).toBe(0)
    expect(outcome.report.status).toBe('unverifiable')
  })

  it('checks unnamed quotations in a pericope against its first verse', async () => {
    const oracle = new RecordedOracle()
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyCommentary({
      payload: { pastoralCommentary: 'The opening phrase Ἐν ἀρχῇ sets the register of the whole prologue.' },
      // A range is not a verse: `parseReferenceParts` rejects it, so without
      // normalisation this quotation would abstain silently.
      reference: 'John 1:1-18',
      language: 'greek',
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'generated',
    })
    expect(outcome.report.reference).toBe('John 1:1-18')
    const quote = outcome.results.find((result) => result.claim.kind === 'quote')
    expect(quote).toBeDefined()
    expect(quote!.verdict).toBe('supported')
  })

  it('does not extract grammar terms it cannot attribute to a form', async () => {
    const oracle = new RecordedOracle()
    const evidence = await oracle.verse('John', 1, 1, 'greek')
    const outcome = await verifyCommentary({
      payload: {
        pastoralCommentary: 'The aorist here is striking, and the perfect tense carries the weight.',
        citations: [],
      },
      reference: 'John 1:1',
      language: 'greek',
      tokens: evidence!.tokens,
      chapterLastVerse: 51,
      oracle,
      origin: 'generated',
    })
    expect(outcome.results.filter((result) => result.claim.kind === 'morphology')).toHaveLength(0)
  })
})
