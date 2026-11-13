/**
 * Field-level attribution for a sparse override.
 *
 * A single row-level badge cannot say "the gloss is yours, the transliteration
 * is core", which is the whole point of an `override`: it changes one field of
 * a core entry and inherits the rest. This component renders every overridable
 * field the resolver reported, with the value to display and a marker saying
 * where that value came from:
 *
 *   - `yours` — the user set this field; core still has its own value, which is
 *     kept in `coreValue` and quoted in the explanation.
 *   - `yours · new` — the user set a field the core entry leaves empty. It is
 *     labelled as an addition, never presented as core text.
 *   - `core` — untouched, still the authoritative lexicon's.
 *
 * Presentational only, like components/text-base-provenance.tsx: no `'use
 * client'`, no data access, safe in either kind of component.
 */

import type {
  PersonalLexiconOverrideField,
  ResolvedLexiconField,
} from '@/lib/services/personal-lexicon'

const LABELS: Record<PersonalLexiconOverrideField, string> = {
  transliteration: 'transliteration',
  part_of_speech: 'part of speech',
  gloss: 'gloss',
}

/** The short marker a reader sees next to one field's value. */
export function fieldLayerLabel(field: ResolvedLexiconField): string {
  if (field.layer === 'core') return 'core'
  return field.addedToCore ? 'yours \u00b7 new' : 'yours'
}

/** The longer explanation, kept in `title`/`aria-label` rather than a paragraph. */
export function fieldLayerDetail(field: ResolvedLexiconField): string {
  const label = LABELS[field.field] ?? field.field
  if (field.layer === 'core') {
    return `This ${label} comes from the authoritative lexicon, unchanged.`
  }
  if (field.addedToCore) {
    return `This ${label} is yours. The core entry has no ${label}, so this is an addition, not core text.`
  }
  return `This ${label} is yours. The core lexicon still says: ${field.coreValue}. The core entry was not changed.`
}

export function LexiconFieldProvenance({
  fields,
  exclude,
  hideCore = false,
  className = '',
}: {
  fields?: readonly ResolvedLexiconField[]
  /** Fields rendered elsewhere on the same row (the gloss usually is). */
  exclude?: readonly PersonalLexiconOverrideField[]
  /** Show only the fields the user set, for a compact inline row. */
  hideCore?: boolean
  className?: string
}) {
  if (!fields || fields.length === 0) return null

  const shown = fields.filter((field) => {
    if (exclude?.includes(field.field)) return false
    if (!field.value) return false
    if (hideCore && field.layer !== 'personal') return false
    return true
  })
  if (shown.length === 0) return null

  return (
    <span
      className={`inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}
      data-personal-fields=""
      lang="en"
      dir="ltr"
    >
      {shown.map((field) => {
        const label = LABELS[field.field] ?? field.field
        const detail = fieldLayerDetail(field)
        const personal = field.layer === 'personal'
        const tone = personal
          ? 'border-primary/50 bg-primary/10 text-foreground'
          : 'border-border/60 bg-muted/40 text-muted-foreground'
        return (
          <span
            key={field.field}
            className="inline-flex items-baseline gap-1 text-[11px]"
            data-field={field.field}
            data-field-layer={field.layer}
            data-field-added={field.addedToCore ? 'true' : 'false'}
          >
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium" dir="auto">
              {field.value}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-1.5 py-0 text-[10px] font-medium ${tone}`}
              title={detail}
              aria-label={`${label}: ${fieldLayerLabel(field)}. ${detail}`}
            >
              <span aria-hidden="true">{fieldLayerLabel(field)}</span>
            </span>
          </span>
        )
      })}
    </span>
  )
}
