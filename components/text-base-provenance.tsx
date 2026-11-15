/**
 * Reader-facing provenance for an original-language verse.
 *
 * The app already carries the answer: `greek_occurrences.text_base` is `na` or
 * `tr`, and Hebrew/Aramaic rows come from the Westminster Leningrad Codex. The
 * old reader only disclosed the TR case, so a critical-text verse looked as if
 * it had no provenance at all. This component names the base and the edition
 * for every verse, including the ordinary NA case, and keeps the longer
 * explanation in a `title`/screen-reader label rather than a paragraph.
 *
 * It is intentionally presentational and has no `'use client'` directive: the
 * two callers are already client components, and the same markup is safe in a
 * server component.
 */

import { formatMessage } from '@/lib/bible/edition-copy'
import type { BookNameTranslate } from '@/lib/bible/book-names'
import { TEXT_BASE_LABEL, type TextBase } from '@/lib/bible/text-base'
import { useOptionalI18n } from '@/components/i18n-provider'

export type ProvenanceLanguage = 'greek' | 'hebrew' | 'aramaic' | 'latin'

/**
 * The short edition name a reader sees next to the verse.
 *
 * `NA27/28`, `TR`, `MT` and the edition names are the labels text-critical
 * scholarship uses in every language; they are not translated. The two states
 * that are *prose* rather than an edition name — a Latin entry, an unrecorded
 * base — are, because a `zh-Hant` reader should not meet English where the app
 * is admitting it does not know something.
 */
export function textBaseEditionLabel(
  textBase: TextBase | null,
  language: ProvenanceLanguage,
  t?: BookNameTranslate,
): string {
  const translate: BookNameTranslate =
    t ?? ((_key: string, fallback?: string) => fallback ?? _key)
  if (language === 'hebrew' || language === 'aramaic') {
    return 'Westminster Leningrad Codex (MT)'
  }
  if (language === 'latin') {
    return translate('reader.source.latinEntry', 'Latin edition (not a stored source text)')
  }
  if (!textBase) return translate('reader.source.unrecorded', 'Text base not recorded')
  return TEXT_BASE_LABEL[textBase]
}

/** True when the short label is an edition name rather than localised prose. */
export function textBaseLabelIsEditionName(
  textBase: TextBase | null,
  language: ProvenanceLanguage,
): boolean {
  return language !== 'latin' && textBase !== null
}

/**
 * The longer explanation, including the part the short label cannot carry:
 * the Greek critical text is an amalgam, not a single clean manuscript, and a
 * position may be attested only by TR/Byz even inside an NA verse.
 */
export function textBaseProvenanceDetail(
  textBase: TextBase | null,
  language: ProvenanceLanguage,
): string {
  if (language === 'hebrew') {
    return (
      'Base text: Westminster Leningrad Codex (MT), the Hebrew text read from ' +
      'hebrew_occurrences and its Hebrew lexicon.'
    )
  }
  if (language === 'aramaic') {
    return (
      'Base text: Westminster Leningrad Codex (MT), Aramaic portions. Words ' +
      'absent from aramaic_occurrences are restored at the same position from ' +
      'hebrew_occurrences and their Hebrew lexicon entry.'
    )
  }
  if (language === 'latin') {
    return (
      'This is a Latin lexicon entry, not one of the stored biblical source ' +
      'texts, so no Greek or Hebrew base text applies.'
    )
  }
  if (textBase === 'tr') {
    return (
      'Base text: Textus Receptus (Scrivener 1894), TAGNT TR edition. No ' +
      'critical edition prints this verse; the KJV reads it here.'
    )
  }
  if (textBase === 'na') {
    return (
      'Base text: critical text (NA27/28), read from the STEPBible TAGNT ' +
      'amalgam. TAGNT keeps a position attested only by TR/Byz instead of ' +
      'leaving a hole, so the verse is critical while an individual word can ' +
      'be traditional.'
    )
  }
  return (
    'The base text for this Greek verse is not recorded. A pre-migration row ' +
    'without text_base is shown as unrecorded rather than guessed.'
  )
}

export function TextBaseProvenance({
  textBase,
  language,
  className = '',
}: {
  textBase: TextBase | null
  language: ProvenanceLanguage
  className?: string
}) {
  const { t } = useOptionalI18n()
  const label = textBaseEditionLabel(textBase, language, t)
  const detail = textBaseProvenanceDetail(textBase, language)
  // The provenance note itself is English scholarly prose and is marked as
  // such; the visible label follows the reader's language unless it is an
  // edition name.
  const labelIsEditionName = textBaseLabelIsEditionName(textBase, language)
  return (
    <span
      className={`inline-flex items-center rounded-full border border-border/70 bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground ${className}`}
      title={detail}
      lang={labelIsEditionName ? 'en' : undefined}
      aria-label={formatMessage(
        t('reader.source.provenanceAria', 'Base text and edition: {label}'),
        { label },
      )}
      dir="ltr"
    >
      <span aria-hidden="true">{label}</span>
    </span>
  )
}
