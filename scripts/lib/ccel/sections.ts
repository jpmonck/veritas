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
  /**
   * The same ordinals in the vocabulary the source prints ("part:1 question:2
   * article:3"). `locator` stays numeric for the import key; this names the
   * structure to a reader of the database.
   */
  structure?: string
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

/**
 * Line indexes that belong to CCEL's per-work navigation block (the ThML id
 * tokens and `http://www.ccel.org/ccel/...html` URL printed between two rule
 * lines just before the next work's title). A short work title such as
 * "Against Heresies: Book III" appears *inside* that block, so a plain
 * `firstIndex` would anchor on the breadcrumb instead of the real heading.
 */
function navigationSpans(lines: Line[]): Set<number> {
  const marked = new Set<number>()
  for (let i = 0; i < lines.length; i++) {
    if (!/ccel\.org\/ccel\//.test(lines[i].text)) continue
    let a = i - 1
    while (a >= 0 && !RULE_LINE.test(lines[a].text)) a--
    let b = i + 1
    while (b < lines.length && !RULE_LINE.test(lines[b].text)) b++
    for (let k = a + 1; k < b; k++) marked.add(k)
  }
  return marked
}

function firstHeading(lines: Line[], pattern: RegExp, from: number, nav: Set<number>): number {
  for (let i = Math.max(0, from); i < lines.length; i++) {
    if (!nav.has(i) && pattern.test(lines[i].text)) return i
  }
  return -1
}

/**
 * Ordinals taken from headings must run 1..n with no gap. A skipped heading
 * means a section was silently lost, which is a failed extraction rather than
 * a work with fewer chapters.
 */
function assertConsecutive(extractor: SectionExtractorId, label: string, values: number[]): void {
  for (let i = 0; i < values.length; i++) {
    if (values[i] !== i + 1) {
      fail(extractor, `${label} are not consecutive: expected ${i + 1}, found ${values[i]}`, {
        label,
        expected: i + 1,
        found: values[i],
      })
    }
  }
}

/**
 * CCEL's plain-text volumes print a navigation breadcrumb for the *next* work
 * immediately before that work's title: two lines of lower-case ThML id tokens
 * and a `http://www.ccel.org/ccel/...html` URL, then a rule. Without trimming it,
 * the previous section's last chapter ends with the next work's metadata. This
 * walks back from a work boundary over blanks, rules and that block, and returns
 * the first line that is real text. A boundary with no such block is unchanged.
 */
function trimNavigationBlock(lines: Line[], boundary: number): number {
  // CCEL sometimes prints a bare breadcrumb before the next work's title:
  //   rule
  //   "treatises anf05 cyprian-treatises The Treatises of Cyprian"
  //   "/ccel/schaff/anf05.iv.v.html"
  //   rule
  //   "The Treatises of Cyprian"
  //   rule
  //   "The Treatises of Cyprian."
  // When that bare URL is within reach of the boundary, the whole block (and
  // the duplicate title line above it) is navigation, not the previous work's
  // text. Walk back to the rule that opens the block and end the body there.
  for (let k = boundary - 1; k >= 0 && k >= boundary - 30; k--) {
    if (!/^(?:(?:https?:\/\/)?(?:www\.)?ccel\.org\/ccel\/|\/ccel\/)\S+\.html$/.test(lines[k].text)) continue
    let j = k - 1
    while (j >= 0 && !RULE_LINE.test(lines[j].text)) j--
    if (j >= 0) return j
  }

  let i = boundary - 1
  while (i >= 0 && lines[i].text.length === 0) i--
  if (i < 0 || !RULE_LINE.test(lines[i].text)) return boundary
  i--
  let sawUrl = false
  while (i >= 0 && !RULE_LINE.test(lines[i].text)) {
    if (/ccel\.org\/ccel\/|\/ccel\/[^\s]*\.html/.test(lines[i].text)) sawUrl = true
    i--
  }
  return sawUrl && i >= 0 ? i + 1 : boundary
}

function nextContentLine(lines: Line[], from: number): number {  for (let i = Math.max(0, from); i < lines.length; i++) {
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

/* ------------------------------------------------------------- Homilies on Hebrews */

/**
 * The second work in the same NPNF1-14 volume. Its own title block ("the
 * homilies of St. john Chrysostom ... on the epistle to the hebrews") opens the
 * slice and the volume's `Indexes` section closes it; 34 homilies are printed
 * between them, numbered I..XXXIV with no gap (measured 2026-11-23). The
 * translator's preface and the printed Argument belong to the work's front
 * matter and are stored as chapter 0.
 */
const homiliesOnHebrews: SectionExtractor = {
  sliceTitle: 'Homilies on Hebrews',
  authorEvidence: 'St. John Chrysostom, Archbishop of Constantinople',
  extract(text) {
    const lines = toLines(text)
    // The Johannine slice is introduced by the same words earlier in the
    // volume; the Hebrews title block is the last exact occurrence.
    let title = -1
    for (let i = 0; i < lines.length; i++) {
      if (/^the homilies of St\. john Chrysostom$/i.test(lines[i].text)) title = i
    }
    if (title < 0) fail('npnf114-hebrews', 'the Hebrews title heading was not found')

    const firstHomily = firstIndex(lines, /^Homily I\.$/, title)
    if (firstHomily < 0) fail('npnf114-hebrews', 'no "Homily I." heading followed the Hebrews title')

    // The homilies end at the volume's subject index. The CCEL wrapper's
    // `Indexes` section follows it; slicing at the index heading keeps the
    // reference block out of Homily XXXIV.
    const end = firstIndex(lines, /^INDEXES OF SUBJECTS\.$/, firstHomily + 1)
    if (end < 0) fail('npnf114-hebrews', 'the volume end marker "INDEXES OF SUBJECTS." was not found')

    const homilies: Array<{ line: number; homily: number; roman: string }> = []
    for (let i = firstHomily; i < end; i++) {
      const match = HOMILY_HEADING.exec(lines[i].text)
      if (match) homilies.push({ line: i, homily: romanToInt(match[1]), roman: match[1] })
    }
    if (homilies.length !== 34) {
      fail('npnf114-hebrews', `expected 34 homilies, found ${homilies.length}`, { homilies: homilies.length })
    }
    for (let index = 0; index < homilies.length; index++) {
      if (homilies[index].homily !== index + 1) {
        fail('npnf114-hebrews', `homily ${index + 1} is printed as ${homilies[index].roman}`, {
          expected: index + 1,
          found: homilies[index].homily,
        })
      }
    }

    const sections: ExtractedSection[] = []

    const block = headingBlock(lines, title)
    const frontStart = lines[block.after - 1].end
    const frontEnd = lines[firstHomily].start
    const frontSpan = trimmedSpan(text, frontStart, frontEnd)
    const frontBody = cleanBody(text.slice(frontSpan.start, frontSpan.end))
    if (!frontBody) fail('npnf114-hebrews', 'the Hebrews front matter has no body')
    sections.push({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: block.heading,
      text: frontBody,
      charStart: frontSpan.start,
      charEnd: frontSpan.end,
    })

    for (let index = 0; index < homilies.length; index++) {
      const homily = homilies[index]
      const boundary = index + 1 < homilies.length ? homilies[index + 1].line : end
      const body = bodyAfterHeading(text, lines, homily.line, boundary)
      if (!body) fail('npnf114-hebrews', `Homily ${homily.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, homily.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: homily.homily,
        sectionNumber: 0,
        heading: `Homily ${homily.roman}.`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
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

/* --------------------------------------------------- Against Celsus (Origen) */

interface AgainstCelsusVolumeSpec {
  extractor: SectionExtractorId
  /** The first book numeral the volume prints (1 for Volume I, 2 for Volume II). */
  bookStart: number
  /** Printed chapter count for each book the volume carries, in order. */
  chapterCounts: number[]
  /**
   * The line that ends the work in this volume. Volume I's work ends at the
   * printer's imprint (there is no index); Volume II's ends at `INDEXES.`,
   * exactly as the volume sets it.
   */
  end: RegExp
  /** The apparatus line that must follow the end line, proving the slice stops there. */
  endFollow: RegExp
}

/**
 * Origen's *Against Celsus*, trans. Frederick Crombie (Books I-VI) and W. H.
 * Cairns (Books VII-VIII), T. & T. Clark, 1869-1872.
 *
 * CCEL's ANF04 transcription of this work drops the printed `Chapter L.` of
 * Book II, so the CCEL volume could not be gated on a consecutive chapter run.
 * The Project Gutenberg edition of the same translation (eBooks #70561 and
 * #70693, April-May 2023) prints every heading: Volume I carries Origen's
 * Preface and Book I (71 chapters), Volume II carries Books II-VIII (79, 81,
 * 99, 65, 81, 70 and 76 chapters). Every numeral reads back as printed and no
 * chapter is missing (measured 2026-11-23).
 *
 * The Gutenberg header names the two-volume collection, not this work, so the
 * catalog marks these sources `identityFromSlice`; the extractor's own title
 * (`ORIGEN AGAINST CELSUS.`) is the identity claim and a file without it fails.
 * Chapter footnotes are printed after the chapter prose ("Footnote 1250:") and
 * stay inside their chapter, exactly as the volume sets them.
 */
function againstCelsusVolume(spec: AgainstCelsusVolumeSpec): SectionExtractor {
  return {
    sliceTitle: 'Against Celsus',
    authorEvidence: 'Origen',
    extract(text) {
      const lines = toLines(text)

      // The volume may hold another work before this one (Volume I prints the
      // De Principiis first). The title line names the slice, and the first
      // `BOOK` heading after it must be the spec's first book.
      const titleLine = firstIndex(lines, /^ORIGEN AGAINST CELSUS\.$/)
      if (titleLine < 0) {
        fail(spec.extractor, 'the "ORIGEN AGAINST CELSUS." title line was not found')
      }

      const end = firstIndex(lines, spec.end, titleLine + 1)
      if (end < 0) fail(spec.extractor, `the end marker ${spec.end} was not found after the title`)
      const follow = nextContentLine(lines, end + 1)
      if (follow >= lines.length || !spec.endFollow.test(lines[follow].text)) {
        fail(spec.extractor, `the end marker is not followed by ${spec.endFollow}`, {
          end: lines[end].text,
          follow: lines[follow]?.text ?? '',
        })
      }

      const books: Array<{ line: number; book: number; roman: string }> = []
      for (let i = titleLine; i < end; i++) {
        const match = /^BOOK ([IVX]+)\.$/.exec(lines[i].text)
        if (match) books.push({ line: i, book: romanToInt(match[1]), roman: match[1] })
      }
      if (books.length !== spec.chapterCounts.length) {
        fail(spec.extractor, `expected ${spec.chapterCounts.length} book headings, found ${books.length}`, {
          books: books.map((entry) => entry.roman),
        })
      }
      for (let b = 0; b < books.length; b++) {
        const expected = spec.bookStart + b
        if (books[b].book !== expected) {
          fail(spec.extractor, `book headings are not the expected run: expected ${expected}, found ${books[b].book}`, {
            expected,
            found: books[b].book,
          })
        }
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(end)
      // The title line and every book heading are printed matter with no body
      // of their own; they are the only lines outside a row. Claim them
      // explicitly so any other unclaimed line still fails the slice.
      covered[titleLine] = 1
      for (const book of books) covered[book.line] = 1
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          covered[i] = 1
        }
      }

      for (let b = 0; b < books.length; b++) {
        const book = books[b]
        const block = /^BOOK ([IVX]+)\.$/.exec(lines[book.line].text)
        const bookEnd = b + 1 < books.length ? books[b + 1].line : end

        const chapters: Array<{ line: number; chapter: number }> = []
        for (let i = book.line + 1; i < bookEnd; i++) {
          const match = /^Chapter ([IVXLC]+)\.$/.exec(lines[i].text)
          if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
        }
        if (chapters.length !== spec.chapterCounts[b]) {
          fail(spec.extractor, `Book ${book.roman} prints ${spec.chapterCounts[b]} chapters; found ${chapters.length}`, {
            book: block?.[1],
            expected: spec.chapterCounts[b],
            found: chapters.length,
          })
        }
        assertConsecutive(spec.extractor, `Book ${book.roman} chapter headings`, chapters.map((entry) => entry.chapter))

        // Book I prints Origen's own Preface before chapter I. It is the
        // book's front matter and becomes that book's chapter-0 row; the other
        // books open directly on chapter I (measured 2026-11-23).
        const preface = firstIndex(lines, /^PREFACE\.$/, book.line + 1)
        if (preface >= 0 && preface < chapters[0].line) {
          if (book.book !== 1) {
            fail(spec.extractor, `Book ${book.roman} prints a preface; only Book I is expected to have one`, {
              book: block?.[1],
              prefaceLine: preface,
            })
          }
          const prefaceBlock = headingBlock(lines, preface)
          const span = sectionSpan(text, lines, preface, chapters[0].line)
          sections.push({
            bookNumber: book.book,
            chapterNumber: 0,
            sectionNumber: 0,
            structure: `book:${book.book}`,
            heading: prefaceBlock.heading,
            text: cleanRange(text, lines, prefaceBlock.after, chapters[0].line),
            charStart: span.start,
            charEnd: span.end,
          })
          claim(preface, chapters[0].line, `Book ${book.roman} preface`)
        }

        for (let c = 0; c < chapters.length; c++) {
          const chapter = chapters[c]
          const boundary = c + 1 < chapters.length ? chapters[c + 1].line : bookEnd
          const chapterBlock = headingBlock(lines, chapter.line)
          const body = cleanRange(text, lines, chapterBlock.after, boundary)
          if (body.length === 0) {
            fail(spec.extractor, `Book ${book.roman} chapter ${chapter.chapter} has no body text`, {
              heading: chapterBlock.heading,
            })
          }
          const span = contentSpan(lines, chapter.line, boundary)
          sections.push({
            bookNumber: book.book,
            chapterNumber: chapter.chapter,
            sectionNumber: 0,
            structure: `book:${book.book} chapter:${chapter.chapter}`,
            heading: chapterBlock.heading,
            text: body,
            charStart: span.start,
            charEnd: span.end,
          })
          claim(chapter.line, boundary, `Book ${book.roman} chapter ${chapter.chapter}`)
        }
      }

      for (let i = titleLine; i < end; i++) {
        if (covered[i]) continue
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

const againstCelsusVolumeOne = againstCelsusVolume({
  extractor: 'origen-against-celsus',
  bookStart: 1,
  chapterCounts: [71],
  end: /^MURRAY AND GIBB, EDINBURGH, PRINTERS TO HER MAJESTY’S STATIONERY$/,
  endFollow: /^OFFICE\.$/,
})

const againstCelsusVolumeTwo = againstCelsusVolume({
  extractor: 'origen-against-celsus-vol2',
  bookStart: 2,
  chapterCounts: [79, 81, 99, 65, 81, 70, 76],
  end: /^INDEXES\.$/,
  endFollow: /^I\.—INDEX OF PASSAGES OF SCRIPTURE\.$/,
})

/* ------------------------------------------------- Tractates on St. John */

/**
 * NPNF1-07 opens with Augustine's 124 Tractates on the Gospel of John. The
 * slice starts at "Tractate I." and ends at the byline of the next work
 * ("St. AUGUSTIN:" over the ten homilies on 1 John), so the homilies and
 * Soliloquies later in the volume are never stored under this work.
 */
const tractatesOnJohn: SectionExtractor = {
  sliceTitle: 'Lectures or Tractates on the Gospel According to St. John',
  authorEvidence: 'St. Augustin (Augustine of Hippo)',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^Tractate I\.$/)
    if (start < 0) fail('npnf107-tractates', 'no "Tractate I." heading was found')

    // The half-title immediately above the first tractate names the Gospel;
    // without it a "Tractate I." elsewhere in the volume would be unattested.
    const halfTitle = firstIndex(lines, /^lectures or tractates$/i)
    const gospelTitle = firstIndex(lines, /^gospel according to st\. john\.$/i)
    if (halfTitle < 0 || halfTitle > start) {
      fail('npnf107-tractates', 'the "lectures or tractates" half-title was not found above the first tractate')
    }
    if (gospelTitle < 0 || gospelTitle > start) {
      fail('npnf107-tractates', 'the "gospel according to st. john" half-title was not found above the first tractate')
    }

    const end = firstIndex(lines, /^St\. AUGUSTIN:$/, start + 1)
    if (end < 0) fail('npnf107-tractates', 'the next work\'s byline was not found; the slice has no end boundary')
    if (end <= start) fail('npnf107-tractates', 'the slice end precedes its start')

    const tractates: Array<{ line: number; tractate: number; roman: string }> = []
    for (let i = start; i < end; i++) {
      const match = /^Tractate ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) tractates.push({ line: i, tractate: romanToInt(match[1]), roman: match[1] })
    }
    if (tractates.length !== 124) {
      fail('npnf107-tractates', `expected 124 tractates, found ${tractates.length}`, { tractates: tractates.length })
    }
    assertConsecutive('npnf107-tractates', 'tractates', tractates.map((entry) => entry.tractate))

    return tractates.map((tractate, index) => {
      const boundary = index + 1 < tractates.length ? tractates[index + 1].line : end
      const body = bodyAfterHeading(text, lines, tractate.line, boundary)
      if (!body) fail('npnf107-tractates', `Tractate ${tractate.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, tractate.line, boundary)
      return {
        bookNumber: 1,
        chapterNumber: tractate.tractate,
        sectionNumber: 0,
        heading: `Tractate ${tractate.roman}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      }
    })
  },
}

/* ------------------------------------------------- Homilies on First John */

/**
 * The ten homilies on 1 John follow the Tractates in the same NPNF1-07 volume.
 * The body half-title ("on the epistle of john" / "to the parthians") sits
 * above "The Prologue.", which is why it — not the volume title page — is the
 * start anchor. The slice ends at the Soliloquies byline.
 */
const homiliesOnFirstJohn: SectionExtractor = {
  sliceTitle: 'Ten Homilies on the First Epistle of John',
  authorEvidence: 'St. Augustin (Augustine of Hippo)',
  extract(text) {
    const lines = toLines(text)

    const halfTitle = firstIndex(lines, /^on the epistle of john$/i)
    if (halfTitle < 0) fail('npnf107-first-john', 'the "on the epistle of john" half-title was not found')
    const parthians = firstIndex(lines, /^to the parthians\./i, halfTitle)
    if (parthians < 0 || parthians > halfTitle + 8) {
      fail('npnf107-first-john', 'the "to the parthians" line did not follow the half-title')
    }

    const prologue = firstIndex(lines, /^The Prologue\.$/, parthians)
    if (prologue < 0) fail('npnf107-first-john', 'the "The Prologue." heading was not found')

    const end = firstIndex(lines, /^St\. AUGUSTIN:$/, prologue + 1)
    if (end < 0) fail('npnf107-first-john', 'the next work\'s byline was not found; the slice has no end boundary')
    if (end <= prologue) fail('npnf107-first-john', 'the slice end precedes its start')

    const homilies: Array<{ line: number; homily: number; roman: string }> = []
    for (let i = prologue + 1; i < end; i++) {
      const match = /^Homily ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) homilies.push({ line: i, homily: romanToInt(match[1]), roman: match[1] })
    }
    if (homilies.length !== 10) {
      fail('npnf107-first-john', `expected 10 homilies, found ${homilies.length}`, { homilies: homilies.length })
    }
    assertConsecutive('npnf107-first-john', 'homilies', homilies.map((entry) => entry.homily))

    const sections: ExtractedSection[] = []

    const prologueBody = bodyAfterHeading(text, lines, prologue, homilies[0].line)
    if (!prologueBody) fail('npnf107-first-john', 'the Prologue has no body')
    const prologueSpan = sectionSpan(text, lines, prologue, homilies[0].line)
    sections.push({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: 'The Prologue',
      text: prologueBody,
      charStart: prologueSpan.start,
      charEnd: prologueSpan.end,
    })

    for (let i = 0; i < homilies.length; i++) {
      const homily = homilies[i]
      const boundary = i + 1 < homilies.length ? homilies[i + 1].line : end
      const body = bodyAfterHeading(text, lines, homily.line, boundary)
      if (!body) fail('npnf107-first-john', `Homily ${homily.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, homily.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: homily.homily,
        sectionNumber: 0,
        heading: `Homily ${homily.roman}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* -------------------------------------------------------- On the Holy Spirit */

/**
 * NPNF2-08 ("Basil: Letters and Select Works") prints De Spiritu Sancto first,
 * under its own Greek and English title block, before the Hexæmeron. The slice
 * runs from that title to the Hexæmeron introduction; Preface + 30 chapters.
 */
const onTheHolySpirit: SectionExtractor = {
  sliceTitle: 'The Book of Saint Basil on the Spirit',
  authorEvidence: 'Saint Basil the Great, Archbishop of Cæsarea',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^THE BOOK OF SAINT BASIL ON THE SPIRIT\.$/)
    if (start < 0) fail('npnf208-spirit', 'the "THE BOOK OF SAINT BASIL ON THE SPIRIT." title was not found')

    const latinTitle = firstIndex(lines, /^DE SPIRITU SANCTO\.$/, start)
    if (latinTitle < 0 || latinTitle > start + 8) {
      fail('npnf208-spirit', 'the "DE SPIRITU SANCTO." line did not follow the English title')
    }

    const preface = firstIndex(lines, /^Preface\.$/, start)
    if (preface < 0) fail('npnf208-spirit', 'the Preface heading was not found')

    const end = firstIndex(lines, /^Introduction to the Hex/, preface + 1)
    if (end < 0) fail('npnf208-spirit', 'the Hexæmeron introduction was not found; the slice has no end boundary')
    if (end <= preface) fail('npnf208-spirit', 'the slice end precedes its start')

    const chapters: Array<{ line: number; chapter: number; roman: string }> = []
    for (let i = preface; i < end; i++) {
      const match = /^Chapter ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
    }
    if (chapters.length !== 30) {
      fail('npnf208-spirit', `expected 30 chapters, found ${chapters.length}`, { chapters: chapters.length })
    }
    assertConsecutive('npnf208-spirit', 'chapters', chapters.map((entry) => entry.chapter))

    const sections: ExtractedSection[] = []

    const prefaceBody = bodyAfterHeading(text, lines, preface, chapters[0].line)
    if (!prefaceBody) fail('npnf208-spirit', 'the Preface has no body')
    const prefaceSpan = sectionSpan(text, lines, preface, chapters[0].line)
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
      const body = bodyAfterHeading(text, lines, chapter.line, boundary)
      if (!body) fail('npnf208-spirit', `Chapter ${chapter.roman} has no body before its next boundary`)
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

/* ------------------------------------------------------- Pastoral Rule */

/**
 * NPNF2-12 prints the Pastoral Rule before Gregory's Register of Epistles. The
 * work is divided into four parts, and only Parts I, II, III and IV themselves
 * are headed; chapters restart in each part. Part II has no introduction (a
 * one-line subtitle), Parts I and III do, and Part IV is a single discourse.
 * Each part becomes a book so chapter numbers stay unambiguous.
 */
const pastoralRule: SectionExtractor = {
  sliceTitle: 'The Book of Pastoral Rule',
  authorEvidence: 'Saint Gregory the Great, Roman Pontiff',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^The Book of Pastoral Rule$/)
    if (start < 0) fail('npnf212-pastoral', 'the "The Book of Pastoral Rule" title was not found')

    const attribution = firstIndex(lines, /^Saint Gregory the Great,$/, start)
    if (attribution < 0 || attribution > start + 8) {
      fail('npnf212-pastoral', 'the "Saint Gregory the Great," attribution did not follow the title')
    }

    const end = firstIndex(lines, /^Register of the Epistles of Saint Gregory the Great\.$/, start + 1)
    if (end < 0) fail('npnf212-pastoral', 'the Register of Epistles was not found; the slice has no end boundary')
    if (end <= start) fail('npnf212-pastoral', 'the slice end precedes its start')

    const parts: Array<{ line: number; part: number; roman: string }> = []
    for (let i = start; i < end; i++) {
      const match = /^Part ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) parts.push({ line: i, part: romanToInt(match[1]), roman: match[1] })
    }
    if (parts.length !== 4) {
      fail('npnf212-pastoral', `expected 4 parts, found ${parts.length}`, { parts: parts.length })
    }
    assertConsecutive('npnf212-pastoral', 'parts', parts.map((entry) => entry.part))

    // Chapter counts are part of the source's shape, not a guess. A missing
    // chapter heading means the download is not the text this extractor was
    // verified against.
    const expectedChapters = [11, 11, 40, 0]
    const sections: ExtractedSection[] = []

    for (let p = 0; p < parts.length; p++) {
      const part = parts[p]
      const partEnd = p + 1 < parts.length ? parts[p + 1].line : end

      const chapters: Array<{ line: number; chapter: number; roman: string }> = []
      for (let i = part.line + 1; i < partEnd; i++) {
        const match = /^Chapter ([IVXLC]+)\.$/.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
      }
      if (chapters.length !== expectedChapters[p]) {
        fail('npnf212-pastoral', `Part ${part.roman} has ${chapters.length} chapters, expected ${expectedChapters[p]}`, {
          part: part.roman,
          chapters: chapters.length,
        })
      }
      if (chapters.length > 0) {
        assertConsecutive('npnf212-pastoral', `Part ${part.roman} chapters`, chapters.map((entry) => entry.chapter))
      }

      // The part's own opening (the address in Part I, the prologue in Part
      // III, the whole discourse in Part IV) precedes its first chapter and is
      // real text; it gets its own row rather than being dropped.
      const firstChapter = chapters.length > 0 ? chapters[0].line : partEnd
      const opening = bodyAfterHeading(text, lines, part.line, firstChapter)
      if (opening) {
        const span = sectionSpan(text, lines, part.line, firstChapter)
        sections.push({
          bookNumber: part.part,
          chapterNumber: 0,
          sectionNumber: 0,
          heading: `Part ${part.roman}`,
          text: opening,
          charStart: span.start,
          charEnd: span.end,
        })
      }

      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        const boundary = c + 1 < chapters.length ? chapters[c + 1].line : partEnd
        const body = bodyAfterHeading(text, lines, chapter.line, boundary)
        if (!body) fail('npnf212-pastoral', `Part ${part.roman} Chapter ${chapter.roman} has no body`)
        const span = sectionSpan(text, lines, chapter.line, boundary)
        sections.push({
          bookNumber: part.part,
          chapterNumber: chapter.chapter,
          sectionNumber: 0,
          heading: `Chapter ${chapter.roman}`,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }
    }

    return sections
  },
}

/* ----------------------------------------------------- Consolation of Philosophy */

/**
 * Cooper's 1902 translation (J. M. Dent) divides only into five books — the
 * edition prints no chapter headings — so the five books are the sections. The
 * generated ThML footer and reference index are excluded.
 */
const consolation: SectionExtractor = {
  sliceTitle: 'The Consolation of Philosophy',
  authorEvidence: 'Anicius Manlius Torquatus Severinus Boethius',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^The Consolation of Philosophy$/)
    if (start < 0) fail('boethius-consolation', 'the "The Consolation of Philosophy" title was not found')

    const translatorLine = firstIndex(lines, /^Translated by W\. V\. Cooper$/, start)
    if (translatorLine < 0 || translatorLine > start + 8) {
      fail('boethius-consolation', 'the "Translated by W. V. Cooper" line did not follow the title')
    }

    const books: Array<{ line: number; book: number; roman: string }> = []
    for (let i = start; i < lines.length; i++) {
      const match = /^BOOK ([IVXLC]+)$/.exec(lines[i].text)
      if (match) books.push({ line: i, book: romanToInt(match[1]), roman: match[1] })
    }
    if (books.length !== 5) {
      fail('boethius-consolation', `expected 5 books, found ${books.length}`, { books: books.length })
    }
    assertConsecutive('boethius-consolation', 'books', books.map((entry) => entry.book))

    const end = firstIndex(lines, /^Indexes$/, books[books.length - 1].line)
    if (end < 0) fail('boethius-consolation', 'the Indexes heading was not found; the slice has no end boundary')

    return books.map((book, index) => {
      const boundary = index + 1 < books.length ? books[index + 1].line : end
      const body = bodyAfterHeading(text, lines, book.line, boundary)
      if (!body) fail('boethius-consolation', `Book ${book.roman} has no body before its next boundary`)
      const span = sectionSpan(text, lines, book.line, boundary)
      return {
        bookNumber: 1,
        chapterNumber: book.book,
        sectionNumber: 0,
        heading: `Book ${book.roman}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      }
    })
  },
}

/* ------------------------------------------------------------ On Loving God */

/**
 * CCEL's stand-alone "On Loving God" (source declares Public Domain) opens with
 * the dedication to Cardinal Haimeric and runs to the generated Indexes block.
 * The 15 chapters are the work's own headings.
 */
const lovingGod: SectionExtractor = {
  sliceTitle: 'On Loving God',
  authorEvidence: 'St. Bernard of Clairvaux',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^ON LOVING GOD$/)
    if (start < 0) fail('bernard-loving-god', 'the "ON LOVING GOD" title was not found')

    const byline = firstIndex(lines, /^by St\. Bernard of Clairvaux$/i, start)
    if (byline < 0 || byline > start + 8) {
      fail('bernard-loving-god', 'the "by St. Bernard of Clairvaux" byline did not follow the title')
    }

    const dedication = firstIndex(lines, /^DEDICATION$/, start)
    if (dedication < 0) fail('bernard-loving-god', 'the DEDICATION heading was not found')

    const chapters: Array<{ line: number; chapter: number; roman: string }> = []
    for (let i = dedication; i < lines.length; i++) {
      const match = /^Chapter ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
    }
    if (chapters.length !== 15) {
      fail('bernard-loving-god', `expected 15 chapters, found ${chapters.length}`, { chapters: chapters.length })
    }
    assertConsecutive('bernard-loving-god', 'chapters', chapters.map((entry) => entry.chapter))

    // The scripture index follows the last chapter; it is a generated finding
    // aid, not part of the treatise, so the slice ends there.
    const end = firstIndex(lines, /^Indexes$/, chapters[chapters.length - 1].line)
    if (end < 0) fail('bernard-loving-god', 'the Indexes heading was not found; the slice has no end boundary')

    const sections: ExtractedSection[] = []

    const dedicationBody = bodyAfterHeading(text, lines, dedication, chapters[0].line)
    if (!dedicationBody) fail('bernard-loving-god', 'the Dedication has no body')
    const dedicationSpan = sectionSpan(text, lines, dedication, chapters[0].line)
    sections.push({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: 'Dedication',
      text: dedicationBody,
      charStart: dedicationSpan.start,
      charEnd: dedicationSpan.end,
    })

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i]
      const boundary = i + 1 < chapters.length ? chapters[i + 1].line : end
      const body = bodyAfterHeading(text, lines, chapter.line, boundary)
      if (!body) fail('bernard-loving-god', `Chapter ${chapter.roman} has no body before its next boundary`)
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

/* ------------------------------------------------------------ Cur Deus Homo */

/**
 * Deane's volume prints Cur Deus Homo after the Proslogion, Monologium and
 * Gaunilon's appendix. Book I has 25 chapters; Book II has 22, but its chapter
 * XVIII is printed in two parts ("(a)." and "(b.)").
 *
 * The reader addresses a section by book and chapter only (its route has no
 * section ordinal and resolves one row per book/chapter), so the two printed
 * parts are kept together in one Chapter XVIII row rather than creating a
 * second row the library could list but never open. Both printed part headings
 * stay in the text; nothing is dropped.
 */
const curDeusHomo: SectionExtractor = {
  sliceTitle: "Anselm's Cur Deus Homo",
  authorEvidence: 'Anselm, Archbishop of Canterbury',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^ANSELM'S CUR DEUS HOMO\.$/)
    if (start < 0) fail('anselm-cur-deus-homo', 'the "ANSELM\'S CUR DEUS HOMO." title was not found')

    const end = firstIndex(lines, /^Indexes$/, start + 1)
    if (end < 0) fail('anselm-cur-deus-homo', 'the Indexes heading was not found; the slice has no end boundary')

    const preface = firstIndex(lines, /^PREFACE\.$/, start)
    if (preface < 0 || preface >= end) fail('anselm-cur-deus-homo', 'the PREFACE heading was not found')

    const books: Array<{ line: number; book: number; roman: string }> = []
    for (let i = start; i < end; i++) {
      const match = /^BOOK (FIRST|SECOND)\.$/.exec(lines[i].text)
      if (match) books.push({ line: i, book: books.length + 1, roman: match[1] })
    }
    if (books.length !== 2) {
      fail('anselm-cur-deus-homo', `expected 2 books, found ${books.length}`, { books: books.length })
    }
    assertConsecutive('anselm-cur-deus-homo', 'books', books.map((entry) => entry.book))

    const expectedChapterHeadings = [25, 23]
    const sections: ExtractedSection[] = []

    const prefaceBody = bodyAfterHeading(text, lines, preface, books[0].line)
    if (!prefaceBody) fail('anselm-cur-deus-homo', 'the Preface has no body')
    const prefaceSpan = sectionSpan(text, lines, preface, books[0].line)
    sections.push({
      bookNumber: 1,
      chapterNumber: 0,
      sectionNumber: 0,
      heading: 'Preface',
      text: prefaceBody,
      charStart: prefaceSpan.start,
      charEnd: prefaceSpan.end,
    })

    for (let b = 0; b < books.length; b++) {
      const book = books[b]
      const bookNumber = book.book
      const bookEnd = b + 1 < books.length ? books[b + 1].line : end

      const chapters: Array<{ line: number; chapter: number; part: number; roman: string }> = []
      for (let i = book.line + 1; i < bookEnd; i++) {
        const split = /^CHAPTER ([IVXLC]+) \(([ab])\.?\)/.exec(lines[i].text)
        if (split) {
          chapters.push({ line: i, chapter: romanToInt(split[1]), part: split[2] === 'a' ? 1 : 2, roman: split[1] })
          continue
        }
        const plain = /^CHAPTER ([IVXLC]+)\.?$/.exec(lines[i].text)
        if (plain) chapters.push({ line: i, chapter: romanToInt(plain[1]), part: 0, roman: plain[1] })
      }
      if (chapters.length !== expectedChapterHeadings[b]) {
        fail(
          'anselm-cur-deus-homo',
          `Book ${bookNumber} has ${chapters.length} chapter headings, expected ${expectedChapterHeadings[b]}`,
          { book: bookNumber, chapters: chapters.length },
        )
      }

      // Walk the ordinals so a missing or duplicated chapter heading fails the
      // import instead of silently renumbering the work.
      let next = 1
      for (const chapter of chapters) {
        if (chapter.part === 0) {
          if (chapter.chapter !== next) {
            fail('anselm-cur-deus-homo', `Book ${bookNumber} expects chapter ${next}, found ${chapter.roman}`)
          }
          next++
          continue
        }
        if (chapter.chapter !== next) {
          fail('anselm-cur-deus-homo', `Book ${bookNumber} part ${chapter.roman} does not belong to chapter ${next}`)
        }
        if (chapter.part === 2) next++
      }
      if (next - 1 !== new Set(chapters.map((chapter) => chapter.chapter)).size) {
        fail('anselm-cur-deus-homo', `Book ${bookNumber} chapter sequence is not contiguous`)
      }

      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        // The "(b.)" heading is the second half of the chapter already emitted.
        if (chapter.part === 2) continue

        let boundaryIndex = c + 1
        const splitChapter = chapter.part === 1
        if (splitChapter) {
          const secondHalf = chapters[c + 1]
          if (!secondHalf || secondHalf.part !== 2) {
            fail('anselm-cur-deus-homo', `Chapter ${chapter.roman} is marked "(a)" but has no "(b)" half`)
          }
          boundaryIndex = c + 2
        }
        const boundary = boundaryIndex < chapters.length ? chapters[boundaryIndex].line : bookEnd

        if (splitChapter) {
          // Start at the printed heading so both "(a)." and "(b.)" stay in the
          // stored text; the row's own heading names the chapter once.
          const span = trimmedSpan(text, lines[chapter.line].start, lines[boundary - 1].end)
          const body = cleanBody(text.slice(span.start, span.end))
          if (!body) fail('anselm-cur-deus-homo', `Book ${bookNumber} chapter ${chapter.roman} has no body`)
          sections.push({
            bookNumber,
            chapterNumber: chapter.chapter,
            sectionNumber: 0,
            heading: `Chapter ${chapter.roman}`,
            text: body,
            charStart: span.start,
            charEnd: span.end,
          })
          continue
        }

        const body = bodyAfterHeading(text, lines, chapter.line, boundary)
        if (!body) fail('anselm-cur-deus-homo', `Book ${bookNumber} chapter ${chapter.roman} has no body`)
        const span = sectionSpan(text, lines, chapter.line, boundary)
        sections.push({
          bookNumber,
          chapterNumber: chapter.chapter,
          sectionNumber: 0,
          heading: `Chapter ${chapter.roman}`,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }
    }

    return sections
  },
}

/* ------------------------------------------- Generic chaptered slice helper */

interface ChapteredSlice {
  extractor: SectionExtractorId
  /** The heading the slice states about itself; the identity gate reads it. */
  sliceTitle: string
  /** The author name the slice's own front matter gives. */
  authorEvidence: string
  start: RegExp
  end: RegExp
  chapter: RegExp
  expectedChapters: number
  /** Human label for error messages, e.g. "1 Clement". */
  label: string
  /**
   * `number` stores "Chapter X" (the source prints only a numeral);
   * `source` keeps the printed heading, including its summary sentence.
   */
  heading: 'number' | 'source'
  /**
   * Text before the first chapter that belongs to the work. Either a real
   * heading in the source, or the slice's own opening line when the edition
   * prints no preface heading. `heading: 'source'` stores the preface's own
   * printed heading block verbatim, which is required when that heading is the
   * work's title line and carries characters (a footnote mark) that a fixed
   * label would drop.
   */
  preface?:
    | { pattern: RegExp; heading: string | 'source' }
    | { fromStart: true; heading: string | 'source' }
}

/**
 * One work that is a run of Roman-numbered chapters inside a multi-work volume.
 * The slice begins at the work's own heading and ends at the next work's
 * heading (or half-title); both anchors must exist, and the chapter count and
 * sequence are enforced, so a truncated or reordered download fails closed.
 */
function chapteredSlice(spec: ChapteredSlice): SectionExtractor {
  return {
    sliceTitle: spec.sliceTitle,
    authorEvidence: spec.authorEvidence,
    extract(text) {
      const lines = toLines(text)
      const nav = navigationSpans(lines)

      const start = firstHeading(lines, spec.start, 0, nav)
      if (start < 0) {
        fail(spec.extractor, `the ${spec.label} start heading was not found`)
      }
      const end = firstHeading(lines, spec.end, start + 1, nav)
      if (end < 0) {
        fail(spec.extractor, `the next work's heading after ${spec.label} was not found; the slice has no end boundary`)
      }
      if (end <= start) fail(spec.extractor, `the ${spec.label} slice end precedes its start`)
      const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

      const chapters: Array<{ line: number; chapter: number; roman: string }> = []
      for (let i = start + 1; i < bodyEnd; i++) {
        const match = spec.chapter.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
      }
      if (chapters.length !== spec.expectedChapters) {
        fail(spec.extractor, `expected ${spec.expectedChapters} ${spec.label} chapters, found ${chapters.length}`, {
          chapters: chapters.length,
        })
      }
      assertConsecutive(spec.extractor, `${spec.label} chapters`, chapters.map((entry) => entry.chapter))

      const sections: ExtractedSection[] = []
      const firstChapter = chapters[0].line

      if (spec.preface) {
        const prefaceLine = 'pattern' in spec.preface ? firstIndex(lines, spec.preface.pattern, start) : start
        if (prefaceLine < 0 || prefaceLine >= firstChapter) {
          fail(spec.extractor, `the ${spec.label} preface was not found before the first chapter`)
        }
        let body: string | null
        let span: { start: number; end: number }
        if ('pattern' in spec.preface) {
          body = bodyAfterHeading(text, lines, prefaceLine, firstChapter)
          // A source-headed preface stores the printed heading line as its
          // heading, so the row's character span starts at that line.
          span =
            spec.preface.heading === 'source'
              ? contentSpan(lines, prefaceLine, firstChapter)
              : sectionSpan(text, lines, prefaceLine, firstChapter)
        } else {
          // The slice's first line is prose, not a heading, so it must not be
          // consumed as one; the whole run up to chapter I is the preface.
          span = trimmedSpan(text, lines[prefaceLine].start, lines[firstChapter - 1].end)
          body = cleanBody(text.slice(span.start, span.end)) || null
        }
        if (!body) fail(spec.extractor, `the ${spec.label} preface has no body`)
        sections.push({
          bookNumber: 1,
          chapterNumber: 0,
          sectionNumber: 0,
          heading:
            spec.preface.heading === 'source' ? headingBlock(lines, prefaceLine).heading : spec.preface.heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }

      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i]
        const boundary = i + 1 < chapters.length ? chapters[i + 1].line : bodyEnd
        const body = bodyAfterHeading(text, lines, chapter.line, boundary)
        if (!body) fail(spec.extractor, `${spec.label} chapter ${chapter.roman} has no body before its next boundary`)
        const span = sectionSpan(text, lines, chapter.line, boundary)
        const block = headingBlock(lines, chapter.line)
        sections.push({
          bookNumber: 1,
          chapterNumber: chapter.chapter,
          sectionNumber: 0,
          heading: spec.heading === 'number' ? `Chapter ${chapter.roman}` : block.heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }

      return sections
    },
  }
}

/* -------------------------------------------------------- Anselm: Monologium */

/**
 * Deane's volume prints the Monologium between the Proslogion and the Gaunilon
 * appendix. The slice is Preface + 79 chapters; the appendix's own "APPENDIX."
 * heading is the hard end boundary, so Gaunilon's answer is never stored here.
 */
const monologium = chapteredSlice({
  extractor: 'anselm-monologium',
  sliceTitle: "Anselm's Monologium",
  authorEvidence: 'Anselm, Archbishop of Canterbury',
  start: /^ANSELM'S MONOLOGIUM$/,
  end: /^APPENDIX\.$/,
  chapter: /^CHAPTER ([IVXLC]+)\.$/,
  expectedChapters: 79,
  label: 'Monologium',
  heading: 'number',
  preface: { pattern: /^PREFACE\.$/, heading: 'Preface' },
})

/* ------------------------------------------------------- Boethius: De Trinitate */

/**
 * CCEL's stand-alone download of "The Trinity is One God Not Three Gods" opens
 * with the treatise's own dedicatory preface ("I HAVE long pondered this
 * problem..."), then chapters I-VI, then the generated Index of Latin words.
 * Stewart and Rand's Loeb translation (1918) is the public-domain edition.
 */
const trinityTreatise = chapteredSlice({
  extractor: 'boethius-trinity',
  sliceTitle: 'The Trinity is One God Not Three Gods',
  authorEvidence: 'Boethius',
  start: /^I HAVE long pondered this problem/,
  end: /^Indexes$/,
  chapter: /^([IVXLC]+)\.$/,
  expectedChapters: 6,
  label: 'The Trinity',
  heading: 'number',
  preface: { fromStart: true, heading: 'Preface' },
})

/* ------------------------------------------------------- ANF01: 1 Clement */

/**
 * ANF01 (Roberts-Donaldson) prints the First Epistle of Clement in full before
 * the Epistle of Mathetes to Diognetus, whose half-title "Mathetes" ends the
 * slice. Chapter LIX closes the epistle; the numbered footnotes that follow
 * each chapter are the 1885 edition's own apparatus and stay with the chapter.
 */
const firstClement = chapteredSlice({
  extractor: 'anf01-clement',
  sliceTitle: 'The First Epistle of Clement to the Corinthians',
  authorEvidence: 'Clement of Rome',
  start: /^The First Epistle of Clement to the Corinthians(?: \[\d+\])?$/,
  end: /^Mathetes$/,
  chapter: /^Chapter ([IVXLC]+)\.--/,
  expectedChapters: 59,
  label: '1 Clement',
  heading: 'source',
})

/* ------------------------------------------------------- ANF01: Barnabas */

/**
 * The Epistle of Barnabas follows 1 Clement in ANF01 and ends before the Papias
 * half-title. Its 21 chapters are the volume's own headings.
 */
const epistleOfBarnabas = chapteredSlice({
  extractor: 'anf01-barnabas',
  sliceTitle: 'The Epistle of Barnabas',
  authorEvidence: 'Barnabas the Apostle',
  start: /^The Epistle of Barnabas(?: \[\d+\])?$/,
  end: /^Papias$/,
  chapter: /^Chapter ([IVXLC]+)\.--/,
  expectedChapters: 21,
  label: 'Barnabas',
  heading: 'source',
})

/**
 * The Epistle of Mathetes to Diognetus follows 1 Clement in ANF01 and ends at
 * the Polycarp half-title. Its own heading is "The Epistle of Mathetes to
 * Diognetus"; 12 chapters follow.
 */
const epistleToDiognetus = chapteredSlice({
  extractor: 'anf01-diognetus',
  sliceTitle: 'The Epistle of Mathetes to Diognetus',
  authorEvidence: 'Mathetes',
  start: /^The Epistle of Mathetes to Diognetus$/,
  end: /^Polycarp$/,
  chapter: /^Chapter ([IVXLC]+)\.--/,
  expectedChapters: 12,
  label: 'Diognetus',
  heading: 'source',
})

/* -------------------------------------------------- ANF01: Justin Martyr */

/**
 * Justin's First Apology is the volume's opening Justin work, LXVIII chapters
 * closing with "Chapter LXVIII.--Conclusion." The next work's half-title is the
 * end boundary. One heading in the Dialogue prints a single hyphen
 * ("Chapter XLI--", no full stop) because the 1885 text is inconsistent, so the
 * chapter pattern accepts the optional period and the count is still enforced.
 */
const justinFirstApology = chapteredSlice({
  extractor: 'anf01-justin-first-apology',
  sliceTitle: 'The First Apology of Justin',
  authorEvidence: 'Justin Martyr',
  start: /^The First Apology of Justin$/,
  end: /^The Second Apology of Justin for the Christians Addressed to the Roman Senate$/,
  chapter: /^Chapter ([IVXLC]+)\.?--/,
  expectedChapters: 68,
  label: 'First Apology',
  heading: 'source',
})

const justinSecondApology = chapteredSlice({
  extractor: 'anf01-justin-second-apology',
  sliceTitle: 'The Second Apology of Justin',
  authorEvidence: 'Justin Martyr',
  start: /^The Second Apology of Justin for the Christians Addressed to the Roman Senate$/,
  end: /^Dialogue of Justin, Philosopher and Martyr, with Trypho, a Jew$/,
  chapter: /^Chapter ([IVXLC]+)\.?--/,
  expectedChapters: 15,
  label: 'Second Apology',
  heading: 'source',
})

const justinDialogue = chapteredSlice({
  extractor: 'anf01-justin-dialogue',
  sliceTitle: 'Dialogue with Trypho',
  authorEvidence: 'Justin Martyr',
  start: /^Dialogue of Justin, Philosopher and Martyr, with Trypho, a Jew$/,
  end: /^The Discourse to the Greeks$/,
  chapter: /^Chapter ([IVXLC]+)\.?--/,
  expectedChapters: 142,
  label: 'Dialogue with Trypho',
  heading: 'source',
})

/* ------------------------------------------- ANF01: Irenaeus, five books */

/**
 * Against Heresies is one work in five books, and the reader addresses it by
 * book and chapter, so this extractor (unlike `chapteredSlice`, which is one
 * book) keeps the volume's book ordinals. Each book opens with an unnumbered
 * "Preface." stored as chapter 0, then consecutive "Chapter N.--" headings.
 * Four headings print a single hyphen instead of ".--" (III.6, III.11, III.13,
 * IV.27), which is why the chapter pattern accepts the optional period; the
 * expected count per book is still exact. Book III in particular loses three
 * headings to that typo, so a strict pattern would have silently produced 22 of
 * its 25 chapters.
 */
const IRENAEUS_BOOKS: Array<{ book: number; start: RegExp; end: RegExp; chapters: number }> = [
  { book: 1, start: /^Against Heresies: Book I$/, end: /^Against Heresies: Book II$/, chapters: 31 },
  { book: 2, start: /^Against Heresies: Book II$/, end: /^Against Heresies: Book III$/, chapters: 35 },
  { book: 3, start: /^Against Heresies: Book III$/, end: /^Against Heresies: Book IV$/, chapters: 25 },
  { book: 4, start: /^Against Heresies: Book IV$/, end: /^Against Heresies: Book V$/, chapters: 41 },
  {
    book: 5,
    start: /^Against Heresies: Book V$/,
    end: /^Fragments from the Lost Writings of Irenæus$/,
    chapters: 36,
  },
]

const againstHeresies: SectionExtractor = {
  sliceTitle: 'Against Heresies',
  authorEvidence: 'Irenaeus of Lyons',
  extract(text) {
    const lines = toLines(text)
    const nav = navigationSpans(lines)
    const sections: ExtractedSection[] = []

    for (const spec of IRENAEUS_BOOKS) {
      const start = firstHeading(lines, spec.start, 0, nav)
      if (start < 0) fail('anf01-irenaeus', `the heading for Book ${spec.book} was not found`)
      const end = firstHeading(lines, spec.end, start + 1, nav)
      if (end < 0) {
        fail('anf01-irenaeus', `the boundary after Book ${spec.book} was not found; the slice has no end`)
      }
      const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

      const chapters: Array<{ line: number; chapter: number; roman: string }> = []
      for (let i = start + 1; i < bodyEnd; i++) {
        const match = /^Chapter ([IVXLC]+)\.?--/.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
      }
      if (chapters.length !== spec.chapters) {
        fail('anf01-irenaeus', `expected ${spec.chapters} chapters in Book ${spec.book}, found ${chapters.length}`, {
          book: spec.book,
          chapters: chapters.length,
        })
      }
      assertConsecutive('anf01-irenaeus', `Book ${spec.book} chapters`, chapters.map((entry) => entry.chapter))

      const firstChapter = chapters[0].line
      const prefaceLine = firstIndex(lines, /^Preface\.$/, start)
      if (prefaceLine < 0 || prefaceLine >= firstChapter) {
        fail('anf01-irenaeus', `Book ${spec.book} has no "Preface." heading before its first chapter`)
      }
      const prefaceBody = bodyAfterHeading(text, lines, prefaceLine, firstChapter)
      if (!prefaceBody) fail('anf01-irenaeus', `Book ${spec.book} preface has no body`)
      const prefaceSpan = sectionSpan(text, lines, prefaceLine, firstChapter)
      sections.push({
        bookNumber: spec.book,
        chapterNumber: 0,
        sectionNumber: 0,
        heading: 'Preface',
        text: prefaceBody,
        charStart: prefaceSpan.start,
        charEnd: prefaceSpan.end,
      })

      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i]
        const boundary = i + 1 < chapters.length ? chapters[i + 1].line : bodyEnd
        const body = bodyAfterHeading(text, lines, chapter.line, boundary)
        if (!body) {
          fail('anf01-irenaeus', `Book ${spec.book} chapter ${chapter.roman} has no body before its next boundary`)
        }
        const span = sectionSpan(text, lines, chapter.line, boundary)
        sections.push({
          bookNumber: spec.book,
          chapterNumber: chapter.chapter,
          sectionNumber: 0,
          heading: headingBlock(lines, chapter.line).heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }
    }

    return sections
  },
}

/* ------------------------------------------- Project Gutenberg: John Henry Newman */

/**
 * Gutenberg ebooks for Newman's major works.
 *
 * Each ebook is one work, but the file wraps it in a header, a contents list
 * that repeats every body heading, and (sometimes) an ebook trailer or a
 * printed `END OF VOL.` line. The extractors therefore find the body opening
 * first, count every heading exactly, and require consecutive Roman ordinals.
 * A missing or duplicated heading is a failed import, never a shorter work.
 *
 * The heading is the source's own heading block. When the next paragraph is a
 * one-line title (`Part I` then `Mr. Kingsley's Method of Disputation`,
 * `SERMON I.` then `The Lapse of Time.`), it is appended so the reader's <h1>
 * is the real title. A paragraph beginning with a section mark or a number is
 * never consumed: those are body rubrics (`§ 1. ...`, `1.`).
 */
interface GutenbergAnchor {
  line: number
  bookNumber: number
  chapterNumber: number
}

function headingSubtitle(lines: Line[], after: number): { text: string; after: number } | null {
  if (after >= lines.length || lines[after].text.length > 0) return null
  const start = after + 1
  if (start >= lines.length || lines[start].text.length === 0) return null

  let end = start
  while (end < lines.length && lines[end].text.length > 0) end++
  // A wrapped title is left in the body rather than guessed at: only a single
  // short line is unambiguous enough to become part of the heading.
  if (end - start !== 1) return null

  const text = lines[start].text
  if (text.length > 120) return null
  if (!/^[A-Za-z]/.test(text)) return null
  return { text, after: end }
}

function gutenbergSections(
  extractor: SectionExtractorId,
  text: string,
  lines: Line[],
  anchors: GutenbergAnchor[],
  boundaries: number[],
): ExtractedSection[] {
  const ordered = [...anchors].sort((a, b) => a.line - b.line)
  const stops = [...new Set([...ordered.map((anchor) => anchor.line), ...boundaries])].sort((a, b) => a - b)
  const seen = new Set<string>()
  const sections: ExtractedSection[] = []

  for (const anchor of ordered) {
    const key = `${anchor.bookNumber}:${anchor.chapterNumber}`
    if (seen.has(key)) fail(extractor, `two headings claim section ${key}`)
    seen.add(key)

    const boundary = stops.find((line) => line > anchor.line) ?? lines.length
    if (boundary <= anchor.line) fail(extractor, `section at line ${anchor.line + 1} has no end boundary`)

    const block = headingBlock(lines, anchor.line)
    if (block.heading.length === 0) fail(extractor, `the heading at line ${anchor.line + 1} is empty`)

    const subtitle = headingSubtitle(lines, block.after)
    const heading = subtitle ? `${block.heading} — ${subtitle.text}` : block.heading
    const bodyStart = nextContentLine(lines, subtitle ? subtitle.after : block.after)
    if (bodyStart >= boundary) {
      fail(extractor, `the section at line ${anchor.line + 1} ("${heading}") has no body before its boundary`)
    }

    const span = trimmedSpan(text, lines[bodyStart].start, lines[boundary - 1].end)
    const body = cleanBody(text.slice(span.start, span.end))
    if (body.length === 0) fail(extractor, `the section at line ${anchor.line + 1} ("${heading}") has an empty body`)

    sections.push({
      bookNumber: anchor.bookNumber,
      chapterNumber: anchor.chapterNumber,
      sectionNumber: 0,
      heading,
      text: body,
      charStart: span.start,
      charEnd: span.end,
    })
  }

  return sections
}

/**
 * Collect a run of Roman-numbered headings and require the exact count and
 * consecutive ordinals. The contents list is excluded by starting after the
 * body opening; a second match in prose is caught by the count.
 */
function ordinalHeadings(
  extractor: SectionExtractorId,
  lines: Line[],
  pattern: RegExp,
  from: number,
  to: number,
  expected: number,
  label: string,
): Array<{ line: number; ordinal: number }> {
  const found: Array<{ line: number; ordinal: number }> = []
  for (let i = Math.max(0, from); i < to && i < lines.length; i++) {
    const match = pattern.exec(lines[i].text)
    if (match) found.push({ line: i, ordinal: romanToInt(match[1]) })
  }

  if (found.length !== expected) {
    fail(extractor, `expected ${expected} ${label} headings, found ${found.length}`, {
      found: found.map((entry) => ({ line: entry.line + 1, ordinal: entry.ordinal })),
    })
  }
  for (let i = 0; i < found.length; i++) {
    if (found[i].ordinal !== i + 1) {
      fail(extractor, `${label} headings are not consecutive: expected ${i + 1}, found ${found[i].ordinal}`, {
        line: found[i].line + 1,
      })
    }
  }

  return found
}

/** Find the body copy of a heading whose first occurrence is the contents list. */
function bodyOccurrence(
  extractor: SectionExtractorId,
  lines: Line[],
  pattern: RegExp,
  label: string,
): number {
  const contents = firstIndex(lines, pattern)
  if (contents < 0) fail(extractor, `the contents-list "${label}" heading was not found`)
  const body = firstIndex(lines, pattern, contents + 1)
  if (body < 0) fail(extractor, `the body "${label}" heading was not found after the contents list`)
  return body
}

/**
 * Apologia pro Vita Sua (Gutenberg #19690, Dent/Everyman).
 *
 * Newman's own seven parts, then the Appendix ("Answer in Detail to Mr.
 * Kingsley's Accusations") and the Postscriptum of 4 June 1864. The ebook
 * trailer is the end boundary; the Barry introduction is before Part I and is
 * never sliced.
 */
const newmanApologia: SectionExtractor = {
  sliceTitle: 'Apologia pro Vita Sua',
  authorEvidence: 'John Henry Newman',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^Part I$/)
    if (start < 0) fail('newman-apologia', 'the "Part I" heading was not found')

    const parts: Array<{ line: number; ordinal: number }> = []
    for (let i = start; i < lines.length; i++) {
      const match = /^Part ([IVX]+)$/.exec(lines[i].text)
      if (match) parts.push({ line: i, ordinal: romanToInt(match[1]) })
    }
    if (parts.length !== 7) {
      fail('newman-apologia', `expected 7 parts, found ${parts.length}`, {
        parts: parts.map((part) => part.ordinal),
      })
    }
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].ordinal !== i + 1) {
        fail('newman-apologia', `parts are not consecutive: expected ${i + 1}, found ${parts[i].ordinal}`)
      }
    }

    const appendix = firstIndex(lines, /^Appendix$/, parts[6].line + 1)
    if (appendix < 0) fail('newman-apologia', 'the Appendix heading was not found after Part VII')
    const postscript = firstIndex(lines, /^POSTSCRIPTUM$/, appendix + 1)
    if (postscript < 0) fail('newman-apologia', 'the Postscriptum heading was not found after the Appendix')
    const trailer = firstIndex(lines, /^End of (?:the )?Project Gutenberg/i, postscript + 1)
    const end = trailer >= 0 ? trailer : lines.length

    const anchors: GutenbergAnchor[] = [
      ...parts.map((part, index) => ({ line: part.line, bookNumber: 1, chapterNumber: index + 1 })),
      { line: appendix, bookNumber: 1, chapterNumber: 8 },
      { line: postscript, bookNumber: 1, chapterNumber: 9 },
    ]
    return gutenbergSections('newman-apologia', text, lines, anchors, [start, end])
  },
}

/**
 * An Essay on the Development of Christian Doctrine (Gutenberg #35110, the
 * 1878 sixth edition). Part I holds the Introduction and Chapters I-IV;
 * Part II holds Chapters V-XII. The printed "THE END." is the boundary.
 */
const newmanDevelopment: SectionExtractor = {
  sliceTitle: 'An Essay on the Development of Christian Doctrine',
  authorEvidence: 'John Henry Newman',
  extract(text) {
    const lines = toLines(text)
    const contentsPartOne = firstIndex(lines, /^PART I\.$/)
    if (contentsPartOne < 0) fail('newman-development', 'the contents-list "PART I." heading was not found')
    const start = firstIndex(lines, /^PART I\.$/, contentsPartOne + 1)
    if (start < 0) fail('newman-development', 'the body "PART I." heading was not found after the contents list')

    const partTwo = firstIndex(lines, /^PART II\.$/, start + 1)
    if (partTwo < 0) fail('newman-development', 'the body "PART II." heading was not found')
    const end = firstIndex(lines, /^THE END\.$/, start + 1)
    if (end < 0) fail('newman-development', 'the printed "THE END." boundary was not found')

    const introduction = firstIndex(lines, /^INTRODUCTION\.$/, start + 1)
    if (introduction < 0 || introduction >= end) {
      fail('newman-development', 'the body "INTRODUCTION." heading was not found before the chapters')
    }

    const chapters = ordinalHeadings(
      'newman-development',
      lines,
      /^CHAPTER ([IVXLC]+)\.$/,
      start + 1,
      end,
      12,
      'chapter',
    )
    if (introduction >= chapters[0].line) {
      fail('newman-development', 'the Introduction does not precede Chapter I')
    }

    const anchors: GutenbergAnchor[] = [
      { line: introduction, bookNumber: 1, chapterNumber: 0 },
      ...chapters.map((chapter) => ({
        line: chapter.line,
        bookNumber: chapter.line < partTwo ? 1 : 2,
        chapterNumber: chapter.ordinal,
      })),
    ]
    return gutenbergSections('newman-development', text, lines, anchors, [start, partTwo, end])
  },
}

/**
 * The Idea of a University (Gutenberg #24526). Preface, nine Discourses
 * ("University Teaching"), then ten Lectures ("University Subjects"). The
 * "NOTE ON PAGE 478." and the Index are not part of the work and end the slice.
 */
const newmanIdeaUniversity: SectionExtractor = {
  sliceTitle: 'The Idea of a University',
  authorEvidence: 'John Henry Newman',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^PREFACE\.$/)
    if (start < 0) fail('newman-idea-university', 'the body "PREFACE." heading was not found')
    const partOne = firstIndex(lines, /^UNIVERSITY TEACHING\.$/, start + 1)
    if (partOne < 0) fail('newman-idea-university', 'the "UNIVERSITY TEACHING." heading was not found')
    const partTwo = firstIndex(lines, /^UNIVERSITY SUBJECTS,/, start + 1)
    if (partTwo < 0) fail('newman-idea-university', 'the "UNIVERSITY SUBJECTS" heading was not found')
    const end = firstIndex(lines, /^NOTE ON PAGE 478\.$/, start + 1)
    if (end < 0) fail('newman-idea-university', 'the "NOTE ON PAGE 478." boundary was not found')

    const discourses = ordinalHeadings(
      'newman-idea-university',
      lines,
      /^Discourse ([IVX]+)\.$/,
      start + 1,
      partTwo,
      9,
      'discourse',
    )
    const lectures = ordinalHeadings(
      'newman-idea-university',
      lines,
      /^Lecture ([IVX]+)\.$/,
      partTwo,
      end,
      10,
      'lecture',
    )

    const anchors: GutenbergAnchor[] = [
      { line: start, bookNumber: 1, chapterNumber: 0 },
      ...discourses.map((discourse) => ({
        line: discourse.line,
        bookNumber: 1,
        chapterNumber: discourse.ordinal,
      })),
      ...lectures.map((lecture) => ({ line: lecture.line, bookNumber: 2, chapterNumber: lecture.ordinal })),
    ]
    return gutenbergSections('newman-idea-university', text, lines, anchors, [start, partOne, partTwo, end])
  },
}

/**
 * An Essay in Aid of a Grammar of Assent (Gutenberg #34022, Burns, Oates 1874).
 * Part I holds Chapters I-V, Part II Chapters VI-X. The closing "NOTE." on
 * Chillingworth is apparatus and ends the slice.
 */
const newmanGrammarAssent: SectionExtractor = {
  sliceTitle: 'An Essay in Aid of a Grammar of Assent',
  authorEvidence: 'John Henry Newman',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^PART I\. ASSENT AND APPREHENSION\.$/)
    if (start < 0) fail('newman-grammar-assent', 'the "PART I. ASSENT AND APPREHENSION." heading was not found')
    const partTwo = firstIndex(lines, /^PART II\. ASSENT AND INFERENCE\.$/, start + 1)
    if (partTwo < 0) fail('newman-grammar-assent', 'the "PART II. ASSENT AND INFERENCE." heading was not found')
    const end = firstIndex(lines, /^NOTE\.$/, start + 1)
    if (end < 0) fail('newman-grammar-assent', 'the closing "NOTE." boundary was not found')

    const chapters = ordinalHeadings(
      'newman-grammar-assent',
      lines,
      /^Chapter ([IVXLC]+)\./,
      start + 1,
      end,
      10,
      'chapter',
    )
    const anchors: GutenbergAnchor[] = chapters.map((chapter) => ({
      line: chapter.line,
      bookNumber: chapter.line < partTwo ? 1 : 2,
      chapterNumber: chapter.ordinal,
    }))
    return gutenbergSections('newman-grammar-assent', text, lines, anchors, [start, partTwo, end])
  },
}

/**
 * Parochial and Plain Sermons, one volume per ebook (Gutenberg #24256 VII,
 * #24284 VIII). The contents list repeats all eighteen headings, so the slice
 * starts at the second "SERMON I." and ends at the printed "END OF VOL." line.
 */
function newmanParochialSermons(
  extractor: SectionExtractorId,
  sliceTitle: string,
  volume: string,
): SectionExtractor {
  return {
    sliceTitle,
    authorEvidence: 'John Henry Newman',
    extract(text) {
      const lines = toLines(text)
      const start = bodyOccurrence(extractor, lines, /^SERMON I\.$/, 'SERMON I.')
      const printedEnd = firstIndex(lines, new RegExp(`^END OF VOL\\. ${volume}\\.$`), start + 1)
      const end = printedEnd >= 0 ? printedEnd : lines.length

      const sermons = ordinalHeadings(
        extractor,
        lines,
        /^SERMON ([IVXLC]+)\.$/,
        start,
        end,
        18,
        'sermon',
      )
      const anchors: GutenbergAnchor[] = sermons.map((sermon) => ({
        line: sermon.line,
        bookNumber: 1,
        chapterNumber: sermon.ordinal,
      }))
      return gutenbergSections(extractor, text, lines, anchors, [start, end])
    },
  }
}

const newmanSermonsVii = newmanParochialSermons(
  'newman-sermons-vii',
  'Parochial and Plain Sermons, Vol. VII',
  'VII',
)
const newmanSermonsViii = newmanParochialSermons(
  'newman-sermons-viii',
  'Parochial and Plain Sermons, Vol. VIII',
  'VIII',
)

/* ------------------------------------------------------------------ Summa */

interface SummaPart {
  /** The single printed line that starts the part, used as the find anchor. */
  firstLine: string
  /** The whole heading block as printed (the Supplement's runs to two lines). */
  heading: string
  part: number
  questions: number
  articles: number
}

/**
 * The Summa Theologica is CCEL's single UTF-8 download of the whole work, but
 * the old import chunked it into 819 fixed-size pieces (`book:0001…0819,
 * chapter:0`), so a reader could not open "First Part, Question 2, Article 3".
 *
 * The volume prints its own three levels, and those are the only boundaries
 * this extractor uses:
 *
 *   FIRST PART (FP: QQ 1-119)                      -> bookNumber  (the part)
 *   TREATISE ON THE ONE GOD (QQ[2]-26)             -> part of the next row's text
 *   THE EXISTENCE OF GOD (THREE ARTICLES)          -> chapterNumber (the question, section 0)
 *   Whether the existence of God is self-evident?  -> sectionNumber (the article)
 *
 * The part headings and question titles are the volume's own all-caps
 * paragraphs, and every article opens with a "Whether …?" paragraph. The
 * "Indexes" heading is where the auto-generated appendix begins; every row
 * ends before it, so `appendix-guard` never sees furniture.
 *
 * Measured on the 2026-11-23 download (normalized, header stripped):
 * 5 parts, 613 questions, 3,120 articles. The counts below are a fail-closed
 * gate, not a claim about the number of Questions the text *should* have: the
 * volume's printed "(N ARTICLES)" tags disagree with the body in six places
 * (for example "ON THE WORK OF THE FIFTH DAY (ONE ARTICLE)" has no "Whether"
 * paragraph at all), so the gate counts the headings that are actually present.
 */
const SUMMA_PARTS: readonly SummaPart[] = [
  {
    firstLine: 'FIRST PART (FP: QQ 1-119)',
    heading: 'FIRST PART (FP: QQ 1-119)',
    part: 1,
    questions: 119,
    articles: 580,
  },
  {
    firstLine: 'FIRST PART OF THE SECOND PART (FS) (QQ[1]-114)',
    heading: 'FIRST PART OF THE SECOND PART (FS) (QQ[1]-114)',
    part: 2,
    questions: 114,
    articles: 619,
  },
  {
    firstLine: 'SECOND PART OF THE SECOND PART (SS) (QQ[1]-189)',
    heading: 'SECOND PART OF THE SECOND PART (SS) (QQ[1]-189)',
    part: 3,
    questions: 189,
    articles: 916,
  },
  {
    firstLine: 'THIRD PART (TP) OF THE SUMMA THEOLOGICA (QQ[1]-90)',
    heading: 'THIRD PART (TP) OF THE SUMMA THEOLOGICA (QQ[1]-90)',
    part: 4,
    questions: 90,
    articles: 549,
  },
  {
    firstLine: 'SUPPLEMENT (XP): TO THE THIRD PART OF THE SUMMA THEOLOGICA OF ST. THOMAS AQUINAS',
    heading:
      'SUPPLEMENT (XP): TO THE THIRD PART OF THE SUMMA THEOLOGICA OF ST. THOMAS AQUINAS GATHERED FROM HIS COMMENTARY ON BOOK IV OF THE SENTENCES (QQ[1] -99)',
    part: 5,
    questions: 101,
    articles: 456,
  },
]

const SUMMA_QUESTION_TAIL = /\(([A-Z][A-Z ,;'’-]*) ARTICLES?\)$/
const SUMMA_TREATISE = /^TREATISE ON /
/** A "Whether …?" heading is one short paragraph; a body sentence is longer. */
const SUMMA_ARTICLE_HEADING_MAX = 700

/**
 * True when the paragraph is one of the volume's question titles:
 * an all-caps title followed by a "(N ARTICLES)" tag. A translator's note may
 * follow the tag (`… (FOUR ARTICLES) [*There is no further mention …]`), and
 * the whole paragraph — note included — is the stored heading, so no source
 * words are dropped.
 */
function summaQuestionTitle(paragraph: string): boolean {
  const collapsed = paragraph.replace(/\s+/g, ' ').trim()
  const withoutNote = collapsed.replace(/\s*\[\*[\s\S]*\]\s*$/, '').trim()
  const match = SUMMA_QUESTION_TAIL.exec(withoutNote)
  if (!match) return false
  const head = withoutNote.slice(0, match.index).replace(/\[[^\]]*\]/g, ' ')
  const letters = head.replace(/[^A-Za-z]/g, '')
  return letters.length >= 4 && letters === letters.toUpperCase()
}

/** The body a row owns, with CCEL's rule lines and blank-line runs removed. */
function cleanRange(text: string, lines: Line[], fromLine: number, toLine: number): string {
  const last = Math.min(toLine, lines.length)
  if (fromLine >= last) return ''
  const raw = text.slice(lines[fromLine].start, last < lines.length ? lines[last].start : text.length)
  return cleanBody(raw)
}

/** Character span of the printable lines in [fromLine, toLine). */
function contentSpan(lines: Line[], fromLine: number, toLine: number): { start: number; end: number } {
  const last = Math.min(toLine, lines.length)
  let a = fromLine
  while (a < last && (lines[a].text.length === 0 || RULE_LINE.test(lines[a].text))) a++
  let b = last - 1
  while (b >= a && (lines[b].text.length === 0 || RULE_LINE.test(lines[b].text))) b--
  if (a > b || a >= lines.length) {
    const at = lines[Math.min(fromLine, lines.length - 1)]?.start ?? 0
    return { start: at, end: at }
  }
  return { start: lines[a].start, end: lines[b].end }
}

const summaTheologica: SectionExtractor = {
  sliceTitle: 'Summa Theologica',
  authorEvidence: 'Thomas Aquinas',
  extract(text) {
    const lines = toLines(text)

    // The auto-generated appendix (Indexes, Index of Scripture References,
    // References, file:/// link lists) is not part of the work. The last row
    // ends on the line before this heading.
    const appendix: number[] = []
    for (let i = 0; i < lines.length; i++) if (lines[i].text === 'Indexes') appendix.push(i)
    if (appendix.length !== 1) {
      fail('aquinas-summa', `expected exactly one "Indexes" appendix heading, found ${appendix.length}`, {
        appendix,
      })
    }
    const end = appendix[0]

    // The five part headings are the volume's own division; each must appear
    // exactly once, in this order.
    const parts = SUMMA_PARTS.map((definition) => {
      const found: number[] = []
      for (let i = 0; i < end; i++) if (lines[i].text === definition.firstLine) found.push(i)
      if (found.length !== 1) {
        fail('aquinas-summa', `expected exactly one "${definition.firstLine}" heading, found ${found.length}`, {
          heading: definition.firstLine,
          lines: found,
        })
      }
      return { ...definition, line: found[0] }
    })
    for (let i = 1; i < parts.length; i++) {
      if (parts[i].line <= parts[i - 1].line) {
        fail('aquinas-summa', `part ${i + 1} starts before part ${i}`, {
          previous: parts[i - 1].line,
          current: parts[i].line,
        })
      }
    }

    interface Heading {
      line: number
      after: number
      heading: string
    }

    // Every heading in these volumes begins a paragraph (the preceding line is
    // blank), so a block start is a line after a blank line.
    const treatsies: Array<{ line: number }> = []
    const questions: Heading[] = []
    const articles: Heading[] = []
    for (let i = parts[0].line; i < end; i++) {
      if (i > 0 && lines[i - 1].text.length > 0) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      const block = headingBlock(lines, i)
      if (block.heading.length === 0) continue
      if (SUMMA_TREATISE.test(block.heading) && block.heading.length < 220) {
        treatsies.push({ line: i })
        continue
      }
      if (
        /^Whether\b/.test(block.heading) &&
        block.heading.length < SUMMA_ARTICLE_HEADING_MAX &&
        /\?/.test(block.heading)
      ) {
        articles.push({ line: i, after: block.after, heading: block.heading })
        continue
      }
      if (summaQuestionTitle(block.heading)) {
        questions.push({ line: i, after: block.after, heading: block.heading })
      }
    }

    const expectedQuestions = SUMMA_PARTS.reduce((sum, part) => sum + part.questions, 0)
    const expectedArticles = SUMMA_PARTS.reduce((sum, part) => sum + part.articles, 0)
    if (questions.length !== expectedQuestions) {
      fail('aquinas-summa', `expected ${expectedQuestions} question headings, found ${questions.length}`, {
        expected: expectedQuestions,
        found: questions.length,
      })
    }
    if (articles.length !== expectedArticles) {
      fail('aquinas-summa', `expected ${expectedArticles} article headings, found ${articles.length}`, {
        expected: expectedArticles,
        found: articles.length,
      })
    }

    // A treatise must introduce the question that follows it. If one is not
    // immediately before a question heading, the grouping below would move it
    // into the previous article's body, so refuse the download instead.
    const boundaries = [
      ...parts.map((part) => part.line),
      ...treatsies.map((treatise) => treatise.line),
      ...questions.map((question) => question.line),
      ...articles.map((article) => article.line),
    ].sort((a, b) => a - b)
    if (new Set(boundaries).size !== boundaries.length) {
      fail('aquinas-summa', 'two headings share one line; the boundary set is ambiguous')
    }
    const kindAt = new Map<number, 'part' | 'treatise' | 'question' | 'article'>()
    for (const part of parts) kindAt.set(part.line, 'part')
    for (const treatise of treatsies) kindAt.set(treatise.line, 'treatise')
    for (const question of questions) kindAt.set(question.line, 'question')
    for (const article of articles) kindAt.set(article.line, 'article')
    const boundaryIndex = new Map<number, number>()
    boundaries.forEach((line, index) => boundaryIndex.set(line, index))

    for (const treatise of treatsies) {
      const nextLine = boundaries[(boundaryIndex.get(treatise.line) ?? 0) + 1]
      if (nextLine === undefined || kindAt.get(nextLine) !== 'question') {
        fail('aquinas-summa', 'a TREATISE heading is not immediately followed by a question title', {
          line: treatise.line,
          nextKinds: nextLine === undefined ? 'end' : kindAt.get(nextLine),
        })
      }
    }

    // A question owns the treatise that introduces it; the first question of a
    // part does not, because that treatise follows the part heading and is
    // stored with the part opening.
    const questionStart = new Map<number, number>()
    for (const question of questions) {
      let start = question.line
      let index = boundaryIndex.get(question.line) ?? 0
      while (index > 0 && kindAt.get(boundaries[index - 1]) === 'treatise') {
        index -= 1
        start = boundaries[index]
      }
      questionStart.set(question.line, start)
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    // Rows are emitted in document order and their line spans tile the work
    // exactly once; `cursor` and `expectFrom` prove the tiling as it goes.
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('aquinas-summa', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      sectionNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('aquinas-summa', `${bookNumber}/${chapterNumber}/${sectionNumber} has no body text`, {
          heading,
        })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber,
        structure: [`part:${bookNumber}`, chapterNumber > 0 ? `question:${chapterNumber}` : null, sectionNumber > 0 ? `article:${sectionNumber}` : null]
          .filter(Boolean)
          .join(' '),
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}/${sectionNumber}`)
      cursor = toLine
    }

    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('aquinas-summa', `${label} starts at line ${fromLine}, expected ${cursor}`, {
          fromLine,
          cursor,
        })
      }
    }

    for (let p = 0; p < parts.length; p++) {
      const part = parts[p]
      const partEnd = p + 1 < parts.length ? parts[p + 1].line : end
      const partQuestions = questions.filter((question) => question.line > part.line && question.line < partEnd)
      if (partQuestions.length !== part.questions) {
        fail('aquinas-summa', `part ${part.part} has ${partQuestions.length} questions, expected ${part.questions}`, {
          part: part.part,
          expected: part.questions,
          found: partQuestions.length,
        })
      }
      const firstQuestion = partQuestions[0]
      const openingFrom = part.part === 1 ? 0 : part.line
      const openingTo = firstQuestion ? firstQuestion.line : partEnd
      expectFrom(openingFrom, `part ${part.part} opening`)
      const block = headingBlock(lines, part.line)
      if (block.heading !== part.heading) {
        fail('aquinas-summa', `part ${part.part} heading does not read back as printed`, {
          expected: part.heading,
          found: block.heading,
        })
      }
      const openingBody = [
        part.part === 1 ? cleanRange(text, lines, 0, part.line) : '',
        cleanRange(text, lines, block.after, openingTo),
      ]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      push(part.part, 0, 0, block.heading, openingBody, openingFrom, openingTo)
      cursor = openingTo

      const partArticles = articles.filter((article) => article.line > part.line && article.line < partEnd)
      if (partArticles.length !== part.articles) {
        fail(
          'aquinas-summa',
          `part ${part.part} has ${partArticles.length} article headings, expected ${part.articles}`,
          { part: part.part, expected: part.articles, found: partArticles.length },
        )
      }

      for (let q = 0; q < partQuestions.length; q++) {
        const question = partQuestions[q]
        const nextQuestion = partQuestions[q + 1]
        const questionArticles = articles.filter(
          (article) =>
            article.line > question.line &&
            (nextQuestion ? article.line < nextQuestion.line : article.line < partEnd),
        )
        const from =
          q === 0 ? question.line : questionStart.get(question.line) ?? question.line
        const headerTo = questionArticles.length > 0 ? questionArticles[0].line : nextQuestion ? questionStart.get(nextQuestion.line) ?? nextQuestion.line : partEnd
        expectFrom(from, `part ${part.part} question ${q + 1} header`)
        const headerBody = [
          cleanRange(text, lines, from, question.line),
          cleanRange(text, lines, question.after, headerTo),
        ]
          .filter((piece) => piece.length > 0)
          .join('\n\n')
        push(part.part, q + 1, 0, question.heading, headerBody, from, headerTo)

        for (let a = 0; a < questionArticles.length; a++) {
          const article = questionArticles[a]
          const nextArticle = questionArticles[a + 1]
          const to = nextArticle
            ? nextArticle.line
            : nextQuestion
              ? questionStart.get(nextQuestion.line) ?? nextQuestion.line
              : partEnd
          expectFrom(article.line, `part ${part.part} question ${q + 1} article ${a + 1}`)
          const body = cleanRange(text, lines, article.after, to)
          push(part.part, q + 1, a + 1, article.heading, body, article.line, to)
        }
      }
    }

    if (cursor !== end) {
      fail('aquinas-summa', `the last row ends at line ${cursor}, expected the appendix at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('aquinas-summa', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------- On Christian Doctrine */

/**
 * On Christian Doctrine (CCEL `augustine/doctrine`, 405,382 chars, fetched
 * 2026-11-23) prints its four books in the contents but only one `BOOK`
 * heading in the body. The three later boundaries are unambiguous
 * chapter-number resets: chapters run 1-40, 1-42, 1-37, 1-31 (150 headings),
 * and each reset is preceded by CCEL's double rule and the book's own unheaded
 * argument.
 *
 * The extractor refuses the download unless the contents prints exactly the
 * four book numerals, the body prints exactly one `BOOK` heading, exactly three
 * double rules mark the later books, and the four chapter sequences are
 * consecutive with those counts. The later books' rows are labelled from the
 * contents' own numerals; no book boundary or chapter number is guessed.
 */
const onChristianDoctrine: SectionExtractor = {
  sliceTitle: 'On Christian Doctrine',
  authorEvidence: 'Augustine of Hippo',
  extract(text) {
    const lines = toLines(text)

    // CCEL's own end marker, not the last chapter heading: the prose after the
    // final chapter is the volume's "Indexes" apparatus.
    let end = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text === 'End of - On Christian Doctrine') {
        if (end >= 0) fail('augustine-doctrine', 'the "End of - On Christian Doctrine" marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('augustine-doctrine', 'the "End of - On Christian Doctrine" end marker was not found')

    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = 0; i < end; i++) {
      const match = /^Chapter (\d+)$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: Number(match[1]) })
    }
    if (chapters.length !== 150) {
      fail('augustine-doctrine', `expected 150 chapter headings, found ${chapters.length}`, {
        chapters: chapters.length,
      })
    }
    const firstChapterOne = chapters.find((chapter) => chapter.chapter === 1)?.line
    if (firstChapterOne === undefined) fail('augustine-doctrine', 'no "Chapter 1" heading was found')

    // The contents prints BOOK I-IV, but only BOOK I is repeated as a body
    // heading; the exact "BOOK I." immediately before the first chapter 1 is
    // that body heading. A second one, or a later BOOK heading before the
    // chapter, would make the boundary set ambiguous.
    let bodyBook = -1
    for (let i = 0; i < firstChapterOne; i++) {
      if (lines[i].text === 'BOOK I.') bodyBook = i
    }
    if (bodyBook < 0) fail('augustine-doctrine', 'no "BOOK I." body heading was found before chapter 1')
    for (let i = bodyBook + 1; i < firstChapterOne; i++) {
      if (/^BOOK [IVX]+\./.test(lines[i].text)) {
        fail('augustine-doctrine', 'a second printed book heading appears before chapter 1', { line: i })
      }
    }

    const contentsBooks: Array<{ line: number; roman: string; heading: string }> = []
    for (let i = 0; i < bodyBook; i++) {
      const match = /^(BOOK ([IVX]+)\.)/.exec(lines[i].text)
      if (match) contentsBooks.push({ line: i, roman: match[2], heading: match[1] })
    }
    const contentsOrdinals = contentsBooks.map((book) => romanToInt(book.roman))
    if (contentsOrdinals.join(',') !== '1,2,3,4') {
      fail('augustine-doctrine', 'the contents does not print exactly BOOK I, II, III and IV in order', {
        contentsOrdinals,
      })
    }

    // Book boundaries are the chapter resets. A reset mid-book (or a skipped
    // numeral inside a book) is not a boundary; refuse it rather than invent a
    // partition.
    const books: Array<Array<{ line: number; chapter: number }>> = []
    for (const chapter of chapters) {
      if (chapter.chapter === 1) {
        books.push([])
      } else if (books.length === 0) {
        fail('augustine-doctrine', `the first chapter heading is ${chapter.chapter}, not 1`)
      }
      const current = books[books.length - 1]
      const expected = current.length + 1
      if (chapter.chapter !== expected) {
        fail(
          'augustine-doctrine',
          `book ${books.length} chapter headings are not consecutive: expected ${expected}, found ${chapter.chapter}`,
          { book: books.length, expected, found: chapter.chapter },
        )
      }
      current.push(chapter)
    }
    const expectedCounts = [40, 42, 37, 31]
    if (books.length !== expectedCounts.length) {
      fail('augustine-doctrine', `expected ${expectedCounts.length} books by chapter reset, found ${books.length}`, {
        counts: books.map((book) => book.length),
      })
    }
    for (let b = 0; b < books.length; b++) {
      if (books[b].length !== expectedCounts[b]) {
        fail('augustine-doctrine', `book ${b + 1} has ${books[b].length} chapters, expected ${expectedCounts[b]}`, {
          book: b + 1,
          expected: expectedCounts[b],
          found: books[b].length,
        })
      }
    }

    // CCEL separates each later book with two consecutive rule lines. There is
    // no such pair anywhere else in this volume; exactly three are required.
    const doubleRules: number[] = []
    for (let i = 1; i < end; i++) {
      if (RULE_LINE.test(lines[i].text) && RULE_LINE.test(lines[i - 1].text)) doubleRules.push(i - 1)
    }
    if (doubleRules.length !== 3) {
      fail('augustine-doctrine', `expected exactly 3 double rule boundaries, found ${doubleRules.length}`, {
        doubleRules,
      })
    }
    for (let b = 1; b < books.length; b++) {
      const boundary = doubleRules[b - 1]
      const previousLast = books[b - 1][books[b - 1].length - 1].line
      const first = books[b][0].line
      if (boundary <= previousLast || boundary >= first) {
        fail('augustine-doctrine', `the boundary before book ${b + 1} is not between chapter ${b} and chapter 1`, {
          book: b + 1,
          boundary,
          previousLast,
          first,
        })
      }
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('augustine-doctrine', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('augustine-doctrine', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('augustine-doctrine', `${bookNumber}/${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: [`book:${bookNumber}`, chapterNumber > 0 ? `chapter:${chapterNumber}` : null]
          .filter(Boolean)
          .join(' '),
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    const firstChapter = books[0][0].line
    const bookOneBlock = headingBlock(lines, bodyBook)
    if (bookOneBlock.heading !== 'BOOK I.') {
      fail('augustine-doctrine', `the "BOOK I." heading does not read back as printed: "${bookOneBlock.heading}"`)
    }
    const openingBody = [
      cleanRange(text, lines, 0, bodyBook),
      cleanRange(text, lines, bookOneBlock.after, firstChapter),
    ]
      .filter((piece) => piece.length > 0)
      .join('\n\n')
    push(1, 0, bookOneBlock.heading, openingBody, 0, firstChapter)

    for (let b = 0; b < books.length; b++) {
      const book = books[b]
      if (b > 0) {
        const from = doubleRules[b - 1]
        const to = book[0].line
        expectFrom(from, `book ${b + 1} opening`)
        // The later books' arguments have no printed heading. The label is the
        // numeral printed for that book in the contents, which the gate above
        // read; the body is exactly the unheaded argument the volume prints.
        push(b + 1, 0, contentsBooks[b].heading, cleanRange(text, lines, from, to), from, to)
      }
      for (let c = 0; c < book.length; c++) {
        const chapter = book[c]
        const nextChapter = book[c + 1]
        const boundary = nextChapter ? nextChapter.line : b + 1 < books.length ? doubleRules[b] : end
        expectFrom(chapter.line, `book ${b + 1} chapter ${chapter.chapter}`)
        const block = headingBlock(lines, chapter.line)
        const expected = `Chapter ${chapter.chapter}`
        if (block.heading !== expected) {
          fail('augustine-doctrine', `chapter ${chapter.chapter} heading does not read back as printed`, {
            expected,
            found: block.heading,
          })
        }
        push(
          b + 1,
          chapter.chapter,
          block.heading,
          cleanRange(text, lines, block.after, boundary),
          chapter.line,
          boundary,
        )
      }
    }

    if (cursor !== end) {
      fail('augustine-doctrine', `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('augustine-doctrine', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------- City of God (Dods, Vols. I and II) */

interface CityOfGodVolumeSpec {
  extractor: SectionExtractorId
  /** Printed word ordinals in reading order, each with the number it denotes. */
  books: ReadonlyArray<readonly [string, number]>
  /** Chapter headings measured in this volume, one count per book. */
  chapterCounts: readonly number[]
  /**
   * The volume's own appendix heading. The slice ends on the line before it:
   * Volume I ends at the printer's `LIST OF WORKS` catalogue, Volume II at its
   * `INDEXES.` apparatus.
   */
  endMarker: string
  /** Names the volume in refusal messages. */
  label: string
}

/**
 * City of God, Marcus Dods translation, Project Gutenberg #45304 (books I-XIII)
 * and #45305 (books XIV-XXII). Each ebook is one volume; neither prints the
 * other's books, so each volume is its own source for the one catalog work.
 *
 * The body prints book ordinals as words (`BOOK FIRST.`, `BOOK FOURTEENTH.[1]`)
 * and chapter headings as `N. _Title_`, with the italic title allowed to wrap.
 * Each book's argument (and, for some books, a preface) sits between the book
 * heading and chapter 1; it belongs to the book opening, which is also where
 * the volume's title page and contents are kept for the volume's first book.
 * Footnotes are kept with the chapter they follow; the slice ends at the
 * volume's own appendix.
 */
function cityOfGodVolume(spec: CityOfGodVolumeSpec): SectionExtractor {
  const bookNumbers = new Map(spec.books)
  const wordPattern = spec.books.map(([word]) => word.replace(/-/g, '\\-')).join('|')
  const bookPattern = new RegExp(`^BOOK (${wordPattern})\\.(?:\\s*\\[\\d+\\])?$`)

  return {
    sliceTitle: 'City of God',
    authorEvidence: 'Augustine of Hippo',
    extract(text) {
      const lines = toLines(text)
      let end = -1
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].text === spec.endMarker) {
          if (end >= 0) fail(spec.extractor, `the "${spec.endMarker}" end marker appears twice`)
          end = i
        }
      }
      if (end < 0) fail(spec.extractor, `the "${spec.endMarker}" end marker was not found`)

      const books: Array<{ line: number; book: number; heading: string }> = []
      for (let i = 0; i < end; i++) {
        const match = bookPattern.exec(lines[i].text)
        if (match) books.push({ line: i, book: bookNumbers.get(match[1]) ?? -1, heading: lines[i].text })
      }
      if (books.length !== spec.books.length) {
        fail(spec.extractor, `expected ${spec.books.length} printed books (${spec.label}), found ${books.length}`, {
          books: books.map((book) => book.heading),
        })
      }
      for (let i = 0; i < books.length; i++) {
        if (books[i].book !== spec.books[i][1]) {
          fail(
            spec.extractor,
            `printed book ${i + 1} heading reads as book ${books[i].book}, expected ${spec.books[i][1]}`,
            { index: i, heading: books[i].heading, expected: spec.books[i][1] },
          )
        }
      }

      const expectedCounts = spec.chapterCounts
      const chapterPattern = /^(\d{1,2})\. _/
      const chaptersPerBook: Array<Array<{ line: number; chapter: number }>> = []
      for (let b = 0; b < books.length; b++) {
        const bookNumber = spec.books[b][1]
        const bookEnd = b + 1 < books.length ? books[b + 1].line : end
        const chapters: Array<{ line: number; chapter: number }> = []
        for (let i = books[b].line + 1; i < bookEnd; i++) {
          const match = chapterPattern.exec(lines[i].text)
          if (match) chapters.push({ line: i, chapter: Number(match[1]) })
        }
        if (chapters.length !== expectedCounts[b]) {
          fail(
            spec.extractor,
            `book ${bookNumber} has ${chapters.length} chapter headings, expected ${expectedCounts[b]}`,
            { book: bookNumber, expected: expectedCounts[b], found: chapters.length },
          )
        }
        for (let c = 0; c < chapters.length; c++) {
          if (chapters[c].chapter !== c + 1) {
            fail(
              spec.extractor,
              `book ${bookNumber} chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`,
              { book: bookNumber, expected: c + 1, found: chapters[c].chapter },
            )
          }
        }
        chaptersPerBook.push(chapters)
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(end)
      let cursor = 0
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) {
            fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          }
          covered[i] = 1
        }
      }
      const expectFrom = (fromLine: number, label: string): void => {
        if (fromLine !== cursor) {
          fail(spec.extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, {
            fromLine,
            cursor,
          })
        }
      }
      const push = (
        bookNumber: number,
        chapterNumber: number,
        heading: string,
        body: string,
        fromLine: number,
        toLine: number,
      ): void => {
        if (body.length === 0) {
          fail(spec.extractor, `${bookNumber}/${chapterNumber} has no body text`, { heading })
        }
        const span = contentSpan(lines, fromLine, toLine)
        sections.push({
          bookNumber,
          chapterNumber,
          sectionNumber: 0,
          structure: [`book:${bookNumber}`, chapterNumber > 0 ? `chapter:${chapterNumber}` : null]
            .filter(Boolean)
            .join(' '),
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
        cursor = toLine
      }

      for (let b = 0; b < books.length; b++) {
        const bookNumber = spec.books[b][1]
        const chapters = chaptersPerBook[b]
        const firstChapter = chapters[0].line
        const openingFrom = b === 0 ? 0 : books[b].line
        expectFrom(openingFrom, `book ${bookNumber} opening`)
        const block = headingBlock(lines, books[b].line)
        // The heading block is stored as `heading`; the body starts after it so
        // the printed heading is stored once, not also at the top of the body.
        const openingBody = [
          b === 0 ? cleanRange(text, lines, 0, books[b].line) : '',
          cleanRange(text, lines, block.after, firstChapter),
        ]
          .filter((piece) => piece.length > 0)
          .join('\n\n')
        // The volume's first book opening also carries the edition's title
        // pages, contents and translator's note, exactly as the source places
        // them before the volume's first book heading.
        push(bookNumber, 0, block.heading, openingBody, openingFrom, firstChapter)

        for (let c = 0; c < chapters.length; c++) {
          const chapter = chapters[c]
          const nextChapter = chapters[c + 1]
          const boundary = nextChapter
            ? nextChapter.line
            : b + 1 < books.length
              ? books[b + 1].line
              : end
          expectFrom(chapter.line, `book ${bookNumber} chapter ${chapter.chapter}`)
          const chapterBlock = headingBlock(lines, chapter.line)
          push(
            bookNumber,
            chapter.chapter,
            chapterBlock.heading,
            cleanRange(text, lines, chapterBlock.after, boundary),
            chapter.line,
            boundary,
          )
        }
      }

      if (cursor !== end) {
        fail(spec.extractor, `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
          cursor,
          end,
        })
      }
      for (let i = 0; i < end; i++) {
        if (covered[i]) continue
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

/**
 * Volume I of Dods (`BOOK FIRST` … `BOOK THIRTEENTH`, 13 of the work's 22
 * books) with 370 printed chapters. Books XIV-XXII are not in this source.
 */
const cityOfGod = cityOfGodVolume({
  extractor: 'augustine-city-of-god',
  books: [
    ['FIRST', 1],
    ['SECOND', 2],
    ['THIRD', 3],
    ['FOURTH', 4],
    ['FIFTH', 5],
    ['SIXTH', 6],
    ['SEVENTH', 7],
    ['EIGHTH', 8],
    ['NINTH', 9],
    ['TENTH', 10],
    ['ELEVENTH', 11],
    ['TWELFTH', 12],
    ['THIRTEENTH', 13],
  ],
  chapterCounts: [36, 29, 31, 34, 26, 12, 35, 27, 23, 32, 34, 27, 24],
  endMarker: 'LIST OF WORKS',
  label: 'Volume I',
})

/**
 * Volume II of Dods (`BOOK FOURTEENTH` … `BOOK TWENTY-SECOND`, the work's last
 * nine books) with 291 printed chapters. The volume prints its books'
 * footnotes together before its own `INDEXES.` apparatus; the guard refuses
 * that heading, and the slice ends on the line before it.
 *
 * Book numerals are printed as words, with a hyphen in the last two
 * (`BOOK TWENTY-FIRST.`, `BOOK TWENTY-SECOND.`), exactly as the source sets
 * them. Its title page, contents and translator's note precede `BOOK
 * FOURTEENTH` and are kept in that book's opening row, the same place Volume
 * I keeps its front matter.
 */
const cityOfGodVolumeTwo = cityOfGodVolume({
  extractor: 'augustine-city-of-god-vol2',
  books: [
    ['FOURTEENTH', 14],
    ['FIFTEENTH', 15],
    ['SIXTEENTH', 16],
    ['SEVENTEENTH', 17],
    ['EIGHTEENTH', 18],
    ['NINETEENTH', 19],
    ['TWENTIETH', 20],
    ['TWENTY-FIRST', 21],
    ['TWENTY-SECOND', 22],
  ],
  chapterCounts: [28, 27, 43, 24, 54, 28, 30, 27, 30],
  endMarker: 'INDEXES.',
  label: 'Volume II',
})

/* ---------------------- Institutes of the Christian Religion (Allen, 2 vols.) */

interface InstitutesVolumeSpec {
  extractor: SectionExtractorId
  /**
   * `BOOK` heading pattern whose first group reads back as the book's numeral.
   * Volume I prints the book title on the heading's own line (and sometimes a
   * wrapped second line); Volume II prints a bare `BOOK III.` / `BOOK IV.`.
   */
  bookHeading: RegExp
  /**
   * The printed chapter heading whose first group is the chapter numeral.
   * Volume I prints `Chapter I. Title` at the left margin; Volume II prints a
   * centred all-caps `CHAPTER XIV.` followed by its title on the next line.
   */
  chapterHeading: RegExp
  /** The chapter number the first heading of each book prints. */
  chapterStarts: readonly number[]
  /** Printed chapter counts, one per book, in reading order. */
  chapterCounts: readonly number[]
  /**
   * The heading where the volume's apparatus begins. Volume I gathers its 2,016
   * notes under `FOOTNOTES`; Volume II prints two indexes. The slice ends on the
   * line before it, so no apparatus becomes a row.
   */
  endMarker: string
  label: string
}

/**
 * Calvin's *Institutes*, John Allen's translation (sixth American edition,
 * revised and corrected, Presbyterian Board of Publication). Project Gutenberg
 * publishes the two-volume set as #45001 (Vol. I) and #64392 (Vol. II):
 *
 * - Volume I prints `BOOK I.` / `BOOK II.` / `BOOK III.` as a single line
 *   carrying each book's title, then 48 `Chapter N. Title` headings
 *   (18 / 17 / 13). It stops at Book III chapter XIII, mid-book, because the
 *   sixth American edition splits the set there.
 * - Volume II prints a bare `BOOK III.` (the continuation), then chapters
 *   XIV-XXV of Book III (12), then `BOOK IV.` with its title and argument, then
 *   chapters I-XX (20). Its front matter (title page of Vol. II) precedes
 *   `BOOK III.` and is claimed by the first chapter row, because Book III's own
 *   opening row — its `Argument.` — is printed in Volume I.
 *
 * Together the two volumes are the complete work: 4 books, 80 printed chapters,
 * 4 printed book openings (Books I, II, III from Volume I; Book IV from Volume
 * II). Chapter numbers continue across the volume boundary rather than
 * restarting, so Book III's rows read 1-13 (Vol. I) then 14-25 (Vol. II).
 *
 * A book heading with no printed body before chapter 1 is not given an empty
 * row: its lines are claimed by the book's first chapter, so the tiling gate
 * still accounts for every line and no address is invented.
 */
function institutesVolume(spec: InstitutesVolumeSpec): SectionExtractor {
  return {
    sliceTitle: 'Institutes of the Christian Religion',
    authorEvidence: 'John Calvin',
    extract(text) {
      const lines = toLines(text)
      let end = -1
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].text === spec.endMarker) {
          if (end >= 0) fail(spec.extractor, `the "${spec.endMarker}" end marker appears twice`)
          end = i
        }
      }
      if (end < 0) fail(spec.extractor, `the "${spec.endMarker}" end marker was not found`)

      const books: Array<{ line: number; book: number; heading: string }> = []
      for (let i = 0; i < end; i++) {
        const match = spec.bookHeading.exec(lines[i].text)
        if (match) books.push({ line: i, book: romanToInt(match[1]), heading: lines[i].text })
      }
      if (books.length !== spec.chapterCounts.length) {
        fail(spec.extractor, `expected ${spec.chapterCounts.length} printed books (${spec.label}), found ${books.length}`, {
          books: books.map((book) => book.heading),
        })
      }
      for (let b = 1; b < books.length; b++) {
        if (books[b].book <= books[b - 1].book) {
          fail(spec.extractor, `book heading ${b + 1} reads as book ${books[b].book}, which does not follow book ${books[b - 1].book}`, {
            index: b,
            heading: books[b].heading,
          })
        }
      }

      const chaptersPerBook: Array<Array<{ line: number; chapter: number }>> = []
      for (let b = 0; b < books.length; b++) {
        const bookEnd = b + 1 < books.length ? books[b + 1].line : end
        const chapters: Array<{ line: number; chapter: number }> = []
        // Volume I prints a contents list before its first `BOOK` heading; the
        // same `Chapter N.` shape appears there. Searching only after the book
        // heading keeps the contents in the opening row instead of turning it
        // into chapter rows.
        for (let i = books[b].line + 1; i < bookEnd; i++) {
          const match = spec.chapterHeading.exec(lines[i].text)
          if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
        }
        if (chapters.length !== spec.chapterCounts[b]) {
          fail(
            spec.extractor,
            `book ${books[b].book} has ${chapters.length} chapter headings, expected ${spec.chapterCounts[b]}`,
            { book: books[b].book, expected: spec.chapterCounts[b], found: chapters.length },
          )
        }
        const start = spec.chapterStarts[b]
        for (let c = 0; c < chapters.length; c++) {
          if (chapters[c].chapter !== start + c) {
            fail(
              spec.extractor,
              `book ${books[b].book} chapter headings are not consecutive: expected ${start + c}, found ${chapters[c].chapter}`,
              { book: books[b].book, expected: start + c, found: chapters[c].chapter },
            )
          }
        }
        chaptersPerBook.push(chapters)
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(end)
      let cursor = 0
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) {
            fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          }
          covered[i] = 1
        }
      }
      const expectFrom = (fromLine: number, label: string): void => {
        if (fromLine !== cursor) {
          fail(spec.extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
        }
      }
      const push = (
        bookNumber: number,
        chapterNumber: number,
        heading: string,
        body: string,
        fromLine: number,
        toLine: number,
      ): void => {
        if (body.length === 0) {
          fail(spec.extractor, `${bookNumber}/${chapterNumber} has no body text`, { heading })
        }
        const span = contentSpan(lines, fromLine, toLine)
        sections.push({
          bookNumber,
          chapterNumber,
          sectionNumber: 0,
          structure: [`book:${bookNumber}`, chapterNumber > 0 ? `chapter:${chapterNumber}` : null]
            .filter(Boolean)
            .join(' '),
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
        cursor = toLine
      }

      for (let b = 0; b < books.length; b++) {
        const bookNumber = books[b].book
        const chapters = chaptersPerBook[b]
        const firstChapter = chapters[0].line
        const bookLine = books[b].line
        const block = headingBlock(lines, bookLine)
        const openingFrom = b === 0 ? 0 : bookLine
        // A volume that resumes inside a book prints the book heading with no
        // argument under it (Volume II's `BOOK III.`). That heading is claimed
        // by chapter 1 below; an empty opening row is never invented.
        const hasOpening = nextContentLine(lines, block.after) < firstChapter

        if (hasOpening) {
          expectFrom(openingFrom, `book ${bookNumber} opening`)
          const openingBody = [
            b === 0 ? cleanRange(text, lines, 0, bookLine) : '',
            cleanRange(text, lines, block.after, firstChapter),
          ]
            .filter((piece) => piece.length > 0)
            .join('\n\n')
          push(bookNumber, 0, block.heading, openingBody, openingFrom, firstChapter)
        }

        for (let c = 0; c < chapters.length; c++) {
          const chapter = chapters[c]
          const nextChapter = chapters[c + 1]
          const boundary = nextChapter ? nextChapter.line : b + 1 < books.length ? books[b + 1].line : end
          const chapterBlock = headingBlock(lines, chapter.line)
          const claimFrom = c === 0 && !hasOpening ? openingFrom : chapter.line
          expectFrom(claimFrom, `book ${bookNumber} chapter ${chapter.chapter}`)
          const body = [
            claimFrom < chapter.line ? cleanRange(text, lines, claimFrom, chapter.line) : '',
            cleanRange(text, lines, chapterBlock.after, boundary),
          ]
            .filter((piece) => piece.length > 0)
            .join('\n\n')
          push(bookNumber, chapter.chapter, chapterBlock.heading, body, claimFrom, boundary)
        }
      }

      if (cursor !== end) {
        fail(spec.extractor, `the last row ends at line ${cursor}, expected the end marker at ${end}`, { cursor, end })
      }
      for (let i = 0; i < end; i++) {
        if (covered[i]) continue
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

/**
 * Volume I of Allen's translation (Gutenberg #45001): Books I-III, chapters
 * 1-18 / 1-17 / 1-13. The volume stops mid-Book III at chapter XIII; its 2,016
 * endnotes follow under the printed `FOOTNOTES` heading and are apparatus.
 */
const calvinInstitutes = institutesVolume({
  extractor: 'calvin-institutes',
  bookHeading: /^BOOK ([IVX]+)\./,
  chapterHeading: /^Chapter ([IVXL]+)\./,
  chapterStarts: [1, 1, 1],
  chapterCounts: [18, 17, 13],
  endMarker: 'FOOTNOTES',
  label: 'Volume I',
})

/**
 * Volume II of Allen's translation (Gutenberg #64392): the continuation of Book
 * III from chapter XIV to XXV, then Book IV with its printed title, argument and
 * chapters I-XX. Its title page precedes `BOOK III.`; it is stored at the head of
 * chapter XIV, the first row this volume contributes. The volume's two indexes
 * follow the last chapter and are apparatus.
 */
const calvinInstitutesVolumeTwo = institutesVolume({
  extractor: 'calvin-institutes-vol2',
  bookHeading: /^BOOK ([IVX]+)\.$/,
  chapterHeading: /^CHAPTER ([IVXL]+)\.$/,
  chapterStarts: [14, 1],
  chapterCounts: [12, 20],
  endMarker: 'INDEX OF THE PRINCIPAL MATTERS.',
  label: 'Volume II',
})

/* ------------------------------------------------------ Confessions (Outler) */

const CONFESSIONS_BOOK_WORDS: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
  SIX: 6,
  SEVEN: 7,
  EIGHT: 8,
  NINE: 9,
  TEN: 10,
  ELEVEN: 11,
  TWELVE: 12,
  THIRTEEN: 13,
}

/**
 * Confessions, Albert C. Outler's translation (CCEL `augustine/confessions`,
 * 850,578 chars, fetched 2026-11-23). The download is titled "Confessions and
 * Enchiridion" but its body is Confessions only: 13 `BOOK` headings and 275
 * `CHAPTER` headings, with no Enchiridion section. The extractor anchors the
 * slice on the work's own title and refuses any `THE ENCHIRIDION` heading
 * before its end, so a future download that does append the second work cannot
 * be stored under Confessions.
 *
 * Book XIII prints chapters 1-35, 37, 38: the edition has no `CHAPTER XXXVI`
 * heading. That gap is measured and accepted; a heading the source does not
 * print is not invented.
 */
const confessionsOutler: SectionExtractor = {
  sliceTitle: 'Confessions',
  authorEvidence: 'Augustine of Hippo',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^The Confessions of Saint Augustine$/)
    if (start < 0) fail('augustine-confessions', 'the "The Confessions of Saint Augustine" title was not found')

    let end = -1
    for (let i = start; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        if (end >= 0) fail('augustine-confessions', 'the "Indexes" end marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('augustine-confessions', 'the "Indexes" end marker was not found')
    if (firstIndex(lines, /^Index of Scripture References$/, end) !== nextContentLine(lines, end + 1)) {
      fail('augustine-confessions', 'the "Indexes" appendix is not followed by "Index of Scripture References"')
    }

    for (let i = start; i < end; i++) {
      if (/^(?:THE )?ENCHIRIDION$/.test(lines[i].text)) {
        fail('augustine-confessions', 'an Enchiridion heading appears inside the Confessions slice', { line: i })
      }
    }

    const wordPattern = Object.keys(CONFESSIONS_BOOK_WORDS).join('|')
    const bookPattern = new RegExp(`^BOOK (${wordPattern})$`)
    const books: Array<{ line: number; book: number }> = []
    for (let i = start; i < end; i++) {
      const match = bookPattern.exec(lines[i].text)
      if (match) books.push({ line: i, book: CONFESSIONS_BOOK_WORDS[match[1]] })
    }
    if (books.length !== 13) {
      fail('augustine-confessions', `expected 13 book headings, found ${books.length}`, { books: books.length })
    }
    for (let i = 0; i < books.length; i++) {
      if (books[i].book !== i + 1) {
        fail('augustine-confessions', `book ${i + 1} heading reads as book ${books[i].book}`, { index: i })
      }
    }

    const expectedCounts = [19, 10, 12, 15, 14, 16, 21, 12, 13, 43, 31, 32, 37]
    const chapterPattern = /^CHAPTER ([IVXLC]+)(?:\s*\[\d+\])?$/
    const chaptersPerBook: Array<Array<{ line: number; chapter: number; heading: string }>> = []
    for (let b = 0; b < books.length; b++) {
      const bookEnd = b + 1 < books.length ? books[b + 1].line : end
      const chapters: Array<{ line: number; chapter: number; heading: string }> = []
      for (let i = books[b].line + 1; i < bookEnd; i++) {
        const match = chapterPattern.exec(lines[i].text)
        if (match) {
          chapters.push({ line: i, chapter: romanToInt(match[1]), heading: lines[i].text })
        }
      }
      if (chapters.length !== expectedCounts[b]) {
        fail(
          'augustine-confessions',
          `book ${b + 1} has ${chapters.length} chapter headings, expected ${expectedCounts[b]}`,
          { book: b + 1, expected: expectedCounts[b], found: chapters.length },
        )
      }
      for (let c = 0; c < chapters.length; c++) {
        const expected = b === 12 && c >= 35 ? c + 2 : c + 1
        if (chapters[c].chapter !== expected) {
          fail(
            'augustine-confessions',
            `book ${b + 1} chapter headings are not in the printed sequence: expected ${expected}, found ${chapters[c].chapter}`,
            { book: b + 1, expected, found: chapters[c].chapter },
          )
        }
      }
      chaptersPerBook.push(chapters)
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = start
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('augustine-confessions', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('augustine-confessions', `${label} starts at line ${fromLine}, expected ${cursor}`, {
          fromLine,
          cursor,
        })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('augustine-confessions', `${bookNumber}/${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: [`book:${bookNumber}`, chapterNumber > 0 ? `chapter:${chapterNumber}` : null]
          .filter(Boolean)
          .join(' '),
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    for (let b = 0; b < books.length; b++) {
      const chapters = chaptersPerBook[b]
      const firstChapter = chapters[0].line
      const openingFrom = b === 0 ? start : books[b].line
      expectFrom(openingFrom, `book ${b + 1} opening`)
      const block = headingBlock(lines, books[b].line)
      if (block.heading !== `BOOK ${Object.keys(CONFESSIONS_BOOK_WORDS)[b]}`) {
        fail('augustine-confessions', `book ${b + 1} heading does not read back as printed`, {
          expected: `BOOK ${Object.keys(CONFESSIONS_BOOK_WORDS)[b]}`,
          found: block.heading,
        })
      }
      const openingBody = [
        b === 0 ? cleanRange(text, lines, start, books[b].line) : '',
        cleanRange(text, lines, block.after, firstChapter),
      ]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      push(b + 1, 0, block.heading, openingBody, openingFrom, firstChapter)

      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        const nextChapter = chapters[c + 1]
        const boundary = nextChapter
          ? nextChapter.line
          : b + 1 < books.length
            ? books[b + 1].line
            : end
        expectFrom(chapter.line, `book ${b + 1} chapter ${chapter.chapter}`)
        const chapterBlock = headingBlock(lines, chapter.line)
        push(
          b + 1,
          chapter.chapter,
          chapterBlock.heading,
          cleanRange(text, lines, chapterBlock.after, boundary),
          chapter.line,
          boundary,
        )
      }
    }

    if (cursor !== end) {
      fail('augustine-confessions', `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = start; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('augustine-confessions', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------------------------------------------- Enchiridion (Outler) */

/**
 * CCEL's "Handbook on Faith, Hope, and Love" is the whole Enchiridion in one
 * book. Outler prints 33 `CHAPTER I.`–`CHAPTER XXXIII.` headings, each with its
 * own title; the chapter headings are the only structural markers the text
 * prints (its 122 numbered paragraphs are not headings). The volume's
 * auto-generated `Indexes` and `References` apparatus is not part of the work.
 */
const enchiridion: SectionExtractor = {
  sliceTitle: 'Enchiridion',
  authorEvidence: 'Augustine of Hippo',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^Handbook on Faith, Hope, and Love$/)
    if (titleLine < 0) {
      fail('augustine-enchiridion', 'the "Handbook on Faith, Hope, and Love" title was not found')
    }

    let end = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        if (end >= 0) fail('augustine-enchiridion', 'the "Indexes" end marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('augustine-enchiridion', 'the "Indexes" end marker was not found')

    const chapterPattern = /^CHAPTER ([IVXL]+)(?:\s*\[\d+\])?\s*[.:]\s*\S/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
    }
    if (chapters.length !== 33) {
      fail('augustine-enchiridion', `expected 33 chapter headings, found ${chapters.length}`, {
        chapters: chapters.length,
      })
    }
    assertConsecutive('augustine-enchiridion', 'chapter headings', chapters.map((c) => c.chapter))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('augustine-enchiridion', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('augustine-enchiridion', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('augustine-enchiridion', `chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber: 1,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:1 chapter:${chapterNumber}` : 'book:1',
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `1/${chapterNumber}`)
      cursor = toLine
    }

    // The opening row is the volume's front matter and title page; the printed
    // title line moves into the row's heading, exactly as the other extractors
    // move a printed heading, so no character is stored twice.
    const title = headingBlock(lines, titleLine)
    const firstChapter = chapters[0].line
    const openingBody = [
      cleanRange(text, lines, 0, titleLine),
      cleanRange(text, lines, title.after, firstChapter),
    ]
      .filter((piece) => piece.length > 0)
      .join('\n\n')
    push(0, 'Handbook on Faith, Hope, and Love', openingBody, 0, firstChapter)

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      expectFrom(chapter.line, `chapter ${chapter.chapter}`)
      const block = headingBlock(lines, chapter.line)
      const expected = /^CHAPTER ([IVXL]+)(?:\s*\[\d+\])?\s*[.:]/.exec(block.heading)
      if (!expected || romanToInt(expected[1]) !== chapter.chapter) {
        fail('augustine-enchiridion', `chapter ${chapter.chapter} heading does not read back as printed`, {
          found: block.heading,
        })
      }
      push(chapter.chapter, block.heading, cleanRange(text, lines, block.after, boundary), chapter.line, boundary)
    }

    if (cursor !== end) {
      fail('augustine-enchiridion', `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('augustine-enchiridion', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* -------------------------------------- On the Incarnation (CCEL, 9 chapters) */

/**
 * CCEL's plain-text "On the Incarnation" is the whole treatise in the
 * nine-chapter division this edition prints: `Chapter 1`-`Chapter 9`, each with
 * a title line and the edition's numbered paragraphs `(1)`-`(57)` inside. The
 * chapter heading is the only printed unit above the paragraph, so the work is
 * one book with nine chapters, exactly as the Enchiridion is one book with 33.
 * Nothing is invented: the received 57-section numbering is printed inside the
 * prose and the reader keeps it there.
 *
 * The same download carries a printed footnote block at the end of each chapter
 * (content, and the appendix guard's `Footnotes` exemption says so) and the
 * auto-generated `Indexes` -> `Index of Scripture References` -> `file:///`
 * link list, which is apparatus. The chunked import had no boundary and stored
 * that list: its last row rendered 9,488 characters of URLs as prose. The slice
 * ends on the printed `Indexes` heading, so the apparatus is not stored.
 */
const athanasiusIncarnation: SectionExtractor = {
  sliceTitle: 'On the Incarnation',
  authorEvidence: 'Athanasius',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^On the Incarnation$/)
    if (titleLine !== 0) {
      fail(
        'athanasius-incarnation',
        `the "On the Incarnation" title is at line ${titleLine}; the CCEL wrapper is expected to end there`,
        { titleLine },
      )
    }

    let end = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        if (end >= 0) fail('athanasius-incarnation', 'the "Indexes" end marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('athanasius-incarnation', 'the "Indexes" end marker was not found')
    if (firstIndex(lines, /^Index of Scripture References$/, end) !== nextContentLine(lines, end + 1)) {
      fail(
        'athanasius-incarnation',
        'the "Indexes" appendix is not followed by "Index of Scripture References"',
      )
    }

    const chapterPattern = /^Chapter ([0-9]+)$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: Number(match[1]) })
    }
    if (chapters.length !== 9) {
      fail('athanasius-incarnation', `expected 9 chapter headings, found ${chapters.length}`, {
        chapters: chapters.length,
      })
    }
    assertConsecutive('athanasius-incarnation', 'chapter headings', chapters.map((c) => c.chapter))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('athanasius-incarnation', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('athanasius-incarnation', `${label} starts at line ${fromLine}, expected ${cursor}`, {
          fromLine,
          cursor,
        })
      }
    }
    const push = (
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('athanasius-incarnation', `chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber: 1,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:1 chapter:${chapterNumber}` : 'book:1',
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `1/${chapterNumber}`)
      cursor = toLine
    }

    // The opening row is the edition's title page: the printed title becomes the
    // heading and the author line is the body, so no character is stored twice.
    const title = headingBlock(lines, titleLine)
    push(0, title.heading, cleanRange(text, lines, title.after, chapters[0].line), titleLine, chapters[0].line)

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      expectFrom(chapter.line, `chapter ${chapter.chapter}`)
      const label = headingBlock(lines, chapter.line)
      const expected = /^Chapter ([0-9]+)$/.exec(label.heading)
      if (!expected || Number(expected[1]) !== chapter.chapter) {
        fail('athanasius-incarnation', `chapter ${chapter.chapter} label does not read back as printed`, {
          found: label.heading,
        })
      }
      // The printed title is its own paragraph under the label (with a blank line
      // either side). It is the chapter's real heading, so both lines become the
      // heading and the body starts after the title. Every chapter in this
      // edition prints one; a missing title is a failed slice, not a bare label.
      const titleLine = nextContentLine(lines, label.after)
      const title = lines[titleLine]?.text ?? ''
      if (
        titleLine >= boundary ||
        title.length > 120 ||
        title.startsWith('(') ||
        (titleLine + 1 < boundary && lines[titleLine + 1].text.length > 0)
      ) {
        fail('athanasius-incarnation', `chapter ${chapter.chapter} has no printed title paragraph`, {
          found: title.slice(0, 80),
        })
      }
      const heading = `${label.heading} ${title}`
      push(chapter.chapter, heading, cleanRange(text, lines, titleLine + 1, boundary), chapter.line, boundary)
    }

    if (cursor !== end) {
      fail('athanasius-incarnation', `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('athanasius-incarnation', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ---------------------------------- The Imitation of Christ (Benham, 1905) */

/**
 * Project Gutenberg #1653, the Rev. William Benham translation.
 *
 * The edition prints four books (`THE FIRST BOOK` ... `THE FOURTH BOOK`, each
 * followed by its subtitle) and 114 chapters (`CHAPTER I`-`CHAPTER XXV`,
 * `CHAPTER I`-`CHAPTER XII`, `CHAPTER I`-`CHAPTER LIX`, `CHAPTER I`-`CHAPTER
 * XVIII`), each chapter label followed by its title in one or two wrapped
 * lines. The chapter numbers restart in every book, so the coordinate is
 * (book, chapter) and the book run is asserted per book.
 *
 * The volume's title page, contents list and introductory note come before the
 * first book; they become the work's single chapter-0 row. The two printed
 * lines of each book's own heading are kept at the head of that book's first
 * chapter's text — they are printed, they are not furniture, and dropping them
 * would leave the tiling gate a gap it must refuse.
 *
 * Benham's edition prints its notes inline at the end of the paragraph they
 * annotate ("(1) Proverbs xxv. 27"), so no endnote block has to be trimmed.
 */
const kempisImitation: SectionExtractor = {
  sliceTitle: 'The Imitation of Christ',
  authorEvidence: 'Thomas à Kempis',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^The Imitation of Christ$/)
    if (titleLine !== 0) {
      fail('kempis-imitation', `the "The Imitation of Christ" title is at line ${titleLine}, expected 0`, {
        titleLine,
      })
    }

    const bookWords = ['FIRST', 'SECOND', 'THIRD', 'FOURTH'] as const
    const bookPattern = /^THE (FIRST|SECOND|THIRD|FOURTH) BOOK$/
    const books: Array<{ line: number; book: number }> = []
    for (let i = titleLine; i < lines.length; i++) {
      const match = bookPattern.exec(lines[i].text)
      if (match) books.push({ line: i, book: bookWords.indexOf(match[1] as (typeof bookWords)[number]) + 1 })
    }
    if (books.length !== 4) {
      fail('kempis-imitation', `expected 4 book headings, found ${books.length}`, { books: books.length })
    }
    for (let i = 0; i < books.length; i++) {
      if (books[i].book !== i + 1) {
        fail('kempis-imitation', `book ${i + 1} heading reads as book ${books[i].book}`, { index: i })
      }
    }

    const expectedCounts = [25, 12, 59, 18]
    const chapterPattern = /^CHAPTER ([IVXLC]+)$/
    const perBook: Array<Array<{ line: number; chapter: number }>> = []
    for (let b = 0; b < books.length; b++) {
      const bookEnd = b + 1 < books.length ? books[b + 1].line : lines.length
      const chapters: Array<{ line: number; chapter: number }> = []
      for (let i = books[b].line + 1; i < bookEnd; i++) {
        const match = chapterPattern.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
      }
      if (chapters.length !== expectedCounts[b]) {
        fail('kempis-imitation', `book ${b + 1} has ${chapters.length} chapter headings, expected ${expectedCounts[b]}`, {
          book: b + 1,
          expected: expectedCounts[b],
          found: chapters.length,
        })
      }
      assertConsecutive('kempis-imitation', `book ${b + 1} chapter headings`, chapters.map((c) => c.chapter))
      perBook.push(chapters)
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(lines.length)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('kempis-imitation', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('kempis-imitation', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('kempis-imitation', `${bookNumber}/${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure:
          chapterNumber > 0 ? `book:${bookNumber} chapter:${chapterNumber}` : `book:${bookNumber}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    // The volume's front matter — title page, contents and introductory note —
    // is the one chapter-0 row; the half-title it ends with is printed text.
    const title = headingBlock(lines, titleLine)
    push(1, 0, title.heading, cleanRange(text, lines, title.after, books[0].line), titleLine, books[0].line)

    for (let b = 0; b < books.length; b++) {
      const book = books[b]
      const chapters = perBook[b]
      expectFrom(book.line, `book ${b + 1}`)
      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        const boundary = c + 1 < chapters.length ? chapters[c + 1].line : b + 1 < books.length ? books[b + 1].line : lines.length
        const label = headingBlock(lines, chapter.line)
        const expected = /^CHAPTER ([IVXLC]+)$/.exec(label.heading)
        if (!expected || romanToInt(expected[1]) !== chapter.chapter) {
          fail('kempis-imitation', `book ${b + 1} chapter ${chapter.chapter} label does not read back as printed`, {
            found: label.heading,
          })
        }
        const titleStart = nextContentLine(lines, label.after)
        const titleBlock = headingBlock(lines, titleStart)
        // Benham's chapter titles never open with a numeral or an underscore,
        // while its numbered paragraphs ("2. …") and scripture epigraphs
        // ("_He that followeth me_ …") do. Without this the first body
        // paragraph would be silently promoted to the heading.
        if (
          titleBlock.heading.length === 0 ||
          titleBlock.heading.length > 200 ||
          /^[0-9_]/.test(titleBlock.heading)
        ) {
          fail('kempis-imitation', `book ${b + 1} chapter ${chapter.chapter} has no printed title paragraph`, {
            found: titleBlock.heading.slice(0, 80),
          })
        }
        const heading = `${label.heading} ${titleBlock.heading}`
        const pieces = [cleanRange(text, lines, titleBlock.after, boundary)]
        if (c === 0) pieces.unshift(cleanRange(text, lines, book.line, chapter.line))
        push(
          b + 1,
          chapter.chapter,
          heading,
          pieces.filter((piece) => piece.length > 0).join('\n\n'),
          c === 0 ? book.line : chapter.line,
          boundary,
        )
      }
    }

    if (cursor !== lines.length) {
      fail('kempis-imitation', `the last row ends at line ${cursor}, expected the end of the text at ${lines.length}`, {
        cursor,
        end: lines.length,
      })
    }
    for (let i = 0; i < lines.length; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0) continue
      fail('kempis-imitation', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------ Commentary on Galatians (CCEL) */

/**
 * CCEL's Graebner abridged translation prints six `CHAPTER I`–`CHAPTER VI`
 * headings, one per chapter of the epistle, with the editor's PREFACE and title
 * page before them. The volume's `Indexes` apparatus is not part of the work.
 * The Gutenberg #1549 printing of the same translation stores the same six
 * chapters under arabic headings; it is a flat fallback only (the API returned
 * HTTP 503 on 2026-11-23), so the chaptered CCEL text is the primary source.
 */
const commentaryOnGalatians: SectionExtractor = {
  sliceTitle: 'Commentary on Galatians',
  authorEvidence: 'Martin Luther',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^A Commentary$/)
    if (titleLine < 0) fail('luther-galatians-ccel', 'the "A Commentary" title block was not found')
    const title = headingBlock(lines, titleLine)
    if (!/Galatians$/.test(title.heading)) {
      fail('luther-galatians-ccel', `the title block does not name Galatians: "${title.heading}"`)
    }

    let end = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        if (end >= 0) fail('luther-galatians-ccel', 'the "Indexes" end marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('luther-galatians-ccel', 'the "Indexes" end marker was not found')

    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine; i < end; i++) {
      const match = /^CHAPTER ([IVXL]+)$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
    }
    if (chapters.length !== 6) {
      fail('luther-galatians-ccel', `expected 6 chapter headings, found ${chapters.length}`, {
        chapters: chapters.length,
      })
    }
    assertConsecutive('luther-galatians-ccel', 'chapter headings', chapters.map((c) => c.chapter))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('luther-galatians-ccel', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('luther-galatians-ccel', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('luther-galatians-ccel', `chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber: 1,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:1 chapter:${chapterNumber}` : 'book:1',
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `1/${chapterNumber}`)
      cursor = toLine
    }

    const firstChapter = chapters[0].line
    const openingBody = [
      cleanRange(text, lines, 0, titleLine),
      cleanRange(text, lines, title.after, firstChapter),
    ]
      .filter((piece) => piece.length > 0)
      .join('\n\n')
    push(0, title.heading, openingBody, 0, firstChapter)

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      expectFrom(chapter.line, `chapter ${chapter.chapter}`)
      const block = headingBlock(lines, chapter.line)
      if (block.heading !== `CHAPTER ${intToRoman(chapter.chapter)}`) {
        fail('luther-galatians-ccel', `chapter ${chapter.chapter} heading does not read back as printed`, {
          found: block.heading,
        })
      }
      push(chapter.chapter, block.heading, cleanRange(text, lines, block.after, boundary), chapter.line, boundary)
    }

    if (cursor !== end) {
      fail('luther-galatians-ccel', `the last row ends at line ${cursor}, expected the end marker at ${end}`, {
        cursor,
        end,
      })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('luther-galatians-ccel', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------ Commentary on Romans (CCEL) */

/**
 * CCEL's Owen edition prints the work in two parts inside one volume. Part 1 is
 * the commentary: the title page, the translator's preface, `THE ARGUMENT`,
 * the epistle's half-title, then `CHAPTER 1`-`CHAPTER 16`. Part 2 is Calvin's
 * own version of the epistle, introduced by the printed heading `A TRANSLATION
 * OF` / `CALVIN'S VERSION OF` / `THE EPISTLE TO THE ROMANS.` and then its own
 * `CHAPTER 1`-`CHAPTER 16`. The printed headings are the split, so the rows use
 * book 1 for the commentary and book 2 for the version; each book keeps the
 * printed chapter numerals. The volume's `Indexes` apparatus is not part of the
 * work.
 */
const calvinRomans: SectionExtractor = {
  sliceTitle: 'Commentary on Romans',
  authorEvidence: 'John Calvin',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^COMMENTARIES ON THE$/)
    if (titleLine < 0) fail('calvin-romans', 'the "COMMENTARIES ON THE" title page was not found')
    if (titleLine !== 0) {
      fail('calvin-romans', `the title page starts at line ${titleLine}, not at the download's first line`, { titleLine })
    }
    const romansLine = firstIndex(lines, /^THE ROMANS$/, titleLine)
    if (romansLine < 0 || romansLine - titleLine > 8) {
      fail('calvin-romans', 'the title page does not read through "THE ROMANS"', { titleLine, romansLine })
    }
    const authorLine = firstIndex(lines, /^BY JOHN CALVIN$/, romansLine)
    if (authorLine < 0 || authorLine - romansLine > 8) {
      fail('calvin-romans', 'the title page does not name "BY JOHN CALVIN"', { romansLine, authorLine })
    }

    let end = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        if (end >= 0) fail('calvin-romans', 'the "Indexes" end marker appears twice')
        end = i
      }
    }
    if (end < 0) fail('calvin-romans', 'the "Indexes" end marker was not found')

    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = authorLine; i < end; i++) {
      const match = /^CHAPTER (\d+)(?: \[\d+\])?$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: Number(match[1]) })
    }
    if (chapters.length !== 32) {
      fail('calvin-romans', `expected 32 chapter headings (two 1-16 sequences), found ${chapters.length}`, {
        chapters: chapters.length,
      })
    }
    const commentaryChapters = chapters.slice(0, 16)
    const versionChapters = chapters.slice(16)
    assertConsecutive('calvin-romans', 'commentary chapter headings', commentaryChapters.map((entry) => entry.chapter))
    assertConsecutive('calvin-romans', 'version chapter headings', versionChapters.map((entry) => entry.chapter))

    const versionTitle = firstIndex(lines, /^A TRANSLATION OF$/, commentaryChapters[15].line)
    if (versionTitle < 0) fail('calvin-romans', 'the "A TRANSLATION OF" heading was not found after the commentary')
    const versionOwner = firstIndex(lines, /^CALVIN'S VERSION OF$/, versionTitle)
    const versionEpistle = firstIndex(lines, /^THE EPISTLE TO THE ROMANS\.$/, versionOwner)
    if (
      versionOwner < 0 ||
      versionEpistle < 0 ||
      versionOwner - versionTitle > 4 ||
      versionEpistle - versionOwner > 4
    ) {
      fail('calvin-romans', 'the translation title block does not read as printed', {
        versionTitle,
        versionOwner,
        versionEpistle,
      })
    }
    if (versionTitle <= commentaryChapters[15].line || versionTitle >= versionChapters[0].line) {
      fail('calvin-romans', 'the translation title is not between the two chapter sequences', {
        lastCommentaryChapter: commentaryChapters[15].line,
        versionTitle,
        firstVersionChapter: versionChapters[0].line,
      })
    }

    // The commentary prints its own half-title before chapter 1; it is genuine
    // text and stays in the opening row rather than being dropped.
    const halfTitle = firstIndex(lines, /^EPISTLE OF ST\. PAUL TO THE ROMANS\.$/, authorLine)
    if (halfTitle < 0 || halfTitle >= commentaryChapters[0].line) {
      fail('calvin-romans', 'the commentary half-title was not found before chapter 1', { halfTitle })
    }

    // The title page is the opening row's heading; everything after it
    // (translator's preface, THE ARGUMENT, the half-title) is its body.
    const openingHeading = lines
      .slice(titleLine, authorLine)
      .map((line) => line.text)
      .filter((line) => line.length > 0 && !RULE_LINE.test(line))
      .join(' ')
    if (!/^COMMENTARIES ON THE EPISTLE OF PAUL THE APOSTLE TO THE ROMANS$/.test(openingHeading)) {
      fail('calvin-romans', `the title page does not read back as printed: "${openingHeading}"`)
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = 0
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) {
          fail('calvin-romans', `${label} overlaps another row at line ${i}`, { label, line: i })
        }
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('calvin-romans', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('calvin-romans', `book ${bookNumber} chapter ${chapterNumber} has no body text`, { heading })
      }
      expectFrom(fromLine, `book ${bookNumber} chapter ${chapterNumber}`)
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:${bookNumber} chapter:${chapterNumber}` : `book:${bookNumber}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    const firstCommentaryChapter = commentaryChapters[0].line
    push(1, 0, openingHeading, cleanRange(text, lines, authorLine, firstCommentaryChapter), 0, firstCommentaryChapter)

    for (let c = 0; c < commentaryChapters.length; c++) {
      const chapter = commentaryChapters[c]
      const boundary = c + 1 < commentaryChapters.length ? commentaryChapters[c + 1].line : versionTitle
      const block = headingBlock(lines, chapter.line)
      if (!new RegExp(`^CHAPTER ${chapter.chapter}(?: \\[\\d+\\])?$`).test(block.heading)) {
        fail('calvin-romans', `commentary chapter ${chapter.chapter} heading does not read back as printed`, {
          found: block.heading,
        })
      }
      push(1, chapter.chapter, block.heading, cleanRange(text, lines, block.after, boundary), chapter.line, boundary)
    }

    // The second part's title is split across three printed lines. The first
    // two become the row heading and the third its body, so the row stores the
    // title exactly once and the page reads it as one title.
    const versionHeading = [lines[versionTitle].text, lines[versionOwner].text].join(' ')
    const firstVersionChapter = versionChapters[0].line
    push(2, 0, versionHeading, cleanRange(text, lines, versionEpistle, firstVersionChapter), versionTitle, firstVersionChapter)

    for (let c = 0; c < versionChapters.length; c++) {
      const chapter = versionChapters[c]
      const boundary = c + 1 < versionChapters.length ? versionChapters[c + 1].line : end
      const block = headingBlock(lines, chapter.line)
      if (!new RegExp(`^CHAPTER ${chapter.chapter}(?: \\[\\d+\\])?$`).test(block.heading)) {
        fail('calvin-romans', `version chapter ${chapter.chapter} heading does not read back as printed`, {
          found: block.heading,
        })
      }
      push(2, chapter.chapter, block.heading, cleanRange(text, lines, block.after, boundary), chapter.line, boundary)
    }

    if (cursor !== end) {
      fail('calvin-romans', `the last row ends at line ${cursor}, expected the end marker at ${end}`, { cursor, end })
    }
    for (let i = 0; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('calvin-romans', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------- Calvin Translation Society commentaries (King, Pringle) */

interface CalvinCtsCommentarySpec {
  extractor: SectionExtractorId
  /** The work title as the catalog and the title page name it. */
  sliceTitle: string
  /**
   * The last line of the title block, mapped to the line its heading ends on.
   * Genesis: `GENESIS`; John: `GOSPEL ACCORDING TO JOHN`.
   */
  titleAnchor: RegExp
  /** The translator line the title page prints, exactly as set. */
  translatorLine: RegExp
  /** The chapter numeral the volume's first heading prints. */
  chapterStart: number
  /** Printed chapter headings in this volume, asserted exactly. */
  chapterCount: number
  /** The word the title page prints after `VOLUME`. */
  volumeWord: 'FIRST' | 'SECOND'
  /**
   * Volume I begins with the work's own title page and translator's preface, so
   * those lines become the work's one chapter-0 row. Volume II begins at its
   * first chapter after the volume title page, and that front matter is claimed
   * by that chapter because a chapter-0 row already exists for the work.
   */
  hasOpening: boolean
}

/**
 * The Calvin Translation Society's commentaries, as CCEL publishes them.
 *
 * Two works share this factory because their volumes print the same shape:
 *
 * - *Commentary on Genesis*, trans. John King (Edinburgh, 1847; CCEL prints
 *   `calcom01` and `calcom02`; its header states "Print Basis: Baker, 1996", a
 *   photographic reprint of that translation).
 *   Volume I prints `COMMENTARIES` / `ON` / `THE FIRST BOOK OF MOSES` /
 *   `CALLED` / `GENESIS` / `BY JOHN CALVIN` / translator block / `VOLUME
 *   FIRST`, the translator's preface, then 23 chapter headings (`Chapter 1`,
 *   `CHAPTER 2.` ... `CHAPTER 23.`) and `Indexes`. Volume II is the same title
 *   block with `VOLUME SECOND`, then chapters 24-50 (27 headings; chapter 33
 *   is set `chapter 33.` and chapter 35 `CHAPTER 35`), then `Indexes`.
 *
 * - *Commentary on the Gospel According to John*, trans. William Pringle
 *   (Edinburgh, 1847; CCEL `calcom34` and `calcom35`). The title block reads
 *   `COMMENTARY` / `ON THE` / `GOSPEL ACCORDING TO JOHN` / `BY JOHN CALVIN` /
 *   `A NEW TRANSLATION, FROM THE ORIGINAL LATIN,` / `BY THE REV. WILLIAM
 *   PRINGLE` / `VOLUME FIRST|SECOND`. Volume I prints chapters 1-11 and Volume
 *   II chapters 12-21 (chapter 15 is set `Chapter 15`), so the numbers continue
 *   across the seam exactly as Genesis's do.
 *
 * The heading case and terminal period vary between chapter labels, so the
 * pattern is case-insensitive and the period optional; the ordinal is read back
 * and must be consecutive. A missing or duplicated label is a failed slice.
 * Each chapter's printed notes follow its body and before the next heading, so
 * they stay in that chapter's row, exactly as the volume sets them.
 */
function calvinCtsCommentaryVolume(spec: CalvinCtsCommentarySpec): SectionExtractor {
  return {
    sliceTitle: spec.sliceTitle,
    authorEvidence: 'John Calvin',
    extract(text) {
      const lines = toLines(text)

      let end = -1
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].text === 'Indexes') {
          if (end >= 0) fail(spec.extractor, 'the "Indexes" end marker appears twice')
          end = i
        }
      }
      if (end < 0) fail(spec.extractor, 'the "Indexes" end marker was not found')

      // The title page is the provenance check. The download is two volumes of
      // one work; a file that does not read through these lines is not this
      // volume, and the import must fail rather than store a different book.
      const titleFirst = firstIndex(lines, /^COMMENTAR(?:Y|IES)$/, 0)
      if (titleFirst < 0 || titleFirst > 5) {
        fail(spec.extractor, `the "COMMENTARY"/"COMMENTARIES" title line is at ${titleFirst}, expected within the first six lines`, {
          titleFirst,
        })
      }
      const titleAnchor = firstIndex(lines, spec.titleAnchor, titleFirst)
      if (titleAnchor < 0 || titleAnchor - titleFirst > 8) {
        fail(spec.extractor, `the title page does not read through ${spec.titleAnchor}`, { titleFirst, titleAnchor })
      }
      const byCalvin = firstIndex(lines, /^BY JOHN CALVIN$/, titleAnchor)
      if (byCalvin < 0 || byCalvin - titleAnchor > 6) {
        fail(spec.extractor, 'the title page does not name "BY JOHN CALVIN"', { titleAnchor, byCalvin })
      }
      const translatorLine = firstIndex(lines, spec.translatorLine, byCalvin)
      if (translatorLine < 0 || translatorLine - byCalvin > 20) {
        fail(spec.extractor, `the title page does not name the translator ${spec.translatorLine}`, { byCalvin, translatorLine })
      }
      const volumeLine = firstIndex(lines, new RegExp(`^VOLUME ${spec.volumeWord}$`), translatorLine)
      if (volumeLine < 0 || volumeLine - translatorLine > 12) {
        fail(spec.extractor, `the title page does not print "VOLUME ${spec.volumeWord}"`, { translatorLine, volumeLine })
      }

      // `Chapter 1`, `CHAPTER 2.`, `chapter 33.` and `CHAPTER 35` all occur.
      const chapterPattern = /^CHAPTER (\d+)\.?$/i
      const chapters: Array<{ line: number; chapter: number }> = []
      for (let i = 0; i < end; i++) {
        const match = chapterPattern.exec(lines[i].text)
        if (match) chapters.push({ line: i, chapter: Number(match[1]) })
      }
      if (chapters.length !== spec.chapterCount) {
        fail(spec.extractor, `expected ${spec.chapterCount} chapter headings, found ${chapters.length}`, {
          expected: spec.chapterCount,
          found: chapters.length,
        })
      }
      for (let c = 0; c < chapters.length; c++) {
        const expected = spec.chapterStart + c
        if (chapters[c].chapter !== expected) {
          fail(spec.extractor, `chapter headings are not consecutive: expected ${expected}, found ${chapters[c].chapter}`, {
            expected,
            found: chapters[c].chapter,
          })
        }
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(end)
      let cursor = 0
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          covered[i] = 1
        }
      }
      const expectFrom = (fromLine: number, label: string): void => {
        if (fromLine !== cursor) {
          fail(spec.extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
        }
      }
      const push = (
        chapterNumber: number,
        heading: string,
        body: string,
        fromLine: number,
        toLine: number,
      ): void => {
        if (body.length === 0) {
          fail(spec.extractor, `chapter ${chapterNumber} has no body text`, { heading })
        }
        const span = contentSpan(lines, fromLine, toLine)
        sections.push({
          bookNumber: 1,
          chapterNumber,
          sectionNumber: 0,
          structure: chapterNumber > 0 ? `book:1 chapter:${chapterNumber}` : 'book:1',
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(fromLine, toLine, `1/${chapterNumber}`)
        cursor = toLine
      }

      const firstChapter = chapters[0].line
      if (spec.hasOpening) {
        const titleHeading = lines
          .slice(titleFirst, titleAnchor + 1)
          .map((line) => line.text)
          .filter((line) => line.length > 0)
          .join(' ')
        push(0, titleHeading, cleanRange(text, lines, titleAnchor + 1, firstChapter), 0, firstChapter)
      }

      for (let c = 0; c < chapters.length; c++) {
        const chapter = chapters[c]
        const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
        const claimFrom = c === 0 && !spec.hasOpening ? 0 : chapter.line
        expectFrom(claimFrom, `chapter ${chapter.chapter}`)
        const block = headingBlock(lines, chapter.line)
        const prefix =
          claimFrom < chapter.line ? cleanRange(text, lines, claimFrom, chapter.line) : ''
        const body = [prefix, cleanRange(text, lines, block.after, boundary)]
          .filter((piece) => piece.length > 0)
          .join('\n\n')
        push(chapter.chapter, block.heading, body, claimFrom, boundary)
      }

      if (cursor !== end) {
        fail(spec.extractor, `the last row ends at line ${cursor}, expected the end marker at ${end}`, { cursor, end })
      }
      for (let i = 0; i < end; i++) {
        if (covered[i]) continue
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

const calvinGenesis = calvinCtsCommentaryVolume({
  extractor: 'calvin-genesis',
  sliceTitle: 'Commentary on Genesis',
  titleAnchor: /^GENESIS$/,
  translatorLine: /^BY THE REV\. JOHN KING, M\.A\.,?$/,
  chapterStart: 1,
  chapterCount: 23,
  volumeWord: 'FIRST',
  hasOpening: true,
})

const calvinGenesisVolumeTwo = calvinCtsCommentaryVolume({
  extractor: 'calvin-genesis-vol2',
  sliceTitle: 'Commentary on Genesis',
  titleAnchor: /^GENESIS$/,
  translatorLine: /^BY THE REV\. JOHN KING, M\.A\.,?$/,
  chapterStart: 24,
  chapterCount: 27,
  volumeWord: 'SECOND',
  hasOpening: false,
})

const calvinJohn = calvinCtsCommentaryVolume({
  extractor: 'calvin-john',
  sliceTitle: 'Commentary on the Gospel According to John',
  titleAnchor: /^GOSPEL ACCORDING TO JOHN$/,
  translatorLine: /^BY THE REV\. WILLIAM PRINGLE$/,
  chapterStart: 1,
  chapterCount: 11,
  volumeWord: 'FIRST',
  hasOpening: true,
})

const calvinJohnVolumeTwo = calvinCtsCommentaryVolume({
  extractor: 'calvin-john-vol2',
  sliceTitle: 'Commentary on the Gospel According to John',
  titleAnchor: /^GOSPEL ACCORDING TO JOHN$/,
  translatorLine: /^BY THE REV\. WILLIAM PRINGLE$/,
  chapterStart: 12,
  chapterCount: 10,
  volumeWord: 'SECOND',
  hasOpening: false,
})

/* --------------- Calvin, Commentary on the Book of Psalms (Anderson) */

interface CalvinPsalmsVolumeSpec {
  extractor: SectionExtractorId
  /** The word the title page prints after `VOLUME`. */
  volumeWord: 'FIRST' | 'SECOND' | 'THIRD' | 'FOURTH' | 'FIFTH'
  /**
   * The printed volume this download is. The five volumes are the five books
   * of the reader hierarchy; no volume invents a book boundary the edition
   * does not print, and the Psalm numbers continue across the seams (1-35,
   * 36-66, 67-92, 93-119, 120-150).
   */
  volumeNumber: 1 | 2 | 3 | 4 | 5
  /** The first Psalm heading this volume prints. */
  psalmStart: number
  /** Printed Psalm headings in this volume, asserted exactly. */
  psalmCount: number
  /**
   * Volumes I-IV print `Indexes` after the last Psalm. Volume V is followed in
   * the same download by a metrical paraphrase of the whole Psalter ("A NEW
   * TRANSLATION OF THE BOOK OF PSALMS"), which is a different work, so that
   * volume's commentary ends where the paraphrase begins.
   */
  end: { anchor: RegExp; evidence: RegExp }
}

/**
 * Calvin's *Commentary on the Book of Psalms*, trans. James Anderson
 * (Edinburgh: Calvin Translation Society, 1845-49), as CCEL publishes it.
 *
 * The edition is printed in five volumes, so the reader hierarchy is five
 * books rather than one book of 150 chapters: `book_number` is the volume and
 * `chapter_number` is the Psalm, exactly the ordinals the source prints. The
 * five downloads are `calcom08`-`calcom12`; the Psalm numbers continue across
 * the volume seams (I: 1-35, II: 36-66, III: 67-92, IV: 93-119, V: 120-150),
 * which the consecutive-number gate proves.
 *
 * Every volume prints its own title page (`COMMENTARY` / `ON` / `THE BOOK OF
 * PSALMS` / `BY JOHN CALVIN` / the Anderson translation block / `VOLUME
 * FIRST`...), so every volume opens with a chapter-0 row holding that title
 * page. Volume I's opening also holds the `INTRODUCTORY NOTICE` and Volume V's
 * holds the `TRANSLATOR'S PREFACE`, because those are printed before the first
 * Psalm heading and belong to no Psalm.
 *
 * Psalm headings vary in case and terminal punctuation in the real downloads
 * (`PSALMS 1-5.` group headings are not Psalm ordinals; `PSALM 120.`,
 * `PSALM 71 [100]` and `Psalm 36` are), so only an individual `PSALM <n>` line
 * is a chapter heading, the ordinal is read back, and a missing or duplicated
 * heading fails the slice. Group headings and every other printed line stay in
 * the row of the Psalm that follows them, so no text is dropped.
 */
function calvinPsalmsVolume(spec: CalvinPsalmsVolumeSpec): SectionExtractor {
  return {
    sliceTitle: 'Commentary on the Book of Psalms',
    authorEvidence: 'John Calvin',
    extract(text) {
      const lines = toLines(text)

      let end = -1
      for (let i = 0; i < lines.length; i++) {
        if (!spec.end.anchor.test(lines[i].text)) continue
        if (end >= 0) fail(spec.extractor, 'the end-of-commentary marker appears twice')
        end = i
      }
      if (end < 0) fail(spec.extractor, `the end-of-commentary marker ${spec.end.anchor} was not found`)
      const evidence = firstIndex(lines, spec.end.evidence, end + 1)
      if (evidence < 0 || evidence - end > 3) {
        fail(spec.extractor, `the end-of-commentary marker is not followed by ${spec.end.evidence}`, { end, evidence })
      }

      // The title page is the provenance check: a download that does not read
      // through the work's title page, Calvin's name and Anderson's name is not
      // this volume, and must fail rather than be stored as a different book.
      const titleFirst = firstIndex(lines, /^COMMENTAR(?:Y|IES)$/, 0)
      if (titleFirst < 0 || titleFirst > 5) {
        fail(spec.extractor, `the "COMMENTARY" title line is at ${titleFirst}, expected within the first six lines`, {
          titleFirst,
        })
      }
      const onLine = firstIndex(lines, /^ON$/, titleFirst)
      if (onLine < 0 || onLine - titleFirst > 3) {
        fail(spec.extractor, 'the title page does not read "COMMENTARY" / "ON"', { titleFirst, onLine })
      }
      const bookLine = firstIndex(lines, /^THE BOOK OF PSALMS$/, onLine)
      if (bookLine < 0 || bookLine - onLine > 3) {
        fail(spec.extractor, 'the title page does not read "ON" / "THE BOOK OF PSALMS"', { onLine, bookLine })
      }
      const byCalvin = firstIndex(lines, /^BY JOHN CALVIN$/, bookLine)
      if (byCalvin < 0 || byCalvin - bookLine > 4) {
        fail(spec.extractor, 'the title page does not name "BY JOHN CALVIN"', { bookLine, byCalvin })
      }
      const latinLine = firstIndex(lines, /^TRANSLATED FROM THE ORIGINAL LATIN, AND COLLATED$/, byCalvin)
      if (latinLine < 0 || latinLine - byCalvin > 6) {
        fail(spec.extractor, 'the title page does not print the Anderson translation line', { byCalvin, latinLine })
      }
      const translatorLine = firstIndex(lines, /^BY THE REV\. JAMES ANDERSON$/, latinLine)
      if (translatorLine < 0 || translatorLine - latinLine > 6) {
        fail(spec.extractor, 'the title page does not name "BY THE REV. JAMES ANDERSON"', { latinLine, translatorLine })
      }
      const volumeLine = firstIndex(lines, new RegExp(`^VOLUME ${spec.volumeWord}$`), translatorLine)
      if (volumeLine < 0 || volumeLine - translatorLine > 8) {
        fail(spec.extractor, `the title page does not print "VOLUME ${spec.volumeWord}"`, { translatorLine, volumeLine })
      }

      // `PSALM 120.`, `Psalm 36`, `PSALM 71 [100]`; a group heading such as
      // `PSALMS 120-124.` is not an ordinal and is left to the next row.
      const psalmPattern = /^PSALM (\d+)(?: \[\d+\])?\.?$/i
      const psalms: Array<{ line: number; psalm: number }> = []
      for (let i = 0; i < end; i++) {
        const match = psalmPattern.exec(lines[i].text)
        if (match) psalms.push({ line: i, psalm: Number(match[1]) })
      }
      if (psalms.length !== spec.psalmCount) {
        fail(spec.extractor, `expected ${spec.psalmCount} Psalm headings, found ${psalms.length}`, {
          expected: spec.psalmCount,
          found: psalms.length,
        })
      }
      for (let p = 0; p < psalms.length; p++) {
        const expected = spec.psalmStart + p
        if (psalms[p].psalm !== expected) {
          fail(spec.extractor, `Psalm headings are not consecutive: expected ${expected}, found ${psalms[p].psalm}`, {
            expected,
            found: psalms[p].psalm,
          })
        }
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(end)
      let cursor = 0
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          covered[i] = 1
        }
      }
      const expectFrom = (fromLine: number, label: string): void => {
        if (fromLine !== cursor) {
          fail(spec.extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
        }
      }
      const push = (psalmNumber: number, heading: string, body: string, fromLine: number, toLine: number): void => {
        if (body.length === 0) {
          fail(spec.extractor, `Psalm ${psalmNumber} has no body text`, { heading })
        }
        const span = contentSpan(lines, fromLine, toLine)
        sections.push({
          bookNumber: spec.volumeNumber,
          chapterNumber: psalmNumber,
          sectionNumber: 0,
          structure: psalmNumber > 0 ? `volume:${spec.volumeNumber} psalm:${psalmNumber}` : `volume:${spec.volumeNumber}`,
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(fromLine, toLine, `${spec.volumeNumber}/${psalmNumber}`)
        cursor = toLine
      }

      // The title page (and, on Volume V, the translator's preface) is the one
      // chapter-0 row. Its heading is the work title the title page prints.
      const titleHeading = lines
        .slice(titleFirst, bookLine + 1)
        .map((line) => line.text)
        .filter((line) => line.length > 0)
        .join(' ')
      push(0, titleHeading, cleanRange(text, lines, bookLine + 1, psalms[0].line), 0, psalms[0].line)

      for (let p = 0; p < psalms.length; p++) {
        const psalm = psalms[p]
        const boundary = p + 1 < psalms.length ? psalms[p + 1].line : end
        expectFrom(psalm.line, `Psalm ${psalm.psalm}`)
        const block = headingBlock(lines, psalm.line)
        const body = cleanRange(text, lines, block.after, boundary)
        push(psalm.psalm, block.heading, body, psalm.line, boundary)
      }

      if (cursor !== end) {
        fail(spec.extractor, `the last row ends at line ${cursor}, expected the end marker at ${end}`, { cursor, end })
      }
      for (let i = 0; i < end; i++) {
        if (covered[i]) continue
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

const calvinPsalms = calvinPsalmsVolume({
  extractor: 'calvin-psalms',
  volumeWord: 'FIRST',
  volumeNumber: 1,
  psalmStart: 1,
  psalmCount: 35,
  end: { anchor: /^Indexes$/, evidence: /^INDEX OF SCRIPTURE REFERENCES$/i },
})

const calvinPsalmsVolumeTwo = calvinPsalmsVolume({
  extractor: 'calvin-psalms-vol2',
  volumeWord: 'SECOND',
  volumeNumber: 2,
  psalmStart: 36,
  psalmCount: 31,
  end: { anchor: /^Indexes$/, evidence: /^INDEX OF SCRIPTURE REFERENCES$/i },
})

const calvinPsalmsVolumeThree = calvinPsalmsVolume({
  extractor: 'calvin-psalms-vol3',
  volumeWord: 'THIRD',
  volumeNumber: 3,
  psalmStart: 67,
  psalmCount: 26,
  end: { anchor: /^Indexes$/, evidence: /^INDEX OF SCRIPTURE REFERENCES$/i },
})

const calvinPsalmsVolumeFour = calvinPsalmsVolume({
  extractor: 'calvin-psalms-vol4',
  volumeWord: 'FOURTH',
  volumeNumber: 4,
  psalmStart: 93,
  psalmCount: 27,
  end: { anchor: /^Indexes$/, evidence: /^INDEX OF SCRIPTURE REFERENCES$/i },
})

const calvinPsalmsVolumeFive = calvinPsalmsVolume({
  extractor: 'calvin-psalms-vol5',
  volumeWord: 'FIFTH',
  volumeNumber: 5,
  psalmStart: 120,
  psalmCount: 31,
  end: { anchor: /^A NEW TRANSLATION OF$/, evidence: /^THE BOOK OF PSALMS\.?$/ },
})

/* --------------- Edwards, A Treatise Concerning Religious Affections */

/**
 * *A Treatise Concerning Religious Affections* (1746), as CCEL publishes it.
 *
 * The work is printed `IN THREE PARTS`. Part I has no subdivisions; Parts II
 * and III each print twelve numbered signs (`I.`–`XII.`), set off from the
 * preceding text by a horizontal rule. The parts are the books and the signs
 * are the chapters; Part I has no chapter ordinal, so its text is stored as
 * Book 1's chapter-0 row together with the work's printed title page and
 * `INTRODUCTION.` — this is the same chapter-0 shape the other works without a
 * printed first chapter use.
 *
 * The rule line is what distinguishes a sign heading from a run-in enumeration
 * (`I. I would mention some things…` in Part II's introduction is not a sign),
 * so only a Roman numeral immediately preceded by a rule is a chapter. The
 * work ends at the auto-generated `Indexes` apparatus.
 */
const edwardsReligiousAffections: SectionExtractor = {
  sliceTitle: 'Religious Affections',
  authorEvidence: 'Jonathan Edwards',
  extract(text) {
    const lines = toLines(text)

    const titleFirst = firstIndex(lines, /^A TREATISE$/, 0)
    if (titleFirst < 0 || titleFirst > 10) {
      fail('edwards-affections', `the "A TREATISE" title line is at ${titleFirst}, expected within the first eleven lines`, {
        titleFirst,
      })
    }
    const titleLines = [
      /^CONCERNING$/,
      /^RELIGIOUS AFFECTIONS\.$/,
      /^IN THREE PARTS\.$/,
      /^BY$/,
      /^JONATHAN EDWARDS$/,
    ]
    let titleCursor = titleFirst
    for (const pattern of titleLines) {
      const found = firstIndex(lines, pattern, titleCursor + 1)
      if (found < 0 || found - titleCursor > 3) {
        fail('edwards-affections', `the title page does not read through ${pattern}`, { titleCursor, found })
      }
      titleCursor = found
    }
    const introduction = firstIndex(lines, /^INTRODUCTION\.$/, titleCursor + 1)
    if (introduction < 0 || introduction - titleCursor > 4) {
      fail('edwards-affections', 'the title page is not followed by "INTRODUCTION."', { titleCursor, introduction })
    }

    const partLines: number[] = []
    for (let i = introduction + 1; i < lines.length; i++) {
      if (/^PART (?:1|II|III)\.$/.test(lines[i].text)) partLines.push(i)
    }
    if (partLines.length !== 3) {
      fail('edwards-affections', `expected 3 Part headings, found ${partLines.length}`, { found: partLines.length })
    }

    let end = -1
    for (let i = partLines[2] + 1; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        end = i
        break
      }
    }
    if (end < 0) fail('edwards-affections', 'the "Indexes" end marker was not found')

    // A sign heading is a Roman numeral preceded by the horizontal rule the
    // edition prints between sections; the introduction's `I.`/`II.` run-ins
    // are not preceded by one.
    const sectionPattern = /^([IVX]+)\. \S/
    const sectionAt = (from: number, to: number): Array<{ line: number; chapter: number }> => {
      const found: Array<{ line: number; chapter: number }> = []
      for (let i = from; i < to; i++) {
        const match = sectionPattern.exec(lines[i].text)
        if (!match) continue
        let previous = i - 1
        while (previous >= from && lines[previous].text.length === 0) previous -= 1
        if (previous < from || !RULE_LINE.test(lines[previous].text)) continue
        let chapter: number
        try {
          chapter = romanToInt(match[1])
        } catch {
          fail('edwards-affections', `section heading is not a roman numeral: ${lines[i].text.slice(0, 80)}`, { line: i })
        }
        found.push({ line: i, chapter })
      }
      return found
    }

    const partTwoSections = sectionAt(partLines[1], partLines[2])
    const partThreeSections = sectionAt(partLines[2], end)
    for (const [label, sections] of [
      ['Part II', partTwoSections],
      ['Part III', partThreeSections],
    ] as const) {
      if (sections.length !== 12) {
        fail('edwards-affections', `${label} should print 12 numbered signs, found ${sections.length}`, {
          found: sections.length,
        })
      }
      for (let s = 0; s < sections.length; s++) {
        if (sections[s].chapter !== s + 1) {
          fail('edwards-affections', `${label} signs are not consecutive: expected ${s + 1}, found ${sections[s].chapter}`, {
            expected: s + 1,
            found: sections[s].chapter,
          })
        }
      }
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = titleFirst
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('edwards-affections', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('edwards-affections', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('edwards-affections', `Book ${bookNumber}, chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `part:${bookNumber} section:${chapterNumber}` : `part:${bookNumber}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    // Book 1: the title page and Introduction are printed before Part 1, and
    // Part I prints no chapter ordinal, so all of it is the one chapter-0 row.
    const workTitle = lines
      .slice(titleFirst, titleCursor + 1)
      .map((line) => line.text)
      .filter((line) => line.length > 0)
      .join(' ')
    push(1, 0, workTitle, cleanRange(text, lines, titleCursor + 1, partLines[1]), titleFirst, partLines[1])

    // Books 2 and 3: the Part heading and its unnumbered introduction are the
    // chapter-0 row; the twelve signs are chapters 1-12.
    for (const [bookNumber, partLine, firstSection, partSections] of [
      [2, partLines[1], partTwoSections[0].line, partTwoSections],
      [3, partLines[2], partThreeSections[0].line, partThreeSections],
    ] as const) {
      expectFrom(partLine, `Part ${bookNumber}`)
      const partBlock = headingBlock(lines, partLine)
      push(
        bookNumber,
        0,
        partBlock.heading,
        cleanRange(text, lines, partBlock.after, firstSection),
        partLine,
        firstSection,
      )
      const partEnd = bookNumber === 2 ? partLines[2] : end
      for (let s = 0; s < partSections.length; s++) {
        const section = partSections[s]
        const boundary = s + 1 < partSections.length ? partSections[s + 1].line : partEnd
        expectFrom(section.line, `Part ${bookNumber} section ${section.chapter}`)
        const block = headingBlock(lines, section.line)
        push(
          bookNumber,
          section.chapter,
          block.heading,
          cleanRange(text, lines, block.after, boundary),
          section.line,
          boundary,
        )
      }
    }

    if (cursor !== end) {
      fail('edwards-affections', `the last row ends at line ${cursor}, expected "Indexes" at ${end}`, { cursor, end })
    }
    for (let i = titleFirst; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('edwards-affections', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------- Owen, The Death of Death in the Death of Christ */

/**
 * *The Death of Death in the Death of Christ* (1647), as CCEL publishes the
 * Banner of Truth 1967 edition.
 *
 * The treatise is printed `In four parts`; each part opens with a centred
 * `Book I.`–`Book IV.` heading and prints chapters as flush-left
 * `Chapter I.`–`Chapter VIII.` headings, restarting at `Chapter I.` in every
 * book. The measured chapter runs are 8, 5, 11 and 7. The front matter — the
 * Latin/English title page, the dedication to the Earl of Warwick, the preface
 * and the printed `Analysis.` — is stored as Book 1's chapter-0 row, because
 * the source prints no chapter number before `Book I.`. The work ends at the
 * auto-generated `Indexes` apparatus.
 *
 * The `Analysis.` summarises each chapter with run-in text (`Chapter I. treats
 * in general…`), which is why a chapter heading is only an exact
 * `Chapter <roman>.` line and not a line beginning with one.
 */
const owenDeathOfDeath: SectionExtractor = {
  sliceTitle: 'The Death of Death in the Death of Christ',
  authorEvidence: 'John Owen',
  extract(text) {
    const lines = toLines(text)

    const titleFirst = firstIndex(lines, /^Salus electorum, sanguis Jesu;$/, 0)
    if (titleFirst < 0 || titleFirst > 6) {
      fail('owen-death-of-death', `the "Salus electorum" title line is at ${titleFirst}, expected within the first seven lines`, {
        titleFirst,
      })
    }
    const orLine = firstIndex(lines, /^or,$/, titleFirst + 1)
    if (orLine < 0 || orLine - titleFirst > 2) {
      fail('owen-death-of-death', 'the title page does not print "or,"', { titleFirst, orLine })
    }
    const englishTitle = firstIndex(lines, /^the death of death in the death of Christ:$/, orLine + 1)
    if (englishTitle < 0 || englishTitle - orLine > 2) {
      fail('owen-death-of-death', 'the title page does not print the English title', { orLine, englishTitle })
    }
    const fourParts = firstIndex(lines, /^In four parts\.$/, englishTitle + 1)
    if (fourParts < 0 || fourParts - englishTitle > 45) {
      fail('owen-death-of-death', 'the title page does not print "In four parts."', { englishTitle, fourParts })
    }

    const bookPattern = /^Book (I|II|III|IV)\.$/
    const bookLines: number[] = []
    for (let i = fourParts + 1; i < lines.length; i++) {
      if (bookPattern.test(lines[i].text)) bookLines.push(i)
    }
    if (bookLines.length !== 4) {
      fail('owen-death-of-death', `expected 4 Book headings, found ${bookLines.length}`, { found: bookLines.length })
    }

    let end = -1
    for (let i = bookLines[3] + 1; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        end = i
        break
      }
    }
    if (end < 0) fail('owen-death-of-death', 'the "Indexes" end marker was not found')

    const chapterPattern = /^Chapter ([IVXLC]+)\.$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleFirst + 1; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('owen-death-of-death', `chapter heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }

    const expectedCounts = [8, 5, 11, 7]
    const bookOfChapter = (line: number): number => {
      if (line < bookLines[1]) return 1
      if (line < bookLines[2]) return 2
      if (line < bookLines[3]) return 3
      return 4
    }
    const counts = [0, 0, 0, 0]
    for (const chapter of chapters) counts[bookOfChapter(chapter.line) - 1] += 1
    if (counts.join(',') !== expectedCounts.join(',')) {
      fail('owen-death-of-death', `chapter counts are ${counts.join('/')}, expected ${expectedCounts.join('/')}`, {
        counts,
      })
    }
    for (let c = 0; c < chapters.length; c++) {
      const bookNumber = bookOfChapter(chapters[c].line)
      const expected =
        c === 0 || bookOfChapter(chapters[c - 1].line) !== bookNumber ? 1 : chapters[c - 1].chapter + 1
      if (chapters[c].chapter !== expected) {
        fail('owen-death-of-death', `chapter headings are not consecutive: expected ${expected}, found ${chapters[c].chapter}`, {
          expected,
          found: chapters[c].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = titleFirst
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('owen-death-of-death', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('owen-death-of-death', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('owen-death-of-death', `Book ${bookNumber}, chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:${bookNumber} chapter:${chapterNumber}` : `book:${bookNumber}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    const titleHeading = lines
      .slice(titleFirst, englishTitle + 1)
      .map((line) => line.text)
      .filter((line) => line.length > 0)
      .join(' ')
    push(1, 0, titleHeading, cleanRange(text, lines, englishTitle + 1, bookLines[0]), titleFirst, bookLines[0])

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const bookNumber = bookOfChapter(chapter.line)
      const bookEnd = bookNumber < 4 ? bookLines[bookNumber] : end
      const nextChapterLine = c + 1 < chapters.length ? chapters[c + 1].line : end
      const boundary = Math.min(nextChapterLine, bookEnd)
      const firstOfBook = c === 0 || bookOfChapter(chapters[c - 1].line) !== bookNumber
      const claimFrom = firstOfBook ? bookLines[bookNumber - 1] : chapter.line
      expectFrom(claimFrom, `Book ${bookNumber}, chapter ${chapter.chapter}`)
      const block = headingBlock(lines, chapter.line)
      const prefix = claimFrom < chapter.line ? cleanRange(text, lines, claimFrom, chapter.line) : ''
      const body = [prefix, cleanRange(text, lines, block.after, boundary)]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      push(bookNumber, chapter.chapter, block.heading, body, claimFrom, boundary)
    }

    if (cursor !== end) {
      fail('owen-death-of-death', `the last row ends at line ${cursor}, expected "Indexes" at ${end}`, { cursor, end })
    }
    for (let i = titleFirst; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('owen-death-of-death', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/**
 * *Four Discourses Against the Arians*, in the NPNF2-04 (Schaff) volume.
 *
 * The printed structure is four **Discourses**, and the chapter ordinals run
 * continuously through the first three (Chapter I-XIII in Discourse I,
 * XIV-XXII in II, XXIII-XXX in III). Discourse IV prints **no chapter
 * headings at all** — it is divided only into numbered paragraphs (§1 ff.) —
 * so the work is stored at the hierarchy the source supports: four books
 * (the Discourses), the 30 printed chapters under Books 1-3, and the whole of
 * Discourse IV as its one chapter-0 row. No chapter is invented for Book 4,
 * and its heading is the source's own `Discourse IV.`.
 *
 * The title line `Four Discourses Against the Arians.` opens Book 1's first
 * chapter row, exactly as the volume prints it before `Discourse I.`. The
 * work ends at `Introduction to de Synodis.`, the next work in the volume.
 */
const fourDiscoursesAgainstArians: SectionExtractor = {
  sliceTitle: 'Four Discourses Against the Arians',
  authorEvidence: 'Athanasius',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^Four Discourses Against the Arians\.$/, 0)
    if (titleLine < 0) fail('athanasius-four-discourses', 'the work title line was not found')

    const discourseLines: number[] = []
    for (let i = titleLine + 1; i < lines.length; i++) {
      if (/^Discourse (?:I|II|III|IV)\.$/.test(lines[i].text)) discourseLines.push(i)
    }
    if (discourseLines.length !== 4) {
      fail('athanasius-four-discourses', `expected 4 Discourse headings, found ${discourseLines.length}`, {
        found: discourseLines.length,
      })
    }
    for (let b = 0; b < 4; b++) {
      if (discourseLines[b] <= (b === 0 ? titleLine : discourseLines[b - 1])) {
        fail('athanasius-four-discourses', `Discourse ${b + 1} does not follow the previous Discourse`, { b })
      }
    }

    const end = firstIndex(lines, /^Introduction to de Synodis\.$/, discourseLines[3] + 1)
    if (end < 0) fail('athanasius-four-discourses', 'the next work\'s "Introduction to de Synodis." was not found')

    const chapterPattern = /^Chapter ([IVXLC]+)\.--/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine + 1; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (match) {
        let chapter: number
        try {
          chapter = romanToInt(match[1])
        } catch {
          fail('athanasius-four-discourses', `chapter heading is not a roman numeral: ${lines[i].text.slice(0, 80)}`, {
            line: i,
          })
        }
        chapters.push({ line: i, chapter })
      }
    }
    if (chapters.length !== 30) {
      fail('athanasius-four-discourses', `expected 30 chapter headings, found ${chapters.length}`, {
        found: chapters.length,
      })
    }
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].chapter !== c + 1) {
        fail('athanasius-four-discourses', `chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`, {
          expected: c + 1,
          found: chapters[c].chapter,
        })
      }
    }
    // Discourse IV prints no chapters: a chapter after its heading is a defect.
    for (const chapter of chapters) {
      if (chapter.line > discourseLines[3]) {
        fail('athanasius-four-discourses', 'a chapter heading appears after "Discourse IV."', { line: chapter.line })
      }
    }

    const bookOfChapter = (line: number): number => {
      if (line < discourseLines[1]) return 1
      if (line < discourseLines[2]) return 2
      return 3
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = titleLine
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('athanasius-four-discourses', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('athanasius-four-discourses', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('athanasius-four-discourses', `Book ${bookNumber}, chapter ${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `discourse:${bookNumber} chapter:${chapterNumber}` : `discourse:${bookNumber}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
      cursor = toLine
    }

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const bookNumber = bookOfChapter(chapter.line)
      const nextChapterLine = c + 1 < chapters.length ? chapters[c + 1].line : end
      const nextDiscourseLine = discourseLines.find((line) => line > chapter.line) ?? end
      const boundary = Math.min(nextChapterLine, nextDiscourseLine)
      const firstOfBook = c === 0 || bookOfChapter(chapters[c - 1].line) !== bookNumber
      const claimFrom = c === 0 ? titleLine : firstOfBook ? discourseLines[bookNumber - 1] : chapter.line
      expectFrom(claimFrom, `Chapter ${chapter.chapter}`)
      const block = headingBlock(lines, chapter.line)
      const prefix = claimFrom < chapter.line ? cleanRange(text, lines, claimFrom, chapter.line) : ''
      const body = [prefix, cleanRange(text, lines, block.after, boundary)]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      push(bookNumber, chapter.chapter, block.heading, body, claimFrom, boundary)
    }

    // Discourse IV has no chapter headings; its whole text is the book's one row.
    const fourth = headingBlock(lines, discourseLines[3])
    push(
      4,
      0,
      fourth.heading,
      cleanRange(text, lines, fourth.after, end),
      discourseLines[3],
      end,
    )

    if (cursor !== end) {
      fail('athanasius-four-discourses', `the last row ends at line ${cursor}, expected the next work at ${end}`, { cursor, end })
    }
    for (let i = titleLine; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('athanasius-four-discourses', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}


/**
 * Cyprian's two largest works in ANF05 (Wallis's translation): the Epistles and
 * the Treatises. Both are runs of Roman-numbered units with their own printed
 * titles; the numeral and title are the heading, the Argument and numbered
 * paragraphs are the body. The volume's ThML breadcrumb before the Treatises is
 * navigation, not text, and is trimmed rather than stored.
 */
interface CyprianNumberedSlice {
  extractor: SectionExtractorId
  sliceTitle: string
  authorEvidence: string
  start: RegExp
  end: RegExp
  item: RegExp
  expected: number
  label: string
  unit: 'Epistle' | 'Treatise'
}

function cyprianNumberedSlice(spec: CyprianNumberedSlice): SectionExtractor {
  return {
    sliceTitle: spec.sliceTitle,
    authorEvidence: spec.authorEvidence,
    extract(text) {
      const lines = toLines(text)
      const nav = navigationSpans(lines)

      const start = firstHeading(lines, spec.start, 0, nav)
      if (start < 0) fail(spec.extractor, `the "${spec.sliceTitle}." title was not found`)
      const end = firstHeading(lines, spec.end, start + 1, nav)
      if (end < 0) fail(spec.extractor, `the next work after ${spec.label} was not found; the slice has no end boundary`)
      if (end <= start) fail(spec.extractor, `the ${spec.label} slice end precedes its start`)
      const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

      const items: Array<{ line: number; ordinal: number; roman: string }> = []
      for (let i = start + 1; i < bodyEnd; i++) {
        const match = spec.item.exec(lines[i].text)
        if (match) items.push({ line: i, ordinal: romanToInt(match[1]), roman: match[1] })
      }
      if (items.length !== spec.expected) {
        fail(spec.extractor, `expected ${spec.expected} ${spec.unit.toLowerCase()} headings, found ${items.length}`, {
          found: items.length,
        })
      }
      assertConsecutive(spec.extractor, `${spec.label} ${spec.unit.toLowerCase()} headings`, items.map((entry) => entry.ordinal))

      const sections: ExtractedSection[] = []
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        const boundary = i + 1 < items.length ? items[i + 1].line : bodyEnd
        const numeral = `${spec.unit} ${item.roman}.`

        // The printed title is its own paragraph between the numeral and the
        // Argument. When it is absent the Argument starts the body directly.
        const titleLine = nextContentLine(lines, item.line + 1)
        let heading = numeral
        let bodyStart = item.line + 1
        if (titleLine < boundary && !/^Argument\.--/.test(lines[titleLine].text)) {
          const block = headingBlock(lines, titleLine)
          if (block.after <= boundary) {
            heading = `${numeral} ${block.heading}`
            bodyStart = block.after
          }
        }

        const body = cleanRange(text, lines, bodyStart, boundary)
        if (body.length === 0) fail(spec.extractor, `${spec.unit} ${item.roman} has no body text`)
        const span = contentSpan(lines, item.line, boundary)
        sections.push({
          bookNumber: 1,
          chapterNumber: item.ordinal,
          sectionNumber: 0,
          structure: `${spec.unit.toLowerCase()}:${item.ordinal}`,
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
      }

      return sections
    },
  }
}

const cyprianEpistles = cyprianNumberedSlice({
  extractor: 'anf05-cyprian-epistles',
  sliceTitle: 'The Epistles of Cyprian',
  authorEvidence: 'Cyprian',
  start: /^The Epistles of Cyprian\.$/,
  end: /^The Treatises of Cyprian\.$/,
  item: /^Epistle ([IVXLC]+)\.\s*(?:\[\d+\])?\s*$/,
  expected: 82,
  label: 'Cyprian epistles',
  unit: 'Epistle',
})

const cyprianTreatises = cyprianNumberedSlice({
  extractor: 'anf05-cyprian-treatises',
  sliceTitle: 'The Treatises of Cyprian',
  authorEvidence: 'Cyprian',
  start: /^The Treatises of Cyprian\.$/,
  end: /^Elucidations\.$/,
  item: /^Treatise ([IVXLC]+)\.\s*(?:\[\d+\])?\s*$/,
  expected: 12,
  label: 'Cyprian treatises',
  unit: 'Treatise',
})

/* --------------- Edwards, Freedom of the Will */

/**
 * *A Careful and Strict Enquiry into the Modern Prevailing Notions of that
 * Freedom of Will* (1754), in CCEL's whole-work download.
 *
 * The work is printed in four `PART I.`–`PART IV.` divisions, and each part
 * opens with a descriptive paragraph before a rule. Within each part the
 * sections are `Section I.` … restarting in every part; the measured runs are
 * 5 / 13 / 7 / 7. Section headings are indented two spaces in the plain text,
 * so the heading rule tolerates leading whitespace but still requires the
 * whole line to be the ordinal. The slice starts at `PART I.` (the title line
 * above it is metadata, not a section) and ends at the auto-generated
 * `Indexes` apparatus.
 */
const edwardsFreedomOfWill: SectionExtractor = {
  sliceTitle: 'Freedom of the Will',
  authorEvidence: 'Jonathan Edwards',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^Jonathan Edwards - On the Freedom of the Will$/, 0)
    if (titleLine < 0) {
      fail('edwards-freedom', 'the "Jonathan Edwards - On the Freedom of the Will" title line was not found')
    }

    const partPattern = /^PART (I|II|III|IV)\.$/
    const partLines: number[] = []
    for (let i = titleLine + 1; i < lines.length; i++) {
      if (partPattern.test(lines[i].text)) partLines.push(i)
    }
    if (partLines.length !== 4) {
      fail('edwards-freedom', `expected 4 Part headings, found ${partLines.length}`, { found: partLines.length })
    }

    let end = -1
    for (let i = partLines[3] + 1; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        end = i
        break
      }
    }
    if (end < 0) fail('edwards-freedom', 'the "Indexes" end marker was not found')

    const sectionPattern = /^Section ([IVXLC]+)\.$/
    const sectionsByLine: Array<{ line: number; chapter: number }> = []
    for (let i = partLines[0] + 1; i < end; i++) {
      const match = sectionPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('edwards-freedom', `section heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      sectionsByLine.push({ line: i, chapter })
    }

    const expectedCounts = [5, 13, 7, 7]
    const bookOfLine = (line: number): number => {
      if (line < partLines[1]) return 1
      if (line < partLines[2]) return 2
      if (line < partLines[3]) return 3
      return 4
    }
    const counts = [0, 0, 0, 0]
    for (const entry of sectionsByLine) counts[bookOfLine(entry.line) - 1] += 1
    if (counts.join(',') !== expectedCounts.join(',')) {
      fail('edwards-freedom', `section counts are ${counts.join('/')}, expected ${expectedCounts.join('/')}`, {
        counts,
      })
    }
    for (let s = 0; s < sectionsByLine.length; s++) {
      const bookNumber = bookOfLine(sectionsByLine[s].line)
      const expected = s === 0 || bookOfLine(sectionsByLine[s - 1].line) !== bookNumber ? 1 : sectionsByLine[s - 1].chapter + 1
      if (sectionsByLine[s].chapter !== expected) {
        fail('edwards-freedom', `section headings are not consecutive: expected ${expected}, found ${sectionsByLine[s].chapter}`, {
          expected,
          found: sectionsByLine[s].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    let cursor = partLines[0]
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('edwards-freedom', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) {
        fail('edwards-freedom', `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
      }
    }

    for (let s = 0; s < sectionsByLine.length; s++) {
      const entry = sectionsByLine[s]
      const bookNumber = bookOfLine(entry.line)
      const bookEnd = bookNumber < 4 ? partLines[bookNumber] : end
      const nextLine = s + 1 < sectionsByLine.length ? sectionsByLine[s + 1].line : end
      const boundary = Math.min(nextLine, bookEnd)
      const firstOfBook = s === 0 || bookOfLine(sectionsByLine[s - 1].line) !== bookNumber
      const claimFrom = firstOfBook ? partLines[bookNumber - 1] : entry.line
      expectFrom(claimFrom, `Part ${bookNumber}, section ${entry.chapter}`)
      const block = headingBlock(lines, entry.line)
      const prefix = claimFrom < entry.line ? cleanRange(text, lines, claimFrom, entry.line) : ''
      const body = [prefix, cleanRange(text, lines, block.after, boundary)].filter((piece) => piece.length > 0).join('\n\n')
      if (body.length === 0) {
        fail('edwards-freedom', `Part ${bookNumber}, section ${entry.chapter} has no body text`, { heading: block.heading })
      }
      const span = contentSpan(lines, claimFrom, boundary)
      sections.push({
        bookNumber,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `book:${bookNumber} chapter:${entry.chapter}`,
        heading: block.heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(claimFrom, boundary, `${bookNumber}/${entry.chapter}`)
      cursor = boundary
    }

    if (cursor !== end) {
      fail('edwards-freedom', `the last row ends at line ${cursor}, expected "Indexes" at ${end}`, { cursor, end })
    }
    for (let i = partLines[0]; i < end; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('edwards-freedom', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------- Tertullian, The Apology */

/**
 * Tertullian's *Apology* in ANF03 (Schaff), translated by S. Thelwall.
 *
 * The work prints `The Apology.` and then exactly fifty `Chapter I.`–`Chapter
 * L.` headings, each on its own line followed immediately by the chapter text
 * (no blank line between the heading and its first paragraph). The slice ends
 * at the volume's editorial `Elucidations.` The extractor gates on the exact
 * fifty-heading run and on each chapter's body being non-empty.
 */
const tertullianApology: SectionExtractor = {
  sliceTitle: 'The Apology',
  authorEvidence: 'Tertullian',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^The Apology\. \[\d+\]$/, 0)
    if (titleLine < 0) {
      fail('tertullian-apology', 'the "The Apology." title line with its footnote marker was not found')
    }

    let end = -1
    for (let i = titleLine + 1; i < lines.length; i++) {
      if (lines[i].text === 'Elucidations.') {
        end = i
        break
      }
    }
    if (end < 0) fail('tertullian-apology', 'the "Elucidations." end marker was not found')

    const chapterPattern = /^Chapter ([IVXLC]+)\.$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine + 1; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('tertullian-apology', `chapter heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }
    if (chapters.length !== 50) {
      fail('tertullian-apology', `expected 50 chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].chapter !== c + 1) {
        fail('tertullian-apology', `chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`, {
          expected: c + 1,
          found: chapters[c].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    for (let c = 0; c < chapters.length; c++) {
      const entry = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      const body = cleanRange(text, lines, entry.line + 1, boundary)
      if (body.length === 0) fail('tertullian-apology', `chapter ${entry.chapter} has no body text`)
      const span = contentSpan(lines, entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `chapter:${entry.chapter}`,
        heading: lines[entry.line].text,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* --------------- Augustine, Soliloquies */

/**
 * Augustine's *Soliloquia* in NPNF1-07 (Schaff), translated by Charles C.
 * Starbuck.
 *
 * The volume prints the work's own title block and a preface, then exactly two
 * printed book headings, `Book I.` and `Book II.`. The books carry numbered
 * paragraphs but no chapter headings, so the structure is **book-level only**:
 * two rows, each with `chapter_number = 0`. No chapter ordinal is invented.
 * The slice ends at the auto-generated `Indexes`.
 */
const augustineSoliloquies: SectionExtractor = {
  sliceTitle: 'Soliloquies',
  authorEvidence: 'Augustine',
  extract(text) {
    const lines = toLines(text)

    const bookOne = firstIndex(lines, /^Book I\.$/, 0)
    if (bookOne < 0) fail('augustine-soliloquies', 'the "Book I." heading was not found')
    const bookTwo = firstIndex(lines, /^Book II\.$/, bookOne + 1)
    if (bookTwo < 0) fail('augustine-soliloquies', 'the "Book II." heading was not found')
    const extraBook = firstIndex(lines, /^Book III\.$/, bookTwo + 1)
    if (extraBook >= 0) {
      fail('augustine-soliloquies', 'a third Book heading was found; the source prints only two books', { line: extraBook })
    }

    let end = -1
    for (let i = bookTwo + 1; i < lines.length; i++) {
      if (lines[i].text === 'Indexes') {
        end = i
        break
      }
    }
    if (end < 0) fail('augustine-soliloquies', 'the "Indexes" end marker was not found')

    const sections: ExtractedSection[] = []
    const bounds: Array<{ book: number; line: number; next: number }> = [
      { book: 1, line: bookOne, next: bookTwo },
      { book: 2, line: bookTwo, next: end },
    ]
    for (const bound of bounds) {
      const body = cleanRange(text, lines, bound.line + 1, bound.next)
      if (body.length === 0) fail('augustine-soliloquies', `Book ${bound.book} has no body text`)
      const span = contentSpan(lines, bound.line, bound.next)
      sections.push({
        bookNumber: bound.book,
        chapterNumber: 0,
        sectionNumber: 0,
        structure: `book:${bound.book}`,
        heading: lines[bound.line].text,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* --------------- Rolle, The Fire of Love */

/**
 * Richard Rolle's *The Fire of Love* (*Incendium Amoris*) in Richard Misyn's
 * 1435 English translation, in the 1920 Methuen edition CCEL publishes.
 *
 * The work prints two books, `BOOK I` and `BOOK II`, and chapters as
 * `CHAPTER I` … restarting in each book. The measured runs are 30 and 12.
 * Each chapter heading is followed by an all-caps title paragraph, which is
 * kept in the row's heading; the body begins after that title. The slice ends
 * at the half-title of the companion work, `THE MENDING OF LIFE`.
 */
const rolleFireOfLove: SectionExtractor = {
  sliceTitle: 'The Fire of Love',
  authorEvidence: 'Richard Rolle',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^THE FIRE OF LOVE$/, 0)
    if (titleLine < 0) fail('rolle-fire-of-love', 'the "THE FIRE OF LOVE" title line was not found')

    const bookPattern = /^BOOK (I|II)$/
    let end = -1
    for (let i = titleLine + 1; i < lines.length; i++) {
      if (lines[i].text.startsWith('Explicit liber de Incendio Amoris')) {
        end = i
        break
      }
    }
    if (end < 0) fail('rolle-fire-of-love', 'the work\'s own "Explicit liber de Incendio Amoris" colophon was not found')

    const bookLines: number[] = []
    for (let i = titleLine + 1; i < end; i++) {
      if (bookPattern.test(lines[i].text)) bookLines.push(i)
    }
    if (bookLines.length !== 2) {
      fail('rolle-fire-of-love', `expected 2 Book headings, found ${bookLines.length}`, { found: bookLines.length })
    }

    const chapterPattern = /^CHAPTER ([IVXLC]+)$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = bookLines[0] + 1; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('rolle-fire-of-love', `chapter heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }

    const expectedCounts = [30, 12]
    const bookOfLine = (line: number): number => (line < bookLines[1] ? 1 : 2)
    const counts = [0, 0]
    for (const entry of chapters) counts[bookOfLine(entry.line) - 1] += 1
    if (counts.join(',') !== expectedCounts.join(',')) {
      fail('rolle-fire-of-love', `chapter counts are ${counts.join('/')}, expected ${expectedCounts.join('/')}`, { counts })
    }
    for (let c = 0; c < chapters.length; c++) {
      const bookNumber = bookOfLine(chapters[c].line)
      const expected = c === 0 || bookOfLine(chapters[c - 1].line) !== bookNumber ? 1 : chapters[c - 1].chapter + 1
      if (chapters[c].chapter !== expected) {
        fail('rolle-fire-of-love', `chapter headings are not consecutive: expected ${expected}, found ${chapters[c].chapter}`, {
          expected,
          found: chapters[c].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    let cursor = bookLines[0]
    for (let c = 0; c < chapters.length; c++) {
      const entry = chapters[c]
      const bookNumber = bookOfLine(entry.line)
      const bookEnd = bookNumber === 1 ? bookLines[1] : end
      const nextChapterLine = c + 1 < chapters.length ? chapters[c + 1].line : end
      const boundary = Math.min(nextChapterLine, bookEnd)
      const firstOfBook = c === 0 || bookOfLine(chapters[c - 1].line) !== bookNumber
      const claimFrom = firstOfBook ? bookLines[bookNumber - 1] : entry.line
      if (claimFrom !== cursor) {
        fail('rolle-fire-of-love', `Book ${bookNumber}, chapter ${entry.chapter} starts at line ${claimFrom}, expected ${cursor}`, {
          fromLine: claimFrom,
          cursor,
        })
      }

      const titleAt = nextContentLine(lines, entry.line + 1)
      const titleBlock = titleAt < boundary ? headingBlock(lines, titleAt) : null
      const hasTitle = titleBlock !== null && /^[A-Z][A-Z0-9 ,;.'’\-—]+\.$/.test(titleBlock.heading)
      const heading = hasTitle ? `${lines[entry.line].text} ${titleBlock!.heading}` : lines[entry.line].text
      const bodyStart = hasTitle ? titleBlock!.after : entry.line + 1
      const prefix = claimFrom < entry.line ? cleanRange(text, lines, claimFrom, entry.line) : ''
      const body = [prefix, cleanRange(text, lines, bodyStart, boundary)].filter((piece) => piece.length > 0).join('\n\n')
      if (body.length === 0) {
        fail('rolle-fire-of-love', `Book ${bookNumber}, chapter ${entry.chapter} has no body text`, { heading })
      }
      const span = contentSpan(lines, claimFrom, boundary)
      sections.push({
        bookNumber,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `book:${bookNumber} chapter:${entry.chapter}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      cursor = boundary
    }

    if (cursor !== end) {
      fail('rolle-fire-of-love', `the last row ends at line ${cursor}, expected the Explicit colophon at ${end}`, {
        cursor,
        end,
      })
    }

    return sections
  },
}

/* --------------- Rolle, The Mending of Life */

/**
 * Richard Rolle's *The Mending of Life* (*De Emendatione Vitae*), the companion
 * work in the same CCEL Methuen volume, in Richard Misyn's translation.
 *
 * The half-title `THE MENDING OF LIFE` is followed by twelve printed chapters
 * (`CHAPTER I`–`CHAPTER XII`), each with an all-caps title paragraph. The
 * work ends at the volume's `NOTES`, which are apparatus. This is a
 * single-book work, so every row is `book_number = 1`.
 */
const rolleMendingOfLife: SectionExtractor = {
  sliceTitle: 'The Mending of Life',
  authorEvidence: 'Richard Rolle',
  extract(text) {
    const lines = toLines(text)

    const titleLine = firstIndex(lines, /^THE MENDING OF LIFE$/, 0)
    if (titleLine < 0) fail('rolle-mending-of-life', 'the "THE MENDING OF LIFE" half-title was not found')

    let end = -1
    for (let i = titleLine + 1; i < lines.length; i++) {
      if (lines[i].text.startsWith('Thus endys the xij chapetyrs')) {
        end = i
        break
      }
    }
    if (end < 0) fail('rolle-mending-of-life', 'the work\'s own "Thus endys the xij chapetyrs" colophon was not found')

    const chapterPattern = /^CHAPTER ([IVXLC]+)$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = titleLine + 1; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('rolle-mending-of-life', `chapter heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }
    if (chapters.length !== 12) {
      fail('rolle-mending-of-life', `expected 12 chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].chapter !== c + 1) {
        fail('rolle-mending-of-life', `chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`, {
          expected: c + 1,
          found: chapters[c].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    for (let c = 0; c < chapters.length; c++) {
      const entry = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      const titleAt = nextContentLine(lines, entry.line + 1)
      const titleBlock = titleAt < boundary ? headingBlock(lines, titleAt) : null
      const hasTitle = titleBlock !== null && /^[A-Z][A-Z0-9 ,;.'’\-—]+\.?$/.test(titleBlock.heading)
      const heading = hasTitle ? `${lines[entry.line].text} ${titleBlock!.heading}` : lines[entry.line].text
      const bodyStart = hasTitle ? titleBlock!.after : entry.line + 1
      const body = cleanRange(text, lines, bodyStart, boundary)
      if (body.length === 0) fail('rolle-mending-of-life', `chapter ${entry.chapter} has no body text`, { heading })
      const span = contentSpan(lines, entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `chapter:${entry.chapter}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* ------------- Julian of Norwich, Revelations of Divine Love (Warrack) */

/**
 * Julian of Norwich's *Revelations of Divine Love* in Grace Warrack's 1901
 * Methuen edition (Project Gutenberg #52958). The printed work is a single
 * sequence of 86 chapters, each headed `CHAPTER I`–`CHAPTER LXXXVI` with a
 * short quoted title line beneath it. The work ends at the editor's
 * `POSTSCRIPT BY A SCRIBE`; the front matter (contents, introduction) and
 * the glossary after it are not part of the revelations.
 */
const julianRevelations: SectionExtractor = {
  sliceTitle: 'Revelations of Divine Love',
  authorEvidence: 'Julian of Norwich',
  extract(text) {
    const lines = toLines(text)

    const end = firstIndex(lines, /^POSTSCRIPT BY A SCRIBE$/, 0)
    if (end < 0) fail('julian-revelations', 'the "POSTSCRIPT BY A SCRIBE" end heading was not found')

    const chapterPattern = /^CHAPTER ([IVXLC]+)$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = 0; i < end; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      let chapter: number
      try {
        chapter = romanToInt(match[1])
      } catch {
        fail('julian-revelations', `chapter heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }
    if (chapters.length !== 86) {
      fail('julian-revelations', `expected 86 chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].chapter !== c + 1) {
        fail('julian-revelations', `chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`, {
          expected: c + 1,
          found: chapters[c].chapter,
        })
      }
    }

    const sections: ExtractedSection[] = []
    for (let c = 0; c < chapters.length; c++) {
      const entry = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      // The chapter line is followed by a blank line and the scribe's quoted
      // title. headingBlock stops at the blank line, so take that one quoted
      // line explicitly as part of the heading and begin the body after it.
      const titleAt = nextContentLine(lines, entry.line + 1)
      const quotedTitle =
        titleAt < boundary && /^"[^"]+"$/.test(lines[titleAt].text) ? lines[titleAt].text : null
      const heading = quotedTitle === null ? lines[entry.line].text : `${lines[entry.line].text} ${quotedTitle}`
      const body = cleanRange(text, lines, quotedTitle === null ? entry.line + 1 : titleAt + 1, boundary)
      if (body.length === 0) fail('julian-revelations', `chapter ${entry.chapter} has no body text`, { heading })
      const span = contentSpan(lines, entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `chapter:${entry.chapter}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* ------------- Anonymous, The Cloud of Unknowing (Underhill 1922) */

/** Spelled-out English ordinals used by the Cloud's printed chapter headings. */
function cloudOrdinal(words: string): number | null {
  const units: Record<string, number> = {
    ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7, EIGHT: 8, NINE: 9,
    FIRST: 1, SECOND: 2, THIRD: 3, FOURTH: 4, FIFTH: 5, SIXTH: 6, SEVENTH: 7,
    EIGHTH: 8, NINTH: 9, TENTH: 10, ELEVENTH: 11, TWELFTH: 12, THIRTEENTH: 13,
    FOURTEENTH: 14, FIFTEENTH: 15, SIXTEENTH: 16, SEVENTEENTH: 17, EIGHTEENTH: 18,
    NINETEENTH: 19, TWENTIETH: 20, THIRTIETH: 30, FORTIETH: 40, FIFTIETH: 50,
    SIXTIETH: 60, SEVENTIETH: 70,
  }
  const tokens = words.trim().split(/\s+/).filter((token) => token !== 'AND')
  if (tokens.length === 1) return units[tokens[0]] ?? null
  if (tokens.length === 2 && tokens[0] in units && units[tokens[0]] < 10 && units[tokens[1]] >= 20) {
    return units[tokens[0]] + units[tokens[1]]
  }
  return null
}

/**
 * The anonymous *Cloud of Unknowing*, in Evelyn Underhill's 1922 second
 * edition (John M. Watkins, London), from the CCEL plain-text download. The
 * printed chapters are headed `HERE BEGINNETH THE FIRST CHAPTER` through
 * `HERE BEGINNETH THE FIVE AND SEVENTIETH CHAPTER`, each followed by its
 * descriptive argument. The work ends at the CCEL `Indexes` apparatus.
 */
const cloudOfUnknowing: SectionExtractor = {
  sliceTitle: 'The Cloud of Unknowing',
  authorEvidence: 'Anonymous',
  extract(text) {
    const lines = toLines(text)

    const chapterPattern = /^HERE BEGINNETH THE (.+) CHAPTER$/
    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = 0; i < lines.length; i++) {
      const match = chapterPattern.exec(lines[i].text)
      if (!match) continue
      const chapter = cloudOrdinal(match[1])
      if (chapter === null) {
        fail('cloud-of-unknowing', `chapter heading is not a known English ordinal: ${lines[i].text}`, { line: i })
      }
      chapters.push({ line: i, chapter })
    }
    if (chapters.length !== 75) {
      fail('cloud-of-unknowing', `expected 75 chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].chapter !== c + 1) {
        fail('cloud-of-unknowing', `chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`, {
          expected: c + 1,
          found: chapters[c].chapter,
        })
      }
    }

    const end = firstIndex(lines, /^Indexes$/, chapters[chapters.length - 1].line + 1)
    if (end < 0) fail('cloud-of-unknowing', 'the "Indexes" appendix was not found')

    const sections: ExtractedSection[] = []
    for (let c = 0; c < chapters.length; c++) {
      const entry = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      // The printed argument between the heading and the body is part of the
      // chapter's title; headingBlock stops at its blank line, so take the
      // contiguous paragraph after it explicitly.
      const argumentAt = nextContentLine(lines, entry.line + 1)
      const argument = argumentAt < boundary ? headingBlock(lines, argumentAt) : null
      const heading = argument === null ? lines[entry.line].text : `${lines[entry.line].text}\n${argument.heading}`
      const body = cleanRange(text, lines, argument === null ? entry.line + 1 : argument.after, boundary)
      if (body.length === 0) fail('cloud-of-unknowing', `chapter ${entry.chapter} has no body text`, { heading })
      const span = contentSpan(lines, entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.chapter,
        sectionNumber: 0,
        structure: `chapter:${entry.chapter}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
    }

    return sections
  },
}

/* ------------------------- Bede, Ecclesiastical History (Sellar 1907) */

/**
 * Bede's *Ecclesiastical History of the English People*, in A. M. Sellar's
 * 1907 revised translation (George Bell and Sons, London), Project Gutenberg
 * #38326. The printed division is five books, each with `Chap. I.`–`Chap. N.`
 * headings carrying their own titles. Book I has 34 chapters, II 20, III 30,
 * IV 32 and V 24. The CCEL transcription drops headings in Books I and V;
 * this edition prints all 140.
 */
const bedeEcclesiasticalHistory: SectionExtractor = {
  sliceTitle: "Bede's Ecclesiastical History of England",
  authorEvidence: 'Bede',
  extract(text) {
    const lines = toLines(text)

    const books: Array<{ line: number; book: number }> = []
    for (let i = 0; i < lines.length; i++) {
      const match = /^BOOK ([IVXLC]+)$/.exec(lines[i].text)
      if (!match) continue
      let book: number
      try {
        book = romanToInt(match[1])
      } catch {
        fail('bede-ecclesiastical-history', `book heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      books.push({ line: i, book })
    }
    if (books.length !== 5) {
      fail('bede-ecclesiastical-history', `expected 5 book headings, found ${books.length}`, { found: books.length })
    }
    for (let b = 0; b < books.length; b++) {
      if (books[b].book !== b + 1) {
        fail('bede-ecclesiastical-history', `book headings are not consecutive: expected ${b + 1}, found ${books[b].book}`, {
          expected: b + 1,
          found: books[b].book,
        })
      }
    }

    // The `CONTINUATION` is another hand's appendix, not Bede's Book V.
    const end = firstIndex(lines, /^CONTINUATION$/, books[4].line + 1)
    if (end < 0) fail('bede-ecclesiastical-history', 'the "CONTINUATION" appendix heading was not found')

    const expectedChapters = [34, 20, 30, 32, 24]
    const chapterPattern = /^Chap\. ([IVXLC]+)\./
    const sections: ExtractedSection[] = []
    for (let b = 0; b < books.length; b++) {
      const book = books[b]
      const bookEnd = b + 1 < books.length ? books[b + 1].line : end
      const chapters: Array<{ line: number; chapter: number }> = []
      for (let i = book.line + 1; i < bookEnd; i++) {
        const match = chapterPattern.exec(lines[i].text)
        if (!match) continue
        let chapter: number
        try {
          chapter = romanToInt(match[1])
        } catch {
          fail('bede-ecclesiastical-history', `chapter heading is not a roman numeral: ${lines[i].text.slice(0, 80)}`, {
            line: i,
          })
        }
        chapters.push({ line: i, chapter })
      }
      if (chapters.length !== expectedChapters[b]) {
        fail(
          'bede-ecclesiastical-history',
          `Book ${book.book}: expected ${expectedChapters[b]} chapter headings, found ${chapters.length}`,
          { book: book.book, found: chapters.length },
        )
      }
      for (let c = 0; c < chapters.length; c++) {
        if (chapters[c].chapter !== c + 1) {
          fail(
            'bede-ecclesiastical-history',
            `Book ${book.book}: chapter headings are not consecutive: expected ${c + 1}, found ${chapters[c].chapter}`,
            { book: book.book, expected: c + 1, found: chapters[c].chapter },
          )
        }
      }

      for (let c = 0; c < chapters.length; c++) {
        const entry = chapters[c]
        const boundary = c + 1 < chapters.length ? chapters[c + 1].line : bookEnd
        const block = headingBlock(lines, entry.line)
        const prefix = c === 0 ? cleanRange(text, lines, book.line, entry.line) : ''
        const rest = cleanRange(text, lines, block.after, boundary)
        const body = [prefix, rest].filter((piece) => piece.length > 0).join('\n\n')
        if (body.length === 0) fail('bede-ecclesiastical-history', `Book ${book.book} chapter ${entry.chapter} has no body`, {
          heading: block.heading,
        })
        const span = contentSpan(lines, c === 0 ? book.line : entry.line, boundary)
        sections.push({
          bookNumber: book.book,
          chapterNumber: entry.chapter,
          sectionNumber: 0,
          structure: `book:${book.book} chapter:${entry.chapter}`,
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

/* --------------------------- Athanasius, Life of Antony (NPNF2-04) */

/**
 * Athanasius, *Life of Antony*, in NPNF2-04 (Schaff & Wace). The volume prints
 * a table of contents before the work and then, inside the work, a numbered
 * paragraph for every section: 1–94, consecutive (measured 2026-11-23). The
 * numbering has to be read outside the footnote blocks, because a footnote's
 * continuation can begin with a bare number ("Vit. Pachom. 63."); the gate
 * below refuses any run that is not exactly 94 sections starting at 1.
 *
 * The address that precedes section 1 ("The life and conversation of our holy
 * Father, Antony …") is the work's own prologue. It is stored as the opening of
 * section 1 rather than as an invented "Prologue" row, so no printed prose is
 * dropped and the reader index has no unlinkable chapter-0 page.
 */
const athanasiusLifeOfAntony: SectionExtractor = {
  sliceTitle: 'Life of Antony',
  authorEvidence: 'Athanasius',
  extract(text) {
    const lines = toLines(text)

    let start = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].text !== 'Life of Antony.') continue
      for (let j = i + 1; j < Math.min(i + 120, lines.length); j++) {
        if (/^The life and conversation of our holy Father, Antony/.test(lines[j].text)) {
          start = i
          break
        }
      }
      if (start >= 0) break
    }
    if (start < 0) fail('athanasius-life-of-antony', 'the body\'s "Life of Antony." heading was not found')

    const end = firstIndex(lines, /^Introduction to Ad Episcopos/, start + 1)
    if (end < 0) {
      fail('athanasius-life-of-antony', 'the next work\'s "Introduction to Ad Episcopos" boundary was not found')
    }
    const bodyEnd = trimNavigationBlock(lines, end)

    const sectionsAt: Array<{ line: number; section: number }> = []
    let inFootnote = false
    let pendingRule = false
    for (let i = start + 1; i < bodyEnd; i++) {
      const line = lines[i].text
      if (RULE_LINE.test(line)) {
        inFootnote = false
        pendingRule = true
        continue
      }
      if (line.length === 0) continue
      // A footnote block is a run of `[nnn]` entries opened by a rule. An inline
      // marker can also begin a line inside the body ("convent\n[994] to be
      // brought up"), so a bracket alone is not enough: only the first line
      // after a rule opens a footnote block.
      if (pendingRule) {
        if (/^\[\d+\]/.test(line)) inFootnote = true
        pendingRule = false
      }
      if (inFootnote) continue
      const match = /^(\d{1,2})\.\s+\S/.exec(line)
      if (match) sectionsAt.push({ line: i, section: Number(match[1]) })
    }
    if (sectionsAt.length !== 94) {
      fail('athanasius-life-of-antony', `expected 94 numbered sections, found ${sectionsAt.length}`, {
        found: sectionsAt.length,
      })
    }
    assertConsecutive('athanasius-life-of-antony', 'numbered sections', sectionsAt.map((entry) => entry.section))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('athanasius-life-of-antony', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    const titleBlock = headingBlock(lines, start)
    for (let s = 0; s < sectionsAt.length; s++) {
      const entry = sectionsAt[s]
      const boundary = s + 1 < sectionsAt.length ? sectionsAt[s + 1].line : bodyEnd
      // The printed heading is the bare number on its own line; the paragraph
      // that follows starts on the next line with no blank separator, so the
      // heading block is exactly one line.
      // The printed number and the first words of the paragraph share a line
      // ("2. After the death of his father ..."), so only the number is the
      // heading; the rest of that line is prose and must be kept.
      const remainder = lines[entry.line].text.replace(/^\d{1,2}\.\s+/, '')
      const prefix = s === 0 ? cleanRange(text, lines, titleBlock.after, entry.line) : ''
      const rest = cleanRange(text, lines, entry.line + 1, boundary)
      const body = [prefix, remainder, rest].filter((piece) => piece.length > 0).join('\n\n')
      if (body.length === 0) {
        fail('athanasius-life-of-antony', `section ${entry.section} has no body text`, { section: entry.section })
      }
      const span = contentSpan(lines, s === 0 ? start : entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.section,
        sectionNumber: 0,
        structure: `section:${entry.section}`,
        heading: `Section ${entry.section}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(s === 0 ? start : entry.line, boundary, `section ${entry.section}`)
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('athanasius-life-of-antony', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ---------------------------------- Athanasius, On the Incarnation (NPNF2-04) */

/**
 * Athanasius, *On the Incarnation of the Word*, in NPNF2-04 (Schaff & Wace,
 * 1892), the Robertson revision of Newman's translation.
 *
 * This replaces the standalone CCEL `athanasius/incarnation` text, which is the
 * 1944 C.S.M.V. translation ("a Religious of C.S.M.V.") and therefore not
 * public domain; its rows were pruned when this source was imported.
 *
 * Measured 2026-11-24: the work's own title block ("On the Incarnation of the
 * Word.") opens the body, exactly 57 printed headings `§1.`–`§57.` follow in
 * order with no gap or duplicate, and the next work's "Depositio Arii." is the
 * hard end boundary. Each heading shares its line with the printed summary
 * (which continues over the following lines until a blank), so the number alone
 * becomes the row heading "Section N" and the summary text stays in the body.
 * The work's title line is kept as the opening of section 1.
 */
const npnf204Incarnation: SectionExtractor = {
  sliceTitle: 'On the Incarnation of the Word',
  authorEvidence: 'Athanasius',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^On the Incarnation of the Word\.$/)
    if (start < 0) {
      fail('npnf204-incarnation', 'the body\'s "On the Incarnation of the Word." heading was not found')
    }

    const end = firstIndex(lines, /^Depositio Arii\.$/, start + 1)
    if (end < 0) {
      fail('npnf204-incarnation', 'the next work\'s "Depositio Arii." boundary was not found')
    }
    const bodyEnd = trimNavigationBlock(lines, end)

    const sectionsAt: Array<{ line: number; section: number }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = /^§(\d{1,2})\.\s+\S/.exec(lines[i].text)
      if (match) sectionsAt.push({ line: i, section: Number(match[1]) })
    }
    if (sectionsAt.length !== 57) {
      fail('npnf204-incarnation', `expected 57 numbered sections, found ${sectionsAt.length}`, {
        found: sectionsAt.length,
      })
    }
    assertConsecutive('npnf204-incarnation', 'numbered sections', sectionsAt.map((entry) => entry.section))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('npnf204-incarnation', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let s = 0; s < sectionsAt.length; s++) {
      const entry = sectionsAt[s]
      const boundary = s + 1 < sectionsAt.length ? sectionsAt[s + 1].line : bodyEnd
      // The printed number and the first line of the summary share a line; the
      // summary continues until the blank line, so only `§N.` is the heading.
      const remainder = lines[entry.line].text.replace(/^§\d{1,2}\.\s+/, '')
      const prefix = s === 0 ? cleanRange(text, lines, start, entry.line) : ''
      const rest = cleanRange(text, lines, entry.line + 1, boundary)
      const body = [prefix, remainder, rest].filter((piece) => piece.length > 0).join('\n\n')
      if (body.length === 0) {
        fail('npnf204-incarnation', `section ${entry.section} has no body text`, { section: entry.section })
      }
      const span = contentSpan(lines, s === 0 ? start : entry.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: entry.section,
        sectionNumber: 0,
        structure: `section:${entry.section}`,
        heading: `Section ${entry.section}`,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(s === 0 ? start : entry.line, boundary, `section ${entry.section}`)
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('npnf204-incarnation', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------------------- Origen, On First Principles (ANF04, Crombie) */

/**
 * Origen, *On First Principles* (*De Principiis*), in ANF04 (Schaff, 1885),
 * translated by the Rev. Frederick Crombie (the volume's own bracket:
 * "[Translated by the Rev. Frederick Crombie, D.D.]").
 *
 * ANF04 prints the work from Rufinus' Latin: a Preface, Book I (8 chapters),
 * Book II (11), Book III (6) and Book IV (1). For Book III chapter I and Book
 * IV chapter I it also prints a second, literal translation "from the Greek";
 * those two blocks repeat a chapter already stored from the Latin recension,
 * so they are skipped rather than stored twice. Everything else is the single
 * Rufinus recension. Measured 2026-11-24: the kept chapters run 1-8, 1-11,
 * 1-6 and 1 with no gap, and "Origen Against Celsus." is the next work.
 */
const anf04FirstPrinciples: SectionExtractor = {
  sliceTitle: 'On First Principles',
  authorEvidence: 'Origen',
  extract(text) {
    const lines = toLines(text)

    const start = firstIndex(lines, /^Origen De Principiis\.$/)
    if (start < 0) fail('anf04-first-principles', 'the body\'s "Origen De Principiis." heading was not found')
    const end = firstIndex(lines, /^Origen Against Celsus\.$/, start + 1)
    if (end < 0) fail('anf04-first-principles', 'the next work\'s "Origen Against Celsus." boundary was not found')
    const bodyEnd = trimNavigationBlock(lines, end)

    const prefaceLine = firstIndex(lines, /^Preface\.$/, start + 1)
    if (prefaceLine < 0 || prefaceLine > bodyEnd) {
      fail('anf04-first-principles', 'the printed "Preface." heading was not found')
    }

    const books: Array<{ line: number; book: number }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = /^Book (I|II|III|IV)\.$/.exec(lines[i].text)
      if (match) {
        books.push({ line: i, book: romanToInt(match[1]) })
      }
    }
    if (books.length !== 4) {
      fail('anf04-first-principles', `expected 4 book headings, found ${books.length}`, { found: books.length })
    }
    assertConsecutive('anf04-first-principles', 'book headings', books.map((entry) => entry.book))

    const chaptersAt: Array<{ line: number; book: number; chapter: number; heading: string }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = /^Chapter ([IVXL]+)\.--/.exec(lines[i].text)
      if (!match) continue
      const book = books.filter((entry) => entry.line < i).at(-1)
      if (!book) fail('anf04-first-principles', `chapter heading before Book I at line ${i}`, { line: i })
      chaptersAt.push({
        line: i,
        book: book.book,
        chapter: romanToInt(match[1]),
        heading: headingBlock(lines, i).heading,
      })
    }

    // Keep the first occurrence of each chapter number in each book; a repeated
    // number is the "Translation from the Greek" doublet. Its block starts at
    // the rubric line immediately above the repeated heading and ends at the
    // next kept chapter, the next book, or the work boundary.
    const kept: typeof chaptersAt = []
    const skipped: Array<{ from: number; to: number }> = []
    for (let i = 0; i < chaptersAt.length; i++) {
      const entry = chaptersAt[i]
      const previous = kept.filter((k) => k.book === entry.book).at(-1)
      if (previous && entry.chapter <= previous.chapter) {
        let rubric = entry.line - 1
        while (rubric > start && (lines[rubric].text.length === 0 || RULE_LINE.test(lines[rubric].text))) rubric--
        if (!/^Translation from the Greek\.$|^Translated from the Greek\.$/.test(lines[rubric]?.text ?? '')) {
          fail('anf04-first-principles', `repeated chapter ${entry.book}/${entry.chapter} has no Greek rubric`, {
            line: entry.line,
            found: lines[rubric]?.text ?? '',
          })
        }
        const nextKept = chaptersAt.slice(i + 1).find((k) => k.chapter > (previous?.chapter ?? 0))
        const nextBook = books.find((b) => b.line > entry.line)
        const to = Math.min(
          nextKept?.line ?? Number.POSITIVE_INFINITY,
          nextBook?.line ?? Number.POSITIVE_INFINITY,
          bodyEnd,
        )
        skipped.push({ from: rubric, to })
        continue
      }
      kept.push(entry)
    }

    const expected: Record<number, number> = { 1: 8, 2: 11, 3: 6, 4: 1 }
    for (const book of [1, 2, 3, 4]) {
      const numbers = kept.filter((entry) => entry.book === book).map((entry) => entry.chapter)
      if (numbers.length !== expected[book]) {
        fail('anf04-first-principles', `Book ${book} has ${numbers.length} chapters, expected ${expected[book]}`, {
          book,
          found: numbers.length,
        })
      }
      assertConsecutive('anf04-first-principles', `Book ${book} chapter headings`, numbers)
    }

    const inSkipped = (line: number): boolean => skipped.some((span) => line >= span.from && line < span.to)
    const covered = new Uint8Array(bodyEnd)

    // Book III prints Rufinus' own preface between the book heading and
    // chapter I. It is a printed unit of the edition, so it gets its own
    // chapter-0 row rather than being folded into chapter I.
    const rufinusPreface = firstIndex(lines, /^Preface of Rufinus\.$/, books[2].line)
    const firstBookThreeChapter = kept.find((entry) => entry.book === 3)
    if (!firstBookThreeChapter || rufinusPreface < 0 || rufinusPreface > firstBookThreeChapter.line) {
      fail('anf04-first-principles', 'Book III\'s "Preface of Rufinus." was not found')
    }
    const rufinusRubric = firstIndex(lines, /^Translated from Latin of Rufinus\.$/, rufinusPreface + 1)
    if (rufinusRubric < 0 || rufinusRubric > firstBookThreeChapter.line) {
      fail('anf04-first-principles', 'Book III\'s "Translated from Latin of Rufinus." rubric was not found')
    }
    const openingEnds = new Map<number, number>([[3, rufinusRubric]])

    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('anf04-first-principles', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    const sections: ExtractedSection[] = []
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) {
        fail('anf04-first-principles', `${bookNumber}/${chapterNumber} has no body text`, { heading })
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure: `book:${bookNumber}${chapterNumber > 0 ? ` chapter:${chapterNumber}` : ''}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
    }

    push(
      1,
      0,
      `${lines[start].text} ${lines[prefaceLine].text}`,
      cleanRange(text, lines, prefaceLine + 1, books[0].line),
      start,
      books[0].line,
    )

    push(
      3,
      0,
      `${lines[books[2].line].text} ${lines[rufinusPreface].text}`,
      cleanRange(text, lines, rufinusPreface + 1, rufinusRubric),
      books[2].line,
      rufinusRubric,
    )

    for (let i = 0; i < kept.length; i++) {
      const entry = kept[i]
      const nextKept = kept[i + 1]
      const nextBook = books.find((b) => b.line > entry.line)
      const skipAfter = skipped.find((span) => span.from > entry.line)
      const boundary = Math.min(
        nextKept?.line ?? Number.POSITIVE_INFINITY,
        nextBook?.line ?? Number.POSITIVE_INFINITY,
        skipAfter?.from ?? Number.POSITIVE_INFINITY,
        bodyEnd,
      )
      const book = books.find((b) => b.line < entry.line && b.book === entry.book)
      if (!book) fail('anf04-first-principles', `chapter ${entry.book}/${entry.chapter} has no book heading`)
      const openingEnd = openingEnds.get(entry.book)
      const firstOfBook = kept.find((k) => k.book === entry.book) === entry && openingEnd === undefined
      const heading = firstOfBook ? `${lines[book.line].text} ${entry.heading}` : entry.heading
      const block = headingBlock(lines, entry.line)
      const fromLine = firstOfBook ? book.line : openingEnd !== undefined && kept.find((k) => k.book === entry.book) === entry ? openingEnd : entry.line
      push(
        entry.book,
        entry.chapter,
        heading,
        cleanRange(text, lines, block.after, boundary),
        fromLine,
        boundary,
      )
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i] || inSkipped(i)) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('anf04-first-principles', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------------ Pascal, Pensées (Trotter) */

/**
 * Blaise Pascal, *Pensées*, in W. F. Trotter's English translation as Project
 * Gutenberg #18269 prints it. The volume's own divisions are 14 `SECTION`
 * headings (I–XIV), and each thought is introduced by its printed number alone
 * on a line. Measured 2026-11-23: the body holds exactly 923 such number lines,
 * they run 1–923 with no gap and no duplicate, and `NOTES` is the hard end
 * boundary (the translator's notes cite "P. 1, l. 1" by page, not as thoughts).
 *
 * Each section's opening row (chapter 0) holds the printed section title. A
 * thought's ordinals are `book=section, chapter=number`; the heading is
 * "Pensée N" so the reader's `<h1>` names the unit its label names.
 */
const pascalPensees: SectionExtractor = {
  sliceTitle: 'Pensées',
  authorEvidence: 'Blaise Pascal',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^SECTION I$/)
    if (start < 0) fail('pascal-pensees', 'the "SECTION I" heading was not found')
    const end = firstIndex(lines, /^NOTES$/, start + 1)
    if (end < 0) fail('pascal-pensees', 'the "NOTES" end boundary was not found')
    const bodyEnd = trimNavigationBlock(lines, end)

    const sectionHeadings: Array<{ line: number; section: number }> = []
    for (let i = start; i < bodyEnd; i++) {
      const match = /^SECTION ([IVXL]+)$/.exec(lines[i].text)
      if (!match) continue
      let section: number
      try {
        section = romanToInt(match[1])
      } catch {
        fail('pascal-pensees', `section heading is not a roman numeral: ${lines[i].text}`, { line: i })
      }
      sectionHeadings.push({ line: i, section })
    }
    if (sectionHeadings.length !== 14) {
      fail('pascal-pensees', `expected 14 section headings, found ${sectionHeadings.length}`, {
        found: sectionHeadings.length,
      })
    }
    if (sectionHeadings[0].line !== start) {
      fail('pascal-pensees', 'the first section heading is not the slice start')
    }
    assertConsecutive('pascal-pensees', 'section headings', sectionHeadings.map((entry) => entry.section))

    const thoughts: Array<{ line: number; number: number }> = []
    for (let i = start; i < bodyEnd; i++) {
      const match = /^(\d{1,3})$/.exec(lines[i].text)
      if (match) thoughts.push({ line: i, number: Number(match[1]) })
    }
    if (thoughts.length !== 923) {
      fail('pascal-pensees', `expected 923 numbered thoughts, found ${thoughts.length}`, { found: thoughts.length })
    }
    assertConsecutive('pascal-pensees', 'numbered thoughts', thoughts.map((entry) => entry.number))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('pascal-pensees', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let s = 0; s < sectionHeadings.length; s++) {
      const heading = sectionHeadings[s]
      const sectionEnd = s + 1 < sectionHeadings.length ? sectionHeadings[s + 1].line : bodyEnd
      const inSection = thoughts.filter((entry) => entry.line > heading.line && entry.line < sectionEnd)
      if (inSection.length === 0) {
        fail('pascal-pensees', `section ${heading.section} prints no numbered thoughts`, { section: heading.section })
      }

      const block = headingBlock(lines, heading.line)
      const title = cleanRange(text, lines, block.after, inSection[0].line)
      if (title.length === 0) {
        fail('pascal-pensees', `section ${heading.section} prints no opening title`, { section: heading.section })
      }
      const titleSpan = contentSpan(lines, heading.line, inSection[0].line)
      sections.push({
        bookNumber: heading.section,
        chapterNumber: 0,
        sectionNumber: 0,
        structure: `section:${heading.section}`,
        heading: block.heading,
        text: title,
        charStart: titleSpan.start,
        charEnd: titleSpan.end,
      })
      claim(heading.line, inSection[0].line, `section ${heading.section} opening`)

      for (let t = 0; t < inSection.length; t++) {
        const thought = inSection[t]
        const boundary = t + 1 < inSection.length ? inSection[t + 1].line : sectionEnd
        const thoughtBlock = headingBlock(lines, thought.line)
        const body = cleanRange(text, lines, thoughtBlock.after, boundary)
        if (body.length === 0) {
          fail('pascal-pensees', `Pensée ${thought.number} has no body text`, { number: thought.number })
        }
        const span = contentSpan(lines, thought.line, boundary)
        sections.push({
          bookNumber: heading.section,
          chapterNumber: thought.number,
          sectionNumber: 0,
          structure: `section:${heading.section} pensée:${thought.number}`,
          heading: `Pensée ${thought.number}`,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(thought.line, boundary, `Pensée ${thought.number}`)
      }
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('pascal-pensees', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------- John Wesley, Sermons (CCEL) */

/**
 * John Wesley, *Sermons on Several Occasions*. The CCEL text opens with a
 * title index whose entries mention the series names, so the slice starts at
 * the series heading that is followed by a real `Sermon N` heading. The volume
 * prints five series (First…Fifth) and 141 consecutive sermons; the printed
 * counts per series are 53, 55, 18, 7 and 8 (measured 2026-11-23). Sermon
 * headings carry the edition's bracketed cross-reference numbers
 * ("Sermon 52 [55] [56]"); only the first number is the work's ordinal.
 */
const wesleySermons: SectionExtractor = {
  sliceTitle: 'Sermons on Several Occasions',
  authorEvidence: 'John Wesley',
  extract(text) {
    const lines = toLines(text)
    const SERIES = /^(First|Second|Third|Fourth|Fifth) Series$/
    const SERMON = /^Sermon (\d+)(?:\s+\[\d+\])*$/

    let start = -1
    for (let i = 0; i < lines.length; i++) {
      const match = SERIES.exec(lines[i].text)
      if (!match) continue
      const next = nextContentLine(lines, i + 1)
      if (next < lines.length && SERMON.test(lines[next].text)) {
        start = i
        break
      }
    }
    if (start < 0) fail('wesley-sermons', 'the body\'s "First Series" heading was not found')

    const end = firstIndex(lines, /^Indexes$/, start + 1)
    if (end < 0) fail('wesley-sermons', 'the "Indexes" end boundary was not found')
    const bodyEnd = trimNavigationBlock(lines, end)

    const seriesHeadings: Array<{ line: number; series: number }> = []
    const expectedNames = ['First', 'Second', 'Third', 'Fourth', 'Fifth']
    for (let i = start; i < bodyEnd; i++) {
      const match = SERIES.exec(lines[i].text)
      if (!match) continue
      const series = expectedNames.indexOf(match[1]) + 1
      if (series !== seriesHeadings.length + 1) {
        fail('wesley-sermons', `series headings are not the expected run: expected ${seriesHeadings.length + 1}`, {
          found: match[1],
        })
      }
      seriesHeadings.push({ line: i, series })
      const next = nextContentLine(lines, i + 1)
      if (next >= bodyEnd || !SERMON.test(lines[next].text)) {
        fail('wesley-sermons', `${match[1]} Series is not followed by a sermon heading`, { line: i })
      }
    }
    if (seriesHeadings.length !== 5) {
      fail('wesley-sermons', `expected 5 series headings, found ${seriesHeadings.length}`, {
        found: seriesHeadings.length,
      })
    }

    const sermons: Array<{ line: number; number: number }> = []
    for (let i = start; i < bodyEnd; i++) {
      const match = SERMON.exec(lines[i].text)
      if (match) sermons.push({ line: i, number: Number(match[1]) })
    }
    if (sermons.length !== 141) {
      fail('wesley-sermons', `expected 141 sermon headings, found ${sermons.length}`, { found: sermons.length })
    }
    assertConsecutive('wesley-sermons', 'sermon headings', sermons.map((entry) => entry.number))

    const expectedPerSeries = [53, 55, 18, 7, 8]
    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    for (let s = 0; s < seriesHeadings.length; s++) {
      const heading = seriesHeadings[s]
      const seriesEnd = s + 1 < seriesHeadings.length ? seriesHeadings[s + 1].line : bodyEnd
      const inSeries = sermons.filter((entry) => entry.line > heading.line && entry.line < seriesEnd)
      if (inSeries.length !== expectedPerSeries[s]) {
        fail(
          'wesley-sermons',
          `${expectedNames[s]} Series prints ${expectedPerSeries[s]} sermons; found ${inSeries.length}`,
          { series: heading.series, expected: expectedPerSeries[s], found: inSeries.length },
        )
      }
      covered[heading.line] = 1
      for (let t = 0; t < inSeries.length; t++) {
        const sermon = inSeries[t]
        const boundary = t + 1 < inSeries.length ? inSeries[t + 1].line : seriesEnd
        const block = headingBlock(lines, sermon.line)
        const body = cleanRange(text, lines, block.after, boundary)
        if (body.length === 0) {
          fail('wesley-sermons', `Sermon ${sermon.number} has no body text`, { number: sermon.number })
        }
        const span = contentSpan(lines, sermon.line, boundary)
        sections.push({
          bookNumber: heading.series,
          chapterNumber: sermon.number,
          sectionNumber: 0,
          structure: `series:${heading.series} sermon:${sermon.number}`,
          heading: `Sermon ${sermon.number}`,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        for (let i = sermon.line; i < boundary; i++) {
          if (covered[i]) fail('wesley-sermons', `Sermon ${sermon.number} overlaps another row at line ${i}`, { line: i })
          covered[i] = 1
        }
      }
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('wesley-sermons', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------ Jeremy Taylor, Holy Living (CCEL, 4 books) */

/**
 * Jeremy Taylor, *The Rule and Exercises of Holy Living*. The CCEL edition
 * prints four chapters, and each chapter's material is divided into Roman
 * `SECTION` headings. Measured 2026-11-23: chapters 1–4 print 3, 6, 4 and 10
 * sections. Chapter I also carries prose before its first section (the printed
 * chapter title and the introduction), which becomes that chapter's opening
 * row, so no prose is dropped. The auto-generated `Indexes` is the hard end.
 */
const taylorHolyLiving: SectionExtractor = {
  sliceTitle: 'Holy Living',
  authorEvidence: 'Jeremy Taylor',
  extract(text) {
    const lines = toLines(text)
    const start = firstIndex(lines, /^HOLY LIVING$/)
    if (start < 0) fail('taylor-holy-living', 'the "HOLY LIVING" title heading was not found')
    const end = firstIndex(lines, /^Indexes$/, start + 1)
    if (end < 0) fail('taylor-holy-living', 'the "Indexes" end boundary was not found')
    const bodyEnd = trimNavigationBlock(lines, end)

    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = start; i < bodyEnd; i++) {
      const match = /^CHAPTER ([IVXL]+)\.?$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
    }
    if (chapters.length !== 4) {
      fail('taylor-holy-living', `expected 4 chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    assertConsecutive('taylor-holy-living', 'chapter headings', chapters.map((entry) => entry.chapter))

    const expectedSections = [3, 6, 4, 10]
    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    // The half-title line before chapter I is printed matter with no body.
    covered[start] = 1
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('taylor-holy-living', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const chapterEnd = c + 1 < chapters.length ? chapters[c + 1].line : bodyEnd
      const subsections: Array<{ line: number; section: number }> = []
      for (let i = chapter.line + 1; i < chapterEnd; i++) {
        const match = /^SECTION ([IVXL]+)\.?$/.exec(lines[i].text)
        if (match) subsections.push({ line: i, section: romanToInt(match[1]) })
      }
      if (subsections.length !== expectedSections[c]) {
        fail(
          'taylor-holy-living',
          `chapter ${chapter.chapter} prints ${expectedSections[c]} sections; found ${subsections.length}`,
          { chapter: chapter.chapter, expected: expectedSections[c], found: subsections.length },
        )
      }
      assertConsecutive(
        'taylor-holy-living',
        `chapter ${chapter.chapter} section headings`,
        subsections.map((entry) => entry.section),
      )

      const chapterBlock = headingBlock(lines, chapter.line)
      const openingEnd = subsections[0].line
      const opening = cleanRange(text, lines, chapterBlock.after, openingEnd)
      if (opening.length === 0) {
        fail('taylor-holy-living', `chapter ${chapter.chapter} prints no opening text`, {
          chapter: chapter.chapter,
        })
      }
      const openingSpan = contentSpan(lines, chapter.line, openingEnd)
      sections.push({
        bookNumber: chapter.chapter,
        chapterNumber: 0,
        sectionNumber: 0,
        structure: `chapter:${chapter.chapter}`,
        heading: chapterBlock.heading,
        text: opening,
        charStart: openingSpan.start,
        charEnd: openingSpan.end,
      })
      claim(chapter.line, openingEnd, `chapter ${chapter.chapter} opening`)

      for (let s = 0; s < subsections.length; s++) {
        const subsection = subsections[s]
        const boundary = s + 1 < subsections.length ? subsections[s + 1].line : chapterEnd
        const block = headingBlock(lines, subsection.line)
        const body = cleanRange(text, lines, block.after, boundary)
        if (body.length === 0) {
          fail('taylor-holy-living', `chapter ${chapter.chapter} section ${subsection.section} has no body`, {
            chapter: chapter.chapter,
            section: subsection.section,
          })
        }
        const span = contentSpan(lines, subsection.line, boundary)
        sections.push({
          bookNumber: chapter.chapter,
          chapterNumber: subsection.section,
          sectionNumber: 0,
          structure: `chapter:${chapter.chapter} section:${subsection.section}`,
          heading: block.heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(subsection.line, boundary, `chapter ${chapter.chapter} section ${subsection.section}`)
      }
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i]) continue
      if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('taylor-holy-living', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------------------- William Law, Serious Call (CCEL, 24 chapters) */

/**
 * William Law, *A Serious Call to a Devout and Holy Life*. The CCEL edition
 * prints the 1729 first edition's 24 chapters as `CHAPTER I` … `CHAPTER XXIV`
 * (no periods), each followed by its printed title and body, and ends at the
 * auto-generated `Indexes`. The chapter count and sequence are gated by
 * `chapteredSlice`, so a short or reordered download fails closed.
 */
const lawSeriousCall = chapteredSlice({
  extractor: 'law-serious-call',
  sliceTitle: 'A Serious Call to a Devout and Holy Life',
  authorEvidence: 'William Law',
  start: /^A SERIOUS CALL TO$/,
  end: /^Indexes$/,
  chapter: /^CHAPTER ([IVXL]+)$/,
  expectedChapters: 24,
  label: 'A Serious Call',
  heading: 'number',
})

/**
 * Theologia Germanica (CCEL `anonymous/theologia`, Winkworth's translation of
 * the 1893 Golden Treasury printing). The body prints `CHAPTER I`–`CHAPTER LIV`
 * consecutively, each followed by its own printed title paragraph, and ends at
 * the volume's `Indexes` apparatus. The editorial front matter before Chapter I
 * (Kingsley's preface and Bunsen's letter) is not part of the work, so the
 * slice begins at the first printed chapter heading.
 */
const theologiaGermanica: SectionExtractor = {
  sliceTitle: 'Theologia Germanica',
  authorEvidence: 'anonymous',
  extract(text) {
    const lines = toLines(text)

    const end = firstIndex(lines, /^ *Indexes *$/)
    if (end < 0) fail('theologia-germanica', 'the volume\'s "Indexes" boundary was not found')
    // The volume's half-title is printed immediately before the first chapter;
    // the same words also occur on the title page near the top of the file, so
    // take the last occurrence before the chapter run.
    let start = -1
    for (let i = end - 1; i >= 0; i--) {
      if (/^Theologia Germanica$/.test(lines[i].text)) {
        start = i
        break
      }
    }
    if (start < 0) fail('theologia-germanica', 'the body\'s "Theologia Germanica" title was not found')

    const chapters: Array<{ line: number; chapter: number }> = []
    for (let i = start + 1; i < end; i++) {
      const match = /^ *CHAPTER ([IVXLC]+)$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
    }
    if (chapters.length !== 54) {
      fail('theologia-germanica', `expected 54 chapter headings, found ${chapters.length}`, {
        found: chapters.length,
      })
    }
    assertConsecutive('theologia-germanica', 'chapter headings', chapters.map((entry) => entry.chapter))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(lines.length)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail('theologia-germanica', `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let c = 0; c < chapters.length; c++) {
      const chapter = chapters[c]
      const boundary = c + 1 < chapters.length ? chapters[c + 1].line : end
      const label = headingBlock(lines, chapter.line)
      const titleStart = nextContentLine(lines, label.after)
      const titleBlock = headingBlock(lines, titleStart)
      if (titleBlock.heading.length === 0 || titleBlock.heading.length > 600) {
        fail('theologia-germanica', `chapter ${chapter.chapter} has no printed title paragraph`, {
          found: titleBlock.heading.slice(0, 80),
        })
      }
      const heading = `${label.heading} ${titleBlock.heading}`
      const body = cleanRange(text, lines, titleBlock.after, boundary)
      if (body.length === 0) {
        fail('theologia-germanica', `chapter ${chapter.chapter} has no body text`, { heading })
      }
      const span = contentSpan(lines, chapter.line, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: chapter.chapter,
        sectionNumber: 0,
        structure: `book:1 chapter:${chapter.chapter}`,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(chapter.line, boundary, `chapter ${chapter.chapter}`)
    }

    for (let i = start + 1; i < end; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail('theologia-germanica', `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* --------------------------------------- Dionysius the Areopagite (CCEL) */

/**
 * The Parker translation of the Dionysian corpus (CCEL `dionysius/works`,
 * 664,383 bytes on 2026-11-24) is one volume in two parts, and each part holds
 * several treatises. Part II prints *The Heavenly Hierarchy* and *The
 * Ecclesiastical Hierarchy*, one after the other, both divided into Latin
 * `CAPUT` chapters. This is the verified public-domain edition: its own title
 * page names `REV. JOHN PARKER, M.A.` and `James Parker and Co, ... 1899`, and
 * its opening sentence reads "whilst going forth lovingly to the objects of its
 * forethought", where CCEL's unattributed standalone *Celestial Hierarchy*
 * reads "while going forth with love in various ways". The standalone text is
 * NOT this translation and must never be substituted for it.
 *
 * The volume's CAPUT chapters are long: the edition sets no chapter title as a
 * heading, so each CAPUT's printed title is the first paragraph of its body and
 * the row is named by the CAPUT itself ("Caput IV"). The printed `Section`
 * rubrics inside a CAPUT are not extracted: the Ecclesiastical Hierarchy
 * restarts that numbering inside CAPUT II (two runs of I-VIII), CAPUT V (I-VII,
 * then I-VIII) and CAPUT VI (I-III, then I-VI), so a section-level address would
 * have to invent a disambiguator. They stay in the body, exactly as printed.
 *
 * The stored region is the work's own title line through the last line of its
 * last CAPUT; the volume's front matter above the title (Part II's title page,
 * Parker's essay) and the apparatus after it (the Appendix) are not part of the
 * work. A CAPUT heading may never be missing, reordered or repeated, and every
 * non-blank line after the title must belong to exactly one CAPUT row.
 */
interface CaputVolume {
  extractor: SectionExtractorId
  /** The heading the slice states about itself; the identity gate reads it. */
  sliceTitle: string
  /** The author name the slice's own front matter gives. */
  authorEvidence: string
  /** The work's own title line, e.g. `HEAVENLY HIERARCHY.`. */
  start: RegExp
  /** The next work's title (`ECCLESIASTICAL HIERARCHY.`) or the volume's `APPENDIX.`. */
  end: RegExp
  /** The printed CAPUT headings the edition must supply. */
  caputs: number
  /** Human label for error messages. */
  label: string
}

const DIONYSIUS_CAPUT = /^CAPUT ([IVXLC]+)\.$/

function caputVolume(spec: CaputVolume): SectionExtractor {
  return {
    sliceTitle: spec.sliceTitle,
    authorEvidence: spec.authorEvidence,
    extract(text) {
      const lines = toLines(text)

      const start = firstIndex(lines, spec.start)
      if (start < 0) fail(spec.extractor, `the ${spec.label} title line was not found`)
      const end = firstIndex(lines, spec.end, start + 1)
      if (end < 0) {
        fail(spec.extractor, `the boundary after ${spec.label} was not found; the slice has no end`)
      }
      if (end <= start) fail(spec.extractor, `the ${spec.label} slice end precedes its start`)

      const caputs: Array<{ line: number; caput: number; roman: string }> = []
      for (let i = start + 1; i < end; i++) {
        const match = DIONYSIUS_CAPUT.exec(lines[i].text)
        if (match) caputs.push({ line: i, caput: romanToInt(match[1]), roman: match[1] })
      }
      if (caputs.length !== spec.caputs) {
        fail(spec.extractor, `expected ${spec.caputs} CAPUT headings, found ${caputs.length}`, {
          found: caputs.length,
        })
      }
      assertConsecutive(
        spec.extractor,
        `${spec.label} CAPUT headings`,
        caputs.map((entry) => entry.caput),
      )

      // Nothing but rules and blanks may sit between the work's title line and
      // its first CAPUT: the title block above it is the volume's, and a preface
      // inserted here would otherwise be dropped without a word.
      const firstCaput = caputs[0].line
      for (let i = start + 1; i < firstCaput; i++) {
        if (lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(
          spec.extractor,
          `line ${i} sits between the ${spec.label} title and CAPUT I: ${lines[i].text.slice(0, 80)}`,
          { line: i },
        )
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(lines.length)
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          covered[i] = 1
        }
      }

      for (let c = 0; c < caputs.length; c++) {
        const caput = caputs[c]
        const boundary = c + 1 < caputs.length ? caputs[c + 1].line : end
        const label = headingBlock(lines, caput.line)
        if (label.heading !== `CAPUT ${caput.roman}.`) {
          fail(spec.extractor, `the CAPUT ${caput.roman} heading does not read back as printed`, {
            found: label.heading,
          })
        }
        const body = cleanRange(text, lines, label.after, boundary)
        if (body.length === 0) {
          fail(spec.extractor, `${spec.label} CAPUT ${caput.roman} has no body before its next boundary`)
        }
        const span = contentSpan(lines, caput.line, boundary)
        sections.push({
          bookNumber: 1,
          chapterNumber: caput.caput,
          sectionNumber: 0,
          structure: `caput:${caput.caput}`,
          heading: label.heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(caput.line, boundary, `CAPUT ${caput.roman}`)
      }

      for (let i = start + 1; i < end; i++) {
        if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

/**
 * *The Heavenly Hierarchy* (Part II, pp. 1-66): `CAPUT I.`-`CAPUT XV.`, ending
 * where the volume prints the next work's half-title. CAPUTs V, VI and XIV
 * print no `Section` rubric; their body is continuous prose, and nothing here
 * depends on the rubrics.
 */
const heavenlyHierarchy = caputVolume({
  extractor: 'dionysius-heavenly-hierarchy',
  sliceTitle: 'The Heavenly Hierarchy',
  authorEvidence: 'Dionysius the Areopagite',
  start: /^HEAVENLY HIERARCHY\.$/,
  end: /^ECCLESIASTICAL HIERARCHY\.$/,
  caputs: 15,
  label: 'Heavenly Hierarchy',
})

/**
 * *The Ecclesiastical Hierarchy* (Part II, pp. 67-162): `CAPUT I.`-`CAPUT VII.`,
 * ending at the volume's `APPENDIX.` (the lists of bishops). The seven CAPUTs
 * print the same `Section` numbering more than once inside CAPUT II-VII; those
 * rubrics stay in the body because they cannot address a row without an invented
 * disambiguator.
 */
const ecclesiasticalHierarchy = caputVolume({
  extractor: 'dionysius-ecclesiastical-hierarchy',
  sliceTitle: 'The Ecclesiastical Hierarchy',
  authorEvidence: 'Dionysius the Areopagite',
  start: /^ECCLESIASTICAL HIERARCHY\.$/,
  end: /^APPENDIX\.$/,
  caputs: 7,
  label: 'Ecclesiastical Hierarchy',
})

/* ------------------------------------------- Book-and-chapter slice volumes */

/**
 * A work printed as numbered books, each divided into numbered chapters, inside
 * a volume that holds other works. Two sources use this shape: Cassian's
 * *Institutes* (NPNF2-11, books I-XII) and Lactantius' *Divine Institutes*
 * (ANF07, books I-VII). The book and chapter numbers are the edition's own; the
 * extractor stores the printed heading verbatim so the stored characters are
 * the source's characters.
 *
 * The slice begins at the work's own title line and ends at the next work's
 * title. A book's printed title line, and an edition's repeated running head
 * (`the divine institutes`), are claimed by that book's opening row, never
 * dropped: the row's body is the printed lines between the book heading and the
 * first chapter, so every non-blank line belongs to exactly one row.
 *
 * Book VI of the *Institutes* is printed with no chapters — the translator's
 * note "We have thought best to omit altogether the translation of this book."
 * is the whole book. It is stored as a book-opening row, so the omission is
 * visible in the data instead of being a silent gap in the numbering.
 */
interface BookedVolume {
  extractor: SectionExtractorId
  sliceTitle: string
  authorEvidence: string
  /** The work's own title line. */
  start: RegExp
  /** The next work's title line, or the volume's marker for it. */
  end: RegExp
  /** The printed book heading; group 1 is the book's Roman numeral. */
  bookHeading: RegExp
  /** The printed book numbers, in reading order. */
  books: readonly number[]
  /** The printed chapter heading; group 1 is the chapter's Roman numeral. */
  chapterHeading: RegExp
  /** The chapter number each book's first heading prints. */
  chapterStarts: readonly number[]
  /** The printed chapter count, one per book. */
  chapterCounts: readonly number[]
  /**
   * A running head the edition repeats before some books (`the divine
   * institutes`). When present, the nearest one above a book heading opens that
   * book's row; it is printed text and must be claimed by a row.
   */
  runningHead?: RegExp
  /**
   * The word the edition prints for a top-level division. Severus' *Dialogues*
   * prints `Dialogue I.`, not `Book I.`, and the stored `structure` must say
   * what the edition says rather than translating it.
   */
  bookUnit?: 'book' | 'dialogue'
  /**
   * The word the edition prints for the division `chapterHeading` matches. The
   * *Apostolic Constitutions* prints `Sec. I.--`, so its stored rows say
   * `section:N`; calling that a chapter would name a unit the edition never
   * prints.
   */
  unit?: 'chapter' | 'section'
  label: string
}

function bookedVolume(spec: BookedVolume): SectionExtractor {
  return {
    sliceTitle: spec.sliceTitle,
    authorEvidence: spec.authorEvidence,
    extract(text) {
      const lines = toLines(text)
      const nav = navigationSpans(lines)

      const start = firstHeading(lines, spec.start, 0, nav)
      if (start < 0) fail(spec.extractor, `the ${spec.label} title line was not found`)
      const end = firstHeading(lines, spec.end, start + 1, nav)
      if (end < 0) {
        fail(spec.extractor, `the next work's title after ${spec.label} was not found; the slice has no end boundary`)
      }
      if (end <= start) fail(spec.extractor, `the ${spec.label} slice end precedes its start`)
      const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

      const bookLines: Array<{ line: number; book: number }> = []
      for (let i = start + 1; i < bodyEnd; i++) {
        const match = spec.bookHeading.exec(lines[i].text)
        if (match) bookLines.push({ line: i, book: romanToInt(match[1]) })
      }
      if (bookLines.length !== spec.books.length) {
        fail(spec.extractor, `expected ${spec.books.length} printed book headings, found ${bookLines.length}`, {
          books: bookLines.map((entry) => entry.book),
        })
      }
      for (let b = 0; b < bookLines.length; b++) {
        if (bookLines[b].book !== spec.books[b]) {
          fail(spec.extractor, `printed book ${b + 1} reads as book ${bookLines[b].book}, expected ${spec.books[b]}`, {
            index: b,
            found: bookLines[b].book,
            expected: spec.books[b],
          })
        }
      }

      // The printed title/running-head line that opens a book's page. For the
      // first book it is the work's own title line; for later books it is the
      // nearest matching line above the heading, or the heading itself.
      const openFrom = (b: number): number => {
        if (b === 0) return start
        if (!spec.runningHead) return bookLines[b].line
        for (let k = bookLines[b].line - 1; k >= Math.max(0, bookLines[b].line - 8); k--) {
          if (lines[k].text.length === 0 || RULE_LINE.test(lines[k].text)) continue
          return spec.runningHead.test(lines[k].text) ? k : bookLines[b].line
        }
        return bookLines[b].line
      }

      const chaptersPerBook: Array<Array<{ line: number; chapter: number }>> = []
      for (let b = 0; b < bookLines.length; b++) {
        const bookEnd = b + 1 < bookLines.length ? openFrom(b + 1) : bodyEnd
        const chapters: Array<{ line: number; chapter: number }> = []
        for (let i = bookLines[b].line + 1; i < bookEnd; i++) {
          const match = spec.chapterHeading.exec(lines[i].text)
          if (match) chapters.push({ line: i, chapter: romanToInt(match[1]) })
        }
        if (chapters.length !== spec.chapterCounts[b]) {
          fail(
            spec.extractor,
            `book ${bookLines[b].book} has ${chapters.length} chapter headings, expected ${spec.chapterCounts[b]}`,
            { book: bookLines[b].book, expected: spec.chapterCounts[b], found: chapters.length },
          )
        }
        for (let c = 0; c < chapters.length; c++) {
          if (chapters[c].chapter !== spec.chapterStarts[b] + c) {
            fail(
              spec.extractor,
              `book ${bookLines[b].book} chapter headings are not consecutive: expected ${spec.chapterStarts[b] + c}, found ${chapters[c].chapter}`,
              { book: bookLines[b].book, expected: spec.chapterStarts[b] + c, found: chapters[c].chapter },
            )
          }
        }
        chaptersPerBook.push(chapters)
      }

      const sections: ExtractedSection[] = []
      const covered = new Uint8Array(bodyEnd)
      let cursor = start
      const claim = (fromLine: number, toLine: number, label: string): void => {
        for (let i = fromLine; i < toLine; i++) {
          if (covered[i]) fail(spec.extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
          covered[i] = 1
        }
      }
      const expectFrom = (fromLine: number, label: string): void => {
        if (fromLine !== cursor) {
          fail(spec.extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
        }
      }
      const push = (
        bookNumber: number,
        chapterNumber: number,
        heading: string,
        body: string,
        fromLine: number,
        toLine: number,
      ): void => {
        if (body.length === 0) fail(spec.extractor, `${spec.label} ${bookNumber}/${chapterNumber} has no body text`, { heading })
        const span = contentSpan(lines, fromLine, toLine)
        sections.push({
          bookNumber,
          chapterNumber,
          sectionNumber: 0,
          structure: [
            `${spec.bookUnit ?? 'book'}:${bookNumber}`,
            chapterNumber > 0 ? `${spec.unit ?? 'chapter'}:${chapterNumber}` : null,
          ]
            .filter(Boolean)
            .join(' '),
          heading,
          text: body,
          charStart: span.start,
          charEnd: span.end,
        })
        claim(fromLine, toLine, `${bookNumber}/${chapterNumber}`)
        cursor = toLine
      }

      for (let b = 0; b < bookLines.length; b++) {
        const bookNumber = bookLines[b].book
        const chapters = chaptersPerBook[b]
        const from = openFrom(b)
        const bookLine = bookLines[b].line
        const bookBlock = headingBlock(lines, bookLine)
        const bookEnd = b + 1 < bookLines.length ? openFrom(b + 1) : bodyEnd
        const firstChapter = chapters.length > 0 ? chapters[0].line : bookEnd
        const hasPreamble = from < bookLine
        const hasOpening = hasPreamble || chapters.length === 0 || nextContentLine(lines, bookBlock.after) < firstChapter

        if (hasOpening) {
          expectFrom(from, `book ${bookNumber} opening`)
          const pieces: string[] = []
          if (hasPreamble) pieces.push(cleanRange(text, lines, from, bookLine))
          const afterBook = cleanRange(text, lines, bookBlock.after, firstChapter)
          if (afterBook.length > 0) pieces.push(afterBook)
          push(bookNumber, 0, bookBlock.heading, pieces.filter((piece) => piece.length > 0).join('\n\n'), from, firstChapter)
        }

        for (let c = 0; c < chapters.length; c++) {
          const chapter = chapters[c]
          const boundary = c + 1 < chapters.length ? chapters[c + 1].line : bookEnd
          const claimFrom = c === 0 && !hasOpening ? from : chapter.line
          expectFrom(claimFrom, `book ${bookNumber} chapter ${chapter.chapter}`)
          const chapterBlock = headingBlock(lines, chapter.line)
          const body = [
            claimFrom < chapter.line ? cleanRange(text, lines, claimFrom, chapter.line) : '',
            cleanRange(text, lines, chapterBlock.after, boundary),
          ]
            .filter((piece) => piece.length > 0)
            .join('\n\n')
          push(bookNumber, chapter.chapter, chapterBlock.heading, body, claimFrom, boundary)
        }
      }

      if (cursor !== bodyEnd) {
        fail(spec.extractor, `the last row ends at line ${cursor}, expected the slice end at ${bodyEnd}`, { cursor, bodyEnd })
      }
      for (let i = start; i < bodyEnd; i++) {
        if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
        fail(spec.extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
      }

      return sections
    },
  }
}

/**
 * NPNF2-11 prints John Cassian's *Institutes* as the "Twelve Books ... on the
 * Institutes of the Coenobia, and the Remedies for the Eight Principal Faults",
 * translated by Edgar C. S. Gibson. The volume also holds Sulpitius Severus,
 * Vincent of Lerins, the *Conferences* and the *Seven Books against Nestorius*;
 * the slice runs from the Institutes' own title to the Conferences' title.
 *
 * Book VI is not translated (Gibson's note, measured 2026-11-24): it has no
 * chapters and is stored as its own opening row. The chapter counts below were
 * measured from the downloaded bytes, not assumed:
 * 11 / 18 / 12 / 43 / 41 / 0 / 31 / 22 / 13 / 25 / 19 / 33.
 */
const cassianInstitutes = bookedVolume({
  extractor: 'npnf211-cassian-institutes',
  sliceTitle: 'The Twelve Books of John Cassian on the Institutes of the Coenobia, and the Remedies for the Eight Principal Faults',
  authorEvidence: 'John Cassian',
  start: /^The Twelve Books of John Cassian$/,
  end: /^The Conferences of John Cassian\.$/,
  bookHeading: /^Book ([IVXLC]+)\.$/,
  books: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  chapterHeading: /^Chapter ([IVXLC]+)\./,
  chapterStarts: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  chapterCounts: [11, 18, 12, 43, 41, 0, 31, 22, 13, 25, 19, 33],
  label: 'Cassian Institutes',
})

/**
 * ANF07 prints Lactantius' *Divine Institutes* as seven books. The edition's
 * chapter headings vary in case and abbreviation ("Chap. i.--", "Chapter IV.--",
 * "CHAP. XVI.--"), and the running head "the divine institutes" recurs above
 * Books III-VI; both shapes are the source's own, so the heading regex is
 * case-insensitive and the running head is claimed by each book's opening row.
 *
 * Measured chapter counts (2026-11-24): 23 / 20 / 30 / 30 / 24 / 25 / 27. The
 * apparent gaps in an earlier count (Book I ch. VII, Book IV ch. IV, Book V
 * ch. XI and XIII) were heading-spelling variants, not missing chapters; the
 * gate below proves each book's run is consecutive.
 */
const lactantiusInstitutes = bookedVolume({
  extractor: 'anf07-lactantius',
  sliceTitle: 'The Divine Institutes',
  authorEvidence: 'Lactantius',
  start: /^the divine institutes$/i,
  end: /^The Epitome of the Divine Institutes\.$/,
  bookHeading: /^Book ([IVXLC]+)\.$/i,
  books: [1, 2, 3, 4, 5, 6, 7],
  chapterHeading: /^Chap(?:ter)?\.?\s*([IVXLC]+)\.?(?:\s*\[\d+\])?\s*--/i,
  chapterStarts: [1, 1, 1, 1, 1, 1, 1],
  chapterCounts: [23, 20, 30, 30, 24, 25, 27],
  runningHead: /^the divine institutes$/i,
  label: 'Lactantius Divine Institutes',
})

/* ------------------------------------------- ANF07: Apostolic Constitutions */

/**
 * The *Apostolic Constitutions* is the fourth-century church order that ANF07
 * prints between the *Teaching of the Twelve Apostles* apparatus and the
 * separate *Ecclesiastical Canons of the Same Holy Apostles*. The volume heads
 * it `Constitutions of the Holy Apostles. [2523]` and brackets the editor,
 * `[Edited, with Notes, by James Donaldson, D.D.]`; Donaldson's Introductory
 * Notice says the English is Whiston's, "republished, with considerable
 * alterations."
 *
 * The work's own body title is the running-head line
 * `constitutions of the holy apostles. [2537]`, which is the first line after
 * that Notice; the slice starts there, exactly as the Lactantius slice in the
 * same volume starts at `the divine institutes` after the same kind of notice.
 * It ends at the Canons' own title, which the volume prints as a separate work.
 *
 * Each book is divided into printed `Sec. I.--Title.` divisions; the numbered
 * paragraphs inside a section are the chapters the tradition cites (Book II
 * prints 63), and they stay in the body exactly as Chrysostom's homilies keep
 * their internal divisions. The stored unit is the printed Section, so the row
 * says `section:N` rather than calling it a chapter. Measured section counts
 * from the downloaded bytes (2026-11-25): 3 / 8 / 2 / 2 / 3 / 6 / 5 / 5.
 */
const apostolicConstitutions = bookedVolume({
  extractor: 'anf07-constitutions',
  sliceTitle: 'The Apostolic Constitutions',
  authorEvidence: 'Clement, bishop and citizen of Rome',
  start: /^constitutions of the holy apostles\.(?: \[\d+\])?$/,
  end: /^The Ecclesiastical Canons of the Same Holy Apostles\.(?: \[\d+\])?$/,
  bookHeading: /^Book ([IVXLC]+)\.$/,
  books: [1, 2, 3, 4, 5, 6, 7, 8],
  chapterHeading: /^Sec\. ([IVXLC]+)\.--/,
  chapterStarts: [1, 1, 1, 1, 1, 1, 1, 1],
  chapterCounts: [3, 8, 2, 2, 3, 6, 5, 5],
  unit: 'section',
  label: 'Apostolic Constitutions',
})

/* ---------------------------------------------- NPNF2-11: Sulpitius Severus */

/**
 * NPNF2-11 opens with the *Works of Sulpitius Severus* under its own part title
 * page ("Translated, with preface, and notes, by / Rev. Alexander Roberts,
 * D.D."), then the editor's Life, *On the Life of St. Martin*, the *Letters*
 * and the *Dialogues*. Two slices are taken from that run, and each names the
 * next work as its end boundary so neither can swallow the other.
 *
 * *On the Life of St. Martin* contradicts the note in
 * `docs/research/2026-11-24-angelology-demonology-exorcism.md`, which recorded
 * that the Life has no chapter headings: it prints `Preface to Desiderius.` and
 * then `Chapter I.` through `Chapter XXVII.`, each followed by its own title
 * line. The chapter headings are the edition's own (`Chapter I.`), so the
 * heading is stored verbatim; the title line below it is the first line of the
 * row's body. Every non-blank line from the work's title to the Letters' title
 * is claimed by exactly one row.
 */
const severusLife: SectionExtractor = {
  sliceTitle: 'On the Life of St. Martin',
  authorEvidence: 'Sulpitius Severus',
  extract(text) {
    const extractor: SectionExtractorId = 'npnf211-severus-life'
    const lines = toLines(text)
    const nav = navigationSpans(lines)

    const start = firstHeading(lines, /^On the Life of St\. Martin\.$/, 0, nav)
    if (start < 0) fail(extractor, 'the "On the Life of St. Martin." title line was not found')
    const end = firstHeading(lines, /^The Letters of Sulpitius Severus\.$/, start + 1, nav)
    if (end < 0) {
      fail(extractor, "the next work's title (\"The Letters of Sulpitius Severus\") was not found; the slice has no end")
    }
    if (end <= start) fail(extractor, 'the Life slice end precedes its start')
    const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

    const chapters: Array<{ line: number; chapter: number; roman: string }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = /^Chapter ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) chapters.push({ line: i, chapter: romanToInt(match[1]), roman: match[1] })
    }
    if (chapters.length !== 27) {
      fail(extractor, `expected 27 printed chapter headings, found ${chapters.length}`, { found: chapters.length })
    }
    assertConsecutive(extractor, 'chapters', chapters.map((entry) => entry.chapter))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    let cursor = start
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const push = (
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
    ): void => {
      if (body.length === 0) fail(extractor, `the Life ${chapterNumber}/${heading} has no body text`, { heading })
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber: 1,
        chapterNumber,
        sectionNumber: 0,
        structure: chapterNumber > 0 ? `book:1 chapter:${chapterNumber}` : 'book:1',
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, `${chapterNumber} ${heading}`)
      cursor = toLine
    }

    // The work's own title is the preface row's heading, so the printed title is
    // claimed once; the Preface to Desiderius and its note begin the body.
    const title = headingBlock(lines, start)
    const firstChapter = chapters[0].line
    push(0, title.heading, cleanRange(text, lines, title.after, firstChapter), start, firstChapter)

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i]
      const boundary = i + 1 < chapters.length ? chapters[i + 1].line : bodyEnd
      if (chapter.line !== cursor) {
        fail(extractor, `chapter ${chapter.roman} starts at line ${chapter.line}, expected ${cursor}`, {
          line: chapter.line,
          cursor,
        })
      }
      const block = headingBlock(lines, chapter.line)
      push(chapter.chapter, block.heading, cleanRange(text, lines, block.after, boundary), chapter.line, boundary)
    }

    if (cursor !== bodyEnd) {
      fail(extractor, `the last row ends at line ${cursor}, expected the slice end at ${bodyEnd}`, { cursor, bodyEnd })
    }
    for (let i = start; i < bodyEnd; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/**
 * *The Dialogues of Sulpitius Severus* print three `Dialogue I.`-`Dialogue III.`
 * divisions, each with its own subtitle and its own chapter run (27 / 14 / 18).
 * The chapter numbering restarts in every Dialogue, so the Dialogue is the book
 * and the row says `dialogue:N`. The slice ends at the separate *Doubtful
 * Letters of Sulpitius Severus*, which the volume prints next.
 */
const severusDialogues = bookedVolume({
  extractor: 'npnf211-severus-dialogues',
  sliceTitle: 'Dialogues of Sulpitius Severus',
  authorEvidence: 'Sulpitius Severus',
  start: /^Dialogues of Sulpitius Severus\.$/,
  end: /^The Doubtful Letters Of Sulpitius Severus\.$/,
  bookHeading: /^Dialogue ([IVXLC]+)\.$/,
  books: [1, 2, 3],
  chapterHeading: /^Chapter ([IVXLC]+)\.$/,
  chapterStarts: [1, 1, 1],
  chapterCounts: [27, 14, 18],
  bookUnit: 'dialogue',
  label: 'Sulpitius Severus Dialogues',
})

/* ------------------------------------------------- NPNF2-11: Conferences */

const CASSIAN_PART = /^Part ([IVXLC]+)\.$/
const CASSIAN_CONFERENCE = /^([IVXLC]+)\.\s+.*\bConference of Abbot\b/

/**
 * *The Conferences of John Cassian* (NPNF2-11, Gibson) is printed in three
 * Parts: I (Conferences I-X), II (XI-XVII) and III (XVIII-XXIV). Each Part opens
 * with its own `Part N.` heading, a contents line and a Preface; each Conference
 * then prints a chaptered discourse. The row is the Conference — the unit the
 * edition and the later tradition cite ("Conference XIV") — and its printed
 * chapters stay in the body, exactly as Chrysostom's homilies store their
 * internal divisions.
 *
 * Two Conferences are not translated in this edition: XII prints only "Not
 * translated." and XXII only "This Conference is omitted." Both are stored as
 * rows with their headings and that sentence, so the gap is visible and the
 * printed numbering I-XXIV stays complete.
 *
 * The slice ends at the next work's half-title, `THE SEVEN BOOKS OF JOHN
 * CASSIAN` (the *Against Nestorius*), whose Preface follows it.
 */
const cassianConferences: SectionExtractor = {
  sliceTitle: 'The Conferences of John Cassian',
  authorEvidence: 'John Cassian',
  extract(text) {
    const extractor: SectionExtractorId = 'npnf211-cassian-conferences'
    const lines = toLines(text)
    const nav = navigationSpans(lines)

    const start = firstHeading(lines, /^The Conferences of John Cassian\.$/, 0, nav)
    if (start < 0) fail(extractor, 'the Conferences title line was not found')

    const end = firstHeading(lines, /^THE SEVEN BOOKS OF JOHN CASSIAN$/, start + 1, nav)
    if (end < 0) {
      fail(extractor, "the next work's title (the Seven Books against Nestorius) was not found; the slice has no end")
    }
    const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

    const parts: Array<{ line: number; part: number }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = CASSIAN_PART.exec(lines[i].text)
      if (match) parts.push({ line: i, part: romanToInt(match[1]) })
    }
    if (parts.length !== 3) fail(extractor, `expected 3 printed Parts, found ${parts.length}`, { found: parts.length })
    for (let p = 0; p < parts.length; p++) {
      if (parts[p].part !== p + 1) {
        fail(extractor, `printed Part ${p + 1} reads as ${parts[p].part}`, { index: p, found: parts[p].part })
      }
    }

    const conferences: Array<{ line: number; conference: number; part: number }> = []
    for (let i = start + 1; i < bodyEnd; i++) {
      const match = CASSIAN_CONFERENCE.exec(lines[i].text)
      if (!match) continue
      const conference = romanToInt(match[1])
      let part = 0
      for (const candidate of parts) if (candidate.line < i) part = candidate.part
      conferences.push({ line: i, conference, part })
    }
    if (conferences.length !== 24) {
      fail(extractor, `expected 24 printed Conferences, found ${conferences.length}`, {
        found: conferences.length,
        conferences: conferences.map((entry) => entry.conference),
      })
    }
    assertConsecutive(extractor, 'Conferences', conferences.map((entry) => entry.conference))
    const partCounts = [10, 7, 7]
    const partStarts = [1, 11, 18]
    for (let p = 0; p < parts.length; p++) {
      const inPart = conferences.filter((entry) => entry.part === p + 1)
      if (inPart.length !== partCounts[p]) {
        fail(extractor, `Part ${p + 1} prints ${inPart.length} Conferences, expected ${partCounts[p]}`, {
          part: p + 1,
          expected: partCounts[p],
          found: inPart.length,
        })
      }
      for (let c = 0; c < inPart.length; c++) {
        if (inPart[c].conference !== partStarts[p] + c) {
          fail(extractor, `Part ${p + 1} Conference numbering is not consecutive`, {
            part: p + 1,
            expected: partStarts[p] + c,
            found: inPart[c].conference,
          })
        }
      }
    }

    // The Part's page opens with the volume's title line; for Parts II and III
    // that line recurs above the Part heading.
    const partOpenFrom = (p: number): number => {
      if (p === 0) return start
      for (let k = parts[p].line - 1; k >= Math.max(0, parts[p].line - 8); k--) {
        if (lines[k].text.length === 0 || RULE_LINE.test(lines[k].text)) continue
        return lines[k].text === 'The Conferences of John Cassian.' ? k : parts[p].line
      }
      return parts[p].line
    }

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    let cursor = start
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const expectFrom = (fromLine: number, label: string): void => {
      if (fromLine !== cursor) fail(extractor, `${label} starts at line ${fromLine}, expected ${cursor}`, { fromLine, cursor })
    }
    const push = (
      bookNumber: number,
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
      structure: string,
    ): void => {
      if (body.length === 0) fail(extractor, `${structure} has no body text`, { heading })
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber,
        chapterNumber,
        sectionNumber: 0,
        structure,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, structure)
      cursor = toLine
    }

    for (let p = 0; p < parts.length; p++) {
      const partNumber = parts[p].part
      const from = partOpenFrom(p)
      const block = headingBlock(lines, parts[p].line)
      const inPart = conferences.filter((entry) => entry.part === partNumber)
      const firstConference = inPart[0].line
      const partEnd = p + 1 < parts.length ? partOpenFrom(p + 1) : bodyEnd

      expectFrom(from, `Part ${partNumber} opening`)
      const pieces: string[] = []
      if (from < parts[p].line) pieces.push(cleanRange(text, lines, from, parts[p].line))
      const afterHeading = cleanRange(text, lines, block.after, firstConference)
      if (afterHeading.length > 0) pieces.push(afterHeading)
      push(partNumber, 0, block.heading, pieces.filter((piece) => piece.length > 0).join('\n\n'), from, firstConference, `part:${partNumber}`)

      for (let c = 0; c < inPart.length; c++) {
        const conference = inPart[c]
        const boundary = c + 1 < inPart.length ? inPart[c + 1].line : partEnd
        const conferenceBlock = headingBlock(lines, conference.line)
        expectFrom(conference.line, `Conference ${conference.conference}`)
        const body = cleanRange(text, lines, conferenceBlock.after, boundary)
        push(
          partNumber,
          conference.conference,
          conferenceBlock.heading,
          body,
          conference.line,
          boundary,
          `part:${partNumber} conference:${conference.conference}`,
        )
      }
    }

    if (cursor !== bodyEnd) {
      fail(extractor, `the last row ends at line ${cursor}, expected the slice end at ${bodyEnd}`, { cursor, bodyEnd })
    }
    for (let i = start; i < bodyEnd; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ---------------------------------------------------------------- ANF02: Athenagoras */

/**
 * ANF02 holds five authors. Athenagoras' *Plea for the Christians* prints its own
 * title, the imperial address, then `Chapter I.--` to `Chapter XXXVII.--`; the
 * next work (*On the Resurrection*) prints its own `Chapter I.--`, so the end
 * anchor is that work's title, never a chapter number. The Plea's own title line
 * carries a footnote mark (`A Plea [698] For the Christians`); it is stored as
 * the opening row's printed heading, so no printed character is dropped.
 */
const athenagorasPlea = chapteredSlice({
  extractor: 'anf02-athenagoras',
  sliceTitle: 'A Plea for the Christians',
  authorEvidence: 'Athenagoras the Athenian',
  start: /^A Plea(?: \[\d+\])? For the Christians$/,
  // The Plea's title carries footnote [698], whose definition the volume prints
  // just before the next work's breadcrumb. Anchoring on the title would drop
  // that printed note, so the boundary is the breadcrumb itself; the audit
  // records the two lines between them.
  end: /^athenagoras treatise anf02 athenagoras_treatise The Treatise of$/,
  chapter: /^Chapter ([IVXLC]+)\.--/,
  expectedChapters: 37,
  label: 'Athenagoras Plea',
  heading: 'source',
  preface: { pattern: /^A Plea(?: \[\d+\])? For the Christians$/, heading: 'source' },
})

/* ------------------------------------------------------------ NPNF2-07: Cyril */

/**
 * NPNF2-07 prints Cyril's *Catechetical Lectures* as the Procatechesis, then
 * Lectures I-XXIII. Lecture I is headed `FIRST CATECHETICAL LECTURE` in words,
 * not `Lecture I.` — the only heading in the run that does not print a numeral —
 * so the extractor accepts that line as lecture 1 and requires Lectures II-XXIII
 * to follow consecutively. The slice ends at the next work's half-title,
 * `Select Orations` (Gregory Nazianzen).
 */
const cyrilLectures: SectionExtractor = {
  sliceTitle: 'The Catechetical Lectures of S. Cyril, Archbishop of Jerusalem',
  authorEvidence: 'Cyril, Archbishop of Jerusalem',
  extract(text) {
    const extractor: SectionExtractorId = 'npnf207-cyril'
    const lines = toLines(text)

    const procatechesisLine = firstIndex(lines, /^PROCATECHESIS,$/)
    if (procatechesisLine < 0) fail(extractor, 'the Procatechesis heading was not found')

    // The work's title is a display block printed immediately above the
    // Procatechesis heading: "The / Catechetical Lectures / of / S. Cyril, /
    // Archbishop of Jerusalem." Search backwards from the Procatechesis (the
    // volume's own title page also prints "Catechetical Lectures", far above)
    // and walk back to the leading "The" so the title is stored, not cut off.
    let start = -1
    for (let k = procatechesisLine - 1; k >= Math.max(0, procatechesisLine - 20); k--) {
      if (lines[k].text !== 'Catechetical Lectures') continue
      for (let j = k - 1; j >= Math.max(0, k - 4); j--) {
        if (lines[j].text.length === 0) continue
        start = lines[j].text === 'The' ? j : k
        break
      }
      break
    }
    if (start < 0) fail(extractor, 'the Catechetical Lectures title block was not found above the Procatechesis')
    if (start === procatechesisLine) fail(extractor, 'the Catechetical Lectures title block is empty')
    const end = firstIndex(lines, /^Select Orations$/, start + 1)
    if (end < 0) fail(extractor, "the next work's half-title after the Lectures was not found; the slice has no end")
    if (end <= start) fail(extractor, 'the Lectures slice end precedes its start')
    const bodyEnd = Math.max(start + 1, trimNavigationBlock(lines, end))

    const firstLecture = firstIndex(lines, /^FIRST CATECHETICAL LECTURE$/, start + 1)
    if (firstLecture < 0 || firstLecture >= bodyEnd) {
      fail(extractor, 'the FIRST CATECHETICAL LECTURE heading was not found after the Procatechesis')
    }
    const lectures: Array<{ line: number; lecture: number }> = [{ line: firstLecture, lecture: 1 }]
    for (let i = firstLecture + 1; i < bodyEnd; i++) {
      const match = /^Lecture ([IVXLC]+)\.$/.exec(lines[i].text)
      if (match) lectures.push({ line: i, lecture: romanToInt(match[1]) })
    }
    if (lectures.length !== 23) {
      fail(extractor, `expected 23 lectures after the Procatechesis, found ${lectures.length}`, {
        found: lectures.length,
        lectures: lectures.map((entry) => entry.lecture),
      })
    }
    assertConsecutive(extractor, 'Catechetical Lectures', lectures.map((entry) => entry.lecture))

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(bodyEnd)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }
    const push = (
      chapterNumber: number,
      heading: string,
      body: string,
      fromLine: number,
      toLine: number,
      structure: string,
    ): void => {
      if (body.length === 0) fail(extractor, `${structure} has no body text`, { heading })
      if (
        !Number.isInteger(fromLine) ||
        !Number.isInteger(toLine) ||
        fromLine < 0 ||
        toLine > lines.length ||
        fromLine >= toLine
      ) {
        fail(extractor, `${structure} span ${fromLine}..${toLine} is outside the ${lines.length}-line slice`)
      }
      const span = contentSpan(lines, fromLine, toLine)
      sections.push({
        bookNumber: 1,
        chapterNumber,
        sectionNumber: 0,
        structure,
        heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(fromLine, toLine, structure)
    }

    const procatechesis = headingBlock(lines, procatechesisLine)
    const procatechesisBody = [
      cleanRange(text, lines, start, procatechesisLine),
      cleanRange(text, lines, procatechesis.after, firstLecture),
    ]
      .filter((piece) => piece.length > 0)
      .join('\n\n')
    push(0, procatechesis.heading, procatechesisBody, start, firstLecture, 'procatechesis')

    for (let i = 0; i < lectures.length; i++) {
      const lecture = lectures[i]
      const boundary = i + 1 < lectures.length ? lectures[i + 1].line : bodyEnd
      const block = headingBlock(lines, lecture.line)
      const body = cleanRange(text, lines, block.after, boundary)
      push(lecture.lecture, block.heading, body, lecture.line, boundary, `lecture:${lecture.lecture}`)
    }

    for (let i = start; i < bodyEnd; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/* ------------------------------------------- Early-modern demonology (2026-11-25) */

/**
 * Join the first `count` non-blank lines from `start`, skipping the blank lines
 * the printed page puts between a title's lines. Returns the heading and the
 * line index just past the last line consumed. `headingBlock` cannot be used
 * for these editions because their display titles set each line on its own
 * line with a blank between, not as a contiguous run.
 */
function headingAcrossBlanks(
  extractor: SectionExtractorId,
  lines: Line[],
  start: number,
  count: number,
): { heading: string; after: number } {
  const parts: string[] = []
  let i = start
  while (i < lines.length && parts.length < count) {
    if (lines[i].text.length > 0) parts.push(lines[i].text)
    i++
  }
  if (parts.length !== count) {
    fail(extractor, `the heading at line ${start} has ${parts.length} printed lines, expected ${count}`, {
      line: start,
      found: parts,
    })
  }
  return { heading: parts.join(' ').replace(/\s+/g, ' ').trim(), after: i }
}

/**
 * Project Gutenberg #25929 is a transcription of the 1597 Robert Waldegrave
 * printing ("Printed by Robert Walde-graue, / Printer to the Kings Majestie.
 * An. 1597."), made from the copy at the British Library. The ebook's own
 * contents list names the divisions, and the body prints them: the author's
 * `THE PREFACE. TO THE READER.`, then three books (`FIRST BOOKE.`,
 * `SECONDE BOOKE.`, `THIRDE BOOKE.`) whose chapters run `Chap. I.`-`VII.`,
 * `Chap. I.`-`VII.` and `Chap. I.`-`VI.`. The 1597 compositor writes the
 * fourth chapter as `Chap. IIII.`, so that spelling is accepted here and
 * nowhere else.
 *
 * The slice ends at `FINIS.`, the treatise's own end marker; the volume then
 * prints a different work, *Newes from Scotland*, which is not this import.
 * Each book's title page and `ARGVMENT.` are claimed by that book's first
 * chapter row, because the edition gives them no ordinal of their own.
 */
const daemonologie: SectionExtractor = {
  sliceTitle: 'Daemonologie',
  authorEvidence: 'James RX',
  extract(text) {
    const extractor: SectionExtractorId = 'pg25929-daemonologie'
    const lines = toLines(text)

    const start = firstIndex(lines, /^THE PREFACE\. TO THE READER\.$/)
    if (start < 0) fail(extractor, 'the "THE PREFACE. TO THE READER." heading was not found')
    const end = firstIndex(lines, /^FINIS\.$/, start + 1)
    if (end < 0) fail(extractor, 'the treatise\'s own "FINIS." end marker was not found; the slice has no end boundary')
    if (end <= start) fail(extractor, 'the Daemonologie slice end precedes its start')

    const bookWords: Record<string, number> = { FIRST: 1, SECONDE: 2, THIRDE: 3 }
    const books: Array<{ line: number; book: number }> = []
    const chapters: Array<{ line: number; book: number; chapter: number; roman: string }> = []
    let book = 1
    for (let i = start + 1; i < end; i++) {
      const bookMatch = /^(FIRST|SECONDE|THIRDE) BOOKE\.$/.exec(lines[i].text)
      if (bookMatch) {
        book = bookWords[bookMatch[1]]
        books.push({ line: i, book })
        continue
      }
      const chapterMatch = /^Chap\. ([IVXLC]+)\.$/.exec(lines[i].text)
      if (chapterMatch) {
        const chapter = chapterMatch[1] === 'IIII' ? 4 : romanToInt(chapterMatch[1])
        chapters.push({ line: i, book, chapter, roman: chapterMatch[1] })
      }
    }

    if (books.length !== 3) fail(extractor, `expected 3 printed book headings, found ${books.length}`)
    assertConsecutive(extractor, 'books', books.map((entry) => entry.book))
    const counts = [7, 7, 6]
    for (const { book: number, line } of books) {
      const inBook = chapters.filter((entry) => entry.book === number)
      if (inBook.length !== counts[number - 1]) {
        fail(extractor, `book ${number} has ${inBook.length} chapter headings, expected ${counts[number - 1]}`, {
          book: number,
          found: inBook.map((entry) => entry.roman),
        })
      }
      assertConsecutive(extractor, `book ${number} chapters`, inBook.map((entry) => entry.chapter))
      if (inBook[0]?.line <= line) fail(extractor, `book ${number}'s Chapter I does not follow its book title`)
    }

    // One row per printed chapter, plus the author's preface as chapter 0. Each
    // book's title page and ARGVMENT are part of its Chapter I span; the heading
    // stays the chapter heading the edition prints ("Chap. I.").
    const rows: Array<{
      book: number
      chapter: number
      start: number
      headingLine: number
      after: number
      heading: string
    }> = []

    const preface = headingBlock(lines, start)
    rows.push({ book: 1, chapter: 0, start, headingLine: start, after: preface.after, heading: preface.heading })

    for (const entry of books) {
      const first = chapters.find((chapter) => chapter.book === entry.book && chapter.chapter === 1)
      if (!first) fail(extractor, `book ${entry.book} has no printed Chapter I heading`)
      const block = headingBlock(lines, first.line)
      rows.push({
        book: entry.book,
        chapter: 1,
        start: entry.line,
        headingLine: first.line,
        after: block.after,
        heading: block.heading,
      })
    }
    for (const entry of chapters) {
      if (entry.chapter === 1) continue
      const block = headingBlock(lines, entry.line)
      rows.push({
        book: entry.book,
        chapter: entry.chapter,
        start: entry.line,
        headingLine: entry.line,
        after: block.after,
        heading: block.heading,
      })
    }
    rows.sort((a, b) => a.start - b.start)

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r]
      const boundary = r + 1 < rows.length ? rows[r + 1].start : end
      if (row.headingLine < row.start || row.after > boundary) {
        fail(extractor, `row ${row.book}/${row.chapter} has an out-of-range heading`, { row })
      }
      const body = [
        cleanRange(text, lines, row.start, row.headingLine),
        cleanRange(text, lines, row.after, boundary),
      ]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      if (body.length === 0) fail(extractor, `row ${row.book}/${row.chapter} has no body text`, { heading: row.heading })

      const span = contentSpan(lines, row.start, boundary)
      sections.push({
        bookNumber: row.book,
        chapterNumber: row.chapter,
        sectionNumber: 0,
        structure: row.chapter > 0 ? `book:${row.book} chapter:${row.chapter}` : `book:${row.book}`,
        heading: row.heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(row.start, boundary, `${row.book}/${row.chapter}`)
    }

    for (let i = start; i < end; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/**
 * Project Gutenberg #28513 reprints the 1693 London edition of Cotton Mather's
 * *The Wonders of the Invisible World* together with Increase Mather's *A
 * Farther Account of the Tryals of the New-England Witches*, in the 1862 John
 * Russell Smith volume ("LONDON: / JOHN RUSSELL SMITH, / SOHO SQUARE. /
 * 1862."). This slice is Cotton Mather's work only: it opens at the reprinted
 * 1693 title page ("_The Wonders of the Invisible World:_") and ends before
 * Increase's separate title ("A FURTHER ACCOUNT OF THE TRYALS OF"), which the
 * volume prints after Mather's *The Devil Discovered*.
 *
 * The edition prints the work's own sequence: the 1693 title page, `THE
 * AUTHOR'S DEFENCE.`, `ENCHANTMENTS ENCOUNTERED.` with its numbered sections,
 * the sermon `A DISCOURSE ON THE WONDERS OF THE INVISIBLE WORLD.`, `AN
 * HORTATORY AND NECESSARY ADDRESS`, `A NARRATIVE OF AN APPARITION`, `A MODERN
 * INSTANCE OF WITCHES` (Sir Matthew Hale's Bury St Edmunds trial), five
 * numbered Salem trials (`I.`-`V.`), four `CURIOSITIE` divisions, and the
 * sermon `THE DEVIL DISCOVERED.` Each is a row; the title page is chapter 0.
 *
 * Measured against the downloaded bytes, the five trial numerals are the
 * printed `I.`-`V.` and run in order; each trial's title spans three further
 * printed lines, so the heading consumed is the numeral plus those three.
 */
const wondersOfTheInvisibleWorld: SectionExtractor = {
  sliceTitle: 'The Wonders of the Invisible World',
  authorEvidence: 'Cotton Mather, D.D.',
  extract(text) {
    const extractor: SectionExtractorId = 'pg28513-wonders'
    const lines = toLines(text)

    const start = firstIndex(lines, /^_The Wonders of the Invisible World:_$/)
    if (start < 0) fail(extractor, 'the reprinted 1693 title page ("_The Wonders of the Invisible World:_") was not found')
    const end = firstIndex(lines, /^A FURTHER ACCOUNT OF THE TRYALS OF$/, start + 1)
    if (end < 0) {
      fail(extractor, "Increase Mather's separate title (\"A FURTHER ACCOUNT OF THE TRYALS OF\") was not found; the slice has no end")
    }
    if (end <= start) fail(extractor, 'the Wonders slice end precedes its start')

    type Row = {
      chapter: number
      start: number
      headingLines: number
      /** How the printed heading must begin, so a missing anchor fails closed. */
      expect: RegExp
    }

    const specs: Row[] = [
      { chapter: 1, start: 0, headingLines: 1, expect: /^THE AUTHOR'S DEFENCE\.$/ },
      { chapter: 2, start: 0, headingLines: 1, expect: /^ENCHANTMENTS ENCOUNTERED\.$/ },
      { chapter: 3, start: 0, headingLines: 3, expect: /^A DISCOURSE ON THE WONDERS OF$/ },
      { chapter: 4, start: 0, headingLines: 3, expect: /^AN HORTATORY AND NECESSARY ADDRESS,$/ },
      { chapter: 5, start: 0, headingLines: 3, expect: /^A NARRATIVE OF AN APPARITION WHICH$/ },
      { chapter: 6, start: 0, headingLines: 4, expect: /^A MODERN INSTANCE OF WITCHES,$/ },
      { chapter: 7, start: 0, headingLines: 4, expect: /^THE TRYAL OF G\. B\. AT A COURT OF$/ },
      { chapter: 8, start: 0, headingLines: 4, expect: /^THE TRYAL OF BRIDGET BISHOP, ALIAS$/ },
      { chapter: 9, start: 0, headingLines: 4, expect: /^THE TRYAL OF SUSANNA MARTIN, AT THE$/ },
      { chapter: 10, start: 0, headingLines: 4, expect: /^THE TRYAL OF ELIZABETH HOW, AT THE$/ },
      { chapter: 11, start: 0, headingLines: 4, expect: /^THE TRIAL OF MARTHA CARRIER, AT THE$/ },
      { chapter: 12, start: 0, headingLines: 1, expect: /^THE FIRST CURIOSITIE\.$/ },
      { chapter: 13, start: 0, headingLines: 1, expect: /^A SECOND CURIOSITIE\.$/ },
      { chapter: 14, start: 0, headingLines: 1, expect: /^A THIRD CURIOSITIE\.$/ },
      { chapter: 15, start: 0, headingLines: 1, expect: /^A FOURTH CURIOSITIE\.$/ },
      { chapter: 16, start: 0, headingLines: 1, expect: /^THE DEVIL DISCOVERED\.$/ },
    ]

    // The five Salem trial headings are printed as a numeral line followed by
    // three title lines. Anchor on the title line the edition prints, then walk
    // back over the blank line to the numeral: searching for `^I\.$` from the
    // slice start would find a different list item, and reading the title line
    // alone would leave the numeral at the end of the previous row.
    const trials = [
      { trial: 1, chapter: 7, expect: /^THE TRYAL OF G\. B\. AT A COURT OF$/ },
      { trial: 2, chapter: 8, expect: /^THE TRYAL OF BRIDGET BISHOP, ALIAS$/ },
      { trial: 3, chapter: 9, expect: /^THE TRYAL OF SUSANNA MARTIN, AT THE$/ },
      { trial: 4, chapter: 10, expect: /^THE TRYAL OF ELIZABETH HOW, AT THE$/ },
      { trial: 5, chapter: 11, expect: /^THE TRIAL OF MARTHA CARRIER, AT THE$/ },
    ]
    const trialNumerals: number[] = []
    for (const entry of trials) {
      const spec = specs.find((candidate) => candidate.chapter === entry.chapter)
      if (!spec) fail(extractor, `no row is configured for Salem trial ${entry.trial}`)
      const titleLine = firstIndex(lines, entry.expect, start + 1)
      if (titleLine < 0 || titleLine >= end) fail(extractor, `the heading ${entry.expect} was not found in the slice`)
      let numeralLine = titleLine - 1
      while (numeralLine > start && lines[numeralLine].text.length === 0) numeralLine--
      const numeral = /^([IVXLC]+)\.$/.exec(lines[numeralLine].text)
      if (!numeral) {
        fail(extractor, `Salem trial ${entry.trial} title is not preceded by its printed numeral`, {
          titleLine,
          previous: lines[numeralLine].text,
        })
      }
      if (romanToInt(numeral[1]) !== entry.trial) {
        fail(extractor, `Salem trial numbered ${numeral[1]} sits before trial ${entry.trial}`, {
          titleLine,
          found: numeral[1],
        })
      }
      const heading = headingAcrossBlanks(extractor, lines, numeralLine, 4)
      if (!heading.heading.startsWith(`${numeral[1]}. ${lines[titleLine].text}`)) {
        fail(extractor, `Salem trial ${entry.trial} heading reads "${heading.heading}"`, {
          numeralLine,
          titleLine,
        })
      }
      spec.start = numeralLine
      trialNumerals.push(entry.trial)
    }
    assertConsecutive(extractor, 'Salem trial numerals', trialNumerals)

    for (const spec of specs) {
      if (spec.start > 0) continue
      const line = firstIndex(lines, spec.expect, start + 1)
      if (line < 0 || line >= end) fail(extractor, `the heading ${spec.expect} was not found in the slice`)
      spec.start = line
    }

    for (let r = 1; r < specs.length; r++) {
      if (specs[r].start <= specs[r - 1].start) {
        fail(extractor, `row ${specs[r].chapter} starts at or before row ${specs[r - 1].chapter}`, {
          previous: specs[r - 1].start,
          current: specs[r].start,
        })
      }
    }

    const rows = [
      { chapter: 0, start, heading: lines[start].text, after: start + 1 },
      ...specs.map((spec) => {
        const block = headingAcrossBlanks(extractor, lines, spec.start, spec.headingLines)
        return { chapter: spec.chapter, start: spec.start, heading: block.heading, after: block.after }
      }),
    ]
    rows.sort((a, b) => a.start - b.start)

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r]
      const boundary = r + 1 < rows.length ? rows[r + 1].start : end
      if (row.after > boundary) fail(extractor, `row ${row.chapter} heading runs past its boundary`, { row, boundary })
      const body = cleanRange(text, lines, row.after, boundary)
      if (body.length === 0) fail(extractor, `row ${row.chapter} has no body text`, { heading: row.heading })

      const span = contentSpan(lines, row.start, boundary)
      sections.push({
        bookNumber: 1,
        chapterNumber: row.chapter,
        sectionNumber: 0,
        structure: row.chapter > 0 ? `chapter:${row.chapter}` : 'front-matter',
        heading: row.heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(row.start, boundary, `row ${row.chapter}`)
    }

    for (let i = start; i < end; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}

/**
 * The 1928 John Rodker edition of *Malleus Maleficarum*, "translated with an
 * Introduction, Bibliography and Notes by the Rev. Montague Summers" (title
 * page, lines 34-45 of the archive text). Summers' translation is public
 * domain: the translator died in 1948, the edition was published in 1928.
 *
 * The edition prints three Parts, each restarting its question numbering:
 * `PART I` with 18 questions, `THE SECOND PART` with 2, and `THE THIRD PART`
 * with 35, plus an unnumbered `GENERAL & INTRODUCTORY` question that opens
 * Part III before `QUESTION I`. The Part III opening row therefore carries the
 * part title and that general introduction; Parts I and II carry their title
 * blocks in chapter-0 rows. The slice ends before the appendix, `Official
 * Letter of Approbation of the Malleus Maleficarum from the Faculty of
 * Theology of the Honourable University of Cologne`, which is a document the
 * edition prints after the treatise.
 *
 * The text is an Internet Archive OCR (`b3136245x_djvu.txt`). Its question
 * headings were measured against the raw bytes: 55 uppercase `QUESTION <roman>`
 * lines, running 1-18, 1-2 and 1-35 with no gap, and three part titles. The
 * extractor fails closed on any missing heading, so a partial scan cannot be
 * stored as the work.
 */
const malleusMaleficarum: SectionExtractor = {
  sliceTitle: 'Malleus Maleficarum',
  authorEvidence: 'Henry Kramer and James Sprenger',
  extract(text) {
    const extractor: SectionExtractorId = 'ia-b3136245x-malleus'
    const lines = toLines(text)

    const start = firstIndex(lines, /^THE FIRST PART TREAT¬$/)
    if (start < 0) fail(extractor, 'the "THE FIRST PART" title line was not found')
    const end = firstIndex(lines, /^Official Letter of Approbation of the Malleus Maleficarum/, start + 1)
    if (end < 0) {
      fail(extractor, 'the Cologne approbation that closes the edition was not found; the slice has no end boundary')
    }
    if (end <= start) fail(extractor, 'the Malleus slice end precedes its start')

    const parts: Array<{ line: number; part: number }> = []
    const partShapes: Array<{ test: RegExp; part: number }> = [
      { test: /^THE FIRST PART TREAT¬$/, part: 1 },
      { test: /^THE SECOND PART,$/, part: 2 },
      { test: /^THE THIRD PART$/, part: 3 },
    ]
    for (let i = start; i < end; i++) {
      for (const shape of partShapes) {
        if (shape.test.test(lines[i].text)) parts.push({ line: i, part: shape.part })
      }
    }
    if (parts.length !== 3) fail(extractor, `expected 3 printed Part titles, found ${parts.length}`, { parts })
    assertConsecutive(extractor, 'Parts', parts.map((entry) => entry.part))

    const questions: Array<{ line: number; part: number; question: number }> = []
    for (let p = 0; p < parts.length; p++) {
      const from = parts[p].line
      const to = p + 1 < parts.length ? parts[p + 1].line : end
      for (let i = from; i < to; i++) {
        const match = /^QUESTION ([IVXLC]+)\.?$/.exec(lines[i].text)
        if (match) questions.push({ line: i, part: parts[p].part, question: romanToInt(match[1]) })
      }
    }
    const counts = [18, 2, 35]
    for (const part of parts) {
      const inPart = questions.filter((entry) => entry.part === part.part)
      if (inPart.length !== counts[part.part - 1]) {
        fail(extractor, `Part ${part.part} has ${inPart.length} QUESTION headings, expected ${counts[part.part - 1]}`, {
          found: inPart.map((entry) => entry.question),
        })
      }
      assertConsecutive(extractor, `Part ${part.part} questions`, inPart.map((entry) => entry.question))
    }

    // Part III prints an unnumbered general introduction before QUESTION I.
    const generalStart = firstIndex(lines, /^GENERAL$/, parts[2].line + 1)
    if (generalStart < 0 || generalStart >= end) {
      fail(extractor, 'Part III\'s unnumbered "GENERAL & INTRODUCTORY" question was not found')
    }
    const generalHeading = headingAcrossBlanks(extractor, lines, generalStart, 3)
    if (generalHeading.heading !== 'GENERAL & INTRODUCTORY') {
      fail(extractor, `Part III introduction reads "${generalHeading.heading}"`, { line: generalStart })
    }
    const firstPartThreeQuestion = questions.find((entry) => entry.part === 3 && entry.question === 1)
    if (!firstPartThreeQuestion || firstPartThreeQuestion.line <= generalStart) {
      fail(extractor, 'Part III\'s QUESTION I does not follow its general introduction')
    }

    // Chapter-0 rows carry each Part's printed title block. Part III's block is
    // followed by the unnumbered general introduction, and no ordinal separates
    // them, so that row runs from the Part title through the introduction and
    // takes the introduction's own heading.
    const rows: Array<{
      part: number
      question: number
      start: number
      headingLine: number
      after: number
      heading: string
    }> = []
    for (const part of parts) {
      if (part.part === 3) {
        rows.push({
          part: 3,
          question: 0,
          start: part.line,
          headingLine: generalStart,
          after: generalHeading.after,
          heading: generalHeading.heading,
        })
        continue
      }
      const block = headingBlock(lines, part.line)
      rows.push({
        part: part.part,
        question: 0,
        start: part.line,
        headingLine: part.line,
        after: block.after,
        heading: block.heading,
      })
    }
    for (const entry of questions) {
      const block = headingBlock(lines, entry.line)
      rows.push({
        part: entry.part,
        question: entry.question,
        start: entry.line,
        headingLine: entry.line,
        after: block.after,
        heading: block.heading,
      })
    }
    rows.sort((a, b) => a.start - b.start)

    const sections: ExtractedSection[] = []
    const covered = new Uint8Array(end)
    const claim = (fromLine: number, toLine: number, label: string): void => {
      for (let i = fromLine; i < toLine; i++) {
        if (covered[i]) fail(extractor, `${label} overlaps another row at line ${i}`, { label, line: i })
        covered[i] = 1
      }
    }

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r]
      const boundary = r + 1 < rows.length ? rows[r + 1].start : end
      if (row.headingLine < row.start || row.after > boundary) {
        fail(extractor, `Part ${row.part}/${row.question} heading runs past its boundary`, { row, boundary })
      }
      const body = [
        cleanRange(text, lines, row.start, row.headingLine),
        cleanRange(text, lines, row.after, boundary),
      ]
        .filter((piece) => piece.length > 0)
        .join('\n\n')
      if (body.length === 0) fail(extractor, `Part ${row.part}/${row.question} has no body text`, { heading: row.heading })

      const span = contentSpan(lines, row.start, boundary)
      sections.push({
        bookNumber: row.part,
        chapterNumber: row.question,
        sectionNumber: 0,
        structure: row.question > 0 ? `part:${row.part} question:${row.question}` : `part:${row.part}`,
        heading: row.heading,
        text: body,
        charStart: span.start,
        charEnd: span.end,
      })
      claim(row.start, boundary, `part ${row.part}/${row.question}`)
    }

    for (let i = start; i < end; i++) {
      if (covered[i] || lines[i].text.length === 0 || RULE_LINE.test(lines[i].text)) continue
      fail(extractor, `line ${i} is not in any row: ${lines[i].text.slice(0, 80)}`, { line: i })
    }

    return sections
  },
}


/* ------------------------------------------------ Gregory the Dialogues */

/**
 * *The Dialogues of Saint Gregory the Great* in H. J. Coleridge's 1874 Burns &
 * Oates edition (Quarterly Series IX). The volume is not a new translation: it
 * reprints the anonymous English version printed at Paris, whose dedication, as
 * Coleridge's own preface says (lines 964-998 of the download), "is dated
 * January 1, 1608, and is signed P. W.", and "the original translation has been
 * scrupulously adhered to, except as to the spelling". Coleridge died in 1893;
 * the volume was published in 1874. Both are public domain.
 *
 * The source is Internet Archive OCR (`dialoguesofstgre0000henr_djvu.txt`,
 * 557,253 bytes), not a transcription, so a byte-diff against a countable text
 * is impossible: there is no second witness and no printed word count. The
 * reconciliation this extractor enforces is structural and exhaustive instead:
 *
 *   1. every non-blank line inside the slice is claimed exactly once, by exactly
 *      one role — book banner, chapter heading, printed title, body, or page
 *      furniture — and an unclaimed line fails the import;
 *   2. every normalisation is counted (see `DialoguesReport.transformations`);
 *   3. the chapters must run 1-12, 1-38, 1-38, 1-60 with no gap, duplicate or
 *      out-of-order heading, so a lost heading cannot be stored as a shorter
 *      work;
 *   4. the scan's page furniture (running heads, folio numbers, footnote
 *      citations) is recognised by shape and removed, never stored mid-sentence;
 *   5. the stored prose is counted and reported against the research brief's
 *      87,838-word measurement.
 *
 * The scan damages three things, and the extractor repairs only those: chapter
 * numerals (`CHAPTER IL.` is II, `XIT.` is XII, `XVIBEI.` is XVIII — a naive
 * parser reads `IL` as 49), seven chapter headings too corrupt to decode (each
 * recovered against its own printed title, listed in `DIALOGUES_HEADINGS`), and
 * the dialogue's speaker tokens (`Grecory.—`, `Preter.`, `PrTeR.`,
 * `GrecorRy.—`), which are canonicalised to `GREGORY.—` and `PETER.—`. Hyphen-
 * broken line ends are rejoined. Nothing else is rewritten: OCR noise in the
 * prose (`Fohn` for `John`, `Bennet` for `Benedict`, which is the 1608
 * translator's own spelling) is stored as the page prints it rather than
 * guessed at.
 */

/** Printed chapter counts: Books I-IV, 148 chapters in all. */
const DIALOGUES_CHAPTER_COUNTS: readonly number[] = [12, 38, 38, 60]

/**
 * The four printed book banners inside the slice. Three are corrupt in the OCR
 * (`Beeeook THE SECOND, .`, `BOOK THE TH`), so each is matched tolerantly and
 * then required to be the only line of its shape and to stand in book order —
 * recovery by sequence and position, not by a regex alone.
 */
const DIALOGUES_BANNERS: ReadonlyArray<{ book: number; test: RegExp }> = [
  { book: 1, test: /^BOOK THE FIRST\b[\s,.;:'’]*$/ },
  { book: 2, test: /^B\w*ook THE SECOND\b[\s,.;:'’]*$/i },
  { book: 3, test: /^BOOK THE TH(?:IRD)?\b[\s,.;:'’]*$/ },
  { book: 4, test: /^BOOK THE FOURTH\b[\s,.;:'’]*$/ },
]

/**
 * Chapter headings the scan destroyed beyond edit-distance recovery. Each entry
 * is the exact line the file prints, the printed title line that follows it, and
 * the ordinal its position in the sequence requires. The extractor asserts the
 * line byte-for-byte before using the entry, so a differently-corrupt future
 * scan fails instead of silently taking a stale repair.
 */
const DIALOGUES_HEADINGS: Record<string, { printed: string; title: string }> = {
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

export interface DialoguesReport {
  slice: { firstLine: number; lastLine: number; nonBlankLines: number }
  rows: number
  chapters: Array<{ book: number; first: number; last: number; count: number }>
  /** Line counts by role; the sum equals `slice.nonBlankLines`. */
  claims: Record<string, number>
  /** Applications of each normalisation, so no repair can hide. */
  transformations: Record<string, number>
  /** The headings recovered from their printed titles, for the audit. */
  recovered: Array<{ book: number; chapter: number; printedHeading: string; printedTitle: string }>
  words: {
    /** Tokens over every non-blank line of the slice, page furniture included. */
    sourceSlice: number
    /** Tokens over the lines this extractor stores as prose. */
    sourceBodyLines: number
    storedBody: number
    storedHeading: number
    byClaim: Record<string, number>
  }
  sections: ExtractedSection[]
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    previous = current
  }
  return previous[b.length]
}

/**
 * Extract the Dialogues and report the reconciliation. The `SectionExtractor`
 * wrapper below returns only `sections`; the report exists so the dry run can
 * print the ledger that the audit quotes, from the same code path that imports.
 */
export function extractDialogues(normalized: string): DialoguesReport {
  const extractor: SectionExtractorId = 'ia-dialogues-of-gregory'
  const lines = toLines(normalized)
  const isBlank = (i: number): boolean => lines[i].text.length === 0
  const lineNo = (i: number): number => i + 1
  const transformations: Record<string, number> = {
    chapterNumeralRepaired: 0,
    chapterNumeralRecovered: 0,
    hyphenBrokenWordRejoined: 0,
    hyphenRejoinTokensAbsorbed: 0,
    hyphenContinuationRepaired: 0,
    pageBreakWordRejoined: 0,
    pageBreakSentenceRejoined: 0,
    speakerCanonicalised: 0,
    titleLeadingJunkStripped: 0,
    titleTerminalPunctuationRepaired: 0,
    trailingFolioStripped: 0,
  }
  const count = (key: string, by = 1): void => {
    transformations[key] = (transformations[key] ?? 0) + by
  }

  // ---- the slice: Coleridge's 28-page preface is excluded, not imported
  const starts: number[] = []
  const ends: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^BOOK THE FIRST\b[\s,.;:'’]*$/.test(lines[i].text)) starts.push(i)
    if (/^__ COLERIDGE/.test(lines[i].text)) ends.push(i)
  }
  if (starts.length !== 1) {
    fail(extractor, `expected one "BOOK THE FIRST" banner, found ${starts.length}`, {
      lines: starts.map(lineNo),
    })
  }
  if (ends.length !== 1) {
    fail(extractor, `expected one back-cover marker "__ COLERIDGE", found ${ends.length}`, {
      lines: ends.map(lineNo),
    })
  }
  const start = starts[0]
  const end = ends[0]
  if (end <= start) fail(extractor, 'the Dialogues slice ends before it starts', { start: lineNo(start), end: lineNo(end) })

  // ---- claims: every non-blank line belongs to exactly one role
  const claims = new Map<number, string>()
  const claim = (i: number, kind: string): void => {
    const existing = claims.get(i)
    if (existing === undefined) {
      claims.set(i, kind)
      return
    }
    if (existing !== kind) {
      fail(extractor, `line ${lineNo(i)} is claimed as both "${existing}" and "${kind}"`, { line: lineNo(i) })
    }
  }

  // ---- printed book banners, in order
  const banners: Array<{ book: number; line: number }> = []
  for (const spec of DIALOGUES_BANNERS) {
    const hits: number[] = []
    for (let i = start; i < end; i++) if (spec.test.test(lines[i].text)) hits.push(i)
    if (hits.length !== 1) {
      fail(extractor, `Book ${spec.book}'s banner matched ${hits.length} lines inside the slice`, {
        book: spec.book,
        lines: hits.map(lineNo),
        texts: hits.map((i) => lines[i].text),
      })
    }
    banners.push({ book: spec.book, line: hits[0] })
  }
  for (let b = 1; b < banners.length; b++) {
    if (banners[b].line <= banners[b - 1].line) {
      fail(extractor, `the Book ${banners[b].book} banner stands before Book ${banners[b - 1].book}`, {
        previous: lineNo(banners[b - 1].line),
        current: lineNo(banners[b].line),
      })
    }
  }

  // ---- display lines are the scan's uppercase headings
  const DISPLAY_SHAPE = /^[^A-Za-z0-9]{0,6}[A-Z]/
  const isDisplay = (i: number): boolean => {
    const heading = lines[i].text
    if (!heading || heading.length > 46) return false
    const letters = [...heading].filter((c) => /[A-Za-z]/.test(c))
    if (letters.length < 4) return false
    if (/\d\s*$/.test(heading)) return false
    if (letters.filter((c) => c === c.toUpperCase()).length / letters.length < 0.5) return false
    return DISPLAY_SHAPE.test(heading)
  }

  interface DialoguesRow {
    book: number
    chapter: number
    headingLines: number[]
    titleLines: number[]
    bodyStart: number
    boundary: number
  }

  // ---- rows: one per printed CHAPTER, plus each book's unnumbered opening
  const rows: DialoguesRow[] = []
  for (let b = 0; b < banners.length; b++) {
    const book = banners[b].book
    const bannerLine = banners[b].line
    const bookEnd = b + 1 < banners.length ? banners[b + 1].line : end
    claim(bannerLine, 'bookBanner')
    const displays: number[] = []
    for (let i = bannerLine + 1; i < bookEnd; i++) if (isDisplay(i)) displays.push(i)
    // A book's printed subtitle ("LIFE AND MIRACLES OF ST. BENNET") stands
    // before its INTRODUCTION and is display-shaped, so take it first.
    const front: number[] = []
    while (
      displays.length > 0 &&
      !/^(?:chapter|chap|cea|char|introduction)/i.test(lines[displays[0]].text)
    ) {
      front.push(displays.shift() as number)
    }
    if (displays.length === 0) fail(extractor, `Book ${book} prints no chapter headings`, { book })
    const first = Math.min(...front, ...displays)
    for (let i = bannerLine + 1; i < first; i++) if (!isBlank(i)) claim(i, 'bannerOrnament')
    const introductions = displays.filter((i) => lines[i].text.toUpperCase().startsWith('INTRODUCTION'))
    const headings = displays.filter((i) => !introductions.includes(i))
    if (introductions.length > 1) {
      fail(extractor, `Book ${book} prints ${introductions.length} INTRODUCTION lines`, { book })
    }
    // Pages between the book's title block and its first heading carry the
    // scan's ornament, not text; claim them so the line coverage stays exact.
    const opening = introductions.length > 0 ? introductions[0] : headings[0]
    for (let i = first + 1; i < opening; i++) if (!isBlank(i)) claim(i, 'bannerOrnament')
    if (introductions.length > 0) {
      rows.push({
        book,
        chapter: 0,
        headingLines: [...front, ...introductions],
        titleLines: [],
        bodyStart: headings.length > 0 ? headings[0] : bookEnd,
        boundary: headings.length > 0 ? headings[0] : bookEnd,
      })
    }
    for (let n = 0; n < headings.length; n++) {
      rows.push({
        book,
        chapter: n + 1,
        headingLines: [headings[n]],
        titleLines: [],
        bodyStart: headings[n] + 1,
        boundary: n + 1 < headings.length ? headings[n + 1] : bookEnd,
      })
    }
  }

  // ---- page furniture, recognised by shape
  const FOLIO = /^\d{1,3}$/
  const FURNITURE_TAIL = /^[^0-9]{1,44}\.\s*[^A-Za-z0-9]{0,3}\s*\d{1,3}\s*$/
  const FURNITURE_HEAD = /^\d{1,3}[^A-Za-z0-9]{0,3}\s*[A-Z]/
  const ROMAN_TOKEN = /(?:^|[\s.,;])([ivxlcdm]{1,6})(?=[\s.,;]|$)/i
  const isolated = (i: number): boolean => (i - 1 < 0 || isBlank(i - 1)) && (i + 1 >= lines.length || isBlank(i + 1))
  const furnitureKind = (i: number): string | null => {
    if (!isolated(i)) return null
    const heading = lines[i].text
    if (FURNITURE_TAIL.test(heading)) return 'runningHead'
    if (FURNITURE_HEAD.test(heading) && heading.length <= 46) {
      const rest = heading.replace(/^\d{1,3}[^A-Za-z0-9]{0,3}\s*/, '')
      if (/[A-Za-z]/.test(rest) && ROMAN_TOKEN.test(rest)) return 'footnoteLine'
      return 'pageHeaderFirst'
    }
    return null
  }
  const pageDebris = (i: number): boolean => {
    if (!isolated(i)) return false
    const heading = lines[i].text
    const letters = [...heading].filter((c) => /[A-Za-z]/.test(c))
    if (letters.length < 4) return true
    if (heading.length <= 16) {
      const words = heading.match(/[A-Za-z’']+/g) ?? []
      if (!words.some((word) => word.length >= 4 && /[a-z]/.test(word.slice(1)))) return true
    }
    return false
  }
  const skipFurniture = (from: number, to: number): number => {
    let i = from
    while (i < to) {
      if (isBlank(i)) {
        i++
        continue
      }
      const kind = furnitureKind(i)
      if (kind) {
        claim(i, kind)
        i++
        continue
      }
      if (FOLIO.test(lines[i].text)) {
        claim(i, 'folio')
        i++
        continue
      }
      if (pageDebris(i)) {
        claim(i, 'pageDebris')
        i++
        continue
      }
      return i
    }
    return i
  }

  // ---- the printed title under each heading
  const firstWord = (heading: string): string => {
    const match = /[^A-Za-z’']*([A-Za-z’']+)/.exec(heading)
    return match ? match[1] : ''
  }
  const isUpperWord = (word: string): boolean => {
    const letters = [...word].filter((c) => /[A-Za-z]/.test(c))
    return letters.length >= 2 && letters.every((c) => c === c.toUpperCase())
  }
  const SPEAKER_SHAPE = /^([A-Za-z’'.]{2,14})\s*[.,]?\s*[—–-]/
  const speakerKind = (heading: string): 'PETER' | 'GREGORY' | null => {
    const match = SPEAKER_SHAPE.exec(heading)
    if (!match) return null
    const word = match[1].replace(/[^A-Za-z]/g, '').toUpperCase()
    if (!word) return null
    if (word[0] === 'P' && editDistance(word, 'PETER') <= 3) return 'PETER'
    if (word[0] === 'G' && editDistance(word, 'GREGORY') <= 3) return 'GREGORY'
    return null
  }

  for (const row of rows) {
    for (const i of row.headingLines) {
      const isSubtitle = row.chapter === 0 && row.headingLines.length > 1 && !/^\W*INTRODUCTION/i.test(lines[i].text)
      claim(i, isSubtitle ? 'bookSubtitle' : 'heading')
    }
    if (row.chapter === 0) {
      row.bodyStart = skipFurniture(row.headingLines[row.headingLines.length - 1] + 1, row.boundary)
      continue
    }
    const headingLine = row.headingLines[0]
    let p = skipFurniture(headingLine + 1, row.boundary)
    const title: number[] = []
    while (p < row.boundary && title.length < 8) {
      const heading = lines[p].text
      if (isUpperWord(firstWord(heading)) || speakerKind(heading) || isDisplay(p)) break
      title.push(p)
      claim(p, 'title')
      const term = heading[heading.length - 1]
      const q = skipFurniture(p + 1, row.boundary)
      if (term === '.' || term === ';' || term === ':') break
      if (term === ',' || term === ';' || term === ':') {
        if (q < row.boundary && /^[a-z]/.test(lines[q].text)) {
          p = q
          continue
        }
        if (q < row.boundary && !isUpperWord(firstWord(lines[q].text)) && !speakerKind(lines[q].text)) {
          const tail = lines[q].text
          if ('.;:'.includes(tail[tail.length - 1]) || tail.length < 40) {
            p = q
            continue
          }
        }
        break
      }
      if (q >= row.boundary) break
      if (isUpperWord(firstWord(lines[q].text)) || speakerKind(lines[q].text)) break
      p = q
    }
    row.titleLines = title
    row.bodyStart = skipFurniture(title.length > 0 ? title[title.length - 1] + 1 : p, row.boundary)
  }

  // ---- everything else inside a body is prose
  for (const row of rows) {
    for (let i = row.bodyStart; i < row.boundary; i++) {
      if (isBlank(i) || claims.has(i)) continue
      const kind = furnitureKind(i)
      if (kind) {
        claim(i, kind)
        continue
      }
      if (FOLIO.test(lines[i].text)) {
        claim(i, 'folio')
        continue
      }
      if (pageDebris(i)) {
        claim(i, 'pageDebris')
        continue
      }
      claim(i, 'body')
    }
  }

  for (let i = start; i < end; i++) {
    if (isBlank(i) || claims.has(i) || RULE_LINE.test(lines[i].text)) continue
    fail(extractor, `line ${lineNo(i)} is inside the slice but belongs to no role: ${lines[i].text.slice(0, 80)}`, {
      line: lineNo(i),
    })
  }

  // ---- the heading an ordinal must carry, repaired against I-LX
  const recovered: DialoguesReport['recovered'] = []
  for (const row of rows) {
    if (row.chapter === 0) continue
    const printed = lines[row.headingLines[row.headingLines.length - 1]].text
    const letters = printed.replace(/[^A-Za-z]/g, '').toUpperCase()
    const expected = `CHAPTER${intToRoman(row.chapter)}`
    const distance = editDistance(letters, expected)
    let nearestOther = Number.POSITIVE_INFINITY
    for (let n = 1; n <= 60; n++) {
      if (n === row.chapter) continue
      nearestOther = Math.min(nearestOther, editDistance(letters, `CHAPTER${intToRoman(n)}`))
    }
    const repair = DIALOGUES_HEADINGS[`${row.book}:${row.chapter}`]
    if (repair) {
      if (printed !== repair.printed) {
        fail(extractor, `Book ${row.book} chapter ${row.chapter}'s damaged heading reads "${printed}", not the repair's "${repair.printed}"`, {
          book: row.book,
          chapter: row.chapter,
          line: lineNo(row.headingLines[row.headingLines.length - 1]),
        })
      }
      recovered.push({ book: row.book, chapter: row.chapter, printedHeading: printed, printedTitle: repair.title })
      count('chapterNumeralRecovered')
      continue
    }
    if (distance > 3 || distance > nearestOther) {
      fail(extractor, `Book ${row.book} chapter ${row.chapter}'s heading "${printed}" does not decode to ${expected}`, {
        book: row.book,
        chapter: row.chapter,
        line: lineNo(row.headingLines[row.headingLines.length - 1]),
        distance,
        nearestOther,
      })
    }
    if (letters !== expected) {
      count('chapterNumeralRepaired')
    }
  }

  // ---- the stored text: hyphens rejoined, speakers canonicalised, furniture gone
  const TERMINAL = /[.!?][”’"']?\s*$/
  const TRAILING_FOLIO = /^(.*[.!?][”’"']?)\s+\d{1,3}$/
  /**
   * A word broken by the printed line, as the scan leaves it: a hyphen after a
   * letter, sometimes followed by one of the printer's specks (`the ser- -`,
   * `about the dawn- ~`). Only the ASCII hyphen counts: the edition's real
   * em-dashes are followed by a capital and must keep their space.
   */
  const BROKEN_TAIL = /^(.*[A-Za-z])-[ ~^'"‘’|\\-]{0,3}$/
  /** A word broken the other way: the hyphen starts the continuation line. */
  const LEADING_DASH = /^-\s+/
  const TOKEN = /[A-Za-z0-9’']+/g
  const tokens = (value: string): number => value.match(TOKEN)?.length ?? 0
  const cleanTitleLine = (heading: string): string => {
    const stripped = heading.replace(/^[\s\-–—_.'‘’"]+/, '')
    if (stripped !== heading) count('titleLeadingJunkStripped')
    let out = stripped.replace(/\s+/g, ' ').trim()
    if (out && ',;:'.includes(out[out.length - 1])) {
      out = `${out.slice(0, -1)}.`
      count('titleTerminalPunctuationRepaired')
    }
    return out
  }
  const canonSpeaker = (heading: string): string => {
    const kind = speakerKind(heading)
    if (!kind) return heading
    const match = SPEAKER_SHAPE.exec(heading)
    if (!match) return heading
    const rest = heading.slice(match[0].length)
    const spaced = /^[A-Za-z’'.]{2,14}\s*[.,]?\s*[—–-]\s+/.test(heading)
    const out = `${kind}.—${spaced ? ' ' : ''}${rest}`
    if (out !== heading) count('speakerCanonicalised')
    return out
  }

  const runsFor = (row: DialoguesRow): number[][] => {
    const runs: number[][] = []
    let current: number[] = []
    for (let i = row.bodyStart; i < row.boundary; i++) {
      if (isBlank(i)) {
        if (current.length > 0) runs.push(current)
        current = []
        continue
      }
      if (claims.get(i) === 'body') current.push(i)
    }
    if (current.length > 0) runs.push(current)
    return runs
  }

  const textOfRun = (run: number[]): string => {
    let assembled = ''
    for (const i of run) {
      let heading = lines[i].text
      const trailing = TRAILING_FOLIO.exec(heading)
      if (trailing) {
        heading = trailing[1]
        count('trailingFolioStripped')
      }
      heading = canonSpeaker(heading).replace(/\s+/g, ' ').trim()
      if (!heading) continue
      if (!assembled) {
        assembled = heading
        continue
      }
      const broken = BROKEN_TAIL.exec(assembled)
      if (broken && /^[A-Za-z]/.test(heading)) {
        const before = tokens(assembled) + tokens(heading)
        const joined = broken[1] + heading
        count('hyphenBrokenWordRejoined')
        count('hyphenRejoinTokensAbsorbed', before - tokens(joined))
        assembled = joined
        continue
      }
      if (!TERMINAL.test(assembled) && LEADING_DASH.test(heading)) {
        assembled = `${assembled} ${heading.replace(LEADING_DASH, '')}`
        count('hyphenContinuationRepaired')
        continue
      }
      assembled = `${assembled} ${heading}`
    }
    return assembled
  }

  const bodyFor = (row: DialoguesRow): string => {
    const paragraphs: string[] = []
    for (const run of runsFor(row)) {
      const text = textOfRun(run)
      if (!text) continue
      const previous = paragraphs[paragraphs.length - 1]
      if (previous === undefined) {
        paragraphs.push(text)
        continue
      }
      // A page break inside a sentence: the furniture was removed, not the
      // sentence, so the fragment continues the paragraph it interrupted.
      const brokenAtBreak = BROKEN_TAIL.exec(previous)
      if (brokenAtBreak && /^[A-Za-z]/.test(text)) {
        paragraphs[paragraphs.length - 1] = brokenAtBreak[1] + text
        count('pageBreakWordRejoined')
        continue
      }
      if (!TERMINAL.test(previous) && LEADING_DASH.test(text)) {
        paragraphs[paragraphs.length - 1] = `${previous} ${text.replace(LEADING_DASH, '')}`
        count('hyphenContinuationRepaired')
        continue
      }
      if (!TERMINAL.test(previous) && !speakerKind(text)) {
        paragraphs[paragraphs.length - 1] = `${previous} ${text}`
        count('pageBreakSentenceRejoined')
        continue
      }
      paragraphs.push(text)
    }
    return paragraphs.join('\n\n')
  }

  const sections: ExtractedSection[] = []
  let storedBody = 0
  let storedHeading = 0
  for (const row of rows) {
    const body = bodyFor(row)
    if (body.length === 0) {
      fail(extractor, `Book ${row.book} chapter ${row.chapter} has no body text`, {
        book: row.book,
        chapter: row.chapter,
      })
    }
    const heading =
      row.chapter === 0
        ? row.headingLines.map((i) => cleanTitleLine(lines[i].text)).filter(Boolean).join(' ')
        : `CHAPTER ${intToRoman(row.chapter)}.${
            row.titleLines.length > 0
              ? ` ${row.titleLines.map((i) => cleanTitleLine(lines[i].text)).filter(Boolean).join(' ')}`
              : ''
          }`
    const span = contentSpan(lines, row.bodyStart, row.boundary)
    sections.push({
      bookNumber: row.book,
      chapterNumber: row.chapter,
      sectionNumber: 0,
      heading,
      text: body,
      charStart: span.start,
      charEnd: span.end,
    })
    storedBody += tokens(body)
    storedHeading += tokens(heading)
  }

  // ---- gates: sequence, count, line coverage
  for (let b = 0; b < DIALOGUES_CHAPTER_COUNTS.length; b++) {
    const book = b + 1
    const numbers = sections.filter((section) => section.bookNumber === book).map((section) => section.chapterNumber)
    if (numbers.length !== DIALOGUES_CHAPTER_COUNTS[b] + (numbers[0] === 0 ? 1 : 0)) {
      fail(extractor, `Book ${book} has ${numbers.length} rows, expected ${DIALOGUES_CHAPTER_COUNTS[b]} chapters`, {
        book,
        found: numbers,
      })
    }
    const expected = numbers[0] === 0 ? [0, ...Array.from({ length: DIALOGUES_CHAPTER_COUNTS[b] }, (_, i) => i + 1)] : Array.from({ length: DIALOGUES_CHAPTER_COUNTS[b] }, (_, i) => i + 1)
    if (numbers.length !== expected.length || numbers.some((value, i) => value !== expected[i])) {
      fail(extractor, `Book ${book}'s chapters are not consecutive 1-${DIALOGUES_CHAPTER_COUNTS[b]}`, {
        book,
        found: numbers,
      })
    }
  }
  const expectedTotal = DIALOGUES_CHAPTER_COUNTS.reduce((sum, count) => sum + count, 0) + 3
  if (sections.length !== expectedTotal) {
    fail(extractor, `stored ${sections.length} rows, expected ${expectedTotal}`, { stored: sections.length })
  }

  const countByRole: Record<string, number> = {}
  const tokensByRole: Record<string, number> = {}
  let sourceSlice = 0
  let nonBlankLines = 0
  for (let i = start; i < end; i++) {
    if (isBlank(i)) continue
    nonBlankLines++
    const role = claims.get(i) as string
    countByRole[role] = (countByRole[role] ?? 0) + 1
    const value = tokens(lines[i].text)
    tokensByRole[role] = (tokensByRole[role] ?? 0) + value
    sourceSlice += value
  }
  const claimedLines = Object.values(countByRole).reduce((sum, value) => sum + value, 0)
  if (claimedLines !== nonBlankLines) {
    fail(extractor, `claimed ${claimedLines} lines of ${nonBlankLines} non-blank lines in the slice`, {
      claimedLines,
      nonBlankLines,
    })
  }

  return {
    slice: { firstLine: lineNo(start), lastLine: lineNo(end - 1), nonBlankLines },
    rows: sections.length,
    chapters: DIALOGUES_CHAPTER_COUNTS.map((count, index) => ({
      book: index + 1,
      first: 1,
      last: count,
      count,
    })),
    claims: countByRole,
    transformations,
    recovered,
    words: {
      sourceSlice,
      sourceBodyLines: tokensByRole.body ?? 0,
      storedBody,
      storedHeading,
      byClaim: tokensByRole,
    },
    sections,
  }
}

const dialoguesOfGregory: SectionExtractor = {
  sliceTitle: 'The Dialogues of Saint Gregory the Great',
  authorEvidence: 'Gregory the Great',
  extract(normalized: string): ExtractedSection[] {
    return extractDialogues(normalized).sections
  },
}

const EXTRACTORS: Record<SectionExtractorId, SectionExtractor> = {
  'npnf103-trinity': trinity,
  'npnf107-tractates': tractatesOnJohn,
  'npnf107-first-john': homiliesOnFirstJohn,
  'npnf114-john': homiliesOnJohn,
  'npnf114-hebrews': homiliesOnHebrews,
  'npnf208-spirit': onTheHolySpirit,
  'npnf212-pastoral': pastoralRule,
  'anselm-proslogion': proslogion,
  'anselm-cur-deus-homo': curDeusHomo,
  'boethius-consolation': consolation,
  'bernard-loving-god': lovingGod,
  'edwards-sinners': sinners,
  'edwards-affections': edwardsReligiousAffections,
  'owen-death-of-death': owenDeathOfDeath,
  'edwards-freedom': edwardsFreedomOfWill,
  'tertullian-apology': tertullianApology,
  'augustine-soliloquies': augustineSoliloquies,
  'rolle-fire-of-love': rolleFireOfLove,
  'rolle-mending-of-life': rolleMendingOfLife,
  'julian-revelations': julianRevelations,
  'cloud-of-unknowing': cloudOfUnknowing,
  'bede-ecclesiastical-history': bedeEcclesiasticalHistory,
  'anf05-cyprian-epistles': cyprianEpistles,
  'anf05-cyprian-treatises': cyprianTreatises,
  'anselm-monologium': monologium,
  'boethius-trinity': trinityTreatise,
  'anf01-clement': firstClement,
  'anf01-barnabas': epistleOfBarnabas,
  'anf01-diognetus': epistleToDiognetus,
  'anf01-justin-first-apology': justinFirstApology,
  'anf01-justin-second-apology': justinSecondApology,
  'anf01-justin-dialogue': justinDialogue,
  'anf01-irenaeus': againstHeresies,
  'newman-apologia': newmanApologia,
  'newman-development': newmanDevelopment,
  'newman-idea-university': newmanIdeaUniversity,
  'newman-grammar-assent': newmanGrammarAssent,
  'newman-sermons-vii': newmanSermonsVii,
  'newman-sermons-viii': newmanSermonsViii,
  'aquinas-summa': summaTheologica,
  'augustine-doctrine': onChristianDoctrine,
  'augustine-city-of-god': cityOfGod,
  'augustine-city-of-god-vol2': cityOfGodVolumeTwo,
  'augustine-confessions': confessionsOutler,
  'augustine-enchiridion': enchiridion,
  'athanasius-incarnation': athanasiusIncarnation,
  'athanasius-four-discourses': fourDiscoursesAgainstArians,
  'kempis-imitation': kempisImitation,
  'luther-galatians-ccel': commentaryOnGalatians,
  'calvin-romans': calvinRomans,
  'calvin-institutes': calvinInstitutes,
  'calvin-institutes-vol2': calvinInstitutesVolumeTwo,
  'calvin-genesis': calvinGenesis,
  'calvin-genesis-vol2': calvinGenesisVolumeTwo,
  'calvin-john': calvinJohn,
  'calvin-john-vol2': calvinJohnVolumeTwo,
  'calvin-psalms': calvinPsalms,
  'calvin-psalms-vol2': calvinPsalmsVolumeTwo,
  'calvin-psalms-vol3': calvinPsalmsVolumeThree,
  'calvin-psalms-vol4': calvinPsalmsVolumeFour,
  'calvin-psalms-vol5': calvinPsalmsVolumeFive,
  'origen-against-celsus': againstCelsusVolumeOne,
  'origen-against-celsus-vol2': againstCelsusVolumeTwo,
  'pascal-pensees': pascalPensees,
  'wesley-sermons': wesleySermons,
  'taylor-holy-living': taylorHolyLiving,
  'law-serious-call': lawSeriousCall,
  'athanasius-life-of-antony': athanasiusLifeOfAntony,
  'npnf204-incarnation': npnf204Incarnation,
  'anf04-first-principles': anf04FirstPrinciples,
  'theologia-germanica': theologiaGermanica,
  'dionysius-heavenly-hierarchy': heavenlyHierarchy,
  'dionysius-ecclesiastical-hierarchy': ecclesiasticalHierarchy,
  'npnf211-cassian-institutes': cassianInstitutes,
  'npnf211-cassian-conferences': cassianConferences,
  'anf07-lactantius': lactantiusInstitutes,
  'anf07-constitutions': apostolicConstitutions,
  'npnf211-severus-life': severusLife,
  'npnf211-severus-dialogues': severusDialogues,
  'anf02-athenagoras': athenagorasPlea,
  'npnf207-cyril': cyrilLectures,
  'pg25929-daemonologie': daemonologie,
  'pg28513-wonders': wondersOfTheInvisibleWorld,
  'ia-b3136245x-malleus': malleusMaleficarum,
  'ia-dialogues-of-gregory': dialoguesOfGregory,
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
