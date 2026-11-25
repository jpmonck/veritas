import { describe, expect, it } from 'vitest'

import { CCEL_CATALOG } from '@/scripts/lib/ccel/catalog'
import { buildRows } from '@/scripts/lib/ccel/importer'
import { parseVolume } from '@/scripts/lib/ccel/parse'
import { extractDialogues, extractSections, romanToInt } from '@/scripts/lib/ccel/sections'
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

// --- John Henry Newman (2026-11-22) ---------------------------------------
//
// Six Project Gutenberg ebooks. The fixtures mirror each file's real shape:
// a contents list that repeats the headings, a body opening, and printed
// trailer furniture that must not become a row.

const NEWMAN_BODY =
  'The text of this section is long enough to be readable, and it is not a heading. '.repeat(4)

function apologiaFixture(): string {
  const parts = [
    'APOLOGIA PRO VITA SUA',
    '',
    'by John Henry Newman',
    '',
    'Introduction',
    '',
    'An introduction by a later editor must not be stored.',
    '',
  ]
  for (const roman of ROMAN_1_TO_26.slice(0, 7)) {
    parts.push(`Part ${roman}`, '', `A part subtitle ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push(
    'Appendix',
    '',
    NEWMAN_BODY,
    '',
    'POSTSCRIPTUM',
    '',
    NEWMAN_BODY,
    '',
    "End of Project Gutenberg's Apologia",
  )
  return parts.join('\n')
}

function developmentFixture(): string {
  const parts = ['CONTENTS', '', 'PART I.', '', 'PART II.', '', 'PART I.', '', 'INTRODUCTION.', '', NEWMAN_BODY, '']
  for (const roman of ROMAN_1_TO_26.slice(0, 12)) {
    if (roman === 'V') parts.push('PART II.', '')
    parts.push(`CHAPTER ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push('THE END.', '')
  return parts.join('\n')
}

function ideaFixture(): string {
  const parts = [
    'CONTENTS',
    'Preface.',
    'University Teaching.',
    'University Subjects.',
    '',
    'PREFACE.',
    '',
    NEWMAN_BODY,
    '',
    'UNIVERSITY TEACHING.',
    '',
  ]
  for (const roman of ROMAN_1_TO_26.slice(0, 9)) {
    parts.push(`Discourse ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push('UNIVERSITY SUBJECTS,', '', 'Discussed in Occasional Lectures.', '')
  for (const roman of ROMAN_1_TO_26.slice(0, 10)) {
    parts.push(`Lecture ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push('NOTE ON PAGE 478.', '', 'An index entry must not be stored.', '')
  return parts.join('\n')
}

function grammarFixture(): string {
  const parts = ['AN ESSAY IN AID OF A GRAMMAR OF ASSENT', '', 'PART I. ASSENT AND APPREHENSION.', '']
  for (const roman of ROMAN_1_TO_26.slice(0, 10)) {
    if (roman === 'VI') parts.push('PART II. ASSENT AND INFERENCE.', '')
    parts.push(`Chapter ${roman}.`, '', `A chapter title ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push('NOTE.', '', 'Chillingworth apparatus must not be stored.', '')
  return parts.join('\n')
}

function parochialFixture(volume: 'VII' | 'VIII'): string {
  const parts = ['PAROCHIAL AND PLAIN SERMONS', '', `VOL. ${volume}.`, '', 'CONTENTS.', '']
  for (const roman of ROMAN_1_TO_26.slice(0, 18)) parts.push(`SERMON ${roman}.`, '')
  parts.push('SERMON I.', '', 'The Lapse of Time.', '', NEWMAN_BODY, '')
  for (const roman of ROMAN_1_TO_26.slice(1, 18)) {
    parts.push(`SERMON ${roman}.`, '', `A sermon title ${roman}.`, '', NEWMAN_BODY, '')
  }
  parts.push(`END OF VOL. ${volume}.`, '')
  return parts.join('\n')
}

function apologiaGutenbergFile(): string {
  return [
    'The Project Gutenberg eBook of Apologia pro Vita Sua',
    'Title: Apologia pro Vita Sua',
    'Author: John Henry Newman',
    'Language: English',
    '',
    '*** START OF THE PROJECT GUTENBERG EBOOK APOLOGIA PRO VITA SUA ***',
    '',
    apologiaFixture(),
    '',
    '*** END OF THE PROJECT GUTENBERG EBOOK APOLOGIA PRO VITA SUA ***',
    '',
  ].join('\n')
}

describe('section extractors: John Henry Newman (2026-11-22)', () => {
  it('splits the Apologia into seven parts, the Appendix and the Postscriptum', () => {
    const extracted = extractSections('newman-apologia', apologiaFixture())
    expect(extracted.sections).toHaveLength(9)
    expect(extracted.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      heading: 'Part I — A part subtitle I.',
    })
    expect(extracted.sections[7]).toMatchObject({ chapterNumber: 8, heading: 'Appendix' })
    expect(extracted.sections[8]).toMatchObject({ chapterNumber: 9, heading: 'POSTSCRIPTUM' })
    expect(extracted.sections.some((section) => section.text.includes('later editor'))).toBe(false)
    expect(extracted.sections.at(-1)?.text).not.toContain('End of Project Gutenberg')
  })

  it('splits the Development into an Introduction and twelve chapters, keeping printed Part II numbers', () => {
    const extracted = extractSections('newman-development', developmentFixture())
    expect(extracted.sections).toHaveLength(13)
    expect(extracted.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'INTRODUCTION.' })
    expect(extracted.sections[4]).toMatchObject({ bookNumber: 1, chapterNumber: 4 })
    expect(extracted.sections[5]).toMatchObject({ bookNumber: 2, chapterNumber: 5 })
    expect(extracted.sections.at(-1)).toMatchObject({ bookNumber: 2, chapterNumber: 12 })
    expect(extracted.sections.some((section) => section.text.includes('THE END'))).toBe(false)
  })

  it('splits the Idea into a Preface, nine Discourses and ten Lectures, stopping before the index', () => {
    const extracted = extractSections('newman-idea-university', ideaFixture())
    expect(extracted.sections).toHaveLength(20)
    expect(extracted.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'PREFACE.' })
    expect(extracted.sections[9]).toMatchObject({ bookNumber: 1, chapterNumber: 9 })
    expect(extracted.sections[10]).toMatchObject({ bookNumber: 2, chapterNumber: 1 })
    expect(extracted.sections.at(-1)).toMatchObject({ bookNumber: 2, chapterNumber: 10 })
    expect(extracted.sections.some((section) => section.text.includes('index entry'))).toBe(false)
  })

  it('splits the Grammar into ten chapters and stops before the closing NOTE', () => {
    const extracted = extractSections('newman-grammar-assent', grammarFixture())
    expect(extracted.sections).toHaveLength(10)
    expect(extracted.sections[4]).toMatchObject({ bookNumber: 1, chapterNumber: 5 })
    expect(extracted.sections[5]).toMatchObject({ bookNumber: 2, chapterNumber: 6 })
    expect(extracted.sections.at(-1)).toMatchObject({ bookNumber: 2, chapterNumber: 10 })
    expect(extracted.sections.some((section) => section.text.includes('Chillingworth apparatus'))).toBe(false)
  })

  it('splits each sermon volume into eighteen sermons, from the body not the contents list', () => {
    for (const volume of ['VII', 'VIII'] as const) {
      const extracted = extractSections(
        volume === 'VII' ? 'newman-sermons-vii' : 'newman-sermons-viii',
        parochialFixture(volume),
      )
      expect(extracted.sections).toHaveLength(18)
      expect(extracted.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'SERMON I. — The Lapse of Time.' })
      expect(extracted.sections.at(-1)).toMatchObject({ chapterNumber: 18 })
      expect(extracted.sections.at(-1)?.text).not.toContain(`END OF VOL. ${volume}`)
    }
  })

  it('fails closed when a Part of the Apologia is missing', () => {
    const broken = apologiaFixture().replace('Part III\n\nA part subtitle III.\n\n', '')
    expect(() => extractSections('newman-apologia', broken)).toThrow(/expected 7 parts/)
  })

  it('fails closed when a sermon is missing from a volume', () => {
    const broken = parochialFixture('VII').replace(
      'SERMON XVIII.\n\nA sermon title XVIII.',
      'SERMON 18.\n\nA sermon title XVIII.',
    )
    expect(() => extractSections('newman-sermons-vii', broken)).toThrow(/expected 18 sermon headings/)
  })

  it('fails closed when the Idea loses its index boundary', () => {
    const broken = ideaFixture().replace('NOTE ON PAGE 478.\n\n', '')
    expect(() => extractSections('newman-idea-university', broken)).toThrow(/NOTE ON PAGE 478/)
  })

  it('parses a Gutenberg ebook through a section extractor, not as chunks', () => {
    const work = catalogWork('Apologia pro Vita Sua')
    const parsed = parseVolume({
      body: apologiaGutenbergFile(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-22T00:00:00.000Z',
    })
    expect(parsed.chunks).toEqual([])
    expect(parsed.sections).toHaveLength(9)
    expect(parsed.translator).toBe('not stated in source')
    expect(parsed.sourceMetadata).toMatchObject({ title: 'Apologia pro Vita Sua', author: 'John Henry Newman' })
    expect(parsed.sections?.[0]?.heading).toBe('Part I — A part subtitle I.')
    expect(parsed.text).toContain('The text of this section')
    expect(parsed.text).not.toContain('later editor')
  })

  it('refuses a Gutenberg ebook with no END marker rather than storing a truncated work', () => {
    const work = catalogWork('Apologia pro Vita Sua')
    const body = apologiaGutenbergFile().split('*** END OF THE PROJECT GUTENBERG')[0]
    try {
      parseVolume({
        body,
        source: work.sources[0],
        work,
        retrievedAt: '2026-11-22T00:00:00.000Z',
      })
      expect.fail('parseVolume should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).code).toBe('truncated_gutenberg_download')
    }
  })
})

/**
 * Summa Theologica fixture.
 *
 * The real volume is 16 MB and its 613 questions are the source's own headings,
 * so the fixture reproduces the same three levels with the measured counts
 * (5 parts / 613 questions / 3,120 articles). The extractor's count gate is
 * exactly what these numbers exercise; a smaller sample would pass the gate
 * while hiding an off-by-one in the walk.
 */
const RULE = '_'.repeat(64)

const SUMMA_PART_SPECS = [
  { part: 1, firstLine: 'FIRST PART (FP: QQ 1-119)', extra: null, questions: 119, articles: 580 },
  {
    part: 2,
    firstLine: 'FIRST PART OF THE SECOND PART (FS) (QQ[1]-114)',
    extra: null,
    questions: 114,
    articles: 619,
  },
  {
    part: 3,
    firstLine: 'SECOND PART OF THE SECOND PART (SS) (QQ[1]-189)',
    extra: null,
    questions: 189,
    articles: 916,
  },
  {
    part: 4,
    firstLine: 'THIRD PART (TP) OF THE SUMMA THEOLOGICA (QQ[1]-90)',
    extra: null,
    questions: 90,
    articles: 549,
  },
  {
    part: 5,
    firstLine: 'SUPPLEMENT (XP): TO THE THIRD PART OF THE SUMMA THEOLOGICA OF ST. THOMAS AQUINAS',
    extra: 'GATHERED FROM HIS COMMENTARY ON BOOK IV OF THE SENTENCES (QQ[1] -99)',
    questions: 101,
    articles: 456,
  },
] as const

/** Spread a part's articles over its questions, keeping the measured total. */
function summaArticleCounts(spec: (typeof SUMMA_PART_SPECS)[number]): number[] {
  const base = Math.floor(spec.articles / spec.questions)
  const remainder = spec.articles % spec.questions
  const counts = new Array<number>(spec.questions).fill(base)
  for (let i = 0; i < remainder; i++) counts[i] += 1
  // The real volume has questions whose printed "(N ARTICLES)" tag has no
  // "Whether" paragraph at all (First Part, QQ 71-72). Reproduce one so the
  // header-only row is covered.
  if (spec.part === 1) {
    const moved = counts[70]
    counts[70] = 0
    counts[71] += moved
  }
  return counts
}

function summaVolume(): string {
  const out: string[] = ['ST. THOMAS AQUINAS', '', 'SUMMA THEOLOGICA', '', RULE, '']
  for (const spec of SUMMA_PART_SPECS) {
    out.push(spec.firstLine)
    if (spec.extra) out.push(spec.extra)
    out.push(RULE, '')
    out.push(`TREATISE ON PART ${spec.part}`, RULE, '')
    const counts = summaArticleCounts(spec)
    for (let q = 1; q <= spec.questions; q++) {
      if (spec.part === 1 && q === 3) out.push('TREATISE ON PART 1, SECOND DIVISION', RULE, '')
      out.push(`OF PART ${spec.part} QUESTION ${q} (MANY ARTICLES)`, '')
      out.push(`Concerning part ${spec.part} question ${q} there are points of inquiry.`, '')
      for (let a = 1; a <= counts[q - 1]; a++) {
        out.push(`Whether part ${spec.part} question ${q} article ${a}?`, '')
        out.push(`Objection 1: It seems that part ${spec.part} question ${q} article ${a} is so.`, '')
        out.push(`I answer that, ${BODY}`, '')
      }
    }
  }
  out.push(RULE, '', 'Indexes', '', 'Index of Scripture References', '', 'Genesis [1]1 [2]1', '')
  return out.join('\n')
}

const SUMMA_RULE_LINE = /^\s*(?:_{10,}|-{10,})\s*$/

function summaSourceRegion(): string {
  const lines = summaVolume().split('\n')
  const cut = lines.indexOf('Indexes')
  return lines
    .slice(0, cut)
    .filter((line) => !SUMMA_RULE_LINE.test(line))
    .join('\n')
}

describe('section extractors: Summa Theologica (2026-11-23)', () => {
  it('splits the Summa into 5 parts, 613 questions and 3,120 articles', () => {
    const extracted = extractSections('aquinas-summa', summaVolume())
    expect(extracted.sliceTitle).toBe('Summa Theologica')
    expect(extracted.authorEvidence).toBe('Thomas Aquinas')
    expect(extracted.sections).toHaveLength(5 + 613 + 3120)

    for (const spec of SUMMA_PART_SPECS) {
      const inPart = extracted.sections.filter((section) => section.bookNumber === spec.part)
      expect(inPart.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
      expect(inPart.filter((section) => section.chapterNumber > 0 && section.sectionNumber === 0)).toHaveLength(
        spec.questions,
      )
      expect(inPart.filter((section) => section.sectionNumber > 0)).toHaveLength(spec.articles)
    }
  })

  it('addresses a single article as its own row, under its question', () => {
    const extracted = extractSections('aquinas-summa', summaVolume())
    const question = extracted.sections.find(
      (section) => section.bookNumber === 1 && section.chapterNumber === 2 && section.sectionNumber === 0,
    )
    expect(question?.heading).toBe('OF PART 1 QUESTION 2 (MANY ARTICLES)')
    expect(question?.text).toContain('Concerning part 1 question 2 there are points of inquiry.')

    const article = extracted.sections.find(
      (section) => section.bookNumber === 1 && section.chapterNumber === 2 && section.sectionNumber === 3,
    )
    expect(article?.heading).toBe('Whether part 1 question 2 article 3?')
    expect(article?.text.startsWith('Objection 1: It seems that part 1 question 2 article 3 is so.')).toBe(true)
    expect(article?.text).not.toContain('article 4?')
  })

  it('keeps the part opening, the front matter and the first treatise in one row', () => {
    const extracted = extractSections('aquinas-summa', summaVolume())
    const opening = extracted.sections[0]
    expect(opening).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(opening.heading).toBe('FIRST PART (FP: QQ 1-119)')
    expect(opening.text.startsWith('ST. THOMAS AQUINAS')).toBe(true)
    expect(opening.text).toContain('TREATISE ON PART 1')

    const supplement = extracted.sections.find(
      (section) => section.bookNumber === 5 && section.chapterNumber === 0,
    )
    expect(supplement?.heading).toContain('GATHERED FROM HIS COMMENTARY ON BOOK IV OF THE SENTENCES')
  })

  it('moves a TREATISE heading into the question it introduces, not the article before it', () => {
    const extracted = extractSections('aquinas-summa', summaVolume())
    const question = extracted.sections.find(
      (section) => section.bookNumber === 1 && section.chapterNumber === 3 && section.sectionNumber === 0,
    )
    expect(question?.text).toContain('TREATISE ON PART 1, SECOND DIVISION')
    const previousArticle = extracted.sections.find(
      (section) => section.bookNumber === 1 && section.chapterNumber === 2 && section.sectionNumber > 0,
    )
    expect(previousArticle?.text).not.toContain('TREATISE ON PART 1, SECOND DIVISION')
  })

  it('loses no stored text: the rows are the source region minus rule lines', () => {
    const extracted = extractSections('aquinas-summa', summaVolume())
    const stored = extracted.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const source = packed(summaSourceRegion())
    const total = packed(stored)
    expect(total.length).toBe(source.length)
    // The extractor's line claims prove every source line lands in exactly one
    // row; the character census proves no character was added or dropped. Two
    // deliberate reorderings remain, both heading-only: a row stores its
    // heading first (so the First Part's heading precedes the volume's title
    // page) and a TREATISE heading sits at the top of the question body it
    // introduces rather than before that question's title.
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(total)).toEqual(census(source))
    expect(total.startsWith(packed('FIRST PART (FP: QQ 1-119)'))).toBe(true)
  })

  it('fails closed when a part heading, a question heading or an article heading is missing', () => {
    const volume = summaVolume()
    expect(() =>
      extractSections('aquinas-summa', volume.replace('SECOND PART OF THE SECOND PART (SS) (QQ[1]-189)', 'MISSING PART')),
    ).toThrow(/SECOND PART OF THE SECOND PART/)
    expect(() =>
      extractSections('aquinas-summa', volume.replace('OF PART 2 QUESTION 7 (MANY ARTICLES)', '')),
    ).toThrow(/expected 613 question headings/)
    expect(() =>
      extractSections('aquinas-summa', volume.replace('Whether part 3 question 4 article 2?', '')),
    ).toThrow(/expected 3120 article headings/)
    expect(() => extractSections('aquinas-summa', volume.replace('Indexes', 'Appendix'))).toThrow(/Indexes/)
  })

  it('parses and builds rows through the ordinary provenance path', () => {
    const work = catalogWork('Summa Theologica')
    const parsed = parseVolume({
      body: summaVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-23T00:00:00.000Z',
    })
    expect(parsed.chunks).toEqual([])
    expect(parsed.sections).toHaveLength(3738)
    expect(parsed.translator).toBe('Fathers of the English Dominican Province')

    const rows = buildRows(work, parsed)
    expect(rows).toHaveLength(3738)
    expect(new Set(rows.map((row) => row.import_key)).size).toBe(3738)
    const article = rows.find(
      (row) => row.book_number === 1 && row.chapter_number === 2 && row.section_number === 3,
    )
    expect(article?.full_text.startsWith('Whether part 1 question 2 article 3?')).toBe(true)
    expect(article?.source_locator).toContain('book:01 chapter:002 section:03')
  })
})

/**
 * On Christian Doctrine fixture.
 *
 * The real volume prints four books in its contents and 150 chapters, but only
 * one BOOK heading in the body; the three later boundaries are CCEL double
 * rules followed by the book's unheaded argument and a chapter reset. The
 * fixture reproduces the measured counts (40/42/37/31) and that exact shape.
 */
const DOCTRINE_CHAPTER_COUNTS = [40, 42, 37, 31]

function doctrineVolume(): string {
  const out: string[] = [
    'ON CHRISTIAN DOCTRINE, IN FOUR BOOKS',
    '',
    'by St. Augustine',
    '',
    RULE,
    '',
    'CONTENTS',
    '',
    'BOOK I. Containing a general view of the subjects treated in Holy Scripture.',
    '',
    'BOOK II.',
    '',
    'BOOK III.',
    '',
    'BOOK IV.',
    '',
    'Preface showing the utility of the treatise.',
    '',
    RULE,
    '',
    'BOOK I.',
    '',
    'Argument for book one.',
    '',
  ]
  for (let b = 0; b < DOCTRINE_CHAPTER_COUNTS.length; b++) {
    if (b > 0) {
      // The previous chapter ends with its rule; the boundary rule follows it
      // with no blank line between, exactly as CCEL prints the pair.
      out.push(RULE, '', `Argument for book ${b + 1}.`, '', RULE, '')
    }
    for (let c = 1; c <= DOCTRINE_CHAPTER_COUNTS[b]; c++) {
      out.push(`Chapter ${c}`, '', BODY, '', RULE)
      if (c < DOCTRINE_CHAPTER_COUNTS[b]) out.push('')
    }
  }
  out.push('', 'End of - On Christian Doctrine', '', RULE, '', 'Indexes', '', 'Index of Latin Words and Phrases', '')
  return out.join('\n')
}

function doctrineSourceRegion(): string {
  const lines = doctrineVolume().split('\n')
  const cut = lines.indexOf('End of - On Christian Doctrine')
  return lines
    .slice(0, cut)
    .filter((line) => !SUMMA_RULE_LINE.test(line))
    .join('\n')
}

describe('section extractors: On Christian Doctrine (2026-11-23)', () => {
  it('splits the work into 4 books and 150 printed chapters', () => {
    const extracted = extractSections('augustine-doctrine', doctrineVolume())
    expect(extracted.sliceTitle).toBe('On Christian Doctrine')
    expect(extracted.authorEvidence).toBe('Augustine of Hippo')
    expect(extracted.sections).toHaveLength(4 + 150)

    for (let b = 1; b <= 4; b++) {
      const inBook = extracted.sections.filter((section) => section.bookNumber === b)
      expect(inBook.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
      expect(inBook.filter((section) => section.chapterNumber > 0)).toHaveLength(DOCTRINE_CHAPTER_COUNTS[b - 1])
    }
  })

  it('addresses a single printed chapter as its own row', () => {
    const extracted = extractSections('augustine-doctrine', doctrineVolume())
    const chapter = extracted.sections.find(
      (section) => section.bookNumber === 3 && section.chapterNumber === 37,
    )
    expect(chapter?.heading).toBe('Chapter 37')
    expect(chapter?.text.startsWith(BODY.trim())).toBe(true)
    expect(chapter?.structure).toBe('book:3 chapter:37')
  })

  it('keeps the front matter and the only printed BOOK heading in the first opening', () => {
    const extracted = extractSections('augustine-doctrine', doctrineVolume())
    const opening = extracted.sections[0]
    expect(opening).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(opening.heading).toBe('BOOK I.')
    expect(opening.text.startsWith('ON CHRISTIAN DOCTRINE')).toBe(true)
    expect(opening.text).toContain('Argument for book one.')
    expect(opening.text).not.toContain('Chapter 1')
  })

  it('derives the later books from the chapter resets, not from an invented heading', () => {
    const extracted = extractSections('augustine-doctrine', doctrineVolume())
    for (let b = 2; b <= 4; b++) {
      const opening = extracted.sections.find(
        (section) => section.bookNumber === b && section.chapterNumber === 0,
      )
      // The label is the numeral printed in the contents; the body is the
      // unheaded argument the body actually prints.
      expect(opening?.heading).toBe(`BOOK ${['I', 'II', 'III', 'IV'][b - 1]}.`)
      expect(opening?.text).toBe(`Argument for book ${b}.`)
    }
  })

  it('loses no stored text: the rows are the source region minus rule lines plus the 3 contents labels', () => {
    const extracted = extractSections('augustine-doctrine', doctrineVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const source = packed(doctrineSourceRegion())
    const total = packed(stored)
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const derived = packed('BOOK II.BOOK III.BOOK IV.')
    expect(total.length).toBe(source.length + derived.length)
    const adjusted = census(total)
    for (const char of derived) adjusted.set(char, (adjusted.get(char) ?? 0) - 1)
    expect(adjusted).toEqual(census(source))
  })

  it('fails closed when the end marker, a chapter heading, a book heading or a boundary is missing', () => {
    const volume = doctrineVolume()
    expect(() =>
      extractSections('augustine-doctrine', volume.replace('End of - On Christian Doctrine', 'The End')),
    ).toThrow(/End of - On Christian Doctrine/)
    expect(() =>
      extractSections('augustine-doctrine', volume.replace('Chapter 40\n', 'Chapter 41\n')),
    ).toThrow(/expected 150 chapter headings|not consecutive/)
    expect(() => extractSections('augustine-doctrine', volume.replace('BOOK I.\n', 'BOOK ONE\n'))).toThrow(
      /BOOK I\./,
    )
    // Removing one of the two boundary rules leaves only two boundaries.
    const parts = volume.split('\n')
    const firstDouble = parts.findIndex((line, index) => line === RULE && parts[index + 1] === RULE)
    parts.splice(firstDouble, 1)
    expect(() => extractSections('augustine-doctrine', parts.join('\n'))).toThrow(/3 double rule boundaries/)
  })

  it('parses and builds rows through the ordinary provenance path', () => {
    const work = catalogWork('On Christian Doctrine')
    const parsed = parseVolume({
      body: doctrineVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-23T00:00:00.000Z',
    })
    expect(parsed.chunks).toEqual([])
    expect(parsed.sections).toHaveLength(154)

    const rows = buildRows(work, parsed)
    expect(rows).toHaveLength(154)
    expect(new Set(rows.map((row) => row.import_key)).size).toBe(154)
    const chapter = rows.find((row) => row.book_number === 2 && row.chapter_number === 1)
    expect(chapter?.full_text.startsWith('Chapter 1')).toBe(true)
    expect(chapter?.source_locator).toContain('book:02 chapter:001')
  })
})

/**
 * City of God fixture (Dods Volume I, Gutenberg #45304).
 *
 * The source prints 13 word-ordinal book headings (FIRST..THIRTEENTH) of the
 * work's 22, a book argument before each chapter 1, and `N. _Title_` chapter
 * headings. Each book's footnotes follow its last chapter; the publisher's
 * `LIST OF WORKS` catalogue is the end boundary.
 */
const CITY_BOOK_WORDS = [
  'FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH',
  'EIGHTH', 'NINTH', 'TENTH', 'ELEVENTH', 'TWELFTH', 'THIRTEENTH',
]
const CITY_CHAPTER_COUNTS = [36, 29, 31, 34, 26, 12, 35, 27, 23, 32, 34, 27, 24]

function cityOfGodVolume(): string {
  const out: string[] = [
    'THE WORKS OF AURELIUS AUGUSTINE, BISHOP OF HIPPO.',
    '',
    'VOL. I.',
    '',
    'THE CITY OF GOD, VOLUME I.',
    '',
  ]
  for (let b = 0; b < CITY_BOOK_WORDS.length; b++) {
    // Books IV and V carry a Gutenberg footnote marker on the heading.
    const marker = b === 3 ? '[155]' : b === 4 ? '[183]' : ''
    out.push(`BOOK ${CITY_BOOK_WORDS[b]}.${marker}`, '', 'ARGUMENT.', '', `Argument for book ${b + 1}.`, '')
    for (let c = 1; c <= CITY_CHAPTER_COUNTS[b]; c++) {
      out.push(`${c}. _Title of book ${b + 1} chapter ${c}._`, '', BODY, '')
    }
    out.push('[1] A footnote to this book.', '')
  }
  out.push('LIST OF WORKS', '', 'PUBLISHED BY T. & T. CLARK.', '')
  return out.join('\n')
}

function citySourceRegion(): string {
  const lines = cityOfGodVolume().split('\n')
  return lines.slice(0, lines.indexOf('LIST OF WORKS')).join('\n')
}

describe('section extractors: City of God (Dods Vol. I, 2026-11-23)', () => {
  it('splits the 13 printed books into 370 printed chapters', () => {
    const extracted = extractSections('augustine-city-of-god', cityOfGodVolume())
    expect(extracted.sliceTitle).toBe('City of God')
    expect(extracted.authorEvidence).toBe('Augustine of Hippo')
    expect(extracted.sections).toHaveLength(13 + 370)

    for (let b = 1; b <= 13; b++) {
      const inBook = extracted.sections.filter((section) => section.bookNumber === b)
      expect(inBook.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
      expect(inBook.filter((section) => section.chapterNumber > 0)).toHaveLength(CITY_CHAPTER_COUNTS[b - 1])
    }
    expect(new Set(extracted.sections.map((section) => section.bookNumber)).size).toBe(13)
  })

  it('addresses one printed chapter and keeps its wrapped italic heading', () => {
    const extracted = extractSections('augustine-city-of-god', cityOfGodVolume())
    const chapter = extracted.sections.find(
      (section) => section.bookNumber === 4 && section.chapterNumber === 34,
    )
    expect(chapter?.heading).toBe('34. _Title of book 4 chapter 34._')
    expect(chapter?.text.startsWith(BODY.trim())).toBe(true)
    expect(chapter?.structure).toBe('book:4 chapter:34')
  })

  it('keeps the edition front matter, the Book I argument and the later book arguments in their openings', () => {
    const extracted = extractSections('augustine-city-of-god', cityOfGodVolume())
    const first = extracted.sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0 })
    expect(first.heading).toBe('BOOK FIRST.')
    expect(first.text.startsWith('THE WORKS OF AURELIUS AUGUSTINE')).toBe(true)
    expect(first.text).toContain('Argument for book 1.')
    expect(first.text).not.toContain('Title of book 1 chapter 1')

    const fourth = extracted.sections.find(
      (section) => section.bookNumber === 4 && section.chapterNumber === 0,
    )
    expect(fourth?.heading).toBe('BOOK FOURTH.[155]')
    expect(fourth?.text).toBe('ARGUMENT.\n\nArgument for book 4.')
  })

  it('loses no stored text: the rows are the source region before LIST OF WORKS', () => {
    const extracted = extractSections('augustine-city-of-god', cityOfGodVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const source = packed(citySourceRegion())
    const total = packed(stored)
    expect(total.length).toBe(source.length)
    // A row stores its heading first, so Book I's heading precedes the edition
    // front matter. The characters themselves are unchanged.
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(total)).toEqual(census(source))
  })

  it('fails closed when a book, a chapter, the end marker or a chapter sequence is missing', () => {
    const volume = cityOfGodVolume()
    expect(() => extractSections('augustine-city-of-god', volume.replace('BOOK SEVENTH.\n', ''))).toThrow(
      /expected 13 printed books/,
    )
    expect(() =>
      extractSections('augustine-city-of-god', volume.replace('34. _Title of book 4 chapter 34._\n', '')),
    ).toThrow(/book 4 has 33 chapter headings, expected 34/)
    expect(() => extractSections('augustine-city-of-god', volume.replace('LIST OF WORKS', 'CATALOGUE'))).toThrow(
      /LIST OF WORKS/,
    )
    expect(() =>
      extractSections('augustine-city-of-god', volume.replace('2. _Title of book 5 chapter 2._', '3. _Title of book 5 chapter 2._')),
    ).toThrow(/not consecutive/)
  })
})

/**
 * City of God fixture (Dods Volume II, Gutenberg #45305).
 *
 * The source prints 9 word-ordinal book headings (FOURTEENTH..TWENTY-SECOND,
 * hyphenated for the last two) for the work's books XIV-XXII, a book argument
 * before each chapter 1, and `N. _Title_` chapter headings like Volume I. Its
 * own title pages precede BOOK FOURTEENTH; the publisher's `INDEXES.`
 * apparatus is the end boundary.
 */
const CITY_VOL2_BOOK_WORDS: Array<[string, number]> = [
  ['FOURTEENTH', 14], ['FIFTEENTH', 15], ['SIXTEENTH', 16],
  ['SEVENTEENTH', 17], ['EIGHTEENTH', 18], ['NINETEENTH', 19],
  ['TWENTIETH', 20], ['TWENTY-FIRST', 21], ['TWENTY-SECOND', 22],
]
const CITY_VOL2_CHAPTER_COUNTS = [28, 27, 43, 24, 54, 28, 30, 27, 30]

function cityOfGodVolumeTwo(): string {
  const out: string[] = [
    'THE WORKS OF AURELIUS AUGUSTINE, BISHOP OF HIPPO.',
    '',
    'VOL. II.',
    '',
    'THE CITY OF GOD, VOLUME II.',
    '',
  ]
  for (let b = 0; b < CITY_VOL2_BOOK_WORDS.length; b++) {
    const [word, bookNumber] = CITY_VOL2_BOOK_WORDS[b]
    // Book XIV carries a Gutenberg footnote marker on the heading.
    const marker = b === 0 ? '[1]' : ''
    out.push(`BOOK ${word}.${marker}`, '', 'ARGUMENT.', '', `Argument for book ${bookNumber}.`, '')
    for (let c = 1; c <= CITY_VOL2_CHAPTER_COUNTS[b]; c++) {
      out.push(`${c}. _Title of book ${bookNumber} chapter ${c}._`, '', BODY, '')
    }
    out.push('[1] A footnote to this book.', '')
  }
  out.push('INDEXES.', '', 'Index of Scripture References', '')
  return out.join('\n')
}

function cityOfGodVolumeTwoSourceRegion(): string {
  const lines = cityOfGodVolumeTwo().split('\n')
  return lines.slice(0, lines.indexOf('INDEXES.')).join('\n')
}

describe('section extractors: City of God (Dods Vol. II, 2026-11-23)', () => {
  it('splits the 9 printed books into 291 printed chapters', () => {
    const extracted = extractSections('augustine-city-of-god-vol2', cityOfGodVolumeTwo())
    expect(extracted.sliceTitle).toBe('City of God')
    expect(extracted.authorEvidence).toBe('Augustine of Hippo')
    expect(extracted.sections).toHaveLength(9 + 291)

    for (let b = 0; b < CITY_VOL2_BOOK_WORDS.length; b++) {
      const bookNumber = CITY_VOL2_BOOK_WORDS[b][1]
      const inBook = extracted.sections.filter((section) => section.bookNumber === bookNumber)
      expect(inBook.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
      expect(inBook.filter((section) => section.chapterNumber > 0)).toHaveLength(
        CITY_VOL2_CHAPTER_COUNTS[b],
      )
    }
    expect([...new Set(extracted.sections.map((section) => section.bookNumber))]).toEqual([
      14, 15, 16, 17, 18, 19, 20, 21, 22,
    ])
  })

  it('addresses the work\u2019s last printed chapter', () => {
    const extracted = extractSections('augustine-city-of-god-vol2', cityOfGodVolumeTwo())
    const chapter = extracted.sections.find(
      (section) => section.bookNumber === 22 && section.chapterNumber === 30,
    )
    expect(chapter?.heading).toBe('30. _Title of book 22 chapter 30._')
    expect(chapter?.structure).toBe('book:22 chapter:30')
    expect(chapter?.text.startsWith(BODY.trim())).toBe(true)
    expect(chapter?.text).not.toContain('INDEXES')
  })

  it('keeps the volume front matter in the Book XIV opening and later arguments in their own', () => {
    const extracted = extractSections('augustine-city-of-god-vol2', cityOfGodVolumeTwo())
    const first = extracted.sections[0]
    expect(first).toMatchObject({ bookNumber: 14, chapterNumber: 0 })
    expect(first.heading).toBe('BOOK FOURTEENTH.[1]')
    expect(first.text.startsWith('THE WORKS OF AURELIUS AUGUSTINE')).toBe(true)
    expect(first.text).toContain('VOL. II.')
    expect(first.text).toContain('Argument for book 14.')
    expect(first.text).not.toContain('Title of book 14 chapter 1')

    const eighteenth = extracted.sections.find(
      (section) => section.bookNumber === 18 && section.chapterNumber === 0,
    )
    expect(eighteenth?.heading).toBe('BOOK EIGHTEENTH.')
    expect(eighteenth?.text).toBe('ARGUMENT.\n\nArgument for book 18.')
  })

  it('loses no stored text: the rows are the source region before INDEXES.', () => {
    const extracted = extractSections('augustine-city-of-god-vol2', cityOfGodVolumeTwo())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    expect(packed(stored).length).toBe(packed(cityOfGodVolumeTwoSourceRegion()).length)
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(cityOfGodVolumeTwoSourceRegion())))
  })

  it('fails closed when a book, a chapter, the end marker or a chapter sequence is missing', () => {
    const volume = cityOfGodVolumeTwo()
    expect(() =>
      extractSections('augustine-city-of-god-vol2', volume.replace('BOOK NINETEENTH.\n', '')),
    ).toThrow(/expected 9 printed books \(Volume II\), found 8/)
    expect(() =>
      extractSections(
        'augustine-city-of-god-vol2',
        volume.replace('43. _Title of book 16 chapter 43._\n', ''),
      ),
    ).toThrow(/book 16 has 42 chapter headings, expected 43/)
    expect(() =>
      extractSections('augustine-city-of-god-vol2', volume.replace('INDEXES.', 'INDEX')),
    ).toThrow(/INDEXES/)
    expect(() =>
      extractSections(
        'augustine-city-of-god-vol2',
        volume.replace('2. _Title of book 20 chapter 2._', '3. _Title of book 20 chapter 2._'),
      ),
    ).toThrow(/not consecutive/)
  })

  it('pairs with Volume I as one work of 22 books and 683 rows with disjoint keys', () => {
    const first = extractSections('augustine-city-of-god', cityOfGodVolume())
    const second = extractSections('augustine-city-of-god-vol2', cityOfGodVolumeTwo())
    const all = [...first.sections, ...second.sections]
    expect(first.sliceTitle).toBe(second.sliceTitle)
    expect(first.authorEvidence).toBe(second.authorEvidence)
    expect(all).toHaveLength(22 + 661)
    expect([...new Set(all.map((section) => section.bookNumber))]).toEqual(
      Array.from({ length: 22 }, (_, index) => index + 1),
    )
    const coordinates = new Set(
      all.map(
        (section) => `${section.bookNumber}/${section.chapterNumber}/${section.sectionNumber}`,
      ),
    )
    expect(coordinates.size).toBe(all.length)
    expect(all.filter((section) => section.chapterNumber > 0)).toHaveLength(661)
  })
})

/**
 * Confessions fixture (Outler, CCEL "Confessions and Enchiridion" volume).
 *
 * The body is Confessions alone: 13 word-ordinal BOOK headings and 275 CHAPTER
 * headings. Book XIII prints 1-35, 37, 38; the edition has no CHAPTER XXXVI,
 * and the fixture reproduces that gap rather than smoothing it over.
 */
const CONFESSIONS_BOOK_WORDS = [
  'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN',
  'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN',
]
const CONFESSIONS_CHAPTER_COUNTS = [19, 10, 12, 15, 14, 16, 21, 12, 13, 43, 31, 32, 37]

function romanFor(value: number): string {
  const table: Array<[number, string]> = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let remaining = value
  let out = ''
  for (const [amount, glyph] of table) {
    while (remaining >= amount) {
      out += glyph
      remaining -= amount
    }
  }
  return out
}

function confessionsVolume(): string {
  const out: string[] = [
    'AUGUSTINE: CONFESSIONS',
    '',
    'Introduction by the editor, which is not the work.',
    '',
    'The Confessions of Saint Augustine',
    '',
  ]
  for (let b = 0; b < CONFESSIONS_BOOK_WORDS.length; b++) {
    out.push(`BOOK ${CONFESSIONS_BOOK_WORDS[b]}`, '', `Headnote for book ${b + 1}.`, '')
    for (let i = 0; i < CONFESSIONS_CHAPTER_COUNTS[b]; i++) {
      const number = b === 12 && i >= 35 ? i + 2 : i + 1
      const marker = b === 11 && number === 19 ? ' [487]' : ''
      out.push(`CHAPTER ${romanFor(number)}${marker}`, '', `Body of book ${b + 1} chapter ${number}.`, '')
    }
    out.push('[1] A note for this book.', '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Genesis  1:1', '')
  return out.join('\n')
}

function confessionsSourceRegion(): string {
  const lines = confessionsVolume().split('\n')
  const start = lines.indexOf('The Confessions of Saint Augustine')
  return lines.slice(start, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: Confessions (Outler, 2026-11-23)', () => {
  it('splits the work into 13 books and 275 printed chapters', () => {
    const extracted = extractSections('augustine-confessions', confessionsVolume())
    expect(extracted.sliceTitle).toBe('Confessions')
    expect(extracted.authorEvidence).toBe('Augustine of Hippo')
    expect(extracted.sections).toHaveLength(13 + 275)

    for (let b = 1; b <= 13; b++) {
      const inBook = extracted.sections.filter((section) => section.bookNumber === b)
      expect(inBook.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
      expect(inBook.filter((section) => section.chapterNumber > 0)).toHaveLength(CONFESSIONS_CHAPTER_COUNTS[b - 1])
    }
  })

  it('accepts the printed Book XIII gap (no CHAPTER XXXVI) instead of inventing it', () => {
    const extracted = extractSections('augustine-confessions', confessionsVolume())
    const chapters = extracted.sections
      .filter((section) => section.bookNumber === 13 && section.chapterNumber > 0)
      .map((section) => section.chapterNumber)
    expect(chapters).toContain(35)
    expect(chapters).not.toContain(36)
    expect(chapters).toContain(37)
    expect(chapters).toContain(38)
    expect(chapters).toHaveLength(37)
  })

  it('stores a chapter heading with its footnote marker and not the editor front matter', () => {
    const extracted = extractSections('augustine-confessions', confessionsVolume())
    const chapter = extracted.sections.find(
      (section) => section.bookNumber === 12 && section.chapterNumber === 19,
    )
    expect(chapter?.heading).toBe('CHAPTER XIX [487]')
    expect(chapter?.text.startsWith('Body of book 12 chapter 19.')).toBe(true)
    const opening = extracted.sections[0]
    expect(opening.heading).toBe('BOOK ONE')
    expect(opening.text.startsWith('The Confessions of Saint Augustine')).toBe(true)
    expect(opening.text).not.toContain('Introduction by the editor')
  })

  it('loses no stored text: the rows are the source region minus rule lines', () => {
    const extracted = extractSections('augustine-confessions', confessionsVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const source = packed(confessionsSourceRegion())
    const total = packed(stored)
    expect(total.length).toBe(source.length)
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(total)).toEqual(census(source))
  })

  it('fails closed on a missing book, a missing chapter, an Enchiridion heading or a broken sequence', () => {
    const volume = confessionsVolume()
    expect(() => extractSections('augustine-confessions', volume.replace('BOOK FOUR\n', ''))).toThrow(
      /expected 13 book headings/,
    )
    expect(() =>
      extractSections('augustine-confessions', volume.replace('CHAPTER I\n', '')),
    ).toThrow(/book 1 has 18 chapter headings, expected 19/)
    expect(() =>
      extractSections('augustine-confessions', volume.replace('BOOK TWO\n', 'THE ENCHIRIDION\n\nBOOK TWO\n')),
    ).toThrow(/Enchiridion heading/)
    expect(() =>
      extractSections('augustine-confessions', volume.replace('CHAPTER II\n', 'CHAPTER III\n')),
    ).toThrow(/not in the printed sequence/)
  })
})

/**
 * Enchiridion fixture (Outler, CCEL "Handbook on Faith, Hope, and Love").
 *
 * One book and 33 printed `CHAPTER I.`–`CHAPTER XXXIII.` headings. Chapter XVIII
 * carries the edition's bracketed note (`CHAPTER XVIII [141] : Faith and
 * Works`), which is printed, not a defect. The 122 numbered paragraphs are not
 * headings and are not promoted into one.
 */
function enchiridionVolume(): string {
  const out: string[] = [
    'Handbook on Faith, Hope, and Love',
    '',
    'Saint Augustine',
    '',
    'Translated by Albert C. Outler',
    '',
    'A brief handbook on the proper mode of serving God.',
    '',
  ]
  for (let chapter = 1; chapter <= 33; chapter += 1) {
    const heading =
      chapter === 18
        ? `CHAPTER ${romanFor(chapter)} [141] : Faith and Works`
        : `CHAPTER ${romanFor(chapter)}. Title of chapter ${chapter}`
    out.push(heading, '', `1. Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Genesis  18:4', '')
  return out.join('\n')
}

function enchiridionSourceRegion(): string {
  const lines = enchiridionVolume().split('\n')
  return lines.slice(0, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: Enchiridion (Outler, 2026-11-23)', () => {
  it('splits the one printed book into 33 printed chapters', () => {
    const extracted = extractSections('augustine-enchiridion', enchiridionVolume())
    expect(extracted.sliceTitle).toBe('Enchiridion')
    expect(extracted.authorEvidence).toBe('Augustine of Hippo')
    expect(extracted.sections).toHaveLength(1 + 33)
    expect(new Set(extracted.sections.map((section) => section.bookNumber))).toEqual(new Set([1]))
    expect(extracted.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
    expect(
      extracted.sections.filter((section) => section.chapterNumber > 0).map((section) => section.chapterNumber),
    ).toEqual(Array.from({ length: 33 }, (_, index) => index + 1))
  })

  it('keeps the bracketed chapter XVIII heading exactly as printed', () => {
    const extracted = extractSections('augustine-enchiridion', enchiridionVolume())
    const chapter = extracted.sections.find((section) => section.chapterNumber === 18)
    expect(chapter?.heading).toBe('CHAPTER XVIII [141] : Faith and Works')
    expect(chapter?.structure).toBe('book:1 chapter:18')
    expect(chapter?.text).toBe('1. Body of chapter 18.')
  })

  it('keeps the title page in the opening without storing the title twice', () => {
    const extracted = extractSections('augustine-enchiridion', enchiridionVolume())
    const first = extracted.sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(first.heading).toBe('Handbook on Faith, Hope, and Love')
    expect(first.text).toContain('Saint Augustine')
    expect(first.text).toContain('Translated by Albert C. Outler')
    expect(first.text).not.toContain('Handbook on Faith, Hope, and Love')
  })

  it('loses no stored text: the rows are the source region before Indexes', () => {
    const extracted = extractSections('augustine-enchiridion', enchiridionVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(enchiridionSourceRegion())))
  })

  it('fails closed on a missing chapter, a broken sequence or a missing end marker', () => {
    const volume = enchiridionVolume()
    expect(() =>
      extractSections('augustine-enchiridion', volume.replace('CHAPTER V. Title of chapter 5\n', '')),
    ).toThrow(/expected 33 chapter headings, found 32/)
    expect(() =>
      extractSections(
        'augustine-enchiridion',
        volume.replace('CHAPTER II. Title of chapter 2', 'CHAPTER III. Title of chapter 2'),
      ),
    ).toThrow(/not consecutive|does not read back as printed/)
    expect(() => extractSections('augustine-enchiridion', volume.replace('Indexes', 'Contents'))).toThrow(
      /"Indexes" end marker was not found/,
    )
  })
})

/**
 * On the Incarnation fixture (CCEL, nine chapters).
 *
 * The edition prints `Chapter 1`-`Chapter 9`, each with its title on the next
 * paragraph, and the received 57 numbered paragraphs `(1)`-`(57)` inside. The
 * footnote block after each chapter is content; the `Indexes` apparatus and its
 * `file:///` link list are not. Every chapter prints a title, so a missing one
 * is a failed slice.
 */
function incarnationVolume(): string {
  const out: string[] = [
    'On the Incarnation',
    '',
    'by St. Athanasius',
    '',
    '__________________________________________________________________',
    '',
  ]
  for (let chapter = 1; chapter <= 9; chapter += 1) {
    out.push(
      `Chapter ${chapter}`,
      '',
      `Title of chapter ${chapter}`,
      '',
      `(${chapter * 6 - 5}) Body of chapter ${chapter}.`,
      '',
      `[${chapter}] A printed footnote for chapter ${chapter}.`,
      '',
      '__________________________________________________________________',
      '',
    )
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Genesis  1:1', '')
  return out.join('\n')
}

function incarnationSourceRegion(): string {
  const lines = incarnationVolume().split('\n')
  return lines.slice(0, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: On the Incarnation (CCEL, 2026-11-23)', () => {
  it('splits the one book into the nine printed chapters', () => {
    const extracted = extractSections('athanasius-incarnation', incarnationVolume())
    expect(extracted.sliceTitle).toBe('On the Incarnation')
    expect(extracted.authorEvidence).toBe('Athanasius')
    expect(extracted.sections).toHaveLength(1 + 9)
    expect(new Set(extracted.sections.map((section) => section.bookNumber))).toEqual(new Set([1]))
    expect(
      extracted.sections.filter((section) => section.chapterNumber > 0).map((section) => section.chapterNumber),
    ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('keeps the printed title paragraph in the heading, not in the body', () => {
    const extracted = extractSections('athanasius-incarnation', incarnationVolume())
    const chapter = extracted.sections.find((section) => section.chapterNumber === 3)
    expect(chapter?.heading).toBe('Chapter 3 Title of chapter 3')
    expect(chapter?.structure).toBe('book:1 chapter:3')
    expect(chapter?.text).toBe('(13) Body of chapter 3.\n\n[3] A printed footnote for chapter 3.')
  })

  it('keeps the title page in the opening without storing the title twice', () => {
    const extracted = extractSections('athanasius-incarnation', incarnationVolume())
    const first = extracted.sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(first.heading).toBe('On the Incarnation')
    expect(first.text).toBe('by St. Athanasius')
  })

  it('loses no printed text: the rows equal the region before Indexes, rule lines aside', () => {
    const extracted = extractSections('athanasius-incarnation', incarnationVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) =>
      value
        .split('\n')
        .filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line))
        .join('')
        .replace(/\s+/g, '')
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(incarnationSourceRegion())))
  })

  it('fails closed on a missing chapter, a broken sequence, a missing title or a missing end marker', () => {
    const volume = incarnationVolume()
    expect(() =>
      extractSections('athanasius-incarnation', volume.replace('Chapter 5\n', '')),
    ).toThrow(/expected 9 chapter headings, found 8/)
    expect(() =>
      extractSections('athanasius-incarnation', volume.replace('Chapter 2\n', 'Chapter 3\n')),
    ).toThrow(/not consecutive|does not read back as printed/)
    expect(() =>
      extractSections('athanasius-incarnation', volume.replace('Title of chapter 4\n', '')),
    ).toThrow(/has no printed title paragraph/)
    expect(() => extractSections('athanasius-incarnation', volume.replace('Indexes', 'Contents'))).toThrow(
      /"Indexes" end marker was not found/,
    )
  })
})

/**
 * The Imitation of Christ fixture (Benham, Project Gutenberg #1653).
 *
 * Four printed `THE ... BOOK` headings and 114 printed chapters (25 / 12 / 59 /
 * 18), each chapter label followed by its title paragraph. The title page,
 * contents and introductory note precede the first book and become the single
 * chapter-0 row; each book's two printed heading lines stay at the head of its
 * first chapter's text.
 */
function imitationVolume(): string {
  const out: string[] = [
    'The Imitation of Christ',
    '',
    'by Thomas à Kempis',
    '',
    'Translated by Rev. William Benham',
    '',
    'Contents',
    '',
    'INTRODUCTORY NOTE',
    '',
    'The introductory note.',
    '',
    'THE IMITATION OF CHRIST',
    '',
  ]
  const words = ['FIRST', 'SECOND', 'THIRD', 'FOURTH']
  const counts = [25, 12, 59, 18]
  for (let b = 0; b < 4; b += 1) {
    out.push(`THE ${words[b]} BOOK`, `SUBTITLE OF BOOK ${b + 1}`, '')
    for (let chapter = 1; chapter <= counts[b]; chapter += 1) {
      out.push(
        `CHAPTER ${romanFor(chapter)}`,
        '',
        `Title of book ${b + 1} chapter ${chapter}`,
        '',
        `2. Body of book ${b + 1} chapter ${chapter}.`,
        '',
      )
    }
  }
  return out.join('\n')
}

describe('section extractors: The Imitation of Christ (Benham, 2026-11-23)', () => {
  it('splits four printed books into 114 printed chapters', () => {
    const extracted = extractSections('kempis-imitation', imitationVolume())
    expect(extracted.sliceTitle).toBe('The Imitation of Christ')
    expect(extracted.authorEvidence).toBe('Thomas à Kempis')
    expect(extracted.sections).toHaveLength(1 + 114)
    expect(extracted.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
    expect(
      [1, 2, 3, 4].map(
        (book) => extracted.sections.filter((section) => section.bookNumber === book && section.chapterNumber > 0).length,
      ),
    ).toEqual([25, 12, 59, 18])
    expect(extracted.sections.filter((section) => section.bookNumber === 3 && section.chapterNumber === 1)[0].structure).toBe(
      'book:3 chapter:1',
    )
  })

  it('keeps the chapter title in the heading and the book heading at the head of its first chapter', () => {
    const extracted = extractSections('kempis-imitation', imitationVolume())
    const second = extracted.sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 1)
    expect(second?.heading).toBe('CHAPTER I Title of book 2 chapter 1')
    expect(second?.text.split('\n')[0]).toBe('THE SECOND BOOK')
    expect(second?.text).toContain('SUBTITLE OF BOOK 2')
    expect(second?.text).toContain('2. Body of book 2 chapter 1.')
    const later = extracted.sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 2)
    expect(later?.text).toBe('2. Body of book 2 chapter 2.')
  })

  it('keeps the title page and introductory note in the one opening row', () => {
    const extracted = extractSections('kempis-imitation', imitationVolume())
    const first = extracted.sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(first.heading).toBe('The Imitation of Christ')
    expect(first.text).toContain('by Thomas à Kempis')
    expect(first.text).toContain('The introductory note.')
    expect(first.text).not.toContain('Title of book 1 chapter 1')
  })

  it('loses no printed text', () => {
    const extracted = extractSections('kempis-imitation', imitationVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(imitationVolume())))
  })

  it('fails closed on a missing book, a missing chapter, a broken sequence or a missing title', () => {
    const volume = imitationVolume()
    expect(() => extractSections('kempis-imitation', volume.replace('THE THIRD BOOK\n', ''))).toThrow(
      /expected 4 book headings, found 3/,
    )
    expect(() => extractSections('kempis-imitation', volume.replace('CHAPTER XXV\n', ''))).toThrow(
      /book 1 has 24 chapter headings, expected 25/,
    )
    expect(() => extractSections('kempis-imitation', volume.replace('CHAPTER II\n\nTitle of book 1 chapter 2', 'CHAPTER III\n\nTitle of book 1 chapter 2'))).toThrow(
      /not consecutive|does not read back as printed/,
    )
    expect(() =>
      extractSections('kempis-imitation', volume.replace("Title of book 2 chapter 1\n", '')),
    ).toThrow(/has no printed title paragraph|has no body text/)
  })
})

/**
 * Commentary on Galatians fixture (Graebner, CCEL).
 *
 * The epistle's six chapters print as bare `CHAPTER I`–`CHAPTER VI` headings;
 * the editor's PREFACE and the three-line title block precede them. The Gutenberg
 * #1549 printing of the same translation uses arabic headings and is only a
 * fallback, so it is not what this extractor reads.
 */
function galatiansVolume(): string {
  const out: string[] = [
    'A Commentary',
    "on St. Paul's Epistle",
    'to the Galatians',
    '',
    'by Martin Luther',
    '',
    'PREFACE',
    '',
    'The editor explains the translation.',
    '',
  ]
  for (let chapter = 1; chapter <= 6; chapter += 1) {
    out.push(`CHAPTER ${romanFor(chapter)}`, '', `Verse 1. Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Galatians  1:1', '')
  return out.join('\n')
}

function galatiansSourceRegion(): string {
  const lines = galatiansVolume().split('\n')
  return lines.slice(0, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: Commentary on Galatians (Graebner, 2026-11-23)', () => {
  it('splits the commentary into the epistle\u2019s six printed chapters', () => {
    const extracted = extractSections('luther-galatians-ccel', galatiansVolume())
    expect(extracted.sliceTitle).toBe('Commentary on Galatians')
    expect(extracted.authorEvidence).toBe('Martin Luther')
    expect(extracted.sections).toHaveLength(1 + 6)
    expect(extracted.sections.map((section) => section.chapterNumber)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(extracted.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
  })

  it('addresses a printed chapter and keeps its bare heading', () => {
    const extracted = extractSections('luther-galatians-ccel', galatiansVolume())
    const chapter = extracted.sections.find((section) => section.chapterNumber === 6)
    expect(chapter?.heading).toBe('CHAPTER VI')
    expect(chapter?.structure).toBe('book:1 chapter:6')
    expect(chapter?.text).toBe('Verse 1. Body of chapter 6.')
  })

  it('keeps the title page and PREFACE in the opening without storing the title twice', () => {
    const extracted = extractSections('luther-galatians-ccel', galatiansVolume())
    const first = extracted.sections[0]
    expect(first.heading).toBe("A Commentary on St. Paul's Epistle to the Galatians")
    expect(first.text).toContain('by Martin Luther')
    expect(first.text).toContain('PREFACE')
    expect(first.text).not.toContain("A Commentary on St. Paul's Epistle")
  })

  it('loses no stored text: the rows are the source region before Indexes', () => {
    const extracted = extractSections('luther-galatians-ccel', galatiansVolume())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(galatiansSourceRegion())))
  })

  it('fails closed on a missing chapter, a broken sequence or a missing end marker', () => {
    const volume = galatiansVolume()
    expect(() => extractSections('luther-galatians-ccel', volume.replace('CHAPTER III\n', ''))).toThrow(
      /expected 6 chapter headings, found 5/,
    )
    expect(() =>
      extractSections('luther-galatians-ccel', volume.replace('CHAPTER II\n', 'CHAPTER III\n')),
    ).toThrow(/not consecutive|does not read back as printed/)
    expect(() => extractSections('luther-galatians-ccel', volume.replace('Indexes', 'Contents'))).toThrow(
      /"Indexes" end marker was not found/,
    )
  })
})

// --- Calvin, Commentary on Romans (2026-11-23) ---------------------------
//
// The Owen volume prints the commentary and Calvin's own version of the
// epistle back to back, each with its own CHAPTER 1-16. The fixture mirrors
// that: book 1 is the commentary with its title page, preface, Argument and
// half-title; book 2 is the version, introduced by the printed three-line
// title. The volume's Indexes apparatus must stay outside both.

function calvinRomansVolume(): string {
  const out: string[] = [
    'COMMENTARIES ON THE',
    'EPISTLE OF PAUL THE APOSTLE',
    'TO',
    '',
    'THE ROMANS',
    '',
    'BY JOHN CALVIN',
    '',
    'TRANSLATED AND EDITED',
    '',
    'BY THE REV. JOHN OWEN,',
    '',
    "TRANSLATOR'S PREFACE",
    '',
    'The translator explains the edition.',
    '',
    'EPISTLE TO THE ROMANS.',
    '',
    'THE ARGUMENT',
    '',
    'The argument of the epistle.',
    '',
    'COMMENTARIES ON THE',
    '',
    'EPISTLE OF ST. PAUL TO THE ROMANS.',
    '',
  ]
  for (let chapter = 1; chapter <= 16; chapter += 1) {
    // The source prints a footnote reference on the fifteenth chapter heading.
    const heading = chapter === 15 ? 'CHAPTER 15 [436]' : `CHAPTER ${chapter}`
    out.push(heading, '', `Romans ${chapter}:1-7`, '', `Commentary body for chapter ${chapter}.`, '')
  }
  out.push('A TRANSLATION OF', '', "CALVIN'S VERSION OF", '', 'THE EPISTLE TO THE ROMANS.', '')
  for (let chapter = 1; chapter <= 16; chapter += 1) {
    out.push(`CHAPTER ${chapter}`, '', `Version body for chapter ${chapter}.`, '')
  }
  out.push('END OF THE NEW TRANSLATION', '', 'Indexes', '', 'Index of Scripture References', '')
  return out.join('\n')
}

function calvinRomansSourceRegion(): string {
  const lines = calvinRomansVolume().split('\n')
  return lines.slice(0, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: Calvin, Commentary on Romans (2026-11-23)', () => {
  it('splits the volume into the commentary and the version, each with chapters 1-16', () => {
    const extracted = extractSections('calvin-romans', calvinRomansVolume())
    expect(extracted.sliceTitle).toBe('Commentary on Romans')
    expect(extracted.authorEvidence).toBe('John Calvin')
    expect(extracted.sections).toHaveLength(2 + 32)
    expect(extracted.sections.filter((section) => section.bookNumber === 1)).toHaveLength(17)
    expect(extracted.sections.filter((section) => section.bookNumber === 2)).toHaveLength(17)
    expect(
      extracted.sections
        .filter((section) => section.bookNumber === 1 && section.chapterNumber > 0)
        .map((section) => section.chapterNumber),
    ).toEqual(Array.from({ length: 16 }, (_, index) => index + 1))
    expect(
      extracted.sections
        .filter((section) => section.bookNumber === 2 && section.chapterNumber > 0)
        .map((section) => section.chapterNumber),
    ).toEqual(Array.from({ length: 16 }, (_, index) => index + 1))
  })

  it('keeps the title page, translator preface, Argument and half-title in the commentary opening', () => {
    const first = extractSections('calvin-romans', calvinRomansVolume()).sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(first.heading).toBe('COMMENTARIES ON THE EPISTLE OF PAUL THE APOSTLE TO THE ROMANS')
    expect(first.text).toContain('BY JOHN CALVIN')
    expect(first.text).toContain("TRANSLATOR'S PREFACE")
    expect(first.text).toContain('THE ARGUMENT')
    expect(first.text).toContain('EPISTLE OF ST. PAUL TO THE ROMANS.')
  })

  it('prints the second part under its own title and keeps the footnote on chapter 15', () => {
    const extracted = extractSections('calvin-romans', calvinRomansVolume())
    const versionOpening = extracted.sections.find(
      (section) => section.bookNumber === 2 && section.chapterNumber === 0,
    )
    expect(versionOpening).toMatchObject({
      heading: "A TRANSLATION OF CALVIN'S VERSION OF",
      text: 'THE EPISTLE TO THE ROMANS.',
    })
    const chapter15 = extracted.sections.find(
      (section) => section.bookNumber === 1 && section.chapterNumber === 15,
    )
    expect(chapter15?.heading).toBe('CHAPTER 15 [436]')
  })

  it('loses no stored text and does not store the Indexes apparatus', () => {
    const extracted = extractSections('calvin-romans', calvinRomansVolume())
    const stored = extracted.sections
      .map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(calvinRomansSourceRegion())))
    expect(stored).not.toContain('Index of Scripture References')
  })

  it('fails closed on a missing part title, a missing chapter, a broken sequence or a missing end marker', () => {
    const volume = calvinRomansVolume()
    expect(() => extractSections('calvin-romans', volume.replace('A TRANSLATION OF\n', ''))).toThrow(
      /A TRANSLATION OF/,
    )
    expect(() => extractSections('calvin-romans', volume.replace('CHAPTER 9\n', ''))).toThrow(
      /expected 32 chapter headings \(two 1-16 sequences\), found 31/,
    )
    expect(() =>
      extractSections('calvin-romans', volume.replace('EPISTLE OF ST. PAUL TO THE ROMANS.\n', '')),
    ).toThrow(/half-title/)
    expect(() => extractSections('calvin-romans', volume.replace('Indexes', 'Contents'))).toThrow(
      /"Indexes" end marker was not found/,
    )
  })

  it('parses and builds 34 unique rows through the ordinary provenance path', () => {
    const work = catalogWork('Commentary on Romans')
    const parsed = parseVolume({
      body: calvinRomansVolume(),
      source: work.sources[0],
      work,
      retrievedAt: '2026-11-23T00:00:00.000Z',
    })
    expect(parsed.sections).toHaveLength(34)
    const rows = buildRows(work, parsed)
    expect(rows).toHaveLength(34)
    expect(new Set(rows.map((row) => row.import_key)).size).toBe(34)
    expect(rows.every((row) => row.full_text.trim().length > 0)).toBe(true)
    expect(rows.filter((row) => row.book_number === 2 && row.chapter_number > 0)).toHaveLength(16)
    expect(rows.some((row) => row.source_locator?.includes('chunk:'))).toBe(false)
  })
})

// --- Calvin, Institutes of the Christian Religion (Allen, 2 vols; 2026-11-23)
//
// The sixth American edition of Allen's translation was printed in two
// volumes. Volume I (#45001) prints Books I-III with `Chapter N. Title`
// headings and stops at Book III chapter XIII; Volume II (#64392) resumes
// Book III at chapter XIV, then prints Book IV with its title and argument.
// The fixture mirrors both, including the contents list Volume I prints before
// its first BOOK heading and the apparatus each volume puts after its last
// chapter (Volume I `FOOTNOTES`, Volume II two indexes).

const INSTITUTES_VOL1_CHAPTER_COUNTS = [18, 17, 13]
const INSTITUTES_VOL1_BOOK_TITLES = [
  'BOOK I. ON THE KNOWLEDGE OF GOD THE CREATOR.',
  'BOOK II. ON THE KNOWLEDGE OF GOD THE REDEEMER IN CHRIST, WHICH WAS\nREVEALED FIRST TO THE FATHERS UNDER THE LAW.',
  'BOOK III. ON THE MANNER OF RECEIVING THE GRACE OF CHRIST, THE BENEFITS\nWHICH WE DERIVE FROM IT.',
]

function institutesVolumeOne(): string {
  const out: string[] = [
    'INSTITUTES OF THE CHRISTIAN RELIGION.',
    '',
    'BY',
    '',
    'JOHN CALVIN.',
    '',
    'TRANSLATED FROM THE ORIGINAL LATIN, AND COLLATED WITH THE AUTHOR’S LAST',
    'EDITION IN FRENCH,',
    '',
    'BY JOHN ALLEN.',
    '',
    'SIXTH AMERICAN EDITION, REVISED AND CORRECTED.',
    '',
    'VOL. I.',
    '',
    'CONTENTS',
  ]
  for (let b = 0; b < 3; b++) {
    out.push(`Book ${['I', 'II', 'III'][b]}. A contents heading that is not a body heading.`, '')
    for (let c = 1; c <= INSTITUTES_VOL1_CHAPTER_COUNTS[b]; c++) {
      out.push(`   Chapter ${romansUpTo(c)[c - 1]}. A contents line that must not become a row.`)
    }
  }
  for (let b = 0; b < 3; b++) {
    out.push('', INSTITUTES_VOL1_BOOK_TITLES[b], '', 'Argument.', '', `Argument for book ${b + 1}.`, '')
    for (let c = 1; c <= INSTITUTES_VOL1_CHAPTER_COUNTS[b]; c++) {
      out.push(
        `Chapter ${romansUpTo(c)[c - 1]}. Title of book ${b + 1} chapter ${c}.`,
        '',
        `Body of book ${b + 1} chapter ${c}. ` + BODY,
        '',
      )
    }
  }
  out.push('FOOTNOTES', '', '   1 An endnote that is apparatus, not prose.', '')
  return out.join('\n')
}

function institutesVolumeOneSourceRegion(): string {
  const lines = institutesVolumeOne().split('\n')
  return lines.slice(0, lines.indexOf('FOOTNOTES')).join('\n')
}

const INSTITUTES_VOL2_CHAPTER_COUNTS = [12, 20]
const INSTITUTES_VOL2_FIRST_CHAPTERS = [14, 1]

function institutesVolumeTwo(): string {
  const out: string[] = [
    'Institutes of the Christian Religion',
    '',
    'INSTITUTES OF THE CHRISTIAN RELIGION.',
    '',
    'BY',
    '',
    'JOHN CALVIN.',
    '',
    'TRANSLATED BY JOHN ALLEN.',
    '',
    'VOL. II.',
    '',
    'BOOK III.',
    '',
  ]
  const books: Array<[string, number, string | null]> = [
    ['BOOK III.', 0, null],
    ['BOOK IV.\nON THE EXTERNAL MEANS OR AIDS BY WHICH GOD CALLS US INTO COMMUNION\nWITH CHRIST.', 1, 'Argument for book 4.'],
  ]
  for (const [heading, index, argument] of books) {
    if (index > 0) out.push('', heading, '')
    if (argument) out.push('ARGUMENT.', '', argument, '')
    for (let c = 0; c < INSTITUTES_VOL2_CHAPTER_COUNTS[index]; c++) {
      const chapter = INSTITUTES_VOL2_FIRST_CHAPTERS[index] + c
      out.push(
        `CHAPTER ${romansUpTo(chapter)[chapter - 1]}.`,
        `TITLE OF CHAPTER ${chapter}.`,
        '',
        `Body of book ${index + 3} chapter ${chapter}. ` + BODY,
        '',
      )
    }
  }
  out.push('INDEX OF THE PRINCIPAL MATTERS.', '', 'An index entry.', '', "SCRIPTURE INDEX TO CALVIN'S INSTITUTES.", '')
  return out.join('\n')
}

function institutesVolumeTwoSourceRegion(): string {
  const lines = institutesVolumeTwo().split('\n')
  return lines.slice(0, lines.indexOf('INDEX OF THE PRINCIPAL MATTERS.')).join('\n')
}

describe('section extractors: Institutes, Allen Volume I (2026-11-23)', () => {
  it('splits the three printed books into 48 printed chapters', () => {
    const extracted = extractSections('calvin-institutes', institutesVolumeOne())
    expect(extracted.sliceTitle).toBe('Institutes of the Christian Religion')
    expect(extracted.authorEvidence).toBe('John Calvin')
    expect(extracted.sections).toHaveLength(3 + 48)
    expect(
      [1, 2, 3].map(
        (book) => extracted.sections.filter((section) => section.bookNumber === book && section.chapterNumber > 0).length,
      ),
    ).toEqual(INSTITUTES_VOL1_CHAPTER_COUNTS)
    expect(
      extracted.sections.filter((section) => section.chapterNumber === 0).map((section) => section.bookNumber),
    ).toEqual([1, 2, 3])
  })

  it('keeps the front matter and the printed contents in the Book I opening', () => {
    const first = extractSections('calvin-institutes', institutesVolumeOne()).sections[0]
    expect(first).toMatchObject({ bookNumber: 1, chapterNumber: 0 })
    expect(first.heading).toBe('BOOK I. ON THE KNOWLEDGE OF GOD THE CREATOR.')
    expect(first.text.startsWith('INSTITUTES OF THE CHRISTIAN RELIGION.')).toBe(true)
    expect(first.text).toContain('A contents line that must not become a row.')
    expect(first.text).toContain('Argument for book 1.')
  })

  it('addresses the volume’s last printed chapter and joins a wrapped book heading', () => {
    const extracted = extractSections('calvin-institutes', institutesVolumeOne())
    const last = extracted.sections.find((section) => section.bookNumber === 3 && section.chapterNumber === 13)
    expect(last?.heading).toBe('Chapter XIII. Title of book 3 chapter 13.')
    expect(last?.structure).toBe('book:3 chapter:13')
    expect(last?.text).not.toContain('FOOTNOTES')
    const bookTwo = extracted.sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 0)
    expect(bookTwo?.heading).toBe(
      'BOOK II. ON THE KNOWLEDGE OF GOD THE REDEEMER IN CHRIST, WHICH WAS REVEALED FIRST TO THE FATHERS UNDER THE LAW.',
    )
  })

  it('loses no stored text: the rows are the source region before FOOTNOTES', () => {
    const extracted = extractSections('calvin-institutes', institutesVolumeOne())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    expect(packed(stored).length).toBe(packed(institutesVolumeOneSourceRegion()).length)
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(institutesVolumeOneSourceRegion())))
    expect(stored).not.toContain('An endnote that is apparatus')
  })

  it('fails closed on a missing book, a missing chapter, a skipped numeral or a missing end marker', () => {
    const volume = institutesVolumeOne()
    expect(() => extractSections('calvin-institutes', volume.replace('BOOK III. ', 'BOOK THREE. '))).toThrow(
      /expected 3 printed books \(Volume I\), found 2/,
    )
    expect(() =>
      extractSections('calvin-institutes', volume.replace('Chapter XIII. Title of book 3 chapter 13.\n', '')),
    ).toThrow(/book 3 has 12 chapter headings, expected 13/)
    expect(() =>
      extractSections(
        'calvin-institutes',
        volume.replace('Chapter II. Title of book 2 chapter 2.', 'Chapter III. Title of book 2 chapter 2.'),
      ),
    ).toThrow(/not consecutive/)
    expect(() => extractSections('calvin-institutes', volume.replace('FOOTNOTES', 'NOTES'))).toThrow(/FOOTNOTES/)
  })
})

describe('section extractors: Institutes, Allen Volume II (2026-11-23)', () => {
  it('continues Book III at chapter XIV and prints Book IV with its own opening', () => {
    const extracted = extractSections('calvin-institutes-vol2', institutesVolumeTwo())
    expect(extracted.sections).toHaveLength(1 + 12 + 20)
    expect(
      extracted.sections
        .filter((section) => section.bookNumber === 3)
        .map((section) => section.chapterNumber),
    ).toEqual(Array.from({ length: 12 }, (_, index) => index + 14))
    const bookFour = extracted.sections.find((section) => section.bookNumber === 4 && section.chapterNumber === 0)
    expect(bookFour?.text).toBe('ARGUMENT.\n\nArgument for book 4.')
    expect(extracted.sections.find((section) => section.bookNumber === 4 && section.chapterNumber === 20)?.heading).toBe(
      'CHAPTER XX. TITLE OF CHAPTER 20.',
    )
  })

  it('gives a bare continuation BOOK heading no empty row: chapter XIV claims it', () => {
    const extracted = extractSections('calvin-institutes-vol2', institutesVolumeTwo())
    expect(extracted.sections.some((section) => section.bookNumber === 3 && section.chapterNumber === 0)).toBe(false)
    const chapter = extracted.sections[0]
    expect(chapter).toMatchObject({ bookNumber: 3, chapterNumber: 14 })
    expect(chapter.heading).toBe('CHAPTER XIV. TITLE OF CHAPTER 14.')
    expect(chapter.text.startsWith('Institutes of the Christian Religion')).toBe(true)
    expect(chapter.text).toContain('VOL. II.')
    expect(chapter.text).toContain('BOOK III.')
  })

  it('loses no stored text: the rows are the source region before the index', () => {
    const extracted = extractSections('calvin-institutes-vol2', institutesVolumeTwo())
    const stored = extracted.sections
      .map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
      .join('\n\n')
    const packed = (value: string) => value.replace(/\s+/g, '')
    expect(packed(stored).length).toBe(packed(institutesVolumeTwoSourceRegion()).length)
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    expect(census(packed(stored))).toEqual(census(packed(institutesVolumeTwoSourceRegion())))
    expect(stored).not.toContain('An index entry.')
  })

  it('fails closed on a missing book, a missing chapter, a restart or a missing end marker', () => {
    const volume = institutesVolumeTwo()
    expect(() => extractSections('calvin-institutes-vol2', volume.replace('BOOK IV.', 'BOOK FOUR.'))).toThrow(
      /expected 2 printed books \(Volume II\), found 1/,
    )
    expect(() =>
      extractSections('calvin-institutes-vol2', volume.replace('CHAPTER I.\nTITLE OF CHAPTER 1.\n', '')),
    ).toThrow(/book 4 has 19 chapter headings, expected 20/)
    expect(() =>
      extractSections(
        'calvin-institutes-vol2',
        volume.replace('CHAPTER XXV.\nTITLE OF CHAPTER 25.', 'CHAPTER I.\nTITLE OF CHAPTER 25.'),
      ),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('calvin-institutes-vol2', volume.replace('INDEX OF THE PRINCIPAL MATTERS.', 'INDEX.')),
    ).toThrow(/INDEX OF THE PRINCIPAL MATTERS/)
  })

  it('pairs with Volume I as one work of 4 books and 84 rows with disjoint keys', () => {
    const first = extractSections('calvin-institutes', institutesVolumeOne())
    const second = extractSections('calvin-institutes-vol2', institutesVolumeTwo())
    const all = [...first.sections, ...second.sections]
    expect(first.sliceTitle).toBe(second.sliceTitle)
    expect(first.authorEvidence).toBe(second.authorEvidence)
    expect(all).toHaveLength(4 + 80)
    expect([
      ...new Set(all.filter((section) => section.chapterNumber === 0).map((section) => section.bookNumber)),
    ]).toEqual([1, 2, 3, 4])
    expect([
      ...new Set(all.filter((section) => section.chapterNumber > 0).map((section) => section.bookNumber)),
    ]).toEqual([1, 2, 3, 4])
    // Book III runs 1-25 across the volume boundary; it never restarts.
    expect(
      [
        ...new Set(
          all
            .filter((section) => section.bookNumber === 3 && section.chapterNumber > 0)
            .map((section) => section.chapterNumber),
        ),
      ],
    ).toEqual(Array.from({ length: 25 }, (_, index) => index + 1))
    const coordinates = all.map((section) => `${section.bookNumber}/${section.chapterNumber}/${section.sectionNumber}`)
    expect(new Set(coordinates).size).toBe(coordinates.length)
  })

  it('builds 84 unique rows through the ordinary provenance path with no chunk locators', () => {
    const catalogEntry = CCEL_CATALOG.find((entry) => entry.title === 'Institutes of the Christian Religion')
    if (!catalogEntry) throw new Error('catalog has no Institutes of the Christian Religion')
    const work: WorkDefinition = {
      ...catalogEntry,
      minExpectedChars: 100,
      sources: catalogEntry.sources.filter((source) => source.sections),
    }
    expect(work.combineSources).toBe(true)
    expect(work.sources).toHaveLength(2)
    const gutenberg = (ebook: number, body: string) =>
      `*** START OF THE PROJECT GUTENBERG EBOOK ${ebook} ***\n\n${body}\n\n*** END OF THE PROJECT GUTENBERG EBOOK ${ebook} ***\n`
    const rows = work.sources.flatMap((source) => {
      const body =
        source.sections?.extractor === 'calvin-institutes'
          ? gutenberg(45001, institutesVolumeOne())
          : gutenberg(64392, institutesVolumeTwo())
      return buildRows(work, parseVolume({ body, source, work, retrievedAt: '2026-11-23T00:00:00.000Z' }))
    })
    expect(rows).toHaveLength(84)
    expect(new Set(rows.map((row) => row.import_key)).size).toBe(84)
    expect(new Set(rows.map((row) => `${row.book_number}/${row.chapter_number}/${row.section_number}`)).size).toBe(84)
    expect(rows.some((row) => row.source_locator?.includes('chunk:'))).toBe(false)
    expect(rows.filter((row) => row.chapter_number === 0)).toHaveLength(4)
    expect(new Set(rows.map((row) => row.source_edition)).size).toBe(2)
  })
})

/**
 * Commentary on Genesis fixture (Calvin Translation Society, John King, 1847).
 *
 * CCEL publishes the two printed volumes as `calcom01` and `calcom02`. Volume I
 * prints the title page, translator's preface and chapters 1-23; Volume II
 * prints chapters 24-50 with no second preface. The chapter labels vary in case
 * and terminal punctuation in the real download (`Chapter 1`, `CHAPTER 2.`,
 * `chapter 33.`, `CHAPTER 35`), so the fixture reproduces that variation.
 */
function genesisTitlePage(volumeWord: 'FIRST' | 'SECOND'): string[] {
  return [
    'COMMENTARIES',
    '',
    'ON',
    '',
    'THE FIRST BOOK OF MOSES',
    '',
    'CALLED',
    '',
    'GENESIS',
    '',
    'BY JOHN CALVIN',
    '',
    'TRANSLATED FROM THE ORIGINAL LATIN, AND COMPARED',
    'WITH THE FRENCH EDITION,',
    '',
    'BY THE REV. JOHN KING, M.A.,',
    '',
    "OF QUEEN'S COLLEGE, CAMBRIDGE, INCUMBENT OF CHRIST'S CHURCH, HULL",
    '',
    `VOLUME ${volumeWord}`,
    '',
    'CHRISTIAN CLASSICS ETHEREAL LIBRARY',
    '',
  ]
}

function genesisVolumeOne(): string {
  const out = [
    ...genesisTitlePage('FIRST'),
    "Translator's Preface",
    '',
    'The translator explains the edition.',
    '',
  ]
  for (let chapter = 1; chapter <= 23; chapter += 1) {
    out.push(chapter === 1 ? 'Chapter 1' : `CHAPTER ${chapter}.`, '', `Genesis ${chapter}:1-31`, '', `Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Genesis  1:1', '')
  return out.join('\n')
}

function genesisVolumeTwo(): string {
  const out = [...genesisTitlePage('SECOND')]
  for (let chapter = 24; chapter <= 50; chapter += 1) {
    const label =
      chapter === 33 ? 'chapter 33.' : chapter === 35 ? 'CHAPTER 35' : `CHAPTER ${chapter}.`
    out.push(label, '', `Genesis ${chapter}:1-31`, '', `Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'Genesis  24:1', '')
  return out.join('\n')
}

function genesisSourceRegion(volume: string): string {
  const lines = volume.split('\n')
  return lines.slice(0, lines.indexOf('Indexes')).join('\n')
}

describe('section extractors: Calvin, Commentary on Genesis (King, 2026-11-23)', () => {
  it('splits the two volumes into one opening row and 50 printed chapters', () => {
    const first = extractSections('calvin-genesis', genesisVolumeOne())
    expect(first.sliceTitle).toBe('Commentary on Genesis')
    expect(first.authorEvidence).toBe('John Calvin')
    expect(first.sections).toHaveLength(1 + 23)
    expect(first.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, sectionNumber: 0 })
    expect(first.sections[0].heading).toBe('COMMENTARIES ON THE FIRST BOOK OF MOSES CALLED GENESIS')
    expect(first.sections[0].structure).toBe('book:1')

    const second = extractSections('calvin-genesis-vol2', genesisVolumeTwo())
    expect(second.sections).toHaveLength(27)
    expect(second.sections[0].chapterNumber).toBe(24)
    expect(second.sections.at(-1)?.chapterNumber).toBe(50)
    expect(second.sections.at(-1)?.structure).toBe('book:1 chapter:50')

    const coordinates = [...first.sections, ...second.sections].map(
      (section) => `${section.bookNumber}/${section.chapterNumber}/${section.sectionNumber}`,
    )
    expect(coordinates).toHaveLength(51)
    expect(new Set(coordinates).size).toBe(51)
  })

  it('keeps the title page, translator preface and CCEL imprint in the one opening row', () => {
    const first = extractSections('calvin-genesis', genesisVolumeOne()).sections[0]
    expect(first.text).toContain('BY JOHN CALVIN')
    expect(first.text).toContain('BY THE REV. JOHN KING, M.A.,')
    expect(first.text).toContain('VOLUME FIRST')
    expect(first.text).toContain('The translator explains the edition.')
    expect(first.text).not.toContain('Body of chapter 1')
  })

  it('claims Volume II’s own title page with chapter 24, inventing no second opening', () => {
    const second = extractSections('calvin-genesis-vol2', genesisVolumeTwo()).sections
    expect(second.filter((section) => section.chapterNumber === 0)).toHaveLength(0)
    expect(second[0].heading).toBe('CHAPTER 24.')
    expect(second[0].text.split('\n')[0]).toBe('COMMENTARIES')
    expect(second[0].text).toContain('VOLUME SECOND')
    expect(second[0].text).toContain('Body of chapter 24.')
  })

  it('reads the mixed-case, unpunctuated chapter labels as their printed ordinals', () => {
    const second = extractSections('calvin-genesis-vol2', genesisVolumeTwo()).sections
    const thirtyThree = second.find((section) => section.chapterNumber === 33)
    const thirtyFive = second.find((section) => section.chapterNumber === 35)
    expect(thirtyThree?.heading).toBe('chapter 33.')
    expect(thirtyFive?.heading).toBe('CHAPTER 35')
    expect(thirtyThree?.text).toContain('Body of chapter 33.')
    expect(thirtyFive?.text).toContain('Body of chapter 35.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    for (const [extractor, volume] of [
      ['calvin-genesis', genesisVolumeOne()],
      ['calvin-genesis-vol2', genesisVolumeTwo()],
    ] as const) {
      const stored = extractSections(extractor, volume)
        .sections.map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
        .join('\n\n')
      expect(census(stored)).toEqual(census(genesisSourceRegion(volume)))
    }
  })

  it('fails closed on a missing title line, volume word, chapter, sequence or end marker', () => {
    const first = genesisVolumeOne()
    expect(() => extractSections('calvin-genesis', first.replace('GENESIS\n', 'EXODUS\n'))).toThrow(/GENESIS/)
    expect(() => extractSections('calvin-genesis', first.replace('VOLUME FIRST\n', ''))).toThrow(/VOLUME FIRST/)

    const second = genesisVolumeTwo()
    expect(() => extractSections('calvin-genesis-vol2', second.replace('CHAPTER 25.\n', ''))).toThrow(
      /expected 27 chapter headings, found 26/,
    )
    expect(() => extractSections('calvin-genesis-vol2', second.replace('CHAPTER 26.', 'CHAPTER 25.'))).toThrow(
      /not consecutive/,
    )
    expect(() => extractSections('calvin-genesis-vol2', second.replace('Indexes', 'INDEXES.'))).toThrow(/Indexes/)
  })
})

/**
 * Commentary on the Book of Psalms fixture (James Anderson's translation, as
 * CCEL publishes it). CCEL prints the five volumes as `calcom08`-`calcom12`;
 * the Psalm numbers continue across the seams (1-35, 36-66, 67-92, 93-119,
 * 120-150), so the printed volume is the book and the Psalm is the chapter.
 *
 * The real headings vary: `PSALM 1.`, `Psalm 36`, `PSALM 66`, and
 * `PSALM 71 [100]` all occur, and each group of Psalms is preceded by a
 * plural range heading (`PSALMS 1-5.`) that is not an ordinal. Volume V's
 * download continues with a metrical paraphrase, which the fixture includes
 * after the commentary's end marker to prove it is not stored.
 */
function psalmsTitlePage(volumeWord: 'FIRST' | 'SECOND' | 'THIRD' | 'FOURTH' | 'FIFTH'): string[] {
  return [
    'COMMENTARY',
    '',
    'ON',
    '',
    'THE BOOK OF PSALMS',
    '',
    'BY JOHN CALVIN',
    '',
    'TRANSLATED FROM THE ORIGINAL LATIN, AND COLLATED',
    'WITH THE AUTHOR’S FRENCH VERSION,',
    '',
    'BY THE REV. JAMES ANDERSON',
    '',
    `VOLUME ${volumeWord}`,
    '',
    'CHRISTIAN CLASSICS ETHEREAL LIBRARY',
    '',
  ]
}

const PSALMS_VOLUMES = [
  { extractor: 'calvin-psalms', word: 'FIRST', book: 1, start: 1, count: 35 },
  { extractor: 'calvin-psalms-vol2', word: 'SECOND', book: 2, start: 36, count: 31 },
  { extractor: 'calvin-psalms-vol3', word: 'THIRD', book: 3, start: 67, count: 26 },
  { extractor: 'calvin-psalms-vol4', word: 'FOURTH', book: 4, start: 93, count: 27 },
  { extractor: 'calvin-psalms-vol5', word: 'FIFTH', book: 5, start: 120, count: 31 },
] as const

function psalmsVolume(volume: (typeof PSALMS_VOLUMES)[number]): string {
  const out = [...psalmsTitlePage(volume.word)]
  if (volume.book === 1) out.push('INTRODUCTORY NOTICE', '', 'The general introduction to the Psalter.', '')
  if (volume.book === 5) out.push("TRANSLATOR'S PREFACE", '', 'The translator explains the fifth volume.', '')
  out.push('PSALMS ' + volume.start + '-' + (volume.start + 4) + '.', '')
  for (let index = 0; index < volume.count; index += 1) {
    const psalm = volume.start + index
    const label =
      psalm === 36 ? 'Psalm 36' : psalm === 71 ? 'PSALM 71 [100]' : psalm === 66 ? 'PSALM 66' : `PSALM ${psalm}.`
    out.push(label, '', `Psalm ${psalm}:1-6`, '', `Body of Psalm ${psalm}.`, '')
  }
  if (volume.book === 5) {
    out.push('A NEW TRANSLATION OF', '', 'THE BOOK OF PSALMS.', '', 'PSALMS 1-35', '', 'Metrical paraphrase.', '')
  } else {
    out.push('Indexes', '', 'Index of Scripture References', '', 'Psalms  1:1', '')
  }
  return out.join('\n')
}

function psalmsSourceRegion(volume: (typeof PSALMS_VOLUMES)[number]): string {
  const lines = psalmsVolume(volume).split('\n')
  const anchor = volume.book === 5 ? 'A NEW TRANSLATION OF' : 'Indexes'
  return lines.slice(0, lines.indexOf(anchor)).join('\n')
}

describe('section extractors: Calvin, Commentary on the Book of Psalms (Anderson, 2026-11-23)', () => {
  it('splits each printed volume into one opening row and its consecutive Psalms', () => {
    for (const volume of PSALMS_VOLUMES) {
      const extraction = extractSections(volume.extractor, psalmsVolume(volume))
      expect(extraction.sliceTitle).toBe('Commentary on the Book of Psalms')
      expect(extraction.authorEvidence).toBe('John Calvin')
      expect(extraction.sections).toHaveLength(1 + volume.count)
      expect(extraction.sections[0]).toMatchObject({
        bookNumber: volume.book,
        chapterNumber: 0,
        sectionNumber: 0,
        heading: 'COMMENTARY ON THE BOOK OF PSALMS',
        structure: `volume:${volume.book}`,
      })
      const psalms = extraction.sections.slice(1)
      expect(psalms[0].chapterNumber).toBe(volume.start)
      expect(psalms.at(-1)?.chapterNumber).toBe(volume.start + volume.count - 1)
      expect(psalms.at(-1)?.structure).toBe(`volume:${volume.book} psalm:${volume.start + volume.count - 1}`)
    }
  })

  it('numbers the Psalms 1-150 once across the five books', () => {
    const all = PSALMS_VOLUMES.flatMap((volume) =>
      extractSections(volume.extractor, psalmsVolume(volume)).sections,
    )
    expect(all).toHaveLength(155)
    const psalms = all.filter((section) => section.chapterNumber > 0).map((section) => section.chapterNumber)
    expect(psalms).toEqual(Array.from({ length: 150 }, (_, index) => index + 1))
  })

  it('keeps each volume title page and its preface in the volume opening', () => {
    const first = extractSections('calvin-psalms', psalmsVolume(PSALMS_VOLUMES[0])).sections[0]
    expect(first.text).toContain('BY THE REV. JAMES ANDERSON')
    expect(first.text).toContain('VOLUME FIRST')
    expect(first.text).toContain('The general introduction to the Psalter.')
    expect(first.text).not.toContain('Body of Psalm 1')

    const fifth = extractSections('calvin-psalms-vol5', psalmsVolume(PSALMS_VOLUMES[4])).sections[0]
    expect(fifth.text).toContain('VOLUME FIFTH')
    expect(fifth.text).toContain('The translator explains the fifth volume.')
  })

  it('reads `Psalm 36`, `PSALM 66` and `PSALM 71 [100]` as printed ordinals', () => {
    const second = extractSections('calvin-psalms-vol2', psalmsVolume(PSALMS_VOLUMES[1])).sections
    expect(second.find((section) => section.chapterNumber === 36)?.heading).toBe('Psalm 36')
    expect(second.find((section) => section.chapterNumber === 66)?.heading).toBe('PSALM 66')
    const third = extractSections('calvin-psalms-vol3', psalmsVolume(PSALMS_VOLUMES[2])).sections
    expect(third.find((section) => section.chapterNumber === 71)?.heading).toBe('PSALM 71 [100]')
  })

  it('does not let the plural range heading or a verse sub-heading become a Psalm', () => {
    const second = extractSections('calvin-psalms-vol2', psalmsVolume(PSALMS_VOLUMES[1])).sections
    expect(second.filter((section) => section.chapterNumber > 0)).toHaveLength(31)
    expect(second.find((section) => section.chapterNumber === 36)?.text).toContain('Psalm 36:1-6')
  })

  it('ends Volume V at the metrical paraphrase and stores none of it', () => {
    const fifth = extractSections('calvin-psalms-vol5', psalmsVolume(PSALMS_VOLUMES[4])).sections
    expect(fifth).toHaveLength(32)
    expect(fifth.at(-1)?.chapterNumber).toBe(150)
    const stored = fifth.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    expect(stored).not.toContain('Metrical paraphrase')
    expect(stored).not.toContain('A NEW TRANSLATION OF')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    for (const volume of PSALMS_VOLUMES) {
      const stored = extractSections(volume.extractor, psalmsVolume(volume))
        .sections.map((section) => `${section.heading}\n\n${section.text}`)
        .join('\n\n')
      expect(census(stored)).toEqual(census(psalmsSourceRegion(volume)))
    }
  })

  it('fails closed on a wrong translator, missing Psalm, broken sequence or missing end marker', () => {
    const second = psalmsVolume(PSALMS_VOLUMES[1])
    expect(() => extractSections('calvin-psalms-vol2', second.replace('BY THE REV. JAMES ANDERSON\n', ''))).toThrow(
      /JAMES ANDERSON/,
    )
    expect(() => extractSections('calvin-psalms-vol2', second.replace('Psalm 36\n', ''))).toThrow(
      /expected 31 Psalm headings, found 30/,
    )
    expect(() => extractSections('calvin-psalms-vol2', second.replace('PSALM 38.', 'PSALM 37.'))).toThrow(
      /not consecutive/,
    )
    expect(() => extractSections('calvin-psalms-vol2', second.replace('Indexes', 'INDEXES.'))).toThrow(/Indexes/)
    const fifth = psalmsVolume(PSALMS_VOLUMES[4])
    expect(() => extractSections('calvin-psalms-vol5', fifth.replace('A NEW TRANSLATION OF\n', ''))).toThrow(
      /A NEW TRANSLATION OF/,
    )
  })
})

/**
 * Four Discourses Against the Arians fixture (NPNF2-04, Schaff, 1892).
 *
 * The printed chapters run continuously through Discourses I-III
 * (`Chapter I.`-`Chapter XXX.`), and Discourse IV prints no chapter heading at
 * all, only numbered paragraphs. The fixture reproduces that asymmetry with
 * the real chapter split: I-XIII under Discourse I, XIV-XXII under II,
 * XXIII-XXX under III, then Discourse IV with no chapter.
 */
function fourDiscoursesVolume(): string {
  const out = [
    'A SELECT LIBRARY',
    '',
    'Four Discourses Against the Arians.',
    '',
    'Discourse I.',
    '',
    '------------------------',
    '',
  ]
  const plan = [
    { book: 1, chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] },
    { book: 2, chapters: [14, 15, 16, 17, 18, 19, 20, 21, 22] },
    { book: 3, chapters: [23, 24, 25, 26, 27, 28, 29, 30] },
  ]
  for (const { book, chapters } of plan) {
    if (book > 1) out.push(`Discourse ${toRoman(book)}.`, '', '------------------------', '')
    for (const chapter of chapters) {
      out.push(
        `Chapter ${toRoman(chapter)}.--Summary of chapter ${chapter}.`,
        '',
        `Body of chapter ${chapter}.`,
        '',
      )
    }
  }
  out.push(
    'Discourse IV.',
    '',
    '------------------------',
    '',
    '§§1-5. The substantiality of the Word proved from Scripture.',
    '',
    '1. The Word is God from God.',
    '',
    '2. Therefore the Word is not a creature.',
    '',
    'Introduction to de Synodis.',
    '',
    '------------------------',
    '',
    'Body of the next work.',
    '',
  )
  return out.join('\n')
}

function fourDiscoursesSourceRegion(): string {
  const lines = fourDiscoursesVolume().split('\n')
  return lines
    .slice(lines.indexOf('Four Discourses Against the Arians.'), lines.indexOf('Introduction to de Synodis.'))
    .filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line))
    .join('\n')
}

describe('section extractors: Athanasius, Four Discourses Against the Arians (NPNF2-04, 2026-11-23)', () => {
  it('stores four books: 30 printed chapters under three Discourses and Discourse IV as chapter 0', () => {
    const extraction = extractSections('athanasius-four-discourses', fourDiscoursesVolume())
    expect(extraction.sliceTitle).toBe('Four Discourses Against the Arians')
    expect(extraction.authorEvidence).toBe('Athanasius')
    expect(extraction.sections).toHaveLength(31)
    expect(extraction.sections.filter((section) => section.bookNumber === 1)).toHaveLength(13)
    expect(extraction.sections.filter((section) => section.bookNumber === 2)).toHaveLength(9)
    expect(extraction.sections.filter((section) => section.bookNumber === 3)).toHaveLength(8)
    expect(extraction.sections.filter((section) => section.bookNumber === 4)).toHaveLength(1)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(1)
    expect(extraction.sections.at(-1)).toMatchObject({
      bookNumber: 4,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: 'Discourse IV.',
      structure: 'discourse:4',
    })
  })

  it('numbers the chapters continuously across the first three Discourses', () => {
    const sections = extractSections('athanasius-four-discourses', fourDiscoursesVolume()).sections
    expect(sections.filter((section) => section.chapterNumber > 0).map((section) => section.chapterNumber)).toEqual(
      Array.from({ length: 30 }, (_, index) => index + 1),
    )
    expect(sections.find((section) => section.chapterNumber === 14)?.bookNumber).toBe(2)
    expect(sections.find((section) => section.chapterNumber === 23)?.bookNumber).toBe(3)
    expect(sections.find((section) => section.chapterNumber === 30)?.structure).toBe('discourse:3 chapter:30')
  })

  it('keeps the work title and each Discourse heading with the row that follows it', () => {
    const sections = extractSections('athanasius-four-discourses', fourDiscoursesVolume()).sections
    expect(sections[0].text).toContain('Four Discourses Against the Arians.')
    expect(sections[0].text).toContain('Discourse I.')
    const fourteenth = sections.find((section) => section.chapterNumber === 14)
    expect(fourteenth?.text).toContain('Discourse II.')
    expect(fourteenth?.text).toContain('Body of chapter 14')
    const second = sections.find((section) => section.chapterNumber === 2)
    expect(second?.text).not.toContain('Discourse II.')
  })

  it('keeps all of Discourse IV in its one row, with no invented chapter', () => {
    const fourth = extractSections('athanasius-four-discourses', fourDiscoursesVolume()).sections.at(-1)!
    expect(fourth.text).toContain('§§1-5. The substantiality of the Word proved from Scripture.')
    expect(fourth.text).toContain('2. Therefore the Word is not a creature.')
    expect(fourth.text).not.toContain('Introduction to de Synodis.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const stored = extractSections('athanasius-four-discourses', fourDiscoursesVolume())
      .sections.map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    expect(census(stored)).toEqual(census(fourDiscoursesSourceRegion()))
  })

  it('fails closed on a missing Discourse, a missing or repeated chapter, a chapter after Discourse IV or a missing end marker', () => {
    const volume = fourDiscoursesVolume()
    expect(() => extractSections('athanasius-four-discourses', volume.replace('Discourse III.\n', ''))).toThrow(
      /expected 4 Discourse headings, found 3/,
    )
    expect(() =>
      extractSections('athanasius-four-discourses', volume.replace('Chapter II.--Summary of chapter 2.\n', '')),
    ).toThrow(/expected 30 chapter headings, found 29/)
    expect(() =>
      extractSections(
        'athanasius-four-discourses',
        volume.replace('Chapter III.--Summary of chapter 3.', 'Chapter II.--Summary of chapter 3.'),
      ),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections(
        'athanasius-four-discourses',
        volume.replace('Discourse IV.\n', 'Discourse IV.\n\nChapter XXXI.--An invented chapter.'),
      ),
    ).toThrow(/expected 30 chapter headings, found 31|appears after "Discourse IV/)
    expect(() =>
      extractSections('athanasius-four-discourses', volume.replace('Introduction to de Synodis.\n', '')),
    ).toThrow(/Introduction to de Synodis/)
  })
})

/**
 * Religious Affections fixture (CCEL). The work is `IN THREE PARTS`; Part I
 * prints no chapter ordinal, and Parts II and III each print twelve numbered
 * signs, each preceded by the horizontal rule the edition sets between
 * sections. Part II's introduction also contains run-in `I.`/`II.`
 * enumerations, which are not signs because no rule precedes them.
 */
function affectionsVolume(): string {
  const out = [
    'A TREATISE',
    '',
    'CONCERNING',
    '',
    'RELIGIOUS AFFECTIONS.',
    '',
    'IN THREE PARTS.',
    '',
    'BY',
    '',
    'JONATHAN EDWARDS',
    '',
    '------------------------',
    '',
    'INTRODUCTION.',
    '',
    'There is no question of greater importance.',
    '',
    'II. The second thing proposed.',
    '',
    '------------------------',
    '',
    'PART 1.',
    '',
    'CONCERNING THE NATURE OF THE AFFECTIONS.',
    '',
    'Body of Part 1.',
    '',
    '------------------------',
    '',
    'PART II.',
    '',
    'SHOWING WHAT ARE NO CERTAIN SIGNS.',
    '',
    'I. I would mention some things.',
    '',
    'II. I would observe some things.',
    '',
  ]
  for (let sign = 1; sign <= 12; sign += 1) {
    out.push('------------------------', '', `${toRoman(sign)}. Sign ${sign} of Part II.`, '', `Body of sign ${sign}.`, '')
  }
  out.push('------------------------', '', 'PART III.', '', 'SHOWING WHAT ARE CERTAIN SIGNS.', '', 'Intro to Part III.', '')
  for (let sign = 1; sign <= 12; sign += 1) {
    out.push('------------------------', '', `${toRoman(sign)}. Sign ${sign} of Part III.`, '', `Body of sign ${sign}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', '1 John  4:7', '')
  return out.join('\n')
}

function affectionsSourceRegion(): string {
  const lines = affectionsVolume().split('\n')
  return lines
    .slice(lines.indexOf('A TREATISE'), lines.indexOf('Indexes'))
    .filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line))
    .join('\n')
}

describe('section extractors: Edwards, Religious Affections (CCEL, 2026-11-23)', () => {
  it('stores three Parts and the twelve signs of Parts II and III', () => {
    const extraction = extractSections('edwards-affections', affectionsVolume())
    expect(extraction.sliceTitle).toBe('Religious Affections')
    expect(extraction.authorEvidence).toBe('Jonathan Edwards')
    expect(extraction.sections).toHaveLength(27)
    expect(extraction.sections.filter((section) => section.bookNumber === 1)).toHaveLength(1)
    expect(extraction.sections.filter((section) => section.bookNumber === 2)).toHaveLength(13)
    expect(extraction.sections.filter((section) => section.bookNumber === 3)).toHaveLength(13)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 0,
      heading: 'A TREATISE CONCERNING RELIGIOUS AFFECTIONS. IN THREE PARTS. BY JONATHAN EDWARDS',
      structure: 'part:1',
    })
    expect(extraction.sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 0)?.heading).toBe(
      'PART II.',
    )
    expect(extraction.sections.find((section) => section.bookNumber === 3 && section.chapterNumber === 0)?.heading).toBe(
      'PART III.',
    )
  })

  it('numbers both sign runs 1-12 and ignores rule-less run-in enumerations', () => {
    const sections = extractSections('edwards-affections', affectionsVolume()).sections
    expect(sections.filter((section) => section.bookNumber === 2 && section.chapterNumber > 0).map((s) => s.chapterNumber)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    )
    expect(sections.filter((section) => section.bookNumber === 3 && section.chapterNumber > 0).map((s) => s.chapterNumber)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    )
    const partTwoOpening = sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 0)!
    expect(partTwoOpening.text).toContain('I. I would mention some things.')
    expect(partTwoOpening.text).toContain('II. I would observe some things.')
  })

  it('keeps the title page, Introduction and the whole of Part I in Book 1', () => {
    const first = extractSections('edwards-affections', affectionsVolume()).sections[0]
    expect(first.text).toContain('INTRODUCTION.')
    expect(first.text).toContain('PART 1.')
    expect(first.text).toContain('Body of Part 1.')
    expect(first.text).not.toContain('PART II.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const stored = extractSections('edwards-affections', affectionsVolume())
      .sections.map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    expect(census(stored)).toEqual(census(affectionsSourceRegion()))
  })

  it('fails closed on a missing title line, Part, sign or end marker', () => {
    const volume = affectionsVolume()
    expect(() => extractSections('edwards-affections', volume.replace('A TREATISE\n', 'A DISCOURSE\n'))).toThrow(
      /A TREATISE/,
    )
    expect(() => extractSections('edwards-affections', volume.replace('PART II.\n', ''))).toThrow(
      /expected 3 Part headings, found 2/,
    )
    expect(() =>
      extractSections('edwards-affections', volume.replace('------------------------\n\nII. Sign 2 of Part II.\n', '')),
    ).toThrow(/Part II should print 12 numbered signs, found 11/)
    expect(() =>
      extractSections(
        'edwards-affections',
        volume.replace('III. Sign 3 of Part III.', 'II. Sign 3 of Part III.'),
      ),
    ).toThrow(/Part III signs are not consecutive/)
    expect(() => extractSections('edwards-affections', volume.replace('Indexes', 'INDEXES.'))).toThrow(/Indexes/)
  })
})

/**
 * The Death of Death in the Death of Christ fixture (CCEL, Banner of Truth
 * 1967). The title page prints the Latin and English titles and `In four
 * parts.`; each part opens with a centred `Book I.`-`Book IV.` heading and its
 * chapters restart at `Chapter I.`. The chapter counts are 8 / 5 / 11 / 7, and
 * the printed `Analysis.` summarises them with run-in text that must not be
 * read as headings.
 */
function owenDeathVolume(): string {
  const out = [
    'Salus electorum, sanguis Jesu;',
    '',
    'or,',
    '',
    'the death of death in the death of Christ:',
    '',
    'a treatise of the redemption and reconciliation that is in the blood of',
    'Christ;',
    '',
    'In four parts.',
    '',
    '1. Declaring the eternal counsel.',
    '',
    '------------------------',
    '',
    'Analysis.',
    '',
    'Chapter I. treats in general of the end of the death of Christ. -- Ed.',
    '',
    'To the Right Honourable Robert, Earl of Warwick.',
    '',
    'My Lord, the dedication.',
    '',
  ]
  const plan = [8, 5, 11, 7]
  for (let book = 1; book <= 4; book += 1) {
    out.push('------------------------', '', `Book ${toRoman(book)}.`, '')
    for (let chapter = 1; chapter <= plan[book - 1]; chapter += 1) {
      out.push(`Chapter ${toRoman(chapter)}.`, '', `Subtitle of ${book}/${chapter}.`, '', `Body of ${book}/${chapter}.`, '')
    }
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'John  3:16', '')
  return out.join('\n')
}

function owenDeathSourceRegion(): string {
  const lines = owenDeathVolume().split('\n')
  return lines
    .slice(lines.indexOf('Salus electorum, sanguis Jesu;'), lines.indexOf('Indexes'))
    .filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line))
    .join('\n')
}

describe('section extractors: Owen, The Death of Death (CCEL, 2026-11-23)', () => {
  it('stores four Books and the 31 printed chapters, restarting each book at I', () => {
    const extraction = extractSections('owen-death-of-death', owenDeathVolume())
    expect(extraction.sliceTitle).toBe('The Death of Death in the Death of Christ')
    expect(extraction.authorEvidence).toBe('John Owen')
    expect(extraction.sections).toHaveLength(32)
    expect(extraction.sections.filter((section) => section.bookNumber === 1)).toHaveLength(9)
    expect(extraction.sections.filter((section) => section.bookNumber === 2)).toHaveLength(5)
    expect(extraction.sections.filter((section) => section.bookNumber === 3)).toHaveLength(11)
    expect(extraction.sections.filter((section) => section.bookNumber === 4)).toHaveLength(7)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 0,
      heading: 'Salus electorum, sanguis Jesu; or, the death of death in the death of Christ:',
      structure: 'book:1',
    })
    for (const book of [2, 3, 4]) {
      expect(extraction.sections.find((s) => s.bookNumber === book && s.chapterNumber === 1)?.text).toContain(
        `Book ${toRoman(book)}.`,
      )
    }
  })

  it('does not read the Analysis summary run-ins as chapter headings', () => {
    const first = extractSections('owen-death-of-death', owenDeathVolume()).sections[0]
    expect(first.text).toContain('Chapter I. treats in general of the end of the death of Christ.')
    expect(first.text).toContain('My Lord, the dedication.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const stored = extractSections('owen-death-of-death', owenDeathVolume())
      .sections.map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    expect(census(stored)).toEqual(census(owenDeathSourceRegion()))
  })

  it('fails closed on a missing title, Book, chapter or end marker', () => {
    const volume = owenDeathVolume()
    expect(() =>
      extractSections('owen-death-of-death', volume.replace('Salus electorum, sanguis Jesu;\n', '')),
    ).toThrow(/Salus electorum/)
    expect(() => extractSections('owen-death-of-death', volume.replace('Book II.\n', ''))).toThrow(
      /expected 4 Book headings, found 3/,
    )
    expect(() =>
      extractSections('owen-death-of-death', volume.replace('Chapter VIII.\n\nSubtitle of 1/8.', '')),
    ).toThrow(/chapter counts are 7\/5\/11\/7/)
    expect(() =>
      extractSections('owen-death-of-death', volume.replace('Chapter III.\n', 'Chapter IV.\n')),
    ).toThrow(/not consecutive/)
    expect(() => extractSections('owen-death-of-death', volume.replace('Indexes', 'INDEXES.'))).toThrow(/Indexes/)
  })
})

/**
 * Commentary on the Gospel According to John fixture (Calvin Translation
 * Society, William Pringle, 1847). CCEL prints the two volumes as `calcom34`
 * (chapters 1-11) and `calcom35` (chapters 12-21); the chapter label for John
 * 15 is set `Chapter 15` while its neighbours are all caps.
 */
function johnTitlePage(volumeWord: 'FIRST' | 'SECOND'): string[] {
  return [
    'COMMENTARY',
    '',
    'ON THE',
    '',
    'GOSPEL ACCORDING TO JOHN',
    '',
    'BY JOHN CALVIN',
    '',
    'A NEW TRANSLATION, FROM THE ORIGINAL LATIN,',
    '',
    'BY THE REV. WILLIAM PRINGLE',
    '',
    `VOLUME ${volumeWord}`,
    '',
    'CHRISTIAN CLASSICS ETHEREAL LIBRARY',
    '',
  ]
}

function johnVolumeOne(): string {
  const out = [...johnTitlePage('FIRST'), "Translator's Preface", '', 'The translator explains the edition.', '']
  for (let chapter = 1; chapter <= 11; chapter += 1) {
    out.push(`CHAPTER ${chapter}`, '', `John ${chapter}:1-5`, '', `Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'John  1:1', '')
  return out.join('\n')
}

function johnVolumeTwo(): string {
  const out = [...johnTitlePage('SECOND')]
  // Measured labels: 12-14 and 16-17 carry no period, 15 is mixed case, 18-21 do.
  const punctuation: Record<number, string> = { 12: '', 13: '', 14: '', 16: '', 17: '' }
  for (let chapter = 12; chapter <= 21; chapter += 1) {
    const label = chapter === 15 ? 'Chapter 15' : `CHAPTER ${chapter}${punctuation[chapter] ?? '.'}`
    out.push(label, '', `John ${chapter}:1-5`, '', `Body of chapter ${chapter}.`, '')
  }
  out.push('Indexes', '', 'Index of Scripture References', '', 'John  12:1', '')
  return out.join('\n')
}

describe('section extractors: Calvin, Commentary on John (Pringle, 2026-11-23)', () => {
  it('assembles the two volumes into one opening row and 21 printed chapters', () => {
    const first = extractSections('calvin-john', johnVolumeOne())
    expect(first.sliceTitle).toBe('Commentary on the Gospel According to John')
    expect(first.authorEvidence).toBe('John Calvin')
    expect(first.sections).toHaveLength(1 + 11)
    expect(first.sections[0].heading).toBe('COMMENTARY ON THE GOSPEL ACCORDING TO JOHN')

    const second = extractSections('calvin-john-vol2', johnVolumeTwo())
    expect(second.sections).toHaveLength(10)
    expect(second.sections[0].chapterNumber).toBe(12)
    expect(second.sections.at(-1)?.chapterNumber).toBe(21)

    const coordinates = [...first.sections, ...second.sections].map(
      (section) => `${section.bookNumber}/${section.chapterNumber}/${section.sectionNumber}`,
    )
    expect(coordinates).toHaveLength(22)
    expect(new Set(coordinates).size).toBe(22)
  })

  it('keeps the title page and preface in the opening row and Volume II front matter in chapter 12', () => {
    const first = extractSections('calvin-john', johnVolumeOne()).sections[0]
    expect(first.text).toContain('BY THE REV. WILLIAM PRINGLE')
    expect(first.text).toContain('The translator explains the edition.')
    const second = extractSections('calvin-john-vol2', johnVolumeTwo()).sections[0]
    expect(second.heading).toBe('CHAPTER 12')
    expect(second.text).toContain('VOLUME SECOND')
    expect(second.text).toContain('Body of chapter 12.')
  })

  it('reads the mixed-case chapter label as its printed ordinal', () => {
    const second = extractSections('calvin-john-vol2', johnVolumeTwo()).sections
    const fifteen = second.find((section) => section.chapterNumber === 15)
    expect(fifteen?.heading).toBe('Chapter 15')
    expect(fifteen?.text).toContain('Body of chapter 15.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    for (const [extractor, volume] of [
      ['calvin-john', johnVolumeOne()],
      ['calvin-john-vol2', johnVolumeTwo()],
    ] as const) {
      const stored = extractSections(extractor, volume)
        .sections.map((section) => (section.heading ? `${section.heading}\n\n${section.text}` : section.text))
        .join('\n\n')
      const lines = volume.split('\n')
      const region = lines.slice(0, lines.indexOf('Indexes')).join('\n')
      expect(census(stored)).toEqual(census(region))
    }
  })

  it('fails closed on a missing title anchor, translator, chapter or end marker', () => {
    const first = johnVolumeOne()
    expect(() => extractSections('calvin-john', first.replace('GOSPEL ACCORDING TO JOHN\n', ''))).toThrow(
      /does not read through/,
    )
    expect(() => extractSections('calvin-john', first.replace('BY THE REV. WILLIAM PRINGLE\n', ''))).toThrow(
      /translator/,
    )
    const second = johnVolumeTwo()
    expect(() => extractSections('calvin-john-vol2', second.replace('CHAPTER 20.\n', ''))).toThrow(
      /expected 10 chapter headings, found 9/,
    )
    expect(() => extractSections('calvin-john-vol2', second.replace('Indexes', 'INDEXES.'))).toThrow(/Indexes/)
  })
})

/**
 * Homilies on Hebrews fixture (NPNF1-14, Oxford translation revised by
 * Frederic Gardiner). The 34 homilies follow the 88 Johannine homilies in the
 * same volume; the slice opens at its own title block and closes at `Indexes`.
 */
function hebrewsVolume(): string {
  const out = [
    'the homilies of St. john Chrysostom',
    '',
    'archbishop of constantinople,',
    '',
    'on the',
    '',
    'epistle to the hebrews',
    '',
    'The Oxford Translation Revised, with Introduction and Notes, by',
    '',
    'rev. frederic gardiner, d.d.',
    '',
    'Preface.',
    '',
    'The translator explains the edition.',
    '',
    'Argument.',
    '',
    'A summary of the epistle.',
    '',
  ]
  for (let homily = 1; homily <= 34; homily += 1) {
    out.push(`Homily ${toRoman(homily)}.`, '', `Hebrews ${homily}:1`, '', `Body of homily ${homily}.`, '')
  }
  out.push('INDEXES OF SUBJECTS.', '', 'Index of Scripture References', '', 'Hebrews  1:1', '')
  return out.join('\n')
}

function toRoman(value: number): string {
  const table: Array<[number, string]> = [
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let out = ''
  let rest = value
  for (const [amount, glyph] of table) {
    while (rest >= amount) {
      out += glyph
      rest -= amount
    }
  }
  return out
}

describe('section extractors: Chrysostom, Homilies on Hebrews (2026-11-23)', () => {
  it('reads the printed title block as chapter 0 and 34 homilies as chapters 1-34', () => {
    const result = extractSections('npnf114-hebrews', hebrewsVolume())
    expect(result.sliceTitle).toBe('Homilies on Hebrews')
    expect(result.authorEvidence).toBe('St. John Chrysostom, Archbishop of Constantinople')
    expect(result.sections).toHaveLength(35)
    expect(result.sections[0].chapterNumber).toBe(0)
    expect(result.sections[0].heading).toBe('the homilies of St. john Chrysostom')
    expect(result.sections[0].text).toContain('The Oxford Translation Revised')
    expect(result.sections[0].text).toContain('A summary of the epistle.')
    expect(result.sections.at(-1)?.chapterNumber).toBe(34)
    expect(result.sections.at(-1)?.heading).toBe('Homily XXXIV.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const volume = hebrewsVolume()
    const stored = extractSections('npnf114-hebrews', volume)
      .sections.map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    const lines = volume.split('\n')
    const region = lines.slice(0, lines.indexOf('INDEXES OF SUBJECTS.')).join('\n')
    expect(census(stored)).toEqual(census(region))
  })

  it('fails closed on a missing title, missing homily, reordered numbering or missing end marker', () => {
    const volume = hebrewsVolume()
    expect(() =>
      extractSections('npnf114-hebrews', volume.replace('the homilies of St. john Chrysostom\n', '')),
    ).toThrow(/title heading/)
    expect(() => extractSections('npnf114-hebrews', volume.replace('Homily XX.\n', ''))).toThrow(
      /expected 34 homilies, found 33/,
    )
    expect(() => extractSections('npnf114-hebrews', volume.replace('Homily XI.', 'Homily XII.'))).toThrow(
      /is printed as XII/,
    )
    expect(() =>
      extractSections('npnf114-hebrews', volume.replace('INDEXES OF SUBJECTS.', 'INDEXES.')),
    ).toThrow(/INDEXES OF SUBJECTS/)
  })
})

/**
 * Against Celsus fixture (Crombie/Cairns, T. & T. Clark, 1869-1872).
 *
 * The Gutenberg edition prints Volume I with Origen's Preface and Book I, and
 * Volume II with Books II-VIII. Every book opens on its own `BOOK <roman>.`
 * line; Book I's Preface is the only pre-chapter text; chapter footnotes are
 * printed as `Footnote N:` blocks after the chapter prose, and the volume ends
 * at an imprint (Volume I) or its `INDEXES.` apparatus (Volume II).
 */
const CELSUS_CHAPTER_COUNTS = [71, 79, 81, 99, 65, 81, 70, 76]

function celsusRoman(value: number): string {
  const table: Array<[number, string]> = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let out = ''
  let rest = value
  for (const [amount, glyph] of table) {
    while (rest >= amount) {
      out += glyph
      rest -= amount
    }
  }
  return out
}

function celsusBook(book: number, chapterCount: number, heading = true): string[] {
  const out = heading ? [`BOOK ${celsusRoman(book)}.`, '', ''] : []
  for (let chapter = 1; chapter <= chapterCount; chapter += 1) {
    out.push(
      `Chapter ${celsusRoman(chapter)}.`,
      '',
      `Body of book ${book} chapter ${chapter}.`,
      '',
      `Footnote ${book * 1000 + chapter}:`,
      '',
      '  A note.',
      '',
      '',
    )
  }
  return out
}

function celsusVolumeOne(): string {
  // The same volume prints the De Principiis first; the extractor must start at
  // its own title, not at the download's first line.
  return [
    'ORIGEN DE PRINCIPIIS.',
    '',
    'A different work in the same volume.',
    '',
    'ORIGEN AGAINST CELSUS.',
    '',
    'BOOK I.',
    '',
    'PREFACE.',
    '',
    'Origen explains why he undertakes the reply.',
    '',
    ...celsusBook(1, 71, false),
    'MURRAY AND GIBB, EDINBURGH, PRINTERS TO HER MAJESTY’S STATIONERY',
    'OFFICE.',
    '',
    '● Transcriber’s Notes:',
    '',
    '  Footnotes have been moved to follow the chapters.',
    '',
  ].join('\n')
}

function celsusVolumeTwo(): string {
  const out = ['ORIGEN AGAINST CELSUS.', '']
  for (let book = 2; book <= 8; book += 1) out.push(...celsusBook(book, CELSUS_CHAPTER_COUNTS[book - 1]))
  out.push('INDEXES.', '', 'I.—INDEX OF PASSAGES OF SCRIPTURE.', '', ' Genesis.', '', '   i. 1,     i. 127', '')
  out.push('END OF VOL. II.', '', 'MURRAY AND GIBB, EDINBURGH,', '')
  return out.join('\n')
}

function gutenbergBody(title: string, author: string, body: string): string {
  return [
    `Title: ${title}`,
    '',
    `Author: ${author}`,
    '',
    `*** START OF THE PROJECT GUTENBERG EBOOK ${title.toUpperCase()} ***`,
    '',
    body,
    '',
    `*** END OF THE PROJECT GUTENBERG EBOOK ${title.toUpperCase()} ***`,
    '',
  ].join('\n')
}

describe('section extractors: Origen, Against Celsus (2026-11-23)', () => {
  it('splits Volume I into the Preface and 71 printed chapters of Book I', () => {
    const result = extractSections('origen-against-celsus', celsusVolumeOne())
    expect(result.sliceTitle).toBe('Against Celsus')
    expect(result.authorEvidence).toBe('Origen')
    expect(result.sections).toHaveLength(72)
    expect(result.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      structure: 'book:1',
      heading: 'PREFACE.',
    })
    expect(result.sections[0].text).toContain('Origen explains why')
    expect(result.sections[1].heading).toBe('Chapter I.')
    expect(result.sections.at(-1)?.heading).toBe('Chapter LXXI.')
    expect(result.sections.at(-1)?.chapterNumber).toBe(71)
  })

  it('splits Volume II into Books II-VIII with every printed chapter', () => {
    const result = extractSections('origen-against-celsus-vol2', celsusVolumeTwo())
    expect(result.sections).toHaveLength(551)
    expect(result.sections[0]).toMatchObject({ bookNumber: 2, chapterNumber: 1, structure: 'book:2 chapter:1' })
    expect(result.sections.at(-1)).toMatchObject({ bookNumber: 8, chapterNumber: 76, heading: 'Chapter LXXVI.' })
    for (let book = 2; book <= 8; book += 1) {
      const chapters = result.sections.filter((section) => section.bookNumber === book)
      expect(chapters.map((section) => section.chapterNumber)).toEqual(
        Array.from({ length: CELSUS_CHAPTER_COUNTS[book - 1] }, (_, index) => index + 1),
      )
    }
    const coordinates = result.sections.map(
      (section) => `${section.bookNumber}/${section.chapterNumber}/${section.sectionNumber}`,
    )
    expect(new Set(coordinates).size).toBe(coordinates.length)
  })

  it('keeps each chapter’s printed footnote block inside that chapter', () => {
    const result = extractSections('origen-against-celsus-vol2', celsusVolumeTwo())
    const chapter = result.sections.find((section) => section.bookNumber === 2 && section.chapterNumber === 50)
    expect(chapter?.text).toContain('Body of book 2 chapter 50.')
    expect(chapter?.text).toContain('Footnote 2050:')
    expect(chapter?.text).not.toContain('Body of book 2 chapter 51.')
  })

  it('loses no printed text', () => {
    const census = (value: string) => {
      const counts = new Map<string, number>()
      for (const char of value.replace(/\s+/g, '')) counts.set(char, (counts.get(char) ?? 0) + 1)
      return counts
    }
    const volume = celsusVolumeTwo()
    const stored = extractSections('origen-against-celsus-vol2', volume)
      .sections.map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    const lines = volume.split('\n')
    // The work title and the seven book headings are printed structure with no
    // body of their own; the extractor claims them explicitly and stores no
    // row for them, exactly as the Trinity extractor leaves its work heading.
    const region = lines
      .slice(lines.indexOf('BOOK II.'), lines.indexOf('INDEXES.'))
      .filter((line) => line !== 'ORIGEN AGAINST CELSUS.' && !/^BOOK [IVX]+\.$/.test(line))
      .join('\n')
    expect(census(stored)).toEqual(census(region))
  })

  it('builds 623 unique rows across both volumes through the ordinary provenance path', () => {
    const catalogEntry = CCEL_CATALOG.find((entry) => entry.title === 'Against Celsus')
    if (!catalogEntry) throw new Error('catalog has no Against Celsus')
    const work: WorkDefinition = { ...catalogEntry, minExpectedChars: 100 }
    expect(work.combineSources).toBe(true)
    expect(work.sources).toHaveLength(2)
    const volumeOne = work.sources[0]
    const volumeTwo = work.sources[1]
    const rows = [
      ...buildRows(
        work,
        parseVolume({
          body: gutenbergBody('The writings of Origen, Vol. 1 (of 2)', 'Origen', celsusVolumeOne()),
          source: volumeOne,
          work,
          retrievedAt: '2026-11-23T00:00:00.000Z',
        }),
      ),
      ...buildRows(
        work,
        parseVolume({
          body: gutenbergBody('The writings of Origen, Vol. 2 (of 2)', 'Origen', celsusVolumeTwo()),
          source: volumeTwo,
          work,
          retrievedAt: '2026-11-23T00:00:00.000Z',
        }),
      ),
    ]
    expect(rows).toHaveLength(623)
    expect(new Set(rows.map((row) => row.import_key)).size).toBe(623)
    expect(new Set(rows.map((row) => `${row.book_number}/${row.chapter_number}`)).size).toBe(623)
    expect(rows.some((row) => row.source_locator?.includes('chunk:'))).toBe(false)
    expect(new Set(rows.map((row) => row.source_edition)).size).toBe(2)
    expect(rows.filter((row) => row.chapter_number === 0)).toHaveLength(1)
  })

  it('takes the title from the slice but still refuses a volume written by another author', () => {
    const catalogEntry = CCEL_CATALOG.find((entry) => entry.title === 'Against Celsus')
    if (!catalogEntry) throw new Error('catalog has no Against Celsus')
    const work: WorkDefinition = { ...catalogEntry, minExpectedChars: 100 }
    const source = work.sources[0]
    expect(source.identityFromSlice).toBe(true)
    expect(() =>
      parseVolume({
        body: gutenbergBody('The writings of Origen, Vol. 1 (of 2)', 'Celsus', celsusVolumeOne()),
        source,
        work,
        retrievedAt: '2026-11-23T00:00:00.000Z',
      }),
    ).toThrow(/identity mismatch/)
  })

  it('fails closed on a missing title, book, chapter, sequence or end marker', () => {
    const one = celsusVolumeOne()
    expect(() => extractSections('origen-against-celsus', one.replace('ORIGEN AGAINST CELSUS.\n', ''))).toThrow(
      /title line/,
    )
    expect(() => extractSections('origen-against-celsus', one.replace('Chapter L.\n', ''))).toThrow(
      /Book I prints 71 chapters; found 70/,
    )
    expect(() => extractSections('origen-against-celsus', one.replace('OFFICE.', 'OFFICES.'))).toThrow(
      /end marker/,
    )

    const two = celsusVolumeTwo()
    expect(() => extractSections('origen-against-celsus-vol2', two.replace('BOOK V.\n', ''))).toThrow(
      /expected 7 book headings, found 6/,
    )
    expect(() => extractSections('origen-against-celsus-vol2', two.replace('Chapter L.\n', ''))).toThrow(
      /Book II prints 79 chapters; found 78/,
    )
    expect(() => extractSections('origen-against-celsus-vol2', two.replace('INDEXES.', 'INDEX.'))).toThrow(
      /end marker/,
    )
  })
})

/**
 * Cyprian fixtures: ANF05 prints the 82 Epistles before the 12 Treatises. Each
 * unit is a numeral line, a printed title, an `Argument.--` paragraph and
 * numbered paragraphs; the ThML breadcrumb for the next work sits between two
 * rule lines and must be trimmed, not stored.
 */
function cyprianEpistlesVolume(): string {
  const out = ['The Epistles of Cyprian.', '', '-'.repeat(24), '']
  for (let n = 1; n <= 82; n += 1) {
    out.push(
      `Epistle ${toRoman(n)}. [${2100 + n}]`,
      '',
      `To reader ${n}.`,
      '',
      `Argument.--The argument of letter ${n}.`,
      '',
      `1. Body of epistle ${n}.`,
      '',
      '-'.repeat(24),
      '',
    )
  }
  out.push(
    '-'.repeat(24),
    'cyprian treatises anf05 cyprian-treatises The Treatises of Cyprian',
    '/ccel/schaff/anf05.iv.v.html',
    '-'.repeat(24),
    '',
    'The Treatises of Cyprian.',
    '',
  )
  return out.join('\n')
}

function cyprianTreatisesVolume(): string {
  const out = ['The Treatises of Cyprian.', '', '-'.repeat(24), '']
  for (let n = 1; n <= 12; n += 1) {
    out.push(
      `Treatise ${toRoman(n)}. [${3100 + n}]`,
      '',
      `On treatise ${n}.`,
      '',
      `Argument.--The argument of treatise ${n}.`,
      '',
      `1. Body of treatise ${n}.`,
      '',
      '-'.repeat(24),
      '',
    )
  }
  out.push('Elucidations.', '', '-'.repeat(24), '')
  return out.join('\n')
}

describe('section extractors: Cyprian, Epistles and Treatises (ANF05, 2026-11-23)', () => {
  it('stores the 82 printed Epistles with their own titles', () => {
    const extraction = extractSections('anf05-cyprian-epistles', cyprianEpistlesVolume())
    expect(extraction.sliceTitle).toBe('The Epistles of Cyprian')
    expect(extraction.authorEvidence).toBe('Cyprian')
    expect(extraction.sections).toHaveLength(82)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      heading: 'Epistle I. To reader 1.',
      structure: 'epistle:1',
    })
    expect(extraction.sections[81].heading).toMatch(/^Epistle LXXXII\. To reader 82\.$/)
    expect(extraction.sections[81].text).toContain('Body of epistle 82.')
    expect(extraction.sections[81].text).not.toContain('cyprian treatises')
  })

  it('stores the 12 printed Treatises and stops before Elucidations', () => {
    const extraction = extractSections('anf05-cyprian-treatises', cyprianTreatisesVolume())
    expect(extraction.sliceTitle).toBe('The Treatises of Cyprian')
    expect(extraction.sections).toHaveLength(12)
    expect(extraction.sections[0].heading).toBe('Treatise I. On treatise 1.')
    expect(extraction.sections[11].heading).toBe('Treatise XII. On treatise 12.')
    expect(extraction.sections[11].text).toContain('Body of treatise 12.')
    expect(extraction.sections[11].text).not.toContain('Elucidations')
  })

  it('fails closed on a missing title, item, sequence or end marker', () => {
    expect(() =>
      extractSections('anf05-cyprian-epistles', cyprianEpistlesVolume().replace('The Epistles of Cyprian.\n', '')),
    ).toThrow(/title was not found/)
    expect(() =>
      extractSections('anf05-cyprian-epistles', cyprianEpistlesVolume().replace('Epistle LXXXII. [2182]\n', '')),
    ).toThrow(/expected 82 epistle headings, found 81/)
    expect(() =>
      extractSections('anf05-cyprian-epistles', cyprianEpistlesVolume().replace('Epistle X. [2110]', 'Epistle XI. [2110]')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('anf05-cyprian-epistles', cyprianEpistlesVolume().replace('The Treatises of Cyprian.', 'The Treatise of Cyprian.')),
    ).toThrow(/next work/)
    expect(() =>
      extractSections('anf05-cyprian-treatises', cyprianTreatisesVolume().replace('Treatise XII. [3112]\n', '')),
    ).toThrow(/expected 12 treatise headings, found 11/)
    expect(() =>
      extractSections('anf05-cyprian-treatises', cyprianTreatisesVolume().replace('Elucidations.', 'Elucidation.')),
    ).toThrow(/next work/)
  })
})

/**
 * Edwards, Freedom of the Will fixture (CCEL `edwards/will`, fetched 2026-11-23).
 *
 * Four `PART` divisions with 5 / 13 / 7 / 7 `Section` ordinals, each part
 * restarting at `Section I.`. The fixture keeps the real shape: the Part line
 * is followed by a descriptive paragraph, a rule, then the first Section.
 */
function freedomOfWillVolume(): string {
  const out = [
    'Jonathan Edwards - On the Freedom of the Will',
    '',
    '------------------------',
    '',
    'PART I.',
    '',
    'WHEREIN ARE EXPLAINED VARIOUS TERMS.',
    '',
    '------------------------',
    '',
  ]
  const counts = [5, 13, 7, 7]
  for (let book = 1; book <= 4; book++) {
    if (book > 1) {
      out.push(`PART ${toRoman(book)}.`, '', `WHEREIN IS CONSIDERED PART ${book}.`, '', '------------------------', '')
    }
    for (let chapter = 1; chapter <= counts[book - 1]; chapter++) {
      out.push(
        `Section ${toRoman(chapter)}.`,
        '',
        `Showing the point of Part ${book}, Section ${chapter}.`,
        '',
        `Body of Part ${book}, Section ${chapter}.`,
        '',
      )
    }
  }
  out.push('Indexes', '', 'Index of Scripture References', '')
  return out.join('\n')
}

describe('section extractors: Edwards, Freedom of the Will (CCEL, 2026-11-23)', () => {
  it('stores four Parts with 5/13/7/7 printed Sections and no invented front row', () => {
    const extraction = extractSections('edwards-freedom', freedomOfWillVolume())
    expect(extraction.sliceTitle).toBe('Freedom of the Will')
    expect(extraction.authorEvidence).toBe('Jonathan Edwards')
    expect(extraction.sections).toHaveLength(32)
    expect([1, 2, 3, 4].map((book) => extraction.sections.filter((s) => s.bookNumber === book).length)).toEqual([
      5, 13, 7, 7,
    ])
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'book:1 chapter:1',
      heading: 'Section I.',
    })
    expect(extraction.sections[0].text).toContain('PART I.')
    expect(extraction.sections[0].text).toContain('Showing the point of Part 1, Section 1.')
    expect(extraction.sections[31]).toMatchObject({ bookNumber: 4, chapterNumber: 7, structure: 'book:4 chapter:7' })
    expect(extraction.sections[31].text).toContain('Body of Part 4, Section 7.')
  })

  it('starts each Part at Section I and numbers no chapter twice', () => {
    const sections = extractSections('edwards-freedom', freedomOfWillVolume()).sections
    for (const book of [1, 2, 3, 4]) {
      const chapters = sections.filter((s) => s.bookNumber === book).map((s) => s.chapterNumber)
      expect(chapters).toEqual(Array.from({ length: chapters.length }, (_, index) => index + 1))
    }
  })

  it('fails closed on a missing title, Part, Section, broken sequence or end marker', () => {
    expect(() =>
      extractSections('edwards-freedom', freedomOfWillVolume().replace('Jonathan Edwards - On the Freedom of the Will\n', '')),
    ).toThrow(/title line was not found/)
    expect(() => extractSections('edwards-freedom', freedomOfWillVolume().replace('PART IV.\n', ''))).toThrow(
      /expected 4 Part headings, found 3/,
    )
    expect(() =>
      extractSections('edwards-freedom', freedomOfWillVolume().replace('Section VII.\n\nShowing the point of Part 4, Section 7.\n', '')),
    ).toThrow(/expected Section VII|section counts are|section headings are not consecutive/)
    expect(() =>
      extractSections('edwards-freedom', freedomOfWillVolume().replace('Section II.\n\nShowing the point of Part 1, Section 2.', 'Section III.\n\nShowing the point of Part 1, Section 2.')),
    ).toThrow(/not consecutive/)
    expect(() => extractSections('edwards-freedom', freedomOfWillVolume().replace('Indexes', 'INDEXES.'))).toThrow(
      /Indexes/,
    )
  })
})

/** Tertullian, The Apology fixture (ANF03, Thelwall, fetched 2026-11-23). */
function tertullianApologyVolume(): string {
  const out = ['Tertullian', '', 'The Apology. [77]', '']
  for (let chapter = 1; chapter <= 50; chapter++) {
    out.push(`Chapter ${toRoman(chapter)}.`, `Body of chapter ${chapter}.`, '')
  }
  out.push('Elucidations.', '', 'I.', '', 'Editorial note.', '')
  return out.join('\n')
}

describe('section extractors: Tertullian, The Apology (ANF03, 2026-11-23)', () => {
  it('stores the fifty printed chapters with their immediate bodies', () => {
    const extraction = extractSections('tertullian-apology', tertullianApologyVolume())
    expect(extraction.sliceTitle).toBe('The Apology')
    expect(extraction.authorEvidence).toBe('Tertullian')
    expect(extraction.sections).toHaveLength(50)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'chapter:1',
      heading: 'Chapter I.',
    })
    expect(extraction.sections[0].text).toBe('Body of chapter 1.')
    expect(extraction.sections[49].heading).toBe('Chapter L.')
    expect(extraction.sections[49].text).toContain('Body of chapter 50.')
    expect(extraction.sections[49].text).not.toContain('Elucidations')
  })

  it('fails closed on a missing title, chapter, sequence or end marker', () => {
    expect(() =>
      extractSections('tertullian-apology', tertullianApologyVolume().replace('The Apology. [77]\n', '')),
    ).toThrow(/title line/)
    expect(() =>
      extractSections('tertullian-apology', tertullianApologyVolume().replace('Chapter L.\nBody of chapter 50.\n', '')),
    ).toThrow(/expected 50 chapter headings, found 49/)
    expect(() =>
      extractSections('tertullian-apology', tertullianApologyVolume().replace('Chapter II.\nBody of chapter 2.', 'Chapter III.\nBody of chapter 2.')),
    ).toThrow(/not consecutive/)
    expect(() => extractSections('tertullian-apology', tertullianApologyVolume().replace('Elucidations.', 'Elucidation.'))).toThrow(
      /Elucidations/,
    )
  })
})

/** Augustine, Soliloquies fixture (NPNF1-07, Starbuck, fetched 2026-11-23). */
function soliloquiesVolume(): string {
  return [
    'St. AUGUSTIN:',
    '',
    'two books',
    '',
    'of',
    '',
    'soliloquies.',
    '',
    'translated by',
    '',
    'rev. charles c. starbuck, a.m.,',
    '',
    '------------------------',
    '',
    'Preface to Soliloquies.',
    '',
    'Editorial preface.',
    '',
    '------------------------',
    '',
    'Book I.',
    '',
    '1. Body of Book I.',
    '',
    '2. More of Book I.',
    '',
    '------------------------',
    '',
    'Book II.',
    '',
    '1. Body of Book II.',
    '',
    '2. More of Book II.',
    '',
    'Indexes',
    '',
  ].join('\n')
}

describe('section extractors: Augustine, Soliloquies (NPNF1-07, 2026-11-23)', () => {
  it('stores the two printed books, with no invented chapter numbers', () => {
    const extraction = extractSections('augustine-soliloquies', soliloquiesVolume())
    expect(extraction.sliceTitle).toBe('Soliloquies')
    expect(extraction.authorEvidence).toBe('Augustine')
    expect(extraction.sections).toHaveLength(2)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 0,
      structure: 'book:1',
      heading: 'Book I.',
    })
    expect(extraction.sections[0].text).toContain('Body of Book I.')
    expect(extraction.sections[0].text).not.toContain('Preface')
    expect(extraction.sections[1]).toMatchObject({ bookNumber: 2, chapterNumber: 0, structure: 'book:2', heading: 'Book II.' })
    expect(extraction.sections[1].text).toContain('Body of Book II.')
    expect(extraction.sections[1].text).not.toContain('Indexes')
  })

  it('fails closed on a missing Book, a third Book or a missing end marker', () => {
    expect(() => extractSections('augustine-soliloquies', soliloquiesVolume().replace('Book I.\n', ''))).toThrow(
      /Book I\." heading was not found/,
    )
    expect(() => extractSections('augustine-soliloquies', soliloquiesVolume().replace('Book II.\n', ''))).toThrow(
      /Book II\." heading was not found/,
    )
    expect(() =>
      extractSections('augustine-soliloquies', soliloquiesVolume().replace('Indexes', 'Book III.\n\nBody.\n\nIndexes')),
    ).toThrow(/third Book/)
    expect(() => extractSections('augustine-soliloquies', soliloquiesVolume().replace('Indexes', 'INDEXES.'))).toThrow(
      /Indexes/,
    )
  })
})

/** Richard Rolle, The Fire of Love fixture (CCEL Methuen 1920, fetched 2026-11-23). */
function fireOfLoveVolume(): string {
  const out = ['THE FIRE OF LOVE', '', '------------------------', '']
  const counts = [30, 12]
  for (let book = 1; book <= 2; book++) {
    out.push(`BOOK ${toRoman(book)}`, '', '------------------------', '')
    for (let chapter = 1; chapter <= counts[book - 1]; chapter++) {
      out.push(
        `CHAPTER ${toRoman(chapter)}`,
        '',
        `TITLE OF BOOK ${book} CHAPTER ${chapter}.`,
        '',
        `Body of Book ${book}, chapter ${chapter}.`,
        '',
      )
    }
  }
  out.push('Explicit liber de Incendio Amoris, Ricardi Hampole heremite.', '', 'THE MENDING OF LIFE', '')
  return out.join('\n')
}

describe('section extractors: Rolle, The Fire of Love (CCEL, 2026-11-23)', () => {
  it('stores two books with 30 and 12 printed chapters', () => {
    const extraction = extractSections('rolle-fire-of-love', fireOfLoveVolume())
    expect(extraction.sliceTitle).toBe('The Fire of Love')
    expect(extraction.authorEvidence).toBe('Richard Rolle')
    expect(extraction.sections).toHaveLength(42)
    expect(extraction.sections.filter((s) => s.bookNumber === 1)).toHaveLength(30)
    expect(extraction.sections.filter((s) => s.bookNumber === 2)).toHaveLength(12)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'book:1 chapter:1',
      heading: 'CHAPTER I TITLE OF BOOK 1 CHAPTER 1.',
    })
    expect(extraction.sections[0].text).toContain('BOOK I')
    expect(extraction.sections[0].text).toContain('Body of Book 1, chapter 1.')
    expect(extraction.sections[0].text).not.toContain('TITLE OF BOOK')
    expect(extraction.sections[41]).toMatchObject({ bookNumber: 2, chapterNumber: 12, heading: 'CHAPTER XII TITLE OF BOOK 2 CHAPTER 12.' })
    expect(extraction.sections[41].text).not.toContain('Explicit')
  })

  it('fails closed on a missing Book, chapter, sequence or colophon', () => {
    expect(() => extractSections('rolle-fire-of-love', fireOfLoveVolume().replace('BOOK I\n', ''))).toThrow(
      /expected 2 Book headings, found 1/,
    )
    expect(() =>
      extractSections('rolle-fire-of-love', fireOfLoveVolume().replace('CHAPTER XII\n\nTITLE OF BOOK 2 CHAPTER 12.\n\nBody of Book 2, chapter 12.\n', '')),
    ).toThrow(/chapter counts are|not consecutive/)
    expect(() =>
      extractSections('rolle-fire-of-love', fireOfLoveVolume().replace('CHAPTER II\n\nTITLE OF BOOK 1 CHAPTER 2.', 'CHAPTER III\n\nTITLE OF BOOK 1 CHAPTER 2.')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('rolle-fire-of-love', fireOfLoveVolume().replace('Explicit liber de Incendio Amoris, Ricardi Hampole heremite.', 'Explicit.')),
    ).toThrow(/colophon/)
  })
})

/** Richard Rolle, The Mending of Life fixture (same CCEL volume, fetched 2026-11-23). */
function mendingOfLifeVolume(): string {
  const out = ['THE FIRE OF LOVE', '', 'BOOK I', '', 'CHAPTER I', '', 'Body.', '', 'Explicit liber de Incendio Amoris.', '', 'THE MENDING OF LIFE', '']
  for (let chapter = 1; chapter <= 12; chapter++) {
    out.push(
      `CHAPTER ${toRoman(chapter)}`,
      '',
      chapter === 1 ? 'FIRST OF CONVERSION' : `TITLE OF CHAPTER ${chapter}.`,
      '',
      `Body of chapter ${chapter}.`,
      '',
    )
  }
  out.push('Thus endys the xij chapetyrs of Richarde Hampole.', '', 'NOTES', '')
  return out.join('\n')
}

describe('section extractors: Rolle, The Mending of Life (CCEL, 2026-11-23)', () => {
  it('stores the twelve printed chapters with their titles', () => {
    const extraction = extractSections('rolle-mending-of-life', mendingOfLifeVolume())
    expect(extraction.sliceTitle).toBe('The Mending of Life')
    expect(extraction.authorEvidence).toBe('Richard Rolle')
    expect(extraction.sections).toHaveLength(12)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'chapter:1',
      heading: 'CHAPTER I FIRST OF CONVERSION',
    })
    expect(extraction.sections[0].text).toBe('Body of chapter 1.')
    expect(extraction.sections[11]).toMatchObject({ chapterNumber: 12, heading: 'CHAPTER XII TITLE OF CHAPTER 12.' })
    expect(extraction.sections[11].text).not.toContain('Thus endys')
    expect(extraction.sections[11].text).not.toContain('NOTES')
  })

  it('fails closed on a missing half-title, chapter, sequence or colophon', () => {
    expect(() =>
      extractSections('rolle-mending-of-life', mendingOfLifeVolume().replace('THE MENDING OF LIFE\n', '')),
    ).toThrow(/half-title/)
    expect(() =>
      extractSections('rolle-mending-of-life', mendingOfLifeVolume().replace('CHAPTER XII\n\nTITLE OF CHAPTER 12.\n\nBody of chapter 12.\n', '')),
    ).toThrow(/expected 12 chapter headings, found 11/)
    expect(() =>
      extractSections('rolle-mending-of-life', mendingOfLifeVolume().replace('CHAPTER II\n\nTITLE OF CHAPTER 2.', 'CHAPTER III\n\nTITLE OF CHAPTER 2.')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('rolle-mending-of-life', mendingOfLifeVolume().replace('Thus endys the xij chapetyrs of Richarde Hampole.', 'Thus endys.')),
    ).toThrow(/colophon/)
  })
})

/** Julian of Norwich, Revelations of Divine Love fixture (PG #52958, 2026-11-23). */
function julianRevelationsVolume(): string {
  const out = ['REVELATIONS', 'of DIVINE LOVE', '', 'CONTENTS', '', 'CHAPTER headings are not listed here.', '']
  for (let chapter = 1; chapter <= 86; chapter++) {
    out.push(`CHAPTER ${toRoman(chapter)}`, '', `"Title of chapter ${chapter}"`, '', `Body of chapter ${chapter}.`, '')
  }
  out.push('POSTSCRIPT BY A SCRIBE', '', 'Editorial note.', '')
  return out.join('\n')
}

describe('section extractors: Julian of Norwich, Revelations of Divine Love (PG #52958)', () => {
  it('stores all 86 printed chapters with their quoted titles', () => {
    const extraction = extractSections('julian-revelations', julianRevelationsVolume())
    expect(extraction.sliceTitle).toBe('Revelations of Divine Love')
    expect(extraction.authorEvidence).toBe('Julian of Norwich')
    expect(extraction.sections).toHaveLength(86)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'chapter:1',
      heading: 'CHAPTER I "Title of chapter 1"',
    })
    expect(extraction.sections[0].text).toBe('Body of chapter 1.')
    expect(extraction.sections[85].heading).toBe('CHAPTER LXXXVI "Title of chapter 86"')
    expect(extraction.sections[85].text).not.toContain('POSTSCRIPT')
  })

  it('fails closed on a missing chapter, a duplicate ordinal or the end anchor', () => {
    expect(() =>
      extractSections('julian-revelations', julianRevelationsVolume().replace('CHAPTER LXXXVI\n', '')),
    ).toThrow(/expected 86 chapter headings, found 85/)
    expect(() =>
      extractSections('julian-revelations', julianRevelationsVolume().replace('CHAPTER II\n', 'CHAPTER III\n')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('julian-revelations', julianRevelationsVolume().replace('POSTSCRIPT BY A SCRIBE', 'GLOSSARY')),
    ).toThrow(/POSTSCRIPT/)
  })
})

/** The Cloud of Unknowing fixture (CCEL Underhill 1922, 2026-11-23). */
function cloudOfUnknowingVolume(): string {
  const ordinals = [
    'FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH', 'EIGHTH', 'NINTH', 'TENTH',
    'ELEVENTH', 'TWELFTH', 'THIRTEENTH', 'FOURTEENTH', 'FIFTEENTH', 'SIXTEENTH', 'SEVENTEENTH', 'EIGHTEENTH', 'NINETEENTH', 'TWENTIETH',
    'ONE AND TWENTIETH', 'TWO AND TWENTIETH', 'THREE AND TWENTIETH', 'FOUR AND TWENTIETH', 'FIVE AND TWENTIETH',
    'SIX AND TWENTIETH', 'SEVEN AND TWENTIETH', 'EIGHT AND TWENTIETH', 'NINE AND TWENTIETH', 'THIRTIETH',
    'ONE AND THIRTIETH', 'TWO AND THIRTIETH', 'THREE AND THIRTIETH', 'FOUR AND THIRTIETH', 'FIVE AND THIRTIETH',
    'SIX AND THIRTIETH', 'SEVEN AND THIRTIETH', 'EIGHT AND THIRTIETH', 'NINE AND THIRTIETH', 'FORTIETH',
    'ONE AND FORTIETH', 'TWO AND FORTIETH', 'THREE AND FORTIETH', 'FOUR AND FORTIETH', 'FIVE AND FORTIETH',
    'SIX AND FORTIETH', 'SEVEN AND FORTIETH', 'EIGHT AND FORTIETH', 'NINE AND FORTIETH', 'FIFTIETH',
    'ONE AND FIFTIETH', 'TWO AND FIFTIETH', 'THREE AND FIFTIETH', 'FOUR AND FIFTIETH', 'FIVE AND FIFTIETH',
    'SIX AND FIFTIETH', 'SEVEN AND FIFTIETH', 'EIGHT AND FIFTIETH', 'NINE AND FIFTIETH', 'SIXTIETH',
    'ONE AND SIXTIETH', 'TWO AND SIXTIETH', 'THREE AND SIXTIETH', 'FOUR AND SIXTIETH', 'FIVE AND SIXTIETH',
    'SIX AND SIXTIETH', 'SEVEN AND SIXTIETH', 'EIGHT AND SIXTIETH', 'NINE AND SIXTIETH', 'SEVENTIETH',
    'ONE AND SEVENTIETH', 'TWO AND SEVENTIETH', 'THREE AND SEVENTIETH', 'FOUR AND SEVENTIETH', 'FIVE AND SEVENTIETH',
  ]
  const out = ['HERE BEGINNETH A BOOK OF CONTEMPLATION', '', 'THE CLOUD OF UNKNOWING', '', 'CONTENTS', '']
  out.push(...ordinals.map((ordinal, index) => `THE ${ordinal} CHAPTER — argument ${index + 1}`))
  out.push('')
  for (let chapter = 0; chapter < ordinals.length; chapter++) {
    out.push(`HERE BEGINNETH THE ${ordinals[chapter]} CHAPTER`, '', `Argument of chapter ${chapter + 1}.`, '', `Body of chapter ${chapter + 1}.`, '')
  }
  out.push('Indexes', '')
  return out.join('\n')
}

describe('section extractors: The Cloud of Unknowing (CCEL, Underhill 1922)', () => {
  it('stores all 75 printed chapters with their arguments', () => {
    const extraction = extractSections('cloud-of-unknowing', cloudOfUnknowingVolume())
    expect(extraction.sliceTitle).toBe('The Cloud of Unknowing')
    expect(extraction.sections).toHaveLength(75)
    expect(extraction.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 1, structure: 'chapter:1' })
    expect(extraction.sections[0].heading).toBe('HERE BEGINNETH THE FIRST CHAPTER\nArgument of chapter 1.')
    expect(extraction.sections[0].text).toBe('Body of chapter 1.')
    expect(extraction.sections[54].chapterNumber).toBe(55)
    expect(extraction.sections[55].heading).toContain('SIX AND FIFTIETH')
    expect(extraction.sections[74].heading).toContain('FIVE AND SEVENTIETH')
    expect(extraction.sections[74].text).not.toContain('Indexes')
  })

  it('fails closed on a missing chapter, a broken ordinal or the appendix anchor', () => {
    expect(() =>
      extractSections('cloud-of-unknowing', cloudOfUnknowingVolume().replace('HERE BEGINNETH THE SIX AND FIFTIETH CHAPTER\n', '')),
    ).toThrow(/expected 75 chapter headings, found 74/)
    expect(() =>
      extractSections('cloud-of-unknowing', cloudOfUnknowingVolume().replace('HERE BEGINNETH THE SIX AND FIFTIETH CHAPTER', 'HERE BEGINNETH THE SIXTH CHAPTER')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('cloud-of-unknowing', cloudOfUnknowingVolume().replace('\nIndexes\n', '\nNotes\n')),
    ).toThrow(/Indexes/)
  })
})

/** Bede, Ecclesiastical History fixture (PG #38326, Sellar 1907, 2026-11-23). */
function bedeEcclesiasticalHistoryVolume(): string {
  const counts = [34, 20, 30, 32, 24]
  const out = ['BEDE’S ECCLESIASTICAL HISTORY', '', 'PREFACE', '', 'Editorial preface.', '']
  counts.forEach((count, index) => {
    out.push(`BOOK ${toRoman(index + 1)}`, '')
    for (let chapter = 1; chapter <= count; chapter++) {
      out.push(`Chap. ${toRoman(chapter)}. Title of ${index + 1}.${chapter}.`, '', `Body of ${index + 1}.${chapter}.`, '')
    }
  })
  out.push('CONTINUATION', '', 'The Continuation of Bede.', '')
  return out.join('\n')
}

describe('section extractors: Bede, Ecclesiastical History (PG #38326)', () => {
  it('stores five books and all 140 printed chapters', () => {
    const extraction = extractSections('bede-ecclesiastical-history', bedeEcclesiasticalHistoryVolume())
    expect(extraction.sliceTitle).toBe("Bede's Ecclesiastical History of England")
    expect(extraction.authorEvidence).toBe('Bede')
    expect(extraction.sections).toHaveLength(140)
    expect(extraction.sections.filter((section) => section.bookNumber === 1)).toHaveLength(34)
    expect(extraction.sections.filter((section) => section.bookNumber === 2)).toHaveLength(20)
    expect(extraction.sections.filter((section) => section.bookNumber === 3)).toHaveLength(30)
    expect(extraction.sections.filter((section) => section.bookNumber === 4)).toHaveLength(32)
    expect(extraction.sections.filter((section) => section.bookNumber === 5)).toHaveLength(24)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      structure: 'book:1 chapter:1',
      heading: 'Chap. I. Title of 1.1.',
    })
    expect(extraction.sections[0].text).toContain('BOOK I')
    expect(extraction.sections[0].text).toContain('Body of 1.1.')
    expect(extraction.sections[139].heading).toBe('Chap. XXIV. Title of 5.24.')
    expect(extraction.sections[139].text).not.toContain('CONTINUATION')
  })

  it('fails closed on a missing chapter, a broken sequence or the appendix anchor', () => {
    expect(() =>
      extractSections('bede-ecclesiastical-history', bedeEcclesiasticalHistoryVolume().replace('Chap. VII. Title of 1.7.\n', '')),
    ).toThrow(/Book 1: expected 34 chapter headings, found 33/)
    expect(() =>
      extractSections('bede-ecclesiastical-history', bedeEcclesiasticalHistoryVolume().replace('Chap. II. Title of 1.2.', 'Chap. III. Title of 1.2.')),
    ).toThrow(/not consecutive/)
    expect(() =>
      extractSections('bede-ecclesiastical-history', bedeEcclesiasticalHistoryVolume().replace('\nCONTINUATION\n', '\nAPPENDIX\n')),
    ).toThrow(/CONTINUATION/)
  })
})

/* ------------------------------- Pascal, Wesley, Taylor and Law (2026-11-23) */

function pascalVolume(): string {
  const parts = ['PASCAL’S PENSÉES', '', 'INTRODUCTION', '', 'A different work precedes the slice.', '']
  const counts: number[] = []
  for (let s = 1; s <= 14; s++) counts.push(s < 14 ? 66 : 65)
  let thought = 1
  for (let s = 1; s <= 14; s++) {
    parts.push(`SECTION ${ROMAN_1_TO_26[s - 1]}`, '', `THOUGHTS OF SECTION ${s}`, '')
    for (let n = 0; n < counts[s - 1]; n++) {
      parts.push(String(thought), '', `${BODY} Thought ${thought}.`, '')
      thought++
    }
  }
  parts.push('NOTES', '', 'The following brief notes are mainly based on those of M. Brunschvicg.', '')
  return parts.join('\n')
}

function wesleySermonsVolume(): string {
  const names = ['First', 'Second', 'Third', 'Fourth', 'Fifth']
  const counts = [53, 55, 18, 7, 8]
  const parts = [
    'Sermons on Several Occasions',
    '',
    'John Wesley',
    '',
    'Title Index',
    '',
    'First Series',
    'Almost Christian, The (Sermon 2)--Acts 26:28',
    '',
  ]
  let sermon = 1
  for (let s = 0; s < names.length; s++) {
    parts.push(`${names[s]} Series`, '')
    for (let n = 0; n < counts[s]; n++) {
      const bracket = sermon % 7 === 0 ? ' [99]' : ''
      parts.push(`Sermon ${sermon}${bracket}`, '', `Sermon title ${sermon}`, '', BODY, '')
      sermon++
    }
  }
  parts.push('Indexes', '', 'Index of sermons.', '')
  return parts.join('\n')
}

function taylorHolyLivingVolume(): string {
  const counts = [3, 6, 4, 10]
  const parts = ['THE RULE AND EXERCISES OF', '', 'HOLY LIVING', '']
  for (let c = 1; c <= 4; c++) {
    parts.push(`CHAPTER ${ROMAN_1_TO_26[c - 1]}${c === 1 ? '' : '.'}`, '', `Chapter title ${c}.`, '')
    if (c === 1) parts.push('An introduction before the first section.', '')
    for (let s = 1; s <= counts[c - 1]; s++) {
      parts.push(`  SECTION ${ROMAN_1_TO_26[s - 1]}${s % 2 === 0 ? '.' : ''}`, '')
      parts.push(`Section title ${c}.${s}.`, '', BODY, '')
    }
  }
  parts.push('Indexes', '', 'Index of subjects.', '')
  return parts.join('\n')
}

function lawSeriousCallVolume(): string {
  const parts = ['A SERIOUS CALL TO', '', 'A DEVOUT AND HOLY LIFE', '']
  for (let c = 1; c <= 24; c++) {
    parts.push(`CHAPTER ${ROMAN_1_TO_26[c - 1]}`, '', `Chapter title ${c}.`, '', BODY, '')
  }
  parts.push('Indexes', '', 'Index of subjects.', '')
  return parts.join('\n')
}

function athanasiusLifeVolume(): string {
  const parts: string[] = []
  // The volume's table of contents repeats the work title more than once; the
  // body title is the one followed by the work's address.
  parts.push('Table of Contents', '', 'Life of Antony.', '')
  for (let n = 0; n < 140; n++) parts.push(`Contents filler line ${n}.`, '')
  parts.push('Life of Antony.', '', '------------------------', '')
  parts.push('The life and conversation of our holy Father, Antony: written and sent', 'to the monks in foreign parts.', '')
  parts.push('Athanasius the bishop to the brethren in foreign parts.', '', 'The address before section one.', '')
  parts.push('------------------------')
  parts.push('[98] A preliminary note.', '------------------------')
  for (let n = 1; n <= 94; n++) {
    parts.push(`${n}. Section body ${n} begins here.`)
    parts.push(`It continues for section ${n}.`)
    if (n === 2) {
      // A footnote block begins with a rule and a bracket; its continuation can
      // itself begin with a bare number, which must not be read as a heading.
      parts.push('------------------------')
      parts.push('[99] A footnote mentioning Vit. Pachom.')
      parts.push('63. The preface to the Evagrian version is important.')
      parts.push('------------------------')
    }
    if (n === 3) {
      // An inline bracket can also begin a line inside the body.
      parts.push('[994] to be brought up in the discipline.')
    }
    parts.push('')
  }
  parts.push('Introduction to Ad Episcopos Ægypti Et Libyæ Epistola Encyclica.', '', 'Written A.D. 356.', '')
  return parts.join('\n')
}

describe('section extractors: Pascal, Wesley, Taylor and Law (2026-11-23)', () => {
  it('splits the Pensées into 14 sections and 923 consecutively numbered thoughts', () => {
    const extraction = extractSections('pascal-pensees', pascalVolume())
    expect(extraction.sliceTitle).toBe('Pensées')
    expect(extraction.authorEvidence).toBe('Blaise Pascal')
    expect(extraction.sections).toHaveLength(14 + 923)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(14)
    expect(extraction.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'SECTION I' })
    expect(extraction.sections[0].text).toBe('THOUGHTS OF SECTION 1')
    expect(extraction.sections[1]).toMatchObject({ bookNumber: 1, chapterNumber: 1, heading: 'Pensée 1' })
    expect(extraction.sections.at(-1)).toMatchObject({ bookNumber: 14, chapterNumber: 923, heading: 'Pensée 923' })
    expect(extraction.sections.some((section) => section.text.includes('Brunschvicg'))).toBe(false)
  })

  it('splits Wesley into five series and all 141 printed sermons, skipping the title index', () => {
    const extraction = extractSections('wesley-sermons', wesleySermonsVolume())
    expect(extraction.sections).toHaveLength(141)
    expect(extraction.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 1, heading: 'Sermon 1' })
    expect(extraction.sections[53]).toMatchObject({ bookNumber: 2, chapterNumber: 54 })
    expect(extraction.sections.at(-1)).toMatchObject({ bookNumber: 5, chapterNumber: 141 })
    expect(extraction.sections.filter((section) => section.bookNumber === 1)).toHaveLength(53)
    expect(extraction.sections.filter((section) => section.bookNumber === 2)).toHaveLength(55)
    expect(extraction.sections.filter((section) => section.bookNumber === 3)).toHaveLength(18)
    expect(extraction.sections.filter((section) => section.bookNumber === 4)).toHaveLength(7)
    expect(extraction.sections.filter((section) => section.bookNumber === 5)).toHaveLength(8)
    expect(extraction.sections.some((section) => section.text.includes('Index of sermons'))).toBe(false)
    expect(extraction.sections.some((section) => section.text.includes('Almost Christian'))).toBe(false)
  })

  it('splits Holy Living into four chapters and their 23 printed sections', () => {
    const extraction = extractSections('taylor-holy-living', taylorHolyLivingVolume())
    expect(extraction.sections).toHaveLength(4 + 23)
    expect(extraction.sections[0]).toMatchObject({ bookNumber: 1, chapterNumber: 0, heading: 'CHAPTER I' })
    expect(extraction.sections[0].text).toContain('An introduction before the first section.')
    expect(extraction.sections.filter((section) => section.chapterNumber === 1)).toHaveLength(4)
    expect(extraction.sections.filter((section) => section.bookNumber === 4 && section.chapterNumber > 0)).toHaveLength(10)
    expect(extraction.sections.at(-1)).toMatchObject({ bookNumber: 4, chapterNumber: 10, heading: 'SECTION X.' })
    expect(extraction.sections.some((section) => section.text.includes('Index of subjects'))).toBe(false)
  })

  it('splits the Serious Call into its 24 printed chapters', () => {
    const extraction = extractSections('law-serious-call', lawSeriousCallVolume())
    expect(extraction.sliceTitle).toBe('A Serious Call to a Devout and Holy Life')
    expect(extraction.sections).toHaveLength(24)
    expect(extraction.sections[0]).toMatchObject({ chapterNumber: 1, heading: 'Chapter I' })
    expect(extraction.sections.at(-1)).toMatchObject({ chapterNumber: 24, heading: 'Chapter XXIV' })
    expect(extraction.sections.some((section) => section.text.includes('A DEVOUT AND HOLY LIFE'))).toBe(false)
    expect(extraction.sections.some((section) => section.text.includes('Index of subjects'))).toBe(false)
  })

  it('fails closed when any work loses a printed heading or an end anchor', () => {
    expect(() => extractSections('pascal-pensees', pascalVolume().replace('\n500\n', '\n')))
      .toThrow(/expected 923 numbered thoughts/)
    expect(() => extractSections('wesley-sermons', wesleySermonsVolume().replace('Sermon 69\n', '')))
      .toThrow(/expected 141 sermon headings/)
    expect(() => extractSections('taylor-holy-living', taylorHolyLivingVolume().replace('  SECTION III\n', '')))
      .toThrow(/chapter 1 prints 3 sections/)
    expect(() => extractSections('law-serious-call', lawSeriousCallVolume().replace('CHAPTER XXIV\n', '')))
      .toThrow(/expected 24/)
    expect(() => extractSections('law-serious-call', lawSeriousCallVolume().replace('Indexes\n', '')))
      .toThrow(/end/)
  })
})

describe('section extractor: Athanasius, Life of Antony (2026-11-23)', () => {
  it('splits the Life into its 94 printed sections and keeps the address with section 1', () => {
    const extraction = extractSections('athanasius-life-of-antony', athanasiusLifeVolume())
    expect(extraction.sliceTitle).toBe('Life of Antony')
    expect(extraction.authorEvidence).toBe('Athanasius')
    expect(extraction.sections).toHaveLength(94)
    expect(extraction.sections[0]).toMatchObject({
      bookNumber: 1,
      chapterNumber: 1,
      heading: 'Section 1',
    })
    expect(extraction.sections[0].text).toContain('The address before section one.')
    expect(extraction.sections.at(-1)).toMatchObject({ bookNumber: 1, chapterNumber: 94 })
    expect(extraction.sections.some((section) => section.text.includes('Evagrian version'))).toBe(true)
    expect(extraction.sections.some((section) => section.text.includes('Introduction to Ad Episcopos'))).toBe(false)
  })

  it('keeps an inline bracketed marker as prose but never as a new section heading', () => {
    const extraction = extractSections('athanasius-life-of-antony', athanasiusLifeVolume())
    const second = extraction.sections.find((section) => section.chapterNumber === 2)
    expect(second?.text).toContain('A footnote mentioning Vit. Pachom.')
    expect(second?.text).toContain('[99]')
    expect(extraction.sections.some((section) => section.chapterNumber === 63 && section.text.includes('Evagrian'))).toBe(false)
  })

  it('fails closed when a section number or the next work boundary is missing', () => {
    expect(() => extractSections('athanasius-life-of-antony', athanasiusLifeVolume().replace('40. Section body 40', 'Section body 40')))
      .toThrow(/expected 94 numbered sections/)
    expect(() => extractSections('athanasius-life-of-antony', athanasiusLifeVolume().replace('Introduction to Ad Episcopos', 'Introduction to something else')))
      .toThrow(/next work/)
  })
})

/**
 * On First Principles fixture (ANF04, Rufinus recension).
 *
 * Four books with 8, 11, 6 and 1 chapters; Book III also prints Rufinus'
 * preface, and Books III-IV print a duplicate Greek translation of chapter I
 * after a rubric. The next work is "Origen Against Celsus.".
 */
function anf04FirstPrinciplesVolume(): string {
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
  const out: string[] = ['Origen De Principiis.', '', '------------------------', '', 'Preface.', '', 'Preface body.', '']
  for (let book = 1; book <= 4; book += 1) {
    const count = [8, 11, 6, 1][book - 1]
    out.push(`Book ${romans[book - 1]}.`, '')
    if (book === 3) {
      out.push('Preface of Rufinus.', '', 'Rufinus preface body.', '', 'Translated from Latin of Rufinus.', '')
    }
    if (book === 4) {
      out.push('Translated from the Latin of Rufinus.', '')
    }
    for (let chapter = 0; chapter < count; chapter += 1) {
      out.push(
        `Chapter ${romans[chapter]}.--Title of ${book}/${chapter + 1}.`,
        '',
        `Body of chapter ${book}/${chapter + 1}.`,
        '',
        `[${book}${chapter}] Footnote for ${book}/${chapter + 1}.`,
        '',
        '__________________________________________________________________',
        '',
      )
      if (book === 3 && chapter === 0) {
        out.push('Translation from the Greek.', '', 'Chapter I.--Title from the Greek.', '', 'Greek body.', '', '________', '')
      }
      if (book === 4 && chapter === 0) {
        out.push('Translated from the Greek.', '', 'Chapter I.--Title from the Greek.', '', 'Greek body.', '', '________', '')
      }
    }
  }
  out.push('Origen Against Celsus.', '', 'Another work.', '')
  return out.join('\n')
}

describe('section extractor: Origen, On First Principles (ANF04, 2026-11-24)', () => {
  it('splits the Rufinus recension into 4 books, 26 chapters and two prefaces', () => {
    const extraction = extractSections('anf04-first-principles', anf04FirstPrinciplesVolume())
    expect(extraction.sliceTitle).toBe('On First Principles')
    expect(extraction.authorEvidence).toBe('Origen')
    expect(extraction.sections).toHaveLength(28)
    for (const [book, count] of [
      [1, 8],
      [2, 11],
      [3, 6],
      [4, 1],
    ] as const) {
      expect(
        extraction.sections
          .filter((section) => section.bookNumber === book && section.chapterNumber > 0)
          .map((section) => section.chapterNumber),
      ).toEqual(Array.from({ length: count }, (_, index) => index + 1))
    }
    expect(extraction.sections[0].heading).toBe('Origen De Principiis. Preface.')
    expect(extraction.sections.find((section) => section.bookNumber === 3 && section.chapterNumber === 0)?.heading).toBe(
      'Book III. Preface of Rufinus.',
    )
  })

  it('keeps the first (Latin) chapter I and drops the Greek doublet', () => {
    const extraction = extractSections('anf04-first-principles', anf04FirstPrinciplesVolume())
    const third = extraction.sections.find((section) => section.bookNumber === 3 && section.chapterNumber === 1)
    expect(third?.text).toContain('Body of chapter 3/1.')
    expect(third?.text).not.toContain('Greek body.')
    const fourth = extraction.sections.find((section) => section.bookNumber === 4 && section.chapterNumber === 1)
    expect(fourth?.text).toContain('Body of chapter 4/1.')
    expect(fourth?.text).not.toContain('Greek body.')
  })

  it('loses no printed text: the rows equal the region before the next work, Greek doublets and rubric lines aside', () => {
    const extraction = extractSections('anf04-first-principles', anf04FirstPrinciplesVolume())
    const nws = (value: string) => [...value].filter((char) => !/\s/.test(char)).length
    const stored = extraction.sections
      .map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    const all = anf04FirstPrinciplesVolume().split('\n')
    const kept: string[] = []
    let inGreek = false
    for (const line of all) {
      if (/^Origen Against Celsus\.$/.test(line)) break
      if (/^(?:Translation from the Greek|Translated from the Greek)\.$/.test(line)) {
        inGreek = true
        continue
      }
      if (inGreek) {
        if (/^Chapter (?:II|III|IV|V|VI)\.--/.test(line) || /^Book /.test(line)) inGreek = false
        else continue
      }
      if (/^\s*(?:_{4,}|-{4,})\s*$/.test(line)) continue
      if (/^(?:Translated|Translation) from (?:the )?(?:Latin of Rufinus|Greek)\.$/.test(line)) continue
      kept.push(line)
    }
    expect(nws(stored)).toBe(nws(kept.join('\n')))
  })

  it('fails closed on a missing book, a repeated chapter without a rubric or a missing boundary', () => {
    const volume = anf04FirstPrinciplesVolume()
    expect(() => extractSections('anf04-first-principles', volume.replace('Book IV.\n', ''))).toThrow(
      /expected 4 book headings, found 3/,
    )
    expect(() =>
      extractSections('anf04-first-principles', volume.replace('Translation from the Greek.\n', 'Something else.\n')),
    ).toThrow(/has no Greek rubric/)
    expect(() => extractSections('anf04-first-principles', volume.replace('Origen Against Celsus.', 'Another work'))).toThrow(
      /boundary was not found/,
    )
  })
})


/**
 * On the Incarnation fixture (NPNF2-04, 57 sections).
 *
 * The volume prints the work's own title block, then `§1.`-`§57.` headings whose
 * summary wraps over the next lines until a blank. The next work's
 * "Depositio Arii." is the end boundary.
 */
function npnf204IncarnationVolume(): string {
  const out: string[] = [
    'On the Incarnation of the Word.',
    '',
    '------------------------',
    '',
  ]
  for (let section = 1; section <= 57; section += 1) {
    out.push(
      `§${section}. Summary of section ${section} which runs on`,
      `across a second printed line.`,
      '',
      `Body of section ${section} with its first paragraph.`,
      '',
      `[${section}] A printed footnote for section ${section}.`,
      '',
      '__________________________________________________________________',
      '',
    )
  }
  out.push('Depositio Arii.', '', 'Arius was deposed.', '')
  return out.join('\n')
}

function npnf204IncarnationRegion(): string {
  const lines = npnf204IncarnationVolume().split('\n')
  return lines.slice(0, lines.indexOf('Depositio Arii.')).join('\n')
}

describe('section extractor: Athanasius, On the Incarnation (NPNF2-04, 2026-11-24)', () => {
  it('splits the work into the 57 printed sections', () => {
    const extraction = extractSections('npnf204-incarnation', npnf204IncarnationVolume())
    expect(extraction.sliceTitle).toBe('On the Incarnation of the Word')
    expect(extraction.authorEvidence).toBe('Athanasius')
    expect(extraction.sections).toHaveLength(57)
    expect(extraction.sections.map((section) => section.chapterNumber)).toEqual(
      Array.from({ length: 57 }, (_, index) => index + 1),
    )
    expect(extraction.sections.every((section) => section.bookNumber === 1 && section.sectionNumber === 0)).toBe(true)
  })

  it('keeps the printed title and summary in the body and names the row by its number', () => {
    const extraction = extractSections('npnf204-incarnation', npnf204IncarnationVolume())
    const first = extraction.sections[0]
    expect(first.heading).toBe('Section 1')
    expect(first.text).toContain('On the Incarnation of the Word.')
    expect(first.text).toMatch(/Summary of section 1 which runs on\s+across a second printed line\./)
    expect(first.text).not.toContain('§1.')
    expect(first.text).toContain('Body of section 1 with its first paragraph.')
  })

  it('loses no printed text: the rows equal the region before Depositio, rule lines and synthetic headings aside', () => {
    const extraction = extractSections('npnf204-incarnation', npnf204IncarnationVolume())
    const nws = (value: string) => [...value].filter((char) => !/\s/.test(char)).length
    const stored = extraction.sections
      .map((section) => `${section.heading}\n\n${section.text}`)
      .join('\n\n')
    const source = npnf204IncarnationRegion()
      .split('\n')
      .filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line))
      .join('\n')
    // Each `§N.` (3 non-space characters at every width) becomes `Section N`
    // (8 non-space characters), so the replacement adds exactly 5 per row.
    expect(nws(stored)).toBe(nws(source) + 57 * 5)
  })

  it('fails closed on a missing section, a broken sequence, a missing title or a missing end boundary', () => {
    const volume = npnf204IncarnationVolume()
    expect(() => extractSections('npnf204-incarnation', volume.replace('§5. Summary', 'Summary'))).toThrow(
      /expected 57 numbered sections, found 56/,
    )
    expect(() => extractSections('npnf204-incarnation', volume.replace('§2. Summary', '§3. Summary'))).toThrow(
      /not consecutive/,
    )
    expect(() =>
      extractSections('npnf204-incarnation', volume.replace('On the Incarnation of the Word.', 'Some other work')),
    ).toThrow(/heading was not found/)
    expect(() => extractSections('npnf204-incarnation', volume.replace('Depositio Arii.', 'Something else'))).toThrow(
      /boundary was not found/,
    )
  })
})


/**
 * Theologia Germanica fixture (CCEL, Winkworth 1893).
 *
 * One book: `CHAPTER I`-`CHAPTER LIV`, each with its own printed title
 * paragraph, then the volume's `Indexes` apparatus. The editorial front matter
 * precedes the first chapter and is outside the slice.
 */
function theologiaGermanicaVolume(): string {
  const out: string[] = ['Theologia Germanica', '', '__________________________________________________________________', '']
  for (let chapter = 1; chapter <= 54; chapter += 1) {
    out.push(
      `CHAPTER ${ROMAN_1_TO_88[chapter - 1]}`,
      '',
      `Title of chapter ${chapter}.`,
      '',
      `Body of chapter ${chapter}.`,
      '',
      '__________________________________________________________________',
      '',
    )
  }
  out.push('Indexes', '', 'Index of Scripture References', '')
  return out.join('\n')
}

describe('section extractor: Theologia Germanica (CCEL, 2026-11-24)', () => {
  it('splits the work into its 54 printed chapters under one book', () => {
    const extraction = extractSections('theologia-germanica', theologiaGermanicaVolume())
    expect(extraction.sliceTitle).toBe('Theologia Germanica')
    expect(extraction.authorEvidence).toBe('anonymous')
    expect(extraction.sections).toHaveLength(54)
    expect(extraction.sections.map((section) => section.bookNumber)).toEqual(Array(54).fill(1))
    expect(extraction.sections.map((section) => section.chapterNumber)).toEqual(
      Array.from({ length: 54 }, (_, index) => index + 1),
    )
    expect(extraction.sections[0].heading).toBe('CHAPTER I Title of chapter 1.')
    expect(extraction.sections[53].heading).toBe('CHAPTER LIV Title of chapter 54.')
    expect(extraction.sections[53].text).toContain('Body of chapter 54.')
    expect(extraction.sections[53].text).not.toContain('Index of Scripture References')
  })

  it('loses no printed text: every non-empty line of the slice is in a row', () => {
    const extraction = extractSections('theologia-germanica', theologiaGermanicaVolume())
    const all = theologiaGermanicaVolume().split('\n')
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const nws = (value: string) => [...value].filter((char) => !/\s/.test(char)).length
    const kept = all
      .slice(all.indexOf('CHAPTER I'), all.indexOf('Indexes'))
      .filter((line) => !/^\s*_{4,}\s*$/.test(line))
    expect(nws(stored)).toBe(nws(kept.join('\n')))
  })

  it('fails closed on a missing chapter, a missing title or a missing boundary', () => {
    const volume = theologiaGermanicaVolume()
    expect(() => extractSections('theologia-germanica', volume.replace('CHAPTER XX\n', ''))).toThrow(/found 53/)
    expect(() => extractSections('theologia-germanica', volume.replace('Title of chapter 2.\n', ''))).toThrow(
      /has no body text/,
    )
    expect(() => extractSections('theologia-germanica', volume.replace('Indexes', 'Appendix'))).toThrow(
      /boundary was not found/,
    )
  })
})

// The Parker volume (CCEL `dionysius/works`, 664,383 bytes on 2026-11-24) is
// one download holding *The Heavenly Hierarchy* and *The Ecclesiastical
// Hierarchy* back to back, each divided into Latin `CAPUT` chapters. The
// fixture reproduces that shape — two title lines, decorative rules inside and
// between the works, an appendix after the second — so both extractors are
// tested against the same bytes the volume supplies.
const DIONYSIUS_RULE = '_'.repeat(70)

function dionysiusVolume(): string {
  const lines: string[] = [
    'The Works of Dionysius the Areopagite',
    '',
    DIONYSIUS_RULE,
    '',
    'DIONYSIUS THE AREOPAGITE',
    '',
    'ON THE',
    'HEAVENLY HIERARCHY.',
    DIONYSIUS_RULE,
    '',
  ]
  for (let caput = 1; caput <= 15; caput += 1) {
    lines.push(`CAPUT ${ROMAN_1_TO_88[caput - 1]}.`, '')
    if (caput === 1) {
      lines.push(
        'To my Fellow Presbyter Timothy.',
        '',
        'That every divine illumination, whilst going forth lovingly to the objects',
        'of its forethought under various forms, remains simplex.',
        '',
        'Section I.',
        '',
      )
    }
    lines.push(`Body of heavenly caput ${caput}.`, '', DIONYSIUS_RULE, '')
  }
  lines.push(DIONYSIUS_RULE, '', 'ECCLESIASTICAL HIERARCHY.', DIONYSIUS_RULE, '')
  for (let caput = 1; caput <= 7; caput += 1) {
    lines.push(`CAPUT ${ROMAN_1_TO_88[caput - 1]}.`, '')
    if (caput === 1) {
      lines.push('What is the traditional view of the Ecclesiastical Hierarchy?', '', 'Section I.', '')
    }
    lines.push(`Body of ecclesiastical caput ${caput}.`, '', DIONYSIUS_RULE, '')
  }
  lines.push('APPENDIX.', '', 'LIST OF BISHOPS.', '')
  return lines.join('\n')
}

describe('section extractors: Pseudo-Dionysius, Parker translation (2026-11-24)', () => {
  it('splits the heavenly hierarchy into its printed CAPUT chapters under one book', () => {
    const extraction = extractSections('dionysius-heavenly-hierarchy', dionysiusVolume())
    expect(extraction.sliceTitle).toBe('The Heavenly Hierarchy')
    expect(extraction.authorEvidence).toBe('Dionysius the Areopagite')
    expect(extraction.sections).toHaveLength(15)
    expect(extraction.sections.map((section) => section.bookNumber)).toEqual(Array(15).fill(1))
    expect(extraction.sections.map((section) => section.chapterNumber)).toEqual(
      Array.from({ length: 15 }, (_, index) => index + 1),
    )
    expect(extraction.sections.map((section) => section.sectionNumber)).toEqual(Array(15).fill(0))
    expect(extraction.sections[0].heading).toBe('CAPUT I.')
    expect(extraction.sections[14].heading).toBe('CAPUT XV.')
    // Parker's own opening, the wording that marks this translation apart from
    // CCEL's unattributed standalone text ("while going forth with love").
    expect(extraction.sections[0].text).toContain('whilst going forth lovingly')
    expect(extraction.sections[0].text).toContain('Section I.')
    expect(extraction.sections[0].text).not.toContain('ecclesiastical caput')
    expect(extraction.sections[14].text).toContain('Body of heavenly caput 15.')
    expect(extraction.sections[14].text).not.toContain('LIST OF BISHOPS')
  })

  it('splits the ecclesiastical hierarchy from its own half-title to the appendix', () => {
    const extraction = extractSections('dionysius-ecclesiastical-hierarchy', dionysiusVolume())
    expect(extraction.sliceTitle).toBe('The Ecclesiastical Hierarchy')
    expect(extraction.sections).toHaveLength(7)
    expect(extraction.sections.map((section) => section.chapterNumber)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(extraction.sections[0].heading).toBe('CAPUT I.')
    expect(extraction.sections[6].heading).toBe('CAPUT VII.')
    expect(extraction.sections[0].text).toContain('traditional view of the Ecclesiastical Hierarchy')
    expect(extraction.sections[0].text).not.toContain('heavenly caput')
    expect(extraction.sections[6].text).not.toContain('LIST OF BISHOPS')
  })

  it('loses no printed character: the slice equals the rows minus the decorative rules', () => {
    const volume = dionysiusVolume()
    const nws = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length
    for (const extractor of ['dionysius-heavenly-hierarchy', 'dionysius-ecclesiastical-hierarchy'] as const) {
      const extraction = extractSections(extractor, volume)
      const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
      const first = extraction.sections[0]
      const last = extraction.sections[extraction.sections.length - 1]
      const region = volume
        .slice(first.charStart, last.charEnd)
        .split('\n')
        .filter((line) => line.trim() !== DIONYSIUS_RULE)
        .join('\n')
      expect(nws(stored), extractor).toBe(nws(region))
    }
  })

  it('fails closed on a missing CAPUT, a duplicate CAPUT, a lost boundary or a stray preface', () => {
    const volume = dionysiusVolume()
    expect(() => extractSections('dionysius-heavenly-hierarchy', volume.replace('CAPUT II.\n', ''))).toThrow(
      /expected 15 CAPUT headings, found 14/,
    )
    expect(() => extractSections('dionysius-heavenly-hierarchy', volume.replace('CAPUT XV.', 'CAPUT I.'))).toThrow(
      /not consecutive/,
    )
    expect(() =>
      extractSections('dionysius-heavenly-hierarchy', volume.replace('ECCLESIASTICAL HIERARCHY.\n', '')),
    ).toThrow(/boundary after Heavenly Hierarchy was not found/)
    expect(() =>
      extractSections('dionysius-ecclesiastical-hierarchy', volume.replace('APPENDIX.', 'Indexes')),
    ).toThrow(/boundary after Ecclesiastical Hierarchy was not found/)
    expect(() =>
      extractSections(
        'dionysius-ecclesiastical-hierarchy',
        volume.replace('ECCLESIASTICAL HIERARCHY.', 'ECCLESIASTICAL HIERARCHY.\n\nA stray preface.'),
      ),
    ).toThrow(/sits between the Ecclesiastical Hierarchy title and CAPUT I/)
  })
})

// ------------------------------------------------- Cassian, Lactantius,
// Athenagoras and Cyril (2026-11-25)
//
// Four CCEL volumes, five works. Each fixture reproduces the shape the real
// downloads have: the preceding work's footnotes, the target work's own title
// page, decorative rules at page breaks, and the next work's title (or, for
// Athenagoras, the breadcrumb that opens it) after the slice.
const PATRISTIC_RULE = '_'.repeat(70)

function ccelCassianVolume(): string {
  const lines: string[] = [
    '[636] in veritate. Another reading is veritatem.',
    PATRISTIC_RULE,
    '',
    'The Twelve Books of John Cassian',
    '',
    'on the',
    '',
    'Institutes of the Coenobia,',
    '',
    'and the',
    '',
    'Remedies for the Eight Principal Faults.',
    '',
    PATRISTIC_RULE,
    '',
  ]
  const counts = [11, 18, 12, 43, 41, 0, 31, 22, 13, 25, 19, 33]
  counts.forEach((count, index) => {
    const book = index + 1
    lines.push(`Book ${toRoman(book)}.`, '')
    if (count === 0) {
      lines.push(
        'On the Spirit of Fornication.',
        '',
        'We have thought best to omit altogether the translation of this book.',
        '',
        PATRISTIC_RULE,
        '',
      )
      return
    }
    lines.push(`Argument of institute book ${book}.`, '', PATRISTIC_RULE, '')
    for (let chapter = 1; chapter <= count; chapter += 1) {
      lines.push(`Chapter ${toRoman(chapter)}.`, '', `Body of institute ${book}.${chapter}.`, '', PATRISTIC_RULE, '')
    }
  })

  const parts = [
    { part: 1, first: 1, last: 10, preface: true },
    { part: 2, first: 11, last: 17, preface: true },
    { part: 3, first: 18, last: 24, preface: false },
  ]
  for (const spec of parts) {
    lines.push(
      'The Conferences of John Cassian.',
      '',
      `Part ${toRoman(spec.part)}.`,
      '',
      `Containing Conferences ${toRoman(spec.first)}-${toRoman(spec.last)}.`,
      '',
    )
    if (spec.preface) lines.push('Preface.', '', `Preface to part ${spec.part}.`, '')
    lines.push(PATRISTIC_RULE, '')
    for (let conference = spec.first; conference <= spec.last; conference += 1) {
      lines.push(
        `${toRoman(conference)}. Conference of Abbot Number ${conference}.`,
        '',
        `Body of conference ${conference}.`,
        '',
        PATRISTIC_RULE,
        '',
      )
    }
  }
  lines.push(
    PATRISTIC_RULE,
    '',
    'THE SEVEN BOOKS OF JOHN CASSIAN',
    '',
    'ON THE',
    '',
    'INCARNATION OF THE LORD, AGAINST NESTORIUS.',
    '',
    PATRISTIC_RULE,
    '',
    'Preface.',
    '',
    'When I had now finished the books of Spiritual Conferences, I began this work.',
    '',
    'Book II.',
    '',
    'Chapter I.',
    '',
    'Body of the Nestorius work.',
    '',
  )
  return lines.join('\n')
}

function ccelLactantiusVolume(): string {
  const lines: string[] = [
    "[20] [Which reduces many of Virgil's finest passages to song and ballad.]",
    '',
    'lactantius institutes anf07 lactantius-institutes The Divine Institutes',
    '/ccel/schaff/anf07.iii.ii.html',
    PATRISTIC_RULE,
    '',
    'the divine institutes',
    PATRISTIC_RULE,
    '',
  ]
  const counts = [23, 20, 30, 30, 24, 25, 27]
  counts.forEach((count, index) => {
    const book = index + 1
    lines.push(`book ${toRoman(book).toLowerCase()}.`, '', `of the argument of book ${book}.`, '', PATRISTIC_RULE, '')
    for (let chapter = 1; chapter <= count; chapter += 1) {
      const heading = chapter % 3 === 0 ? 'CHAP.' : chapter % 2 === 0 ? 'Chapter' : 'Chap.'
      lines.push(
        `${heading} ${toRoman(chapter)}.--Title of chapter ${book}.${chapter}.`,
        '',
        `Body of divine institutes ${book}.${chapter}.`,
        '',
        PATRISTIC_RULE,
        '',
      )
    }
  })
  lines.push(PATRISTIC_RULE, '', 'The Epitome of the Divine Institutes.', '', 'Body of the epitome.', '')
  return lines.join('\n')
}

function ccelAthenagorasVolume(): string {
  const lines: string[] = [
    "of the apostle's speech to the men of Athens.]",
    PATRISTIC_RULE,
    '',
    'A Plea [698] For the Christians',
    '',
    'By Athenagoras the Athenian: Philosopher and Christian',
    PATRISTIC_RULE,
    '',
    'To the Emperors Marcus Aurelius Anoninus and Lucius Aurelius Commodus,',
    '',
    'conquerors of Armenia and Sarmatia, and more than all, philosophers.',
    '',
    PATRISTIC_RULE,
    '',
  ]
  for (let chapter = 1; chapter <= 37; chapter += 1) {
    lines.push(
      `Chapter ${toRoman(chapter)}.--Title of plea chapter ${chapter}.`,
      '',
      `Body of plea chapter ${chapter}.`,
      '',
      PATRISTIC_RULE,
      '',
    )
  }
  lines.push(
    '',
    '[698] Literally, "embassy." [By this name best known to scholars.]',
    '',
    'athenagoras treatise anf02 athenagoras_treatise The Treatise of',
    'Athenagoras /ccel/schaff/anf02.v.iii.html',
    PATRISTIC_RULE,
    '',
    'The Treatise of Athenagoras',
    '',
    'The Athenian, Philosopher and Christian, on the Resurrection of the Dead.',
    '',
    'Chapter I.--Defence of the Truth Should Precede Discussions Regarding It.',
    '',
    'Body of the resurrection treatise.',
    '',
  )
  return lines.join('\n')
}

function ccelCyrilVolume(): string {
  const lines: string[] = [
    // The volume's own title page also prints "Catechetical Lectures"; the
    // extractor must not start there.
    'The',
    '',
    'Catechetical Lectures',
    '',
    'of',
    '',
    'S. Cyril,',
    '',
    'Archbishop of Jerusalem,',
    '',
    'with a revised translation, introduction, notes, and indices,',
    '',
    'E. H. G',
    PATRISTIC_RULE,
    PATRISTIC_RULE,
    '',
    // The work's own display title, immediately above the Procatechesis.
    'The',
    '',
    'Catechetical Lectures',
    '',
    'of',
    '',
    'S. Cyril,',
    '',
    'Archbishop of Jerusalem.',
    '',
    '------------------------',
    '',
    'PROCATECHESIS,',
    '',
    'OR,',
    '',
    'PROLOGUE TO THE CATECHETICAL LECTURES OF OUR HOLY FATHER,',
    '',
    'CYRIL, ARCHBISHOP OF JERUSALEM.',
    '',
    '------------------------',
    '',
    'Body of the procatechesis.',
    '',
    PATRISTIC_RULE,
    '',
    'FIRST CATECHETICAL LECTURE',
    '',
    'of',
    '',
    'Our Holy Father Cyril,',
    '',
    'Body of lecture 1.',
    '',
    PATRISTIC_RULE,
    '',
  ]
  for (let lecture = 2; lecture <= 23; lecture += 1) {
    lines.push(`Lecture ${toRoman(lecture)}.`, '', `Body of lecture ${lecture}.`, '', PATRISTIC_RULE, '')
  }
  lines.push(
    PATRISTIC_RULE,
    '',
    'Select Orations',
    '',
    'of',
    '',
    'Saint Gregory Nazianzen,',
    '',
    'Body of the next work.',
    '',
  )
  return lines.join('\n')
}

describe('section extractors: Cassian, Institutes and Conferences (2026-11-25)', () => {
  it('slices the twelve books of the Institutes out of NPNF2-11', () => {
    const extraction = extractSections('npnf211-cassian-institutes', ccelCassianVolume())
    expect(extraction.sliceTitle).toBe(
      'The Twelve Books of John Cassian on the Institutes of the Coenobia, and the Remedies for the Eight Principal Faults',
    )
    expect(extraction.authorEvidence).toBe('John Cassian')
    expect(extraction.sections).toHaveLength(280)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(12)
    expect(extraction.sections[0].heading).toBe('Book I.')
    expect(extraction.sections[0].text).toContain('The Twelve Books of John Cassian')
    const perBook = new Map<number, number>()
    for (const section of extraction.sections) {
      if (section.chapterNumber > 0) {
        perBook.set(section.bookNumber, (perBook.get(section.bookNumber) ?? 0) + 1)
      }
    }
    expect([...perBook.entries()]).toEqual([
      [1, 11], [2, 18], [3, 12], [4, 43], [5, 41], [7, 31], [8, 22], [9, 13], [10, 25], [11, 19], [12, 33],
    ])
    // Book VI is the translator's note, stored as its own opening row.
    const bookSix = extraction.sections.filter((section) => section.bookNumber === 6)
    expect(bookSix).toHaveLength(1)
    expect(bookSix[0].chapterNumber).toBe(0)
    expect(bookSix[0].text).toContain('omit altogether the translation of this book')
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('Chapter XXXIII.')
    expect(last.text).toContain('Body of institute 12.33.')
    expect(last.text).not.toContain('Conference of Abbot')
    expect(last.text).not.toContain('NESTORIUS')
  })

  it('slices the twenty-four Conferences into their three printed Parts', () => {
    const extraction = extractSections('npnf211-cassian-conferences', ccelCassianVolume())
    expect(extraction.sliceTitle).toBe('The Conferences of John Cassian')
    expect(extraction.authorEvidence).toBe('John Cassian')
    expect(extraction.sections).toHaveLength(27)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(3)
    const perPart = new Map<number, number>()
    for (const section of extraction.sections) {
      if (section.chapterNumber > 0) perPart.set(section.bookNumber, (perPart.get(section.bookNumber) ?? 0) + 1)
    }
    expect([...perPart.entries()]).toEqual([[1, 10], [2, 7], [3, 7]])
    expect(extraction.sections.map((section) => section.chapterNumber).filter((n) => n > 0)).toEqual(
      Array.from({ length: 24 }, (_, index) => index + 1),
    )
    expect(extraction.sections[0].heading).toBe('Part I.')
    expect(extraction.sections[0].text).toContain('The Conferences of John Cassian.')
    expect(extraction.sections[0].text).toContain('Preface to part 1.')
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('XXIV. Conference of Abbot Number 24.')
    expect(last.text).toContain('Body of conference 24.')
    expect(last.text).not.toContain('Spiritual Conferences')
    expect(last.text).not.toContain('INCARNATION OF THE LORD')
  })

  it('loses no printed character in either Cassian work', () => {
    const volume = ccelCassianVolume()
    const nws = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length
    for (const extractor of ['npnf211-cassian-institutes', 'npnf211-cassian-conferences'] as const) {
      const extraction = extractSections(extractor, volume)
      const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
      const first = extraction.sections[0]
      const last = extraction.sections[extraction.sections.length - 1]
      const region = volume
        .slice(first.charStart, last.charEnd)
        .split('\n')
        .filter((line) => line.trim() !== PATRISTIC_RULE)
        .join('\n')
      expect(nws(stored), extractor).toBe(nws(region))
    }
  })

  it('fails closed on a lost chapter, a renumbered book, or a lost boundary', () => {
    const volume = ccelCassianVolume()
    expect(() =>
      extractSections(
        'npnf211-cassian-institutes',
        volume.replace('Chapter XI.\n\nBody of institute 1.11.', 'Body of institute 1.11.'),
      ),
    ).toThrow(/book 1 has 10 chapter headings, expected 11/)
    expect(() =>
      extractSections('npnf211-cassian-institutes', volume.replace('Book XII.', 'Book XI.')),
    ).toThrow(/printed book 12 reads as book 11/)
    expect(() =>
      extractSections('npnf211-cassian-institutes', volume.replace(/The Conferences of John Cassian\./g, 'The Conferences')),
    ).toThrow(/title after Cassian Institutes was not found/)
    expect(() =>
      extractSections(
        'npnf211-cassian-conferences',
        volume.replace('XXIV. Conference of Abbot Number 24.', 'XXIII. Conference of Abbot Number 24.'),
      ),
    ).toThrow(/Conferences are not consecutive/)
    expect(() =>
      extractSections('npnf211-cassian-conferences', volume.replace('THE SEVEN BOOKS OF JOHN CASSIAN', 'THE SEVEN BOOKS')),
    ).toThrow(/the next work's title \(the Seven Books against Nestorius\) was not found/)
  })
})

describe('section extractors: Lactantius, Divine Institutes (2026-11-25)', () => {
  it('slices the seven books and keeps each printed heading shape', () => {
    const extraction = extractSections('anf07-lactantius', ccelLactantiusVolume())
    expect(extraction.sliceTitle).toBe('The Divine Institutes')
    expect(extraction.authorEvidence).toBe('Lactantius')
    expect(extraction.sections).toHaveLength(186)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(7)
    expect(extraction.sections[0].heading).toBe('book i.')
    expect(extraction.sections[0].text).toContain('the divine institutes')
    expect(extraction.sections[0].text).toContain('of the argument of book 1.')
    expect(extraction.sections[1].heading).toBe('Chap. I.--Title of chapter 1.1.')
    expect(extraction.sections[2].heading).toBe('Chapter II.--Title of chapter 1.2.')
    expect(extraction.sections[3].heading).toBe('CHAP. III.--Title of chapter 1.3.')
    const perBook = new Map<number, number>()
    for (const section of extraction.sections) {
      if (section.chapterNumber > 0) perBook.set(section.bookNumber, (perBook.get(section.bookNumber) ?? 0) + 1)
    }
    expect([...perBook.entries()]).toEqual([[1, 23], [2, 20], [3, 30], [4, 30], [5, 24], [6, 25], [7, 27]])
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('CHAP. XXVII.--Title of chapter 7.27.')
    expect(last.text).toContain('Body of divine institutes 7.27.')
    expect(last.text).not.toContain('epitome')
  })

  it('loses no printed character', () => {
    const volume = ccelLactantiusVolume()
    const nws = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length
    const extraction = extractSections('anf07-lactantius', volume)
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    const region = volume
      .slice(first.charStart, last.charEnd)
      .split('\n')
      .filter((line) => line.trim() !== PATRISTIC_RULE)
      .join('\n')
    expect(nws(stored)).toBe(nws(region))
  })

  it('fails closed on a lost chapter or a lost next-work boundary', () => {
    const volume = ccelLactantiusVolume()
    expect(() =>
      extractSections('anf07-lactantius', volume.replace('Chapter XX.--Title of chapter 1.20.\n\n', '')),
    ).toThrow(/book 1 has 22 chapter headings, expected 23/)
    expect(() =>
      extractSections('anf07-lactantius', volume.replace(/The Epitome of the Divine Institutes\./g, 'The Epitome')),
    ).toThrow(/title after Lactantius Divine Institutes was not found/)
  })
})

describe('section extractors: Athenagoras, Plea for the Christians (2026-11-25)', () => {
  it('keeps the printed title with its footnote mark and stops before the next work', () => {
    const extraction = extractSections('anf02-athenagoras', ccelAthenagorasVolume())
    expect(extraction.sliceTitle).toBe('A Plea for the Christians')
    expect(extraction.authorEvidence).toBe('Athenagoras the Athenian')
    expect(extraction.sections).toHaveLength(38)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toBe('A Plea [698] For the Christians')
    expect(extraction.sections[0].text).toContain('By Athenagoras the Athenian')
    expect(extraction.sections[1].heading).toBe('Chapter I.--Title of plea chapter 1.')
    expect(extraction.sections.map((section) => section.chapterNumber).filter((n) => n > 0)).toEqual(
      Array.from({ length: 37 }, (_, index) => index + 1),
    )
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('Chapter XXXVII.--Title of plea chapter 37.')
    expect(last.text).toContain('Body of plea chapter 37.')
    // The title's own footnote is printed before the next work's breadcrumb and
    // belongs to this work; the next work's title and body do not.
    expect(last.text).toContain('[698] Literally, "embassy."')
    expect(last.text).not.toContain('The Treatise of Athenagoras')
    expect(last.text).not.toContain('resurrection treatise')
  })

  it('loses no printed character', () => {
    const volume = ccelAthenagorasVolume()
    const nws = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length
    const extraction = extractSections('anf02-athenagoras', volume)
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    const region = volume
      .slice(first.charStart, last.charEnd)
      .split('\n')
      .filter((line) => line.trim() !== PATRISTIC_RULE)
      .join('\n')
    expect(nws(stored)).toBe(nws(region))
  })

  it('fails closed on a lost chapter or a lost next-work breadcrumb', () => {
    const volume = ccelAthenagorasVolume()
    expect(() =>
      extractSections('anf02-athenagoras', volume.replace('Chapter XXXVII.--Title of plea chapter 37.\n\n', '')),
    ).toThrow(/expected 37 Athenagoras Plea chapters, found 36/)
    expect(() =>
      extractSections(
        'anf02-athenagoras',
        volume.replace('athenagoras treatise anf02 athenagoras_treatise The Treatise of', 'breadcrumb removed'),
      ),
    ).toThrow(/next work's heading after Athenagoras Plea was not found/)
  })
})

describe('section extractors: Cyril, Catechetical Lectures (2026-11-25)', () => {
  it('stores the work title, the Procatechesis and Lectures I-XXIII', () => {
    const extraction = extractSections('npnf207-cyril', ccelCyrilVolume())
    expect(extraction.sliceTitle).toBe('The Catechetical Lectures of S. Cyril, Archbishop of Jerusalem')
    expect(extraction.authorEvidence).toBe('Cyril, Archbishop of Jerusalem')
    expect(extraction.sections).toHaveLength(24)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toBe('PROCATECHESIS,')
    expect(extraction.sections[0].text).toContain('The')
    expect(extraction.sections[0].text).toContain('Catechetical Lectures')
    expect(extraction.sections[1].heading).toBe('FIRST CATECHETICAL LECTURE')
    expect(extraction.sections[1].chapterNumber).toBe(1)
    expect(extraction.sections[23].heading).toBe('Lecture XXIII.')
    expect(extraction.sections[23].chapterNumber).toBe(23)
    expect(extraction.sections[23].text).toContain('Body of lecture 23.')
    expect(extraction.sections[23].text).not.toContain('Select Orations')
    expect(extraction.sections[23].text).not.toContain('next work')
  })

  it('loses no printed character', () => {
    const volume = ccelCyrilVolume()
    const nws = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length
    const extraction = extractSections('npnf207-cyril', volume)
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    const region = volume.slice(first.charStart, last.charEnd)
    expect(nws(stored)).toBe(
      nws(region.split('\n').filter((line) => !/^\s*(?:_{10,}|-{10,})\s*$/.test(line)).join('\n')),
    )
  })

  it('fails closed on a lost lecture or a lost next-work boundary', () => {
    const volume = ccelCyrilVolume()
    expect(() => extractSections('npnf207-cyril', volume.replace('Lecture V.\n\nBody of lecture 5.\n\n', ''))).toThrow(
      /expected 23 lectures after the Procatechesis, found 22/,
    )
    expect(() => extractSections('npnf207-cyril', volume.replace('Select Orations', 'Orations'))).toThrow(
      /next work's half-title after the Lectures was not found/,
    )
  })
})

// ---------------------------------------- Constitutions and Severus (2026-11-25)
//
// Two more slices out of ANF07 and NPNF2-11, the volumes already sliced for
// Lactantius and Cassian. The fixtures reproduce the printed shapes that matter
// to the extractors: the Constitutions' Books III-VI print no book-title page
// (their `Sec. I.` follows `Book N.` directly, so they have no chapter-0 row),
// the Life prints `Preface to Desiderius.` before `Chapter I.`, and every
// Dialogue restarts its chapter numbering at `Chapter I.`.

function ccelConstitutionsVolume(): string {
  const lines: string[] = [
    '[2536] [A valuable work, apart from many of Dr. Chase\'s personal ideas.]',
    PATRISTIC_RULE,
    '',
    'constitutions of the holy apostles. [2537]',
    '',
    'Book I.',
    '',
    'Concerning the Laity.',
    PATRISTIC_RULE,
    '',
  ]
  const counts = [3, 8, 2, 2, 3, 6, 5, 5]
  const titlePages: Record<number, string> = {
    1: 'Concerning the Laity.',
    2: 'Of Bishops, Presbyters, and Deacons.',
    7: 'Concerning the Christian Life, and the Eucharist.',
    8: 'Concerning Gifts, and Ordinations, and the Ecclesiastical Canons.',
  }
  counts.forEach((count, index) => {
    const book = index + 1
    if (book > 1) {
      lines.push(`Book ${toRoman(book)}.`, '')
      // Books III-VI print no title page: `Sec. I.` follows the book heading.
      if (titlePages[book]) lines.push(titlePages[book], PATRISTIC_RULE, '')
    }
    for (let section = 1; section <= count; section += 1) {
      if (section > 1) lines.push(PATRISTIC_RULE, '')
      lines.push(
        `Sec. ${toRoman(section)}.--Title of constitution ${book}.${section}.`,
        '',
        `Body of constitution ${book}.${section}.`,
        '',
      )
    }
  })
  lines.push(PATRISTIC_RULE, '', 'The Ecclesiastical Canons of the Same Holy Apostles. [3769]', '', 'Body of the Canons.', '')
  return lines.join('\n')
}

function ccelSeverusVolume(): string {
  const lines: string[] = [
    '[600] footnote closing the previous work.',
    PATRISTIC_RULE,
    '',
    'On the Life of St. Martin.',
    PATRISTIC_RULE,
    '',
    'Preface to Desiderius.',
    '',
    'Severus to his dearest brother Desiderius sendeth greeting.',
    '',
    PATRISTIC_RULE,
    '',
  ]
  for (let chapter = 1; chapter <= 27; chapter += 1) {
    lines.push(`Chapter ${toRoman(chapter)}.`, '', `Title of Life chapter ${chapter}.`, '', `Body of Life chapter ${chapter}.`, '', PATRISTIC_RULE, '')
  }
  lines.push(
    '',
    'The Letters of Sulpitius Severus.',
    '',
    'Body of the letters.',
    PATRISTIC_RULE,
    '',
    'Dialogues of Sulpitius Severus.',
    PATRISTIC_RULE,
    '',
  )
  const dialogues = [
    { dialogue: 1, chapters: 27, subtitle: 'Concerning the Virtues of the Monks of the East.' },
    { dialogue: 2, chapters: 14, subtitle: 'Concerning the Virtues of St. Martin.' },
    { dialogue: 3, chapters: 18, subtitle: 'The Virtues of Martin Continued.' },
  ]
  for (const spec of dialogues) {
    lines.push(`Dialogue ${toRoman(spec.dialogue)}.`, '', spec.subtitle, PATRISTIC_RULE, '')
    for (let chapter = 1; chapter <= spec.chapters; chapter += 1) {
      lines.push(`Chapter ${toRoman(chapter)}.`, '', `Body of dialogue ${spec.dialogue}.${chapter}.`, '', PATRISTIC_RULE, '')
    }
  }
  lines.push('The Doubtful Letters Of Sulpitius Severus.', '', 'Body of the doubtful letters.', '')
  return lines.join('\n')
}

const nwsOf = (value: string): number => [...value].filter((char) => !/\s/.test(char)).length

describe('section extractors: Apostolic Constitutions (2026-11-25)', () => {
  it('slices the eight books and stores the printed Sec. division as the unit', () => {
    const extraction = extractSections('anf07-constitutions', ccelConstitutionsVolume())
    expect(extraction.sliceTitle).toBe('The Apostolic Constitutions')
    expect(extraction.authorEvidence).toBe('Clement, bishop and citizen of Rome')
    expect(extraction.sections).toHaveLength(38)
    // Books I, II, VII and VIII print a title page before `Sec. I.`; each gets
    // one chapter-0 row. Books III-VI print none.
    expect(extraction.sections.filter((section) => section.chapterNumber === 0).map((section) => section.bookNumber)).toEqual([
      1, 2, 7, 8,
    ])
    const perBook = new Map<number, number>()
    for (const section of extraction.sections) {
      if (section.chapterNumber > 0) perBook.set(section.bookNumber, (perBook.get(section.bookNumber) ?? 0) + 1)
    }
    expect([...perBook.entries()]).toEqual([
      [1, 3], [2, 8], [3, 2], [4, 2], [5, 3], [6, 6], [7, 5], [8, 5],
    ])
    expect(extraction.sections[0].heading).toBe('Book I.')
    expect(extraction.sections[0].text).toContain('constitutions of the holy apostles. [2537]')
    expect(extraction.sections[0].text).toContain('Concerning the Laity.')
    expect(extraction.sections[1].heading).toBe('Sec. I.--Title of constitution 1.1.')
    expect(extraction.sections[1].structure).toBe('book:1 section:1')
  })

  it('claims the book heading of Books III-VI inside their first Section, losing no character', () => {
    const extraction = extractSections('anf07-constitutions', ccelConstitutionsVolume())
    const bookThree = extraction.sections.find((section) => section.bookNumber === 3 && section.chapterNumber === 1)
    expect(bookThree).toBeDefined()
    expect(bookThree?.heading).toBe('Sec. I.--Title of constitution 3.1.')
    // The edition prints `Book III.` above `Sec. I.` with no title page; the
    // heading is claimed by the section's body rather than dropped.
    expect(bookThree?.text.startsWith('Book III.')).toBe(true)
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('Sec. V.--Title of constitution 8.5.')
    expect(last.text).toContain('Body of constitution 8.5.')
    expect(last.text).not.toContain('Body of the Canons')
  })

  it('loses no printed character', () => {
    const volume = ccelConstitutionsVolume()
    const extraction = extractSections('anf07-constitutions', volume)
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    const region = volume
      .slice(first.charStart, last.charEnd)
      .split('\n')
      .filter((line) => line.trim() !== PATRISTIC_RULE)
      .join('\n')
    expect(nwsOf(stored)).toBe(nwsOf(region))
  })

  it('fails closed on a lost Section, a renumbered Book or a lost boundary', () => {
    const volume = ccelConstitutionsVolume()
    expect(() =>
      extractSections('anf07-constitutions', volume.replace('Sec. II.--Title of constitution 1.2.\n\nBody of constitution 1.2.\n\n', '')),
    ).toThrow(/book 1 has 2 chapter headings, expected 3/)
    expect(() => extractSections('anf07-constitutions', volume.replace('Book VIII.', 'Book VII.'))).toThrow(
      /printed book 8 reads as book 7/,
    )
    expect(() =>
      extractSections('anf07-constitutions', volume.replace('The Ecclesiastical Canons of the Same Holy Apostles.', 'The Canons.')),
    ).toThrow(/next work's title after Apostolic Constitutions was not found/)
  })
})

describe('section extractors: Sulpitius Severus (2026-11-25)', () => {
  it('stores the Life as the title, the Preface to Desiderius and 27 chapters', () => {
    const extraction = extractSections('npnf211-severus-life', ccelSeverusVolume())
    expect(extraction.sliceTitle).toBe('On the Life of St. Martin')
    expect(extraction.authorEvidence).toBe('Sulpitius Severus')
    expect(extraction.sections).toHaveLength(28)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toBe('On the Life of St. Martin.')
    expect(extraction.sections[0].text).toContain('Preface to Desiderius.')
    expect(extraction.sections[1].heading).toBe('Chapter I.')
    expect(extraction.sections[27].heading).toBe('Chapter XXVII.')
    expect(extraction.sections[27].text).toContain('Body of Life chapter 27.')
    expect(extraction.sections[27].text).not.toContain('Body of the letters')
  })

  it('slices the three Dialogues, each restarting at Chapter I', () => {
    const extraction = extractSections('npnf211-severus-dialogues', ccelSeverusVolume())
    expect(extraction.sliceTitle).toBe('Dialogues of Sulpitius Severus')
    expect(extraction.sections).toHaveLength(62)
    expect(extraction.sections.filter((section) => section.chapterNumber === 0)).toHaveLength(3)
    const perDialogue = new Map<number, number>()
    for (const section of extraction.sections) {
      if (section.chapterNumber > 0) perDialogue.set(section.bookNumber, (perDialogue.get(section.bookNumber) ?? 0) + 1)
    }
    expect([...perDialogue.entries()]).toEqual([
      [1, 27], [2, 14], [3, 18],
    ])
    expect(extraction.sections[0].heading).toBe('Dialogue I.')
    expect(extraction.sections[0].structure).toBe('dialogue:1')
    expect(extraction.sections[0].text).toContain('Concerning the Virtues of the Monks of the East.')
    const last = extraction.sections[extraction.sections.length - 1]
    expect(last.heading).toBe('Chapter XVIII.')
    expect(last.structure).toBe('dialogue:3 chapter:18')
    expect(last.text).not.toContain('Body of the doubtful letters')
  })

  it('loses no printed character in either Severus work', () => {
    const volume = ccelSeverusVolume()
    for (const extractor of ['npnf211-severus-life', 'npnf211-severus-dialogues'] as const) {
      const extraction = extractSections(extractor, volume)
      const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
      const first = extraction.sections[0]
      const last = extraction.sections[extraction.sections.length - 1]
      const region = volume
        .slice(first.charStart, last.charEnd)
        .split('\n')
        .filter((line) => line.trim() !== PATRISTIC_RULE)
        .join('\n')
      expect(nwsOf(stored), extractor).toBe(nwsOf(region))
    }
  })

  it('fails closed on a lost chapter, a renumbered Dialogue or a lost boundary', () => {
    const volume = ccelSeverusVolume()
    expect(() =>
      extractSections('npnf211-severus-life', volume.replace('Chapter XII.\n\nTitle of Life chapter 12.\n\nBody of Life chapter 12.\n\n', '')),
    ).toThrow(/expected 27 printed chapter headings, found 26/)
    expect(() =>
      extractSections('npnf211-severus-life', volume.replace('The Letters of Sulpitius Severus.', 'The Letters.')),
    ).toThrow(/next work's title \("The Letters of Sulpitius Severus"\) was not found/)
    expect(() =>
      extractSections('npnf211-severus-dialogues', volume.replace('Dialogue III.', 'Dialogue II.')),
    ).toThrow(/printed book 3 reads as book 2/)
  })
})

// ------------------------------- Early-modern demonology (2026-11-25)
//
// Three works that no CCEL volume carries: King James's Daemonologie and
// Cotton Mather's Wonders are Project Gutenberg transcriptions of the printed
// editions, and the Malleus is the Internet Archive OCR of Summers's 1928
// translation. The fixtures reproduce the shapes the extractors gate on: the
// 1597 compositor's additive `Chap. IIII.`, the five Salem trials whose numeral
// is a line of its own above a three-line title, and the Malleus's three Parts
// restarting at QUESTION I with an unnumbered General Introduction in Part III.

function daemonologieVolume(): string {
  const chapters = ['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII']
  const books = ['FIRST', 'SECONDE', 'THIRDE']
  const counts = [7, 7, 6]
  const lines = ['Daemonologie', '', 'THE PREFACE. TO THE READER.', '', 'The author addresses the reader.', '']
  books.forEach((book, index) => {
    lines.push(`${book} BOOKE.`, '', 'ARGVMENT.', '', `The argument of book ${index + 1}.`, '')
    for (let chapter = 0; chapter < counts[index]; chapter++) {
      lines.push(`Chap. ${chapters[chapter]}.`, '', `Body of book ${index + 1}, chapter ${chapter + 1}.`, '')
    }
  })
  lines.push('FINIS.', '', 'NEWES FROM SCOTLAND.', '', 'A different work.', '')
  return lines.join('\n')
}

function wondersVolume(): string {
  const lines = [
    '_The Wonders of the Invisible World:_',
    '',
    'Being an Account of the Tryals of several Witches.',
    '',
    'THE AUTHOR\'S DEFENCE.',
    '',
    'The author defends himself.',
    '',
    'ENCHANTMENTS ENCOUNTERED.',
    '',
    'SECTION I.',
    '',
    'The encounter begins.',
    '',
    'A DISCOURSE ON THE WONDERS OF',
    '',
    'THE INVISIBLE WORLD.',
    '',
    'UTTERED (IN PART) ON AUG. 4, 1692.',
    '',
    'The discourse body.',
    '',
    'AN HORTATORY AND NECESSARY ADDRESS,',
    '',
    'TO A COUNTRY NOW EXTRAORDINARILY ALARUM\'D',
    '',
    'BY THE WRATH OF THE DEVIL.',
    '',
    'The address body.',
    '',
    'A NARRATIVE OF AN APPARITION WHICH',
    '',
    'A GENTLEMAN IN BOSTON HAD',
    '',
    'OF HIS BROTHER.',
    '',
    'The narrative body.',
    '',
    'A MODERN INSTANCE OF WITCHES,',
    '',
    'DISCOVERED AND CONDEMNED',
    '',
    'IN A TRYAL BEFORE',
    '',
    'SIR MATTHEW HALE.',
    '',
    'The modern instance body.',
    '',
  ]
  const trials: Array<[string, string, string, string]> = [
    ['I', 'THE TRYAL OF G. B. AT A COURT OF', 'OYER AND TERMINER,', 'HELD IN SALEM, 1692.'],
    ['II', 'THE TRYAL OF BRIDGET BISHOP, ALIAS', 'OLIVER, AT THE COURT OF OYER AND TERMINER,', 'HELD AT SALEM, JUNE 2. 1692.'],
    ['III', 'THE TRYAL OF SUSANNA MARTIN, AT THE', 'COURT OF OYER AND TERMINER, HELD BY ADJOURNMENT', 'AT SALEM, JUNE 29. 1692.'],
    ['IV', 'THE TRYAL OF ELIZABETH HOW, AT THE', 'COURT OF OYER AND TERMINER, HELD BY ADJOURNMENT', 'AT SALEM, JUNE 30. 1692.'],
    ['V', 'THE TRIAL OF MARTHA CARRIER, AT THE', 'COURT OF OYER AND TERMINER, HELD BY ADJOURNMENT', 'AT SALEM, AUGUST 2. 1692.'],
  ]
  for (const [numeral, first, second, third] of trials) {
    lines.push(`${numeral}.`, '', first, '', second, '', third, '', `Body of trial ${numeral}.`, '')
  }
  for (const heading of ['THE FIRST CURIOSITIE.', 'A SECOND CURIOSITIE.', 'A THIRD CURIOSITIE.', 'A FOURTH CURIOSITIE.']) {
    lines.push(heading, '', `Body after ${heading}`, '')
  }
  lines.push('THE DEVIL DISCOVERED.', '', '2 Cor. II. 11.', '', 'The devil discovered body.', '')
  lines.push(
    'A FURTHER ACCOUNT OF THE TRYALS OF',
    '',
    'THE NEW-ENGLAND WITCHES, SENT IN A LETTER.',
    '',
    "Increase Mather's separate work.",
    '',
  )
  return lines.join('\n')
}

function malleusVolume(): string {
  const lines = ['MALLEUS', '', 'THE FIRST PART TREAT¬', 'ING OF THE THREE NECESSARY CONCOMITANTS OF WITCHCRAFT', '', 'PART I', '']
  for (let question = 1; question <= 18; question++) {
    lines.push(`QUESTION ${toRoman(question)}`, '', `Body of Part I question ${question}.`, '')
  }
  lines.push('THE SECOND PART,', '', 'TREATING OF THE METHODS BY WHICH WITCHCRAFT IS INFLICTED', '')
  for (let question = 1; question <= 2; question++) {
    lines.push(`QUESTION ${toRoman(question)}`, '', `Body of Part II question ${question}.`, '')
  }
  lines.push(
    'THE THIRD PART',
    '',
    'RELATING TO THE JUDICIAL PROCEEDINGS',
    '',
    'GENERAL',
    '',
    '&',
    '',
    'INTRODUCTORY',
    '',
    'Who are the Fit and Proper Judges?',
    '',
    'The general introduction body.',
    '',
  )
  for (let question = 1; question <= 35; question++) {
    lines.push(`QUESTION ${toRoman(question)}`, '', `Body of Part III question ${question}.`, '')
  }
  lines.push(
    'Official Letter of Approbation of the Malleus Maleficarum from the Faculty of Theology',
    '',
    'The approbation is an appendix, not the treatise.',
    '',
  )
  return lines.join('\n')
}

describe('section extractors: early-modern demonology (2026-11-25)', () => {
  it('stores the Daemonologie preface and three books of 7, 7 and 6 chapters', () => {
    const extraction = extractSections('pg25929-daemonologie', daemonologieVolume())
    expect(extraction.sliceTitle).toBe('Daemonologie')
    expect(extraction.authorEvidence).toBe('James RX')
    expect(extraction.sections).toHaveLength(21)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toBe('THE PREFACE. TO THE READER.')
    expect(extraction.sections[1].bookNumber).toBe(1)
    expect(extraction.sections[1].chapterNumber).toBe(1)
    expect(extraction.sections[1].heading).toBe('Chap. I.')
    // The book title and argument are inside Chapter I, which the 1597 printing
    // gives no separate ordinal.
    expect(extraction.sections[1].text).toContain('FIRST BOOKE.')
    expect(extraction.sections[1].text).toContain('The argument of book 1.')
    expect(extraction.sections[8].bookNumber).toBe(2)
    expect(extraction.sections[8].chapterNumber).toBe(1)
    expect(extraction.sections[20].bookNumber).toBe(3)
    expect(extraction.sections[20].chapterNumber).toBe(6)
    expect(extraction.sections[20].text).not.toContain('FINIS.')
    expect(extraction.sections[20].text).not.toContain('NEWES FROM SCOTLAND')
  })

  it('accepts the 1597 `Chap. IIII.` spelling but loses no printed character', () => {
    const volume = daemonologieVolume()
    const extraction = extractSections('pg25929-daemonologie', volume)
    expect(extraction.sections[4].heading).toBe('Chap. IIII.')
    expect(extraction.sections[4].chapterNumber).toBe(4)
    const nwsOf = (value: string): number => value.replace(/\s+/g, '').length
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    expect(nwsOf(stored)).toBe(nwsOf(volume.slice(first.charStart, last.charEnd)))
  })

  it('fails closed on a lost chapter or a lost end marker', () => {
    const volume = daemonologieVolume()
    expect(() =>
      extractSections('pg25929-daemonologie', volume.replace('Chap. V.\n\nBody of book 2, chapter 5.\n\n', '')),
    ).toThrow(/book 2 has 6 chapter headings, expected 7/)
    expect(() => extractSections('pg25929-daemonologie', volume.replace('FINIS.', 'THE END.'))).toThrow(
      /"FINIS." end marker was not found/,
    )
  })

  it('stores the Wonders title page, sixteen chapters and the five numbered trials', () => {
    const extraction = extractSections('pg28513-wonders', wondersVolume())
    expect(extraction.sliceTitle).toBe('The Wonders of the Invisible World')
    expect(extraction.authorEvidence).toBe('Cotton Mather, D.D.')
    expect(extraction.sections).toHaveLength(17)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toBe('_The Wonders of the Invisible World:_')
    expect(extraction.sections[3].heading).toBe(
      'A DISCOURSE ON THE WONDERS OF THE INVISIBLE WORLD. UTTERED (IN PART) ON AUG. 4, 1692.',
    )
    expect(extraction.sections[7].heading).toBe(
      'I. THE TRYAL OF G. B. AT A COURT OF OYER AND TERMINER, HELD IN SALEM, 1692.',
    )
    expect(extraction.sections[11].heading).toBe(
      'V. THE TRIAL OF MARTHA CARRIER, AT THE COURT OF OYER AND TERMINER, HELD BY ADJOURNMENT AT SALEM, AUGUST 2. 1692.',
    )
    expect(extraction.sections[16].heading).toBe('THE DEVIL DISCOVERED.')
    expect(extraction.sections[16].text).not.toContain('A FURTHER ACCOUNT')
    expect(extraction.sections[16].text).not.toContain('Increase Mather')
  })

  it('loses no printed character in the Wonders and refuses a renumbered trial', () => {
    const volume = wondersVolume()
    const extraction = extractSections('pg28513-wonders', volume)
    const nwsOf = (value: string): number => value.replace(/\s+/g, '').length
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    expect(nwsOf(stored)).toBe(nwsOf(volume.slice(first.charStart, last.charEnd)))
    expect(() => extractSections('pg28513-wonders', volume.replace('IV.\n\nTHE TRYAL OF ELIZABETH HOW', 'VI.\n\nTHE TRYAL OF ELIZABETH HOW'))).toThrow(
      /Salem trial numbered VI sits before trial 4/,
    )
  })

  it('stores the Malleus as three Parts, the General Introduction and 55 Questions', () => {
    const extraction = extractSections('ia-b3136245x-malleus', malleusVolume())
    expect(extraction.sliceTitle).toBe('Malleus Maleficarum')
    expect(extraction.authorEvidence).toBe('Henry Kramer and James Sprenger')
    expect(extraction.sections).toHaveLength(58)
    expect(extraction.sections[0].bookNumber).toBe(1)
    expect(extraction.sections[0].chapterNumber).toBe(0)
    expect(extraction.sections[0].heading).toContain('THE FIRST PART TREAT¬')
    expect(extraction.sections[1].heading).toBe('QUESTION I')
    expect(extraction.sections[18].chapterNumber).toBe(18)
    expect(extraction.sections[19].bookNumber).toBe(2)
    expect(extraction.sections[19].chapterNumber).toBe(0)
    expect(extraction.sections[22].bookNumber).toBe(3)
    expect(extraction.sections[22].chapterNumber).toBe(0)
    expect(extraction.sections[22].heading).toBe('GENERAL & INTRODUCTORY')
    expect(extraction.sections[22].text).toContain('RELATING TO THE JUDICIAL PROCEEDINGS')
    expect(extraction.sections[22].text).toContain('The general introduction body.')
    expect(extraction.sections[23].chapterNumber).toBe(1)
    expect(extraction.sections[57].chapterNumber).toBe(35)
    expect(extraction.sections[57].text).not.toContain('Official Letter of Approbation')
  })

  it('loses no printed character in the Malleus and fails closed on a lost Question', () => {
    const volume = malleusVolume()
    const extraction = extractSections('ia-b3136245x-malleus', volume)
    const nwsOf = (value: string): number => value.replace(/\s+/g, '').length
    const stored = extraction.sections.map((section) => `${section.heading}\n\n${section.text}`).join('\n\n')
    const first = extraction.sections[0]
    const last = extraction.sections[extraction.sections.length - 1]
    expect(nwsOf(stored)).toBe(nwsOf(volume.slice(first.charStart, last.charEnd)))
    expect(() =>
      extractSections('ia-b3136245x-malleus', volume.replace('QUESTION VII\n\nBody of Part I question 7.\n\n', '')),
    ).toThrow(/Part 1 has 17 QUESTION headings, expected 18/)
    expect(() =>
      extractSections('ia-b3136245x-malleus', volume.replace('Official Letter of Approbation', 'Approbation')),
    ).toThrow(/Cologne approbation that closes the edition was not found/)
  })
})

/**
 * The Dialogues' source is an Internet Archive OCR of the 1874 Burns & Oates
 * edition, so the fixture reproduces the scan's defects, not a clean text: the
 * corrupt banners of Books II and III, the seven chapter headings the scan
 * destroyed, `Grecory.—`/`Preter.—` speaker tokens, a hyphen broken across a
 * page break, and a running head and folio printed mid-sentence.
 */
function dialoguesVolume(): string {
  const lines: string[] = []
  const books = [
    { book: 1, banner: 'BOOK THE FIRST', chapters: 12, subtitle: '', introduction: 'INTRODUCTION.' },
    {
      book: 2,
      banner: 'Beeeook THE SECOND, .',
      chapters: 38,
      subtitle: 'LIFE AND MIRACLES OF ST. BENNET.',
      introduction: 'INTRODUCTION.',
    },
    { book: 3, banner: 'BOOK THE TH', chapters: 38, subtitle: '', introduction: 'INTRODUCTION.' },
    { book: 4, banner: 'BOOK THE FOURTH.', chapters: 60, subtitle: '', introduction: '' },
  ]
  const destroyed: Record<string, { printed: string; title: string }> = {
    '2:2': { printed: 'CHAP IMR: SUL:', title: 'How he overcame a great Temptation of the Flesh.' },
    '2:3': {
      printed: 'CEA Re Tl:',
      title: 'Hlow Bennet, by the sign of the holy Cross, brake a drinking-glass in pieces.',
    },
    '2:20': { printed: 'CHAPTER XxX.', title: 'How holy Bennet knew the proud thought of one of his Monks.' },
    '3:7': { printed: 'CHARTER Wit;', title: 'Of Andrew, Bishop of Fondi.' },
    '3:10': { printed: 'CHARTER 2xe', title: 'Of Sabinus, Bishop of Piacenza.' },
    '4:13': { printed: 'CHAPTER OXI,', title: 'Of the death of a Nun called Galla.' },
    '4:27': { printed: 'CHAP TERA XexwVvalle', title: 'Of the death of the Count Theophanius.' },
  }
  for (const spec of books) {
    lines.push(spec.banner, '', '')
    if (spec.subtitle) lines.push(spec.subtitle, '', '')
    if (spec.introduction) lines.push(spec.introduction, '', '', `The opening of Book ${spec.book}.`, '')
    for (let chapter = 1; chapter <= spec.chapters; chapter++) {
      const damage = destroyed[`${spec.book}:${chapter}`]
      lines.push(damage ? damage.printed : `CHAPTER ${toRoman(chapter)}.`, '')
      lines.push('', damage ? damage.title : `Of the ${chapter}th record of Book ${spec.book}.`, '')
      if (spec.book === 1 && chapter === 1) {
        lines.push('Grecory.—The first record, whose reading con-', '', '', 'version the page break interrupted.', '')
      } else if (spec.book === 1 && chapter === 2) {
        lines.push(
          'Preter.—The second record.',
          '',
          '',
          '108 The Dialogues of St. Gregory.',
          '',
          '',
          'The second record continues after the running head.',
          '',
        )
      } else if (spec.book === 1 && chapter === 3) {
        lines.push('The third record prints a word bro-', 'ken across two printed lines.', '')
      } else {
        lines.push(`The record of Book ${spec.book} chapter ${chapter}.`, '')
      }
    }
  }
  lines.push('__ COLERIDGE, .- Hed.»', '', 'The back cover of the scanned volume.', '')
  return lines.join('\n')
}

describe('section extractors: Gregory the Dialogues (2026-11-25)', () => {
  it('stores four books of 12, 38, 38 and 60 chapters plus three printed introductions', () => {
    const extraction = extractSections('ia-dialogues-of-gregory', dialoguesVolume())
    expect(extraction.sliceTitle).toBe('The Dialogues of Saint Gregory the Great')
    expect(extraction.authorEvidence).toBe('Gregory the Great')
    expect(extraction.sections).toHaveLength(151)
    const perBook = [1, 2, 3, 4].map((book) => extraction.sections.filter((section) => section.bookNumber === book))
    expect(perBook.map((rows) => rows.length)).toEqual([13, 39, 39, 60])
    expect(perBook.map((rows) => rows[0].chapterNumber)).toEqual([0, 0, 0, 1])
    expect(perBook.map((rows) => rows[rows.length - 1].chapterNumber)).toEqual([12, 38, 38, 60])
    for (const rows of perBook) {
      const numbers = rows.map((row) => row.chapterNumber)
      expect(numbers).toEqual(numbers[0] === 0 ? [0, ...numbers.slice(1)] : numbers)
      for (let i = 1; i < numbers.length; i++) expect(numbers[i]).toBe(numbers[i - 1] + 1)
    }
    expect(extraction.sections[0].heading).toBe('INTRODUCTION.')
    expect(extraction.sections[1].heading).toBe('CHAPTER I. Of the 1th record of Book 1.')
    expect(extraction.sections[13].heading).toBe('LIFE AND MIRACLES OF ST. BENNET. INTRODUCTION.')
    expect(extraction.sections[151 - 1].heading).toBe('CHAPTER LX. Of the 60th record of Book 4.')
  })

  it('recovers the seven headings the scan destroyed from their printed titles', () => {
    const extraction = extractSections('ia-dialogues-of-gregory', dialoguesVolume())
    const at = (book: number, chapter: number): string =>
      extraction.sections.find((section) => section.bookNumber === book && section.chapterNumber === chapter)
        ?.heading ?? 'missing'
    expect(at(2, 2)).toBe('CHAPTER II. How he overcame a great Temptation of the Flesh.')
    expect(at(2, 3)).toBe(
      'CHAPTER III. Hlow Bennet, by the sign of the holy Cross, brake a drinking-glass in pieces.',
    )
    expect(at(2, 20)).toBe('CHAPTER XX. How holy Bennet knew the proud thought of one of his Monks.')
    expect(at(3, 7)).toBe('CHAPTER VII. Of Andrew, Bishop of Fondi.')
    expect(at(3, 10)).toBe('CHAPTER X. Of Sabinus, Bishop of Piacenza.')
    expect(at(4, 13)).toBe('CHAPTER XIII. Of the death of a Nun called Galla.')
    expect(at(4, 27)).toBe('CHAPTER XXVII. Of the death of the Count Theophanius.')
  })

  it('canonicalises the dialogue speaker tokens and rejoins a word broken by a page break', () => {
    const extraction = extractSections('ia-dialogues-of-gregory', dialoguesVolume())
    const first = extraction.sections[1].text
    expect(first.startsWith('GREGORY.—The first record')).toBe(true)
    expect(first).toContain('whose reading conversion the page break interrupted.')
    expect(extraction.sections[2].text.startsWith('PETER.—The second record.')).toBe(true)
  })

  it('removes the running head and folio the page break printed mid-sentence', () => {
    const extraction = extractSections('ia-dialogues-of-gregory', dialoguesVolume())
    const second = extraction.sections[2].text
    expect(second).not.toContain('108')
    expect(second).not.toContain('The Dialogues of St. Gregory.')
    expect(second).toContain('The second record continues after the running head.')
  })

  it('reports a closed ledger: every non-blank line claimed once, every repair counted', () => {
    const report = extractDialogues(dialoguesVolume())
    const claimed = Object.values(report.claims).reduce((sum, value) => sum + value, 0)
    expect(claimed).toBe(report.slice.nonBlankLines)
    expect(report.rows).toBe(151)
    expect(report.recovered.map((entry) => `${entry.book}:${entry.chapter}`)).toEqual([
      '2:2',
      '2:3',
      '2:20',
      '3:7',
      '3:10',
      '4:13',
      '4:27',
    ])
    expect(report.transformations.chapterNumeralRecovered).toBe(7)
    expect(report.transformations.chapterNumeralRepaired).toBe(0)
    expect(report.transformations.speakerCanonicalised).toBe(2)
    expect(report.transformations.pageBreakWordRejoined).toBe(1)
    expect(report.transformations.hyphenBrokenWordRejoined).toBe(1)
    expect(report.sections[3].text).toContain('a word broken across two printed lines')
    expect(report.words.sourceSlice).toBeGreaterThan(report.words.storedBody)
  })

  it('fails closed on a lost chapter heading, a missing banner, and a wrong damaged heading', () => {
    const volume = dialoguesVolume()
    expect(() => extractSections('ia-dialogues-of-gregory', volume.replace('CHAPTER VII.\n\n\nOf the 7th record of Book 1.', 'Of the 7th record of Book 1.'))).toThrow(
      /does not decode/,
    )
    expect(() => extractSections('ia-dialogues-of-gregory', volume.replace('Beeeook THE SECOND, .', 'THE SECOND BOOK'))).toThrow(
      /Book 2's banner matched 0 lines/,
    )
    expect(() => extractSections('ia-dialogues-of-gregory', volume.replace('CEA Re Tl:', 'CEA Re T2:'))).toThrow(
      /damaged heading reads/,
    )
  })
})
