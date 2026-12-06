/**
 * Proposal parsing and the curated fallback boundary.
 *
 * The model proposes categories and candidate references; it never writes the
 * table. These tests pin the parsing rules that keep a malformed payload from
 * becoming a row, the two depth widths, and the fallback's narrow trigger: only
 * a messianic question may silently receive the curated messianic checklist.
 */
import { describe, expect, it } from 'vitest'

import {
  EXEGESIS_DEEP_ROW_CAP,
  EXEGESIS_STANDARD_ROW_CAP,
  curatedChecklist,
  curatedFallbackFor,
  curatedProposalRows,
  parseJsonObject,
  proposalRowsFromPayload,
} from '@/lib/services/exegesis'

describe('proposalRowsFromPayload', () => {
  it('reads a plain rows array and canonicalises book spelling', () => {
    const { rows, dropped } = proposalRowsFromPayload({
      rows: [
        { qualification: 'Seed of the woman', promise: 'Genesis 3:15', fulfilment: 'Galatians 4:4' },
        { category: 'Son of David', reference: '2 Samuel 7:12', new_testament: 'Romans 1:3' },
      ],
    })
    expect(dropped).toEqual([])
    expect(rows).toEqual([
      { qualification: 'Seed of the woman', promise: 'Genesis 3:15', fulfilment: 'Galatians 4:4', event: null },
      { qualification: 'Son of David', promise: '2 Samuel 7:12', fulfilment: 'Romans 1:3', event: null },
    ])
  })

  it('reads a wrapper object and a nested wrapper the way JSON mode returns them', () => {
    const nested = proposalRowsFromPayload({
      type: 'checklist',
      payload: { items: [{ qualification: 'Resurrection', promise: 'Psalms 16:10', fulfilment: 'Acts 2:31' }] },
    })
    expect(nested.rows).toHaveLength(1)
    expect(nested.rows[0]?.fulfilment).toBe('Acts 2:31')
  })

  it('reads the "qualifications" wrapper the live model actually returns', () => {
    const { rows } = proposalRowsFromPayload({
      qualifications: [
        { qualification: 'Born of a virgin', promise: 'Isaiah 7:14', fulfilment: 'Matthew 1:18-25', event: 'Birth of Jesus' },
      ],
    })
    expect(rows).toEqual([
      {
        qualification: 'Born of a virgin',
        promise: 'Isaiah 7:14',
        fulfilment: 'Matthew 1:18-25',
        event: 'Birth of Jesus',
      },
    ])
  })

  it('drops an invalid reference instead of keeping a row without it', () => {
    const { rows, dropped } = proposalRowsFromPayload({
      rows: [{ qualification: 'Invented', promise: 'Hezekiah 9:9', fulfilment: 'Matthew 1:1' }],
    })
    expect(rows).toEqual([])
    expect(dropped).toEqual([
      expect.objectContaining({ reference: 'Hezekiah 9:9', reason: 'invalid-reference' }),
    ])
  })

  it('keeps a one-sided row, which is what a qualifications question produces', () => {
    const { rows } = proposalRowsFromPayload({
      rows: [{ qualification: 'Above reproach', promise: null, fulfilment: '1 Timothy 3:2' }],
    })
    expect(rows).toEqual([
      { qualification: 'Above reproach', promise: null, fulfilment: '1 Timothy 3:2', event: null },
    ])
  })

  it('bounds model breadth at the depth cap', () => {
    const payload = {
      rows: Array.from({ length: EXEGESIS_DEEP_ROW_CAP + 10 }, (_, index) => ({
        qualification: `Category ${index + 1}`,
        promise: 'Psalms 16:10',
        fulfilment: 'Acts 2:31',
      })),
    }
    expect(proposalRowsFromPayload(payload, 'standard').rows).toHaveLength(EXEGESIS_STANDARD_ROW_CAP)
    expect(proposalRowsFromPayload(payload, 'deep').rows).toHaveLength(EXEGESIS_DEEP_ROW_CAP)
  })

  it('does not repeat a proposal', () => {
    const row = { qualification: 'Resurrection', promise: 'Psalms 16:10', fulfilment: 'Acts 2:31' }
    expect(proposalRowsFromPayload({ rows: [row, row] }).rows).toHaveLength(1)
  })
})

describe('curatedFallbackFor', () => {
  it('returns the checklist for a messianic question', () => {
    const rows = curatedFallbackFor('What are all of the qualifications of the Christ?')
    expect(rows).toHaveLength(17)
    expect(rows?.[0]?.promise).toBe('Genesis 3:15')
  })

  it('returns nothing for another subject, so a failed proposal cannot borrow it', () => {
    expect(curatedFallbackFor('What are the qualifications of an elder?')).toBeNull()
  })
})

describe('the curated index', () => {
  it('is seventeen rows with unique ids and pairs', () => {
    const rows = curatedChecklist()
    expect(rows).toHaveLength(17)
    expect(new Set(rows.map((row) => row.id)).size).toBe(17)
    expect(new Set(rows.map((row) => `${row.promise}|${row.fulfilment}`)).size).toBe(17)
  })

  it('gives the virgin conception no event hint', () => {
    const conception = curatedChecklist().find((row) => row.id === 'virgin-conception')
    expect(conception?.claimedPlace).toBe('Nazareth')
    expect(conception?.eventHint).toBeNull()
  })

  it('keeps all seventeen curated rows in the fallback, not the model cap', () => {
    expect(curatedProposalRows()).toHaveLength(17)
  })
})

describe('parseJsonObject', () => {
  it('reads JSON inside a fenced block', () => {
    expect(parseJsonObject('```json\n{"rows":[]}\n```')).toEqual({ rows: [] })
  })

  it('returns null rather than throwing on prose', () => {
    expect(parseJsonObject('Here is the checklist you asked for.')).toBeNull()
  })
})
