/**
 * The one place an Ask answer says whether its claims were traced.
 *
 * Every mode renders this component, so a close reading, a sermon prep and a
 * general answer cannot drift into different subtrees: a verified turn gets a
 * quiet count of what the verifier checked, a partial turn names the claims it
 * could not trace, and a turn with no verification metadata renders nothing.
 * Nothing here decides what was verified — it only reports `verification`.
 */
export interface StudyVerification {
  status: 'verified' | 'partial'
  unverified: { kind: 'reference' | 'quotation'; text: string }[]
  checked: { references: number; quotations: number }
  /** Absent on rows written before the unchecked count existed. */
  unchecked?: { references: number; quotations: number }
}

export function VerificationSummary({
  verification,
  degraded = false,
}: {
  verification?: StudyVerification | null
  degraded?: boolean
}) {
  // No metadata means no check ran. Saying nothing is the honest rendering;
  // a "verified" line here would claim a check that never happened.
  if (!verification) return null

  const unverified = verification.unverified ?? []
  const unchecked =
    (verification.unchecked?.references ?? 0) + (verification.unchecked?.quotations ?? 0)
  const claims = (verification.checked?.references ?? 0) + (verification.checked?.quotations ?? 0)
  const clean = unverified.length === 0 && unchecked === 0

  return (
    <div
      data-verification-summary={verification.status}
      className="mb-2 space-y-1 px-1 text-xs text-muted-foreground"
    >
      {degraded && (
        <p>The search stopped at its time limit, so this answer rests on what it reached.</p>
      )}
      {unverified.length > 0 && (
        <p>
          Checked against what was read: {unverified.length}{' '}
          {unverified.length === 1 ? 'claim' : 'claims'} could not be traced —{' '}
          {unverified.map((item) => item.text).join('; ')}. Treat{' '}
          {unverified.length === 1 ? 'it' : 'them'} with care.
        </p>
      )}
      {unchecked > 0 && (
        <p>
          Not examined: {unchecked} {unchecked === 1 ? 'claim' : 'claims'} past the check limit.
        </p>
      )}
      {clean && (
        <p>
          Traced to what was read: {claims} {claims === 1 ? 'claim' : 'claims'}
        </p>
      )}
    </div>
  )
}
