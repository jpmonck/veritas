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
  TOPIC_QUOTE_PRE_FILTER_CAP,
  TOPIC_QUOTE_RARITY_CEILING,
  asksWhatAWordMeans,
  exactQuotePhrases,
  exactQuotePreFilter,
  normaliseQuoteText,
  quoteReadIsComplete,
  quoteTextContains,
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

  it('lets a stop word a quotation prints sit inside the run', () => {
    // `word` is in `STOP_WORDS` because it is not a lexicon term, but John 1:14
    // prints "the Word became flesh", so a run that broke on it could never
    // reach the verse the reader quoted. It may sit inside the run and may not
    // qualify one alone.
    expect(exactQuotePhrases('the word became flesh')[0]).toBe('the word became flesh')
    // Case is folded before the rule runs, so the capitalised spelling is the
    // same phrase.
    expect(exactQuotePhrases('the Word became flesh')[0]).toBe('the word became flesh')
    expect(exactQuotePhrases('In the beginning was the Word')[0]).toBe(
      'in the beginning was the word',
    )
    // `word` is not glue: it stays out of the pre-filter, which reads the
    // content words on either side of the comma-shaped words instead.
    expect(exactQuotePreFilter('the word became flesh')).toBe('became flesh')
    // A bare stop word is not a quotation, and `the word` has no content word.
    expect(exactQuotePhrases('word')).toEqual([])
    expect(exactQuotePhrases('the word')).toEqual([])
  })
})

/**
 * The lookup-shape test is the safety margin the cue refusal now rests on.
 *
 * A cue word (`word`, `root`, `greek`) is a fact about the wording, not a claim
 * about the sentence: `the word became flesh` quotes John 1:14, while
 * `What does the bread of life mean?` asks what a phrase means and is a
 * word-entry question even though it names a rare phrase. The closed list is
 * what separates them, so both sides are pinned as data.
 */
describe('a cue word is not a lookup shape', () => {
  const lookups = [
    'What does the bread of life mean?',
    'What does the word Romans mean?',
    'What does dianoia mean?',
    'bread of life meaning',
    'define hesed',
    'the definition of grace',
    'translate the word logos',
    'the word for love in Hebrew',
    'which word means covenant',
  ]
  const quotations = [
    'the word became flesh',
    'the Word became flesh',
    'In the beginning was the Word',
    'the Lord is my light',
    'faith without works is dead',
    'the root of Jesse',
    'the good shepherd',
    'I am the light of the world',
  ]

  it('names every meaning question as a lookup', () => {
    for (const question of lookups) {
      expect(asksWhatAWordMeans(question), question).toBe(true)
    }
  })

  it('leaves a quotation that merely contains a cue word alone', () => {
    for (const question of quotations) {
      expect(asksWhatAWordMeans(question), question).toBe(false)
    }
  })

  it('can read a rare phrase a meaning question prints', () => {
    // The lookup refusal has to be reached by the arm's own read, not by the
    // run rule: `bread of life meaning` builds the rare phrase `bread of life`
    // (2 stored rows) and must still be refused as a lookup.
    expect(exactQuotePhrases('bread of life meaning')[0]).toBe('bread of life')
    expect(asksWhatAWordMeans('bread of life meaning')).toBe(true)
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

/**
 * A quotation the corpus punctuates is read through a second window.
 *
 * `Be still, and know that I am God` and `I am the way, and the truth, and the
 * life` were the two misses recorded in the 2026-12-07 audit: the read is
 * literal, so the comma made the phrase match nothing. The comparison folds
 * punctuation only, and the pre-filter is the same literal read narrowed to the
 * phrase's content words, because glue words are where the comma sits.
 */
describe('a quotation is compared with punctuation folded', () => {
  it('lowercases and folds every run of punctuation to one space', () => {
    expect(normaliseQuoteText('Be still, and know that I am God; ...')).toBe(
      'be still and know that i am god',
    )
    expect(normaliseQuoteText('I am the way, and the truth, and the life.')).toBe(
      'i am the way and the truth and the life',
    )
    expect(normaliseQuoteText("  God's  love—it never fails!  ")).toBe(
      'god s love it never fails',
    )
  })

  it('folds case and punctuation but never a word', () => {
    // The comparison has no stemmer and no synonym map, so a paraphrase stays
    // a paraphrase: it must fall through to ranking, not be forced onto a
    // nearby verse.
    expect(normaliseQuoteText('the truth will set you free')).not.toBe(
      normaliseQuoteText('the truth shall set you free'),
    )
    expect(normaliseQuoteText('the love of money is a root of all kinds of evil')).not.toContain(
      normaliseQuoteText('money is the root of all evil'),
    )
  })
})

describe('the punctuated pre-filter reads the content words only', () => {
  it('reads the longest content run when two content words are adjacent', () => {
    // The commas sit on the glue words, so `be still` survives whole.
    expect(exactQuotePreFilter('be still and know')).toBe('be still')
    expect(exactQuotePreFilter('i am the good shepherd')).toBe('good shepherd')
  })

  it('ands the content words when no two are adjacent', () => {
    // `way`, `truth` and `life` are each separated by `and the`, so no literal
    // two-word run exists; the verse that quotes the clause prints all three.
    expect(exactQuotePreFilter('i am the way and the truth and the life')).toEqual([
      'way',
      'truth',
      'life',
    ])
    expect(exactQuotePreFilter('i am the bread of life')).toEqual(['bread', 'life'])
  })

  it('refuses to pre-filter on a single content word', () => {
    // One content word is a topic, not a quotation's pre-filter, and this
    // phrase already finds John 15:5 literally.
    expect(exactQuotePreFilter('i am the vine')).toBeNull()
  })
})

/**
 * The pre-filter window is a cost bound, not the rarity bound. It must be wide
 * enough to hold every measured pre-filter whole — `be still` is 7 rows and
 * must be readable so Psalms 46:10 is seen — while the ceiling of 5 is applied
 * afterwards to the rows that survive normalisation.
 */
describe('the pre-filter window is above every measured query', () => {
  const measuredWindows: Array<[query: string, rows: number]> = [
    ['be still', 7],
    ['all evil', 9],
    ['way truth', 17],
    ['lord shepherd', 35],
    ['way truth life', 1],
  ]

  it('is 40, so every measured pre-filter is read whole', () => {
    expect(TOPIC_QUOTE_PRE_FILTER_CAP).toBe(40)
    for (const [query, rows] of measuredWindows) {
      expect(rows, `${query} must fit the window`).toBeLessThanOrEqual(
        TOPIC_QUOTE_PRE_FILTER_CAP,
      )
    }
  })

  it('is not the rarity bound', () => {
    expect(TOPIC_QUOTE_PRE_FILTER_CAP).toBeGreaterThan(TOPIC_QUOTE_RARITY_CEILING)
    expect(TOPIC_QUOTE_RARITY_CEILING).toBe(5)
  })
})

/**
 * The 2026-12-08 defect: `the son of man` was served five verses and the note
 * said they print the words the reader quoted. Two of them print
 * `the son of Manasseh` — a proper name, not the phrase — so the certification
 * was false. The comparison is now word-boundary containment on the normalised
 * string, and the counts below are the boundary counts measured on
 * `cached_translations` on 2026-12-08.
 */
describe('a quotation is contained as words, not as a substring', () => {
  it('finds the phrase at a word boundary', () => {
    expect(quoteTextContains('The Son of Man has nowhere to lay his head.', 'son of man')).toBe(true)
    expect(quoteTextContains('"Be still, and know that I am God;"', 'be still and know')).toBe(true)
    expect(quoteTextContains('I am the way, and the truth, and the life.', 'i am the way and the truth and the life')).toBe(true)
  })

  it('does not find the phrase inside a longer word', () => {
    // The two rows that made the false certification, verbatim in shape:
    // `the son of Manasseh` is not `son of man`.
    expect(
      quoteTextContains(
        'Ben-geber, in Ramoth-gilead; he had the villages of Jair the son of Manasseh, which are in Gilead.',
        'son of man',
      ),
    ).toBe(false)
    expect(
      quoteTextContains(
        'The sons of Ulam were Bedan. These were the descendants of Gilead, son of Machir, son of Manasseh.',
        'son of man',
      ),
    ).toBe(false)
    // And a word that merely starts with the phrase.
    expect(quoteTextContains('The son of mankind is not the phrase.', 'son of man')).toBe(false)
  })

  it('refuses an inflected form, and the ceiling is what makes that safe', () => {
    // `burnt offerings` does not contain `burnt offering` at a boundary. That
    // is deliberate: the phrase is still a topic by row count, so the arm
    // refuses it before containment could serve a plural verse. The counts
    // are measured, not assumed — 191 word-boundary rows against 5.
    expect(quoteTextContains('a burnt offerings altar', 'burnt offering')).toBe(false)
    expect(quoteTextContains('a burnt offering altar', 'burnt offering')).toBe(true)
    expect(191).toBeGreaterThan(TOPIC_QUOTE_RARITY_CEILING)
    expect(84).toBeGreaterThan(TOPIC_QUOTE_RARITY_CEILING) // `burnt offerings`
  })
})

/**
 * A read that returns its whole cap is a truncated page, not a rarity signal.
 * The rule is the second half of the 2026-12-08 fix: an unordered read from a
 * 204-row phrase cannot say the phrase is rare, and the pre-filter at its
 * 40-row cap cannot either.
 */
describe('a capped read is not evidence of rarity', () => {
  it('is complete only when the read returned fewer rows than it asked for', () => {
    expect(quoteReadIsComplete(3, 6)).toBe(true)
    expect(quoteReadIsComplete(5, 6)).toBe(true)
    expect(quoteReadIsComplete(6, 6)).toBe(false)
    expect(quoteReadIsComplete(7, 6)).toBe(false)
    expect(quoteReadIsComplete(39, TOPIC_QUOTE_PRE_FILTER_CAP)).toBe(true)
    expect(quoteReadIsComplete(40, TOPIC_QUOTE_PRE_FILTER_CAP)).toBe(false)
  })

  it('refuses a read at the pre-filter cap for a phrase over the ceiling', () => {
    // Both quote reads ask for `TOPIC_QUOTE_PRE_FILTER_CAP`; 204-row `son of
    // man` and 269-row `burnt offering` both answer all 40 and refuse.
    expect(TOPIC_QUOTE_PRE_FILTER_CAP).toBeGreaterThan(TOPIC_QUOTE_RARITY_CEILING)
    expect(quoteReadIsComplete(TOPIC_QUOTE_PRE_FILTER_CAP, TOPIC_QUOTE_PRE_FILTER_CAP)).toBe(false)
  })
})
