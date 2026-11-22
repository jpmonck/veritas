/**
 * Section extractors for CCEL works that exist only inside a larger volume.
 *
 * Four catalog works had no standalone edition on CCEL or Project Gutenberg.
 * Their text is real and public domain, but it sits inside a volume that holds
 * other works too, so the ordinary importer refuses the download by its own
 * declared title (`source_scope_mismatch`). A different URL cannot fix that;
 * the host does not publish one.
 *
 * Each extractor below names a slice of one verified download. It is not a
 * search: the anchors are the volume's own headings, and a missing anchor is a
 * failed import, never an empty success. The slice's own title is returned so
 * the ordinary identity/scope gate can still prove it is the catalog work.
 *
 * Everything here is pure and network-free. Input MUST already be normalized by
 * `normalizeWhitespace` in `parse.ts`, so line offsets and the stored text agree.
 */

import { ParseError, type SectionExtractorId } from './types'

export interface ExtractedSection {
  bookNumber: number
  chapterNumber: number
  sectionNumber: number
  heading: string
  text: string
  charStart: number
  charEnd: number
}

export interface SectionExtraction {
  extractor: SectionExtractorId
  /** The heading the slice states about itself; used by the identity gate. */
  sliceTitle: string
  /**
   * The name the slice's own front matter gives the author, normalized to the
   * catalog's spelling. The volume `Creator(s)` often names only the series
   * editor, so it cannot be used directly; the extractor's title/end anchors are
   * what prove the slice is the right work.
   */
  authorEvidence: string
  sections: ExtractedSection[]
}

interface Line {
  text: string
  start: number
  end: number
}

interface SectionExtractor {
  sliceTitle: string
  authorEvidence: string
  extract(normalized: string): ExtractedSection[]
}

const RULE_LINE = /^\s*(?:_{10,}|-{10,})\s*$/
const CHAPTER_HEADING = /^Chapter (\d+)\s*(?:\.\s*)?--/
const BOOK_HEADING = /^Book (I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV)\.$/
const HOMILY_HEADING = /^Homily ([IVXL]+)\.$/
const PROSLOGION_CHAPTER = /^CHAPTER ([IVXL]+)\.$/

const ROMAN_VALUES: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 }

export function romanToInt(roman: string): number {
  const upper = roman.trim().toUpperCase()
  if (!/^[IVXLC]+$/.test(upper)) throw new Error(`not a roman numeral: ${roman}`)

  let total = 0
  for (let i = 0; i < upper.length; i++) {
    const value = ROMAN_VALUES[upper[i]]
    const next = ROMAN_VALUES[upper[i + 1]] ?? 0
    total += value < next ? -value : value
  }

  // Reject non-canonical spellings ("IIII", "VX") so a heading cannot silently
  // become the wrong ordinal.
  if (intToRoman(total) !== upper) throw new Error(`not a canonical roman numeral: ${roman}`)
  return total
}

function intToRoman(value: number): string {
  if (!Number.isInteger(value) || value <= 0 || value >= 400) {
    throw new Error(`roman numeral out of range: ${value}`)
  }
  const table: Array<[number, string]> = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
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

function toLines(text: string): Line[] {
  const lines: Line[] = []
  let cursor = 0
  for (const raw of text.split('\n')) {
    const start = cursor
    const end = cursor + raw.length
    lines.push({ text: raw.trim(), start, end })
    cursor = end + 1
  }
  return lines
}

function fail(extractor: SectionExtractorId, message: string, details: Record<string, unknown> = {}): never {
  throw new ParseError(
    'section_extraction_failed',
    `section extractor "${extractor}" refused the download: ${message}. ` +
      'The volume was not stored; a missing section boundary is a failed import, not an empty one',
    { extractor, ...details },
  )
}

function firstIndex(lines: Line[], pattern: RegExp, from = 0): number {
  for (let i = Math.max(0, from); i < lines.length; i++) {
    if (pattern.test(lines[i].text)) return i
  }
  return -1
}

function nextContentLine(lines: Line[], from: number): number {
  for (let i = Math.max(0, from); i < lines.length; i++) {
    const text = lines[i].text
    if (text.length === 0 || RULE_LINE.test(text)) continue
    return i
  }
  return lines.length
}

/**
 * The heading block is the contiguous non-empty run that begins at `start`.
 * Every source heading in these volumes is followed by a blank line before the
 * body, so this stays a local, checkable rule rather than a guess.
 */
function headingBlock(lines: Line[], start: number): { heading: string; after: number } {
  const parts: string[] = []
  let i = start
  while (i < lines.length && lines[i].text.length > 0) {
    if (!RULE_LINE.test(lines[i].text)) parts.push(lines[i].text)
    i++
  }
  return { heading: parts.join(' ').replace(/\s+/g, ' ').trim(), after: i }
}

function trimmedSpan(text: string, start: number, end: number): { start: number; end: number } {
  let s = start
  let e = end
  while (s < e && /\s/.test(text[s])) s++
  while (e > s && /\s/.test(text[e - 1])) e--
  return { start: s, end: e }
}

function cleanBody(raw: string): string {
  return raw
    .split('\n')
    .filter((line) => !RULE_LINE.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Extract the body between a heading block's end and the next boundary. */
function bodyAfterHeading(
  text: string,
  lines: Line[],
  headingStart: number,
  boundaryLine: number,
): ExtractedSection['text'] | null {
  const block = headingBlock(lines, headingStart)
  const bodyStartLine = nextContentLine(lines, block.after)
  if (bodyStartLine >= boundaryLine) return null

  const rawStart = lines[bodyStartLine].start
  const rawEnd = lines[boundaryLine - 1].end
  const span = trimmedSpan(text, rawStart, rawEnd)
  if (span.end <= span.start) return null
  const body = cleanBody(text.slice(span.start, span.end))
  return body.length > 0 ? body : null
}

function sectionSpan(
  text: string,
  lines: Line[],
  headingStart: number,
  boundaryLine: number,
): { start: number; end: number } {
  const block = headingBlock(lines, headingStart)
  const bodyStartLine = nextContentLine(lines, block.after)
  if (bodyStartLine >= boundaryLine) return { start: lines[headingStart].start, end: lines[headingStart].end }
  return trimmedSpan(text, lines[bodyStartLine].start, lines[boundaryLine - 1].end)
}

/* ------------------------------------------------------------------ Trinity */

/**
 * On the Trinity sits inside NPNF1-03 ("On the Holy Trinity; Doctrinal
 * Treatises; Moral Treatises", verified 2026-11-22). The work's own title block
 * ("fifteen books of aurelius augustinus ... on the Trinity") is the start
 * anchor; the next work ("The Enchiridion,") is the end anchor. Book arguments
 * become chapter 0, and every "Chapter N.--" heading becomes a row.
 */
const trinity: SectionExtractor = {
  sliceTitle: 'On the Trinity',
  authorEvidence: 'Aurelius Augustinus (Augustine of Hippo)',
  extract(text) {
    const lines = toLines(text)
    const titleAnchor = firstIndex(lines, /^fifteen books of aurelius augustinus,?$/i)
    if (titleAnchor < 0) fail('npnf103-trinity', 'the "fifteen books of aurelius augustinus" title block was not found')

    const firstBook = firstIndex(lines, /^Book I\.$/, titleAnchor)
    if (firstBook < 0) fail('npnf103-trinity', 'no "Book I." heading followed the title block')

    const end = firstIndex(lines, /^The Enchiridion,?$/, firstBook + 1)
    if (end < 0) fail('npnf103-trinity', 'the next work ("The Enchiridion") was not found; the slice has no end boundary')
    if (end <= firstBook) fail('npnf103-trinity', 'the slice end precedes its start')

    const books: Array<{ line: number; book: number; roman: string }> = []
    for (let i = firstBook; i < end; i++) {
      const match = BOOK_HEADING.exec(lines[i].text)
      if (match) books.push({ line: i, book: romanToInt(match[1]), roman: match[1] })
    }
    if (books.length !== 15) {
      fail('npnf103-trinity', `expected 15 books, found ${books.length}`, { books: books.map((book) => book.roman) })
    }

    const sections: ExtractedSection[] = []
    for (let b = 0; b < books.length; b++) {
      const book = books[b]
      const bookEnd = b + 1 < books.length ? books[b + 1].line : end

      const chapters: Array<{ line: number; chapter: number }> = []
      for (let i = book.line + 1; i < bookEnd; i++) {
        const match = CHAPTER_HEADING.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: Number(match[1]) })
      }
      if (chapters.length === 0) fail('npnf103-trinity', `Book ${book.roman} has no chapter headings`)

      // Every book opens with an argument before chapter 1. It is genuine text
      // and belongs in the book, so it gets its own row rather than being
      // dropped or silently prefixed to the first chapter.
      const argumentBoundary = chapters[0].line
      const argument = bodyAfterHeading(text, lines, book.line, argumentBoundary)
      if (argument) {
        const span = sectionSpan(text, lines, book.line, argumentBoundary)
        sections.push({
          bookNumber: book.book,
          chapterNumber: 0,
          sectionNumber: 0,
          heading: `Book ${book.roman}: Argument`,
          text: argument,
          charStart: span.start,
          charEnd: span.end,
        })
      }

      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        const boundary = c + 1 < chapters.length ? chapters[c + 1].line : bookEnd
        const block = headingBlock(lines, chapter.line)
        const body = bodyAfterHeading(text, lines, chapter.line, boundary)
        if (!body) {
          fail('npnf103-trinity', `Book ${book.roman} chapter ${chapter.chapter} has no body before its next boundary`)
        }
        const span = sectionSpan(text, lines, chapter.line, boundary)
        sections.push({
          bookNumber: book.book,
          chapterNumber: chapter.chapter,
          sectionNumber: 0,
          heading: block.heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }
    }

    return sections
  },
}

/* ---------------------------------------------------------- Homilies on John */

/**
 * NPNF1-14 contains Homilies on John (88) and Homilies on Hebrews (34). The
 * John heading and the Hebrews heading are both present; the slice ends at the
 * second one, so the Hebrews homilies are never written under John.
 */
const homiliesOnJohn: SectionExtractor = {
  sliceTitle: 'Homilies on the Gospel of St. John',
  authorEvidence: 'St. John Chrysostom, Archbishop of Constantinople',
  extract(text) {
    const lines = toLines(text)
    const johnHeading = firstIndex(lines, /^homilies of St\. John Chrysostom,?$/i)
    if (johnHeading < 0) fail('npnf114-john', 'the "homilies of St. John Chrysostom" heading was not found')

    const firstHomily = firstIndex(lines, /^Homily I\.$/, johnHeading)
    if (firstHomily < 0) fail('npnf114-john', 'no "Homily I." heading followed the work heading')

    const hebrewsHeading = firstIndex(lines, /^the homilies of St\. john Chrysostom$/i, firstHomily + 1)
    if (hebrewsHeading < 0) {
      fail('npnf114-john', 'the Hebrews volume heading was not found; the John slice has no end boundary')
    }
    if (hebrewsHeading <= firstHomily) fail('npnf114-john', 'the Hebrews boundary precedes the first homily')

    const homilies: Array<{ line: number; homily: number; roman: string }> = []
    for (let i = firstHomily; i < hebrewsHeading; i++) {
      const match = HOMILY_HEADING.exec(lines[i].text)
      if (match) homilies.push({ line: i, homily: romanToInt(match[1]), roman: match[1] })
    }
    if (homilies.length !== 88) {
      fail('npnf114-john', `expected 88 homilies, found ${homilies.length}`, { homilies: homilies.length })
    }

    return homilies.map((homily, index) => {
      const boundary = index + 1 < homilies.length ? homilies[index + 1].line : hebrewsHeading
      const block = headingBlock(lines, homily.line)
      const body = bodyAfterHeading(text, lines, homily.line, boundary)
      if (!body) fail('npnf114-john', `Homily ${homily.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, homily.line, boundary)
      return {
        bookNumber: 1,
        chapterNumber: homily.homily,
        sectionNumber: 0,
        heading: `Homily ${homily.roman}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      }
    })
  },
}

/* ---------------------------------------------------------------- Proslogion */

/**
 * Sidney Deane's volume holds Proslogium, Monologium, Gaunilon's appendix and
 * Cur Deus Homo. The Proslogion slice runs from its own title to Monologium.
 */
const proslogion: SectionExtractor = {
  sliceTitle: "Anselm's Proslogion, or Discourse on the Existence of God",
  authorEvidence: 'Anselm, Archbishop of Canterbury',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^ANSELM'S PROSLOGIUM$/i)
    if (start < 0) fail('anselm-proslogion', 'the "ANSELM\'S PROSLOGIUM" heading was not found')

    const end = firstIndex(lines, /^ANSELM'S MONOLOGIUM$/i, start + 1)
    if (end < 0) fail('anselm-proslogion', 'the Monologium heading was not found; the slice has no end boundary')

    const sections: ExtractedSection[] = []

    const preface = firstIndex(lines, /^PREFACE\.$/, start)
    if (preface < 0 || preface >= end) fail('anselm-proslogion', 'the Proslogion preface heading was not found')

    const chapters: Array<{ line: number; chapter: number; roman: string }> = []
    for (let i = start; i < end; i++) {
      const match = PROSLOGION_CHAPTER.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
    }
    if (chapters.length !== 26) {
      fail('anselm-proslogion', `expected 26 chapters, found ${chapters.length}`, { chapters: chapters.length })
    }

    const prefaceBoundary = chapters[0].line
    const prefaceBody = bodyAfterHeading(text, lines, preface, prefaceBoundary)
    if (!prefaceBody) fail('anselm-proslogion', 'the preface has no body')
    const prefaceSpan = sectionSpan(text, lines, preface, prefaceBoundary)
    sections.push({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: 'Preface',
      text: prefaceBody,
      charStart: prefaceSpan.start,
      charEnd: prefaceSpan.end,
    })

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i]
      const boundary = i + 1 < chapters.length ? chapters[i + 1].line : end
      const block = headingBlock(lines, chapter.line)
      const body = bodyAfterHeading(text, lines, chapter.line, boundary)
      if (!body) fail('anselm-proslogion', `Chapter ${chapter.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, chapter.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: chapter.chapter,
        sectionNumber: 0,
        heading: `Chapter ${chapter.roman}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* ------------------------------------------------------------------- Sinners */

/**
 * "Sinners in the Hands of an Angry God" is one sermon in CCEL's "Select
 * Sermons" (11 sermons). The body title (not the table-of-contents line, which
 * carries "[1]... [2]mp3") is the start; "A Divine and Supernatural Light" is
 * the next sermon. The sermon's own "Application" heading splits the text.
 */
const sinners: SectionExtractor = {
  sliceTitle: 'Sinners in the Hands of an Angry God',
  authorEvidence: 'Jonathan Edwards',
  extract(text) {
    const lines = toLines(text)

    // The table of contents names the sermon as "[1]Sinners ... [2]mp3". The
    // body heading is the line that is exactly the title, and it is followed by
    // the Enfield place/date. Requiring both prevents the TOC from winning.
    let start = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text !== 'Sinners in the Hands of an Angry God') continue
      const nearby = lines.slice(i + 1, Math.min(i + 9, lines.length)).some((line) => /^Enfield, Connecticut$/.test(line.text))
      if (nearby) {
        start = i
        break
      }
    }
    if (start < 0) fail('edwards-sinners', 'the body heading "Sinners in the Hands of an Angry God" was not found')

    const end = firstIndex(lines, /^A Divine and Supernatural Light,?$/i, start + 1)
    if (end < 0) fail('edwards-sinners', 'the next sermon heading was not found; the slice has no end boundary')

    const application = firstIndex(lines, /^Application$/, start + 1)
    if (application < 0 || application >= end) {
      fail('edwards-sinners', 'the sermon\'s own "Application" heading was not found')
    }

    const sections: ExtractedSection[] = []

    const firstBlock = headingBlock(lines, start)
    const firstBody = bodyAfterHeading(text, lines, start, application)
    if (!firstBody) fail('edwards-sinners', 'the sermon has no body before "Application"')
    const firstSpan = sectionSpan(text, lines, start, application)
    sections.push({
      bookNumber: 1,
      chapterNumber: 1,
      sectionNumber: 0,
      heading: firstBlock.heading,
      text: firstBody,
      charStart: firstSpan.start,
      charEnd: firstSpan.end,
    })

    const applicationBody = bodyAfterHeading(text, lines, application, end)
    if (!applicationBody) fail('edwards-sinners', '"Application" has no body')
    const applicationSpan = sectionSpan(text, lines, application, end)
    sections.push({
      bookNumber: 1,
      chapterNumber: 2,
      sectionNumber: 0,
      heading: 'Application',
      text: applicationBody,
      charStart: applicationSpan.start,
      charEnd: applicationSpan.end,
    })

    return sections
  },
}

const EXTRACTORS: Record<SectionExtractorId, SectionExtractor> = {
  'npnf103-trinity': trinity,
  'npnf114-john': homiliesOnJohn,
  'anselm-proslogion': proslogion,
  'edwards-sinners': sinners,
}

export function extractSections(extractor: SectionExtractorId, normalized: string): SectionExtraction {
  const implementation = EXTRACTORS[extractor]
  if (!implementation) {
    throw new ParseError('section_extraction_failed', `unknown section extractor "${extractor}"`, { extractor })
  }

  const sections = implementation.extract(normalized)
  if (sections.length === 0) {
    throw new ParseError('section_extraction_failed', `section extractor "${extractor}" produced no sections`, {
      extractor,
    })
  }

  const seen = new Set<string>()
  for (const section of sections) {
    const key = `${section.bookNumber}:${section.chapterNumber}:${section.sectionNumber}`
    if (seen.has(key)) {
      throw new ParseError('section_extraction_failed', `section extractor "${extractor}" produced a duplicate ${key}`, {
        extractor,
      })
    }
    seen.add(key)
    if (section.text.trim().length === 0) {
      throw new ParseError('section_extraction_failed', `section extractor "${extractor}" produced an empty ${key}`, {
        extractor,
      })
    }
  }

  return {
    extractor,
    sliceTitle: implementation.sliceTitle,
    authorEvidence: implementation.authorEvidence,
    sections,
  }
}
