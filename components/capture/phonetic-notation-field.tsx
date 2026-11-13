'use client'

/**
 * The user's phonetic notation.
 *
 * Everything shown here comes from the user's own keystrokes. The parser is
 * shared with the API (lib/services/voice-capture.ts), so what the preview says
 * is exactly what the server will store - there is no second notation dialect
 * and no model in between.
 *
 * The syllable chips are a rendering of the user's text, not an analysis of the
 * audio: this component never receives the recording.
 */

import { useId, useMemo } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  parsePhoneticNotation,
  VOICE_CAPTURE_PHONETIC_MAX,
} from '@/lib/services/voice-capture'

export function PhoneticNotationField({
  value,
  onChange,
  disabled = false,
}: {
  value: string
  onChange: (next: string) => void
  disabled?: boolean
}) {
  const inputId = useId()
  const hintId = useId()
  const parsed = useMemo(() => parsePhoneticNotation(value), [value])

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={inputId} className="text-sm font-medium">
          Phonetic notation (yours)
        </Label>
        <span className="text-[10px] tabular-nums text-muted-foreground" dir="ltr">
          {parsed.ok ? parsed.notation.syllableCount : 0} syllables
        </span>
      </div>

      <Input
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="beh-rah-KHAH"
        dir="auto"
        lang="en"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        maxLength={VOICE_CAPTURE_PHONETIC_MAX}
        aria-describedby={hintId}
        aria-invalid={!parsed.ok}
      />

      <p id={hintId} className="text-[11px] leading-snug text-muted-foreground">
        Syllables separated by <span dir="ltr">-</span>. Capitalise the stressed syllable
        (<span dir="ltr">beh-rah-KHAH</span>) or put <span dir="ltr">ˈ</span> before it.
        This is your spelling of the sound — it is never generated.
      </p>

      {parsed.ok ? (
        parsed.notation.syllables.length > 0 ? (
          <div className="flex flex-wrap items-baseline gap-1 pt-0.5" data-phonetic-preview="">
            {parsed.notation.syllables.map((syllable, index) => {
              const stressed = parsed.notation.stressed.includes(index)
              return (
                <span
                  key={`${syllable}-${index}`}
                  className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-xs ${
                    stressed
                      ? 'border-primary/50 bg-primary/10 font-semibold text-foreground'
                      : 'border-border/60 bg-muted/40 text-muted-foreground'
                  }`}
                  dir="auto"
                >
                  {syllable}
                  {stressed ? (
                    <span className="ml-1 text-[9px] uppercase tracking-wide opacity-70" aria-hidden="true">
                      stress
                    </span>
                  ) : null}
                </span>
              )
            })}
          </div>
        ) : null
      ) : (
        <p className="text-[11px] text-amber-700 dark:text-amber-300" dir="auto" role="alert">
          {parsed.error}
        </p>
      )}
    </div>
  )
}
