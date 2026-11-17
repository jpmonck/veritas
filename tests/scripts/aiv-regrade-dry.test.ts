/**
 * The dry-mode contract for an AIV re-grade.
 *
 * The failure this pins is a bulk report refresh that is supposed to be a
 * preview and writes anyway: the 2026-11-17 triage refused to run
 * `aiv-12-regrade.ts` precisely because it had no `--dry`. These tests drive
 * the same `runRegradePhase` the script calls, with a spy persister, so "the
 * dry flag issues no write" is measured rather than asserted.
 *
 * A degradation is also tested as a stop condition: the phase must refuse to
 * write the other rows when any row would lose a badge. The opt-in is tested
 * too: when the downgrades have been adjudicated (2026-11-17, the 22 rows the
 * full-table dry run found), the operator may name that decision explicitly
 * rather than deleting the rail.
 */
import { describe, expect, it } from 'vitest'

import {
  compareGrades,
  gradeOf,
  isDegradation,
  isNewContradiction,
  runRegradePhase,
  stableStringify,
  type RegradeOutcome,
  type RegradePersister,
} from '@/scripts/lib/aiv-regrade'
import {
  diffSnapshots,
  metadataDigest,
  proseDigest,
  snapshotRows,
  type DigestRow,
} from '@/scripts/lib/cached-prose-digest'

function report(status: string, grade: string, extra: Record<string, unknown> = {}) {
  return {
    verifierVersion: 'aiv-12',
    surface: 'aiv',
    origin: 'cache-recheck',
    status,
    ledger: { grade },
    ...extra,
  }
}

function outcome(
  reference: string,
  before: RegradeOutcome['before'],
  after: RegradeOutcome['after'],
  stored = report(before === 'partially_verified' ? 'partial' : before, before),
): RegradeOutcome {
  return {
    id: `id-${reference}`,
    reference,
    stored,
    fresh: report(after === 'partially_verified' ? 'partial' : after, after, { marker: 'fresh' }),
    before,
    after,
  }
}

function spyPersister() {
  const calls: Array<{ id: string; report: Record<string, unknown> }> = []
  const persister: RegradePersister = {
    persist: async (id, value) => {
      calls.push({ id, report: value })
    },
  }
  return { calls, persister }
}

describe('a dry run writes nothing', () => {
  it('calls the persister zero times and reports what it would write', async () => {
    const { calls, persister } = spyPersister()
    const outcomes = [
      outcome('Psalms 6:3', 'contradicted', 'partially_verified'),
      outcome('Ezekiel 20:46', 'contradicted', 'verified'),
      outcome('Psalms 22:28', 'contradicted', 'unverified'),
    ]

    const plan = await runRegradePhase({ dry: true, outcomes, persist: persister })

    expect(calls).toEqual([])
    expect(plan.written).toEqual([])
    expect(plan.action).toBe('dry')
    expect(plan.changed.map((entry) => entry.reference)).toEqual([
      'Psalms 6:3',
      'Ezekiel 20:46',
      'Psalms 22:28',
    ])
  })

  it('still writes nothing when a dry run finds a degradation', async () => {
    const { calls, persister } = spyPersister()
    const outcomes = [outcome('Psalms 45:1', 'verified', 'partially_verified')]

    const plan = await runRegradePhase({ dry: true, outcomes, persist: persister })

    expect(calls).toEqual([])
    expect(plan.action).toBe('dry')
    expect(plan.degraded).toHaveLength(1)
  })
})

describe('a degradation stops the write', () => {
  it('writes no row, not even the improving ones', async () => {
    const { calls, persister } = spyPersister()
    const outcomes = [
      outcome('Psalms 6:3', 'contradicted', 'partially_verified'),
      outcome('Psalms 45:1', 'verified', 'partially_verified'),
    ]

    const plan = await runRegradePhase({ dry: false, outcomes, persist: persister })

    expect(plan.action).toBe('stopped')
    expect(calls).toEqual([])
    expect(plan.written).toEqual([])
    expect(plan.degraded.map((entry) => entry.reference)).toEqual(['Psalms 45:1'])
  })

  it('writes the adjudicated downgrade when the operator opts in, and still names it', async () => {
    const { calls, persister } = spyPersister()
    const outcomes = [
      outcome('Psalms 6:3', 'contradicted', 'partially_verified'),
      outcome('1 Peter 3:14', 'partially_verified', 'contradicted'),
    ]

    const plan = await runRegradePhase({
      dry: false,
      outcomes,
      persist: persister,
      concurrency: 1,
      allowDegradations: true,
    })

    expect(plan.action).toBe('written')
    expect(calls.map((call) => call.id)).toEqual(['id-Psalms 6:3', 'id-1 Peter 3:14'])
    // The opt-in does not hide the finding: the write plan still reports it.
    expect(plan.degraded.map((entry) => entry.reference)).toEqual(['1 Peter 3:14'])
  })

  it('writes the changed reports when nothing degrades', async () => {
    const { calls, persister } = spyPersister()
    const same = report('contradicted', 'contradicted', { marker: 'fresh' })
    const outcomes = [
      outcome('Psalms 6:3', 'contradicted', 'partially_verified'),
      {
        id: 'id-Psalms 108:8',
        reference: 'Psalms 108:8',
        stored: same,
        fresh: same,
        before: 'contradicted' as const,
        after: 'contradicted' as const,
      },
    ]

    const plan = await runRegradePhase({ dry: false, outcomes, persist: persister, concurrency: 1 })

    expect(plan.action).toBe('written')
    // The unchanged row is not rewritten: the write set is the delta, not the
    // candidate set.
    expect(calls.map((call) => call.id)).toEqual(['id-Psalms 6:3'])
    expect(calls[0].report).toMatchObject({ origin: 'cache-recheck' })
  })
})

describe('grade ordering', () => {
  it('reads the ledger grade, falling back to status', () => {
    expect(gradeOf(report('partial', 'partially_verified'))).toBe('partially_verified')
    expect(gradeOf({ status: 'unverifiable' })).toBe('unverified')
    expect(gradeOf({ status: 'contradicted' })).toBe('contradicted')
    expect(gradeOf(null)).toBe('none')
  })

  it('calls verified -> partial and partial -> unverified degradations', () => {
    expect(isDegradation('verified', 'partially_verified')).toBe(true)
    expect(isDegradation('partially_verified', 'unverified')).toBe(true)
    expect(isDegradation('verified', 'contradicted')).toBe(true)
    expect(compareGrades('contradicted', 'verified')).toBe('improved')
    expect(isDegradation('contradicted', 'partially_verified')).toBe(false)
    expect(isDegradation('unverified', 'verified')).toBe(false)
  })

  it('does not call unverified -> contradicted a degradation, but names it', () => {
    expect(isDegradation('unverified', 'contradicted')).toBe(false)
    expect(isNewContradiction('unverified', 'contradicted')).toBe(true)
    expect(isNewContradiction('contradicted', 'contradicted')).toBe(false)
  })
})

describe('report comparison', () => {
  it('is insensitive to jsonb key order, so a re-read is not a false delta', () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: 3 } })).toBe(stableStringify({ a: { c: 3, d: 2 }, b: 1 }))
    expect(stableStringify({ a: 1 })).not.toBe(stableStringify({ a: 2 }))
  })
})

describe('the table digest', () => {
  const base: DigestRow = {
    id: 'row-1',
    reference: 'Psalms 6:3',
    source_language: 'hebrew',
    ui_language: 'en',
    translation_style: 'theological',
    generation_mode: 'auto',
    original_text: 'וְאַתָּה',
    transliteration: 've-attah',
    translation: 'but you, O LORD',
    insights: ['one'],
    word_studies: [],
    metadata: { verification: { status: 'contradicted' }, needsRegeneration: true },
  }

  it('moves when a prose column moves and not when only metadata moves', () => {
    const before = snapshotRows([base])
    const proseChanged = snapshotRows([{ ...base, translation: 'but you' }])
    const metadata = base.metadata as Record<string, unknown>
    const metadataOnly = snapshotRows([
      { ...base, metadata: { ...metadata, verification: { status: 'partial' } } },
    ])

    expect(proseDigest(base)).not.toBe(proseDigest({ ...base, translation: 'but you' }))
    expect(diffSnapshots(before, proseChanged).proseMoved).toEqual(['row-1'])
    expect(diffSnapshots(before, metadataOnly).proseMoved).toEqual([])
    expect(diffSnapshots(before, metadataOnly).metadataMoved).toEqual(['row-1'])
  })

  it('digests metadata order-insensitively and tracks row count', () => {
    expect(metadataDigest({ a: 1, b: 2 })).toBe(metadataDigest({ b: 2, a: 1 }))
    const before = snapshotRows([base])
    const after = snapshotRows([base, { ...base, id: 'row-2' }])
    const diff = diffSnapshots(before, after)
    expect(diff.created).toEqual(['row-2'])
    expect(diff.rowDelta).toBe(1)
  })
})
