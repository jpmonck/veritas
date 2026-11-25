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

import { CCEL_CATALOG, normalizeWorkId } from './catalog'
import { contentHash, sectionLocator } from './keys'
import { extractSections } from './sections'
import {
  NOT_STATED_IN_SOURCE,
  ParseError,
  type Chunk,
  type ParsedSection,
  type ParsedSourceMetadata,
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
  /** The literal `*** START OF ... ***` line itself, when present. */
  startLine?: string
}

export interface GutenbergExtraction {
  body: string
  metadata: GutenbergMetadata
  hasStart: boolean
  hasEnd: boolean
}

const START_MARKER = /^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG.*$/im
const END_MARKER = /^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG.*$/im

function readMetadata(prefix: string, startLine?: string): GutenbergMetadata {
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
    startLine,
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

  const startLine = start[0].trim()
  const bodyStart = start.index + start[0].length
  if (!end || end.index === undefined || end.index <= bodyStart) {
    return {
      body: text.slice(bodyStart),
      metadata: readMetadata(text.slice(0, start.index), startLine),
      hasStart: true,
      hasEnd: false,
    }
  }

  return {
    body: text.slice(bodyStart, end.index),
    metadata: readMetadata(text.slice(0, start.index), startLine),
    hasStart: true,
    hasEnd: true,
  }
}

/**
 * How far past the START marker we look for a title page when a Gutenberg file
 * carries no structured `Title:`/`Author:` header. Older Gutenberg files (e.g.
 * #3296 Confessions, #131 Pilgrim's Progress) put the title page in the body
 * instead of the header, so requiring a header would false-reject real texts.
 */
const IDENTITY_PREAMBLE_CHARS = 2_500

/** Tokens shorter than this are structural noise ("of", "on", "vol", "2"). */
const MIN_IDENTITY_TOKEN_CHARS = 4

/**
 * Words that carry no identity on their own. Kept deliberately small: dropping
 * a real title word would weaken the check, so only generic bibliographic and
 * grammatical noise is removed.
 */
const IDENTITY_STOPWORDS = new Set([
  'the', 'and', 'for', 'from', 'with', 'this', 'that', 'these', 'those', 'his', 'her', 'its',
  'their', 'saint', 'volume', 'vol', 'part', 'book', 'books', 'works', 'work', 'translated',
  'translation', 'translator', 'edited', 'editor', 'edition', 'introduction', 'preface',
  'notes', 'appendix', 'complete', 'unabridged', 'concerning', 'being',
])

/**
 * Given names are not evidence of authorship on their own: "John Owen" and
 * "John Bunyan" share "john". Surnames/regnal names (Augustine, Anselm,
 * Aquinas, Calvin...) are kept.
 */
const COMMON_GIVEN_NAMES = new Set([
  'john', 'thomas', 'martin', 'charles', 'richard', 'jonathan', 'william', 'james', 'george',
  'henry', 'edward', 'robert', 'david', 'peter', 'paul', 'francis', 'francois', 'joseph',
  'michael', 'andrew', 'stephen', 'philip', 'nicholas', 'alexander', 'samuel', 'daniel',
  'matthew', 'mark', 'luke', 'benjamin', 'gregory', 'bernard',
])

/**
 * NFKC-normalize, case-fold, strip diacritics and punctuation, and collapse
 * whitespace. Apostrophes are deleted rather than replaced so "Pilgrim's" and
 * "Pilgrims" normalise identically.
 */
export function normaliseIdentityText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02bc\u00b4']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function identityTokensAtLeast(value: string, minimumChars: number): string[] {
  const tokens = normaliseIdentityText(value)
    .split(' ')
    .filter((token) => token.length >= minimumChars && !IDENTITY_STOPWORDS.has(token))
  return [...new Set(tokens)]
}

function identityTokens(value: string): string[] {
  return identityTokensAtLeast(value, MIN_IDENTITY_TOKEN_CHARS)
}

/**
 * Author evidence keeps a three-letter surname that the title floor drops.
 * "Law" is a real surname and the whole of William Law's distinctive name, but
 * the four-character floor used for title tokens would delete it and leave only
 * the given name "William", which COMMON_GIVEN_NAMES then refuses as authorship
 * evidence. Only the author comparison uses this wider floor; title matching is
 * unchanged. Comparison is still expected→observed, so extra three-letter words
 * in a document cannot match a title token.
 */
function authorIdentityTokens(value: string): string[] {
  return identityTokensAtLeast(value, 3)
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1
  const cols = b.length + 1
  let previous = Array.from({ length: cols }, (_, index) => index)

  for (let i = 1; i < rows; i++) {
    const current = [i]
    for (let j = 1; j < cols; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }

  return previous[cols - 1]
}

/**
 * Tolerant token match for alternate spellings and inflections. Exact equality
 * always wins; prefixes handle "Confession"/"Confessions"; a small edit budget
 * handles "Proslogion"/"Proslogium" while never bridging unrelated names.
 */
function identityTokenMatches(a: string, b: string): boolean {
  if (a === b) return true
  const shorter = Math.min(a.length, b.length)
  if (shorter < 5) return false
  if (a.startsWith(b) || b.startsWith(a)) return true
  return editDistance(a, b) <= (shorter >= 7 ? 2 : 1)
}

interface IdentityMatch {
  expected: string[]
  matched: string[]
}

function matchIdentity(expected: string, observed: string): IdentityMatch {
  return matchTokenLists(identityTokens(expected), identityTokens(observed))
}

function matchTokenLists(expectedTokens: string[], observedTokens: string[]): IdentityMatch {
  const matched = expectedTokens.filter((expectedToken) =>
    observedTokens.some((observedToken) => identityTokenMatches(expectedToken, observedToken)),
  )
  return { expected: expectedTokens, matched }
}

function matchAuthorIdentity(expected: string, observed: string): IdentityMatch {
  return matchTokenLists(authorIdentityTokens(expected), authorIdentityTokens(observed))
}

interface WorkTitleMatch extends IdentityMatch {
  /** The catalog title (or verified alias) the evidence matched. */
  against: string
}

/**
 * Title matching across the canonical title and any verified edition aliases.
 * The field that clears the threshold wins; otherwise the field with the most
 * matched tokens is reported (so the error names what the page actually said).
 *
 * Aliases are deliberately explicit data (`alternateTitles`), not fuzzy title
 * search: only a title that was verified to name this same work can widen the
 * gate. This is how CCEL's "Handbook on Faith, Hope, and Love" can be accepted
 * for the Enchiridion without accepting "Confessions and Enchiridion" for
 * Confessions alone.
 */
function matchWorkTitle(work: WorkDefinition, observed: string): WorkTitleMatch {
  const candidates = [work.title, ...(work.alternateTitles ?? [])]
  let best: WorkTitleMatch | undefined

  for (const candidate of candidates) {
    const match = matchIdentity(candidate, observed)
    const required = Math.min(2, match.expected.length)
    const isOk = required > 0 && match.matched.length >= required
    if (!best) {
      best = { ...match, against: candidate }
      continue
    }
    const bestRequired = Math.min(2, best.expected.length)
    const bestOk = bestRequired > 0 && best.matched.length >= bestRequired
    if (isOk !== bestOk ? isOk : match.matched.length > best.matched.length) {
      best = { ...match, against: candidate }
    }
  }

  return best ?? { expected: [], matched: [], against: work.title }
}

export interface SourceIdentityEvidence {
  /** Everything the document states that may name the author. */
  authorText: string
  /** Everything the document states that may name the title. */
  titleText: string
  /**
   * The single title string the document declares about itself (Gutenberg
   * `Title:`, CCEL `Title:`, HTML `<title>`). Scope is judged on this, not on
   * the wider evidence text, so prose can never look like a joint title.
   */
  titleClaim?: string
  statedAuthor?: string
  statedTitle?: string
  titlePageExcerpt?: string
}

type IdentityFormat = 'gutenberg' | 'html' | 'ccel-text' | 'archive-text'

const IDENTITY_FORMAT_LABEL: Record<IdentityFormat, string> = {
  gutenberg: 'Gutenberg',
  html: 'HTML',
  'ccel-text': 'CCEL text',
  'archive-text': 'Internet Archive text',
}

/* ------------------------------------------------------------------------- *
 * Scope guard
 *
 * Identity answers "is this document by the right author about the right
 * work?". It cannot answer "does it contain ONLY that work?". Three catalog
 * sources pass identity while being whole-volume editions that contribute only
 * part of themselves to one work:
 *
 *   "Confessions and Enchiridion"                          -> Confessions
 *   "NPNF1-14 ... Homilies on ... John and ... Hebrews"    -> Homilies on John
 *   "Proslogium; Monologium; An Appendix ...; and Cur Deus Homo" -> Proslogion
 *
 * Today only `disabledReason` in the catalog stops them; re-enable one and the
 * import would succeed and attribute the extra work's text to the catalog work.
 *
 * The rule runs on the title the document itself declares (never the catalog
 * title), and only after identity has passed. It fails closed when that claim
 * either
 *   1. carries explicit whole-volume vocabulary ("NPNF1-14", "A Select Library",
 *      "Basic Works", "Collected Works", "The Works of ..."), or
 *   2. names a DIFFERENT catalog work inside a co-ordinated title list
 *      ("Confessions and Enchiridion"), or
 *   3. co-ordinates a second, independent work-title after this work's title
 *      (an "epistle", "homily", "commentary" ... with its own distinctive
 *      words), or
 *   4. lists two or more separate titles after this work's title, one of which
 *      carries more than one distinctive word (a semicolon/comma list such as
 *      Anselm's four-work volume).
 *
 * Deliberately NOT treated as evidence of a different scope:
 *   - a subtitle, translator, editor, volume number or "(Vol. 1 of 2)" tag,
 *     because those segments carry no independent work title;
 *   - words of the work's own title (and its verified `alternateTitles`), so
 *     "Of God and His Creatures" and "Handbook on Faith, Hope, and Love" are
 *     single works whose titles merely contain "and".
 *
 * Limits (documented, not hidden):
 *   - It reads the DECLARED title only. A composite file whose title block
 *     claims just this work (while its body contains another work too) is
 *     invisible to it; the minExpectedChars floor is the only other guard.
 *   - It knows the catalog, so a second work outside the catalog is caught only
 *     by the structural list/genre heuristics, and an unusual co-ordinate title
 *     for a genuinely single work could still be rejected (fail-closed, safe).
 *   - A partial extraction (e.g. book I of Confessions in a file still titled
 *     "Confessions") passes: scope here means "one work, not several", not
 *     "complete".
 * ------------------------------------------------------------------------- */

/** Coordination in a title: `;`, `and`, `&`. Commas alone are not enough. */
const SCOPE_SPLIT = /\s*(?:;|\band\b|&)\s*/i

/**
 * Segments that are edition credits rather than work titles. Applying the
 * scope rule to "Translated by A and B" would invent a second work.
 */
const SCOPE_CREDIT_LEAD =
  /^(?:by|translated|translation|edited|editor|editors|with|introduction|preface|foreword|prologue|notes|commentary\s+by|abridged|revised|enlarged|illustrated|selected|selections)\b/i

/** Vocabulary that only appears on a multi-work/whole-series title. */
const SCOPE_COLLECTION_MARKERS: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /\bNPNF\s*[-:.]?\s*\d+\b/i, label: 'an NPNF series volume (NPNF<n>)' },
  { pattern: /\b(?:ante|post)[-\s]?nicene fathers\b/i, label: 'a Nicene/Post-Nicene Fathers series volume' },
  { pattern: /\bselect library\b/i, label: 'a "Select Library" series volume' },
  { pattern: /\bbasic works\b/i, label: 'a "Basic Works" collection' },
  { pattern: /\bcollected works\b/i, label: 'a collected-works volume' },
  {
    pattern: /\b(?:selected|choice|collected)\s+(?:sermons|works|writings|essays|letters|poems|treatises|discourses)\b/i,
    label: 'a selected/collected edition',
  },
  { pattern: /\bselections?\s+from\b/i, label: 'a "Selections from ..." volume' },
  { pattern: /\banthology\b/i, label: 'an anthology' },
  { pattern: /^\s*the works of\b/i, label: 'a "Works of ..." volume' },
  {
    pattern: /\b(?:two|three|four|five|six|seven|eight|nine|ten)\s+(?:complete\s+|distinct\s+|separate\s+)?(?:works|treatises)\b/i,
    label: 'a stated multi-work collection',
  },
]

/**
 * Head nouns that announce a separate work rather than modify this one. Only
 * consulted when the segment also has a second distinctive word, so "the
 * Epistle to the Hebrews" counts but a bare "Epistle" subtitle does not.
 */
const SCOPE_WORK_HEADS = new Set([
  'homily', 'homilies', 'sermon', 'sermons', 'epistle', 'epistles', 'letter', 'letters',
  'commentary', 'commentaries', 'treatise', 'treatises', 'oration', 'orations',
  'dialogue', 'dialogues', 'apology', 'discourse', 'discourses', 'lecture', 'lectures',
  'meditation', 'meditations', 'psalm', 'psalms', 'gospel', 'gospels',
])

interface ScopeSegment {
  text: string
  significantTokens: string[]
  /** True when none of the segment's words belong to this work's own titles. */
  foreign: boolean
  /** The catalog work this segment names, when it names one. */
  catalogWork?: WorkDefinition
}

function splitScopeSegments(claim: string): string[] {
  return claim
    .split(SCOPE_SPLIT)
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0)
}

function workTitleTokens(work: WorkDefinition): string[] {
  return [
    ...new Set([work.title, ...(work.alternateTitles ?? [])].flatMap((title) => identityTokens(title))),
  ]
}

function matchCatalogWork(
  work: WorkDefinition,
  text: string,
  catalog: readonly WorkDefinition[],
): WorkDefinition | undefined {
  const selfId = normalizeWorkId(work.author, work.title)
  for (const entry of catalog) {
    if (normalizeWorkId(entry.author, entry.title) === selfId) continue
    for (const candidate of [entry.title, ...(entry.alternateTitles ?? [])]) {
      const match = matchIdentity(candidate, text)
      const required = Math.min(2, match.expected.length)
      if (required > 0 && match.matched.length >= required) return entry
    }
  }
  return undefined
}

function describeWork(entry: WorkDefinition): string {
  return `"${entry.author} - ${entry.title}"`
}

/**
 * Fail closed when a document that passed identity is nevertheless a whole
 * volume or collection rather than the single catalog work. See the block
 * comment above for the rule and its limits.
 */
function assertScopeEvidence(
  work: WorkDefinition,
  source: SourceCandidate,
  evidence: SourceIdentityEvidence,
  format: IdentityFormat,
  catalog: readonly WorkDefinition[] = CCEL_CATALOG,
): void {
  const claim = evidence.titleClaim?.trim()
  // No declared title means there is nothing to read scope from. Identity may
  // still have passed on other evidence; do not invent a title here.
  if (!claim) return

  const label = IDENTITY_FORMAT_LABEL[format]
  const reject = (reason: string, extra: Record<string, unknown> = {}): never => {
    throw new ParseError(
      'source_scope_mismatch',
      `${label} source scope mismatch for ${source.url}: catalog work "${work.author} - ${work.title}" is a single work, ` +
        `but the document's own title "${claim}" ${reason}. Refusing to import a whole volume or collection under one work's name`,
      {
        url: source.url,
        expectedAuthor: work.author,
        expectedTitle: work.title,
        titleClaim: claim,
        ...extra,
      },
    )
  }

  const marker = SCOPE_COLLECTION_MARKERS.find(({ pattern }) => pattern.test(claim))

  const ownTokens = workTitleTokens(work)
  const segments: ScopeSegment[] = splitScopeSegments(claim)
    .filter((segment) => !SCOPE_CREDIT_LEAD.test(segment))
    .map((segment) => {
      const significantTokens = identityTokens(segment)
      const contributes =
        significantTokens.length === 0 ||
        significantTokens.some((token) => ownTokens.some((own) => identityTokenMatches(token, own)))
      return {
        text: segment,
        significantTokens,
        foreign: significantTokens.length > 0 && !contributes,
        catalogWork: significantTokens.length > 0 && !contributes
          ? matchCatalogWork(work, segment, catalog)
          : undefined,
      }
    })
    .filter((segment) => segment.significantTokens.length > 0)

  const foreign = segments.filter((segment) => segment.foreign)

  const details = {
    titleSegments: segments.map((segment) => ({
      text: segment.text,
      tokens: segment.significantTokens,
      foreign: segment.foreign,
      catalogWork: segment.catalogWork ? describeWork(segment.catalogWork) : undefined,
    })),
  }

  const namedWork = foreign.find((segment) => segment.catalogWork)
  if (namedWork?.catalogWork) {
    reject(
      `also names the different catalog work ${describeWork(namedWork.catalogWork)} (as "${namedWork.text}")`,
      { ...details, matchedCatalogWork: describeWork(namedWork.catalogWork) },
    )
  }

  const namedGenreWork = foreign.find(
    (segment) =>
      segment.significantTokens.length >= 2 &&
      segment.significantTokens.some((token) => SCOPE_WORK_HEADS.has(token)),
  )
  if (namedGenreWork) {
    reject(`co-ordinates a second work ("${namedGenreWork.text}")`, details)
  }

  if (marker) reject(`declares ${marker.label}`, { ...details, collectionMarker: marker.label })

  // Two or more unrelated title-like parts, one of them substantial: a list of
  // works (Anselm's "Proslogium; Monologium; ...; Cur Deus Homo"). A single
  // foreign fragment such as "His Creatures" is just an unusual subtitle.
  if (
    foreign.length >= 2 &&
    (claim.includes(';') || foreign.some((segment) => segment.significantTokens.length >= 2))
  ) {
    reject(`lists ${foreign.length} separate titles after this work's own`, details)
  }
}

/**
 * Shared fail-closed identity decision used by every source kind.
 *
 * Gutenberg downloads, CCEL plain-text downloads and CCEL HTML pages all have to
 * name the catalog author and title before a byte is written. The rule is the
 * same for all three (see the tolerance notes above `assertGutenbergIdentity`):
 *  - at least one distinctive author token must match (given names are ignored);
 *  - the title must match every expected significant token up to two;
 *  - a document that states no author is accepted on title evidence alone with
 *    a warning, exactly like the Gutenberg path.
 */
function assertIdentityEvidence(
  work: WorkDefinition,
  source: SourceCandidate,
  evidence: SourceIdentityEvidence,
  format: IdentityFormat,
  startLine?: string,
): string[] {
  const author = matchAuthorIdentity(work.author, evidence.authorText)
  const title = matchWorkTitle(work, evidence.titleText)
  const label = IDENTITY_FORMAT_LABEL[format]

  const distinctiveAuthorMatches = author.matched.filter((token) => !COMMON_GIVEN_NAMES.has(token))
  const requiredTitleMatches = Math.min(2, title.expected.length)
  const authorOk = distinctiveAuthorMatches.length > 0
  const titleOk = requiredTitleMatches > 0 && title.matched.length >= requiredTitleMatches
  const authorStated = evidence.statedAuthor !== undefined
  const docNoun = format === 'html' ? 'page' : 'file'

  const found =
    evidence.statedAuthor !== undefined || evidence.statedTitle !== undefined
      ? `the ${docNoun} says author "${evidence.statedAuthor ?? 'not stated'}" and title "${evidence.statedTitle ?? 'not stated'}"`
      : format === 'gutenberg'
        ? `the file has no Author:/Title: header${
            evidence.titlePageExcerpt ? `; its title page begins "${evidence.titlePageExcerpt}"` : ''
          }`
        : `the ${docNoun} states no author or title${
            evidence.titlePageExcerpt ? `; it begins "${evidence.titlePageExcerpt}"` : ''
          }`

  const details = {
    url: source.url,
    expectedAuthor: work.author,
    expectedTitle: work.title,
    alternateTitles: work.alternateTitles,
    statedAuthor: evidence.statedAuthor,
    statedTitle: evidence.statedTitle,
    titlePageExcerpt: evidence.titlePageExcerpt,
    startLine,
    matchedTitleAgainst: title.against,
    matchedAuthorTokens: distinctiveAuthorMatches,
    matchedTitleTokens: title.matched,
  }

  if (author.expected.length === 0 || title.expected.length === 0) {
    throw new ParseError(
      'source_identity_unverifiable',
      `${label} source identity unverifiable for ${source.url}: the catalog entry for "${work.author} - ${work.title}" ` +
        'has no distinctive author/title tokens to compare, so the download cannot be proven to be this work. Refusing to import it',
      details,
    )
  }

  if (titleOk && authorOk) {
    assertScopeEvidence(work, source, evidence, format)
    return []
  }
  if (titleOk && !authorStated) {
    assertScopeEvidence(work, source, evidence, format)
    return [
      `${source.url}: source states no author; identity accepted on title evidence alone for "${work.title}"`,
    ]
  }

  throw new ParseError(
    'source_identity_mismatch',
    `${label} source identity mismatch for ${source.url}: catalog expects author "${work.author}" and title "${work.title}"` +
      `${work.alternateTitles?.length ? ` (or "${work.alternateTitles.join('" / "')}")` : ''}, ` +
      `but ${found}` +
      `${startLine ? ` (start line: ${startLine})` : ''}. Refusing to import a different book`,
    details,
  )
}

function startLineTitle(startLine: string | undefined): string {
  if (!startLine) return ''
  return startLine
    .replace(/^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG (?:EBOOK )?/i, '')
    .replace(/\*\*\*.*$/, '')
    .trim()
}

export interface GutenbergIdentityEvidence {
  /** Author evidence: the header `Author:` field, else the bounded title page. */
  authorText: string
  /** Title evidence: the header `Title:` field, else the bounded title page. */
  titleText: string
  /**
   * The declared title: the header `Title:` field, else the first non-empty
   * line of the title page. Used by the scope guard.
   */
  titleClaim?: string
  /** What the file itself states, for error messages. */
  statedAuthor?: string
  statedTitle?: string
  startLine?: string
  /** First non-empty lines after START, used to name what was found instead. */
  titlePageExcerpt?: string
}

export function readGutenbergIdentity(
  metadata: GutenbergMetadata,
  bodyAfterStart: string,
): GutenbergIdentityEvidence {
  const preamble = bodyAfterStart.slice(0, IDENTITY_PREAMBLE_CHARS)
  const frontMatter = `${startLineTitle(metadata.startLine)}\n${preamble}`
  const authorText = metadata.author ?? frontMatter
  const titleText = metadata.title ?? frontMatter
  const titlePageLines = preamble
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
  const titlePageExcerpt = titlePageLines.slice(0, 3).join(' / ').slice(0, 200)
  return {
    authorText,
    titleText,
    // Older files put the title page in the body; its first line is the title.
    titleClaim: metadata.title ?? titlePageLines[0],
    statedAuthor: metadata.author,
    statedTitle: metadata.title,
    startLine: metadata.startLine,
    titlePageExcerpt: titlePageExcerpt || undefined,
  }
}

/**
 * Fail-closed identity gate for Gutenberg texts.
 *
 * The old importer stripped the header without reading it, so a URL that serves
 * a different book (e.g. #1236 Noah Brooks for Augustine's On Christian
 * Doctrine) passed every length check and was written under the wrong author.
 *
 * BOTH author and title evidence are required whenever the file states an
 * author:
 *  - author: at least one matching distinctive token (given names are ignored,
 *    because first names do not identify a work);
 *  - title: every expected significant token up to two must match, so "City"
 *    alone cannot stand in for "City of God".
 *
 * A wrong book shares neither: "Noah Brooks"/"Augustine of Hippo" and "First
 * Across the Continent"/"On Christian Doctrine" have no overlapping tokens.
 *
 * Documented exception: some Gutenberg files state no author anywhere (no
 * `Author:` field and no title-page byline). There is nothing to compare, so
 * the title is then the only evidence available; we accept it only with the
 * full title match above and emit a warning. Files that do state an author
 * (every modern Gutenberg download, including the three known wrong books)
 * always take the strict two-field path.
 */
export function assertGutenbergIdentity(
  work: WorkDefinition,
  source: SourceCandidate,
  evidence: GutenbergIdentityEvidence,
): string[] {
  return assertIdentityEvidence(work, source, evidence, 'gutenberg', evidence.startLine)
}

export type HtmlIdentityEvidence = SourceIdentityEvidence

/**
 * Evidence a CCEL HTML text page states about itself.
 *
 * CCEL's reader pages put the work in `<title>` as "<author>: <title> - Christian
 * Classics Ethereal Library" and repeat it as `<h1>`/`<h2>`, with a byline in a
 * heading ("by St. Augustine"). No `<meta name="author">` is emitted today, so
 * the title prefix is the normal author evidence; meta/bylines are used when a
 * page has them.
 */
export function readHtmlIdentity(html: string): HtmlIdentityEvidence {
  const $ = cheerio.load(html)
  const title = normalizeWhitespace($('title').first().text())
  const headings = $('h1, h2')
    .toArray()
    .map((element) => normalizeWhitespace($(element).text()))
    .filter((text) => text.length > 0)

  const metaAuthors = [
    $('meta[name="author"]').attr('content'),
    $('meta[name="dc.creator"]').attr('content'),
    $('meta[property="og:author"]').attr('content'),
  ]
    .map((value) => (value ? normalizeWhitespace(value) : ''))
    .filter((value) => value.length > 0)

  // Bylines only from headings / author-ish containers. Scanning prose for
  // "by ..." would pick up the work's own sentences and invent an author.
  const bylines: string[] = []
  $('h1, h2, h3, h4, [rel="author"], .author, .byline, address').each((_, element) => {
    const text = normalizeWhitespace($(element).text())
    const match = /^(?:by|written by|translated by)\s+(.{2,120})$/i.exec(text)
    if (match) bylines.push(match[1].trim())
  })

  // "St. Augustine: On Christian Doctrine ..." names the author before the
  // colon. Reject library/chrome labels so a plain "Work info: ..." page cannot
  // masquerade as a byline (it is rejected before this point anyway).
  const prefix = /^([^:]{2,80}):\s*\S/.exec(title)?.[1]?.trim()
  const titlePrefix =
    prefix && !/^(?:work info|page not found|christian classics|table of contents|contents)$/i.test(prefix)
      ? [prefix]
      : []

  const statedAuthorParts = [...metaAuthors, ...bylines, ...titlePrefix]
  const statedAuthor = statedAuthorParts.length > 0 ? [...new Set(statedAuthorParts)].join('; ') : undefined
  const statedTitle = title.length > 0 ? title : headings[0]

  const titleText = [title, ...headings].filter((text) => text.length > 0).join(' ; ')
  const authorText = [statedAuthor, titleText].filter((text): text is string => Boolean(text)).join(' ; ')

  return {
    titleText,
    authorText,
    titleClaim: statedTitle,
    statedAuthor,
    statedTitle,
    titlePageExcerpt: (headings[0] ?? title).slice(0, 200) || undefined,
  }
}

/**
 * Fail-closed identity gate for HTML sources. Same normalisation, token
 * tolerance and title-only fallback as the Gutenberg gate, applied to what the
 * page itself states. This is what stops a newly enabled CCEL text URL (or any
 * future HTML source) from writing a different book under the catalog entry.
 */
export function assertHtmlIdentity(
  work: WorkDefinition,
  source: SourceCandidate,
  evidence: HtmlIdentityEvidence,
): string[] {
  return assertIdentityEvidence(work, source, evidence, 'html')
}

const CCEL_TEXT_HEADER_CHARS = 3_000

/**
 * Evidence a CCEL plain-text download states about itself.
 *
 * Every CCEL plain-text download starts with a fixed bibliographic block:
 *
 *   Title: On Christian Doctrine, in Four Books
 *   Creator(s): Saint Augustine
 *               <continuation lines, e.g. a translator>
 *   Rights: Public Domain
 *
 * `Creator(s)` is the only author claim; the title page below it repeats the
 * work name but is not needed when the header exists. If the header is missing
 * we fall back to the bounded preamble, exactly like Gutenberg's title page.
 */
export function readCcelTextIdentity(body: string): HtmlIdentityEvidence {
  const head = body.slice(0, CCEL_TEXT_HEADER_CHARS)
  const flatten = (block: string | undefined): string =>
    block
      ? block
          .split(/\r?\n/)
          .map((line) => normalizeWhitespace(line))
          .filter((line) => line.length > 0)
          .join(' ')
      : ''

  // Values may wrap onto continuation lines; stop at the next "Label:" line.
  const titleBlock = /^\s*Title:\s*([\s\S]*?)(?=^\s*(?:Creator\(s\)|Rights|CCEL Subjects|Print Basis|LC Call no|LC Subjects|Language|ISBN|Transcriber|Proofreaders?)\s*:)/m.exec(
    head,
  )?.[1]
  const creatorBlock = /^\s*Creator\(s\):\s*([\s\S]*?)(?=^\s*(?:Rights|CCEL Subjects|Print Basis|LC Call no|LC Subjects|Language|ISBN|Transcriber|Proofreaders?)\s*:)/m.exec(
    head,
  )?.[1]

  const title = flatten(titleBlock) || undefined
  const creators = flatten(creatorBlock)
  const statedAuthor = creators.length > 0 ? creators : undefined
  const titleText = title ?? head

  return {
    titleText,
    authorText: [statedAuthor, titleText].filter((text): text is string => Boolean(text)).join(' ; '),
    titleClaim: title,
    statedAuthor,
    statedTitle: title,
    titlePageExcerpt: normalizeWhitespace(head.slice(0, 400)) || undefined,
  }
}

/** A CCEL rule line: a run of underscores separating the header from the work. */
const CCEL_RULE_LINE = /^[ \t]*_{20,}[ \t]*\r?$/gm

/** How far into the file we look for the header block. */
const CCEL_HEADER_SCAN_CHARS = 4_000

export interface CcelTextExtraction {
  /** The work text, without the bibliographic header block. */
  body: string
  /** Characters removed from the front, for the provenance warning. */
  headerChars: number
  /** False when no recognisable header block was found; `body` is then untouched. */
  headerFound: boolean
}

/**
 * Remove the catalogue's bibliographic header from a CCEL plain-text download.
 *
 * Every CCEL `.txt` begins with a rule line, a `Title:`/`Creator(s)`/`Rights:`
 * label block, then a closing rule line:
 *
 *      __________________________________________________________________
 *
 *            Title: On the Incarnation of the Word
 *       Creator(s): Athanasius, St. Archbishop of Alexandria ...
 *           Rights: Public Domain
 *        LC Call no: BT220.A75
 *      __________________________________________________________________
 *
 * Storing that verbatim would repeat the exact defect the historical cleanup
 * removed from the live table: rows whose text is catalogue metadata rather than
 * the work (Title:, Creator(s):, LC Call no:, "CCEL Subjects:"). The identity
 * gate reads this block; the reader must not see it.
 *
 * Scope is deliberately narrow: only the label block between the first two rule
 * lines is removed. The work's own title page that follows ("ON CHRISTIAN
 * DOCTRINE, IN FOUR BOOKS / by St. Augustine") stays, exactly as a Gutenberg
 * body keeps its title page. If the shape is not found the text is returned
 * unchanged and the caller records a warning, because stripping by guesswork is
 * how front matter becomes a hole.
 */
export function stripCcelTextWrapper(body: string): CcelTextExtraction {
  const window = body.slice(0, CCEL_HEADER_SCAN_CHARS)
  const rules: Array<{ start: number; end: number }> = []
  CCEL_RULE_LINE.lastIndex = 0
  for (let match = CCEL_RULE_LINE.exec(window); match !== null; match = CCEL_RULE_LINE.exec(window)) {
    rules.push({ start: match.index, end: match.index + match[0].length })
  }
  if (rules.length < 2) return { body, headerChars: 0, headerFound: false }

  // The block has to actually be the bibliographic labels, not two decorative
  // rules inside prose. Without a Title:/Creator(s) label this is not a header.
  const labelBlock = window.slice(rules[0].end, rules[1].start)
  if (!/^[ \t]*(?:Title|Creator\(s\))[ \t]*:/m.test(labelBlock)) {
    return { body, headerChars: 0, headerFound: false }
  }

  const cut = rules[1].end
  const rest = body.slice(cut).replace(/^(?:[ \t]*\r?\n)+/, '')
  return { body: rest, headerChars: cut, headerFound: true }
}

export interface HtmlExtraction {
  text: string
  title: string
  linkCount: number
  linkTextChars: number
  isTableOfContents: boolean
  /** True for a CCEL "Work info" landing page rather than the work text. */
  isWorkInfoPage: boolean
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

  // CCEL renders a "Work info" landing page (title, summary, reviews, list of
  // formats) for /ccel/<author>/<work> and the actual text at a different URL.
  // The landing page passes every length floor for small works, so identify it
  // by shape rather than by size. `pageType` is what CCEL itself declares.
  const pageType = normalizeWhitespace($('meta[name="pageType"]').attr('value') ?? '')
  const pageTypeIsWorkInfo = /^work\s*info$/i.test(pageType)
  const titleIsWorkInfo = /^work\s*info\b/i.test(title)
  const hasReadOnlineControl = $('a, button')
    .toArray()
    .some((element) => /^read\s*online$/i.test(normalizeWhitespace($(element).text())))
  const looksLikeSummaryPage = $('#book-summary').length > 0 && /available formats/i.test(text)
  const isWorkInfoPage = pageTypeIsWorkInfo || titleIsWorkInfo || (hasReadOnlineControl && looksLikeSummaryPage)

  return { text, title, linkCount, linkTextChars, isTableOfContents, isWorkInfoPage }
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

  if (source.sections) {
    // A named extractor may slice either a CCEL volume or a Gutenberg ebook.
    // The two wrappers are different, so the identity gate and the text
    // normalization must be chosen before any heading is read.
    if (source.kind === 'gutenberg') {
      return parseGutenbergSectionVolume({ body, source, work, retrievedAt })
    }
    return parseSectionVolume({ body, source, work, retrievedAt })
  }

  let text: string
  let translatorFromSource: string | undefined
  let sourceMetadata: ParsedSourceMetadata = {}
  let htmlIdentity: HtmlIdentityEvidence | undefined
  let ccelTextIdentity: HtmlIdentityEvidence | undefined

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

    // Read the header BEFORE stripping it and fail closed unless it identifies
    // the catalog author and title. This is the guard against a URL that serves
    // an entirely different book.
    warnings.push(
      ...assertGutenbergIdentity(work, source, readGutenbergIdentity(extracted.metadata, extracted.body)),
    )

    text = normalizeWhitespace(extracted.body)
    translatorFromSource = extracted.metadata.translator
    sourceMetadata = {
      title: extracted.metadata.title,
      author: extracted.metadata.author,
      startLine: extracted.metadata.startLine,
    }
    if (extracted.metadata.title) warnings.push(`source title: ${extracted.metadata.title}`)
    if (extracted.metadata.author) warnings.push(`source author: ${extracted.metadata.author}`)
    if (extracted.metadata.language) warnings.push(`source language: ${extracted.metadata.language}`)
  } else if (looksLikeHtml(body)) {
    const extracted = extractHtmlDocument(body)
    // Explicit, before the length floor: a work-info page is the wrong document
    // by shape, not merely too short, and it must never be stored as the text.
    if (extracted.isWorkInfoPage) {
      throw new ParseError(
        'work_info_page',
        `response for ${source.url} is a CCEL "Work info" landing page (title, summary and available formats), not the work text; ` +
          'configure the URL that actually serves the text. The importer will not follow the page\'s "Read Online" link automatically',
        { url: source.url, pageTitle: extracted.title, textLength: extracted.text.length },
      )
    }
    if (extracted.isTableOfContents) {
      throw new ParseError(
        'table_of_contents',
        `response for ${source.url} looks like a table of contents (${extracted.linkCount} links, ${extracted.text.length} chars); refusing to import it as the work`,
        { url: source.url, linkCount: extracted.linkCount, textLength: extracted.text.length },
      )
    }
    text = extracted.text
    htmlIdentity = readHtmlIdentity(body)
    sourceMetadata = { title: htmlIdentity.statedTitle, author: htmlIdentity.statedAuthor }
    if (extracted.title) warnings.push(`source title: ${extracted.title}`)
  } else {
    // Non-HTML, non-Gutenberg: a CCEL plain-text download carries a
    // bibliographic header block that must not be stored as work text (see
    // `stripCcelTextWrapper`). The identity gate still reads the raw body.
    if (source.kind === 'ccel') {
      ccelTextIdentity = readCcelTextIdentity(body)
      sourceMetadata = { title: ccelTextIdentity.statedTitle, author: ccelTextIdentity.statedAuthor }
      if (ccelTextIdentity.statedTitle) warnings.push(`source title: ${ccelTextIdentity.statedTitle}`)
      if (ccelTextIdentity.statedAuthor) warnings.push(`source author: ${ccelTextIdentity.statedAuthor}`)

      const extracted = stripCcelTextWrapper(body)
      text = normalizeWhitespace(extracted.body)
      if (extracted.headerFound) {
        warnings.push(
          `stripped ${extracted.headerChars} chars of CCEL bibliographic header from the stored text`,
        )
      } else {
        warnings.push(
          `${source.url}: no CCEL bibliographic header block found; the text is stored exactly as downloaded`,
        )
      }
    } else {
      text = normalizeWhitespace(body)
    }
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

  // Identity is checked for every document that could actually be stored. It
  // runs after the length floor so a page with no bibliographic evidence at all
  // is reported as too short rather than as an identity verdict; both refuse the
  // import and neither writes a row. Anything at or above the floor must prove
  // it is the catalog work.
  if (htmlIdentity) {
    warnings.push(...assertHtmlIdentity(work, source, htmlIdentity))
  }
  if (ccelTextIdentity) {
    warnings.push(...assertIdentityEvidence(work, source, ccelTextIdentity, 'ccel-text'))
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
    sourceMetadata,
    warnings,
  }
}

/**
 * Parse a work that CCEL publishes only inside a larger volume.
 *
 * The downloaded document is a whole volume. The named extractor returns only
 * the catalog work's slice plus the heading that slice states about itself. The
 * ordinary identity and scope gates then run on THAT heading, not on the
 * volume's `Title:` — which is exactly what a whole-volume title must fail. If
 * the extractor cannot find its anchors it throws, so a changed source is a
 * failed import rather than a truncated or misattributed one.
 *
 * The volume URL and the slice's character range are preserved as provenance on
 * every row, so a reader can check the bytes against CCEL.
 */
function parseSectionVolume(input: ParseVolumeInput): ParsedVolume {
  const { body, source, work, retrievedAt } = input
  const spec = source.sections
  if (!spec) {
    throw new ParseError('section_extraction_failed', `no section specification for ${source.url}`, {
      url: source.url,
    })
  }
  if (source.kind !== 'ccel' && source.kind !== 'internet-archive') {
    throw new ParseError(
      'section_extraction_failed',
      `section extraction is only defined for CCEL and Internet Archive plain-text volumes; ${source.url} is ${source.kind}`,
      { url: source.url, kind: source.kind },
    )
  }

  const warnings: string[] = []
  let normalized: string

  if (source.kind === 'internet-archive') {
    // An archive.org `<id>_djvu.txt` is the item's OCR with no bibliographic
    // header of its own, so there is nothing to strip and no header evidence to
    // read: the extractor's anchors and slice title are the whole claim. The
    // warning records that the stored prose is OCR, not a transcription.
    warnings.push(`${source.url}: Internet Archive OCR text; sections are read from the file as downloaded`)
    normalized = normalizeWhitespace(body)
  } else {
    // The volume header is provenance, never the stored text and never the
    // identity claim: it names the whole volume (NPNF1-03, NPNF1-14, Deane's
    // four-work Anselm, Edwards' Select Sermons), which is exactly why the
    // ordinary importer refused it.
    const volumeIdentity = readCcelTextIdentity(body)
    if (volumeIdentity.statedTitle) warnings.push(`source volume title: ${volumeIdentity.statedTitle}`)
    if (volumeIdentity.statedAuthor) warnings.push(`source volume creator: ${volumeIdentity.statedAuthor}`)

    const extracted = stripCcelTextWrapper(body)
    if (extracted.headerFound) {
      warnings.push(`stripped ${extracted.headerChars} chars of CCEL bibliographic header before section extraction`)
    } else {
      warnings.push(`${source.url}: no CCEL bibliographic header block found; sections are read from the text as downloaded`)
    }
    normalized = normalizeWhitespace(extracted.body)
  }
  const extraction = extractSections(spec.extractor, normalized)

  // The slice must prove it is this work. The title is the volume's own heading
  // for this work; the author is the name that work's front matter gives,
  // normalized to the catalog spelling (the volume's `Creator(s)` often names
  // only the series editor). A wrong volume still fails before this point
  // because the extractor's anchors are absent. The volume `Title:` — which
  // names every work in the volume and is why the ordinary path refused it — is
  // never the claim.
  const evidence: HtmlIdentityEvidence = {
    authorText: extraction.authorEvidence,
    titleText: extraction.sliceTitle,
    titleClaim: extraction.sliceTitle,
    statedAuthor: extraction.authorEvidence,
    statedTitle: extraction.sliceTitle,
    titlePageExcerpt: extraction.sliceTitle,
  }
  warnings.push(
    ...assertIdentityEvidence(
      work,
      source,
      evidence,
      source.kind === 'internet-archive' ? 'archive-text' : 'ccel-text',
    ),
  )

  const sectionText = extraction.sections.map((section) => section.text).join('\n\n')
  const floor = work.minExpectedChars
  if (sectionText.length < floor) {
    throw new ParseError(
      'text_too_short',
      `parsed ${sectionText.length} chars for the "${extraction.sliceTitle}" slice of ${source.url}; floor is ${floor}. ` +
        'Refusing to store an incomplete text',
      { url: source.url, parsedChars: sectionText.length, floor, sliceTitle: extraction.sliceTitle },
    )
  }

  const sections: ParsedSection[] = extraction.sections.map((section) => ({
    ...section,
    locator: sectionLocator(section.bookNumber, section.chapterNumber, section.sectionNumber),
  }))

  if (sections.length === 0) {
    throw new ParseError('no_chunks', `no sections produced for "${work.title}" from ${source.url}`, { url: source.url })
  }

  const translator = (source.translator ?? NOT_STATED_IN_SOURCE).trim() || NOT_STATED_IN_SOURCE

  return {
    source,
    text: sectionText,
    sections,
    chunks: [],
    translator,
    volumeSha256: contentHash(sectionText),
    retrievedAt,
    sourceMetadata: { title: extraction.sliceTitle, author: extraction.authorEvidence },
    warnings,
  }
}

/**
 * Parse a Project Gutenberg ebook through a named section extractor.
 *
 * A Gutenberg file is normally one whole work, so the ordinary path stores it
 * as chunks. Newman's volumes carry the work's own divisions (parts, chapters,
 * sermons) and an ebook trailer/front matter that must not become rows, so the
 * same catalog mechanism that slices CCEL volumes is used: the extractor names
 * the body opening, counts every heading, and fails closed on a partial text.
 *
 * The Gutenberg header is read BEFORE the wrapper is stripped and must identify
 * the catalog author and title, exactly as in the ordinary path. The extractor's
 * own heading is not the identity claim here; the ebook header is. The one
 * documented exception is a source marked `identityFromSlice`: a volume whose
 * own title names the collection rather than this work (Origen's two-volume
 * *Writings*) proves the title through its slice, while the header's stated
 * author is still required.
 */
function parseGutenbergSectionVolume(input: ParseVolumeInput): ParsedVolume {
  const { body, source, work, retrievedAt } = input
  const spec = source.sections
  if (!spec) {
    throw new ParseError('section_extraction_failed', `no section specification for ${source.url}`, {
      url: source.url,
    })
  }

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

  const normalized = normalizeWhitespace(extracted.body)
  const extraction = extractSections(spec.extractor, normalized)

  const warnings = [
    ...(source.identityFromSlice
      ? assertIdentityEvidence(
          work,
          source,
          {
            // The volume's own `Author:` field is still required evidence; only
            // the title is taken from the slice, because a collection title
            // ("The writings of Origen, Vol. 1 of 2") cannot name one work.
            authorText: readGutenbergIdentity(extracted.metadata, extracted.body).authorText,
            titleText: extraction.sliceTitle,
            titleClaim: extraction.sliceTitle,
            statedAuthor: extracted.metadata.author,
            statedTitle: extracted.metadata.title,
            titlePageExcerpt: extraction.sliceTitle,
          },
          'gutenberg',
          extracted.metadata.startLine,
        )
      : assertGutenbergIdentity(work, source, readGutenbergIdentity(extracted.metadata, extracted.body))),
  ]
  if (source.identityFromSlice) {
    warnings.push(
      `the ebook header names the volume "${extracted.metadata.title ?? 'not stated'}"; ` +
        `identity accepted from the extracted slice "${extraction.sliceTitle}" and its author evidence`,
    )
  }
  if (extracted.metadata.title) warnings.push(`source title: ${extracted.metadata.title}`)
  if (extracted.metadata.author) warnings.push(`source author: ${extracted.metadata.author}`)
  if (extracted.metadata.language) warnings.push(`source language: ${extracted.metadata.language}`)

  // The floor runs on the slices, not on the whole ebook: front matter, the
  // contents list and the ebook trailer are deliberately excluded, and a
  // truncated extraction must fail here rather than write a shorter work.
  const sectionText = extraction.sections.map((section) => section.text).join('\n\n')
  const floor = work.minExpectedChars
  if (sectionText.length < floor) {
    throw new ParseError(
      'text_too_short',
      `parsed ${sectionText.length} chars for "${work.title}" from ${source.url}; floor is ${floor}. ` +
        'Refusing to store an incomplete text',
      { url: source.url, parsedChars: sectionText.length, floor },
    )
  }

  const sections: ParsedSection[] = extraction.sections.map((section) => ({
    ...section,
    locator: sectionLocator(section.bookNumber, section.chapterNumber, section.sectionNumber),
  }))

  if (sections.length === 0) {
    throw new ParseError('no_chunks', `no sections produced for "${work.title}" from ${source.url}`, { url: source.url })
  }

  const translator = (source.translator ?? NOT_STATED_IN_SOURCE).trim() || NOT_STATED_IN_SOURCE

  return {
    source,
    text: sectionText,
    sections,
    chunks: [],
    translator,
    volumeSha256: contentHash(sectionText),
    retrievedAt,
    sourceMetadata: { title: extracted.metadata.title, author: extracted.metadata.author },
    warnings,
  }
}
