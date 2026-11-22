import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG } from '@/scripts/lib/ccel/catalog'
import { buildRows } from '@/scripts/lib/ccel/importer'
import { parseVolume } from '@/scripts/lib/ccel/parse'
import { extractSections, romanToInt } from '@/scripts/lib/ccel/sections'
import { ParseError, type ParsedVolume, type WorkDefinition } from '@/scripts/lib/ccel/types'

const BODY = 'The text of this section is long enough to be readable. '.repeat(6)

function catalogWork(title: string): WorkDefinition {
  const work = CCEL_CATALOG.find((entry) => entry.title === title)
  if (!work) throw new Error(`catalog has no work titled "${title}"`)
  const source = work.sources.find((entry) => entry.sections)
  if (!source) throw new Error(`catalog work "${title}" has no sectioned source`)
  // Keep the fixture short; the real floor is exercised by the live import.
  return { ...work, minExpectedChars: 100, sources: [source] }
}

/** The extractors only need a heading followed by a blank line and a body. */
function section(heading: string, body = BODY): string {
  return `${heading}\n\n${body}\n`
}

const ROMAN_1_TO_26 = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII',
  'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV',
  'XXV', 'XXVI',
]

const ROMAN_1_TO_15 = ROMAN_1_TO_26.slice(0, 15)

const ROMAN_1_TO_88 = (() => {
  const values: Array<[number, string]> = [
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  const out: string[] = []
  for (let n = 1; n <= 88; n++) {
    let remaining = n
    let text = ''
    for (const [amount, glyph] of values) {
      while (remaining >= amount) {
        text += glyph
        remaining -= amount
      }
    }
    out.push(text)
  }
  return out
})()

function trinityVolume(): string {
  const parts = [
    'ON THE HOLY TRINITY; DOCTRINAL TREATISES; MORAL TREATISES',
    'fifteen books of Aurelius Augustinus,',
    '',
  ]
  for (const roman of ROMAN_1_TO_15) {
    parts.push(`Book ${roman}.`, '', `Argument for book ${roman}.`, '', section('Chapter 1.--The opening chapter.'))
  }
  parts.push('The Enchiridion,', '', 'A different work follows and must never be stored here.', '')
  return parts.join('\n')
}

function chrysostomVolume(): string {
  const parts = ['homilies of St. John Chrysostom,', '']
  for (const roman of ROMAN_1_TO_88) {
    parts.push(section(`Homily ${roman}.`))
  }
  parts.push('the homilies of St. john Chrysostom', '', section('Homily I.', 'A Hebrews homily must not be stored under John.'))
  return parts.join('\n')
}

function proslogionVolume(): string {
  const parts = ["ANSELM'S PROSLOGIUM", '']
  parts.push(section('PREFACE.'))
  for (const roman of ROMAN_1_TO_26) {
    parts.push(section(`CHAPTER ${roman}.`))
  }
  parts.push("ANSELM'S MONOLOGIUM", '', section('CHAPTER I.', 'A Monologium chapter must never be stored here.'))
  return parts.join('\n')
}

function sinnersVolume(): string {
  return [
    'Sinners in the Hands of an Angry God',
    '',
    'Jonathan Edwards (1703-1758)',
    '',
    'Enfield, Connecticut',
    'July 8, 1741',
    '',
    'Their foot shall slide in due time. Deuteronomy 32:35',
    '',
    BODY,
    '',
    'Application',
    '',
    BODY,
    '',
    'A Divine and Supernatural Light,',
    '',
    'A different sermon follows and must never be stored here.',
    '',
  ].join('\n')
}

function romansUpTo(max: number): string[] {
  const table: Array<[number, string]> = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  const out: string[] = []
  for (let n = 1; n <= max; n++) {
    let remaining = n
    let text = ''
    for (const [amount, glyph] of table) {
      while (remaining >= amount) {
        text += glyph
        remaining -= amount
      }
    }
    out.push(text)
  }
  return out
}

const ROMAN_1_TO_124 = romansUpTo(124)

function tractatesVolume(): string {
  const parts = [
    'St. AUGUSTIN:',
    '',
    'lectures or tractates',
    '',
    'on the',
    '',
    'gospel according to st. John.',
    '',
    '------------------------',
    '',
  ]
  for (const roman of ROMAN_1_TO_124) parts.push(section(`Tractate ${roman}.`))
  parts.push(
    'St. AUGUSTIN:',
    '',
    'ten homilies',
    '',
    'on',
    '',
    'the first epistle of John.',
    '',
    section('The Prologue.', 'must never be stored here'),
  )
  return parts.join('\n')
}

function firstJohnVolume(): string {
  const parts = [
    'ten homilies',
    '',
    'on the epistle of john',
    '',
    'to the parthians. [1988]',
    '',
    '------------------------',
    '',
    section('The Prologue.'),
  ]
  for (const roman of romansUpTo(10)) parts.push(section(`Homily ${roman}.`))
  parts.push(
    'St. AUGUSTIN:',
    '',
    'two books',
    '',
    'of',
    '',
    'soliloquies.',
    '',
    section('Book I.', 'must never be stored here'),
  )
  return parts.join('\n')
}

function basilVolume(): string {
  const parts = [
    'THE BOOK OF SAINT BASIL ON THE SPIRIT.',
    '',
    'DE SPIRITU SANCTO.',
    '',
    '------------------------',
    '',
    section('Preface.'),
  ]
  for (const roman of romansUpTo(30)) parts.push(section(`Chapter ${roman}.`))
  parts.push(
    'Introduction to the Hexæmeron.',
    '',
    section('Homily I.', 'Hexæmeron homily must never be stored here'),
  )
  return parts.join('\n')
}

function pastoralVolume(): string {
  const parts = [
    'The Book of Pastoral Rule',
    '',
    'of',
    '',
    'Saint Gregory the Great,',
    '',
    'Roman Pontiff,',
    '',
    '------------------------',
    '',
    section('Part I.'),
  ]
  for (const roman of romansUpTo(11)) parts.push(section(`Chapter ${roman}.`))
  // Part II is printed as a subtitle with no introduction, like the source.
  parts.push('Part II.', '', 'Of the Life of the Pastor.', '')
  for (const roman of romansUpTo(11)) parts.push(section(`Chapter ${roman}.`))
  parts.push(section('Part III.'))
  for (const roman of romansUpTo(40)) parts.push(section(`Chapter ${roman}.`))
  parts.push(section('Part IV.'), 'Register of the Epistles of Saint Gregory the Great.', '', section('Book I.', 'must never be stored here'))
  return parts.join('\n')
}

function consolationVolume(): string {
  const parts = [
    'The Consolation of Philosophy',
    '',
    'BOETHIUS',
    '',
    'Translated by W. V. Cooper',
    '',
    'J. M. Dent and Company London',
    '',
    '1902',
    '',
    '------------------------',
    '',
  ]
  for (const roman of romansUpTo(5)) parts.push(section(`BOOK ${roman}`))
  parts.push('Indexes', '', 'Index of Scripture References', '', 'Psalms', '')
  return parts.join('\n')
}

function lovingGodVolume(): string {
  const parts = ['ON LOVING GOD', '', 'by St. Bernard of Clairvaux', '', 'DEDICATION', '', BODY, '']
  for (const roman of romansUpTo(15)) parts.push(section(`Chapter ${roman}.`))
  parts.push('Indexes', '', 'Index of Scripture References', '')
  return parts.join('\n')
}

function curDeusHomoVolume(): string {
  const parts = ["ANSELM'S CUR DEUS HOMO.", '', 'PREFACE.', '', BODY, '', 'BOOK FIRST.', '']
  for (const roman of romansUpTo(25)) parts.push(section(`CHAPTER ${roman}.`))
  parts.push('', 'BOOK SECOND.', '')
  for (const roman of romansUpTo(17)) parts.push(section(`CHAPTER ${roman}.`))
  parts.push(section('CHAPTER XVIII (a). [11]'), section('CHAPTER XVIII (b.)'))
  for (const roman of ['XIX', 'XX', 'XXI', 'XXII']) parts.push(section(`CHAPTER ${roman}.`))
  parts.push('', 'Indexes', '', 'Index of Scripture References', '')
  return parts.join('\n')
}

function monologiumVolume(): string {
  const parts = ["ANSELM'S MONOLOGIUM", '', section('PREFACE.')]
  for (const roman of romansUpTo(79)) parts.push(section(`CHAPTER ${roman}.`))
  parts.push(
    'APPENDIX.',
    '',
    section('IN BEHALF OF THE FOOL.', 'Gaunilon must never be stored under the Monologium'),
  )
  return parts.join('\n')
}

function boethiusTrinityVolume(): string {
  const parts = [
    'The Trinity is One God Not Three Gods',
    '',
    'I HAVE long pondered this problem with such mind as I have.',
    '',
    BODY,
    '',
  ]
  for (const roman of romansUpTo(6)) parts.push(section(`${roman}.`))
  parts.push('Indexes', '', 'Index of Latin Words and Phrases', '', BODY)
  return parts.join('\n')
}

function clementVolume(): string {
  const parts = [
    'Introductory Note to the First Epistle of Clement',
    '',
    'Editorial matter that belongs to the volume, not the epistle.',
    '',
    'The First Epistle of Clement to the Corinthians [2]',
    '',
  ]
  for (const roman of romansUpTo(59)) parts.push(section(`Chapter ${roman}.--A chapter summary.`))
  parts.push('Mathetes', '', 'Introductory Note to the Epistle of Mathetes to Diognetus', '', BODY, '')
  return parts.join('\n')
}

function diognetusVolume(): string {
  const parts = [
    'Introductory Note to the Epistle of Mathetes to Diognetus',
    '',
    'Editorial matter that belongs to the volume, not the epistle.',
    '',
    'The Epistle of Mathetes to Diognetus',
    '',
  ]
  for (const roman of romansUpTo(12)) parts.push(section(`Chapter ${roman}.--A chapter summary.`))
  parts.push('Polycarp', '', 'Introductory Note to the Epistle of Polycarp to the Philippians', '', BODY, '')
  return parts.join('\n')
}

function barnabasVolume(): string {
  const parts = [
    'Introductory Note to the Epistle of Barnabas',
    '',
    'Editorial matter that belongs to the volume, not the epistle.',
    '',
    'The Epistle of Barnabas [1444]',
    '',
  ]
  for (const roman of romansUpTo(21)) parts.push(section(`Chapter ${roman}.--A chapter summary.`))
  parts.push('Papias', '', 'Introductory Note to the Fragments of Papias', '', BODY, '')
  return parts.join('\n')
}

/** The volume prints a navigation breadcrumb for the NEXT work before its title. */
function navBlock(slug: string, titleLines: string[]): string {
  return [
    '     __________________________________________________________________',
    '',
    `   justin_martyr ${slug} anf01 justin_martyr-${slug} ${titleLines[0]}`,
    ...titleLines.slice(1),
    '     __________________________________________________________________',
    '',
  ].join('\n')
}

function justinVolume(): string {
  const parts = [
    'Introductory Note to Justin Martyr',
    '',
    'Editorial matter that belongs to the volume, not the apology.',
    '',
    'The First Apology of Justin',
    '',
  ]
  for (const roman of romansUpTo(68)) parts.push(section(`Chapter ${roman}.--An apology chapter.`))
  parts.push(navBlock('second_apology', [
    'Second Apology http://www.ccel.org/ccel/schaff/anf01.viii.iii.html',
  ]))
  parts.push('The Second Apology of Justin for the Christians Addressed to the Roman Senate', '')
  for (const roman of romansUpTo(15)) parts.push(section(`Chapter ${roman}.--A shorter chapter.`))
  parts.push(navBlock('dialog_with_trypho', [
    'Dialog_with_Trypho http://www.ccel.org/ccel/schaff/anf01.viii.iv.html',
  ]))
  parts.push('Dialogue of Justin, Philosopher and Martyr, with Trypho, a Jew', '')
  for (const roman of romansUpTo(142)) parts.push(section(`Chapter ${roman}.--A dialogue chapter.`))
  parts.push('The Discourse to the Greeks', '', section('Chapter I.--Justin justifies his departure.', 'must never be stored here'))
  return parts.join('\n')
}

function irenaeusVolume(): string {
  const books: Array<[number, string]> = [
    [31, 'I'], [35, 'II'], [25, 'III'], [41, 'IV'], [36, 'V'],
  ]
  const romans = romansUpTo(41)
  const parts = ['Introductory Note to Irenaeus', '', 'Editorial matter that belongs to the volume.', '']
  books.forEach(([chapters, roman], index) => {
    const next = books[index + 1]
    if (index > 0) {
      // A three-line breadcrumb whose middle line is exactly the next book's
      // title, which is the trap this extractor has to skip.
      parts.push(
        '     __________________________________________________________________',
        '',
        `   irenaeus against_heresies_${roman.toLowerCase()} anf01 irenaeus-against_heresies_${roman.toLowerCase()}`,
        `Against Heresies: Book ${roman}`,
        '   http://www.ccel.org/ccel/schaff/anf01.ix.ii.html',
        '     __________________________________________________________________',
        '',
      )
    } else {
      parts.push('')
    }
    parts.push(`Against Heresies: Book ${roman}`, '', section('Preface.'))
    for (let n = 1; n <= chapters; n++) {
      // Book III prints three headings with one hyphen instead of ".--"
      // ("Chapter VI--", "Chapter XI--", "Chapter XIII--"), which is exactly the
      // inconsistency the extractor must tolerate without losing a chapter.
      const dash = roman === 'III' && (n === 6 || n === 11 || n === 13) ? '--' : '.--'
      parts.push(section(`Chapter ${romans[n - 1]}${dash}A chapter summary.`))
    }
    void next
  })
  parts.push('Fragments from the Lost Writings of Irenæus', '', section('I.', 'must never be stored here'))
  return parts.join('\n')
}

describe('romanToInt', () => {
  it('accepts canonical numerals and rejects lookalikes', () => {
    expect(romanToInt('I')).toBe(1)
    expect(romanToInt('iv')).toBe(4)
    expect(romanToInt('XXXVIII')).toBe(38)
    expect(romanToInt('LXXXVIII')).toBe(88)
    expect(() => romanToInt('IIII')).toThrow(/canonical/)
    expect(() => romanToInt('VX')).toThrow(/canonical/)
  })
})

describe('section extractors: clean boundaries', () => {
  it('splits all 15 books of On the Trinity, one argument and chapter each', () => {
    const extraction = extractSections('npnf103-trinity', trinityVolume())
    expect(extraction.sections).toHaveLength(30)
    expect(extraction.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'Book I: Argument' })
    expect(extraction.sections[1]).toMatchObject({ bookNumber: 1, chapterNumber: 1 })
    expect(extraction.sections.at(-1)).toMatchObject({ bookNumber: 15, chapterNumber: 1 })
    // The next work is never part of the slice.
    expect(extraction.sections.some((s) => s.text.includes('A different work follows'))).toBe(false)
  })

  it('splits 88 homilies on John and stops before the Hebrews homilies', () => {
    const extraction = extractSections('npnf114-john', chrysostomVolume())
    expect(extraction.sections).toHaveLength(88)
    expect(extraction.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Homily I' })
    expect(extraction.sections.at(-1)).toMatchObject({ chapterNumber: 88, heading: 'Homily LXXXVIII' })
    expect(extraction.sections.some((s) => s.text.includes('must not be stored under John'))).toBe(false)
  })

  it('splits the Proslogion preface and 26 chapters, stopping before the Monologium', () => {
    const extraction = extractSections('anselm-proslogion', proslogionVolume())
    expect(extraction.sections).toHaveLength(27)
    expect(extraction.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'Preface' })
    expect(extraction.sections.at(-1)).toMatchObject({ chapterNumber: 26, heading: 'Chapter XXVI' })
    expect(extraction.sections.some((s) => s.text.includes('must never be stored here'))).toBe(false)
  })

  it('splits the sermon at its own Application and stops at the next sermon', () => {
    const extraction = extractSections('edwards-sinners', sinnersVolume())
    expect(extraction.sections).toHaveLength(2)
    expect(extraction.sections[0].heading).toBe('Sinners in the Hands of an Angry God')
    expect(extraction.sections[0].text).toContain('Enfield, Connecticut')
    expect(extraction.sections[1].heading).toBe('Application')
    expect(extraction.sections.some((s) => s.text.includes('must never be stored here'))).toBe(false)
  })

  it('fails closed when an anchor is missing', () => {
    expect(() => extractSections('anselm-proslogion', 'THE MONOLOGIUM ONLY\n\nbody')).toThrow(ParseError)
    try {
      extractSections('anselm-proslogion', 'THE MONOLOGIUM ONLY\n\nbody')
    } catch (error) {
      expect((error as ParseError).code).toBe('section_extraction_failed')
    }
  })

  it('rejects a volume with fewer sections than the source must contain', () => {
    const truncated = ["ANSELM'S PROSLOGIUM", '', section('PREFACE.'), section('CHAPTER I.'), "ANSELM'S MONOLOGIUM", ''].join(
      '\n',
    )
    expect(() => extractSections('anselm-proslogion', truncated)).toThrow(/expected 26 chapters/)
  })
})

describe('section extractors: 2026-11-22 library expansion', () => {
  it('splits all 124 Tractates on John and stops at the next work', () => {
    const extracted = extractSections('npnf107-tractates', tractatesVolume())
    expect(extracted.sections).toHaveLength(124)
    expect(extracted.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 1, heading: 'Tractate I' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 124, heading: 'Tractate CXXIV' })
    expect(extracted.sections.some((section) => section.text.includes('must never be stored here'))).toBe(false)
  })

  it('splits the Prologue and ten homilies on 1 John', () => {
    const extracted = extractSections('npnf107-first-john', firstJohnVolume())
    expect(extracted.sections).toHaveLength(11)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'The Prologue' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 10, heading: 'Homily X' })
    expect(extracted.sections.some((section) => section.text.includes('must never be stored here'))).toBe(false)
  })

  it('splits the Preface and 30 chapters of On the Holy Spirit', () => {
    const extracted = extractSections('npnf208-spirit', basilVolume())
    expect(extracted.sections).toHaveLength(31)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'Preface' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 30, heading: 'Chapter XXX' })
    expect(extracted.sections.some((section) => section.text.includes('Hexæmeron homily'))).toBe(false)
  })

  it('splits the four parts of the Pastoral Rule with chapter numbers restarting', () => {
    const extracted = extractSections('npnf212-pastoral', pastoralVolume())
    expect(extracted.sections).toHaveLength(66)
    expect(extracted.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'Part I' })
    expect(extracted.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(4)
    expect(extracted.sections.filter((section) => section.bookNumber === 3 && section.chapterNumber > 0)).toHaveLength(40)
    expect(extracted.sections.some((section) => section.text.includes('must never be stored here'))).toBe(false)
  })

  it('splits the Consolation into its five books and stops before the Indexes', () => {
    const extracted = extractSections('boethius-consolation', consolationVolume())
    expect(extracted.sections).toHaveLength(5)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Book I' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 5, heading: 'Book V' })
    expect(extracted.sections.some((section) => section.text.includes('Index of Scripture References'))).toBe(false)
  })

  it('splits the Dedication and 15 chapters of On Loving God', () => {
    const extracted = extractSections('bernard-loving-god', lovingGodVolume())
    expect(extracted.sections).toHaveLength(16)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'Dedication' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 15, heading: 'Chapter XV' })
    expect(extracted.sections.some((section) => section.text.includes('Index of Scripture References'))).toBe(false)
  })

  it('splits Cur Deus Homo into Book I (25) and Book II (22, chapter XVIII kept whole)', () => {
    const extracted = extractSections('anselm-cur-deus-homo', curDeusHomoVolume())
    expect(extracted.sections).toHaveLength(48)
    expect(extracted.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'Preface' })
    expect(extracted.sections.at(-1)).toMatchObject({ bookNumber: 2, chapterNumber: 22, heading: 'Chapter XXII' })
    const chapter18 = extracted.sections.filter(
      (section) => section.bookNumber === 2 && section.chapterNumber === 18,
    )
    expect(chapter18).toHaveLength(1)
    // The reader can address one row per book/chapter, so both printed halves
    // live in one row and neither printed part heading is dropped.
    expect(chapter18[0].sectionNumber).toBe(0)
    expect(chapter18[0].text).toContain('CHAPTER XVIII (a). [11]')
    expect(chapter18[0].text).toContain('CHAPTER XVIII (b.)')
    expect(extracted.sections.some((section) => section.text.includes('Index of Scripture References'))).toBe(false)
  })

  it('fails closed when a chapter inside a part is missing', () => {
    const broken = pastoralVolume().replace('Chapter V.\n\n' + BODY + '\n\n', '')
    expect(() => extractSections('npnf212-pastoral', broken)).toThrow(/expected 11/)
  })

  it('fails closed when a tractate is missing', () => {
    const broken = tractatesVolume().replace('Tractate LXXVII.\n\n' + BODY + '\n\n', '')
    expect(() => extractSections('npnf107-tractates', broken)).toThrow(/expected 124/)
  })

  it('fails closed when Cur Deus Homo loses its second book', () => {
    const broken = `${curDeusHomoVolume().split('BOOK SECOND.')[0]}\n\nIndexes\n`
    expect(() => extractSections('anselm-cur-deus-homo', broken)).toThrow(/expected 2 books/)
  })
})

describe('section extractors: apostolic fathers and Anselm (2026-11-22)', () => {
  it('splits the Monologium into its Preface and 79 chapters, stopping before Gaunilon', () => {
    const extracted = extractSections('anselm-monologium', monologiumVolume())
    expect(extracted.sections).toHaveLength(80)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'Preface' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 79, heading: 'Chapter LXXIX' })
    expect(extracted.sections.some((section) => section.text.includes('Gaunilon must never'))).toBe(false)
  })

  it('splits the Boethius treatise into its dedicatory preface and six chapters', () => {
    const extracted = extractSections('boethius-trinity', boethiusTrinityVolume())
    expect(extracted.sections).toHaveLength(7)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 0, heading: 'Preface' })
    expect(extracted.sections[0].text).toContain('I HAVE long pondered this problem')
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 6, heading: 'Chapter VI' })
    expect(extracted.sections.some((section) => section.text.includes('Index of Latin Words'))).toBe(false)
  })

  it('splits 1 Clement into 59 chapters and stops at the Mathetes half-title', () => {
    const extracted = extractSections('anf01-clement', clementVolume())
    expect(extracted.sections).toHaveLength(59)
    expect(extracted.sections[0]).toMatchObject({
      chapterNumber: 1,
      heading: 'Chapter I.--A chapter summary.',
    })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 59 })
    expect(extracted.sections.some((section) => section.text.includes('Editorial matter'))).toBe(false)
    expect(extracted.sections.some((section) => section.text.includes('Mathetes to Diognetus'))).toBe(false)
  })

  it('splits the Epistle of Barnabas into 21 chapters and stops at the Papias half-title', () => {
    const extracted = extractSections('anf01-barnabas', barnabasVolume())
    expect(extracted.sections).toHaveLength(21)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I.--A chapter summary.' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 21 })
    expect(extracted.sections.some((section) => section.text.includes('Editorial matter'))).toBe(false)
    expect(extracted.sections.some((section) => section.text.includes('Fragments of Papias'))).toBe(false)
  })

  it('splits the Epistle to Diognetus into 12 chapters and stops at the Polycarp half-title', () => {
    const extracted = extractSections('anf01-diognetus', diognetusVolume())
    expect(extracted.sections).toHaveLength(12)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I.--A chapter summary.' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 12 })
    expect(extracted.sections.some((section) => section.text.includes('Editorial matter'))).toBe(false)
    expect(extracted.sections.some((section) => section.text.includes('Epistle of Polycarp'))).toBe(false)
  })

  it('fails closed when a chapter of 1 Clement is missing', () => {
    const broken = clementVolume().replace('Chapter VII.--A chapter summary.\n\n' + BODY + '\n\n', '')
    expect(() => extractSections('anf01-clement', broken)).toThrow(/expected 59/)
  })

  it('fails closed when the Monologium loses its end boundary', () => {
    const broken = monologiumVolume().split('APPENDIX.')[0]
    expect(() => extractSections('anselm-monologium', broken)).toThrow(/end boundary/)
  })
})

describe('section extractors: Justin Martyr and Irenaeus (2026-11-22)', () => {
  it('splits the First Apology into 68 chapters and stops at the Second Apology', () => {
    const extracted = extractSections('anf01-justin-first-apology', justinVolume())
    expect(extracted.sections).toHaveLength(68)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I.--An apology chapter.' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 68 })
    expect(extracted.sections.some((section) => section.text.includes('Editorial matter'))).toBe(false)
    expect(extracted.sections.some((section) => section.text.includes('A shorter chapter'))).toBe(false)
  })

  it('does not end a slice on the next work’s navigation breadcrumb', () => {
    const extracted = extractSections('anf01-justin-first-apology', justinVolume())
    // The breadcrumb prints "Second Apology http://..." before the real title.
    expect(extracted.sections.at(-1)?.text).not.toContain('ccel.org')
    expect(extracted.sections.at(-1)?.text).not.toContain('justin_martyr')
  })

  it('splits the Second Apology into 15 chapters and stops at the Dialogue', () => {
    const extracted = extractSections('anf01-justin-second-apology', justinVolume())
    expect(extracted.sections).toHaveLength(15)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I.--A shorter chapter.' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 15 })
    expect(extracted.sections.some((section) => section.text.includes('A dialogue chapter'))).toBe(false)
    expect(extracted.sections.at(-1)?.text).not.toContain('ccel.org')
  })

  it('splits the Dialogue with Trypho into 142 chapters and stops at the Discourse', () => {
    const extracted = extractSections('anf01-justin-dialogue', justinVolume())
    expect(extracted.sections).toHaveLength(142)
    expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I.--A dialogue chapter.' })
    expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 142 })
    expect(extracted.sections.some((section) => section.text.includes('must never be stored here'))).toBe(false)
  })

  it('keeps the five books of Against Heresies apart and stores each preface', () => {
    const extracted = extractSections('anf01-irenaeus', irenaeusVolume())
    // 168 chapters + 5 prefaces.
    expect(extracted.sections).toHaveLength(173)
    const byBook = new Map<number, number[]>()
    for (const section of extracted.sections) {
      const entry = byBook.get(section.bookNumber) ?? []
      entry.push(section.chapterNumber)
      byBook.set(section.bookNumber, entry)
    }
    expect([...byBook.keys()]).toEqual([1, 2, 3, 4, 5])
    expect(byBook.get(1)?.[0]).toBe(0)
    expect(byBook.get(1)?.at(-1)).toBe(31)
    expect(byBook.get(5)?.at(-1)).toBe(36)
    expect(extracted.sections.at(-1)?.bookNumber).toBe(5)
    expect(extracted.sections.some((section) => section.text.includes('must never be stored here'))).toBe(false)
    expect(extracted.sections.some((section) => section.text.includes('ccel.org'))).toBe(false)
  })

  it('fails closed when a book loses a chapter whose heading uses one hyphen', () => {
    // Book III's chapters VI, XI and XIII print "Chapter VI--" (no full stop).
    // A strict ".--" pattern would count 22 of 25 and store a mutilated book.
    const broken = irenaeusVolume().replace('Chapter VI--A chapter summary.\n\n' + BODY + '\n', '')
    expect(() => extractSections('anf01-irenaeus', broken)).toThrow(/expected 25 chapters in Book 3/)
  })

  it('fails closed when the Dialogue loses its last chapter', () => {
    const broken = justinVolume().replace('Chapter CXLII.--A dialogue chapter.\n\n' + BODY + '\n', '')
    expect(() => extractSections('anf01-justin-dialogue', broken)).toThrow(/expected 142/)
  })
})

describe('parseVolume in section mode', () => {
  it('reads the slice heading for identity, never the volume title', () => {
    const work = catalogWork('Proslogion')
    const parsed = parseVolume({
      body: proslogionVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.chunks).toEqual([])
    expect(parsed.sections).toHaveLength(27)
    expect(parsed.sourceMetadata.title).toBe("Anselm's Proslogion, or Discourse on the Existence of God")
    expect(parsed.text).toContain('The text of this section')
    expect(parsed.text).not.toContain('A Monologium chapter')
  })

  it('fails closed rather than storing a whole volume when the extractor cannot find its anchors', () => {
    const work = catalogWork('Proslogion')
    expect(() =>
      parseVolume({
        body: 'Title: Proslogium; Monologium; Cur Deus Homo\n\n' + BODY,
        source: work.sources[0],
        work,
        retrievedAt: '2026-11-22T00:00:00.000Z',
      }),
    ).toThrow(ParseError)
  })

  it('accepts the Basil slice title through the verified edition alias', () => {
    const work = catalogWork('On the Holy Spirit')
    const parsed = parseVolume({
      body: basilVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(31)
    // "The Book of Saint Basil on the Spirit" shares only "spirit" with the
    // canonical title, so the alias is what makes the slice provable.
    expect(parsed.sourceMetadata.title).toBe('The Book of Saint Basil on the Spirit')
  })

  it('accepts the Pastoral Rule slice from the Leo/Gregory volume', () => {
    const work = catalogWork('Pastoral Rule')
    const parsed = parseVolume({
      body: pastoralVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(66)
    expect(parsed.sourceMetadata.author).toBe('Saint Gregory the Great, Roman Pontiff')
  })

  it('slices Cur Deus Homo out of the same file that serves the Proslogion', () => {
    const work = catalogWork('Cur Deus Homo')
    const parsed = parseVolume({
      body: curDeusHomoVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(48)
    expect(parsed.source.url).toContain('basic_works')
  })

  it('slices the Monologium out of the same Anselm volume, with its own slice title', () => {
    const work = catalogWork('Monologium')
    const parsed = parseVolume({
      body: monologiumVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(80)
    expect(parsed.sourceMetadata.title).toBe("Anselm's Monologium")
    expect(parsed.text).not.toContain('Gaunilon must never')
  })

  it('slices 1 Clement out of the ANF01 volume', () => {
    const work = catalogWork('The First Epistle of Clement to the Corinthians')
    const parsed = parseVolume({
      body: clementVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(59)
    expect(parsed.source.url).toContain('anf01')
  })
})

describe('buildRows for sections', () => {
  it('stores one row per section with the heading at the top and a stable key', () => {
    const work = catalogWork('Proslogion')
    const parsed: ParsedVolume = {
      source: work.sources[0],
      text: 'fixture',
      sections: [
        {
          bookNumber: 1,
          chapterNumber: 0,
          sectionNumber: 0,
          heading: 'Preface',
          text: 'Preface body',
          charStart: 10,
          charEnd: 22,
          locator: 'book:01 chapter:000 section:00',
        },
        {
          bookNumber: 1,
          chapterNumber: 1,
          sectionNumber: 0,
          heading: 'Chapter I',
          text: 'Chapter body',
          charStart: 30,
          charEnd: 42,
          locator: 'book:01 chapter:001 section:00',
        },
      ],
      chunks: [],
      translator: 'Sidney Norton Deane',
      volumeSha256: 'x',
      retrievedAt: '2026-11-22T00:00:00.000Z',
      sourceMetadata: {},
      warnings: [],
    }

    const rows = buildRows(work, parsed)
    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({
      book_number: 1,
      chapter_number: 0,
      section_number: 0,
    })
    expect(rows[0].full_text).toBe('Preface\n\nPreface body')
    expect(rows[1].full_text).toBe('Chapter I\n\nChapter body')
    expect(rows[0].source_locator).toContain('book:01 chapter:000 section:00')
    expect(rows[0].import_key).not.toBe(rows[1].import_key)
    expect(rows[0].content_sha256).not.toBe(rows[1].content_sha256)
  })
})
