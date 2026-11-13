/**
 * The user's phonetic notation.
 *
 * These tests pin the contract that makes the notation honest: it is the user's
 * own spelling of the sound, the verbatim text is preserved, and anything the
 * parser cannot keep is an error rather than a silent edit. Nothing here
 * depends on the audio.
 */
import { describe, expect, it } from 'vitest'

import {
  parsePhoneticNotation,
  VOICE_CAPTURE_MAX_SYLLABLES,
  VOICE_CAPTURE_PHONETIC_MAX,
} from '@/lib/services/voice-capture'

function parseOk(value: string) {
  const result = parsePhoneticNotation(value)
  if (!result.ok) throw new Error(`expected success, got: ${result.error}`)
  return result.notation
}

describe('parsePhoneticNotation', () => {
  it('splits hyphenated syllables and keeps the user text verbatim', () => {
    const notation = parseOk('beh-rah-KHAH')

    expect(notation.syllables).toEqual(['beh', 'rah', 'khah'])
    expect(notation.normalized).toBe('beh-rah-khah')
    expect(notation.stressed).toEqual([2])
    expect(notation.syllableCount).toBe(3)
    // The canonical rendering is lower-case, but the stored text is what the
    // user typed: display never rewrites their notation.
    expect(notation.text).toBe('beh-rah-KHAH')
  })

  it('accepts whitespace and middle dots as separators, because people type them', () => {
    expect(parseOk('sham ba la').syllables).toEqual(['sham', 'ba', 'la'])
    expect(parseOk('sham·ba·la').syllables).toEqual(['sham', 'ba', 'la'])
    expect(parseOk('sham–ba—la').syllables).toEqual(['sham', 'ba', 'la'])
  })

  it('accepts an explicit IPA stress mark as well as capitals', () => {
    const notation = parseOk('beh-rah-ˈkʰah')

    expect(notation.syllables).toEqual(['beh', 'rah', 'kʰah'])
    expect(notation.stressed).toEqual([2])
  })

  it('keeps combining marks (Hebrew points, Greek accents) instead of stripping them', () => {
    const notation = parseOk('שָׁלוֹם')

    expect(notation.syllableCount).toBe(1)
    // Marks are part of the sound, so they survive normalisation.
    expect(notation.syllables[0]).toBe('שָׁלוֹם')
  })

  it('accepts the length mark and an internal apostrophe', () => {
    const notation = parseOk("kaːl-ya'el")

    expect(notation.syllables).toEqual(["kaːl", "ya'el"])
  })

  it('treats an empty field as "no notation yet", not as an error', () => {
    for (const value of ['', '   ', null, undefined]) {
      const notation = parseOk(value as string)
      expect(notation.text).toBe('')
      expect(notation.syllables).toEqual([])
      expect(notation.syllableCount).toBe(0)
    }
  })

  it('refuses characters it cannot keep instead of quietly dropping them', () => {
    const cases = [
      ['sham-ba-la2', /is not a syllable/],
      ['sham/ba/la', /is not a syllable/],
      ['sham ba la 😀', /is not a syllable/],
      ['ˌsham-ba-la', /secondary stress/],
      ['ˈˈsham', /is not a syllable/],
      ['sham-\u0000-ba', /control characters/],
    ] as const

    for (const [value, pattern] of cases) {
      const result = parsePhoneticNotation(value)
      expect(result.ok, value).toBe(false)
      if (!result.ok) expect(result.error).toMatch(pattern)
    }
  })

  it('refuses a notation that is too long, and one with too many syllables', () => {
    const tooMany = Array.from({ length: VOICE_CAPTURE_MAX_SYLLABLES + 1 }, () => 'la').join('-')
    const tooLongSyllable = 'a'.repeat(25)
    const tooLongText = 'la-'.repeat(VOICE_CAPTURE_PHONETIC_MAX / 3 + 5) + 'la'

    expect(parsePhoneticNotation(tooMany).ok).toBe(false)
    expect(parsePhoneticNotation(tooLongSyllable).ok).toBe(false)
    expect(parsePhoneticNotation(tooLongText).ok).toBe(false)
  })

  it('is deterministic and does not depend on the audio or the clock', () => {
    const first = parseOk('beh-rah-KHAH')
    const second = parseOk('beh-rah-KHAH')
    expect(first).toEqual(second)
  })

  it('rejects non-text input rather than coercing it', () => {
    expect(parsePhoneticNotation(42).ok).toBe(false)
    expect(parsePhoneticNotation({ text: 'la' }).ok).toBe(false)
    expect(parsePhoneticNotation(['la']).ok).toBe(false)
  })
})
