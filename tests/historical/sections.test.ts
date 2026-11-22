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
