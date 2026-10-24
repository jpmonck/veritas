/**
 * Cross-reference fixtures shaped like production rows.
 *
 * The real table has `strength` and `connection_type` as TEXT, `verified`
 * BOOLEAN DEFAULT false, and `source` TEXT DEFAULT 'api_generated'. At the
 * 2026-10-24 census all 82 rows were `verified = false` / `source =
 * 'api_generated'`, many `target_text` values were NULL, and target references
 * were stored lowercase ("john 3:12") or as ranges ("Genesis 1:1-31").
 */

export interface CrossReferenceFixtureRow {
  target_reference: string
  target_text: string | null
  connection_type: string
  strength: string
  source: string
  verified: boolean | null
}

/** Text order descending is weak, strong, moderate — deliberately not the input order. */
export const john316Rows: CrossReferenceFixtureRow[] = [
  {
    target_reference: 'john 3:12',
    target_text: '[12] If I have told you earthly things and you do not believe...',
    connection_type: 'thematic',
    strength: 'moderate',
    source: 'api_generated',
    verified: false,
  },
  {
    target_reference: 'john 3:1',
    target_text: '[1] Now there was a man of the Pharisees named Nicodemus...',
    connection_type: 'thematic',
    strength: 'weak',
    source: 'api_generated',
    verified: false,
  },
  {
    target_reference: 'john 3:6',
    target_text: '[6] That which is born of the flesh is flesh...',
    connection_type: 'thematic',
    strength: 'weak',
    source: 'api_generated',
    verified: false,
  },
  {
    target_reference: 'john 3:17',
    target_text: null,
    connection_type: 'thematic',
    strength: 'strong',
    source: 'api_generated',
    verified: false,
  },
]

/** A hand-verified set plus one unverified row, to prove provenance outranks strength. */
export const mixedProvenanceRows: CrossReferenceFixtureRow[] = [
  {
    target_reference: 'Romans 5:8',
    target_text: 'But God shows his love for us...',
    connection_type: 'thematic',
    strength: 'weak',
    source: 'user_verified',
    verified: true,
  },
  {
    target_reference: 'John 3:36',
    target_text: 'Whoever believes in the Son has eternal life...',
    connection_type: 'thematic',
    strength: 'strong',
    source: 'api_generated',
    verified: false,
  },
  {
    target_reference: '1 John 4:9',
    target_text: 'In this the love of God was made manifest...',
    connection_type: 'thematic',
    strength: 'strong',
    source: 'user_verified',
    verified: true,
  },
]

/** Rows from the live census whose target is not a verse in the canon. */
export const unresolvableRows: CrossReferenceFixtureRow[] = [
  {
    target_reference: 'My Lord',
    target_text: null,
    connection_type: 'thematic',
    strength: 'moderate',
    source: 'api_generated',
    verified: false,
  },
  {
    target_reference: 'john 3:46',
    target_text: null,
    connection_type: 'thematic',
    strength: 'moderate',
    source: 'api_generated',
    verified: false,
  },
]
