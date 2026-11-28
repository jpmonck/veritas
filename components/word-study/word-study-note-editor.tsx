'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Lock } from 'lucide-react'

import { patchWordStudy } from './api'
import type { WordStudyEntry } from '@/lib/word-study/entry'
import type { WordStudyWordInput } from '@/lib/word-study/identity'

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

const AUTOSAVE_DELAY_MS = 900

export interface WordStudyNoteEditorProps {
  word: WordStudyWordInput
  wordKey: string
  initialNote: string | null
  enabled: boolean
  onSaved?: (entry: WordStudyEntry | null) => void
  /** `true` in the study list; `false` on the lexicon page's larger panel. */
  compact?: boolean
}

function statusLine(status: SaveStatus, savedTime: string | null): string {
  if (status === 'dirty') return 'Unsaved changes — autosaves in a moment.'
  if (status === 'saving') return 'Saving…'
  if (status === 'saved') return savedTime ? `Saved at ${savedTime}. Private to you.` : 'Saved. Private to you.'
  if (status === 'error') return 'Could not save. Your text is still here — retry below.'
  return 'Autosaves as you type.'
}

/**
 * A private-note field, deliberately not a lexicon-typography surface.
 *
 * Save policy: debounced autosave (900 ms) plus an explicit "Save now" when the
 * field is dirty. Autosave alone can race a fast navigation; an explicit save
 * button alone silently loses text when the user closes the tab. Together, the
 * debounce prevents request spam and the blur / pagehide flush means a note is
 * not dropped on the way out. A cleared or whitespace-only field is sent as
 * `null`, which is an honest "delete my note", not an empty note row.
 */
export function WordStudyNoteEditor({
  word,
  wordKey,
  initialNote,
  enabled,
  onSaved,
  compact = false,
}: WordStudyNoteEditorProps) {
  const [draft, setDraft] = useState(initialNote ?? '')
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [savedTime, setSavedTime] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const wordRef = useRef(word)
  wordRef.current = word
  const draftRef = useRef(draft)
  draftRef.current = draft
  const dirtyRef = useRef(false)
  const keyRef = useRef(wordKey)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // A new word gets its own draft. The same word's parent refresh must not
  // overwrite text the user is still typing (that is what `dirtyRef` guards).
  useEffect(() => {
    if (keyRef.current === wordKey) return
    keyRef.current = wordKey
    dirtyRef.current = false
    setDraft(initialNote ?? '')
    setStatus('idle')
    setSavedTime(null)
    setError(null)
  }, [wordKey, initialNote])

  const save = useCallback(
    async (value: string, options: { keepalive?: boolean } = {}) => {
      if (!enabled) return
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      setStatus('saving')
      setError(null)
      try {
        const entry = await patchWordStudy(
          wordRef.current,
          { note: value.trim() ? value : null },
          options,
        )
        dirtyRef.current = false
        setStatus('saved')
        setSavedTime(
          new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        )
        onSaved?.(entry)
      } catch (failure) {
        setStatus('error')
        setError(failure instanceof Error ? failure.message : 'Could not save that note.')
      }
    },
    [enabled, onSaved],
  )

  // Debounce while dirty. Re-arming on every keystroke is the point.
  useEffect(() => {
    if (!enabled || status !== 'dirty') return
    timerRef.current = setTimeout(() => {
      void save(draftRef.current)
    }, AUTOSAVE_DELAY_MS)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [draft, enabled, save, status])

  // Flush on unmount and on pagehide. `keepalive` lets the request outlive the
  // document when the tab is closing; without it the note is lost silently.
  useEffect(() => {
    const flush = () => {
      if (!dirtyRef.current || !enabled) return
      dirtyRef.current = false
      void patchWordStudy(
        wordRef.current,
        { note: draftRef.current.trim() ? draftRef.current : null },
        { keepalive: true },
      ).catch(() => {
        // There is no user left to tell on unload; the tree is gone.
      })
    }
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [enabled])

  function change(value: string) {
    setDraft(value)
    dirtyRef.current = true
    setStatus('dirty')
  }

  function flushNow() {
    if (!enabled) return
    void save(draftRef.current)
  }

  return (
    <div
      className={`rounded-md border border-dashed border-amber-500/50 bg-amber-50/50 p-3 dark:bg-amber-950/15 ${
        compact ? '' : 'sm:p-4'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-900 dark:text-amber-300">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Your note — private
        </h3>
        {enabled && (status === 'dirty' || status === 'error') && (
          <button
            type="button"
            onClick={flushNow}
            className="inline-flex min-h-11 items-center rounded-sm border border-amber-600/50 px-2.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:text-amber-200 dark:hover:bg-amber-900/30"
          >
            Save now
          </button>
        )}
      </div>
      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
        Your own words, kept separate from the lexicon. Never shown to anyone else and never
        treated as a reference-work definition.
      </p>
      <label htmlFor={`word-study-note-${wordKey}`} className="sr-only">
        Private note
      </label>
      <textarea
        id={`word-study-note-${wordKey}`}
        value={draft}
        onChange={(event) => change(event.target.value)}
        onBlur={() => {
          if (dirtyRef.current) flushNow()
        }}
        disabled={!enabled}
        rows={compact ? 3 : 4}
        maxLength={20000}
        placeholder={enabled ? 'Write what you want to remember about this word.' : 'Sign in to keep a private note.'}
        className="mt-2 w-full resize-y rounded-sm border border-amber-600/30 bg-background/80 px-2.5 py-2 font-sans text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-amber-600/70 focus:ring-2 focus:ring-amber-600/40 disabled:cursor-not-allowed disabled:opacity-60"
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <p
          className={`text-[11px] ${status === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}
          role="status"
          aria-live="polite"
        >
          {enabled ? statusLine(status, savedTime) : 'Sign in to save a private note.'}
          {status === 'error' && error ? ` (${error})` : ''}
        </p>
        <p className="text-[11px] tabular-nums text-muted-foreground">
          {draft.length.toLocaleString('en-US')} / 20,000
        </p>
      </div>
    </div>
  )
}
