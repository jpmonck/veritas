/**
 * Display headings for the historical reader.
 *
 * The importer stores each unit's first printed line as the first paragraph of
 * `full_text`, so the reader has always used that paragraph as the page's `<h1>`.
 * For the works imported from CCEL and Project Gutenberg that paragraph is
 * usually the printed heading, but not always:
 *
 *   - a CCEL footnote anchor rides at the end of the line (`CHAPTER 15 [436]`);
 *   - italics are marked with underscores (`12. _Of the burial of the dead._[56]`);
 *   - a translator's note is bracketed after the heading (`… (FOUR ARTICLES)
 *     [*There is no further mention …]`);
 *   - NPNF prints a paragraph-long summary after the ordinal (`Chapter XI.--On
 *     Counter Promises.`);
 *   - *The Cloud of Unknowing* prints the rubric and the chapter title in one
 *     paragraph, separated by a newline (`HERE BEGINNETH THE FIRST CHAPTER` /
 *     `Of four degrees of Christian men's living …`);
 *   - some editions print the ordinal alone on its own line (`Sermon 1`), with
 *     the real title on the next;
 *   - and some print the title in full capitals (`OF THE CAUSE THAT PROVOKES
 *     ANGER`), which at `<h1>` size reads as shouting.
 *
 * Every function here edits the *display* string only. Nothing writes to
 * `full_text`, and nothing is discarded: text taken off the heading is returned
 * as `lead` (set as a rubric) or left in `body`. Where the first paragraph is a
 * whole paragraph rather than a heading, the caller gets the fallback label and
 * the paragraph as the lead, so the page cannot open with a 400-character `<h1>`.
 */

/** A token that is already a numeral or an initialism is not title-cased. */
const KEEP_UPPERCASE = new Set(['QQ', 'FP', 'FS', 'SS', 'TP', 'XP', 'NPNF', 'ANF', 'LXX', 'MT'])

/** Words a title-case render leaves lowercase unless they open the phrase. */
const SMALL_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into',
  'nor', 'of', 'on', 'or', 'over', 'the', 'to', 'with',
])

/** A printed heading longer than this is a paragraph; the locator stands in. */
export const MAX_DISPLAY_HEADING = 120

/**
 * A heading printed in full capitals is rendered in title case. Case only: not
 * one word is added, removed or reordered, and a token that is a numeral or a
 * known initialism keeps its capitals.
 */
export function titleCaseHeading(value: string): string {
  if (/[a-z]/.test(value)) return value
  return value
    .split(/\s+/)
    .map((token, index) => {
      const letters = token.replace(/[^A-Za-z]/g, '')
      if (letters.length === 0) return token
      if (KEEP_UPPERCASE.has(letters.toUpperCase())) return token
      // Roman numerals are ordinals, not words ("BOOK XVIII" is not "Book Xviii").
      if (/^[IVXLCDM]+$/.test(letters)) return token
      const lower = token.toLowerCase()
      if (index > 0 && SMALL_WORDS.has(letters.toLowerCase())) return lower
      return lower.replace(/[a-z]/, (letter) => letter.toUpperCase())
    })
    .join(' ')
}

/**
 * The structural nouns a printed heading can lead with. The list is the
 * vocabulary the corpus actually prints, not every noun a work might use:
 * adding one here is what lets "PSALM 71" or "Epistle XL." be treated as an
 * ordinal rather than as part of the title.
 */
const ORDINAL_NOUN =
  '(?:chapter|chap\\.?|part|book|section|sermon|homily|psalm|discourse|pens[ée]e|epistle|treatise|article|question)'

/** A printed ordinal: a digit, a roman numeral, or a spelled-out number. */
const ORDINAL_NUMBER =
  '(?:[0-9]{1,4}|[ivxlcdm]{1,8}|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)'

/** "CHAPTER XV.", "Chap. I.", "PSALM 71", "Epistle XL.", "BOOK FIRST." */
const NOUN_ORDINAL = new RegExp(`^${ORDINAL_NOUN}\\s+${ORDINAL_NUMBER}\\b\\.?\\s*`, 'i')

/** "12. Of the burial…", "XI. Another great…" — a bare printed ordinal. */
const BARE_ORDINAL = /^(?:[0-9]{1,3}|[IVXLCDM]{1,8})\.\s+(?=[_*\s]*\p{Lu})/u

/** "HERE BEGINNETH THE FIRST CHAPTER" — a rubric, not a title. */
const RUBRIC_LINE = /^(?:HERE\s+(?:BEGINNETH|BEGINS|BEGINNETH)|INCIPIT)\b/i

/** A CCEL footnote anchor: `[436]`, `[*12]`, never a bracketed word. */
const FOOTNOTE_ANCHOR = /\s*\[\*?\d+\]\s*/g

/**
 * The NPNF chapter form: an ordinal (sometimes after the book's own ordinal,
 * because the edition prints both on one line), a dash run, then the chapter's
 * argument.
 */
const NPNF_CHAPTER = new RegExp(
  `^(?:book\\s+(?:\\d+|[ivxlcdm]+)\\.\\s*)?(chapter\\s+(?:\\d+|[ivxlcdm]+))\\.?\\s*(?:--+|—+|–+)\\s*([\\s\\S]+)$`,
  'i',
)

/** A translator's bracketed note at the end of a heading. */
const TRAILING_NOTE = /^([\s\S]+?)\s*\[\*([\s\S]+)\]$/

/** Normalise whitespace without changing a character of the words. */
function collapse(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/** Strip the extraction marks a display heading must not print. */
function stripMarks(value: string): string {
  return collapse(
    value
      // Underscores and asterisks are CCEL's italics/emphasis markers.
      .replace(/[_*]+/g, ' ')
      .replace(/([.,;:!?])\1(?!\1)/g, '$1')
      .replace(/[,;:]{2,}/g, (run) => run[0])
      .replace(/^[\s.,;:—–\-|]+/, '')
      .replace(/[\s—–\-,;:|]+$/, ''),
  )
}

/**
 * A heading as the reader should print it: footnote anchors, emphasis marks and
 * a redundant printed ordinal removed, double punctuation collapsed, and a
 * capitals heading title-cased. Words are never changed.
 */
export function cleanHeadingText(value: string): string {
  // The Cloud prints its rubric and title in one paragraph, separated by a
  // newline; the rubric is not part of the heading.
  const lines = value
    .split(/\n+/)
    .map(collapse)
    .filter(Boolean)
  let text = lines.length > 1 && RUBRIC_LINE.test(lines[0]) ? lines.slice(1).join(' ') : collapse(value)
  if (!text) return ''
  text = text.replace(FOOTNOTE_ANCHOR, ' ').trim()
  // The Cloud's rubric and title also arrive flattened to one line, because
  // the reader normalises intra-paragraph newlines before it derives a heading.
  // The rubric ends in "CHAPTER"; what follows it is the chapter's title.
  const flatRubric = /^(HERE\s+BEGINNETH[\s\S]*?CHAPTER)\s+([\s\S]+)$/i.exec(text)
  if (flatRubric) text = collapse(flatRubric[2])
  // A heading that is a whole paragraph is not a heading; leave it whole and
  // let the caller put it in the rubric line instead.
  if (text.length > MAX_DISPLAY_HEADING) return text
  const withoutNoun = text.replace(NOUN_ORDINAL, '')
  if (withoutNoun.trim()) text = withoutNoun
  const withoutBare = text.replace(BARE_ORDINAL, '')
  if (withoutBare.trim()) text = withoutBare
  text = stripMarks(text)
  if (!text) return ''
  return titleCaseHeading(text)
}

/**
 * A heading's argument/lead line: the same anchor cleanup, but the words keep
 * their case and their marks, because this is quoted prose rather than a title.
 */
export function cleanLeadText(value: string): string {
  return collapse(value.replace(FOOTNOTE_ANCHOR, ' '))
}

/** True when the paragraph is only the printed ordinal ("CHAPTER 15", "Pensée 1"). */
export function isBareOrdinalLine(value: string): boolean {
  const text = collapse(value.replace(FOOTNOTE_ANCHOR, ' ').replace(/[_*]+/g, ' '))
  if (!text) return false
  if (new RegExp(`^${ORDINAL_NOUN}\\s+${ORDINAL_NUMBER}\\.?$`, 'i').test(text)) return true
  return /^(?:[0-9]{1,3}|[IVXLCDM]{1,8})\.$/.test(text)
}

/** True when the paragraph is a printed title rather than a sentence of prose. */
export function isTitleLine(value: string): boolean {
  const text = collapse(value.replace(FOOTNOTE_ANCHOR, ' ').replace(/[_*]+/g, ' '))
  if (!text || text.length > 160) return false
  if (isBareOrdinalLine(value)) return false
  // A verse range ("John 1:1-5") is a reference, not a title; the chapter's own
  // label already carries the number.
  if (/\d+:\d+/.test(text)) return false
  const words = text.split(/\s+/).length
  if (words < 2 || words > 24) return false
  // A line that ends in a full stop is a title only when it is printed in
  // capitals ("SHOWING WHAT ARE NO CERTAIN SIGNS … .").
  if (/[.!?]$/.test(text)) return !/\p{Ll}/u.test(text)
  return true
}

export interface DisplayHeading {
  /** The `<h1>` text. */
  heading: string
  /** The source's own argument, set as a rubric above the body. */
  lead: string | null
  /** The remaining paragraphs, unchanged. */
  body: string[]
}

/**
 * Derive the heading for a chapter, question or article row.
 *
 * `paragraphs` are the stored row's paragraphs; `fallback` is the row's label
 * ("Chapter 12"), used when the printed first line is not a heading. The first
 * paragraph is never dropped: it becomes the heading, the lead, or stays in the
 * body.
 */
export function chapterHeading(
  paragraphs: readonly string[],
  fallback: string,
): DisplayHeading {
  const body = [...paragraphs]
  const first = body.shift()
  if (first === undefined) return { heading: fallback, lead: null, body: [] }

  // NPNF: "Chapter XI.--On Counter Promises." The ordinal is the heading; the
  // summary is the source's own argument and belongs in the rubric line.
  const npnf = NPNF_CHAPTER.exec(collapse(first))
  if (npnf) {
    return {
      heading: titleCaseHeading(npnf[1].trim()),
      lead: cleanLeadText(npnf[2]),
      body,
    }
  }

  // A translator's bracketed note: keep it, as the rubric line.
  const note = TRAILING_NOTE.exec(collapse(first))
  if (note && !/^\s*\[\*?[0-9]+\]/.test(note[1])) {
    const heading = cleanHeadingText(note[1])
    if (heading) return { heading, lead: `[*${collapse(note[2])}]`, body }
  }

  // The Cloud of Unknowing prints its rubric, a newline, then the title. Keep
  // the rubric as the first body line so the reader sets it as a rubric.
  const rawLines = first
    .split(/\n+/)
    .map(collapse)
    .filter(Boolean)
  if (rawLines.length > 1 && RUBRIC_LINE.test(rawLines[0])) {
    const title = cleanHeadingText(rawLines.slice(1).join(' '))
    if (title) return { heading: title, lead: null, body: [rawLines[0], ...body] }
  }

  // An ordinal on its own line, with the real title on the next. A quoted
  // sentence that runs past the heading limit is the chapter's printed title
  // too, but it belongs in the rubric line rather than in the `<h1>`.
  if (isBareOrdinalLine(first) && body[0] && isTitleLine(body[0])) {
    const title = cleanHeadingText(body[0])
    if (title && title.length <= MAX_DISPLAY_HEADING) {
      return { heading: title, lead: null, body: body.slice(1) }
    }
    if (title) {
      return { heading: fallback, lead: cleanLeadText(body[0]), body: body.slice(1) }
    }
  }

  // A paragraph that is only the printed ordinal has no title of its own; the
  // row's label already names it, and the ordinal would duplicate the `<h1>`.
  if (isBareOrdinalLine(first)) return { heading: fallback, lead: null, body }

  const heading = cleanHeadingText(first)
  // A paragraph-length first line is the source's summary, not its heading.
  if (heading.length > MAX_DISPLAY_HEADING) {
    return { heading: fallback, lead: cleanLeadText(first), body }
  }
  if (!heading) return { heading: fallback, lead: null, body: [first, ...body] }
  return { heading, lead: null, body }
}

/**
 * Derive the heading for a book's, part's or section's opening row.
 *
 * The opening row's first line is usually the ordinal alone ("BOOK FIRST.") or
 * a short title block ("FIRST PART (FP: QQ 1-119)"), and the page is already
 * named by its label. A genuine printed subtitle on the next line is promoted
 * to the heading, because that is what the edition calls the part ("THOUGHTS
 * ON MIND AND ON STYLE", "SHOWING WHAT ARE DISTINGUISHING SIGNS …").
 */
export function openingHeading(
  paragraphs: readonly string[],
  fallback: string,
): DisplayHeading {
  const body = [...paragraphs]
  const first = body.shift()
  if (first === undefined) return { heading: fallback, lead: null, body: [] }
  if (isBareOrdinalLine(first) && body[0] && isTitleLine(body[0])) {
    const title = cleanHeadingText(body[0])
    if (title) return { heading: title, lead: null, body: body.slice(1) }
  }
  const heading = cleanHeadingText(first)
  if (!heading || heading.length > MAX_DISPLAY_HEADING) {
    return { heading: fallback, lead: null, body: [first, ...body] }
  }
  return { heading, lead: null, body }
}

export type OpeningKind = 'title-page' | 'preface' | 'dedication' | 'address' | 'introduction'

const KIND_TESTS: ReadonlyArray<readonly [OpeningKind, RegExp]> = [
  ['preface', /^(?:the\s+)?(?:translator'?s?\s+)?preface\b|^[\s\S]{0,80}?[.:]\s+preface\b/i],
  ['dedication', /^(?:the\s+)?(?:epistle\s+)?dedicat|^[\s\S]{0,80}?[.:]\s+dedicat/i],
  ['address', /^(?:an?\s+)?(?:address|epistle\s+dedicatory|dedicatory\s+epistle)\b|^to\s+the\s+(?:reader|king|queen|christian\s+reader)\b/i],
  ['introduction', /^(?:an?\s+)?introduction\b/i],
]

/** The stop words that say nothing about which work a title page names. */
const TITLE_STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'on', 'in', 'to', 'and', 'or', 'by', 'for', 'with',
  'commentary', 'commentaries', 'homilies', 'treatise', 'book', 'books',
  'according', 'gospel', 'saint', 'st', 'vol', 'volume', 'first', 'second',
  'third', 'fourth', 'fifth', 'new', 'translation', 'christian',
])

function significantWords(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !TITLE_STOP_WORDS.has(word))
}

/** Lowercase words only, so a title can be compared with punctuation ignored. */
function normalised(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

/** Does this short line name the work, or name its author? */
function namesTheWork(line: string, workTitle: string, author: string): boolean {  const text = collapse(line)
  if (text.length > 160) return false
  const words = new Set(significantWords(text))
  const workWords = significantWords(workTitle)
  if (workWords.some((word) => words.has(word))) return true
  const authorWords = significantWords(author)
  return authorWords.length > 0 && authorWords.every((word) => words.has(word))
}

/**
 * What a work's opening row is, when it is front matter rather than the work's
 * own first book. The kinds are read off the row's own first lines — a printed
 * "PREFACE.", a title page naming the work, a translation credit — never
 * inferred from the work's title or the edition's date.
 */
export function openingKinds(input: {
  workTitle: string
  author?: string
  paragraphs: readonly string[]
}): OpeningKind[] {
  const kinds: OpeningKind[] = []
  // The edition's own front matter can run to a dozen short lines before the
  // named rubric (title page, imprint, epigraph, then "THE TRANSLATOR'S
  // PREFACE"). Only lines that are themselves short can be a rubric, so a body
  // sentence that happens to mention a preface cannot be mistaken for one.
  const head = input.paragraphs.slice(0, 12)
  for (const paragraph of head) {
    const text = cleanLeadText(paragraph)
    if (text.length > 100) continue
    for (const [kind, test] of KIND_TESTS) {
      if (test.test(text) && !kinds.includes(kind)) kinds.push(kind)
    }
  }
  const translationCredit = head.slice(0, 8).some((paragraph) =>
    /^(?:a\s+)?(?:new\s+)?translation\b|^translated\b/i.test(
      // The credit is often printed in italics: "_A NEW TRANSLATION._".
      collapse(paragraph).replace(/^[_*\s]+/, ''),
    ),
  )
  // A title page names the work, or its author, on a short line. The edition
  // may split the title across two lines ("A TRANSLATION OF CALVIN'S VERSION
  // OF" / "THE EPISTLE TO THE ROMANS."), so the first four short lines count.
  // A line that is itself a rubric is not a title page: "Origen De Principiis.
  // Preface." is the work's own preface.
  const namesWork = head.slice(0, 4).some((paragraph) => {
    const line = collapse(paragraph)
    if (!line || line.length > 120) return false
    if (line.split(/\s+/).length > 14) return false
    if (KIND_TESTS.some(([, test]) => test.test(line))) return false
    // A title page prints its title in capitals ("THE EPISTLE TO THE ROMANS").
    // A section subtitle that happens to name the work ("Concerning the nature
    // of the affections.") is sentence case and is not a title page.
    // The exception is a line that prints the work's *whole* title ("Salus
    // electorum, sanguis Jesu; or, the death of death in the death of Christ"),
    // which no chapter title does.
    const namesWholeTitle = normalised(line).includes(normalised(input.workTitle))
    if (/\p{Ll}/u.test(line) && !namesWholeTitle) return false
    return namesTheWork(line, input.workTitle, input.author ?? '')
  })
  if (translationCredit || namesWork) kinds.unshift('title-page')
  return kinds
}

const KIND_LABELS: Record<OpeningKind, string> = {
  'title-page': 'Front Matter',
  preface: 'Preface',
  dedication: 'Dedication',
  address: 'Address',
  introduction: 'Introduction',
}

/** What the row holds, in the order an edition prints it. */
const KIND_CAPTIONS: Record<OpeningKind, string> = {
  'title-page': 'Title page',
  preface: 'preface',
  dedication: 'dedication',
  address: 'address',
  introduction: 'introduction',
}

/**
 * What the row holds, on one line, for the caption that replaces
 * "Section N of M" ("Title page and preface"). Derived from the row's own
 * printed lines only.
 */
export function openingCaption(kinds: readonly OpeningKind[]): string | null {
  const parts = (['title-page', 'preface', 'dedication', 'address', 'introduction'] as const)
    .filter((kind) => kinds.includes(kind))
    .map((kind) => KIND_CAPTIONS[kind])
  if (parts.length === 0) return null
  if (parts.length === 1) return parts[0].replace(/^./, (letter) => letter.toUpperCase())
  return `${parts[0]}, ${parts.slice(1).join(' and ')}`
}

/**
 * The honest label for an opening row: a title page is "Front Matter", a
 * printed preface is "Preface", and a row that carries several kinds is named
 * by the first two ("Preface and Dedication") rather than by a chapter number
 * it does not have.
 */
export function openingLabel(kinds: readonly OpeningKind[], fallback: string): string {
  const named = kinds.filter((kind) => kind !== 'title-page')
  if (kinds.includes('title-page')) return KIND_LABELS['title-page']
  if (named.length === 0) return fallback
  if (named.length === 1) return KIND_LABELS[named[0]]
  if (named.length === 2) return `${KIND_LABELS[named[0]]} and ${KIND_LABELS[named[1]]}`
  return KIND_LABELS['title-page']
}
