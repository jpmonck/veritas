/**
 * The anti-hallucination guarantee, as an executable test.
 *
 * The product promise is narrow: Veritas stores the audio, the user's phonetic
 * notation and the user's gloss. It never returns a transcription, a
 * translation or an interpretation of what was said. That promise is enforced
 * in three places, and each is checked here:
 *
 *   1. The response shape: `toVoiceCaptureDto` is a whitelist, and
 *      `assertNoMeaningFields` runs on every payload before it is sent.
 *   2. The code: no speech/ASR/translation provider is imported, and no server
 *      capture module performs outbound network I/O.
 *   3. The schema: there is no transcript column, and `phonetic_origin` can
 *      only be 'manual', so a model cannot fill the notation column even if an
 *      application flag is flipped.
 *
 * If someone later adds a `translation` field, a `whisper` import, or a
 * `phonetic_origin = 'asr_hint'` value, this file fails.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  assertNoMeaningFields,
  FORBIDDEN_MEANING_KEY,
  toVoiceCaptureDto,
  VOICE_CAPTURE_DTO_KEYS,
} from '@/lib/services/voice-capture'

const ROOT = process.cwd()

const SERVER_FILES = [
  'lib/services/voice-capture.ts',
  'lib/services/voice-capture-server.ts',
  'app/api/capture/route.ts',
  'app/api/capture/respond.ts',
  'app/api/capture/[id]/route.ts',
  'app/api/capture/[id]/finalize/route.ts',
  'app/api/capture/[id]/audio-url/route.ts',
]

const UI_FILES = [
  'app/capture/page.tsx',
  'components/capture/voice-capture-workspace.tsx',
  'components/capture/capture-annotation-form.tsx',
  'components/capture/phonetic-notation-field.tsx',
]

const MIGRATION = 'supabase/migrations/20261027120000_voice_capture.sql'

function read(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), 'utf8')
}

const PROVIDER_PATTERN =
  /(?:from\s+['"]|require\(\s*['"])(?:openai|@ai-sdk\/openai|@ai-sdk\/anthropic|@anthropic-ai\/sdk|elevenlabs|@elevenlabs\/[^'"]+|whisper[^'"]*|deepgram|@deepgram\/[^'"]+|assemblyai|replicate|@huggingface\/[^'"]+)/i

describe('the response shape cannot carry meaning', () => {
  it('documents no transcript, translation or interpretation key', () => {
    for (const key of VOICE_CAPTURE_DTO_KEYS) {
      expect(FORBIDDEN_MEANING_KEY.test(key), key).toBe(false)
    }
  })

  it('drops meaning-shaped database columns instead of serialising them', () => {
    const dto = toVoiceCaptureDto({
      id: '11111111-1111-4111-8111-111111111111',
      title: 'x',
      phonetic_text: 'la',
      phonetic_normalized: 'la',
      phonetic_syllables: ['la'],
      phonetic_stress: [],
      transcript: 'And he said unto them',
      translation: 'a fabricated meaning',
      interpretation: 'thus says the model',
      raw_text: 'whisper output',
      asr_text: 'more whisper output',
    })

    expect(Object.keys(dto).sort()).toEqual([...VOICE_CAPTURE_DTO_KEYS].sort())
    expect(JSON.stringify(dto)).not.toMatch(/And he said|fabricated|thus says|whisper/)
  })

  it('throws rather than sending an interpretive payload', () => {
    expect(() => assertNoMeaningFields({ success: true, transcription: 'x' })).toThrow(
      /does not transcribe or translate/,
    )
    expect(() => assertNoMeaningFields({ captures: [{ transcription: 'x' }] })).toThrow()
    expect(() => assertNoMeaningFields({ translation: 'x' })).toThrow()
    expect(() => assertNoMeaningFields({ success: true, captures: [] })).not.toThrow()
  })
})

describe('the capture code contains no speech/translation provider', () => {
  it('imports no ASR, translation or TTS package in server capture modules', () => {
    for (const file of SERVER_FILES) {
      const source = read(file)
      expect(PROVIDER_PATTERN.test(source), file).toBe(false)
    }
  })

  it('performs no outbound HTTP from the server capture modules', () => {
    for (const file of SERVER_FILES) {
      const source = read(file)
      // The browser client uses fetch; these files must not. Storage access is
      // through supabase-js, which is a different module.
      expect(/\bfetch\s*\(/.test(source), file).toBe(false)
    }
  })

  it('exports no function that would claim to transcribe or translate', () => {
    for (const file of [...SERVER_FILES, ...UI_FILES]) {
      const source = read(file)
      expect(
        /export\s+(?:async\s+)?(?:function|const)\s+\w*(?:transcri|translat|interpret)/i.test(source),
        file,
      ).toBe(false)
    }
  })

  it('uses browser recording APIs, not a recognition API, in the UI', () => {
    for (const file of UI_FILES) {
      const source = read(file)
      expect(PROVIDER_PATTERN.test(source), file).toBe(false)
      expect(/SpeechRecognition|webkitSpeechRecognition|SpeechSynthesis/i.test(source), file).toBe(
        false,
      )
    }
  })
})

describe('the schema cannot store a machine transcription as the record', () => {
  const sql = read(MIGRATION)

  it('pins phonetic_origin to manual', () => {
    expect(sql).toMatch(/phonetic_origin text not null default 'manual'/)
    expect(sql).toMatch(/constraint voice_captures_phonetic_origin_check check \(phonetic_origin = 'manual'\)/)
    expect(sql).not.toMatch(/phonetic_origin\s*=\s*'(?:asr|model|machine)/i)
  })

  it('has no column that could hold a transcript or translation', () => {
    const columnNames = sql
      .split('\n')
      .map((line) => line.replace(/--.*$/, ''))
      .map((line) =>
        /^\s{2}([a-z][a-z0-9_]*)\s+(?:uuid|text|bigint|integer|smallint|timestamptz|boolean|jsonb|numeric)\b/.exec(
          line,
        ),
      )
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match) => match[1])

    expect(columnNames).toContain('phonetic_text')
    expect(columnNames).toContain('annotation')
    expect(columnNames).toContain('audio_object_path')

    for (const name of columnNames) {
      expect(FORBIDDEN_MEANING_KEY.test(name), `column ${name}`).toBe(false)
    }
  })

  it('keeps the audio private and owner-scoped from the database side', () => {
    // Every RLS policy is auth.uid() = user_id; there is no permissive policy.
    const ownerClauses = sql.match(/auth\.uid\(\) = user_id/g) ?? []
    expect(ownerClauses.length).toBeGreaterThanOrEqual(4)
    expect(sql).not.toMatch(/using\s*\(\s*true\s*\)/i)
    expect(sql).not.toMatch(/for all/i)

    // The bucket must be private and the object policies must scope on the
    // first path segment, which is the owner id.
    expect(sql).toMatch(/'voice-captures',\s*\n\s*'voice-captures',\s*\n\s*false,/)
    expect(sql).toMatch(/\(storage\.foldername\(name\)\)\[1\] = auth\.uid\(\)::text/g)
    expect(sql).toMatch(/bucket_id = 'voice-captures'/)
  })

  it('does not link to a core lexicon table', () => {
    expect(sql).not.toMatch(/references\s+public\.(?:greek|hebrew|aramaic|latin)_words/i)
    // The only FK target is the user's own personal lexicon table.
    expect(sql).toMatch(/references public\.personal_lexicon_entries \(id\)/)
  })
})
