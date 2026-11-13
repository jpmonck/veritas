/**
 * Validation, path namespacing, ownership shapes and the response whitelist.
 *
 * These are the invariants the API depends on: a path is derived from ids the
 * server holds, another user's prefix can never be produced, the ceilings match
 * the SQL CHECKs, and no database column can become a response field by
 * accident.
 */
import { describe, expect, it } from 'vitest'

import {
  assertKnownFields,
  assertNoMeaningFields,
  captureAudioObjectPath,
  capturePathBelongsToUser,
  capturePathMatches,
  isCaptureObjectPathFor,
  normalizeAudioMime,
  parsePhoneticNotation,
  planVoiceCaptureCreate,
  planVoiceCaptureFinalize,
  planVoiceCapturePatch,
  toVoiceCaptureDto,
  VOICE_CAPTURE_DTO_KEYS,
  VOICE_CAPTURE_MAX_BYTES,
  VOICE_CAPTURE_MAX_DURATION_MS,
  FORBIDDEN_MEANING_KEY,
  VoiceCaptureValidationError,
} from '@/lib/services/voice-capture'

const USER = '11111111-1111-4111-8111-111111111111'
const OTHER_USER = '22222222-2222-4222-8222-222222222222'
const CAPTURE = '33333333-3333-4333-8333-333333333333'
const OTHER_CAPTURE = '44444444-4444-4444-8444-444444444444'

const BASE_INPUT = {
  title: 'A sound',
  kind: 'live',
  mime: 'audio/webm;codecs=opus',
  bytes: 1024,
  durationMs: 4000,
  recordedAt: '2026-10-26T10:00:00.000Z',
}

describe('audio types', () => {
  it('accepts exactly the allowlist, ignoring codec parameters and case', () => {
    expect(normalizeAudioMime('audio/webm;codecs=opus')).toBe('audio/webm')
    expect(normalizeAudioMime('AUDIO/MP4')).toBe('audio/mp4')
    expect(normalizeAudioMime('audio/x-m4a')).toBe('audio/x-m4a')
  })

  it('rejects anything that is not an allowlisted audio type', () => {
    for (const value of [
      'application/octet-stream',
      'text/html',
      'audio/flac',
      'video/webm',
      '',
      null,
      42,
    ]) {
      expect(normalizeAudioMime(value), String(value)).toBeNull()
    }
  })
})

describe('object paths', () => {
  it('namespaces by owner and capture, with an extension derived from the type', () => {
    expect(captureAudioObjectPath(USER, CAPTURE, 'audio/webm')).toBe(
      `${USER}/${CAPTURE}/source.webm`,
    )
    expect(captureAudioObjectPath(USER, CAPTURE, 'audio/mpeg')).toBe(
      `${USER}/${CAPTURE}/source.mp3`,
    )
    expect(captureAudioObjectPath(USER, CAPTURE, 'audio/x-m4a')).toBe(
      `${USER}/${CAPTURE}/source.m4a`,
    )
  })

  it('cannot produce a path in another user’s prefix, even for the same capture id', () => {
    const mine = captureAudioObjectPath(USER, CAPTURE, 'audio/webm')
    const theirs = captureAudioObjectPath(OTHER_USER, CAPTURE, 'audio/webm')
    expect(mine.split('/')[0]).toBe(USER)
    expect(theirs.split('/')[0]).toBe(OTHER_USER)
    expect(mine).not.toBe(theirs)
  })

  it('refuses to build a path from ids that are not UUIDs', () => {
    expect(() => captureAudioObjectPath('../etc', CAPTURE, 'audio/webm')).toThrow(
      VoiceCaptureValidationError,
    )
    expect(() => captureAudioObjectPath(USER, '../etc', 'audio/webm')).toThrow(
      VoiceCaptureValidationError,
    )
    expect(() => captureAudioObjectPath(USER, CAPTURE, 'application/pdf')).toThrow(
      VoiceCaptureValidationError,
    )
  })

  it('recognises only the owner’s exact prefix and the source filename', () => {
    const path = `${USER}/${CAPTURE}/source.webm`

    expect(capturePathBelongsToUser(path, USER)).toBe(true)
    expect(capturePathBelongsToUser(path, OTHER_USER)).toBe(false)
    expect(capturePathMatches(path, USER, CAPTURE)).toBe(true)
    expect(capturePathMatches(path, USER, OTHER_CAPTURE)).toBe(false)
    expect(isCaptureObjectPathFor(path, USER, CAPTURE)).toBe(true)
  })

  it('rejects traversal, absolute paths, backslashes and unexpected filenames', () => {
    const bad = [
      `${USER}/../${OTHER_USER}/source.webm`,
      `/${USER}/${CAPTURE}/source.webm`,
      `${USER}\\${CAPTURE}\\source.webm`,
      `${USER}/${CAPTURE}/source.exe`,
      `${USER}/${CAPTURE}`,
      `${USER}/${CAPTURE}/nested/source.webm`,
      `not-a-uuid/${CAPTURE}/source.webm`,
      '',
      null,
      42,
    ]

    for (const value of bad) {
      expect(capturePathBelongsToUser(value, USER), String(value)).toBe(false)
    }
  })
})

describe('planVoiceCaptureCreate', () => {
  const now = new Date('2026-10-27T09:00:00.000Z')

  it('writes the authenticated owner and never an owner from the payload', () => {
    const row = planVoiceCaptureCreate(
      USER,
      CAPTURE,
      // A caller may try this shape; the planner must not read it.
      { ...BASE_INPUT, userId: OTHER_USER, user_id: OTHER_USER } as never,
      now,
    )

    expect(row.user_id).toBe(USER)
    expect(row.id).toBe(CAPTURE)
    expect(Object.keys(row)).not.toContain('userId')
    expect(row.audio_object_path.startsWith(`${USER}/`)).toBe(true)
  })

  it('records the ceilings the database also enforces', () => {
    const row = planVoiceCaptureCreate(USER, CAPTURE, BASE_INPUT, now)

    expect(row.audio_bytes).toBe(1024)
    expect(row.duration_ms).toBe(4000)
    expect(row.audio_mime).toBe('audio/webm')
    expect(row.audio_status).toBe('pending')
    expect(row.audio_bucket).toBe('voice-captures')
    expect(row.duration_source).toBe('client')
    expect(row.phonetic_origin).toBe('manual')
    expect(row.phonetic_text).toBe('')
    expect(row.annotation).toBe('')
    expect(row.personal_lexicon_entry_id).toBeNull()
  })

  it('accepts exactly the size and duration ceilings', () => {
    const row = planVoiceCaptureCreate(
      USER,
      CAPTURE,
      { ...BASE_INPUT, bytes: VOICE_CAPTURE_MAX_BYTES, durationMs: VOICE_CAPTURE_MAX_DURATION_MS },
      now,
    )
    expect(row.audio_bytes).toBe(VOICE_CAPTURE_MAX_BYTES)
    expect(row.duration_ms).toBe(VOICE_CAPTURE_MAX_DURATION_MS)
  })

  it('rejects a size or duration over the ceiling, and non-integers', () => {
    const invalid = [
      { bytes: 0 },
      { bytes: VOICE_CAPTURE_MAX_BYTES + 1 },
      { bytes: 1.5 },
      { bytes: '1000' },
      { durationMs: 0 },
      { durationMs: VOICE_CAPTURE_MAX_DURATION_MS + 1 },
      { durationMs: Number.NaN },
      { durationMs: 3.2 },
    ]

    for (const patch of invalid) {
      expect(() => planVoiceCaptureCreate(USER, CAPTURE, { ...BASE_INPUT, ...patch }, now)).toThrow(
        VoiceCaptureValidationError,
      )
    }
  })

  it('rejects an unsupported type, an unknown kind and a future recordedAt', () => {
    expect(() =>
      planVoiceCaptureCreate(USER, CAPTURE, { ...BASE_INPUT, mime: 'application/pdf' }, now),
    ).toThrow(VoiceCaptureValidationError)

    expect(() =>
      planVoiceCaptureCreate(USER, CAPTURE, { ...BASE_INPUT, kind: 'stream' }, now),
    ).toThrow(VoiceCaptureValidationError)

    expect(() =>
      planVoiceCaptureCreate(
        USER,
        CAPTURE,
        { ...BASE_INPUT, recordedAt: '2026-10-27T12:00:00.000Z' },
        now,
      ),
    ).toThrow(/future/)
  })

  it('defaults a missing title and refuses an empty or oversized one', () => {
    const row = planVoiceCaptureCreate(
      USER,
      CAPTURE,
      { ...BASE_INPUT, title: '   ' },
      now,
    )
    expect(row.title).toBe('Untitled capture')

    expect(() =>
      planVoiceCaptureCreate(USER, CAPTURE, { ...BASE_INPUT, title: 'x'.repeat(201) }, now),
    ).toThrow(VoiceCaptureValidationError)
  })

  it('omits recordedAt when the client did not send one', () => {
    const row = planVoiceCaptureCreate(
      USER,
      CAPTURE,
      { ...BASE_INPUT, recordedAt: undefined },
      now,
    )
    expect(row.recorded_at).toBeNull()
  })
})

describe('planVoiceCapturePatch', () => {
  it('stores the parsed notation and marks the row annotated', () => {
    const now = new Date('2026-10-27T09:00:00.000Z')
    const plan = planVoiceCapturePatch(
      { phoneticText: 'beh-rah-KHAH', annotation: '  a name I received  ' },
      now,
    )

    expect(plan.annotated).toBe(true)
    expect(plan.update.phonetic_text).toBe('beh-rah-KHAH')
    expect(plan.update.phonetic_normalized).toBe('beh-rah-khah')
    expect(plan.update.phonetic_syllables).toEqual(['beh', 'rah', 'khah'])
    expect(plan.update.phonetic_stress).toEqual([2])
    expect(plan.update.annotation).toBe('a name I received')
    expect(plan.update.phonetic_origin).toBe('manual')
    expect(plan.update.annotated_at).toBe(now.toISOString())
  })

  it('clears the notation on an empty string without touching the audio', () => {
    const plan = planVoiceCapturePatch({ phoneticText: '' })

    expect(plan.update.phonetic_text).toBe('')
    expect(plan.update.phonetic_syllables).toEqual([])
    expect(plan.update.phonetic_stress).toEqual([])
    expect(plan.update).not.toHaveProperty('audio_status')
    expect(plan.update).not.toHaveProperty('audio_object_path')
  })

  it('propagates the parser’s refusal instead of storing a partial notation', () => {
    expect(() => planVoiceCapturePatch({ phoneticText: 'la2' })).toThrow(
      VoiceCaptureValidationError,
    )
    expect(parsePhoneticNotation('la2').ok).toBe(false)
  })

  it('links or unlinks a personal lexicon entry by id', () => {
    const linked = planVoiceCapturePatch({ personalLexiconEntryId: OTHER_CAPTURE })
    expect(linked.update.personal_lexicon_entry_id).toBe(OTHER_CAPTURE)

    const unlinked = planVoiceCapturePatch({ personalLexiconEntryId: null })
    expect(unlinked.update.personal_lexicon_entry_id).toBeNull()

    expect(() => planVoiceCapturePatch({ personalLexiconEntryId: 'not-a-uuid' })).toThrow(
      VoiceCaptureValidationError,
    )
  })

  it('leaves untouched fields absent, so a PATCH cannot blank them by omission', () => {
    const plan = planVoiceCapturePatch({ title: 'Renamed' })

    expect(plan.update).toEqual({ title: 'Renamed' })
    expect(plan.annotated).toBe(false)
    expect(planVoiceCapturePatch({}).update).toEqual({})
  })

  it('refuses a gloss over the length limit', () => {
    expect(() => planVoiceCapturePatch({ annotation: 'x'.repeat(8001) })).toThrow(
      VoiceCaptureValidationError,
    )
  })
})

describe('planVoiceCaptureFinalize', () => {
  it('marks present with the measured size and a finalize time', () => {
    const now = new Date('2026-10-27T09:00:00.000Z')
    const patch = planVoiceCaptureFinalize(2048, now)

    expect(patch).toEqual({
      audio_status: 'present',
      audio_bytes: 2048,
      finalized_at: now.toISOString(),
    })
  })

  it('refuses a zero or oversize measurement', () => {
    expect(() => planVoiceCaptureFinalize(0)).toThrow(VoiceCaptureValidationError)
    expect(() => planVoiceCaptureFinalize(VOICE_CAPTURE_MAX_BYTES + 1)).toThrow(
      VoiceCaptureValidationError,
    )
  })
})

describe('the response whitelist', () => {
  const ROW = {
    id: CAPTURE,
    user_id: USER,
    title: 'A sound',
    capture_kind: 'live',
    audio_bucket: 'voice-captures',
    audio_object_path: `${USER}/${CAPTURE}/source.webm`,
    audio_mime: 'audio/webm',
    audio_bytes: 2048,
    duration_ms: 4000,
    duration_source: 'client',
    audio_status: 'present',
    recorded_at: '2026-10-26T10:00:00.000Z',
    finalized_at: '2026-10-26T10:00:05.000Z',
    phonetic_text: 'beh-rah-KHAH',
    phonetic_normalized: 'beh-rah-khah',
    phonetic_syllables: ['beh', 'rah', 'khah'],
    phonetic_stress: [2],
    phonetic_origin: 'manual',
    annotation: 'my own words',
    annotated_at: '2026-10-26T10:01:00.000Z',
    personal_lexicon_entry_id: null,
    created_at: '2026-10-26T10:00:00.000Z',
    updated_at: '2026-10-26T10:01:00.000Z',
    // None of these may survive the mapping, even if a future column exists.
    transcript: 'I saw the Lord',
    translation: 'a fabricated translation',
    raw_text: 'hallucinated words',
    asr_text: 'more hallucination',
  }

  it('returns exactly the documented keys and drops meaning-shaped columns', () => {
    const dto = toVoiceCaptureDto(ROW)

    expect(Object.keys(dto).sort()).toEqual([...VOICE_CAPTURE_DTO_KEYS].sort())
    for (const forbidden of ['transcript', 'translation', 'raw_text', 'asr_text']) {
      expect(dto).not.toHaveProperty(forbidden)
    }
    expect(JSON.stringify(dto)).not.toContain('I saw the Lord')
    expect(JSON.stringify(dto)).not.toContain('fabricated')
  })

  it('maps the user’s notation and gloss without altering them', () => {
    const dto = toVoiceCaptureDto(ROW)

    expect(dto.phonetic.text).toBe('beh-rah-KHAH')
    expect(dto.phonetic.syllables).toEqual(['beh', 'rah', 'khah'])
    expect(dto.phonetic.stressed).toEqual([2])
    expect(dto.annotation).toBe('my own words')
    expect(dto.durationSource).toBe('client')
    expect(dto.uploadedAt).toBe('2026-10-26T10:00:05.000Z')
  })

  it('treats an unknown status as pending rather than inventing one', () => {
    expect(toVoiceCaptureDto({ ...ROW, audio_status: 'ready' }).audioStatus).toBe('pending')
  })

  it('refuses interpretive keys at runtime, at any depth', () => {
    expect(() => assertNoMeaningFields({ success: true, translation: 'x' })).toThrow()
    expect(() =>
      assertNoMeaningFields({ capture: { phonetic: { transcript: 'x' } } }),
    ).toThrow()
    expect(() => assertNoMeaningFields({ success: true, capture: toVoiceCaptureDto(ROW) })).not.toThrow()
    expect(() => assertNoMeaningFields({ url: 'https://example.test', expiresInSeconds: 120 })).not.toThrow()
  })

  it('names the meaning fields the test suite guards', () => {
    for (const key of ['transcript', 'translation', 'interpretation', 'asrText', 'rawText']) {
      expect(FORBIDDEN_MEANING_KEY.test(key), key).toBe(true)
    }
    for (const key of ['annotation', 'phonetic', 'audioStatus', 'durationSource']) {
      expect(FORBIDDEN_MEANING_KEY.test(key), key).toBe(false)
    }
  })
})

describe('assertKnownFields', () => {
  it('accepts the documented keys and rejects everything else', () => {
    expect(() => assertKnownFields({ title: 'x', mime: 'audio/webm' }, ['title', 'mime'])).not.toThrow()
    expect(() => assertKnownFields({ title: 'x', userId: 'other' }, ['title'])).toThrow()
  })
})
