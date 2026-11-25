import { describe, expect, it } from 'vitest'

import { AUTHOR_NOTES, authorDescription, authorNote, authorSummary } from '@/lib/library/authors'
import { CATALOG, workBlurb, type LibraryAuthor } from '@/lib/library/catalog'

/**
 * The 42 authors the corpus holds at this commit (measured 2026-11-25 with
 * `select distinct author from historical_texts` — 33 before the patristic
 * import added John Cassian, Lactantius, Athenagoras and Cyril of Jerusalem,
 * then 37, 39 when Pseudo-Clement of Rome and Sulpitius Severus followed, and
 * 42 when the early-modern demonology import added Cotton Mather, Heinrich
 * Kramer and King James VI and I). A new import must add a note or fall back
 * honestly; it must never render a silent gap.
 */
const AUTHORS = [
  'Anonymous',
  'Anselm of Canterbury',
  'Athanasius',
  'Athenagoras of Athens',
  'Augustine of Hippo',
  'Barnabas',
  'Basil the Great',
  'Bede',
  'Bernard of Clairvaux',
  'Blaise Pascal',
  'Boethius',
  'Clement of Rome',
  'Cotton Mather',
  'Cyprian of Carthage',
  'Cyril of Jerusalem',
  'Gregory the Great',
  'Heinrich Kramer',
  'Irenaeus of Lyons',
  'Jeremy Taylor',
  'John Bunyan',
  'John Calvin',
  'John Cassian',
  'John Chrysostom',
  'John Henry Newman',
  'John Owen',
  'John Wesley',
  'Jonathan Edwards',
  'Julian of Norwich',
  'Justin Martyr',
  'King James VI and I',
  'Lactantius',
  'Martin Luther',
  'Mathetes',
  'Origen',
  'Pseudo-Clement of Rome',
  'Pseudo-Dionysius the Areopagite',
  'Richard Rolle',
  'Sulpitius Severus',
  'Tertullian',
  'Thomas Aquinas',
  'Thomas à Kempis',
  'William Law',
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

describe('author meta description', () => {
  it('states the counts once, not once per sentence', () => {
    // The fallback summary already carries the counts; the page appended them
    // again, so Thomas à Kempis read "…1 work and 115 readable sections here.
    // 1 work, 115 readable sections, with edition and source named…".
    const description = authorDescription(
      author({ author: 'A New Author', authorSlug: 'a-new-author', eras: ['medieval'], works: 1, sections: 115 }),
    )
    expect(description.match(/1 work/g)?.length).toBe(1)
    expect(description.match(/115 readable sections/g)?.length).toBe(1)
  })

  it('fits the length Google renders, for both a noted and an un-noted author', () => {
    for (const input of [
      author(),
      author({ author: 'A New Author', authorSlug: 'a-new-author', eras: ['medieval'], works: 1, sections: 115 }),
    ]) {
      const description = authorDescription(input)
      expect(description.length, input.author).toBeLessThanOrEqual(165)
      expect(description.endsWith('.'), input.author).toBe(true)
    }
  })

  it('counts the works and sections it can see', () => {
    const description = authorDescription(author({ works: 6, sections: 88 }))
    expect(description).toContain('6 works, 88 readable sections')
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
