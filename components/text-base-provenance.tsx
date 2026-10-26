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

import { TEXT_BASE_LABEL, type TextBase } from '@/lib/bible/text-base'

export type ProvenanceLanguage = 'greek' | 'hebrew' | 'aramaic' | 'latin'

/** The short edition name a reader sees next to the verse. */
export function textBaseEditionLabel(
  textBase: TextBase | null,
  language: ProvenanceLanguage,
): string {
  if (language === 'hebrew' || language === 'aramaic') {
    return 'Westminster Leningrad Codex (MT)'
  }
  if (language === 'latin') return 'Latin edition (not a stored source text)'
  if (!textBase) return 'Text base not recorded'
  return TEXT_BASE_LABEL[textBase]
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
  const label = textBaseEditionLabel(textBase, language)
  const detail = textBaseProvenanceDetail(textBase, language)
  return (
    <span
      className={`inline-flex items-center rounded-full border border-border/70 bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground ${className}`}
      title={detail}
      aria-label={`Base text and edition: ${label}. ${detail}`}
      lang="en"
      dir="ltr"
    >
      <span aria-hidden="true">{label}</span>
    </span>
  )
}
