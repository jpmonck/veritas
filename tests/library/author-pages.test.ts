import { describe, expect, it } from 'vitest'

import { AUTHOR_NOTES, authorNote, authorSummary } from '@/lib/library/authors'
import { CATALOG, workBlurb, type LibraryAuthor } from '@/lib/library/catalog'

/**
 * The 19 authors the corpus holds at this commit (measured 2026-11-23 with
 * `select distinct author from historical_texts where import_key is not null`).
 * A new import must add a note or fall back honestly; it must never render a
 * silent gap.
 */
const AUTHORS = [
  'Anselm of Canterbury',
  'Athanasius',
  'Augustine of Hippo',
  'Barnabas',
  'Basil the Great',
  'Bernard of Clairvaux',
  'Boethius',
  'Clement of Rome',
  'Gregory the Great',
  'Irenaeus of Lyons',
  'John Bunyan',
  'John Calvin',
  'John Chrysostom',
  'John Henry Newman',
  'Jonathan Edwards',
  'Justin Martyr',
  'Martin Luther',
  'Mathetes',
  'Thomas Aquinas',
] as const

const author = (overrides: Partial<LibraryAuthor> = {}): LibraryAuthor => ({
  author: 'John Henry Newman',
  authorSlug: 'john-henry-newman',
  authorDates: '1801-1890 AD',
  eras: ['modern'],
  works: 6,
  sections: 88,
  ...overrides,
})

describe('author orientation copy', () => {
  it('has a note for every author measured in the corpus', () => {
    for (const name of AUTHORS) {
      expect(authorNote(name), name).toBeTruthy()
    }
    expect(Object.keys(AUTHOR_NOTES)).toHaveLength(AUTHORS.length)
  })

  it('keeps every note to one line of readable length', () => {
    for (const [name, note] of Object.entries(AUTHOR_NOTES)) {
      expect(note.trim(), name).not.toBe('')
      expect(note.length, name).toBeLessThan(220)
    }
  })

  it('falls back honestly for an author the map has not seen', () => {
    const summary = authorSummary(
      author({ author: 'A New Author', authorSlug: 'a-new-author', eras: ['early-church'], works: 2, sections: 12 }),
    )
    expect(summary).toContain('Early Church')
    expect(summary).toContain('2 works')
    expect(summary).toContain('12 readable sections')
  })

  it('uses the written note when one exists', () => {
    expect(authorSummary(author())).toBe(AUTHOR_NOTES['John Henry Newman'])
  })
})

describe('work orientation copy', () => {
  it('gives every catalogued work a specific line, not the generic fallback', () => {
    for (const entry of CATALOG) {
      const blurb = workBlurb(entry.author, entry.title)
      expect(blurb, `${entry.author} / ${entry.title}`).not.toContain('public-domain edition')
      expect(blurb.length, `${entry.author} / ${entry.title}`).toBeLessThan(220)
    }
  })
})
