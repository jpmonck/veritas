'use client'

/**
 * Annotate one capture: phonetic notation, the user's own gloss, and an
 * optional link to a personal lexicon entry.
 *
 * Layer convention: every value on this form is the user's own, so the gloss is
 * labelled with the same `GlossLayerBadge` the reader uses for a personal
 * gloss ("Your gloss"). No core gloss is shown or implied here, and the badge
 * component is imported rather than re-implemented so there is one convention.
 *
 * Saving only sends the three fields the API accepts. A failure leaves the
 * audio untouched: annotation is additive, and the recording is never deleted
 * by an abandoned edit.
 */

import { useState } from 'react'

import { GlossLayerBadge } from '@/components/personal-lexicon/gloss-layer-badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  VOICE_CAPTURE_ANNOTATION_MAX,
  type VoiceCaptureDto,
} from '@/lib/services/voice-capture'

import { PhoneticNotationField } from './phonetic-notation-field'
import type { CaptureLexiconOption } from './types'

const NO_ENTRY = '__none__'

export function CaptureAnnotationForm({
  capture,
  options,
  onSaved,
  onDeleted,
}: {
  capture: VoiceCaptureDto
  options: readonly CaptureLexiconOption[]
  onSaved: (capture: VoiceCaptureDto) => void
  onDeleted: (id: string) => void
}) {
  const [phoneticText, setPhoneticText] = useState(capture.phonetic.text)
  const [annotation, setAnnotation] = useState(capture.annotation)
  const [entryId, setEntryId] = useState(capture.personalLexiconEntryId ?? NO_ENTRY)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(null)

  const linkedEntry = options.find((option) => option.id === entryId) ?? null

  async function save() {
    setSaving(true)
    setError(null)
    setSavedAt(null)
    try {
      const response = await fetch(`/api/capture/${capture.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneticText,
          annotation,
          personalLexiconEntryId: entryId === NO_ENTRY ? null : entryId,
        }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body?.success) {
        throw new Error(body?.error || 'Your annotation was not saved.')
      }
      onSaved(body.capture as VoiceCaptureDto)
      setSavedAt(new Date().toLocaleTimeString())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your annotation was not saved.')
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        'Delete this capture and its audio? Your notation and gloss go with it. This cannot be undone.',
      )
    ) {
      return
    }

    setDeleting(true)
    setError(null)
    try {
      const response = await fetch(`/api/capture/${capture.id}`, { method: 'DELETE' })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body?.success) {
        throw new Error(body?.error || 'The capture was not deleted.')
      }
      onDeleted(capture.id)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The capture was not deleted.')
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <PhoneticNotationField
        value={phoneticText}
        onChange={setPhoneticText}
        disabled={saving || deleting}
      />

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={`annotation-${capture.id}`} className="text-sm font-medium">
            Your gloss
          </Label>
          <GlossLayerBadge resolution={{ layer: 'personal', suppressedCoreGlosses: [] }} />
        </div>
        <Textarea
          id={`annotation-${capture.id}`}
          value={annotation}
          onChange={(event) => setAnnotation(event.target.value)}
          placeholder="What it means to you — a word, a phrase, or nothing at all yet."
          rows={3}
          maxLength={VOICE_CAPTURE_ANNOTATION_MAX}
          dir="auto"
          lang="en"
          disabled={saving || deleting}
        />
        <p className="text-[11px] leading-snug text-muted-foreground">
          Only you write this. Veritas does not translate or interpret what you said, and an
          empty gloss is a valid answer.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`entry-${capture.id}`} className="text-sm font-medium">
          Attach to a personal lexicon entry
        </Label>
        <Select
          value={entryId}
          onValueChange={setEntryId}
          disabled={saving || deleting || options.length === 0}
        >
          <SelectTrigger id={`entry-${capture.id}`}>
            <SelectValue placeholder="Not attached" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_ENTRY}>Not attached</SelectItem>
            {options.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.surfaceForm}
                {option.gloss ? ` — ${option.gloss}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {linkedEntry ? (
          <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground" dir="auto">
            <span>
              {linkedEntry.surfaceForm}
              {linkedEntry.gloss ? ` — ${linkedEntry.gloss}` : ''}
            </span>
            <GlossLayerBadge resolution={{ layer: 'personal', suppressedCoreGlosses: [] }} />
          </p>
        ) : (
          <p className="text-[11px] leading-snug text-muted-foreground">
            You can capture a sound before deciding what it means. It stays unattached until you
            choose.
          </p>
        )}
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {savedAt ? (
        <p className="text-xs text-muted-foreground">Saved at {savedAt}.</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" onClick={save} disabled={saving || deleting}>
          {saving ? 'Saving…' : 'Save notation and gloss'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={remove}
          disabled={saving || deleting}
          className="text-destructive"
        >
          {deleting ? 'Deleting…' : 'Delete capture'}
        </Button>
      </div>
    </div>
  )
}
