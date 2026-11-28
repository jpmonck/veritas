/**
 * The cross-reference save path.
 *
 * `cross_references` has a real UNIQUE constraint,
 * `UNIQUE (source_reference, target_reference, connection_type)` (read from the
 * live project on 2026-11-28). PostgreSQL rejects a single upsert that proposes
 * the same key twice with `21000: ON CONFLICT DO UPDATE command cannot affect
 * row a second time` and discards the whole statement.
 *
 * The fake client below enforces that constraint itself: it rejects a payload
 * only when that payload really contains a duplicate key, and accepts a clean
 * one. That makes the collision genuine rather than "a mock that always throws
 * 21000", and it means the clean-batch and failure cases exercise the same
 * writer the service uses.
 */
import { describe, expect, it } from 'vitest'
import {
  CROSS_REFERENCE_CONFLICT_COLUMNS,
  crossReferenceConflictKey,
  dedupeCrossReferenceBatch,
  describeCrossReferenceSave,
  saveCrossReferenceRows,
  upsertCrossReferenceBatches,
  type CrossReferenceInsert,
  type CrossReferenceSaveClient,
} from '@/lib/services/bible-data-service'

type Proposal = {
  reference: string
  text: string
  connectionType: 'direct-quote' | 'allusion' | 'thematic' | 'parallel' | 'fulfillment'
  strength: 'strong' | 'moderate' | 'weak'
}

function proposal(
  reference: string,
  strength: 'strong' | 'moderate' | 'weak',
  connectionType: Proposal['connectionType'] = 'thematic',
  text: string = `${reference} text`,
): Proposal {
  return { reference, text, connectionType, strength }
}

interface FakeOptions {
  /** 1-based upsert call that fails with a non-collision error. */
  failOnBatch?: number
  /** Overrides the error returned for `failOnBatch`. */
  failWith?: unknown
}

/**
 * A client that behaves like `cross_references` where it matters: a payload
 * with two equal constrained keys is rejected with 21000, a payload without
 * them is written.
 */
function constraintAccurateClient(options: FakeOptions = {}) {
  const batches: CrossReferenceInsert[][] = []
  let calls = 0

  const client: CrossReferenceSaveClient = {
    from(table: string) {
      if (table !== 'cross_references') {
        throw new Error(`unexpected table ${table}`)
      }
      return {
        upsert(rows, upsertOptions) {
          calls += 1
          expect(upsertOptions.onConflict).toBe(CROSS_REFERENCE_CONFLICT_COLUMNS)
          expect(upsertOptions.ignoreDuplicates).toBe(false)

          const keys = new Set<string>()
          for (const row of rows) {
            const key = crossReferenceConflictKey(row)
            if (keys.has(key)) {
              return Promise.resolve({
                error: {
                  code: '21000',
                  message: 'ON CONFLICT DO UPDATE command cannot affect row a second time',
                },
              })
            }
            keys.add(key)
          }

          if (options.failOnBatch === calls) {
            return Promise.resolve({
              error: options.failWith ?? {
                code: '42501',
                message: 'permission denied for table cross_references',
              },
            })
          }

          batches.push([...rows])
          return Promise.resolve({ error: null })
        },
      }
    },
  }

  return { client, batches, calls: () => calls }
}

describe('the constrained key', () => {
  it('is (source_reference, target_reference, connection_type)', () => {
    expect(CROSS_REFERENCE_CONFLICT_COLUMNS).toBe(
      'source_reference,target_reference,connection_type',
    )
    expect(
      crossReferenceConflictKey({
        source_reference: 'Genesis 1:1',
        target_reference: 'John 1:1',
        connection_type: 'thematic',
      }),
    ).not.toBe(
      crossReferenceConflictKey({
        source_reference: 'Genesis 1:1',
        target_reference: 'John 1:1',
        connection_type: 'parallel',
      }),
    )
  })
})

describe('the failure this path is allowed to see', () => {
  it('PostgreSQL rejects a batch that proposes one key twice and writes none of it', async () => {
    const { client, batches } = constraintAccurateClient()
    const rows: CrossReferenceInsert[] = [
      {
        source_reference: 'Genesis 1:1',
        target_reference: 'John 1:1',
        connection_type: 'thematic',
        strength: 'strong',
        source: 'api_generated',
        source_text: 'In the beginning',
        target_text: 'In the beginning was the Word',
        verified: false,
      },
      {
        source_reference: 'Genesis 1:1',
        target_reference: 'John 1:1',
        connection_type: 'thematic',
        strength: 'weak',
        source: 'api_generated',
        source_text: 'In the beginning',
        target_text: 'In the beginning was the Word',
        verified: false,
      },
    ]

    // This is the HEAD behaviour: pass the un-deduplicated batch straight in.
    const outcome = await upsertCrossReferenceBatches(client, rows)

    expect(outcome.failures).toHaveLength(1)
    expect(outcome.failures[0]).toMatchObject({ batch: 1, batches: 1, code: '21000' })
    expect(outcome.saved).toBe(0)
    expect(batches).toHaveLength(0)
  })
})

describe('saveCrossReferenceRows', () => {
  it('collapses two proposals on one constrained key, keeping the stronger row', async () => {
    const { client, batches } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', [
      proposal('John 1:1', 'weak'),
      proposal('John 1:1', 'strong'),
    ])

    expect(outcome).toMatchObject({
      status: 'deduplicated',
      proposed: 2,
      collapsed: 1,
      attempted: 1,
      saved: 1,
      failedBatches: 0,
    })
    expect(outcome.failures).toEqual([])
    expect(batches).toHaveLength(1)
    expect(batches[0]).toHaveLength(1)
    expect(batches[0]?.[0]).toMatchObject({
      source_reference: 'Genesis 1:1',
      target_reference: 'John 1:1',
      connection_type: 'thematic',
      strength: 'strong',
    })
  })

  it('keeps the first proposal on a genuine strength tie, so the rule is deterministic', async () => {
    const { client, batches } = constraintAccurateClient()

    await saveCrossReferenceRows(client, 'Genesis 1:1', [
      proposal('John 1:1', 'moderate', 'thematic', 'first proposal'),
      proposal('John 1:1', 'moderate', 'thematic', 'second proposal'),
    ])

    expect(batches[0]).toHaveLength(1)
    expect(batches[0]?.[0]?.target_text).toBe('first proposal')
  })

  it('keeps the same target under different connection types: those are different keys', async () => {
    const { client, batches } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', [
      proposal('John 1:1', 'strong', 'thematic'),
      proposal('John 1:1', 'strong', 'parallel'),
    ])

    expect(outcome).toMatchObject({ status: 'saved', collapsed: 0, attempted: 2, saved: 2 })
    expect(batches[0]).toHaveLength(2)
  })

  it('writes a clean batch whole and reports no collapse', async () => {
    const { client, batches } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', [
      proposal('John 1:1', 'strong'),
      proposal('Colossians 1:16', 'moderate'),
      proposal('Hebrews 11:3', 'weak'),
    ])

    expect(outcome).toMatchObject({
      status: 'saved',
      proposed: 3,
      collapsed: 0,
      attempted: 3,
      saved: 3,
      failedBatches: 0,
    })
    expect(batches).toHaveLength(1)
    expect(batches[0]).toHaveLength(3)
  })

  it('collapses a key shared across the old 10-row batch boundary before splitting', async () => {
    // A duplicate at positions 1 and 11 straddled two batches before the
    // dedupe; the upsert then only failed on a later statement.
    const refs = Array.from({ length: 10 }, (_, index) => proposal(`John 3:${index + 1}`, 'moderate'))
    refs.push(proposal('John 3:1', 'strong'))

    const { client, batches } = constraintAccurateClient()
    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', refs)

    expect(outcome).toMatchObject({ status: 'deduplicated', collapsed: 1, attempted: 10, saved: 10 })
    expect(batches).toHaveLength(1)
    expect(batches[0]?.find((row) => row.target_reference === 'John 3:1')?.strength).toBe('strong')
  })

  it('drops targets that are not resolvable verses and says how many', async () => {
    const { client } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', [
      proposal('John 1:1', 'strong'),
      proposal('My Lord', 'strong'),
      proposal('John 3:999', 'strong'),
    ])

    expect(outcome).toMatchObject({
      status: 'saved',
      proposed: 3,
      droppedUnresolvable: 2,
      attempted: 1,
      saved: 1,
    })
  })

  it('reports a partially failed save without claiming the failed rows', async () => {
    const refs = Array.from({ length: 12 }, (_, index) => proposal(`John 3:${index + 1}`, 'moderate'))
    const { client } = constraintAccurateClient({ failOnBatch: 2 })

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', refs)
    const report = describeCrossReferenceSave(outcome)

    expect(outcome).toMatchObject({ status: 'partial', attempted: 12, saved: 10, failedBatches: 1 })
    expect(outcome.failures[0]).toMatchObject({ batch: 2, batches: 2, code: '42501' })
    expect(report.level).toBe('warn')
    expect(report.message).toContain('Saved 10 of 12')
    expect(report.message).toContain('42501')
    expect(report.message).not.toContain('Saved 12')
  })

  it('reports a total failure as failure, never as a successful save', async () => {
    const refs = Array.from({ length: 5 }, (_, index) => proposal(`John 3:${index + 1}`, 'moderate'))
    const { client } = constraintAccurateClient({ failOnBatch: 1 })

    const outcome = await saveCrossReferenceRows(client, 'Genesis 1:1', refs)
    const report = describeCrossReferenceSave(outcome)

    expect(outcome).toMatchObject({ status: 'failed', attempted: 5, saved: 0, failedBatches: 1 })
    expect(report.level).toBe('warn')
    expect(report.message).toContain('Failed to save cross-references')
    expect(report.message).toContain('0 of 5')
    expect(report.message).not.toContain('Saved 5')
  })
})

describe('describeCrossReferenceSave', () => {
  it('distinguishes a clean save from a deduplicated one', async () => {
    const clean = await saveCrossReferenceRows(constraintAccurateClient().client, 'Genesis 1:1', [
      proposal('John 1:1', 'strong'),
    ])
    const collapsed = await saveCrossReferenceRows(
      constraintAccurateClient().client,
      'Genesis 1:1',
      [proposal('John 1:1', 'strong'), proposal('John 1:1', 'weak')],
    )

    const cleanReport = describeCrossReferenceSave(clean)
    const collapsedReport = describeCrossReferenceSave(collapsed)

    expect(cleanReport.level).toBe('info')
    expect(cleanReport.message).toContain('Saved 1 cross-reference(s)')
    expect(cleanReport.message).not.toContain('Collapsed')

    expect(collapsedReport.level).toBe('info')
    expect(collapsedReport.message).toContain('Collapsed 1 duplicate-key row(s)')
    expect(collapsedReport.message).toContain('keeping the strongest')
  })

  it('says nothing was written when there was nothing to write', async () => {
    const outcome = await saveCrossReferenceRows(constraintAccurateClient().client, 'Genesis 1:1', [])

    expect(outcome.status).toBe('skipped')
    expect(describeCrossReferenceSave(outcome)).toEqual({
      level: 'info',
      message: 'No cross-references to save for Genesis 1:1.',
    })
  })

  it('reports proposals lost from a truncated reply, with no row written for them', async () => {
    const { client, batches } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(client, 'Obadiah 1:1', [], {
      lostToTruncation: 23,
      truncationReason: 'length',
    })
    const report = describeCrossReferenceSave(outcome)

    expect(outcome).toMatchObject({
      status: 'skipped',
      proposed: 0,
      attempted: 0,
      saved: 0,
      lostToTruncation: 23,
      truncationReason: 'length',
    })
    expect(batches).toHaveLength(0)
    expect(report.level).toBe('info')
    expect(report.message).toContain('23')
    expect(report.message).toContain('truncated')
    expect(report.message).toContain('no strength or connection type was invented')
  })

  it('reports the loss beside a clean save without changing the saved count', async () => {
    const { client, batches } = constraintAccurateClient()

    const outcome = await saveCrossReferenceRows(
      client,
      'Obadiah 1:1',
      [proposal('Jeremiah 49:14', 'strong', 'direct-quote')],
      { lostToTruncation: 5, truncationReason: 'length' },
    )
    const report = describeCrossReferenceSave(outcome)

    expect(outcome).toMatchObject({ status: 'saved', saved: 1, lostToTruncation: 5 })
    expect(batches[0]).toHaveLength(1)
    expect(report.message).toContain('Saved 1 cross-reference(s)')
    expect(report.message).toContain('Discarded 5 proposal(s)')
  })
})

describe('dedupeCrossReferenceBatch', () => {
  it('leaves an already-unique batch untouched and in input order', () => {
    const rows = [
      { source_reference: 'A 1:1', target_reference: 'B 1:1', connection_type: 'thematic' },
      { source_reference: 'A 1:1', target_reference: 'C 1:1', connection_type: 'thematic' },
    ]

    expect(dedupeCrossReferenceBatch(rows)).toEqual({ rows, collapsed: 0 })
  })

  it('is order-independent in which row survives (strongest wins)', () => {
    const strong = { source_reference: 'A 1:1', target_reference: 'B 1:1', connection_type: 'thematic', strength: 'strong' }
    const weak = { source_reference: 'A 1:1', target_reference: 'B 1:1', connection_type: 'thematic', strength: 'weak' }

    expect(dedupeCrossReferenceBatch([strong, weak]).rows[0]).toBe(strong)
    expect(dedupeCrossReferenceBatch([weak, strong]).rows[0]).toBe(strong)
  })
})
