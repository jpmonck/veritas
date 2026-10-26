/**
 * Pure parsing/structuring for CCEL, Project Gutenberg and local-file sources.
 *
 * Everything in this file is deterministic and network-free. The fail-closed
 * rule lives here: a page that looks like a table of contents, an error page, a
 * truncated Gutenberg download, or a suspiciously short body raises ParseError
 * instead of being returned as if it were a complete volume. Callers must not
 * catch ParseError and write a partial row.
 */

import * as cheerio from 'cheerio'

import { contentHash } from './keys'
import {
  NOT_STATED_IN_SOURCE,
  ParseError,
  type Chunk,
  type ParsedVolume,
  type SourceCandidate,
  type WorkDefinition,
} from './types'

/**
 * Single repo-wide chunk size. The chunk ordinal is part of the import key, so
 * both entry points MUST use this constant; changing it re-keys every volume.
 */
export const DEFAULT_CHUNK_CHARS = 20_000

const MAX_PASSAGE_REFERENCES = 20
const MAX_TOPICS = 10
const EXCERPT_CHARS = 500

export function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function looksLikeHtml(text: string): boolean {
  return /<(?:!doctype|html|body|head|p|div|br|h[1-6]|table|section|article)\b/i.test(text.slice(0, 4000))
}

function hasGutenbergMarkers(text: string): boolean {
  return /^\*\*\*\s*(?:START|END) OF (?:THE|THIS) PROJECT GUTENBERG/im.test(text)
}

export interface GutenbergMetadata {
  title?: string
  author?: string
  translator?: string
  language?: string
  releaseDate?: string
}

export interface GutenbergExtraction {
  body: string
  metadata: GutenbergMetadata
  hasStart: boolean
  hasEnd: boolean
}

const START_MARKER = /^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG.*$/im
const END_MARKER = /^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG.*$/im

function readMetadata(prefix: string): GutenbergMetadata {
  const grab = (label: string): string | undefined => {
    const match = new RegExp(`^${label}:\\s*(.+?)\\s*$`, 'im').exec(prefix)
    return match?.[1]?.trim() || undefined
  }
  const translatedBy = /^\s*translated by[:\s]+(.+?)\s*$/im.exec(prefix)?.[1]?.trim()
  return {
    title: grab('Title'),
    author: grab('Author'),
    translator: grab('Translator') ?? translatedBy,
    language: grab('Language'),
    releaseDate: grab('Release Date'),
  }
}

/**
 * Remove the Project Gutenberg license/header/footer. Returns the body between
 * the START and END markers plus the bibliographic header.
 */
export function stripGutenbergWrapper(text: string): GutenbergExtraction {
  const start = START_MARKER.exec(text)
  const end = END_MARKER.exec(text)

  if (!start || start.index === undefined) {
    return { body: text, metadata: readMetadata(text.slice(0, 4000)), hasStart: false, hasEnd: Boolean(end) }
  }

  const bodyStart = start.index + start[0].length
  if (!end || end.index === undefined || end.index <= bodyStart) {
    return {
      body: text.slice(bodyStart),
      metadata: readMetadata(text.slice(0, start.index)),
      hasStart: true,
      hasEnd: false,
    }
  }

  return {
    body: text.slice(bodyStart, end.index),
    metadata: readMetadata(text.slice(0, start.index)),
    hasStart: true,
    hasEnd: true,
  }
}

export interface HtmlExtraction {
  text: string
  title: string
  linkCount: number
  linkTextChars: number
  isTableOfContents: boolean
}

const CONTENT_SELECTORS = [
  '#content',
  '#main-content',
  '.content',
  '#main',
  'main',
  'article',
  '.text',
  '.book',
  '#book',
  '.chapter',
  '#chapter',
]

/** Extract readable prose from an HTML document, dropping chrome and scripts. */
export function extractHtmlDocument(html: string): HtmlExtraction {
  const $ = cheerio.load(html)

  $('script, style, noscript, nav, header, footer, aside, form, iframe, svg, button').remove()
  $(
    '.navigation, .menu, .toc, .table-of-contents, .sidebar, .breadcrumb, .breadcrumbs, .site-header, .site-footer, .footer, .header, .pager, .pagination',
  ).remove()

  const linkCount = $('a').length
  const linkTextChars = normalizeWhitespace($('a').text()).length
  const title = normalizeWhitespace($('title').first().text())

  const bodyText = $('body').text()
  const bodyLength = bodyText.trim().length
  let root = $('body')
  let rootLength = bodyLength

  for (const selector of CONTENT_SELECTORS) {
    const candidate = $(selector).first()
    if (!candidate.length) continue
    const length = candidate.text().trim().length
    // Prefer a semantic content container when it holds most of the page.
    if (length > rootLength * 0.35 && length > 500) {
      root = candidate
      rootLength = length
      break
    }
  }

  const clone = root.clone()
  clone.find('br').replaceWith('\n')
  clone
    .find('p, div, li, h1, h2, h3, h4, h5, h6, blockquote, tr, section, article')
    .each((_, element) => {
      $(element).append('\n\n')
    })

  const text = normalizeWhitespace(clone.text())

  const tocHeading = /^(?:table of contents|contents)\s*$/im.test(text.slice(0, 3000))
  const denseLinkText = linkCount >= 25 && linkTextChars >= text.length * 0.35
  const shortToc = tocHeading && linkCount >= 10 && text.length < 20_000
  const linkOnlyPage = text.length < 1_000 && linkCount >= 20
  const isTableOfContents = denseLinkText || shortToc || linkOnlyPage

  return { text, title, linkCount, linkTextChars, isTableOfContents }
}

function isErrorPage(text: string): boolean {
  const head = text.slice(0, 400)
  return (
    text.length < 5_000 &&
    /(?:^|\n)\s*(?:404|403)\b|page not found|the page you (?:requested|are looking for) could not be found|access denied|forbidden/i.test(
      head,
    )
  )
}

interface Span {
  start: number
  end: number
}

function splitParagraphs(normalized: string): Span[] {
  const spans: Span[] = []
  let cursor = 0

  while (cursor <= normalized.length) {
    const separator = normalized.indexOf('\n\n', cursor)
    const end = separator === -1 ? normalized.length : separator
    const raw = normalized.slice(cursor, end)
    const leading = raw.length - raw.trimStart().length
    const trimmed = raw.trim()

    if (trimmed.length > 0) {
      const start = cursor + leading
      spans.push({ start, end: start + trimmed.length })
    }

    if (separator === -1) break
    cursor = separator + 2
  }

  return spans
}

function hardSplit(normalized: string, span: Span, chunkChars: number): Span[] {
  const pieces: Span[] = []
  let start = span.start

  while (start < span.end) {
    let end = Math.min(start + chunkChars, span.end)
    if (end < span.end) {
      const window = normalized.slice(start, end)
      const sentence = window.lastIndexOf('. ')
      const newline = window.lastIndexOf('\n')
      const space = window.lastIndexOf(' ')
      const cut = Math.max(sentence + 1, newline, space)
      if (cut > chunkChars * 0.5) end = start + cut
    }

    pieces.push({ start, end })
    start = end
    while (start < span.end && (normalized[start] === ' ' || normalized[start] === '\n')) start++
  }

  return pieces
}

/**
 * Split normalized text into deterministic chunks. `charStart`/`charEnd` are
 * offsets into `normalized`, and `chunk.text` is always exactly
 * `normalized.slice(charStart, charEnd)`.
 */
export function chunkText(text: string, chunkChars: number = DEFAULT_CHUNK_CHARS): Chunk[] {
  if (!Number.isInteger(chunkChars) || chunkChars < 200) {
    throw new Error(`chunkChars must be an integer >= 200, got ${String(chunkChars)}`)
  }

  const normalized = normalizeWhitespace(text)
  if (!normalized) return []

  const spans: Span[] = []
  for (const paragraph of splitParagraphs(normalized)) {
    if (paragraph.end - paragraph.start > chunkChars) {
      spans.push(...hardSplit(normalized, paragraph, chunkChars))
      continue
    }
    const current = spans[spans.length - 1]
    if (current && paragraph.end - current.start <= chunkChars) {
      current.end = paragraph.end
    } else {
      spans.push({ ...paragraph })
    }
  }

  return spans.map((span, index) => ({
    index,
    text: normalized.slice(span.start, span.end),
    charStart: span.start,
    charEnd: span.end,
  }))
}

export function generateExcerpt(text: string, maxLength: number = EXCERPT_CHARS): string {
  if (text.length <= maxLength) return text

  const truncated = text.slice(0, maxLength)
  const lastSentence = truncated.lastIndexOf('. ')
  const lastSpace = truncated.lastIndexOf(' ')

  const cutPoint = lastSentence > maxLength * 0.7 ? lastSentence + 1 : lastSpace > 0 ? lastSpace : maxLength
  return `${truncated.slice(0, cutPoint).trimEnd()}...`
}

const BIBLE_BOOKS = new Set([
  'genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges', 'ruth',
  'samuel', 'kings', 'chronicles', 'ezra', 'nehemiah', 'esther', 'job', 'psalm', 'psalms',
  'proverbs', 'ecclesiastes', 'song', 'isaiah', 'jeremiah', 'lamentations', 'ezekiel',
  'daniel', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
  'zephaniah', 'haggai', 'zechariah', 'malachi', 'matthew', 'mark', 'luke', 'john', 'acts',
  'romans', 'corinthians', 'galatians', 'ephesians', 'philippians', 'colossians',
  'thessalonians', 'timothy', 'titus', 'philemon', 'hebrews', 'james', 'peter', 'jude',
  'revelation',
  // Common abbreviations used by the sources.
  'gen', 'ex', 'exod', 'lev', 'num', 'deut', 'josh', 'judg', 'ps', 'psa', 'prov', 'eccl',
  'isa', 'jer', 'lam', 'ezek', 'dan', 'matt', 'mt', 'mk', 'lk', 'jn', 'jhn', 'rom', 'rom.',
  'cor', 'gal', 'eph', 'phil', 'col', 'thess', 'tim', 'tit', 'heb', 'jas', 'pet', 'rev',
])

export function extractPassageReferences(text: string): string[] {
  const pattern = /\b((?:[1-3]\s+)?[A-Z][A-Za-z]+)\.?\s+(\d{1,3}):(\d{1,3})(?:\s?[-–]\s?(\d{1,3}))?\b/g
  const references = new Set<string>()

  for (const match of text.matchAll(pattern)) {
    const book = match[1]
    const chapter = match[2]
    const verse = match[3]
    const verseEnd = match[4]
    const normalizedBook = book.replace(/\s+/g, ' ').trim().toLowerCase()

    if (!BIBLE_BOOKS.has(normalizedBook)) continue
    references.add(`${book} ${chapter}:${verse}${verseEnd ? `-${verseEnd}` : ''}`)
    if (references.size >= MAX_PASSAGE_REFERENCES) break
  }

  return [...references]
}

const TOPIC_KEYWORDS: Array<[string, string]> = [
  ['grace', 'grace'],
  ['salvation', 'salvation'],
  ['justification', 'justification'],
  ['trinity', 'trinity'],
  ['incarnation', 'incarnation'],
  ['atonement', 'atonement'],
  ['redemption', 'redemption'],
  ['sanctification', 'sanctification'],
  ['predestination', 'predestination'],
  ['election', 'election'],
  ['covenant', 'covenant'],
  ['church', 'ecclesiology'],
  ['sacrament', 'sacraments'],
  ['baptism', 'baptism'],
  ["lord's supper", "lord's supper"],
  ['eschatology', 'eschatology'],
  ['resurrection', 'resurrection'],
  ['christology', 'christology'],
  ['pneumatology', 'holy spirit'],
  ['sin', 'sin'],
  ['faith', 'faith'],
  ['hope', 'hope'],
  ['love', 'love'],
]

export function inferTopics(text: string): string[] {
  const lower = text.toLowerCase()
  const topics = new Set<string>()
  for (const [keyword, topic] of TOPIC_KEYWORDS) {
    if (lower.includes(keyword)) topics.add(topic)
    if (topics.size >= MAX_TOPICS) break
  }
  return [...topics]
}

export interface ParseVolumeInput {
  /** Raw response body (HTML or plain text). */
  body: string
  source: SourceCandidate
  work: WorkDefinition
  retrievedAt: string
  chunkChars?: number
}

export function parseVolume(input: ParseVolumeInput): ParsedVolume {
  const { body, source, work, retrievedAt } = input
  const warnings: string[] = []

  if (!body || body.trim().length === 0) {
    throw new ParseError('empty_response', `empty response for ${source.url}`, { url: source.url })
  }

  let text: string
  let translatorFromSource: string | undefined

  const treatAsGutenberg = source.kind === 'gutenberg' || hasGutenbergMarkers(body)
  if (treatAsGutenberg) {
    const extracted = stripGutenbergWrapper(body)
    if (!extracted.hasStart) {
      throw new ParseError(
        'missing_gutenberg_markers',
        `Gutenberg body for ${source.url} has no START marker; refusing to import an unverifiable text`,
        { url: source.url },
      )
    }
    if (!extracted.hasEnd) {
      throw new ParseError(
        'truncated_gutenberg_download',
        `Gutenberg body for ${source.url} has no END marker; refusing to import a possibly truncated text`,
        { url: source.url },
      )
    }
    text = normalizeWhitespace(extracted.body)
    translatorFromSource = extracted.metadata.translator
    if (extracted.metadata.title) warnings.push(`source title: ${extracted.metadata.title}`)
    if (extracted.metadata.author) warnings.push(`source author: ${extracted.metadata.author}`)
    if (extracted.metadata.language) warnings.push(`source language: ${extracted.metadata.language}`)
  } else if (looksLikeHtml(body)) {
    const extracted = extractHtmlDocument(body)
    if (extracted.isTableOfContents) {
      throw new ParseError(
        'table_of_contents',
        `response for ${source.url} looks like a table of contents (${extracted.linkCount} links, ${extracted.text.length} chars); refusing to import it as the work`,
        { url: source.url, linkCount: extracted.linkCount, textLength: extracted.text.length },
      )
    }
    text = extracted.text
    if (extracted.title) warnings.push(`source title: ${extracted.title}`)
  } else {
    text = normalizeWhitespace(body)
  }

  if (isErrorPage(text)) {
    throw new ParseError('error_page', `response for ${source.url} looks like an error page`, { url: source.url })
  }

  const floor = work.minExpectedChars
  if (text.length < floor) {
    throw new ParseError(
      'text_too_short',
      `parsed ${text.length} chars for "${work.title}" from ${source.url}; floor is ${floor}. Refusing to store an incomplete text`,
      { url: source.url, parsedChars: text.length, floor },
    )
  }

  const chunks = chunkText(text, input.chunkChars)
  if (chunks.length === 0) {
    throw new ParseError('no_chunks', `no chunks produced for "${work.title}" from ${source.url}`, { url: source.url })
  }

  const translator = (source.translator ?? translatorFromSource ?? NOT_STATED_IN_SOURCE).trim() || NOT_STATED_IN_SOURCE

  return {
    source,
    text,
    chunks,
    translator,
    volumeSha256: contentHash(text),
    retrievedAt,
    warnings,
  }
}
