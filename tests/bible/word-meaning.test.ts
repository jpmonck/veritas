import { describe, expect, it } from 'vitest'
import type { SourceToken, VerseUnit } from '@/lib/bible/verse-unit'
import {
  WORD_MEANING_FUSED_NO_ENTRY,
  WORD_MEANING_MORPHEME_NO_ENTRY,
  WORD_MEANING_MORPHEME_UNRESOLVED,
  WORD_MEANING_NO_GLOSS,
  WORD_MEANING_NO_STRONGS,
  matchSourceToken,
  morphemeNotice,
  wordMeaningReading,
} from '@/lib/bible/word-meaning'
import { buildVerseUnit } from '@/lib/bible/verse-unit'

/**
 * The docked meaning strip is a lexicon-only surface. These tests pin the
 * absences: a token without a Strong's number must say there is no entry, a
 * token with an entry but no gloss must say that, and no other field on the
 * token (including AI-shaped fields) may become a gloss.
 */

describe('honest gaps', () => {
  it('names the missing lexicon entry when the token has no Strong’s number', () => {
    const reading = wordMeaningReading({ index: 3, form: 'אֵת', language: 'hebrew' })

    expect(reading.gloss).toBeNull()
    expect(reading.hasStrongs).toBe(false)
    expect(reading.notice).toBe(WORD_MEANING_NO_STRONGS)
    expect(reading.notice).toContain('No lexicon entry recorded')
    expect(reading.notice).toContain('Strong’s number')
  })

  it('says the entry exists but holds no gloss', () => {
    const reading = wordMeaningReading({
      index: 1,
      form: 'λόγος',
      strongs: 'G3056',
      language: 'greek',
    })

    expect(reading.gloss).toBeNull()
    expect(reading.hasStrongs).toBe(true)
    expect(reading.notice).toBe(WORD_MEANING_NO_GLOSS)
  })

  it('refuses to turn a gloss into an answer for a token with no Strong’s number', () => {
    // A stored gloss without a lexicon link cannot be presented as the word's
    // lexicon meaning; the absence wins over the tempting text.
    const reading = wordMeaningReading({
      index: 1,
      form: 'בְּרֵאשִׁית',
      gloss: 'in the beginning',
      language: 'hebrew',
    })

    expect(reading.gloss).toBeNull()
    expect(reading.notice).toBe(WORD_MEANING_NO_STRONGS)
  })

  it('names a fused form as having no single entry rather than no entry at all', () => {
    const reading = wordMeaningReading({
      index: 1,
      form: 'וַיְדַבְּרוּ',
      language: 'hebrew',
      morphemes: [
        {
          index: 1,
          surface: 'וַ',
          morphCode: 'HC',
          role: 'conjunction',
          candidateStrongs: null,
          state: 'no_lexicon_entry',
          strongsNumber: null,
          lemma: null,
          definition: null,
        },
      ],
    })

    expect(reading.gloss).toBeNull()
    expect(reading.notice).toBe(WORD_MEANING_FUSED_NO_ENTRY)
  })
})

describe('stored lexicon data', () => {
  it('shows the stored gloss when the lexicon row exists', () => {
    const reading = wordMeaningReading({
      index: 1,
      form: 'λόγος',
      strongs: 'G3056',
      gloss: 'word, speech, divine utterance',
      language: 'greek',
    })

    expect(reading.notice).toBeNull()
    expect(reading.gloss).toBe('word, speech, divine utterance')
  })

  it('keeps the clean chapter head gloss instead of dumping the raw definition', () => {
    const chapterToken: SourceToken = {
      index: 1,
      form: 'בְּרֵאשִׁית',
      strongs: 'H7225',
      gloss: 'first: beginning',
      language: 'hebrew',
    }
    const detail: SourceToken = {
      index: 1,
      form: 'בְּרֵאשִׁית',
      strongs: 'H7225',
      // The stored `definition` behind the head gloss is apparatus-laden; the
      // strip must not present it as a second, competing gloss.
      gloss:
        'first: beginning; first: best : beginning 1) first, beginning, best, chief Variants: - H7225H Source: [object Object] Usage: beginning, chief(-est)',
      lemma: 'רֵאשִׁית',
      transliteration: 'reshit',
      morph: 'HR/Ncfsa',
      language: 'hebrew',
    }

    const reading = wordMeaningReading(chapterToken, detail)
    expect(reading.gloss).toBe('first: beginning')
    expect(reading.gloss).not.toContain('[object Object]')
    expect(reading.notice).toBeNull()
  })

  it('never consumes AI-shaped fields that are not part of SourceToken', () => {
    // `definition`/`contextualMeaning` are the shape of AIV word studies. The
    // strip accepts SourceToken only; an unexpected field must not become text.
    const decorated = {
      index: 1,
      form: 'λόγος',
      language: 'greek',
      definition: 'AI-generated definition',
      contextualMeaning: 'AI-generated context',
      significance: 'AI-generated significance',
    } as unknown as SourceToken

    const reading = wordMeaningReading(decorated)
    expect(reading.gloss).toBeNull()
    expect(reading.notice).toBe(WORD_MEANING_NO_STRONGS)
    expect(JSON.stringify(reading)).not.toContain('AI-generated')
  })
})

describe('fused-form components', () => {
  it('marks the two absence states and leaves linked parts alone', () => {
    expect(morphemeNotice('no_lexicon_entry')).toBe(WORD_MEANING_MORPHEME_NO_ENTRY)
    expect(morphemeNotice('unresolved')).toBe(WORD_MEANING_MORPHEME_UNRESOLVED)
    expect(morphemeNotice('linked')).toBeNull()
  })
})

describe('matching the lazy verse detail to the selected token', () => {
  const unit: VerseUnit = buildVerseUnit({
    reference: 'Daniel 2:4',
    chapter: 2,
    verse: 4,
    corpus: 'hebrew',
    rows: [
      { index: 1, form: 'וַיְדַבְּרוּ', morph: 'HVpw3mp' },
      { index: 2, form: 'מַלְכָּא', morph: 'ANcmsd/Td' },
    ],
    stored: [{ chapter: 2, verse: 4 }],
  })

  it('matches on position and form', () => {
    const selected: SourceToken = { index: 2, form: 'מַלְכָּא' }
    expect(matchSourceToken(unit, selected)?.form).toBe('מַלְכָּא')
  })

  it('falls back to position when a form was normalised', () => {
    const selected: SourceToken = { index: 1, form: 'וידברו' }
    expect(matchSourceToken(unit, selected)?.form).toBe('וַיְדַבְּרוּ')
  })

  it('returns null when the verse has no matching word', () => {
    expect(matchSourceToken(unit, { index: 9, form: 'אין' })).toBeNull()
    expect(matchSourceToken(null, { index: 1, form: 'א' })).toBeNull()
  })
})
