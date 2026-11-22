/**
 * The file-input type gate.
 *
 * The browser is the only source of a `File.type`, and it is not always an
 * allowed audio type even for an audio file: a `.m4a` on Windows/Firefox arrives
 * with an empty type, a `.webm` arrives as `video/webm` because WebM is a shared
 * container, and some platforms say `application/octet-stream` for anything they
 * do not recognise. The extension is the fallback, and it must stay narrow: a
 * declared `text/plain` or `image/png` is still refused.
 */
import { describe, expect, it } from 'vitest'

import { inferAudioMime } from '../../components/capture/audio-mime'

describe('inferAudioMime', () => {
  it('accepts a declared audio type without consulting the extension', () => {
    expect(inferAudioMime('recording.webm', 'audio/webm;codecs=opus')).toBe('audio/webm')
    expect(inferAudioMime('whatever.txt', 'audio/mpeg')).toBe('audio/mpeg')
    expect(inferAudioMime('voice.m4a', 'audio/x-m4a')).toBe('audio/x-m4a')
  })

  it('falls back to the extension when the browser reports no type', () => {
    expect(inferAudioMime('audit-recording.m4a', '')).toBe('audio/mp4')
    expect(inferAudioMime('audit-recording.mp3', '')).toBe('audio/mpeg')
    expect(inferAudioMime('audit-recording.wav', '')).toBe('audio/wav')
    expect(inferAudioMime('AUDIT.WAV', '')).toBe('audio/wav')
  })

  it('treats a shared container reported as video as audio when the extension says so', () => {
    // The app itself records audio/webm; a file picker reports .webm as video/webm.
    expect(inferAudioMime('capture.webm', 'video/webm')).toBe('audio/webm')
    expect(inferAudioMime('capture.ogg', 'video/ogg')).toBe('audio/ogg')
  })

  it('falls back to the extension for a generic binary type', () => {
    expect(inferAudioMime('capture.mp3', 'application/octet-stream')).toBe('audio/mpeg')
  })

  it('refuses a declared non-audio type even when the extension looks like audio', () => {
    expect(inferAudioMime('notes.txt', 'text/plain')).toBeNull()
    expect(inferAudioMime('fake.wav', 'image/png')).toBeNull()
    expect(inferAudioMime('vendor.js', 'text/javascript')).toBeNull()
  })

  it('refuses an unknown or missing extension when no type is declared', () => {
    expect(inferAudioMime('recording', '')).toBeNull()
    expect(inferAudioMime('recording.flac', '')).toBeNull()
    expect(inferAudioMime('recording.flac', 'audio/flac')).toBeNull()
  })

  it('never expands the server allowlist', () => {
    for (const name of ['a.webm', 'a.ogg', 'a.oga', 'a.mp4', 'a.m4a', 'a.mp3', 'a.wav']) {
      expect(inferAudioMime(name, '')).not.toBeNull()
    }
  })
})
