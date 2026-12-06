import { describe, expect, it } from 'vitest'

import { emptyOriginalLanguageNotice } from '@/lib/services/original-language-notice'

/**
 * The research API answers an empty language slice with a sentence.
 *
 * Before 2026-12-06 `/api/research/original-language` answered `words: []` and
 * `notice: null` for a language the verse does not carry, and the Source
 * Explorer panel renders nothing for an empty list — a reader who clicked Greek
 * on Psalm 23:1 got a stopped spinner and no answer.
 */
describe('emptyOriginalLanguageNotice', () => {
  it('names the language and the reference', () => {
    expect(emptyOriginalLanguageNotice('Psalms 23:1', 'greek')).toBe(
      'No Greek words are stored for Psalms 23:1.',
    )
    expect(emptyOriginalLanguageNotice('John 1:1', 'hebrew')).toBe(
      'No Hebrew words are stored for John 1:1.',
    )
    expect(emptyOriginalLanguageNotice('Daniel 2:4', 'aramaic')).toBe(
      'No Aramaic words are stored for Daniel 2:4.',
    )
  })

  it('makes no claim when no language was asked for', () => {
    expect(emptyOriginalLanguageNotice('John 1:1', undefined)).toBeNull()
  })
})
