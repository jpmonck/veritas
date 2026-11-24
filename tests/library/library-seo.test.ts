import { describe, expect, it } from 'vitest'

import {
  authorCrumb,
  authorJsonLd,
  breadcrumbJsonLd,
  eraCrumb,
  libraryCrumbs,
  sectionJsonLd,
  workCrumb,
  workJsonLd,
} from '@/lib/seo/library'
import { LIBRARY_ROUTES, libraryRoutesForPairs, librarySectionRoutesForRows } from '@/lib/seo/sitemap-sources'
import { siteUrl } from '@/lib/site'

const trinity = {
  author: 'Augustine of Hippo',
  title: 'On the Trinity',
  authorSlug: 'augustine-of-hippo',
  workSlug: 'on-the-trinity',
}

describe('library breadcrumbs', () => {
  it('starts at Home and Library, then the visible crumbs in order', () => {
    const crumbs = libraryCrumbs(eraCrumb('early-church', 'Early Church'), workCrumb(trinity))
    expect(crumbs.map((crumb) => crumb.path)).toEqual([
      '/',
      '/explore',
      '/explore/era/early-church',
      '/scholar/historical-texts/augustine-of-hippo/on-the-trinity',
    ])
  })

  it('emits a schema BreadcrumbList with 1-based positions and absolute URLs', () => {
    const jsonLd = breadcrumbJsonLd(libraryCrumbs(authorCrumb('Augustine of Hippo', 'augustine-of-hippo')))
    expect(jsonLd['@type']).toBe('BreadcrumbList')
    const items = jsonLd.itemListElement as Array<Record<string, unknown>>
    expect(items.map((item) => item.position)).toEqual([1, 2, 3])
    expect(items[2].item).toBe(siteUrl('/scholar/historical-texts/augustine-of-hippo'))
  })
})

describe('work JSON-LD', () => {
  it('names a Book, its author and the library it belongs to', () => {
    const jsonLd = workJsonLd(trinity)
    expect(jsonLd['@type']).toBe('Book')
    expect(jsonLd.name).toBe('On the Trinity')
    expect(jsonLd.inLanguage).toBe('en')
    expect(jsonLd.url).toBe(siteUrl('/scholar/historical-texts/augustine-of-hippo/on-the-trinity'))
    expect((jsonLd.author as Record<string, unknown>).name).toBe('Augustine of Hippo')
    expect((jsonLd.isPartOf as Record<string, unknown>).url).toBe(siteUrl('/explore'))
  })
})

describe('section JSON-LD', () => {
  it('names a Chapter of the work, with its position in the work', () => {
    const jsonLd = sectionJsonLd({
      ...trinity,
      heading: 'Chapter 5',
      position: 7,
      bookNumber: 1,
      chapterNumber: 5,
    })
    expect(jsonLd['@type']).toBe('Chapter')
    expect(jsonLd.position).toBe(7)
    expect(jsonLd.url).toBe(siteUrl('/scholar/historical-texts/augustine-of-hippo/on-the-trinity/1/5'))
    const book = jsonLd.isPartOf as Record<string, unknown>
    expect(book['@type']).toBe('Book')
    expect(book.name).toBe('On the Trinity')
  })

  it('places an article at its own URL, inside its question, part and work', () => {
    const jsonLd = sectionJsonLd({
      author: 'Thomas Aquinas',
      title: 'Summa Theologica',
      authorSlug: 'thomas-aquinas',
      workSlug: 'summa-theologica',
      heading: 'Whether God exists?',
      position: 16,
      bookNumber: 1,
      chapterNumber: 2,
      sectionNumber: 3,
    })
    const base = '/scholar/historical-texts/thomas-aquinas/summa-theologica'

    expect(jsonLd['@type']).toBe('Chapter')
    expect(jsonLd['@id']).toBe(siteUrl(`${base}/1/2/3#article`))
    expect(jsonLd.url).toBe(siteUrl(`${base}/1/2/3`))

    const question = jsonLd.isPartOf as Record<string, unknown>
    expect(question['@type']).toBe('Chapter')
    expect(question.name).toBe('Question 2')
    expect(question.url).toBe(siteUrl(`${base}/1/2`))
    expect(question.position).toBe(2)

    const part = question.isPartOf as Record<string, unknown>
    expect(part['@type']).toBe('Chapter')
    expect(part.name).toBe('Part 1')
    expect(part.url).toBe(siteUrl(`${base}/1/0`))
    expect(part.position).toBe(1)

    const book = part.isPartOf as Record<string, unknown>
    expect(book['@type']).toBe('Book')
    expect(book.name).toBe('Summa Theologica')
    expect(book.url).toBe(siteUrl(base))
  })

  it('keeps a question page at its two-level URL', () => {
    const jsonLd = sectionJsonLd({
      ...trinity,
      heading: 'Question 2',
      position: 2,
      bookNumber: 1,
      chapterNumber: 2,
      sectionNumber: 0,
    })
    expect(jsonLd['@id']).toBe(
      siteUrl('/scholar/historical-texts/augustine-of-hippo/on-the-trinity/1/2#chapter'),
    )
    expect((jsonLd.isPartOf as Record<string, unknown>)['@type']).toBe('Book')
  })
})

describe('author JSON-LD', () => {
  it('names the person at the canonical reader URL without inventing dates', () => {
    const jsonLd = authorJsonLd({
      author: 'John Henry Newman',
      authorSlug: 'john-henry-newman',
      description: 'A nineteenth-century English theologian.',
    })
    const path = '/scholar/historical-texts/john-henry-newman'
    expect(jsonLd['@type']).toBe('Person')
    expect(jsonLd['@id']).toBe(siteUrl(`${path}#person`))
    expect(jsonLd.name).toBe('John Henry Newman')
    expect(jsonLd.url).toBe(siteUrl(path))
    expect(jsonLd.description).toBe('A nineteenth-century English theologian.')
    expect(jsonLd).not.toHaveProperty('birthDate')
    expect(jsonLd).not.toHaveProperty('deathDate')
  })

  it('omits a description when no orientation line exists', () => {
    const jsonLd = authorJsonLd({ author: 'Someone', authorSlug: 'someone' })
    expect(jsonLd).not.toHaveProperty('description')
  })
})

describe('library sitemap routes', () => {
  it('advertises the index, the scholar landing page, the historical-texts listing and every non-empty era shelf', () => {
    expect(LIBRARY_ROUTES.map((route) => route.path)).toEqual([
      '/explore',
      '/scholar',
      '/scholar/historical-texts',
      '/explore/era/early-church',
      '/explore/era/medieval',
      '/explore/era/reformation',
      '/explore/era/modern',
    ])
  })

  it('emits one work URL and one author URL per distinct pair', () => {
    const routes = libraryRoutesForPairs([
      { author: 'Augustine of Hippo', title: 'On the Trinity' },
      { author: 'Augustine of Hippo', title: 'Confessions' },
      { author: 'Anselm of Canterbury', title: 'Proslogion' },
    ])
    expect(routes.map((route) => route.path)).toEqual([
      '/scholar/historical-texts/augustine-of-hippo/on-the-trinity',
      '/scholar/historical-texts/augustine-of-hippo',
      '/scholar/historical-texts/augustine-of-hippo/confessions',
      '/scholar/historical-texts/anselm-of-canterbury/proslogion',
      '/scholar/historical-texts/anselm-of-canterbury',
    ])
    expect(new Set(routes.map((route) => route.path)).size).toBe(routes.length)
  })

  it('dedupes a repeated row and skips an empty slug', () => {
    const routes = libraryRoutesForPairs([
      { author: 'John Calvin', title: 'Institutes of the Christian Religion' },
      { author: 'John Calvin', title: 'Institutes of the Christian Religion' },
      { author: '', title: 'Anonymous' },
      { author: 'Someone', title: '' },
    ])
    expect(routes.map((route) => route.path)).toEqual([
      '/scholar/historical-texts/john-calvin/institutes-of-the-christian-religion',
      '/scholar/historical-texts/john-calvin',
    ])
  })
})

describe('sitemap lastmod is the row\u2019s date, never the render time', () => {
  it('dates a section URL from the row it renders, and takes the newest of a shared URL', () => {
    const routes = librarySectionRoutesForRows([
      {
        author: 'Augustine of Hippo',
        work_title: 'Confessions',
        book_number: 1,
        chapter_number: 1,
        section_number: 0,
        updated_at: '2026-11-20T04:05:06.000Z',
      },
      {
        author: 'Augustine of Hippo',
        work_title: 'Confessions',
        book_number: 1,
        chapter_number: 2,
        section_number: 0,
        updated_at: '2026-11-22T23:59:59.000Z',
      },
    ])
    expect(routes.map((route) => [route.path, route.lastModified])).toEqual([
      ['/scholar/historical-texts/augustine-of-hippo/confessions/1/1', '2026-11-20'],
      ['/scholar/historical-texts/augustine-of-hippo/confessions/1/2', '2026-11-22'],
    ])
  })

  it('omits lastModified when the row carries no usable timestamp', () => {
    const routes = librarySectionRoutesForRows([
      {
        author: 'Thomas Aquinas',
        work_title: 'Summa Theologica',
        book_number: 1,
        chapter_number: 2,
        section_number: 3,
        updated_at: null,
      },
      {
        author: 'Thomas Aquinas',
        work_title: 'Summa Theologica',
        book_number: 1,
        chapter_number: 2,
        section_number: 4,
        updated_at: 'not a timestamp',
      },
    ])
    expect(routes.every((route) => !('lastModified' in route))).toBe(true)
  })

  it('dates a work and its author from the newest row of that work', () => {
    const routes = libraryRoutesForPairs([
      { author: 'John Calvin', title: 'Institutes', updatedAt: '2026-11-01T00:00:00Z' },
      { author: 'John Calvin', title: 'Institutes', updatedAt: '2026-11-19T12:00:00Z' },
      { author: 'John Calvin', title: 'Psalms', updatedAt: '2026-11-05T00:00:00Z' },
    ])
    expect(routes.map((route) => [route.path, route.lastModified])).toEqual([
      ['/scholar/historical-texts/john-calvin/institutes', '2026-11-19'],
      // The author page renders every work by that author, so its date is the
      // newest of all of them, not the first row seen.
      ['/scholar/historical-texts/john-calvin', '2026-11-19'],
      ['/scholar/historical-texts/john-calvin/psalms', '2026-11-05'],
    ])
  })

  it('leaves the field off entirely when no pair carries a date', () => {
    const routes = libraryRoutesForPairs([{ author: 'Anselm', title: 'Proslogion' }])
    expect(routes.every((route) => !('lastModified' in route))).toBe(true)
  })
})

describe('library section sitemap routes', () => {
  const base = '/scholar/historical-texts/thomas-aquinas/summa-theologica'

  it('advertises every printed unit of a work that stores articles', () => {
    const routes = librarySectionRoutesForRows([
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 0, section_number: 0 },
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 0 },
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 3 },
    ])
    expect(routes.map((route) => route.path)).toEqual([
      `${base}/1/0`,
      `${base}/1/2`,
      `${base}/1/2/3`,
    ])
    expect(routes.every((route) => route.changeFrequency === 'yearly')).toBe(true)
  })

  it('leaves a flat work out, because a chunk boundary is not a printed unit', () => {
    const routes = librarySectionRoutesForRows([
      { author: 'Augustine of Hippo', work_title: 'On the Incarnation', book_number: 1, chapter_number: 0, section_number: 0 },
      { author: 'Augustine of Hippo', work_title: 'On the Incarnation', book_number: 2, chapter_number: 0, section_number: 0 },
    ])
    expect(routes).toEqual([])
  })

  it('advertises a two-level work\u2019s book openings and printed chapters', () => {
    const routes = librarySectionRoutesForRows([
      { author: 'Augustine of Hippo', work_title: 'Confessions', book_number: 1, chapter_number: 0, section_number: 0 },
      { author: 'Augustine of Hippo', work_title: 'Confessions', book_number: 1, chapter_number: 1, section_number: 0 },
      { author: 'Augustine of Hippo', work_title: 'Confessions', book_number: 13, chapter_number: 38, section_number: 0 },
    ])
    expect(routes.map((route) => route.path)).toEqual([
      '/scholar/historical-texts/augustine-of-hippo/confessions/1/0',
      '/scholar/historical-texts/augustine-of-hippo/confessions/1/1',
      '/scholar/historical-texts/augustine-of-hippo/confessions/13/38',
    ])
  })

  it('emits one URL per distinct row and skips unusable rows', () => {
    const routes = librarySectionRoutesForRows([
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 3 },
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 3 },
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 4 },
      { author: null, work_title: 'Summa Theologica', book_number: 1, chapter_number: 2, section_number: 5 },
      { author: 'Thomas Aquinas', work_title: 'Summa Theologica', book_number: null, chapter_number: 2, section_number: 6 },
    ])
    expect(routes.map((route) => route.path)).toEqual([`${base}/1/2/3`, `${base}/1/2/4`])
  })
})
