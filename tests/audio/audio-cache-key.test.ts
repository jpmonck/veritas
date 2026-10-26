/**
 * The audio cache key is the thing that decides whose audio is served.
 *
 * The old key hashed `text|voiceId|modelId|JSON.stringify(voiceSettings)` with
 * `'default'` substituted for an unset voice/model and no output format or
 * content type. These tests pin the properties that broke:
 *
 *   - the resolved default voice is part of the key (changing the environment
 *     default must not serve the previous voice's bytes);
 *   - output format and content type are part of the key;
 *   - key order / omitted defaults in voice settings do not change the key;
 *   - `a|b` as text cannot collide with `b` as a voice.
 *
 * Pure functions only; no Supabase, no fetch.
 */
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'

import {
  AUDIO_CACHE_KEY_VERSION,
  buildAudioCacheKey,
  buildAudioCacheKeyPreimage,
  normalizeContentType,
  resolveOutputFormat,
  resolveTtsParameters,
  resolveVoiceSettings,
  type TTSOptions,
} from '@/lib/services/elevenlabs-service'

const VOICE_A = 'pNInz6obpgDQGcFmaJgB'
const VOICE_B = 'EXAVITQu4vr4xnSDxMaL'
const TEXT = 'In the beginning God created the heavens and the earth.'

function resolve(options: TTSOptions = {}, contentType = 'podcast', defaultVoiceId = VOICE_A) {
  return resolveTtsParameters(TEXT, options, contentType, defaultVoiceId)
}

function key(options: TTSOptions = {}, contentType = 'podcast', defaultVoiceId = VOICE_A) {
  return buildAudioCacheKey(resolve(options, contentType, defaultVoiceId))
}

describe('audio cache key preimage', () => {
  it('records the key version and every input that changes the audio bytes', () => {
    const preimage = JSON.parse(buildAudioCacheKeyPreimage(resolve()))

    expect(preimage).toEqual({
      version: AUDIO_CACHE_KEY_VERSION,
      text: TEXT,
      voiceId: VOICE_A,
      modelId: 'eleven_multilingual_v2',
      outputFormat: 'mp3_44100_192',
      voiceSettings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0,
        use_speaker_boost: true,
      },
      contentType: 'podcast',
    })
  })

  it('is exactly the SHA-256 of the preimage', () => {
    const params = resolve()
    expect(buildAudioCacheKey(params)).toBe(
      createHash('sha256').update(buildAudioCacheKeyPreimage(params)).digest('hex'),
    )
  })
})

describe('audio cache key correctness', () => {
  it('uses the resolved default voice, not the literal string "default"', () => {
    // The old key hashed 'default' here, so changing the default voice kept
    // serving rows generated with the old one.
    expect(key({}, 'podcast', VOICE_A)).not.toBe(key({}, 'podcast', VOICE_B))
  })

  it('changes when the output format changes', () => {
    // Old key omitted output_format entirely: an MP3 request could be served
    // PCM bytes (and the route would still label them audio/mpeg).
    expect(key({ outputFormat: 'mp3_44100_192' })).not.toBe(key({ outputFormat: 'pcm_16000' }))
  })

  it('changes when the content type changes', () => {
    expect(key({}, 'podcast')).not.toBe(key({}, 'sermon'))
  })

  it('changes when the voice or model changes', () => {
    expect(key({ voiceId: VOICE_A })).not.toBe(key({ voiceId: VOICE_B }))
    expect(key({ modelId: 'eleven_turbo_v2' })).not.toBe(key({ modelId: 'eleven_multilingual_v2' }))
  })

  it('changes when the text changes', () => {
    const other = resolveTtsParameters('Other text', {}, 'podcast', VOICE_A)
    expect(buildAudioCacheKey(other)).not.toBe(key())
  })

  it('cannot be collided by text containing the old pipe separator', () => {
    const first = resolveTtsParameters('a|b', { voiceId: 'c' }, 'default', VOICE_A)
    const second = resolveTtsParameters('a', { voiceId: 'b|c' }, 'default', VOICE_A)

    // Under `text|voice|...` these produced identical preimages.
    expect(`${first.text}|${first.voiceId}`).toBe(`${second.text}|${second.voiceId}`)
    expect(buildAudioCacheKey(first)).not.toBe(buildAudioCacheKey(second))
  })

  it('normalises the text the same way chunking does', () => {
    const withCrlf = resolveTtsParameters('  Hello\r\nworld\r\n', {}, 'default', VOICE_A)
    const plain = resolveTtsParameters('Hello\nworld', {}, 'default', VOICE_A)
    expect(buildAudioCacheKey(withCrlf)).toBe(buildAudioCacheKey(plain))
  })

  it('is stable across repeated calls', () => {
    expect(key()).toBe(key())
  })
})

describe('voice settings as cache-key input', () => {
  it('ignores property order', () => {
    const first = key({ voiceSettings: { stability: 0.6, similarity_boost: 0.8 } })
    const second = key({
      voiceSettings: { similarity_boost: 0.8, stability: 0.6 } as never,
    })
    expect(second).toBe(first)
  })

  it('treats omitted settings and explicit defaults as the same request', () => {
    const implicit = key({ voiceSettings: {} })
    const partial = key({ voiceSettings: { stability: 0.5 } })
    const explicit = key({
      voiceSettings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0,
        use_speaker_boost: true,
      },
    })
    expect(partial).toBe(implicit)
    expect(explicit).toBe(implicit)
  })

  it('clamps and falls back instead of hashing junk values that are never sent', () => {
    expect(resolveVoiceSettings({ stability: 5 }).stability).toBe(1)
    expect(resolveVoiceSettings({ similarity_boost: -2 }).similarity_boost).toBe(0)
    expect(resolveVoiceSettings({ stability: Number.NaN }).stability).toBe(0.5)
    expect(resolveVoiceSettings({ use_speaker_boost: 'yes' as never }).use_speaker_boost).toBe(true)
  })
})

describe('audio cache key normalisers', () => {
  it('falls back to the documented output format for unknown values', () => {
    expect(resolveOutputFormat(undefined)).toBe('mp3_44100_192')
    expect(resolveOutputFormat('flac_9000')).toBe('mp3_44100_192')
    expect(resolveOutputFormat('pcm_16000')).toBe('pcm_16000')
  })

  it('only stores the four content types the migration documents', () => {
    expect(normalizeContentType('sermon')).toBe('sermon')
    expect(normalizeContentType('SERMON')).toBe('default')
    expect(normalizeContentType('podcast ')).toBe('default')
    expect(normalizeContentType(undefined)).toBe('default')
  })
})
