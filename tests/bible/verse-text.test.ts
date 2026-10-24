import { describe, expect, it } from 'vitest'
import {
  canonicalBookKey,
  isPlaceholderVerseText,
  isUsableVerse,
  referenceMatchesCanonical,
  verseText,
} from '@/lib/bible/verse-text'

describe('canonicalBookKey', () => {
  it.each([
    ['John', 'john'],
    ['Jn', 'john'],
    ['JOHN', 'john'],
    ['1 Corinthians', '1 corinthians'],
    ['I Corinthians', '1 corinthians'],
    ['1 Cor.', '1 corinthians'],
    ['II Timothy', '2 timothy'],
    ['Third John', '3 john'],
    ['First Peter', '1 peter'],
    ['Canticles', 'song of solomon'],
    ['Song of Songs', 'song of solomon'],
    ['Psalm', 'psalms'],
    ['Psalms', 'psalms'],
    ['Revelation of John', 'revelation'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(canonicalBookKey(input)).toBe(expected)
  })

  it('leaves an unknown name alone rather than inventing a book', () => {
    expect(canonicalBookKey('Gospel of Thomas')).toBe('gospel of thomas')
  })
})

describe('isPlaceholderVerseText', () => {
  it('rejects the status strings providers return as if they were verses', () => {
    expect(isPlaceholderVerseText('Translation unavailable for John 19:23.')).toBe(true)
    expect(isPlaceholderVerseText('Verse text unavailable')).toBe(true)
    expect(isPlaceholderVerseText('No verse text available for this reference')).toBe(true)
    expect(isPlaceholderVerseText('Unable to retrieve verse text')).toBe(true)
    expect(isPlaceholderVerseText('Verse not found')).toBe(true)
    expect(isPlaceholderVerseText('AI translation not yet available for this passage.')).toBe(true)
    expect(isPlaceholderVerseText('Original text not available.')).toBe(true)
    expect(isPlaceholderVerseText('Original language text not available.')).toBe(true)
    expect(isPlaceholderVerseText('Transliteration not available.')).toBe(true)
    expect(
      isPlaceholderVerseText(
        'Provisional theological rendering of Jonah 2:11: this seed text summarises the passage so downstream tools have something to work with.',
      ),
    ).toBe(true)
    expect(isPlaceholderVerseText('⟪HEBREW source text placeholder for Jonah 2:11⟫')).toBe(true)
    expect(
      isPlaceholderVerseText(
        'Transliteration scaffold for Jonah 2:11 (seeded for downstream tooling).',
      ),
    ).toBe(true)
    expect(isPlaceholderVerseText('   ')).toBe(true)
    expect(isPlaceholderVerseText(undefined)).toBe(false)
  })

  it('does not reject real scripture that happens to mention the words', () => {
    expect(
      isPlaceholderVerseText('The report of the translation unavailable to them spread abroad.'),
    ).toBe(false)
    expect(isPlaceholderVerseText('In the beginning was the Word.')).toBe(false)
  })
})

describe('isUsableVerse', () => {
  it('accepts a provider verse', () => {
    expect(isUsableVerse({ text: 'In the beginning…', version: 'ESV' })).toBe(true)
  })

  it('rejects null, empty, placeholders and the FALLBACK marker', () => {
    expect(isUsableVerse(null)).toBe(false)
    expect(isUsableVerse({ text: '', version: 'ESV' })).toBe(false)
    expect(isUsableVerse({ text: '   ', version: 'ESV' })).toBe(false)
    expect(isUsableVerse({ text: 'Verse text unavailable', version: 'ESV' })).toBe(false)
    expect(isUsableVerse({ text: 'In the beginning…', version: 'fallback' })).toBe(false)
  })
})

describe('verseText', () => {
  it('trims only string text and otherwise returns empty', () => {
    expect(verseText({ text: '  In the beginning  ' })).toBe('In the beginning')
    expect(verseText({ text: 42 })).toBe('')
    expect(verseText(null)).toBe('')
  })
})

describe('referenceMatchesCanonical', () => {
  it('rejects a provider that silently snaps a missing verse to a neighbour', () => {
    // The ESV API resolves John 19:999 to John 19:42 and John 99 to John 21.
    expect(referenceMatchesCanonical('John 19:999', 'John 19:42')).toBe(false)
    expect(referenceMatchesCanonical('John 99', 'John 21')).toBe(false)
  })

  it('accepts an exact verse match', () => {
    expect(referenceMatchesCanonical('John 1:1', 'John 1:1')).toBe(true)
  })

  it('compares the range end as well as the start', () => {
    expect(referenceMatchesCanonical('John 1:1-3', 'John 1:1-3')).toBe(true)
    expect(referenceMatchesCanonical('John 1:1-3', 'John 1:1-4')).toBe(false)
  })

  it('does not accept a chapter request narrowed to one verse', () => {
    expect(referenceMatchesCanonical('John 1', 'John 1:1')).toBe(false)
    expect(referenceMatchesCanonical('John 1', 'John 1')).toBe(true)
  })

  it('allows references it cannot parse, leaving them to the provider', () => {
    expect(referenceMatchesCanonical('the prologue', 'John 1:1')).toBe(true)
    expect(referenceMatchesCanonical('John 1:1', '')).toBe(true)
  })
})
