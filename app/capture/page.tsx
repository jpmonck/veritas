import type { Metadata } from 'next'

import { VoiceCaptureWorkspace } from '@/components/capture/voice-capture-workspace'

export const metadata: Metadata = {
  title: 'Voice capture — Veritas ex omnia',
  description:
    'Keep a private recording of what you spoke, with your own phonetic notation and your own gloss. Veritas does not translate or interpret it.',
}

/**
 * The capture page.
 *
 * A thin server shell around the client workspace: the workspace owns the
 * recorder, the MediaRecorder blob and the calls to /api/capture, because all
 * three need the browser. No capture data is rendered on the server, so an
 * unauthenticated request gets the sign-in message from the API rather than a
 * prerendered list.
 */
export default function CapturePage() {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3">
          <h1 className="font-serif text-4xl font-light text-accent">Voice capture</h1>
          <p className="max-w-2xl text-muted-foreground">
            A private place for something you spoke — tongues, a mixed dialect, or syllables that
            only mean something to you. You keep the recording, write how it sounded, and write
            what it means. Nothing is decoded.
          </p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">Your notation, not a transcript.</span>{' '}
              The syllables you type are the phonetic record; no model guesses words from the
              audio.
            </li>
            <li>
              <span className="font-medium text-foreground">Your gloss, labelled as yours.</span>{' '}
              A personal gloss carries the same “Your gloss” badge the reader uses, because it is
              the same layer.
            </li>
            <li>
              <span className="font-medium text-foreground">Private by default.</span> Audio lives
              in a private bucket, is reachable only through a short-lived link, and is deleted
              with the capture.
            </li>
          </ul>
        </header>

        <VoiceCaptureWorkspace />
      </div>
    </main>
  )
}
