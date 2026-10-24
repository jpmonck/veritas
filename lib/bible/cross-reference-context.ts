/**
 * Cross-reference ranking and prompt rendering.
 *
 * Client-safe by construction: this module has no imports, no database client
 * and no `node:` built-ins, so a component may use it without pulling
 * `bible-data-service` (and its provider and corpus dependencies) into the
 * browser bundle. `lib/services/bible-data-service.ts` re-exports everything
 * here so server callers keep one import site.
 */

/**
 * Provenance for a cross-reference. A row is evidence only when
 * `verified === true`. Everything else — including `verified` NULL, which is
 * what a schema that predates the column leaves on old rows — is a hypothesis.
 */
export interface CrossReferenceProvenance {
  verified: boolean
  source: string | null
}

/**
 * `strength` is a TEXT column holding 'strong' | 'moderate' | 'weak'. Ordering
 * it in SQL sorts by collation ('weak' > 'strong' > 'moderate' ascending), so
 * the ranking has to be explicit. Keep this the only definition of the order.
 */
export const CROSS_REFERENCE_STRENGTH_RANK: Record<'strong' | 'moderate' | 'weak', number> = {
  strong: 0,
  moderate: 1,
  weak: 2,
}

/**
 * Semantic order for cross-references: verified evidence first, then
 * strong > moderate > weak, then a stable reference tie-break. Missing or
 * unknown provenance and strength sort last rather than being promoted.
 */
export function orderCrossReferences<
  T extends {
    strength?: string | null
    verified?: boolean | null
    reference?: string | null
    target_reference?: string | null
  },
>(refs: readonly T[]): T[] {
  return [...refs].sort((a, b) => {
    const verifiedDelta = Number(b.verified === true) - Number(a.verified === true)
    if (verifiedDelta !== 0) return verifiedDelta

    const rankA = CROSS_REFERENCE_STRENGTH_RANK[a.strength as keyof typeof CROSS_REFERENCE_STRENGTH_RANK] ?? 3
    const rankB = CROSS_REFERENCE_STRENGTH_RANK[b.strength as keyof typeof CROSS_REFERENCE_STRENGTH_RANK] ?? 3
    if (rankA !== rankB) return rankA - rankB

    return (a.reference ?? a.target_reference ?? '').localeCompare(b.reference ?? b.target_reference ?? '')
  })
}

export const UNVERIFIED_CROSS_REFERENCE_INSTRUCTION =
  'Cross references marked unverified are machine-generated hypotheses, not established evidence. If you rely on one, say that it is unverified.'

export function splitCrossReferences<T extends { verified?: boolean | null }>(
  refs: readonly T[],
): { verified: T[]; unverified: T[] } {
  return {
    verified: refs.filter((ref) => ref.verified === true),
    unverified: refs.filter((ref) => ref.verified !== true),
  }
}

export interface CrossReferenceMapEntry {
  reference: string
  text: string
  verified: boolean
}

/**
 * Project cross-reference rows onto the minimal node data the semantic map
 * renders. Kept here so the map cannot lose provenance while renaming columns:
 * `verified === true` is evidence, anything else (including a missing field)
 * is an unverified lead.
 */
export function crossReferenceMapEntries(
  rows: readonly {
    reference?: string | null
    target_reference?: string | null
    text?: string | null
    target_text?: string | null
    source_text?: string | null
    verified?: boolean | null
  }[],
): CrossReferenceMapEntry[] {
  return rows.map((row, index) => ({
    reference: row.reference || row.target_reference || `Verse ${index + 1}`,
    text: row.text || row.target_text || row.source_text || '',
    verified: row.verified === true,
  }))
}

export interface CrossReferenceContextItem {
  reference: string
  text?: string | null
  strength?: string | null
  verified?: boolean
  source?: string | null
}

/**
 * Render cross-reference context for a model: verified evidence and unverified
 * leads are separate blocks, so a fabricated reference cannot be read as
 * established support. Rows without provenance are treated as unverified.
 */
export function formatCrossReferenceContext(
  refs: readonly CrossReferenceContextItem[],
): string {
  const ordered = orderCrossReferences(refs)
  const { verified: established, unverified: leads } = splitCrossReferences(ordered)

  const line = (ref: CrossReferenceContextItem, unverified: boolean) =>
    `- ${unverified ? '[unverified] ' : ''}${ref.reference}: ${ref.text || '(no text)'}`

  return [
    'CROSS REFERENCES (verified):',
    established.length > 0 ? established.map((ref) => line(ref, false)).join('\n') : '(none)',
    '',
    'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):',
    leads.length > 0 ? leads.map((ref) => line(ref, true)).join('\n') : '(none)',
  ].join('\n')
}
