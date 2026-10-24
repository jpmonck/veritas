import { describe, expect, it } from 'vitest'
import {
  crossReferenceMapEntries,
  formatCrossReferenceContext,
  splitCrossReferences,
} from '@/lib/bible/cross-reference-context'

/**
 * The context module is imported directly (not through bible-data-service) so
 * these tests fail if it ever grows a server-only dependency: a client
 * component imports the same path.
 */

describe('splitCrossReferences', () => {
  it('treats only an explicit true as verified', () => {
    const rows = splitCrossReferences([
      { reference: 'A 1:1', verified: true },
      { reference: 'B 1:1', verified: false },
      { reference: 'C 1:1', verified: null },
      { reference: 'D 1:1' },
    ])

    expect(rows.verified.map((row) => row.reference)).toEqual(['A 1:1'])
    expect(rows.unverified.map((row) => row.reference)).toEqual(['B 1:1', 'C 1:1', 'D 1:1'])
  })
})

describe('crossReferenceMapEntries', () => {
  it('keeps provenance while normalising database column names', () => {
    const entries = crossReferenceMapEntries([
      {
        target_reference: 'john 3:17',
        target_text: '[17] For God did not send his Son...',
        verified: false,
      },
      {
        reference: 'Romans 5:8',
        text: 'But God shows his love...',
        verified: true,
      },
    ])

    expect(entries).toEqual([
      {
        reference: 'john 3:17',
        text: '[17] For God did not send his Son...',
        verified: false,
      },
      { reference: 'Romans 5:8', text: 'But God shows his love...', verified: true },
    ])
  })

  it('falls back to a positional label rather than dropping a row', () => {
    const [entry] = crossReferenceMapEntries([{ verified: null }])

    expect(entry).toEqual({ reference: 'Verse 1', text: '', verified: false })
  })
})

describe('formatCrossReferenceContext', () => {
  it('renders both blocks, with (none) for an empty side', () => {
    const rendered = formatCrossReferenceContext([
      { reference: 'Romans 5:8', text: 'But God shows his love...', strength: 'weak', verified: true },
      { reference: 'John 3:36', text: '', strength: 'strong' },
    ])

    expect(rendered).toContain('CROSS REFERENCES (verified):\n- Romans 5:8: But God shows his love...')
    expect(rendered).toContain('[unverified] John 3:36: (no text)')
  })

  it('renders (none) when one side is empty', () => {
    const verifiedOnly = formatCrossReferenceContext([
      { reference: 'Romans 5:8', text: 'But God shows his love...', verified: true },
    ])

    expect(verifiedOnly).toContain('UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):\n(none)')
    expect(formatCrossReferenceContext([])).toContain('CROSS REFERENCES (verified):\n(none)')
  })
})
