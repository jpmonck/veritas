/**
 * Decide what audio type a chosen file is, for the voice-capture file input.
 *
 * WHY THIS EXISTS
 * ---------------
 * `normalizeAudioMime` only trusts the type the browser reports. A browser does
 * not always report an allowed audio type even for a file that is audio:
 *
 *   - a `.m4a` picked on Windows or Firefox often arrives with `type: ''`,
 *     because the OS has no MIME entry for the extension;
 *   - a `.webm` (including the Opus file this app itself records) arrives as
 *     `video/webm`, because WebM is a shared audio/video container; the same
 *     is true of `.ogg`/`audio/ogg` vs `video/ogg`;
 *   - some platforms report `application/octet-stream` for any unrecognised
 *     extension.
 *
 * In those cases the extension is the only evidence available. Trusting it only
 * when the declared type is absent, a shared container, or a generic binary
 * keeps the check meaningful: a `text/plain` or `image/png` file is still
 * refused, and the decoded-duration probe in the workspace still rejects a file
 * whose bytes are not audio whatever its name.
 *
 * This module has no imports beyond the pure capture service, so it is safe in
 * the client bundle and testable without a browser.
 */

import { normalizeAudioMime, type VoiceCaptureMime } from '@/lib/services/voice-capture'

/** Extension → the type Veritas stores for it. Mirrors MIME_EXTENSION. */
const EXTENSION_MIME: Record<string, VoiceCaptureMime> = {
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  mp4: 'audio/mp4',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
}

/** Declared types that carry no information about the file's real container. */
const UNINFORMATIVE_DECLARED_TYPES = new Set(['application/octet-stream', 'binary/octet-stream'])

export function inferAudioMime(name: string, declaredType: string): VoiceCaptureMime | null {
  const normalized = normalizeAudioMime(declaredType)
  if (normalized) return normalized

  const declared = (declaredType || '').split(';')[0]?.trim().toLowerCase() ?? ''
  if (declared && !declared.startsWith('video/') && !UNINFORMATIVE_DECLARED_TYPES.has(declared)) {
    return null
  }

  const extension = name.includes('.') ? name.split('.').pop()?.toLowerCase() ?? '' : ''
  return EXTENSION_MIME[extension] ?? null
}
