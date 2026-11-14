'use client'

import { AlertTriangle } from 'lucide-react'
import {
  editionForCode,
  editionGroups,
  unavailableEditions,
  type BibleEdition,
} from '@/lib/bible/versions'

/**
 * The one translation picker.
 *
 * It renders `BIBLE_EDITIONS` directly: the labels, the substitution warning
 * and the slow-edition warning are all facts on the metadata, so a reader
 * cannot be shown a clean "NASB" option that quietly returns WEB. Editions the
 * deployment cannot serve are not options at all; they are named once below
 * the control with the reason.
 */

function optionLabel(edition: BibleEdition): string {
  if (edition.unavailable) return `${edition.code} — unavailable`
  if (!edition.served) {
    return `${edition.code} — ${edition.name} (not served: reads ${edition.servedFrom})`
  }
  const suffixes: string[] = []
  if (edition.aiGenerated) suffixes.push('machine-generated')
  if (edition.language !== 'en') suffixes.push(edition.languageLabel)
  if (edition.cost === 'per-verse') suffixes.push('one call per verse')
  return `${edition.code} — ${edition.name}${suffixes.length > 0 ? ` (${suffixes.join('; ')})` : ''}`
}

function EditionNote({ edition }: { edition: BibleEdition }) {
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
}

export function EditionPicker({ value, onChange, id = 'edition-picker' }: EditionPickerProps) {
  const selected = editionForCode(value)
  const missing = unavailableEditions()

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
        {!selected && (
          <option value={value} disabled>
            {value} — not offered
          </option>
        )}
        {editionGroups().map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.editions.map((edition) => (
              <option key={edition.code} value={edition.code}>
                {optionLabel(edition)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {selected && <EditionNote edition={selected} />}
      {missing.length > 0 && (
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          Not offered:{' '}
          {missing
            .map((edition) => `${edition.code} (${edition.unavailable ?? 'unavailable'})`)
            .join('; ')}
        </p>
      )}
    </div>
  )
}
