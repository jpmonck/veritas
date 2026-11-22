/**
 * Natural key for historical_texts.
 *
 * The key is (normalized author, normalized work title, source edition, locator
 * within that edition). It is hashed into `import_key` so a single column can be
 * used as the PostgREST `onConflict` target (the unique index on `import_key` is
 * created by 20261026110000_historical_texts_provenance.sql).
 *
 * Why this key is stable across re-imports:
 *  - author/title/edition are normalized (NFKC, whitespace collapsed, lowercased),
 *    so casing/whitespace drift in the catalog or CLI cannot create a new row;
 *  - the edition strings are derived from the source identity (Gutenberg ebook
 *    number, canonical CCEL path, or an explicit `--edition`), not from mutable
 *    metadata;
 *  - the locator is the deterministic chunk ordinal produced by the shared
 *    `chunkText()` in parse.ts with a single repo-wide CHUNK_CHARS. Importing the
 *    same bytes with the same chunker therefore reproduces exactly the same keys.
 *
 * The key does NOT include the content hash: a corrected source at the same
 * locator must UPDATE the row in place, not create a second one. The hash is
 * stored in `content_sha256` for provenance/auditing.
 */

import { createHash } from 'node:crypto'

import type { SourceCandidate, SourceKind } from './types'

export const IMPORT_KEY_VERSION = 'v1'

/** Zero-padded so lexicographic order matches numeric order. */
export function chunkLocator(index: number): string {
  if (!Number.isInteger(index) || index < 0) {
    throw new Error(`chunkLocator expects a non-negative integer, got ${String(index)}`)
  }
  return `chunk:${String(index + 1).padStart(4, '0')}`
}

export function charRangeLocator(charStart: number, charEnd: number): string {
  return `chars:${charStart}-${charEnd}`
}

/**
 * Locator for a source-supplied section (book/chapter/homily/sermon part).
 *
 * Zero-padded so a lexicographic sort of locators matches the reading order.
 * This is a different locator space from `chunk:NNNN`: a sectioned volume is
 * not chunked, so the same edition can never emit both kinds of key.
 */
export function sectionLocator(bookNumber: number, chapterNumber: number, sectionNumber: number): string {
  for (const [label, value] of [
    ['bookNumber', bookNumber],
    ['chapterNumber', chapterNumber],
    ['sectionNumber', sectionNumber],
  ] as const) {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`sectionLocator expects a non-negative integer ${label}, got ${String(value)}`)
    }
  }
  return `book:${String(bookNumber).padStart(2, '0')} chapter:${String(chapterNumber).padStart(3, '0')} section:${String(sectionNumber).padStart(2, '0')}`
}

export function normalizeKeyPart(value: string): string {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase()
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

export interface ImportKeyInput {
  author: string
  workTitle: string
  sourceEdition: string
  locator: string
}

export function canonicalKeyMaterial(input: ImportKeyInput): string {
  return [
    IMPORT_KEY_VERSION,
    normalizeKeyPart(input.author),
    normalizeKeyPart(input.workTitle),
    normalizeKeyPart(input.sourceEdition),
    normalizeKeyPart(input.locator),
  ].join('\u001f')
}

export function buildImportKey(input: ImportKeyInput): string {
  const material = canonicalKeyMaterial(input)
  return `${IMPORT_KEY_VERSION}:${sha256Hex(material)}`
}

/** Deterministic hash of a chunk's normalized text, used for provenance/audit. */
export function contentHash(text: string): string {
  return sha256Hex(text.replace(/\r\n?/g, '\n').trim())
}

/**
 * Derive a stable edition label when the caller did not supply one explicitly.
 * The label must be a function of where the text came from, never of what the
 * fetch returned.
 */
export function deriveEdition(kind: SourceKind, url: string): string {
  if (kind === 'gutenberg') {
    const match = /\/files\/(\d+)\//.exec(url) ?? /\/ebooks\/(\d+)/.exec(url)
    return match ? `Project Gutenberg eBook #${match[1]}` : `Project Gutenberg: ${url}`
  }
  if (kind === 'ccel') {
    try {
      const parsed = new URL(url)
      const pathname = parsed.pathname.replace(/\.html?$/i, '').replace(/\/+$/, '')
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
      return `CCEL: ${host}${pathname}`
    } catch {
      return `CCEL: ${url}`
    }
  }
  if (kind === 'internet-archive') {
    const match = /\/details\/([^/?#]+)/.exec(url)
    return match ? `Internet Archive: ${match[1]}` : `Internet Archive: ${url}`
  }
  return `file: ${url}`
}

/** CCEL identifier used for the legacy `ccel_id` column. */
export function deriveCcelId(source: SourceCandidate): string | null {
  if (source.kind !== 'ccel') return null
  const trimmed = source.url.replace(/[?#].*$/, '').replace(/\/+$/, '')
  const segment = trimmed.split('/').filter(Boolean).pop()
  return segment ?? null
}

export function volumeKey(author: string, workTitle: string): string {
  return `${normalizeKeyPart(author)}::${normalizeKeyPart(workTitle)}`
}
