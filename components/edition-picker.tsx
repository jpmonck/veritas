'use client'

import { AlertTriangle } from 'lucide-react'
import {
  editionForCode,
  editionGroups,
  unavailableEditions,
  type BibleEdition,
} from '@/lib/bible/versions'
import {
  editionOptionLabel,
  type UnservedEditions,
} from '@/lib/bible/edition-availability'

/**
 * The one translation picker.
 *
 * It renders `BIBLE_EDITIONS` directly: the labels, the substitution warning
 * and the slow-edition warning are all facts on the metadata, so a reader
 * cannot be shown a clean "NASB" option that quietly returns WEB. Editions the
 * deployment cannot serve are not options at all; they are named once below
 * the control with the reason.
 *
 * `unserved` carries the request-time answer (a hard-gated edition whose
 * provider key is absent). Those codes are removed from the selectable groups
 * and listed with NRSVue, so NIV/NLT can never be advertised as ordinary
 * published editions on a deployment where choosing them is a hard failure.
 */
function EditionNote({
  edition,
  runtimeReason,
}: {
  edition: BibleEdition
  runtimeReason?: string
}) {
  if (runtimeReason) {
    return (
      <p className="mt-2 flex items-start gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] leading-snug text-amber-900">
        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        <span>
          {edition.code} cannot load on this deployment: {runtimeReason}. This is a configuration
          limit, not a temporary outage — choose another edition.
        </span>
      </p>
    )
  }

  if (!edition.served && edition.disclosure) {
    return (
      <p className="mt-2 flex items-start gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] leading-snug text-amber-900">
        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{edition.disclosure}</span>
      </p>
    )
  }

  if (edition.aiGenerated) {
    return (
      <p className="mt-2 rounded border border-purple-300 bg-purple-50 px-2 py-1.5 text-[11px] leading-snug text-purple-900">
        Machine-generated text. This is not a published edition and has had no human editorial
        review.
      </p>
    )
  }

  if (edition.cost === 'per-verse') {
    return (
      <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
        This edition loads one request per verse from the provider. A long chapter (Psalm 119 has
        176 verses) can take a while.
      </p>
    )
  }

  return null
}

export interface EditionPickerProps {
  value: string
  onChange: (code: string) => void
  id?: string
  /** Codes this deployment cannot serve at request time, with the reason. */
  unserved?: UnservedEditions
}

export function EditionPicker({
  value,
  onChange,
  id = 'edition-picker',
  unserved = {},
}: EditionPickerProps) {
  const selected = editionForCode(value)
  const selectedRuntimeReason = selected ? unserved[selected.code] : undefined
  // Static unavailability is decided in the table; runtime unavailability is
  // decided per request. Both are named below the control, never offered.
  const missing = [
    ...unavailableEditions().map((edition) => ({
      code: edition.code,
      reason: edition.unavailable ?? 'unavailable',
    })),
    ...Object.entries(unserved)
      .filter(([code]) => !unavailableEditions().some((edition) => edition.code === code))
      .map(([code, reason]) => ({ code, reason })),
  ]

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-gray-700 mb-2 block">
        Translation
      </label>
      <select
        id={id}
        value={selected?.code ?? value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-burgundy focus:border-transparent"
      >
        {selected && selectedRuntimeReason ? (
          <option value={selected.code} disabled>
            {editionOptionLabel(selected, unserved)}
          </option>
        ) : !selected ? (
          <option value={value} disabled>
            {value} — not offered
          </option>
        ) : null}
        {editionGroups(unserved).map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.editions.map((edition) => (
              <option key={edition.code} value={edition.code}>
                {editionOptionLabel(edition, unserved)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {selected && (
        <EditionNote edition={selected} runtimeReason={selectedRuntimeReason} />
      )}
      {missing.length > 0 && (
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          Not offered:{' '}
          {missing.map((entry) => `${entry.code} (${entry.reason})`).join('; ')}
        </p>
      )}
    </div>
  )
}
