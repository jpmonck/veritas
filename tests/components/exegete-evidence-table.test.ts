/**
 * The evidence table's rendered contract.
 *
 * It is a table, not prose: the text cells, the computed pairing label and the
 * per-cell provenance are all visible. A dropped row is reported under "Not
 * shown" and never appears as a table row, and a place the text does not state
 * reads "not stated in the text" rather than a plausible guess.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ExegeteEvidenceTable } from '@/components/exegete-evidence-table'
import type { StudyExegesisAnnotation } from '@/lib/services/study-conversation'

function annotation(overrides: Partial<StudyExegesisAnnotation> = {}): StudyExegesisAnnotation {
  return {
    depth: 'standard',
    rows: [
      {
        qualification: 'Born in Bethlehem',
        promise: {
          reference: 'Micah 5:2',
          text: 'But thou, Bethlehem Ephratah, though thou be little among the thousands of Judah…',
          source: 'AIV',
        },
        fulfilment: {
          reference: 'Matthew 2:6',
          text: 'And thou Bethlehem, in the land of Juda, art not the least among the princes of Juda…',
          source: 'AIV',
        },
        pairing: 'cross-reference',
        linkStrength: 'strong',
        place: { value: 'Bethlehem', provenance: 'event' },
        time: { value: 'c. -5', provenance: 'event' },
        confidence: 'linked',
        event: 'The birth of Jesus',
      },
      {
        qualification: 'Son of David',
        promise: {
          reference: '2 Samuel 7:12',
          text: 'And when thy days be fulfilled, and thou shalt sleep with thy fathers…',
          source: 'AIV',
        },
        fulfilment: {
          reference: 'Romans 1:3',
          text: 'Concerning his Son Jesus Christ our Lord, which was made of the seed of David…',
          source: 'AIV',
        },
        pairing: 'curated',
        linkStrength: null,
        place: { value: null, provenance: 'none' },
        time: { value: null, provenance: 'none' },
        confidence: 'assembled',
        event: null,
      },
    ],
    dropped: [
      { qualification: 'Invented', reference: 'Hezekiah 9:9', reason: 'invalid-reference' },
    ],
    repaired: [],
    verification: {
      status: 'partial',
      checked: { rows: 2, references: 4, texts: 4, pairings: 2 },
      dropped: [{ qualification: 'Invented', reference: 'Hezekiah 9:9', reason: 'invalid-reference' }],
      repaired: [],
    },
    modelCalls: 2,
    proposed: 3,
    storage: { requestedMode: 'exegete', storedMode: 'general', fallback: true, reason: 'CHECK' },
    ...overrides,
  }
}

function html(value: StudyExegesisAnnotation): string {
  return renderToStaticMarkup(createElement(ExegeteEvidenceTable, { annotation: value }))
}

describe('ExegeteEvidenceTable', () => {
  it('renders a semantic table with the reference and its read text', () => {
    const rendered = html(annotation())
    expect(rendered).toContain('<table')
    expect(rendered).toContain('Micah 5:2')
    expect(rendered).toContain('Bethlehem Ephratah')
    expect(rendered).toContain('Matthew 2:6')
  })

  it('labels a corpus join and a curated arrangement differently', () => {
    const rendered = html(annotation())
    expect(rendered).toContain('Cross-reference')
    expect(rendered).toContain('a stored cross-reference joins these passages')
    expect(rendered).toContain('Curated')
    expect(rendered).toContain('only this checklist joins these passages')
  })

  it('renders a missing place as not stated, never as a guess', () => {
    const rendered = html(annotation())
    expect(rendered).toContain('not stated in the text')
    expect(rendered).toContain('from the biblical event')
    expect(rendered).not.toContain('Nazareth')
  })

  it('labels a reader identification as such', () => {
    const base = annotation()
    const rendered = html({
      ...base,
      rows: [
        {
          ...base.rows[0]!,
          place: { value: 'Nazareth', provenance: 'reader' },
          time: { value: 'at his conception', provenance: 'reader' },
        },
      ],
    })
    expect(rendered).toContain('a later reader’s identification')
    expect(rendered).toContain('Nazareth')
  })

  it('reports a dropped row without rendering it as a table row', () => {
    const rendered = html(annotation())
    expect(rendered).toContain('Not shown (1)')
    expect(rendered).toContain('Hezekiah 9:9')
    // The fabricated reference must not appear inside the table itself.
    const table = rendered.slice(rendered.indexOf('<table'), rendered.indexOf('</table>'))
    expect(table).not.toContain('Hezekiah')
  })

  it('says plainly when the conversation was filed under another mode', () => {
    expect(html(annotation())).toContain('filed under General until the exegete mode migration is applied')
  })

  it('shows status and row count in the heading', () => {
    const rendered = html(annotation())
    expect(rendered).toContain('data-exegesis-table="partial"')
    expect(rendered).toContain('2 rows')
    expect(rendered).toContain('1 not shown')
    expect(rendered).toContain('0 adjusted')
  })

  it('does not claim rows were dropped when the check only repaired a cell', () => {
    const base = annotation()
    const repair = {
      qualification: 'Born in Bethlehem',
      field: 'place' as const,
      from: 'The birth of Jesus',
      to: 'Nazareth',
      reason: 'event-not-allowed' as const,
    }
    const rendered = html(
      annotation({
        rows: base.rows.slice(0, 1),
        dropped: [],
        repaired: [repair],
        verification: {
          status: 'partial',
          checked: { rows: 1, references: 2, texts: 2, pairings: 1 },
          dropped: [],
          repaired: [repair],
        },
      }),
    )
    expect(rendered).toContain('0 not shown')
    expect(rendered).toContain('1 adjusted')
    expect(rendered).toContain('Nazareth')
  })
})
