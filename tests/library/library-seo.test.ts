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
import { LIBRARY_ROUTES, libraryRoutesForPairs } from '@/lib/seo/sitemap-sources'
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
  it('advertises the index and every non-empty era shelf', () => {
    expect(LIBRARY_ROUTES.map((route) => route.path)).toEqual([
      '/explore',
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
