/**
 * The exact-quote arm's phrase rule and its rarity ceiling.
 *
 * The 2026-12-07 defect: `I am the bread of life` planned `['bread']` because
 * `life`, `good` and `world` are light words, and the eight verses it returned
 * printed *bread* and not one of them was John 6:35. The fix reads the
 * question's own wording as a phrase and serves it only when the corpus prints
 * it rarely. These tests pin the two numbers and the boundary, without a
 * network: which runs of a question may become a phrase, and how many stored
 * rows may print a phrase before it is a topic instead of a quotation.
 */
import { describe, expect, it } from 'vitest'

import {
  TOPIC_QUOTE_RARITY_CEILING,
  exactQuotePhrases,
} from '@/lib/services/study-context'

describe('a question is read as a quoted phrase', () => {
  it('finds the phrase the reader quoted, from the question’s own first word', () => {
    // The longest run is tried first, and it is the whole quotation, so the
    // read cannot lose the reader's words to a shorter fragment.
    expect(exactQuotePhrases('I am the bread of life')[0]).toBe('i am the bread of life')
    expect(exactQuotePhrases('the lamb of God')[0]).toBe('the lamb of god')
    expect(exactQuotePhrases('I am the light of the world')[0]).toBe('i am the light of the world')
    expect(exactQuotePhrases('I am the good shepherd')[0]).toBe('i am the good shepherd')
    expect(exactQuotePhrases('I am the vine')[0]).toBe('i am the vine')
  })

  it('keeps a one-content-word run only when it is a clause the text prints', () => {
    // `i am the vine` is four words with one content word (`vine`); the list's
    // three-word exception is what admits it. `the vine` is a noun phrase a
    // question can be about, not a quotation, and `is the Spirit` is the
    // predicate fragment a question leaves behind.
    expect(exactQuotePhrases('I am the vine')).toEqual(['i am the vine'])
    expect(exactQuotePhrases('the vine')).toEqual([])
    expect(exactQuotePhrases('what is the Spirit')).toEqual([])
  })

  it('does not read the reader’s own question as a quotation', () => {
    // The run must start at the question's first word. `tell`, `what` and
    // `help` are not part of a phrase, and the words after them name a subject
    // this arm does not own, so the ranked topical path keeps the question.
    expect(exactQuotePhrases('Tell me about Jesus')).toEqual([])
    expect(exactQuotePhrases('Help me prepare a short sermon on the prodigal son.')).toEqual([])
    expect(exactQuotePhrases('the transfiguration')).toEqual([])
    expect(exactQuotePhrases('Tell me about Acts')).toEqual([])
  })

  it('breaks a run at a numeral, so a verse reference is not a phrase', () => {
    expect(exactQuotePhrases('Tell me about Romans 8')).toEqual([])
    expect(exactQuotePhrases('What does John 1:14 say about the Word becoming flesh?')).toEqual([])
    // A quotation followed by a reference stops at the numeral, which is right:
    // the card is the quotation, not the address the reader already gave.
    expect(exactQuotePhrases('I am the bread of life 6:35')[0]).toBe('i am the bread of life')
  })

  it('refuses a run that is only a book’s name', () => {
    // `Song of Songs` is a title with two content words, so it passes the
    // length and content rule; it is still the book-name arm's question.
    expect(exactQuotePhrases('Song of Songs')).toEqual([])
    expect(exactQuotePhrases('the lamb of God')).not.toEqual([])
  })
})

/**
 * The ceiling is the load-bearing number, and a comment is not enough: the
 * counts below were measured on `cached_translations` on 2026-12-08
 * (`ui_language = 'en'`, `translation_style = 'theological'`,
 * `generation_mode = 'auto'`, `%phrase%` containment). Every quotation is
 * 1–3 rows; the three guards this arm could collide with are 7, 94 and 269.
 * The ceiling of 5 separates them, and 7 would not.
 */
describe('the rarity ceiling separates a quotation from a topic', () => {
  const measuredQuotations: Array<[phrase: string, rows: number]> = [
    ['bread of life', 2],
    ['lamb of god', 2],
    ['good shepherd', 2],
    ['light of the world', 3],
    ['resurrection and the life', 1],
    ['true vine', 1],
    ['i am the vine', 1],
  ]
  const measuredGuards: Array<[phrase: string, rows: number]> = [
    ['find rest', 7],
    ['holy spirit', 94],
    ['burnt offering', 269],
    ['the vine', 65],
  ]

  it('is 5, and must stay at or below 6', () => {
    expect(TOPIC_QUOTE_RARITY_CEILING).toBe(5)
    // 6 is the largest safe value: the nearest guard is `find rest` at 7.
    expect(TOPIC_QUOTE_RARITY_CEILING).toBeLessThan(7)
    expect(TOPIC_QUOTE_RARITY_CEILING).toBeLessThanOrEqual(6)
  })

  it('answers every measured quotation', () => {
    for (const [phrase, rows] of measuredQuotations) {
      expect(rows, `${phrase} must be under the ceiling`).toBeLessThanOrEqual(
        TOPIC_QUOTE_RARITY_CEILING,
      )
    }
  })

  it('leaves every guard phrase over the ceiling by construction', () => {
    for (const [phrase, rows] of measuredGuards) {
      expect(rows, `${phrase} must stay over the ceiling`).toBeGreaterThan(
        TOPIC_QUOTE_RARITY_CEILING,
      )
    }
    // And the phrases the extractor actually builds for those questions are
    // the ones measured above: `find rest` yields the guard phrase itself, so
    // the ceiling is load-bearing there rather than a suppression rule; the
    // other two questions start with a word that is not part of a phrase
    // (`how`) or build the same phrase the lexical plan already reads.
    expect(exactQuotePhrases('find rest')).toEqual(['find rest'])
    expect(exactQuotePhrases('How can I find rest?')).toEqual([])
    expect(exactQuotePhrases('the Holy Spirit')[0]).toBe('the holy spirit')
    expect(exactQuotePhrases('burnt offering')[0]).toBe('burnt offering')
    expect(exactQuotePhrases('the vine')).toEqual([])
  })
})
