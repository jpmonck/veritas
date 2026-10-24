'use client'

/**
 * The reader-facing verification note.
 *
 * This replaces "Confidence: N%". A percentage implies calibration against
 * adjudicated ground truth, which does not exist for translation fidelity, so
 * the note reports instead what the verifier actually settled and names what it
 * could not check. The grade is always carried by words, never by colour alone,
 * and `unverified` is worded so it cannot read as reassurance.
 */
import { Badge } from '@/components/ui/badge'
import { LEDGER_CATEGORIES } from '@/lib/verification/ledger'
import type { LedgerCategory, VerificationGrade, VerificationLedger } from '@/lib/verification/types'

const CATEGORY_LABEL: Record<LedgerCategory, string> = {
  originalText: 'Original text and citations',
  strongs: "Strong's numbers",
  lemma: 'Lemmas',
  morphology: 'Morphology',
  transliteration: 'Transliteration',
}

const GRADE_LABEL: Record<VerificationGrade, string> = {
  verified: 'Verified claims',
  partially_verified: 'Partially verified',
  unverified: 'Not machine-checked',
  contradicted: 'Corrections applied',
}

/**
 * Emerald and slate are the repo's existing Verified / Unverified-lead
 * convention (`components/exegetical-analysis-panel.tsx`). Amber and rose are
 * added only for the two grades that did not exist before; the text label is
 * the primary signal.
 */
const GRADE_CLASS: Record<VerificationGrade, string> = {
  verified: 'border-emerald-300 text-emerald-800',
  partially_verified: 'border-amber-300 text-amber-800',
  unverified: 'border-slate-300 text-slate-600',
  contradicted: 'border-rose-300 text-rose-800',
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

function unverifiableLine(ledger: VerificationLedger): string {
  const parts: string[] = []
  if (ledger.unverifiable.rendering > 0) parts.push('the English wording')
  if (ledger.unverifiable.insights > 0) {
    parts.push(plural(ledger.unverifiable.insights, 'insight note', 'insight notes'))
  }
  if (ledger.unverifiable.senses > 0) {
    parts.push(plural(ledger.unverifiable.senses, 'word-study gloss', 'word-study glosses'))
  }
  if (parts.length === 0) return 'Nothing in this payload is machine-checked.'
  return `Not machine-checked: ${parts.join(', ')}. These are human judgement.`
}

function gradeSummary(ledger: VerificationLedger | null | undefined): string {
  if (!ledger) return 'Verification could not run for this verse.'
  switch (ledger.grade) {
    case 'verified':
      return `All ${ledger.checked} checkable claims matched the source index.`
    case 'partially_verified':
      return ledger.unresolved > 0
        ? `${ledger.matched} of ${ledger.checked} checkable claims matched; ${ledger.unresolved} could not be settled.`
        : `${ledger.matched} of ${ledger.checked} checkable claims matched.`
    case 'unverified':
      return 'No checkable claim was confirmed for this verse.'
    case 'contradicted':
      return 'A checkable claim contradicted the source index and was corrected or removed before display.'
  }
}

export function VerificationLedgerNote({ ledger }: { ledger?: VerificationLedger | null }) {
  const grade = ledger?.grade ?? 'unverified'
  const present = ledger ? LEDGER_CATEGORIES.filter((key) => ledger.categories[key].checked > 0) : []

  return (
    <div className="mt-1 space-y-1 text-[0.7rem] leading-relaxed text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge variant="outline" className={GRADE_CLASS[grade]}>
          {GRADE_LABEL[grade]}
        </Badge>
        <span>{gradeSummary(ledger)}</span>
      </div>

      {ledger ? (
        <details>
          <summary className="cursor-pointer select-none">Verification details</summary>
          <ul className="mt-1 space-y-0.5 pl-4">
            {present.length > 0 ? (
              present.map((key) => {
                const count = ledger.categories[key]
                return (
                  <li key={key}>
                    {CATEGORY_LABEL[key]}: {count.matched} of {count.checked} matched
                    {count.strength === 'weak' ? ' (weak check; annotates only)' : ''}
                  </li>
                )
              })
            ) : (
              <li>No checkable claim was present in this payload.</li>
            )}
            {ledger.unresolved > 0 && <li>Unresolved by the source index: {ledger.unresolved}</li>}
          </ul>
        </details>
      ) : null}

      <p>{ledger ? unverifiableLine(ledger) : 'Not machine-checked: the English wording, the insight notes and the word-study glosses are human judgement.'}</p>
    </div>
  )
}
