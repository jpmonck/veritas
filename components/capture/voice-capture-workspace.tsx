'use client'

/**
 * The voice-capture workspace: record or choose a file, hear it back, then
 * write the notation and gloss yourself.
 *
 * THE PROMISE THIS UI KEEPS
 *   - The canonical record is the audio plus YOUR phonetic notation plus YOUR
 *     gloss. The words "transcript", "translation" and "interpretation" are not
 *     used anywhere here because the app does not do any of them.
 *   - Nothing is generated from the recording. The syllable chips under the
 *     notation field render your own typing (see PhoneticNotationField).
 *   - The duration is what your browser reported. There is no server-side probe
 *     in this slice, so it is labelled as reported rather than measured.
 *   - Annotation is additive: abandoning an edit never deletes the audio, and
 *     deleting is an explicit, confirmed action that removes the object first.
 *
 * The audio never passes through this app's server: the route reserves a
 * private path and returns a signed upload URL, and the browser uploads
 * directly to Storage. That is what keeps a ten-minute recording under the
 * serverless body limit.
 */

import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient as createBrowserSupabaseClient } from '@/lib/supabase/client'
import {
  VOICE_CAPTURE_BUCKET,
  VOICE_CAPTURE_MAX_BYTES,
  VOICE_CAPTURE_MAX_DURATION_MS,
  type VoiceCaptureDto,
  type VoiceCaptureKind,
  type VoiceCaptureMime,
} from '@/lib/services/voice-capture'

import { inferAudioMime } from './audio-mime'
import { CaptureAnnotationForm } from './capture-annotation-form'
import type { CaptureLexiconOption } from './types'

interface Draft {
  blob: Blob
  mime: VoiceCaptureMime
  durationMs: number
  kind: VoiceCaptureKind
  recordedAt: string
  title: string
}

const RECORDER_CANDIDATES: VoiceCaptureMime[] = ['audio/webm', 'audio/mp4', 'audio/ogg']

function pickRecorderMime(): VoiceCaptureMime | null {
  if (typeof MediaRecorder === 'undefined') return null
  return RECORDER_CANDIDATES.find((mime) => MediaRecorder.isTypeSupported(mime)) ?? null
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function readAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const audio = new Audio()
    const cleanup = () => URL.revokeObjectURL(url)

    audio.preload = 'metadata'
    audio.onloadedmetadata = () => {
      const ms = Math.round(audio.duration * 1000)
      cleanup()
      if (!Number.isFinite(ms) || ms <= 0) {
        reject(new Error('The duration of that file could not be read.'))
        return
      }
      resolve(ms)
    }
    audio.onerror = () => {
      cleanup()
      reject(new Error('That file could not be read as audio.'))
    }
    audio.src = url
  })
}

type CaptureListResult =
  | { ok: true; captures: VoiceCaptureDto[]; available: boolean; note: string | null }
  | { ok: false; status: number; message: string }

/**
 * One read of the capture list, shared by the initial load and by the
 * re-read after the playback route reports that a stored object is gone.
 */
async function fetchCaptureList(): Promise<CaptureListResult> {
  const response = await fetch('/api/capture')
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.success) {
    return {
      ok: false,
      status: response.status,
      message:
        typeof body?.error === 'string' ? body.error : 'Your captures could not be loaded.',
    }
  }
  return {
    ok: true,
    captures: (body.captures ?? []) as VoiceCaptureDto[],
    available: body.available !== false,
    note: typeof body.note === 'string' ? body.note : null,
  }
}

export function VoiceCaptureWorkspace() {
  const [captures, setCaptures] = useState<VoiceCaptureDto[]>([])
  const [options, setOptions] = useState<CaptureLexiconOption[]>([])
  const [loading, setLoading] = useState(true)
  const [unavailable, setUnavailable] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [recording, setRecording] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [uploading, setUploading] = useState(false)

  const [playback, setPlayback] = useState<{ id: string; url: string } | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const startedAtRef = useRef<number | null>(null)
  const tickRef = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [capturesResult, lexiconResponse] = await Promise.all([
          fetchCaptureList(),
          fetch('/api/personal-lexicon'),
        ])

        if (cancelled) return

        if (!capturesResult.ok) {
          if (capturesResult.status === 401) {
            setUnavailable('Sign in to use voice capture. Nothing here is public.')
            setLoading(false)
            return
          }
          throw new Error(capturesResult.message)
        }

        setCaptures(capturesResult.captures)
        if (!capturesResult.available) {
          setUnavailable(
            capturesResult.note ?? 'Voice capture is not installed on this database yet.',
          )
        }

        if (lexiconResponse.ok) {
          const lexiconBody = await lexiconResponse.json().catch(() => null)
          if (!cancelled && Array.isArray(lexiconBody?.entries)) {
            setOptions(
              (lexiconBody.entries as Array<Record<string, unknown>>)
                .filter((entry) => entry.rowKind !== 'suppression' && typeof entry.id === 'string')
                .map((entry) => ({
                  id: String(entry.id),
                  surfaceForm: String(entry.surfaceForm ?? ''),
                  gloss: typeof entry.gloss === 'string' ? entry.gloss : null,
                  language: typeof entry.language === 'string' ? entry.language : null,
                })),
            )
          }
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Your captures could not be loaded.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current)
        tickRef.current = null
      }
      const recorder = recorderRef.current
      if (recorder && recorder.state !== 'inactive') recorder.stop()
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }

  function clearTick() {
    if (tickRef.current !== null) {
      window.clearInterval(tickRef.current)
      tickRef.current = null
    }
  }

  function stopRecording() {
    clearTick()
    const recorder = recorderRef.current
    recorderRef.current = null
    if (recorder && recorder.state !== 'inactive') recorder.stop()
  }

  async function startRecording() {
    setError(null)
    setDraft(null)
    setPlayback(null)

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setError('This browser cannot record audio. You can still upload a file.')
      return
    }

    const mime = pickRecorderMime()
    if (!mime) {
      setError(
        'This browser does not offer an audio format Veritas accepts (WebM, MP4 or Ogg). You can still upload a file.',
      )
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []
      startedAtRef.current = Date.now()

      const recorder = new MediaRecorder(stream, { mimeType: mime })
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }
      recorder.onstop = () => {
        const startedAt = startedAtRef.current ?? Date.now()
        const durationMs = Math.max(1, Date.now() - startedAt)
        const blob = new Blob(chunksRef.current, { type: mime })
        chunksRef.current = []
        startedAtRef.current = null
        stopStream()
        setRecording(false)
        setElapsedMs(0)

        if (blob.size === 0) {
          setError('The recording was empty, so nothing was saved.')
          return
        }
        if (blob.size > VOICE_CAPTURE_MAX_BYTES) {
          setError('That recording is larger than the 25 MB limit, so nothing was saved.')
          return
        }

        setDraft({
          blob,
          mime,
          durationMs: Math.min(durationMs, VOICE_CAPTURE_MAX_DURATION_MS),
          kind: 'live',
          recordedAt: new Date(startedAt).toISOString(),
          title: 'Live capture',
        })
      }

      recorder.start(1000)
      recorderRef.current = recorder
      setRecording(true)
      setElapsedMs(0)
      tickRef.current = window.setInterval(() => {
        const elapsed = Date.now() - (startedAtRef.current ?? Date.now())
        setElapsedMs(elapsed)
        if (elapsed >= VOICE_CAPTURE_MAX_DURATION_MS) stopRecording()
      }, 200)
    } catch {
      stopStream()
      setRecording(false)
      setError('Microphone access was not granted, so nothing was recorded.')
    }
  }

  async function chooseFile(file: File | null) {
    setError(null)
    if (!file) return

    const mime = inferAudioMime(file.name, file.type)
    if (!mime) {
      setError(
        `“${file.name}” is not an allowed audio type. Allowed: WebM, Ogg, MP4/M4A, MP3 or WAV.`,
      )
      return
    }
    if (file.size > VOICE_CAPTURE_MAX_BYTES) {
      setError('That file is larger than the 25 MB limit, so nothing was added.')
      return
    }

    try {
      const durationMs = await readAudioDuration(file)
      if (durationMs > VOICE_CAPTURE_MAX_DURATION_MS) {
        setError('That file is longer than the ten-minute limit, so nothing was added.')
        return
      }
      setDraft({
        blob: file,
        mime,
        durationMs,
        kind: 'upload',
        recordedAt: new Date(file.lastModified || Date.now()).toISOString(),
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 200) || 'Uploaded capture',
      })
      setPlayback(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'That file could not be read as audio.')
    }
  }

  async function saveDraft() {
    if (!draft) return
    setUploading(true)
    setError(null)

    try {
      // 1. Reserve a server-chosen private path. The owner comes from the
      //    session; nothing in this body can change it.
      const createResponse = await fetch('/api/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draft.title,
          kind: draft.kind,
          mime: draft.mime,
          bytes: draft.blob.size,
          durationMs: draft.durationMs,
          recordedAt: draft.recordedAt,
        }),
      })
      const createBody = await createResponse.json().catch(() => null)
      if (!createResponse.ok || !createBody?.success) {
        throw new Error(createBody?.error || 'The capture could not be created.')
      }

      // 2. Upload directly to Storage. The bytes never touch this app's server.
      const supabase = createBrowserSupabaseClient()
      if (!supabase) {
        throw new Error(
          'Private audio storage is not configured in this environment, so nothing was uploaded.',
        )
      }
      const { error: uploadError } = await supabase.storage
        .from(VOICE_CAPTURE_BUCKET)
        .uploadToSignedUrl(
          createBody.upload.path as string,
          createBody.upload.token as string,
          draft.blob,
          { contentType: draft.mime },
        )
      if (uploadError) {
        throw new Error('The audio did not upload, so the capture was not finalized.')
      }

      // 3. Server verifies what actually arrived before playback is offered.
      const finalizeResponse = await fetch(
        `/api/capture/${createBody.capture.id as string}/finalize`,
        { method: 'POST' },
      )
      const finalizeBody = await finalizeResponse.json().catch(() => null)
      if (!finalizeResponse.ok || !finalizeBody?.success) {
        throw new Error(finalizeBody?.error || 'The upload could not be verified.')
      }

      setCaptures((previous) => [finalizeBody.capture as VoiceCaptureDto, ...previous])
      setDraft(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The capture could not be saved.')
    } finally {
      setUploading(false)
    }
  }

  async function finalizePending(captureId: string) {
    setPendingId(captureId)
    setError(null)
    try {
      const response = await fetch(`/api/capture/${captureId}/finalize`, { method: 'POST' })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body?.success) {
        throw new Error(body?.error || 'The upload could not be verified.')
      }
      const updated = body.capture as VoiceCaptureDto
      setCaptures((previous) => previous.map((item) => (item.id === updated.id ? updated : item)))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The upload could not be verified.')
    } finally {
      setPendingId(null)
    }
  }

  async function listen(captureId: string) {
    setError(null)
    try {
      const response = await fetch(`/api/capture/${captureId}/audio-url`)
      const body = await response.json().catch(() => null)
      if (!response.ok || !body?.success) {
        // The route answered 410 (or a 409 for a row already known missing):
        // the object is gone for good, so stop showing Listen and re-read the
        // row. A 503 keeps the retry affordance and lands in the catch below.
        if (body?.audioStatus === 'missing') {
          setPlayback((current) => (current?.id === captureId ? null : current))
          const list = await fetchCaptureList()
          if (list.ok) setCaptures(list.captures)
          else if (typeof body.error === 'string') setError(body.error)
          return
        }
        throw new Error(body?.error || 'The audio is not available.')
      }
      setPlayback({ id: captureId, url: body.url as string })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The audio is not available.')
    }
  }

  function handleSaved(updated: VoiceCaptureDto) {
    setCaptures((previous) => previous.map((item) => (item.id === updated.id ? updated : item)))
  }

  function handleDeleted(id: string) {
    setCaptures((previous) => previous.filter((item) => item.id !== id))
    setPlayback((current) => (current?.id === id ? null : current))
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="font-serif text-xl font-light">New capture</CardTitle>
          <p className="text-sm text-muted-foreground">
            Record here or choose a file. The audio is stored privately, and the notation and
            gloss are written by you. Veritas does not translate or interpret what you say.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {recording ? (
              <Button type="button" variant="outline" onClick={stopRecording}>
                Stop recording ({formatDuration(elapsedMs)})
              </Button>
            ) : (
              <Button type="button" onClick={startRecording} disabled={uploading}>
                Record
              </Button>
            )}
            <label className="inline-flex cursor-pointer items-center rounded-md border border-border px-3 py-2 text-sm">
              <span>Choose a file</span>
              <input
                type="file"
                className="sr-only"
                accept="audio/webm,audio/ogg,audio/mp4,audio/mpeg,audio/wav,audio/x-m4a,audio/*"
                onChange={(event) => {
                  void chooseFile(event.target.files?.[0] ?? null)
                  event.target.value = ''
                }}
                disabled={recording || uploading}
              />
            </label>
            <span className="text-[11px] text-muted-foreground">
              Up to 10 minutes and 25 MB. Audio is held in memory until you save it.
            </span>
          </div>

          {draft ? (
            <div className="space-y-2 rounded-md border border-border/60 bg-muted/30 p-3">
              <p className="text-sm">
                Ready to save: <span className="font-medium">{draft.title}</span>{' '}
                <span className="text-muted-foreground">
                  ({formatDuration(draft.durationMs)}, reported by your browser)
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => void saveDraft()} disabled={uploading}>
                  {uploading ? 'Uploading…' : 'Save capture'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDraft(null)}
                  disabled={uploading}
                >
                  Discard
                </Button>
              </div>
            </div>
          ) : null}

          {unavailable ? (
            <p className="text-sm text-amber-700 dark:text-amber-300" role="status">
              {unavailable}
            </p>
          ) : null}
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <section className="space-y-4" aria-label="Your captures">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-light">Your captures</h2>
          <span className="text-xs text-muted-foreground">
            {loading ? 'Loading…' : `${captures.length} saved`}
          </span>
        </div>

        {!loading && captures.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing captured yet. A recording can stay unannotated for as long as you like.
          </p>
        ) : null}

        <div className="space-y-4">
          {captures.map((capture) => {
            const isPending = capture.audioStatus === 'pending'
            const isMissing = capture.audioStatus === 'missing'
            const playing = playback?.id === capture.id

            return (
              <Card key={capture.id} data-capture-id={capture.id}>
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <CardTitle className="font-serif text-lg font-light" dir="auto">
                      {capture.title}
                    </CardTitle>
                    <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {capture.kind === 'live' ? 'Recorded' : 'Uploaded'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {capture.uploadedAt
                      ? `Stored ${new Date(capture.uploadedAt).toLocaleString('en-US')}`
                      : `Reserved ${new Date(capture.createdAt).toLocaleString('en-US')}`}
                    {' · '}
                    <span title="Reported by your browser; Veritas does not measure the duration.">
                      {formatDuration(capture.durationMs)} reported
                    </span>
                    {' · '}
                    {(capture.bytes / 1024 / 1024).toFixed(2)} MB
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {capture.audioStatus === 'present' ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void listen(capture.id)}
                      >
                        {playing ? 'Refresh playback link' : 'Listen'}
                      </Button>
                    ) : null}
                    {isPending ? (
                      <>
                        <span className="text-xs text-amber-700 dark:text-amber-300">
                          Upload not verified yet — nothing is playable.
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => void finalizePending(capture.id)}
                          disabled={pendingId === capture.id}
                        >
                          {pendingId === capture.id ? 'Checking…' : 'Check upload'}
                        </Button>
                      </>
                    ) : null}
                    {isMissing ? (
                      <span className="text-xs text-amber-700 dark:text-amber-300">
                        The audio is no longer stored. Your notation and gloss are still here.
                      </span>
                    ) : null}
                  </div>

                  {playing && playback ? (
                    <audio
                      // A fresh signed URL is minted per listen; it expires after
                      // 120 seconds and is never stored anywhere.
                      key={playback.url}
                      src={playback.url}
                      controls
                      autoPlay
                      className="w-full"
                      onEnded={() => setPlayback(null)}
                    />
                  ) : null}
                </CardHeader>

                <CardContent>
                  <CaptureAnnotationForm
                    key={capture.id}
                    capture={capture}
                    options={options}
                    onSaved={handleSaved}
                    onDeleted={handleDeleted}
                  />
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
