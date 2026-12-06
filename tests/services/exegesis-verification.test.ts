/**
 * The structural verifier and the two normalisation rules the table depends on.
 *
 * The required properties are the ones a later change could quietly weaken:
 *
 * 1. a range is expanded with `verseKeys` (`Matthew 2:1-6` is six verses) and a
 *    `Psalm` reference resolves to `Psalms`, because the corpus spells the book
 *    that way;
 * 2. a seventeen-row table is checked row by row with no cap, so it cannot be
 *    reported `verified` on the strength of a first page of claims — this is
 *    the defect the prose verifier's 24/16 caps had for a table;
 * 3. the conception row keeps Nazareth even when the birth event's Bethlehem is
 *    proposed, because a place belongs to an event, not to a claim;
 * 4. a fabricated reference and a text that does not match the read record are
 *    dropped, never rendered.
 */
import { describe, expect, it } from 'vitest'

import { buildExegesisRows, curatedProposalRows, proposalRowsFromPayload } from '@/lib/services/exegesis'
import { EXEGESIS_STANDARD_ROWS } from '@/lib/services/exegesis-index'
import {
  computePairing,
  verifyEvidenceTable,
  type ExegesisCell,
  type ExegesisCrossReferenceEdge,
  type ExegesisEventEvidence,
  type ExegesisEvidence,
  type ExegesisRow,
  type ExegesisTextEvidence,
} from '@/lib/services/exegesis-verification'
import { normaliseReference, verseKeys } from '@/lib/services/general-tools'

function textFor(reference: string): string {
  return `The words this Bible prints at ${reference} are read back here.`
}

function textEvidence(references: readonly string[]): Record<string, ExegesisTextEvidence> {
  const texts: Record<string, ExegesisTextEvidence> = {}
  for (const reference of references) {
    texts[reference] = { text: textFor(reference), source: 'AIV', keys: [reference] }
  }
  return texts
}

/** One edge per curated pair except the documented curated-only one. */
function curatedEdges(): ExegesisCrossReferenceEdge[] {
  return EXEGESIS_STANDARD_ROWS.filter((row) => row.id !== 'son-of-david').map((row) => ({
    sourceReference: row.promise,
    targetReference: row.fulfilment,
    strength: 'strong',
    verified: false,
    source: 'thematic',
  }))
}

const EVENTS: Record<string, ExegesisEventEvidence> = {
  'The birth of Jesus': { eventName: 'The birth of Jesus', placeName: 'Bethlehem', approximateYear: -5 },
  Crucifixion: { eventName: 'Crucifixion', placeName: 'Jerusalem', approximateYear: 30 },
  Resurrection: { eventName: 'Resurrection', placeName: 'Jerusalem', approximateYear: 30 },
}

function fullEvidence(): ExegesisEvidence {
  const references = [...new Set(EXEGESIS_STANDARD_ROWS.flatMap((row) => [row.promise, row.fulfilment]))]
  return {
    texts: textEvidence(references),
    crossReferences: curatedEdges(),
    events: EVENTS,
  }
}

function cell(reference: string, text = textFor(reference)): ExegesisCell {
  return { reference, text, source: 'AIV' }
}

describe('reference normalisation', () => {
  it('expands a range into each verse key', () => {
    const parsed = normaliseReference('Matthew 2:1-6')
    expect(parsed).not.toBeNull()
    expect(verseKeys(parsed!)).toEqual([
      'Matthew 2:1',
      'Matthew 2:2',
      'Matthew 2:3',
      'Matthew 2:4',
      'Matthew 2:5',
      'Matthew 2:6',
    ])
  })

  it('resolves Psalm to Psalms, the spelling the corpus prints', () => {
    expect(normaliseReference('Psalm 23:1')?.reference).toBe('Psalms 23:1')
    expect(normaliseReference('Psalm 23')?.reference).toBe('Psalms 23')
  })

  it('canonicalises proposals without losing a range', () => {
    const { rows } = proposalRowsFromPayload({
      rows: [
        { qualification: 'A range', promise: 'Psalm 23:1', fulfilment: 'Matthew 2:1-6' },
      ],
    })
    expect(rows).toHaveLength(1)
    expect(rows[0]?.promise).toBe('Psalms 23:1')
    expect(rows[0]?.fulfilment).toBe('Matthew 2:1-6')
  })
})

describe('the curated seventeen-row table', () => {
  it('builds all seventeen rows and verifies every reference, not a first page', () => {
    const evidence = fullEvidence()
    const built = buildExegesisRows(curatedProposalRows(), evidence)
    expect(built.rows).toHaveLength(17)

    const verified = verifyEvidenceTable(built.rows, evidence)
    expect(verified.verification.status).toBe('verified')
    // 17 rows × two references. The prose verifier's 24-reference cap must not
    // apply here: a table is not prose and has no cap.
    expect(verified.verification.checked.references).toBe(34)
    expect(verified.verification.checked.texts).toBe(34)
    expect(verified.dropped).toEqual([])
  })

  it('does not report verified when only 24 references were examined', () => {
    const evidence = fullEvidence()
    const built = buildExegesisRows(curatedProposalRows(), evidence)

    // Only the first twelve rows (24 references) were actually read.
    const read = new Set(
      EXEGESIS_STANDARD_ROWS.slice(0, 12).flatMap((row) => [row.promise, row.fulfilment]),
    )
    const truncated: ExegesisEvidence = {
      texts: Object.fromEntries(Object.entries(evidence.texts).filter(([reference]) => read.has(reference))),
      crossReferences: evidence.crossReferences,
      events: evidence.events,
    }

    const verified = verifyEvidenceTable(built.rows, truncated)
    expect(verified.verification.status).toBe('partial')
    expect(verified.verification.checked.references).toBe(24)
    expect(verified.rows).toHaveLength(12)
    expect(verified.verification.dropped).toHaveLength(5)
    expect(verified.verification.dropped.every((row) => row.reason === 'unread-reference')).toBe(true)
  })

  it('keeps the documented curated-only pair curated even when a range edge exists', () => {
    const evidence = fullEvidence()
    const sonOfDavid = EXEGESIS_STANDARD_ROWS.find((row) => row.id === 'son-of-david')!
    // The live corpus carries `Romans 1:3 -> 2 Samuel 7:12-16` (thematic, weak,
    // OpenBible). The guard pins this pair as curated anyway; the range edge is
    // exactly what an exact-reference check missed.
    const withRangeEdge: ExegesisEvidence = {
      ...evidence,
      crossReferences: [
        ...evidence.crossReferences,
        {
          sourceReference: 'Romans 1:3',
          targetReference: '2 Samuel 7:12-16',
          strength: 'weak',
          verified: false,
          source: 'openbible',
        },
      ],
    }
    const pairing = computePairing(
      cell(sonOfDavid.promise),
      cell(sonOfDavid.fulfilment),
      withRangeEdge.crossReferences,
    )
    expect(pairing).toEqual({ pairing: 'curated', linkStrength: null })
  })
})

describe('the conception / Bethlehem regression', () => {
  it('never gives the virgin conception the birth event\'s place', () => {
    const promise = 'Isaiah 7:14'
    const fulfilment = 'Matthew 1:23'
    const evidence: ExegesisEvidence = {
      texts: textEvidence([promise, fulfilment]),
      crossReferences: [
        {
          sourceReference: promise,
          targetReference: fulfilment,
          strength: 'strong',
          verified: false,
          source: 'thematic',
        },
      ],
      events: EVENTS,
    }

    const built = buildExegesisRows(
      [
        {
          qualification: 'Virgin conception',
          promise,
          fulfilment,
          // The prototype proposed the birth event here and attached Bethlehem,
          // contradicting Luke 1:26 (Nazareth).
          event: 'The birth of Jesus',
        },
      ],
      evidence,
    )

    expect(built.rows).toHaveLength(1)
    expect(built.rows[0]?.place).toEqual({ value: 'Nazareth', provenance: 'reader' })
    expect(built.rows[0]?.place.value).not.toBe('Bethlehem')
    expect(built.repaired).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'place', reason: 'event-not-allowed' }),
      ]),
    )

    const verified = verifyEvidenceTable(built.rows, evidence)
    expect(verified.rows[0]?.place).toEqual({ value: 'Nazareth', provenance: 'reader' })
  })

  it('still takes Bethlehem for the row whose claim is the birth', () => {
    const promise = 'Micah 5:2'
    const fulfilment = 'Matthew 2:6'
    const evidence: ExegesisEvidence = {
      texts: textEvidence([promise, fulfilment]),
      crossReferences: [
        {
          sourceReference: promise,
          targetReference: fulfilment,
          strength: 'strong',
          verified: false,
          source: 'thematic',
        },
      ],
      events: EVENTS,
    }
    const built = buildExegesisRows(
      [{ qualification: 'Born in Bethlehem', promise, fulfilment, event: 'The birth of Jesus' }],
      evidence,
    )
    expect(built.rows[0]?.place).toEqual({ value: 'Bethlehem', provenance: 'event' })
  })
})

describe('fabrication guards', () => {
  it('drops a proposed reference the canon does not have', () => {
    const { rows, dropped } = proposalRowsFromPayload({
      rows: [
        { qualification: 'Invented', promise: 'Hezekiah 9:9', fulfilment: 'Matthew 1:1' },
        { qualification: 'Real', promise: 'Micah 5:2', fulfilment: 'Matthew 2:6' },
      ],
    })
    expect(rows.map((row) => row.qualification)).toEqual(['Real'])
    expect(dropped).toEqual([
      expect.objectContaining({ qualification: 'Invented', reference: 'Hezekiah 9:9', reason: 'invalid-reference' }),
    ])
  })

  it('drops a row whose reference is not in the read record', () => {
    const row: ExegesisRow = {
      qualification: 'Unread',
      promise: cell('Nahum 9:9'),
      fulfilment: cell('Matthew 1:1'),
      pairing: 'curated',
      linkStrength: null,
      place: { value: null, provenance: 'none' },
      time: { value: null, provenance: 'none' },
      confidence: 'assembled',
      event: null,
    }
    const verified = verifyEvidenceTable([row], fullEvidence())
    expect(verified.rows).toEqual([])
    expect(verified.verification.status).toBe('partial')
    expect(verified.dropped[0]).toEqual(
      expect.objectContaining({ qualification: 'Unread', reason: 'invalid-reference' }),
    )
  })

  it('drops a row whose text does not match the read record', () => {
    const evidence = fullEvidence()
    const built = buildExegesisRows(curatedProposalRows(), evidence)
    const tampered = built.rows.map((row, index) =>
      index === 0 && row.promise
        ? { ...row, promise: { ...row.promise, text: 'A verse this turn never read.' } }
        : row,
    )

    const verified = verifyEvidenceTable(tampered, evidence)
    expect(verified.rows).toHaveLength(16)
    expect(verified.rows[0]?.qualification).toBe('Seed of Abraham')
    expect(verified.verification.status).toBe('partial')
    expect(verified.dropped).toEqual([
      expect.objectContaining({ qualification: 'Seed of the woman', reason: 'missing-text' }),
    ])
  })
})
