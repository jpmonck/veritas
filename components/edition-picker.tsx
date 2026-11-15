'use client'

import { AlertTriangle } from 'lucide-react'
import {
  editionForCode,
  editionGroups,
  unavailableEditions,
  type BibleEdition,
} from '@/lib/bible/versions'
import type { UnservedEditions } from '@/lib/bible/edition-availability'
import { unavailableReasonText } from '@/lib/bible/edition-availability'
import { useI18n } from '@/components/i18n-provider'
import {
  editionGroupLabel,
  editionNoteCopy,
  editionOptionText,
  formatMessage,
  notOfferedCopy,
} from '@/lib/bible/edition-copy'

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
 *
 * Every sentence comes from the `editions` messages namespace, so the picker is
 * localised with the rest of the chrome. Edition codes and names are facts and
 * stay as they are.
 */
function EditionNote({
  edition,
  runtimeReason,
}: {
  edition: BibleEdition
  runtimeReason?: string
}) {
  const { t } = useI18n()
  const note = editionNoteCopy(edition, runtimeReason, t)
  if (!note) return null

  if (note.tone === 'warning') {
    return (
      <p className="mt-2 flex items-start gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] leading-snug text-amber-900">
        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{note.text}</span>
      </p>
    )
  }

  if (note.tone === 'machine') {
    return (
      <p className="mt-2 rounded border border-purple-300 bg-purple-50 px-2 py-1.5 text-[11px] leading-snug text-purple-900">
        {note.text}
      </p>
    )
  }

  return (
    <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{note.text}</p>
  )
}

export interface EditionPickerProps {
  value: string
  onChange: (code: string) => void
  id?: string
  /** Codes this deployment cannot serve at request time, with the reason. */
  unserved?: UnservedEditions
  /**
   * The locale-derived default currently in force, or `null` when the edition
   * on screen is the reader's own choice (or the plain English fallback).
   *
   * It is shown as a line under the control for the same reason a substitution
   * is: the reader has to be able to tell why the text is in this edition. No
   * modal, no toast — a note beside the control that produced it.
   */
  localeDefault?: string | null
}

export function EditionPicker({
  value,
  onChange,
  id = 'edition-picker',
  unserved = {},
  localeDefault = null,
}: EditionPickerProps) {
  const { t } = useI18n()
  const selected = editionForCode(value)
  // The static reason is a fact with a localised rendering; the environment's
  // reason is quoted as it is. See `unavailableReasonText`.
  const rawRuntimeReason = selected ? unserved[selected.code] : undefined
  const selectedRuntimeReason =
    rawRuntimeReason === undefined
      ? undefined
      : selected?.unavailable
        ? unavailableReasonText(selected, t)
        : rawRuntimeReason
  // Static unavailability is decided in the table; runtime unavailability is
  // decided per request. Both are named below the control, never offered.
  const missing = [
    ...unavailableEditions().map((edition) => ({
      code: edition.code,
      name: edition.name,
      reason: unavailableReasonText(edition, t),
    })),
    ...Object.entries(unserved)
      .filter(([code]) => !unavailableEditions().some((edition) => edition.code === code))
      .map(([code, reason]) => ({
        code,
        name: editionForCode(code)?.name ?? code,
        reason,
      })),
  ]
  const notOffered = notOfferedCopy(missing, t)

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-gray-700 mb-2 block">
        {t('edition.label', 'Translation')}
      </label>
      <select
        id={id}
        value={selected?.code ?? value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={localeDefault ? `${id}-locale-default` : undefined}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-burgundy focus:border-transparent"
      >
        {selected && selectedRuntimeReason ? (
          <option value={selected.code} disabled>
            {editionOptionText(selected, unserved, t)}
          </option>
        ) : !selected ? (
          <option value={value} disabled>
            {formatMessage(t('edition.option.unknown', '{code} — not offered'), { code: value })}
          </option>
        ) : null}
        {editionGroups(unserved).map((group) => (
          <optgroup
            key={group.id}
            label={editionGroupLabel(group.id, t, group.label)}
          >
            {group.editions.map((edition) => (
              <option key={edition.code} value={edition.code}>
                {editionOptionText(edition, unserved, t)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {localeDefault && (
        <p
          id={`${id}-locale-default`}
          data-testid="edition-locale-default"
          className="mt-2 text-[11px] leading-snug text-muted-foreground"
        >
          {formatMessage(
            t(
              'edition.note.localeDefault',
              'This reader opened with {code}, the edition for your interface language ({language}). Choosing another translation ends the automatic choice.',
            ),
            {
              code: localeDefault,
              // The language's own name, as its readers write it — a fact from
              // the edition table, not a translated string.
              language: editionForCode(localeDefault)?.languageLabel ?? localeDefault,
            },
          )}
        </p>
      )}
      {selected && (
        <EditionNote edition={selected} runtimeReason={selectedRuntimeReason} />
      )}
      {notOffered && (
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{notOffered}</p>
      )}
    </div>
  )
}
