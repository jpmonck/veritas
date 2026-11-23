import { describe, expect, it } from 'vitest'

import {
  headingPhrase,
  roman,
  sectionCrumbs,
  sectionDescription,
  sectionMetadata,
  sectionStructuredData,
  sectionTitle,
  workDescription,
  workTitle,
  type SectionIdentity,
} from '@/lib/historical/metadata'

/** A real row, described the way `getSection` hands it to the page. */
function row(overrides: Partial<SectionIdentity> & {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  heading: string
}): SectionIdentity {
  return {
    work: {
      title: 'Summa Theologica',
      author: 'Thomas Aquinas',
      authorSlug: 'thomas-aquinas',
      workSlug: 'summa-theologica',
      era: 'medieval',
    },
    authorDates: '1225-1274 AD',
    hasArticles: true,
    isSectioned: true,
    position: 1,
    ...overrides,
  }
}

const summaArticle = row({
  bookNumber: 1,
  chapterNumber: 2,
  sectionNumber: 3,
  heading: 'Whether God exists?',
  position: 16,
})

const summaQuestion = row({
  bookNumber: 1,
  chapterNumber: 2,
  sectionNumber: 0,
  heading: 'THE EXISTENCE OF GOD (THREE ARTICLES)',
  position: 13,
})

const irenaeus = row({
  work: {
    title: 'Against Heresies',
    author: 'Irenaeus of Lyons',
    authorSlug: 'irenaeus-of-lyons',
    workSlug: 'against-heresies',
    era: 'early-church',
  },
  authorDates: 'c. 130-202 AD',
  hasArticles: false,
  isSectioned: true,
  position: 2,
  bookNumber: 1,
  chapterNumber: 1,
  sectionNumber: 0,
  heading:
    'Chapter I.--Absurd ideas of the disciples of Valentinus as to the origin, name, order, and conjugal productions of their fancied Æons, with the passages of Scripture which they adapt to their opinions.',
})

const newman = row({
  work: {
    title: 'Parochial and Plain Sermons, Vol. VII',
    author: 'John Henry Newman',
    authorSlug: 'john-henry-newman',
    workSlug: 'parochial-and-plain-sermons-vol-vii',
    era: 'modern',
  },
  authorDates: '1801-1890 AD',
  hasArticles: false,
  isSectioned: true,
  position: 1,
  bookNumber: 1,
  chapterNumber: 1,
  sectionNumber: 0,
  heading: 'SERMON I. — The Lapse of Time.',
})

const anselm = row({
  work: {
    title: 'Cur Deus Homo',
    author: 'Anselm of Canterbury',
    authorSlug: 'anselm-of-canterbury',
    workSlug: 'cur-deus-homo',
    era: 'medieval',
  },
  authorDates: '1033-1109 AD',
  hasArticles: false,
  isSectioned: true,
  position: 2,
  bookNumber: 1,
  chapterNumber: 1,
  sectionNumber: 0,
  heading: 'Chapter I',
})

const chrysostom = row({
  work: {
    title: 'Homilies on John',
    author: 'John Chrysostom',
    authorSlug: 'john-chrysostom',
    workSlug: 'homilies-on-john',
    era: 'early-church',
  },
  authorDates: 'c. 349-407 AD',
  hasArticles: false,
  isSectioned: true,
  position: 1,
  bookNumber: 1,
  chapterNumber: 1,
  sectionNumber: 0,
  heading: 'Homily I',
})

const cityOfGod = row({
  work: {
    title: 'City of God',
    author: 'Augustine of Hippo',
    authorSlug: 'augustine-of-hippo',
    workSlug: 'city-of-god',
    era: 'early-church',
  },
  authorDates: '354-430 AD',
  hasArticles: false,
  // A flat, chunked work: `book_number` is a chunk ordinal, not a book.
  isSectioned: false,
  position: 2,
  bookNumber: 2,
  chapterNumber: 0,
  sectionNumber: 0,
  heading: 'The propriety of publishing a translation of so choice a specimen of ancient literature',
})

const summaPart = row({
  bookNumber: 1,
  chapterNumber: 0,
  sectionNumber: 0,
  heading: 'FIRST PART (FP: QQ 1-119)',
  position: 1,
})

const trinity = row({
  work: {
    title: 'On the Trinity',
    author: 'Augustine of Hippo',
    authorSlug: 'augustine-of-hippo',
    workSlug: 'on-the-trinity',
    era: 'early-church',
  },
  authorDates: '354-430 AD',
  hasArticles: false,
  isSectioned: true,
  position: 4,
  bookNumber: 1,
  chapterNumber: 2,
  sectionNumber: 0,
  heading:
    'Chapter 2.--In What Manner This Work Proposes to Discourse Concerning the Trinity.',
})

describe('section titles', () => {
  it('leads a Summa article with the printed question and its full position', () => {
    expect(sectionTitle(summaArticle)).toBe(
      'Whether God exists? — Summa Theologica, Part I, Q. 2, Art. 3 — Thomas Aquinas | Veritas',
    )
  })

  it('renders a question heading in title case without changing its words', () => {
    expect(sectionTitle(summaQuestion)).toBe(
      'The Existence of God (Three Articles) — Summa Theologica, Part I, Q. 2 — Thomas Aquinas',
    )
  })

  it('drops a paragraph-length chapter heading and keeps the locator whole', () => {
    expect(sectionTitle(irenaeus)).toBe(
      'Chapter 1 — Against Heresies, Book I — Irenaeus of Lyons | Veritas',
    )
  })

  it('uses a real sermon heading when it is a heading, with book and chapter', () => {
    expect(sectionTitle(newman)).toBe(
      'The Lapse of Time — Parochial and Plain Sermons, Vol. VII, Book I, Chapter 1 — John Henry Newman',
    )
  })

  it('falls back to the locator when the source prints only "Chapter I"', () => {
    expect(sectionTitle(anselm)).toBe('Chapter 1 — Cur Deus Homo, Book I — Anselm of Canterbury | Veritas')
  })

  it('keeps the work\'s own homily vocabulary', () => {
    expect(sectionTitle(chrysostom)).toBe(
      'Homily 1 — Homilies on John, Book I — John Chrysostom | Veritas',
    )
  })

  it('treats a flat chunked work as a part, never as a chapter', () => {
    expect(sectionTitle(cityOfGod)).toBe('Part 2 — City of God — Augustine of Hippo | Veritas')
  })

  it('names a part opening by its part, not by its stored title block', () => {
    expect(sectionTitle(summaPart)).toBe('Part I — Summa Theologica — Thomas Aquinas | Veritas')
  })

  it('drops a heading that would make the title longer than a title should be', () => {
    // 126 characters with the real heading; the locator is used instead.
    expect(sectionTitle(trinity)).toBe('Chapter 2 — On the Trinity, Book I — Augustine of Hippo | Veritas')
  })

  it('never truncates: every title ends on a whole word, never an ellipsis or hyphen', () => {
    for (const input of [summaArticle, summaQuestion, irenaeus, newman, anselm, chrysostom, cityOfGod, summaPart, trinity]) {
      const title = sectionTitle(input)
      expect(title).not.toContain('…')
      expect(title.endsWith('-')).toBe(false)
      expect(title.endsWith(' ')).toBe(false)
      expect(title).toMatch(/\w( \| Veritas)?$/)
    }
  })

  it('keeps the site suffix inside its budget and drops it whole outside it', () => {
    for (const input of [summaArticle, irenaeus, newman, anselm, cityOfGod]) {
      const title = sectionTitle(input)
      if (title.includes('| Veritas')) expect(title.length).toBeLessThanOrEqual(90)
    }
  })

  it('is unique for every real Summa and Irenaeus position', () => {
    const titles = new Set<string>()
    let count = 0
    // Real shape: 5 parts, up to 189 questions, up to 17 articles.
    for (let part = 1; part <= 5; part += 1) {
      for (let question = 0; question <= 189; question += 1) {
        for (let article = 0; article <= 17; article += 1) {
          if (question === 0 && article > 0) continue
          const title = sectionTitle(
            row({ bookNumber: part, chapterNumber: question, sectionNumber: article, heading: '' }),
          )
          titles.add(title)
          count += 1
        }
      }
    }
    for (let book = 1; book <= 5; book += 1) {
      for (let chapter = 0; chapter <= 41; chapter += 1) {
        titles.add(
          sectionTitle(
            row({
              work: {
                title: 'Against Heresies',
                author: 'Irenaeus of Lyons',
                authorSlug: 'irenaeus-of-lyons',
                workSlug: 'against-heresies',
                era: 'early-church',
              },
              hasArticles: false,
              bookNumber: book,
              chapterNumber: chapter,
              sectionNumber: 0,
              heading: '',
            }),
          ),
        )
        count += 1
      }
    }
    expect(titles.size).toBe(count)
  })
})

describe('heading phrase', () => {
  it('strips the printed ordinal and keeps the title', () => {
    expect(headingPhrase('SERMON I. — The Lapse of Time.')).toBe('The Lapse of Time')
  })

  it('returns null for a bare ordinal', () => {
    expect(headingPhrase('Chapter I')).toBeNull()
    expect(headingPhrase('Homily II')).toBeNull()
  })

  it('refuses prose that is too long to be a heading', () => {
    expect(headingPhrase('Chapter V.--This world was not formed by any other beings within the territory which is contained by the Father.')).toBeNull()
  })

  it('title-cases a capitals heading but keeps its structural abbreviations', () => {
    expect(headingPhrase('THE EXISTENCE OF GOD (THREE ARTICLES)')).toBe('The Existence of God (Three Articles)')
    expect(headingPhrase('FIRST PART (FP: QQ 1-119)')).toBe('First Part (FP: QQ 1-119)')
  })
})

describe('section descriptions', () => {
  it('names the page, its position, the work, the author and the era — and no body text', () => {
    const description = sectionDescription(irenaeus)
    expect(description).toContain('Chapter 1 of Book I of Against Heresies')
    expect(description).toContain('Irenaeus of Lyons')
    expect(description).toContain('Early Church')
    expect(description).toContain('source edition and translator where named')
    // The stored body opens "The remarks, therefore, which I made…"; the
    // description must not become a summary of it.
    expect(description).not.toContain('remarks')
  })

  it('leads with the printed question when there is one', () => {
    expect(sectionDescription(summaArticle)).toBe(
      '"Whether God exists?" — Article 3 of Question 2, Part I of Summa Theologica by Thomas Aquinas (Medieval, 1225-1274 AD).',
    )
  })

  it('uses the work\'s own word for a homily', () => {
    expect(sectionDescription(chrysostom)).toContain('Homily 1 of Book I of Homilies on John')
  })

  it('drops an over-long heading from the description rather than cutting it', () => {
    const longQuestion = row({
      bookNumber: 3,
      chapterNumber: 111,
      sectionNumber: 0,
      heading:
        'Whether the ceremonial precepts of the Old Law had a figurative cause in the worship of God.',
    })
    const description = sectionDescription(longQuestion)
    expect(description.length).toBeLessThanOrEqual(165)
    expect(description).not.toContain('Whether the ceremonial precepts')
    expect(description).toContain('Question 111 of Part III')
    expect(description.endsWith('.')).toBe(true)
  })

  it('never cuts a description mid-clause', () => {
    for (const input of [summaArticle, summaQuestion, irenaeus, newman, anselm, chrysostom, cityOfGod, summaPart, trinity]) {
      const description = sectionDescription(input)
      expect(description.length).toBeLessThanOrEqual(165)
      expect(description).not.toContain('…')
      expect(description.endsWith('.')).toBe(true)
    }
  })
})

describe('section breadcrumbs', () => {
  it('includes the real Part and Question above an article', () => {
    const crumbs = sectionCrumbs(summaArticle)
    expect(crumbs.map((crumb) => crumb.name)).toEqual([
      'Home',
      'Library',
      'Thomas Aquinas',
      'Summa Theologica',
      'Part I',
      'Question 2',
      'Whether God exists?',
    ])
    expect(crumbs.map((crumb) => crumb.path)).toEqual([
      '/',
      '/explore',
      '/scholar/historical-texts/thomas-aquinas',
      '/scholar/historical-texts/thomas-aquinas/summa-theologica',
      '/scholar/historical-texts/thomas-aquinas/summa-theologica/1/0',
      '/scholar/historical-texts/thomas-aquinas/summa-theologica/1/2',
      '/scholar/historical-texts/thomas-aquinas/summa-theologica/1/2/3',
    ])
  })

  it('includes only the Part above a question', () => {
    expect(sectionCrumbs(summaQuestion).map((crumb) => crumb.name).slice(4)).toEqual([
      'Part I',
      'THE EXISTENCE OF GOD (THREE ARTICLES)',
    ])
  })

  it('leaves a chaptered work at author → work → chapter when its book prints no opening', () => {
    expect(sectionCrumbs(irenaeus).map((crumb) => crumb.name)).toEqual([
      'Home',
      'Library',
      'Irenaeus of Lyons',
      'Against Heresies',
      'Chapter I.--Absurd ideas of the disciples of Valentinus as to the origin, name, order, and conjugal productions of their fancied Æons, with the passages of Scripture which they adapt to their opinions.',
    ])
  })

  it('names the book between the work and the chapter when its opening row exists', () => {
    const withOpening = {
      ...irenaeus,
      bookSections: [
        { chapterNumber: 0 },
        { chapterNumber: 1 },
        { chapterNumber: 2 },
      ],
    }
    const crumbs = sectionCrumbs(withOpening)
    expect(crumbs.map((crumb) => crumb.name)).toEqual([
      'Home',
      'Library',
      'Irenaeus of Lyons',
      'Against Heresies',
      'Book I',
      'Chapter I.--Absurd ideas of the disciples of Valentinus as to the origin, name, order, and conjugal productions of their fancied Æons, with the passages of Scripture which they adapt to their opinions.',
    ])
    // The Book crumb must be the book opening's own address, which is the only
    // page that level has; a different path would be a crumb no reader can click.
    expect(crumbs[4].path).toBe('/scholar/historical-texts/irenaeus-of-lyons/against-heresies/1/0')
  })

  it('omits the book crumb for a book with no opening row (Imitation of Christ, Book II)', () => {
    const imitation = {
      ...irenaeus,
      work: {
        title: 'The Imitation of Christ',
        author: 'Thomas à Kempis',
        authorSlug: 'thomas-a-kempis',
        workSlug: 'the-imitation-of-christ',
        era: 'medieval',
      },
      bookNumber: 2,
      chapterNumber: 3,
      heading: 'CHAPTER III Of the good, peaceable man',
      // Book II begins at chapter 1 in Benham's translation: `/2/0` 404s.
      bookSections: [{ chapterNumber: 1 }, { chapterNumber: 2 }, { chapterNumber: 3 }],
    }
    expect(sectionCrumbs(imitation).map((crumb) => crumb.name)).toEqual([
      'Home',
      'Library',
      'Thomas à Kempis',
      'The Imitation of Christ',
      'CHAPTER III Of the good, peaceable man',
    ])
  })
})

describe('section structured data', () => {
  it('publishes the improved title as name and headline, at the article URL', () => {
    const jsonLd = sectionStructuredData(summaArticle)
    expect(jsonLd['@type']).toBe('Chapter')
    expect(jsonLd.name).toBe(sectionTitle(summaArticle))
    expect(jsonLd.headline).toBe(sectionTitle(summaArticle))
    expect(jsonLd.alternativeHeadline).toBe('Whether God exists?')
    expect(jsonLd.url).toBe(
      'https://www.veritasapp.au/scholar/historical-texts/thomas-aquinas/summa-theologica/1/2/3',
    )
    const question = jsonLd.isPartOf as Record<string, unknown>
    expect(question.name).toBe('Question 2')
    const part = question.isPartOf as Record<string, unknown>
    expect(part.name).toBe('Part 1')
    expect((part.isPartOf as Record<string, unknown>).name).toBe('Summa Theologica')
  })

  it('keeps a plain chapter at its own URL inside the book', () => {
    const jsonLd = sectionStructuredData(irenaeus)
    expect(jsonLd.url).toBe(
      'https://www.veritasapp.au/scholar/historical-texts/irenaeus-of-lyons/against-heresies/1/1',
    )
    expect((jsonLd.isPartOf as Record<string, unknown>)['@type']).toBe('Book')
  })
})

describe('work titles', () => {
  it('names the work and author, then the site', () => {
    expect(
      workTitle({
        title: 'Summa Theologica',
        author: 'Thomas Aquinas',
        authorSlug: 'thomas-aquinas',
        workSlug: 'summa-theologica',
        era: 'medieval',
      }),
    ).toBe('Summa Theologica — Thomas Aquinas | Veritas')
  })
})

describe('work descriptions', () => {
  const institutes = {
    title: 'Institutes of the Christian Religion',
    author: 'John Calvin',
    authorDates: '1509-1564 AD',
    era: 'reformation',
    shape: '84 sections',
  }

  it('leads with the work, author, dates, era and real shape', () => {
    const description = workDescription(institutes)
    expect(description.startsWith('Read Institutes of the Christian Religion by John Calvin (1509-1564 AD), Reformation: 84 sections')).toBe(true)
    expect(description.endsWith('.')).toBe(true)
  })

  it('drops its closing clauses whole rather than cutting the sentence', () => {
    const description = workDescription(institutes)
    expect(description.length).toBeLessThanOrEqual(165)
    expect(description).not.toContain('…')
    // The dropped clause is the translator one; what remains is still a
    // complete statement about the page.
    expect(description).toContain('with the edition and source named')
    expect(description).not.toContain('translator where the edition states one')
  })

  it('keeps the translator clause when the whole sentence fits', () => {
    const short = workDescription({
      title: 'Proslogion',
      author: 'Anselm of Canterbury',
      authorDates: '1033-1109 AD',
      era: 'medieval',
      shape: '2 sections',
    })
    expect(short).toContain('translator where the edition states one')
    expect(short.length).toBeLessThanOrEqual(165)
  })
})

describe('metadata object', () => {
  it('carries the title, description and canonical for the article', () => {
    const metadata = sectionMetadata(summaArticle)
    expect(metadata.title).toBe(sectionTitle(summaArticle))
    expect(metadata.description).toBe(sectionDescription(summaArticle))
    expect(metadata.alternates?.canonical).toBe(
      '/scholar/historical-texts/thomas-aquinas/summa-theologica/1/2/3',
    )
  })
})

describe('roman numerals', () => {
  it('covers every part and book ordinal the corpus uses', () => {
    expect([1, 2, 4, 5, 9, 13, 15, 40].map(roman)).toEqual([
      'I',
      'II',
      'IV',
      'V',
      'IX',
      'XIII',
      'XV',
      'XL',
    ])
  })
})
