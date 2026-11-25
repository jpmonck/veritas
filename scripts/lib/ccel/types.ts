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

/**
 * Named extractors for works that CCEL publishes only inside a larger volume.
 *
 * A URL guess cannot solve these: the download really is the whole volume. The
 * extractor names the slice inside that volume, so the stored rows are the one
 * work and every row carries the volume URL as provenance.
 */
export type SectionExtractorId =
  | 'npnf103-trinity'
  | 'npnf107-tractates'
  | 'npnf107-first-john'
  | 'npnf114-john'
  | 'npnf114-hebrews'
  | 'npnf208-spirit'
  | 'npnf212-pastoral'
  | 'anselm-proslogion'
  | 'anselm-cur-deus-homo'
  | 'boethius-consolation'
  | 'bernard-loving-god'
  | 'edwards-sinners'
  | 'edwards-affections'
  | 'owen-death-of-death'
  | 'anselm-monologium'
  | 'boethius-trinity'
  | 'anf01-clement'
  | 'anf01-barnabas'
  | 'anf01-diognetus'
  | 'anf01-justin-first-apology'
  | 'anf01-justin-second-apology'
  | 'anf01-justin-dialogue'
  | 'anf01-irenaeus'
  | 'newman-apologia'
  | 'newman-development'
  | 'newman-idea-university'
  | 'newman-grammar-assent'
  | 'newman-sermons-vii'
  | 'newman-sermons-viii'
  | 'aquinas-summa'
  | 'augustine-doctrine'
  | 'augustine-city-of-god'
  | 'augustine-city-of-god-vol2'
  | 'augustine-confessions'
  | 'augustine-enchiridion'
  | 'luther-galatians-ccel'
  | 'calvin-romans'
  | 'calvin-institutes'
  | 'calvin-institutes-vol2'
  | 'calvin-genesis'
  | 'calvin-genesis-vol2'
  | 'calvin-john'
  | 'calvin-john-vol2'
  | 'calvin-psalms'
  | 'calvin-psalms-vol2'
  | 'calvin-psalms-vol3'
  | 'calvin-psalms-vol4'
  | 'calvin-psalms-vol5'
  | 'origen-against-celsus'
  | 'origen-against-celsus-vol2'
  | 'athanasius-incarnation'
  | 'athanasius-four-discourses'
  | 'kempis-imitation'
  | 'anf05-cyprian-epistles'
  | 'anf05-cyprian-treatises'
  | 'edwards-freedom'
  | 'tertullian-apology'
  | 'augustine-soliloquies'
  | 'rolle-fire-of-love'
  | 'rolle-mending-of-life'
  | 'julian-revelations'
  | 'cloud-of-unknowing'
  | 'bede-ecclesiastical-history'
  | 'pascal-pensees'
  | 'wesley-sermons'
  | 'taylor-holy-living'
  | 'law-serious-call'
  | 'athanasius-life-of-antony'
  | 'npnf204-incarnation'
  | 'anf04-first-principles'
  | 'theologia-germanica'
  | 'dionysius-heavenly-hierarchy'
  | 'dionysius-ecclesiastical-hierarchy'
  | 'npnf211-cassian-institutes'
  | 'npnf211-cassian-conferences'
  | 'anf07-lactantius'
  | 'anf07-constitutions'
  | 'npnf211-severus-life'
  | 'npnf211-severus-dialogues'
  | 'anf02-athenagoras'
  | 'npnf207-cyril'
  | 'pg25929-daemonologie'
  | 'pg28513-wonders'
  | 'ia-b3136245x-malleus'
  | 'ia-dialogues-of-gregory'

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
  /**
   * Set only when the download is a whole volume that contains this work beside
   * other works. The named extractor emits one row per chapter/homily/sermon
   * section, and the slice's own heading — not the volume title — is what the
   * identity and scope gates read. Never set this to bypass a wrong-work URL:
   * the extractor must still find its anchors, or the import fails closed.
   */
  sections?: SectionSpec
  /**
   * Set when the download is a whole volume whose own declared title names the
   * collection rather than this work (Origen's two-volume *Writings*, say).
   * The extractor's slice title then carries the identity claim, exactly as it
   * does for a CCEL volume; the ebook's stated author is still required to
   * match, so a file by another author fails. Never set this without
   * `sections`: the flag only redirects the title claim, it does not weaken
   * the author check or the extractor's anchors.
   */
  identityFromSlice?: boolean
  /** Set when this candidate must not be used (missing/bogus/unsupported URL). */
  disabledReason?: string
}

export interface SectionSpec {
  extractor: SectionExtractorId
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
   * True when the enabled sources are disjoint segments of ONE work rather than
   * fallbacks for the same text (City of God: Dods Volume I prints books I-XIII,
   * Volume II prints books XIV-XXII). Every segment must import: a segment that
   * cannot be read fails the whole work, because storing the other segment alone
   * would present a partial work as complete. Rows keep their per-source import
   * key, so the reader groups one work by `author`/`work_title` and pruning
   * keeps the union of every segment's keys. A row whose stored content hash
   * already matches is not rewritten.
   */
  combineSources?: boolean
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
  /**
   * Present only in section mode. Empty otherwise: a sectioned volume is not
   * chunked, because the source already supplies its own boundaries.
   */
  sections?: ParsedSection[]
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

export interface ParsedSection {
  /** 1-based book/treatise ordinal. Always 1 when the work has no books. */
  bookNumber: number
  /** 1-based chapter/homily/sermon-part ordinal; 0 for a book argument or preface. */
  chapterNumber: number
  /** 1-based part within a chapter; 0 when the source does not subdivide it. */
  sectionNumber: number
  /**
   * The source's own names for the three levels, when they are not the generic
   * Book/Chapter/Section ("part:1 question:2 article:3"). Stored in
   * `source_locator`; never part of the import key.
   */
  structure?: string
  /** The source's own heading for this section, e.g. "Chapter 3.--What ...". */
  heading: string
  /** Section body without the heading (the heading is stored separately). */
  text: string
  /** Offset (inclusive) into the normalized volume text. */
  charStart: number
  /** Offset (exclusive) into the normalized volume text. */
  charEnd: number
  /** Stable import-key locator, e.g. "book:01 chapter:03 section:00". */
  locator: string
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
  | 'section_extraction_failed'
  | 'appendix_in_body'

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
