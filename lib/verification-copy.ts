/**
 * Reader-facing verification copy, in the reader's language.
 *
 * The ledger used to print English literals. That was already impolite; once
 * the interface was localised it became a false statement, because the note
 * said "the English wording" to a French or Chinese reader whose payload is not
 * English at all. The strings here are the same facts the ledger reports, in
 * the reader's own language.
 *
 * This module is copy only. It never decides a verdict, a grade or a status:
 * `lib/verification/*` owns that, and the maps below are keyed by its types so
 * a new member cannot be added without a label. Every lookup has an English
 * fallback and an unknown-value fallback, so a raw enum value can never reach
 * the page even if a stored report carries a status this build does not know.
 */

import type {
  LedgerCategory,
  VerificationGrade,
  VerificationLedger,
  VerificationStatus,
} from '@/lib/verification/types'

/** The `t(key, fallback)` signature `useOptionalI18n()` provides. */
export type VerificationTranslate = (key: string, defaultText?: string) => string

type Copy = readonly [key: string, english: string]

/**
 * Report statuses (`VerificationReport.status`). `partial` and `contradicted`
 * were added in `f143ba0`; both are labelled here so neither can fall through
 * to the raw enum.
 */
const STATUS_COPY = {
  verified: ['verification.status.verified', 'Verified'],
  partial: ['verification.status.partial', 'Partly verified'],
  contradicted: ['verification.status.contradicted', 'Contradicted and corrected'],
  unverifiable: ['verification.status.unverifiable', 'Unverifiable'],
  blocked: ['verification.status.blocked', 'Not served'],
} as const satisfies Record<VerificationStatus, Copy>

/** Ledger grades (`VerificationGrade`), which the reader badge shows. */
const GRADE_COPY = {
  verified: ['verification.grade.verified', 'Verified claims'],
  partially_verified: ['verification.grade.partially_verified', 'Partially verified'],
  unverified: ['verification.grade.unverified', 'Not machine-checked'],
  contradicted: ['verification.grade.contradicted', 'Corrections applied'],
} as const satisfies Record<VerificationGrade, Copy>

/** The ledger's five categories. */
const CATEGORY_COPY = {
  originalText: ['verification.category.originalText', 'Original text and citations'],
  strongs: ['verification.category.strongs', "Strong's numbers"],
  lemma: ['verification.category.lemma', 'Lemmas'],
  morphology: ['verification.category.morphology', 'Morphology'],
  transliteration: ['verification.category.transliteration', 'Transliteration'],
} as const satisfies Record<LedgerCategory, Copy>

/**
 * Every grade the ledger can carry, derived from its label map.
 *
 * The map is `satisfies Record<VerificationGrade, Copy>`, so the union cannot
 * gain a member without a label, and this list cannot describe a grade the
 * catalogue lacks.
 */
export const VERIFICATION_GRADES = Object.keys(GRADE_COPY) as VerificationGrade[]

/** Every report status the type allows, derived from its label map. */
export const VERIFICATION_STATUSES = Object.keys(STATUS_COPY) as VerificationStatus[]

/**
 * Every message key this module can ask for. A locale parity test walks this
 * list instead of guessing from the source, and the rendered copy tests use it
 * to prove nothing falls back to English.
 */
export const VERIFICATION_COPY_KEYS = [
  ...Object.values(STATUS_COPY).map(([key]) => key),
  ...Object.values(GRADE_COPY).map(([key]) => key),
  ...Object.values(CATEGORY_COPY).map(([key]) => key),
  'verification.status.unknown',
  'verification.grade.unknown',
  'verification.category.unknown',
  'verification.summary.noRun',
  'verification.summary.verified',
  'verification.summary.partiallyVerified.unresolved',
  'verification.summary.partiallyVerified',
  'verification.summary.unverified',
  'verification.summary.contradicted',
  'verification.details',
  'verification.category.line',
  'verification.category.weak',
  'verification.none',
  'verification.unresolved',
  'verification.unverifiable.line',
  'verification.unverifiable.rendering',
  'verification.unverifiable.insight.one',
  'verification.unverifiable.insight.other',
  'verification.unverifiable.sense.one',
  'verification.unverifiable.sense.other',
  'verification.unverifiable.all',
  'verification.unverifiable.separator',
  'verification.nothingChecked',
] as const

/**
 * `{name}` substitution. Deliberately tiny, and the same rule the editions use:
 * a placeholder the template does not name is left as written rather than
 * rendered as `undefined`.
 */
export function formatVerificationMessage(
  template: string,
  vars: Record<string, string | number | undefined>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key]
    return value === undefined ? match : String(value)
  })
}

function label(
  entry: Copy | undefined,
  t: VerificationTranslate,
  unknown: Copy,
): string {
  const [key, english] = entry ?? unknown
  return t(key, english)
}

/** A status label, never the raw enum: unknown values get their own sentence. */
export function verificationStatusLabel(status: string, t: VerificationTranslate): string {
  const entry = (STATUS_COPY as Record<string, Copy | undefined>)[status]
  return label(entry, t, ['verification.status.unknown', 'Status not recognised'])
}

export function verificationGradeLabel(grade: string, t: VerificationTranslate): string {
  // `aiv-6` never edits prose, so the catalogue's "Corrections applied" is now
  // false. The accurate label is supplied here rather than by re-keying the
  // locale catalogues, which this change does not touch; a locale that lacks
  // the new key falls back to this English sentence.
  if (grade === 'contradicted') {
    return t('verification.grade.contradictedAnnotated', 'Contradicted, shown as written')
  }
  // The ledger itself can only carry a VerificationGrade; the cast keeps a
  // hand-edited stored report from rendering `partially_verified` verbatim.
  const entry = (GRADE_COPY as Record<string, Copy | undefined>)[grade]
  return label(entry, t, ['verification.grade.unknown', 'Grade not recognised'])
}

export function verificationCategoryLabel(
  category: string,
  t: VerificationTranslate,
): string {
  const entry = (CATEGORY_COPY as Record<string, Copy | undefined>)[category]
  return label(entry, t, ['verification.category.unknown', 'Unclassified claim'])
}

/**
 * The one-sentence summary under the grade badge.
 *
 * Each grade gets its own sentence rather than a shared template: "3 of 3
 * matched" and "3 of 3 checkable claims matched" mean different things to a
 * reader, and a translator cannot fix an English sentence with slots in it.
 */
export function verificationGradeSummary(
  ledger: VerificationLedger | null | undefined,
  t: VerificationTranslate,
): string {
  if (!ledger) return t('verification.summary.noRun', 'Verification could not run for this verse.')
  const vars = {
    checked: ledger.checked,
    matched: ledger.matched,
    unresolved: ledger.unresolved,
  }
  switch (ledger.grade) {
    case 'verified':
      return formatVerificationMessage(
        t(
          'verification.summary.verified',
          'All {checked} checkable claims matched the source index.',
        ),
        vars,
      )
    case 'partially_verified':
      return ledger.unresolved > 0
        ? formatVerificationMessage(
            t(
              'verification.summary.partiallyVerified.unresolved',
              '{matched} of {checked} checkable claims matched; {unresolved} could not be settled.',
            ),
            vars,
          )
        : formatVerificationMessage(
            t(
              'verification.summary.partiallyVerified',
              '{matched} of {checked} checkable claims matched.',
            ),
            vars,
          )
    case 'unverified':
      return t('verification.summary.unverified', 'No checkable claim was confirmed for this verse.')
    case 'contradicted':
      // The stored prose is never edited by `aiv-6`: the claim stays where the
      // reader can see it and the objection is listed underneath. The old
      // sentence ("corrected or removed before display") described the
      // destructive policy and is false now. Locale catalogues are outside
      // this change, so the accurate wording is the fallback.
      return t(
        'verification.summary.contradictedAnnotated',
        'A checkable claim contradicts the source index. The prose is shown as written; the flagged claim is listed below.',
      )
  }
}

/**
 * One category row of the expanded details.
 *
 * The count and its unit are one message, so a language that orders them
 * differently is not forced into English word order.
 */
export function verificationCategoryLine(
  category: string,
  counts: { matched: number; checked: number; strength: string },
  t: VerificationTranslate,
): string {
  const line = formatVerificationMessage(
    t('verification.category.line', '{category}: {matched} of {checked} matched'),
    {
      category: verificationCategoryLabel(category, t),
      matched: counts.matched,
      checked: counts.checked,
    },
  )
  return counts.strength === 'weak'
    ? line + t('verification.category.weak', ' (weak check; annotates only)')
    : line
}

function countItem(
  count: number,
  t: VerificationTranslate,
  oneKey: string,
  oneEnglish: string,
  otherKey: string,
  otherEnglish: string,
): string {
  return count === 1
    ? t(oneKey, oneEnglish)
    : formatVerificationMessage(t(otherKey, otherEnglish), { count })
}

/**
 * What the verifier did *not* settle.
 *
 * The first item names the generated translation's wording. It is deliberately
 * not "the English wording": the claim is about the wording of the translation
 * in the reader's target language (AIV generates French, Spanish and Chinese
 * too), and it would be false in every locale where that language is not
 * English — including the English UI, where the target may still be another
 * language.
 */
export function verificationUnverifiableSentence(
  ledger: VerificationLedger | null | undefined,
  t: VerificationTranslate,
): string {
  if (!ledger) {
    return formatVerificationMessage(
      t('verification.unverifiable.line', 'Not machine-checked: {items}. These are human judgement.'),
      {
        items: t(
          'verification.unverifiable.all',
          'the translation’s wording, the insight notes and the word-study glosses',
        ),
      },
    )
  }

  const parts: string[] = []
  if (ledger.unverifiable.rendering > 0) {
    parts.push(t('verification.unverifiable.rendering', 'the translation’s wording'))
  }
  if (ledger.unverifiable.insights > 0) {
    parts.push(
      countItem(
        ledger.unverifiable.insights,
        t,
        'verification.unverifiable.insight.one',
        '1 insight note',
        'verification.unverifiable.insight.other',
        '{count} insight notes',
      ),
    )
  }
  if (ledger.unverifiable.senses > 0) {
    parts.push(
      countItem(
        ledger.unverifiable.senses,
        t,
        'verification.unverifiable.sense.one',
        '1 word-study gloss',
        'verification.unverifiable.sense.other',
        '{count} word-study glosses',
      ),
    )
  }
  if (parts.length === 0) {
    return t('verification.nothingChecked', 'Nothing in this payload is machine-checked.')
  }
  return formatVerificationMessage(
    t('verification.unverifiable.line', 'Not machine-checked: {items}. These are human judgement.'),
    {
      items: parts.join(t('verification.unverifiable.separator', ', ')),
    },
  )
}
