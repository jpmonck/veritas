import { describe, expect, it } from 'vitest'

import {
  chapterHeading,
  cleanHeadingText,
  cleanLeadText,
  isBareOrdinalLine,
  isTitleLine,
  MAX_DISPLAY_HEADING,
  openingCaption,
  openingHeading,
  openingKinds,
  openingLabel,
  titleCaseHeading,
} from '@/lib/library/headings'

describe('titleCaseHeading', () => {
  it('leaves a mixed-case heading alone', () => {
    expect(titleCaseHeading('Of the burial of the dead')).toBe('Of the burial of the dead')
  })

  it('title-cases a capitals heading and keeps small words lowercase', () => {
    expect(titleCaseHeading('OF THE CAUSE THAT PROVOKES ANGER')).toBe(
      'Of the Cause That Provokes Anger',
    )
  })

  it('keeps numerals, roman numerals and initialisms', () => {
    expect(titleCaseHeading('BOOK XVIII OF THE CITY OF GOD')).toBe('Book XVIII of the City of God')
    expect(titleCaseHeading('THE NPNF SERIES')).toBe('The NPNF Series')
  })
})

describe('cleanHeadingText', () => {
  it('removes a trailing CCEL footnote anchor', () => {
    expect(cleanHeadingText('CHAPTER 15 [436]')).toBe('Chapter 15')
  })

  it('removes emphasis underscores and the printed ordinal', () => {
    expect(cleanHeadingText('12. _Of the burial of the dead._[56]')).toBe(
      'Of the burial of the dead.',
    )
  })

  it('leaves a mixed-case heading in its printed case', () => {
    expect(cleanHeadingText('Chapter XI.')).toBe('Chapter XI.')
  })

  it('promotes The Cloud of Unknowing rubric to the chapter title', () => {
    expect(
      cleanHeadingText(
        'HERE BEGINNETH THE FIRST CHAPTER\nOf four degrees of Christian men’s living',
      ),
    ).toBe('Of four degrees of Christian men’s living')
  })

  it('collapses a doubled full stop', () => {
    expect(cleanHeadingText('Of the Sacraments..')).toBe('Of the Sacraments.')
  })

  it('returns an empty string for a line that is only an anchor', () => {
    expect(cleanHeadingText('[1]')).toBe('')
  })

  it('never changes the words of a mixed-case heading', () => {
    const heading = 'The Epistle Dedicatory to the Right Honourable Henry Earl of Richmond'
    expect(cleanHeadingText(heading)).toBe(heading)
  })
})

describe('cleanLeadText', () => {
  it('keeps the words and the case, removing the anchor only', () => {
    expect(cleanLeadText('  On the  manner  of prayer [12] ')).toBe('On the manner of prayer')
  })
})

describe('isBareOrdinalLine', () => {
  it.each(['CHAPTER 15', 'Chapter 15.', 'PSALM 71', 'Pensée 1', 'Homily XI', '12.', 'XI.'])(
    'accepts %s',
    (line) => expect(isBareOrdinalLine(line)).toBe(true),
  )

  it.each(['Chapter 15. Of the Law', 'The first sermon', 'Pensée 1 — Of vanity'])(
    'rejects %s',
    (line) => expect(isBareOrdinalLine(line)).toBe(false),
  )
})

describe('isTitleLine', () => {
  it('accepts a short printed title', () => {
    expect(isTitleLine('Of the Four Degrees of Christian Living')).toBe(true)
  })

  it('rejects a sentence that ends in a full stop with lowercase words', () => {
    expect(isTitleLine('This is a complete sentence about the law.')).toBe(false)
  })

  it('accepts a capitals line ending in a full stop', () => {
    expect(isTitleLine('SHOWING WHAT ARE NO CERTAIN SIGNS.')).toBe(true)
  })

  it('rejects a verse reference and a bare ordinal', () => {
    expect(isTitleLine('John 1:1-5')).toBe(false)
    expect(isTitleLine('CHAPTER 15')).toBe(false)
  })
})

describe('chapterHeading', () => {
  it('splits the NPNF argument into heading and lead', () => {
    expect(
      chapterHeading(['Chapter XI.--On Counter Promises.', 'But the law is good.'], 'Chapter 11'),
    ).toEqual({
      heading: 'Chapter XI',
      lead: 'On Counter Promises.',
      body: ['But the law is good.'],
    })
  })

  it('splits the NPNF argument when the book ordinal leads the same line', () => {
    expect(chapterHeading(['Book I. Chapter I.--On God.', 'Body.'], 'Chapter 1')).toEqual({
      heading: 'Chapter I',
      lead: 'On God.',
      body: ['Body.'],
    })
  })

  it('keeps a translator note as the lead rather than in the heading', () => {
    const result = chapterHeading(
      ['OF THE MARKS OF THE CHURCH (FOUR ARTICLES) [*There is no further mention of them]', 'Body.'],
      'Question 1',
    )
    expect(result.heading).toBe('Of the Marks of the Church (Four Articles)')
    expect(result.lead).toBe('[*There is no further mention of them]')
    expect(result.body).toEqual(['Body.'])
  })

  it('promotes the title on the line after a bare ordinal', () => {
    expect(chapterHeading(['Sermon 1', 'The First Sermon', 'Text.'], 'Sermon 1')).toEqual({
      heading: 'The First Sermon',
      lead: null,
      body: ['Text.'],
    })
  })

  it('falls back to the label when the ordinal stands alone', () => {
    expect(chapterHeading(['CHAPTER 15', 'Body.'], 'Chapter 15')).toEqual({
      heading: 'Chapter 15',
      lead: null,
      body: ['Body.'],
    })
  })

  it('presents a paragraph-length first line as the lead, never as the h1', () => {
    const long =
      'This chapter treats of the whole law of God, and of the many reasons why it was given, and of the office of the law in the life of the believer.'
    const result = chapterHeading([long, 'Body.'], 'Chapter 12')
    expect(result.heading).toBe('Chapter 12')
    expect(result.lead).toBe(long)
    expect(result.body).toEqual(['Body.'])
  })

  it('keeps a promoted subtitle that runs past the heading limit as the lead', () => {
    const quoted =
      '"God is endless, sovereign Truth,--Wisdom,--Love, not-made; and man\'s Soul is a creature in God which hath the same properties made"'
    expect(chapterHeading(['CHAPTER XLIV', quoted, 'God showed in all the Revelations'], 'Chapter 44')).toEqual({
      heading: 'Chapter 44',
      lead: quoted,
      body: ['God showed in all the Revelations'],
    })
  })

  it('keeps a one-paragraph row intact behind the label', () => {
    const only = 'CHAPTER 1'
    expect(chapterHeading([only], 'Chapter 1')).toEqual({
      heading: 'Chapter 1',
      lead: null,
      body: [],
    })
  })

  it('returns the label for an empty row', () => {
    expect(chapterHeading([], 'Chapter 1')).toEqual({ heading: 'Chapter 1', lead: null, body: [] })
  })
})

describe('openingHeading', () => {
  it('promotes a printed subtitle after the ordinal', () => {
    expect(openingHeading(['BOOK FIRST.', 'THOUGHTS ON MIND AND ON STYLE.'], 'Book 1')).toEqual({
      heading: 'Thoughts on Mind and on Style.',
      lead: null,
      body: [],
    })
  })

  it('names the part when the first line is its printed block', () => {
    expect(openingHeading(['FIRST PART (FP: QQ 1-119)'], 'Part 1')).toEqual({
      heading: 'First Part (FP: QQ 1-119)',
      lead: null,
      body: [],
    })
  })

  it('falls back to the label when the first line is a whole paragraph', () => {
    const long =
      'The first book of this treatise handles the question of whether the will of man is free, and it begins by stating the several opinions of the schools.'
    const result = openingHeading([long], 'Book 1')
    expect(result.heading).toBe('Book 1')
    expect(result.body).toEqual([long])
  })

  it('never prints a heading longer than the maximum', () => {
    const result = openingHeading(['x'.repeat(MAX_DISPLAY_HEADING + 1)], 'Book 1')
    expect(result.heading).toBe('Book 1')
  })
})

describe('openingKinds', () => {
  it('reads a title page from a split title and a translation credit', () => {
    expect(
      openingKinds({
        workTitle: 'Commentary on Romans',
        author: 'John Calvin',
        paragraphs: ["A TRANSLATION OF CALVIN'S VERSION OF", 'THE EPISTLE TO THE ROMANS.'],
      }),
    ).toEqual(['title-page'])
  })

  it('reads an italic translation credit below the title block', () => {
    expect(
      openingKinds({
        workTitle: 'City of God',
        author: 'Augustine of Hippo',
        paragraphs: [
          'BOOK FIRST.',
          'THE WORKS',
          'OF',
          'AURELIUS AUGUSTINE,',
          'BISHOP OF HIPPO.',
          '_A NEW TRANSLATION._',
          '=Edited by the=',
          'REV. MARCUS DODS, M.A.',
        ],
      }),
    ).toEqual(['title-page'])
  })

  it('reads a title page whose title line prints the whole work title', () => {
    expect(
      openingKinds({
        workTitle: 'The Death of Death in the Death of Christ',
        author: 'John Owen',
        paragraphs: [
          'Salus electorum, sanguis Jesu; or, the death of death in the death of Christ',
        ],
      }),
    ).toEqual(['title-page'])
  })

  it('does not read a sentence-case subtitle that names one word of the title', () => {
    expect(
      openingKinds({
        workTitle: 'Religious Affections',
        author: 'Jonathan Edwards',
        paragraphs: ['PART I.', 'Concerning the nature of the affections.'],
      }),
    ).toEqual([])
  })

  it('reads a translator preface from the rubric above the body', () => {
    const kinds = openingKinds({
      workTitle: 'Commentary on the Gospel According to John',
      author: 'John Calvin',
      paragraphs: [
        'COMMENTARY ON THE GOSPEL ACCORDING TO JOHN',
        'BY JOHN CALVIN',
        'A NEW TRANSLATION, FROM THE ORIGINAL LATIN,',
        'BY THE REV. WILLIAM PRINGLE',
        'VOLUME FIRST',
        'CHRISTIAN CLASSICS ETHEREAL LIBRARY',
        '[1]http://www.ccel.org',
        "THE TRANSLATOR'S PREFACE",
        'Commentaries on the Gospel according to John are numerous.',
      ],
    })
    expect(kinds).toEqual(['title-page', 'preface'])
  })

  it('reads a dedication', () => {
    expect(
      openingKinds({
        workTitle: 'The Imitation of Christ',
        author: 'Thomas à Kempis',
        paragraphs: ['THE EPISTLE DEDICATORY', 'To the right honourable Henry Earl of Richmond.'],
      }),
    ).toContain('dedication')
  })

  it('does not mistake a preface body sentence for a rubric', () => {
    const kinds = openingKinds({
      workTitle: 'On First Principles',
      author: 'Origen',
      paragraphs: [
        'PREFACE.',
        'This preface will explain to the reader the purpose of the work and the method followed in it, which is to state the apostolic teaching plainly.',
      ],
    })
    // The first line is the rubric; the body sentence is long and cannot add a kind.
    expect(kinds).toEqual(['preface'])
  })

  it('returns no kinds for an ordinary numbered opening', () => {
    expect(
      openingKinds({
        workTitle: 'Religious Affections',
        author: 'Jonathan Edwards',
        paragraphs: ['PART I.', 'Concerning the nature of the affections.'],
      }),
    ).toEqual([])
  })
})

describe('openingCaption', () => {
  it('names one kind', () => {
    expect(openingCaption(['title-page'])).toBe('Title page')
    expect(openingCaption(['preface'])).toBe('Preface')
  })

  it('joins several kinds in printed order', () => {
    expect(openingCaption(['preface', 'title-page'])).toBe('Title page, preface')
    expect(openingCaption(['title-page', 'dedication', 'address'])).toBe(
      'Title page, dedication and address',
    )
  })

  it('returns null for no kinds', () => {
    expect(openingCaption([])).toBeNull()
  })
})

describe('openingLabel', () => {
  it('names a title page Front Matter', () => {
    expect(openingLabel(['title-page', 'preface'], 'Book 1 — Introduction')).toBe('Front Matter')
  })

  it('names a printed rubric when there is no title page', () => {
    expect(openingLabel(['preface'], 'Book 1 — Introduction')).toBe('Preface')
    expect(openingLabel(['preface', 'dedication'], 'Book 1 — Introduction')).toBe(
      'Preface and Dedication',
    )
  })

  it('keeps the fallback when nothing is printed', () => {
    expect(openingLabel([], "Calvin's Version")).toBe("Calvin's Version")
  })
})
