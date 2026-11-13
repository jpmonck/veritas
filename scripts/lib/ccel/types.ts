/**
 * Shared types for the CCEL historical-text import path.
 *
 * A "work" is one author/title pair. A "source" is a concrete online edition of
 * that work (a Project Gutenberg ebook, a CCEL text, an Internet Archive item, or
 * a local file). A work can have several candidate sources, tried in order.
 *
 * The importer never guesses provenance: every row it writes must carry a source
 * URL, a source edition, a translator (or the explicit sentinel
 * `NOT_STATED_IN_SOURCE`), a retrieval timestamp, and a public-domain decision.
 */

export type Era = 'early-church' | 'medieval' | 'reformation' | 'modern'

export type SourceKind = 'gutenberg' | 'ccel' | 'internet-archive' | 'file'

export const NOT_STATED_IN_SOURCE = 'not stated in source'

export interface SourceCandidate {
  kind: SourceKind
  url: string
  /**
   * Human-readable identity of the edition, e.g. "Project Gutenberg eBook #3296"
   * or "CCEL: ccel.org/ccel/augustine/confessions". Part of the import key, so
   * changing this string re-keys the work (intentional: a new edition is new data).
   */
  edition: string
  /** Only set when the source itself names the translator. */
  translator?: string
  /**
   * Legacy `ccel_id` value when the URL's last path segment is not the CCEL work
   * id. CCEL's plain-text downloads end in `<work>.txt`, so without this the
   * column would record "doctrine.txt" instead of "doctrine".
   */
  ccelId?: string
  /** Set when this candidate must not be used (missing/bogus/unsupported URL). */
  disabledReason?: string
}

export interface WorkDefinition {
  author: string
  authorDates: string
  century: number
  era: Era
  title: string
  abbreviation?: string
  /**
   * Additional titles that the SAME work is published under, used only by the
   * source-identity gate. The canonical `title` stays what rows are stored with.
   *
   * Only add an alias naming an edition of this work (e.g. CCEL publishes the
   * Enchiridion as "Handbook on Faith, Hope, and Love"), never a neighbouring
   * work or a collection title: the alias widens what the gate will accept.
   */
  alternateTitles?: string[]
  sources: SourceCandidate[]
  /**
   * A conservative fail-closed floor. A parse that yields fewer characters than
   * this is treated as an error, never written as though it were a complete text.
   */
  minExpectedChars: number
  publicDomain: boolean
  publicDomainBasis: string
}

export interface Chunk {
  /** 0-based ordinal in the deterministic chunking of the volume. */
  index: number
  text: string
  /** Offset (inclusive) into the normalized volume text. */
  charStart: number
  /** Offset (exclusive) into the normalized volume text. */
  charEnd: number
}

/**
 * Bibliographic fields the source itself states. These are what the importer
 * compares against the catalog; they are never copied from the catalog, so a
 * mismatch means the URL serves a different book.
 */
export interface ParsedSourceMetadata {
  /** Source Stated title: Gutenberg `Title:`, CCEL `Title:` or HTML `<title>`. */
  title?: string
  /** Source-stated author: Gutenberg `Author:`, CCEL `Creator(s):` or HTML byline. */
  author?: string
  /**
   * The literal Gutenberg `*** START OF ... ***` line, when present. Only
   * Gutenberg downloads carry it; CCEL/HTML sources leave it undefined.
   */
  startLine?: string
}

export interface ParsedVolume {
  source: SourceCandidate
  /** Normalized full text (without Gutenberg boilerplate/HTML chrome). */
  text: string
  chunks: Chunk[]
  translator: string
  volumeSha256: string
  retrievedAt: string
  /**
   * Identity evidence read from the source before it was stripped. Empty when
   * the source carries no structured bibliographic header (e.g. CCEL HTML).
   */
  sourceMetadata: ParsedSourceMetadata
  /** Warnings that do not invalidate the volume but should be logged. */
  warnings: string[]
}

/**
 * Shape of a row written to `historical_texts`. Mirrors the columns created by
 * 20250107000001_historical_theology_texts.sql plus the provenance columns from
 * 20261026110000_historical_texts_provenance.sql.
 */
export interface HistoricalTextRow {
  author: string
  author_dates: string | null
  work_title: string
  work_abbreviation: string | null
  book_number: number
  chapter_number: number
  section_number: number
  century: number
  era: Era
  language: string
  full_text: string
  excerpt: string
  source: SourceKind
  source_url: string
  ccel_id: string | null
  tags: string[]
  topics: string[]
  passage_references: string[] | null
  // Provenance (added by 20261026110000_historical_texts_provenance.sql).
  source_edition: string
  translator: string
  retrieved_at: string
  public_domain: boolean
  public_domain_rationale: string
  content_sha256: string
  source_locator: string
  import_key: string
}

export interface ScopeKey {
  author: string
  workTitle: string
}

export type ParseErrorCode =
  | 'empty_response'
  | 'missing_gutenberg_markers'
  | 'truncated_gutenberg_download'
  | 'source_identity_mismatch'
  | 'source_identity_unverifiable'
  | 'source_scope_mismatch'
  | 'work_info_page'
  | 'table_of_contents'
  | 'error_page'
  | 'text_too_short'
  | 'no_chunks'
  | 'missing_provenance'

export class ParseError extends Error {
  readonly code: ParseErrorCode
  readonly details?: Record<string, unknown>

  constructor(code: ParseErrorCode, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'ParseError'
    this.code = code
    this.details = details
  }
}

export class ImportError extends Error {
  readonly code: string
  readonly details?: Record<string, unknown>

  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'ImportError'
    this.code = code
    this.details = details
  }
}

export function isEra(value: string): value is Era {
  return value === 'early-church' || value === 'medieval' || value === 'reformation' || value === 'modern'
}
