/**
 * Volume-level import pipeline.
 *
 * Invariants:
 *  1. Fetch, parse, validate, and build rows happen entirely before any write.
 *  2. A failed parse never writes anything (fail closed).
 *  3. Rows are written with one UPSERT keyed on `import_key`, so re-running is
 *     idempotent and there is an explicit conflict target.
 *  4. Stale-row pruning runs only after a fully successful upsert and is opt-in.
 *  5. Every row is rejected before write unless provenance is complete.
 */

import { deriveCcelId, contentHash, buildImportKey, chunkLocator, charRangeLocator } from './keys'
import { assertNoAppendixText } from './appendix-guard'
import {
  generateExcerpt,
  extractPassageReferences,
  inferTopics,
  parseVolume,
} from './parse'
import type { FetchTextResult } from './http'
import type { HistoricalTextStore } from './store'
import {
  ImportError,
  ParseError,
  type HistoricalTextRow,
  type ParsedVolume,
  type WorkDefinition,
} from './types'

export interface HttpTextClient {
  getText(url: string): Promise<FetchTextResult>
}

export interface ImportDependencies {
  http: HttpTextClient
  store: HistoricalTextStore
  now?: () => Date
  log?: (message: string) => void
}

export interface ImportWorkOptions {
  dryRun?: boolean
  pruneStale?: boolean
  chunkChars?: number
}

export interface SourceAttempt {
  sourceUrl: string
  sourceKind: string
  error: string
  errorCode?: string
}

export interface WorkImportResult {
  workId: string
  author: string
  title: string
  status: 'imported' | 'dry-run' | 'failed' | 'skipped'
  sourceUsed?: { kind: string; url: string; edition: string }
  rows: number
  chunks: number
  /** Rows already stored with identical content, left untouched (combined works). */
  unchanged?: number
  /** Per-source row counts for a work assembled from several segments. */
  segments?: Array<{ edition: string; url: string; rows: number }>
  importKeys: string[]
  pruned: number
  warnings: string[]
  attempts: SourceAttempt[]
  error?: string
  errorCode?: string
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * Provenance gate. This is intentionally stricter than the database CHECK: it
 * runs before the write so a bug surfaces as a readable parse-time failure rather
 * than a constraint violation halfway through a batch.
 */
export function assertProvenance(row: HistoricalTextRow): void {
  const problems: string[] = []

  for (const field of [
    'source_url',
    'source_edition',
    'translator',
    'retrieved_at',
    'public_domain_rationale',
    'source_locator',
    'content_sha256',
    'import_key',
    'full_text',
    'excerpt',
  ] as const) {
    if (!nonEmpty(row[field])) problems.push(field)
  }

  if (typeof row.public_domain !== 'boolean') problems.push('public_domain')
  if (nonEmpty(row.retrieved_at) && Number.isNaN(Date.parse(row.retrieved_at))) {
    problems.push('retrieved_at (not an ISO timestamp)')
  }
  if (!Number.isInteger(row.century) || row.century <= 0) problems.push('century')

  if (problems.length > 0) {
    throw new ImportError(
      'missing_provenance',
      `refusing to write ${row.author} - ${row.work_title}: incomplete provenance (${problems.join(', ')})`,
      { problems },
    )
  }
}

/** Build one row per chunk. Pure; exported for tests. */
export function buildRows(work: WorkDefinition, parsed: ParsedVolume): HistoricalTextRow[] {
  if (!nonEmpty(parsed.translator)) {
    throw new ParseError('missing_provenance', `no translator value for ${work.title}; expected the explicit sentinel`)
  }

  const tags = [...new Set([work.author.toLowerCase(), work.era, work.title.toLowerCase()])].filter(nonEmpty)
  // CCEL plain-text downloads end in "<work>.txt"; catalog sources that know
  // their canonical work id set `ccelId` so the legacy column does not record a
  // filename. Everything else keeps the URL-derived value.
  const ccelId = parsed.source.ccelId ?? deriveCcelId(parsed.source)

  if (parsed.sections && parsed.sections.length > 0) {
    return buildSectionRows(work, parsed, tags, ccelId)
  }

  const rows = parsed.chunks.map((chunk) => {
    const locator = chunkLocator(chunk.index)
    const row: HistoricalTextRow = {
      author: work.author,
      author_dates: work.authorDates || null,
      work_title: work.title,
      work_abbreviation: work.abbreviation ?? null,
      book_number: chunk.index + 1,
      chapter_number: 0,
      section_number: 0,
      century: work.century,
      era: work.era,
      language: 'english',
      full_text: chunk.text,
      excerpt: generateExcerpt(chunk.text),
      source: parsed.source.kind,
      source_url: parsed.source.url,
      ccel_id: ccelId,
      tags,
      topics: inferTopics(chunk.text),
      passage_references: extractPassageReferences(chunk.text),
      source_edition: parsed.source.edition,
      translator: parsed.translator,
      retrieved_at: parsed.retrievedAt,
      public_domain: work.publicDomain,
      public_domain_rationale: work.publicDomainBasis,
      content_sha256: contentHash(chunk.text),
      source_locator: `${locator} ${charRangeLocator(chunk.charStart, chunk.charEnd)}`,
      import_key: buildImportKey({
        author: work.author,
        workTitle: work.title,
        sourceEdition: parsed.source.edition,
        locator,
      }),
    }

    if (row.passage_references && row.passage_references.length === 0) {
      row.passage_references = null
    }

    assertProvenance(row)
    assertNoAppendixText(row.full_text, `${work.title} ${locator}`)
    return row
  })

  if (rows.length === 0) {
    throw new ParseError('no_chunks', `no rows produced for ${work.title}`)
  }

  const keys = rows.map((row) => row.import_key)
  if (new Set(keys).size !== keys.length) {
    throw new ImportError(
      'duplicate_keys',
      `internal error: generated duplicate import_key values for ${work.author} - ${work.title}`,
    )
  }

  return rows
}

/**
 * One row per source-supplied section (chapter, homily, sermon part).
 *
 * The source's own heading is kept at the top of `full_text` rather than in a
 * new column: the table's unique key is already (author, work_title,
 * book_number, chapter_number, section_number), and a reader opening a section
 * should see exactly the heading CCEL prints above it. The excerpt and hash are
 * over the same stored text, so re-running the importer is idempotent.
 */
function buildSectionRows(
  work: WorkDefinition,
  parsed: ParsedVolume,
  tags: string[],
  ccelId: string | null,
): HistoricalTextRow[] {
  const sections = parsed.sections ?? []
  const rows = sections.map((section) => {
    const fullText = section.heading ? `${section.heading}\n\n${section.text}` : section.text
    const row: HistoricalTextRow = {
      author: work.author,
      author_dates: work.authorDates || null,
      work_title: work.title,
      work_abbreviation: work.abbreviation ?? null,
      book_number: section.bookNumber,
      chapter_number: section.chapterNumber,
      section_number: section.sectionNumber,
      century: work.century,
      era: work.era,
      language: 'english',
      full_text: fullText,
      excerpt: generateExcerpt(fullText),
      source: parsed.source.kind,
      source_url: parsed.source.url,
      ccel_id: ccelId,
      tags,
      topics: inferTopics(fullText),
      passage_references: extractPassageReferences(fullText),
      source_edition: parsed.source.edition,
      translator: parsed.translator,
      retrieved_at: parsed.retrievedAt,
      public_domain: work.publicDomain,
      public_domain_rationale: work.publicDomainBasis,
      content_sha256: contentHash(fullText),
      source_locator: [section.structure, section.locator, charRangeLocator(section.charStart, section.charEnd)]
        .filter((part): part is string => typeof part === 'string' && part.length > 0)
        .join(' '),
      import_key: buildImportKey({
        author: work.author,
        workTitle: work.title,
        sourceEdition: parsed.source.edition,
        locator: section.locator,
      }),
    }

    if (row.passage_references && row.passage_references.length === 0) {
      row.passage_references = null
    }

    assertProvenance(row)
    assertNoAppendixText(row.full_text, `${work.title} ${section.locator}`)
    return row
  })

  if (rows.length === 0) {
    throw new ParseError('no_chunks', `no section rows produced for ${work.title}`)
  }

  const keys = rows.map((row) => row.import_key)
  if (new Set(keys).size !== keys.length) {
    throw new ImportError(
      'duplicate_keys',
      `internal error: generated duplicate import_key values for ${work.author} - ${work.title}`,
    )
  }

  return rows
}

function describeError(error: unknown): { message: string; code?: string } {
  if (error instanceof ParseError) return { message: error.message, code: error.code }
  if (error instanceof ImportError) return { message: error.message, code: error.code }
  if (error instanceof Error) return { message: error.message }
  return { message: String(error) }
}

/**
 * Import a work whose text is split across several volumes.
 *
 * Every enabled source is a disjoint segment (a volume) of the same author/work.
 * Unlike the fallback chain, a segment is not an alternative to another: the
 * work is complete only when every segment parses, so a fetch or extraction
 * failure fails the whole work instead of storing a silently shorter one.
 *
 * Each segment keeps its own edition in the import key, so rows from different
 * volumes cannot collide, and pruning is given the union of every segment's
 * keys. Existing rows whose content hash already matches are not rewritten: a
 * re-run is a no-op, and an already-verified volume is not even touched.
 */
async function importCombinedWork(
  work: WorkDefinition,
  deps: ImportDependencies,
  options: ImportWorkOptions,
): Promise<WorkImportResult> {
  const log = deps.log ?? (() => {})
  const workId = `${work.author} - ${work.title}`
  const attempts: SourceAttempt[] = []
  const warnings: string[] = []
  const rows: HistoricalTextRow[] = []
  const segments: Array<{ edition: string; url: string; rows: number }> = []

  for (const source of work.sources) {
    try {
      log(`fetching ${source.kind}: ${source.url}`)
      const fetched = await deps.http.getText(source.url)
      const parsed = parseVolume({
        body: fetched.body,
        source,
        work,
        retrievedAt: fetched.retrievedAt,
        chunkChars: options.chunkChars,
      })
      warnings.push(...parsed.warnings)
      const segmentRows = buildRows(work, parsed)
      rows.push(...segmentRows)
      segments.push({ edition: source.edition, url: source.url, rows: segmentRows.length })
      log(`segment ${source.edition}: ${segmentRows.length} row(s)`)
    } catch (error) {
      const described = describeError(error)
      attempts.push({
        sourceUrl: source.url,
        sourceKind: source.kind,
        error: described.message,
        errorCode: described.code,
      })
      return {
        workId,
        author: work.author,
        title: work.title,
        status: 'failed',
        rows: 0,
        chunks: 0,
        importKeys: [],
        pruned: 0,
        warnings,
        attempts,
        segments,
        error: `required segment ${source.edition} failed: ${described.message}`,
        errorCode: described.code ?? 'segment_failed',
      }
    }
  }

  const importKeys = rows.map((row) => row.import_key)
  if (new Set(importKeys).size !== importKeys.length) {
    return {
      workId,
      author: work.author,
      title: work.title,
      status: 'failed',
      rows: 0,
      chunks: 0,
      importKeys: [],
      pruned: 0,
      warnings,
      attempts,
      segments,
      error: 'segments produced duplicate import keys; two volumes claim the same locator',
      errorCode: 'duplicate_keys',
    }
  }
  const coordinates = rows.map((row) => `${row.book_number}/${row.chapter_number}/${row.section_number}`)
  if (new Set(coordinates).size !== coordinates.length) {
    return {
      workId,
      author: work.author,
      title: work.title,
      status: 'failed',
      rows: 0,
      chunks: 0,
      importKeys: [],
      pruned: 0,
      warnings,
      attempts,
      segments,
      error: 'segments produced duplicate book/chapter/section addresses; two volumes claim the same unit',
      errorCode: 'duplicate_coordinates',
    }
  }

  const scope = { author: work.author, workTitle: work.title }
  const fingerprints = deps.store.readContentHashes ? await deps.store.readContentHashes(scope) : null
  const toWrite = fingerprints
    ? rows.filter((row) => fingerprints.get(row.import_key) !== row.content_sha256)
    : rows
  const unchanged = rows.length - toWrite.length

  if (options.dryRun) {
    log(
      `dry-run: would upsert ${toWrite.length} row(s)` +
        `${unchanged > 0 ? ` (${unchanged} already stored unchanged would be skipped)` : ''} ` +
        `from ${segments.length} segment(s), ${rows.length} row(s) total`,
    )
    return {
      workId,
      author: work.author,
      title: work.title,
      status: 'dry-run',
      sourceUsed: segments[0] ? { kind: work.sources[0].kind, url: segments[0].url, edition: segments[0].edition } : undefined,
      rows: rows.length,
      chunks: 0,
      unchanged,
      segments,
      importKeys,
      pruned: 0,
      warnings,
      attempts,
    }
  }

  try {
    if (toWrite.length > 0) {
      const upserted = await deps.store.upsertRows(toWrite)
      if (upserted !== toWrite.length) {
        throw new ImportError(
          'upsert_count_mismatch',
          `expected to upsert ${toWrite.length} rows for ${workId}, database reported ${upserted}`,
        )
      }
    }
  } catch (error) {
    const described = describeError(error)
    return {
      workId,
      author: work.author,
      title: work.title,
      status: 'failed',
      sourceUsed: segments[0] ? { kind: work.sources[0].kind, url: segments[0].url, edition: segments[0].edition } : undefined,
      rows: 0,
      chunks: 0,
      unchanged,
      segments,
      importKeys,
      pruned: 0,
      warnings,
      attempts,
      error: described.message,
      errorCode: described.code ?? 'write_failed',
    }
  }

  let pruned = 0
  if (options.pruneStale) {
    try {
      pruned = await deps.store.deleteStaleRows(scope, importKeys)
    } catch (error) {
      const described = describeError(error)
      return {
        workId,
        author: work.author,
        title: work.title,
        status: 'failed',
        rows: rows.length,
        chunks: 0,
        unchanged,
        segments,
        importKeys,
        pruned: 0,
        warnings,
        attempts,
        error: `rows upserted but pruning failed: ${described.message}`,
        errorCode: described.code ?? 'prune_failed',
      }
    }
    log(`pruned ${pruned} stale/legacy row(s)`)
  }

  log(
    `upserted ${toWrite.length} row(s) from ${segments.length} segment(s)` +
      `${unchanged > 0 ? `; ${unchanged} row(s) were already stored unchanged` : ''}`,
  )
  return {
    workId,
    author: work.author,
    title: work.title,
    status: 'imported',
    sourceUsed: segments[0] ? { kind: work.sources[0].kind, url: segments[0].url, edition: segments[0].edition } : undefined,
    rows: rows.length,
    chunks: 0,
    unchanged,
    segments,
    importKeys,
    pruned,
    warnings,
    attempts,
  }
}

/**
 * Import one work, trying its sources in order.
 *
 * A source that fails to fetch or parse is abandoned; the next source is tried.
 * A source that parses but fails to write stops the work immediately (a write
 * failure is not a source problem).
 */
export async function importWork(
  work: WorkDefinition,
  deps: ImportDependencies,
  options: ImportWorkOptions = {},
): Promise<WorkImportResult> {
  if (work.combineSources) return importCombinedWork(work, deps, options)

  const log = deps.log ?? (() => {})
  const workId = `${work.author} - ${work.title}`
  const attempts: SourceAttempt[] = []
  const warnings: string[] = []

  for (const source of work.sources) {
    let fetched: FetchTextResult
    let parsed: ParsedVolume
    let rows: HistoricalTextRow[]

    try {
      log(`fetching ${source.kind}: ${source.url}`)
      fetched = await deps.http.getText(source.url)
      parsed = parseVolume({
        body: fetched.body,
        source,
        work,
        retrievedAt: fetched.retrievedAt,
        chunkChars: options.chunkChars,
      })
      warnings.push(...parsed.warnings)
      rows = buildRows(work, parsed)
    } catch (error) {
      const described = describeError(error)
      attempts.push({
        sourceUrl: source.url,
        sourceKind: source.kind,
        error: described.message,
        errorCode: described.code,
      })
      log(`source failed (${source.kind}): ${described.message}`)
      continue
    }

    const importKeys = rows.map((row) => row.import_key)

    if (options.dryRun) {
      log(`dry-run: would upsert ${rows.length} rows from ${source.edition}`)
      return {
        workId,
        author: work.author,
        title: work.title,
        status: 'dry-run',
        sourceUsed: { kind: source.kind, url: source.url, edition: source.edition },
        rows: rows.length,
        chunks: parsed.chunks.length,
        importKeys,
        pruned: 0,
        warnings,
        attempts,
      }
    }

    try {
      const upserted = await deps.store.upsertRows(rows)
      if (upserted !== rows.length) {
        throw new ImportError(
          'upsert_count_mismatch',
          `expected to upsert ${rows.length} rows for ${workId}, database reported ${upserted}`,
        )
      }
    } catch (error) {
      const described = describeError(error)
      return {
        workId,
        author: work.author,
        title: work.title,
        status: 'failed',
        sourceUsed: { kind: source.kind, url: source.url, edition: source.edition },
        rows: 0,
        chunks: parsed.chunks.length,
        importKeys,
        pruned: 0,
        warnings,
        attempts,
        error: described.message,
        errorCode: described.code ?? 'write_failed',
      }
    }

    let pruned = 0
    if (options.pruneStale) {
      try {
        pruned = await deps.store.deleteStaleRows({ author: work.author, workTitle: work.title }, importKeys)
      } catch (error) {
        const described = describeError(error)
        return {
          workId,
          author: work.author,
          title: work.title,
          status: 'failed',
          sourceUsed: { kind: source.kind, url: source.url, edition: source.edition },
          rows: rows.length,
          chunks: parsed.chunks.length,
          importKeys,
          pruned: 0,
          warnings,
          attempts,
          error: `rows upserted but pruning failed: ${described.message}`,
          errorCode: described.code ?? 'prune_failed',
        }
      }
      log(`pruned ${pruned} stale/legacy row(s)`)
    }

    log(`upserted ${rows.length} row(s) from ${source.edition}`)
    return {
      workId,
      author: work.author,
      title: work.title,
      status: 'imported',
      sourceUsed: { kind: source.kind, url: source.url, edition: source.edition },
      rows: rows.length,
      chunks: parsed.chunks.length,
      importKeys,
      pruned,
      warnings,
      attempts,
    }
  }

  return {
    workId,
    author: work.author,
    title: work.title,
    status: 'failed',
    rows: 0,
    chunks: 0,
    importKeys: [],
    pruned: 0,
    warnings,
    attempts,
    error: attempts.length > 0 ? attempts.map((attempt) => `${attempt.sourceKind}: ${attempt.error}`).join(' | ') : 'no usable sources',
    errorCode: attempts[0]?.errorCode ?? 'no_source',
  }
}
