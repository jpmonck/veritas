import { describe, expect, it } from 'vitest'

import type { SourceToken } from '@/lib/bible/verse-unit'
import {
  tokenHasStableWordStudyIdentity,
  tokenWordStudyIdentity,
} from '@/lib/bible/word-study-token'
import { resolveWordStudyIdentity, type WordStudyWordInput } from '@/lib/word-study/identity'

function token(overrides: Partial<SourceToken>): SourceToken {
  return { index: 1, form: 'λόγος', ...overrides }
}

/**
 * The input the lexicon page (`components/word-study/lexicon-study-panel.tsx`)
 * builds from `/api/lexicon/[strongs]`. Kept here so the parity assertion names
 * the fields the two surfaces must agree on. The key itself is derived by the
 * same exported helper in both places.
 */
function lexiconPageInput(answer: {
  language: string
  strongsNumber: string
  lemma: string
  transliteration: string
  definition: string
}): WordStudyWordInput {
  return {
    kind: 'strongs',
    language: answer.language as WordStudyWordInput['language'],
    strongsNumber: answer.strongsNumber,
    surfaceForm: answer.lemma,
    lemma: answer.lemma,
    transliteration: answer.transliteration,
    gloss: answer.definition,
  }
}

describe('reader token to word study identity', () => {
  it('keys a Greek Strong’s token the same way the lexicon page does', () => {
    const selected = token({
      form: 'λόγος',
      strongs: 'G3056',
      language: 'greek',
      lemma: 'λόγος',
      transliteration: 'logos',
    })

    const fromCard = tokenWordStudyIdentity(selected)

    expect(fromCard?.identity.wordKey).toBe('lex:greek:G3056')
    expect(fromCard?.identity.wordKey).toBe(
      resolveWordStudyIdentity(
        lexiconPageInput({
          language: 'greek',
          strongsNumber: 'G3056',
          lemma: 'λόγος',
          transliteration: 'logos',
          definition: 'a word, speech, account',
        }),
      ).wordKey,
    )
  })

  it('carries the token’s language into the key, so Hebrew and Aramaic H4430 stay apart', () => {
    const hebrew = tokenWordStudyIdentity(
      token({ form: 'אֱלָהּ', strongs: 'H4430', language: 'hebrew' }),
    )
    const aramaic = tokenWordStudyIdentity(
      token({ form: 'אֱלָהּ', strongs: 'H4430', language: 'aramaic' }),
    )

    expect(hebrew?.identity.wordKey).toBe('lex:hebrew:H4430')
    expect(aramaic?.identity.wordKey).toBe('lex:aramaic:H4430')
    expect(hebrew?.identity.wordKey).not.toBe(aramaic?.identity.wordKey)

    // The lexicon page for the Aramaic reading must produce that same key —
    // the language in the URL is what keeps them distinct there too.
    expect(aramaic?.identity.wordKey).toBe(
      resolveWordStudyIdentity(
        lexiconPageInput({
          language: 'aramaic',
          strongsNumber: 'H4430',
          lemma: 'אֱלָהּ',
          transliteration: "ʾĕlâ",
          definition: 'god, God',
        }),
      ).wordKey,
    )
  })

  it('keys a Strong’s token without waiting for the lazy read', () => {
    const selected = token({ form: 'חֶסֶד', strongs: 'H2617', language: 'hebrew' })
    expect(tokenHasStableWordStudyIdentity(selected)).toBe(true)
    expect(tokenWordStudyIdentity(selected)?.identity.wordKey).toBe('lex:hebrew:H2617')
  })

  it('gives a no-Strong’s word a form key once the lazy read answers', () => {
    const selected = token({ form: 'עַל', language: 'hebrew' })
    const detail = token({ form: 'עַל', language: 'hebrew', lemma: 'עַל' })

    expect(tokenHasStableWordStudyIdentity(selected)).toBe(false)
    // Before the read: no guessed key, because fused-ness is still unknown.
    expect(tokenWordStudyIdentity(selected)).toBeNull()
    expect(tokenWordStudyIdentity(selected, detail)?.identity.wordKey).toBe(
      'form:hebrew:עַל',
    )
  })

  it('keys the fused Genesis 1:11 form by its stored components', () => {
    // ב֖/וֹ is one stored occurrence written as a preposition plus a suffix.
    // The occurrence has no Strong's number of its own; each component does.
    const selected = token({
      index: 16,
      form: 'ב֖/וֹ',
      morph: 'HR/Sp3ms',
      language: 'hebrew',
    })
    const detail = token({
      index: 16,
      form: 'ב֖/וֹ',
      morph: 'HR/Sp3ms',
      language: 'hebrew',
      morphemes: [
        {
          index: 1,
          surface: 'ב֖',
          morphCode: 'HR',
          role: 'preposition',
          candidateStrongs: 'H9003',
          state: 'linked',
          strongsNumber: 'H9003',
          lemma: '/ב',
          definition: 'in, on',
        },
        {
          index: 2,
          surface: 'וֹ',
          morphCode: 'Sp3ms',
          role: 'suffix_pronoun',
          candidateStrongs: 'H9033',
          state: 'linked',
          strongsNumber: 'H9033',
          lemma: 'וֹ',
          definition: 'him',
        },
      ],
    })

    const resolved = tokenWordStudyIdentity(selected, detail)

    expect(resolved?.identity.kind).toBe('fused')
    expect(resolved?.identity.wordKey).toBe('fused:hebrew:ב֖/וֹ:h9003+h9033')
    // A fused part is identified by its linked number, never a candidate.
    expect(resolved?.identity.components).toEqual([
      { form: 'ב֖', strongsNumber: 'H9003' },
      { form: 'וֹ', strongsNumber: 'H9033' },
    ])
  })

  it('refuses to key a token whose language could not be classified', () => {
    expect(
      tokenWordStudyIdentity(token({ form: 'λόγος', strongs: 'G3056', language: undefined })),
    ).toBeNull()
  })
})
