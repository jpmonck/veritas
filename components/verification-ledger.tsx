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
import { LEDGER_CATEGORIES, ledgerCategoryForClass } from '@/lib/verification/ledger'
import {
  formatVerificationMessage,
  verificationCategoryLabel,
  verificationCategoryLine,
  verificationGradeLabel,
  verificationGradeSummary,
  verificationUnverifiableSentence,
  type VerificationTranslate,
} from '@/lib/verification-copy'
import type { LedgerAnnotation, LedgerUnresolved, VerificationGrade, VerificationLedger } from '@/lib/verification/types'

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
 * The contradicted claims, in the reader's hands.
 *
 * This is the point of the `aiv-6` policy. Choosing to annotate instead of
 * delete only helps if the annotation is *seen*: prose that silently keeps a
 * claim the source contradicts is the badge-lie in reverse. So the list is
 * rendered outside `<details>` — always visible, directly under the verse —
 * with a rose rule for a settled contradiction and amber for a weak check or a
 * removal an earlier verifier made. The evidence sentence is the verifier's
 * own, not a rewrite; the category label is localised.
 */
export function VerificationAnnotationsView({
  annotations,
  t,
  className = 'mt-1',
}: {
  annotations: readonly LedgerAnnotation[]
  t: VerificationTranslate
  className?: string
}) {
  if (annotations.length === 0) return null
  return (
    <ul className={`${className} space-y-1`}>
      {annotations.map((annotation, index) => {
        const category = ledgerCategoryForClass(annotation.class)
        const historical = annotation.historical === true
        const weak = annotation.strength === 'weak'
        const tone = historical
          ? 'border-amber-300 bg-amber-50/80 text-amber-900'
          : weak
            ? 'border-amber-300 bg-amber-50/60 text-amber-900'
            : 'border-rose-300 bg-rose-50/80 text-rose-900'
        const dot = historical || weak ? 'bg-amber-600' : 'bg-rose-600'
        return (
          <li
            key={`${annotation.field}:${index}`}
            data-verification-annotation={annotation.strength}
            data-verification-historical={historical ? 'true' : undefined}
            className={`flex gap-1.5 rounded-md border px-2 py-1 text-[0.7rem] leading-relaxed ${tone}`}
          >
            <span aria-hidden className={`mt-[0.4em] h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            <span dir="auto">
              {category ? (
                <span className="font-medium">{verificationCategoryLabel(category, t)}: </span>
              ) : null}
              {annotation.note}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The claims the source index could not settle (`aiv-10`).
 *
 * Rendered beside the annotations and read differently on purpose: slate, not
 * rose or amber, because nothing here is asserted to be wrong. What it fixes is
 * a `partially_verified` badge that named nothing — 303 stored rows said
 * "partially verified" with an empty annotation list, because the annotate
 * policy only annotates contradictions while their grade came from claims the
 * oracle could not check. The note is the verifier's own evidence sentence, so
 * the reader can see which claim is open and why, rather than being asked to
 * trust a badge.
 */
export function VerificationUnresolvedView({
  unresolvedClaims,
  t,
  className = 'mt-1',
}: {
  unresolvedClaims: readonly LedgerUnresolved[]
  t: VerificationTranslate
  className?: string
}) {
  if (unresolvedClaims.length === 0) return null
  return (
    <ul className={`${className} space-y-1`}>
      {unresolvedClaims.map((record, index) => {
        const category = ledgerCategoryForClass(record.class)
        return (
          <li
            key={`${record.field}:${index}`}
            data-verification-unresolved={record.strength}
            className="flex gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1 text-[0.7rem] leading-relaxed text-slate-700"
          >
            <span aria-hidden className="mt-[0.4em] h-1.5 w-1.5 shrink-0 rounded-full border border-slate-500" />
            <span dir="auto">
              {category ? (
                <span className="font-medium">{verificationCategoryLabel(category, t)}: </span>
              ) : null}
              {record.note}
            </span>
          </li>
        )
      })}
    </ul>
  )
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
  const annotations = ledger?.annotations ?? []

  return (
    <div className="mt-1 space-y-1 text-[0.7rem] leading-relaxed text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge variant="outline" className={GRADE_CLASS[grade]}>
          {verificationGradeLabel(grade, t)}
        </Badge>
        <span>{verificationGradeSummary(ledger, t)}</span>
      </div>

      {/* Always visible, never behind the details disclosure: an annotated
          contradiction that a reader has to open is a claim presented as
          settled. See `VerificationAnnotationsView`. */}
      <VerificationAnnotationsView annotations={annotations} t={t} />
      {/* Also always visible: on a partial row these are the only account of
          *why* it is partial. Without them the badge named nothing. */}
      <VerificationUnresolvedView unresolvedClaims={ledger?.unresolvedClaims ?? []} t={t} />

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
