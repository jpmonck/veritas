'use client'

/**
 * The reader-facing verification note.
 *
 * This replaces "Confidence: N%". A percentage implies calibration against
 * adjudicated ground truth, which does not exist for translation fidelity, so
 * the note reports instead what the verifier actually settled and names what it
 * could not check. The grade is always carried by words, never by colour alone,
 * and `unverified` is worded so it cannot read as reassurance.
 *
 * Every string here comes from the catalogue through `lib/verification-copy`.
 * The single English literal this file used to hold — "the English wording" —
 * was false for a French or Chinese reader, whose payload is not English.
 */
import { Badge } from '@/components/ui/badge'
import { useOptionalI18n } from '@/components/i18n-provider'
import { LEDGER_CATEGORIES } from '@/lib/verification/ledger'
import {
  formatVerificationMessage,
  verificationCategoryLine,
  verificationGradeLabel,
  verificationGradeSummary,
  verificationUnverifiableSentence,
  type VerificationTranslate,
} from '@/lib/verification-copy'
import type { VerificationGrade, VerificationLedger } from '@/lib/verification/types'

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

/**
 * The note, with its translator supplied.
 *
 * Split from the context wrapper so a test can render it in any locale without
 * a React provider: the copy is the thing under test, and the ledger it reads is
 * data.
 */
export function VerificationLedgerNoteView({
  ledger,
  t,
}: {
  ledger?: VerificationLedger | null
  t: VerificationTranslate
}) {
  const grade = ledger?.grade ?? 'unverified'
  const present = ledger
    ? LEDGER_CATEGORIES.filter((key) => ledger.categories[key].checked > 0)
    : []

  return (
    <div className="mt-1 space-y-1 text-[0.7rem] leading-relaxed text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge variant="outline" className={GRADE_CLASS[grade]}>
          {verificationGradeLabel(grade, t)}
        </Badge>
        <span>{verificationGradeSummary(ledger, t)}</span>
      </div>

      {ledger ? (
        <details>
          <summary className="cursor-pointer select-none">
            {t('verification.details', 'Verification details')}
          </summary>
          <ul className="mt-1 space-y-0.5 pl-4">
            {present.length > 0 ? (
              present.map((key) => (
                <li key={key}>
                  {verificationCategoryLine(key, ledger.categories[key], t)}
                </li>
              ))
            ) : (
              <li>
                {t(
                  'verification.none',
                  'No checkable claim was present in this payload.',
                )}
              </li>
            )}
            {ledger.unresolved > 0 && (
              <li>
                {formatVerificationMessage(
                  t(
                    'verification.unresolved',
                    'Unresolved by the source index: {count}',
                  ),
                  { count: ledger.unresolved },
                )}
              </li>
            )}
          </ul>
        </details>
      ) : null}

      <p>{verificationUnverifiableSentence(ledger, t)}</p>
    </div>
  )
}

export function VerificationLedgerNote({ ledger }: { ledger?: VerificationLedger | null }) {
  // Optional because presentational pieces also render outside the provider
  // (a badge in a unit test, a card in a printable proof). The fallback is the
  // English catalogue, never a raw key: every helper above supplies one.
  const { t } = useOptionalI18n()
  return <VerificationLedgerNoteView ledger={ledger} t={t} />
}
