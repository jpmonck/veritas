/**
 * Import-time guard against CCEL appendix furniture.
 *
 * CCEL plain-text volumes end with auto-generated navigation: an `Indexes`
 * heading, an `Index of Scripture References`, a `Visible links` list, a
 * `References` list of `file:///` URLs, a bare numbered run of page/verse
 * pointers, or an endnote-style list where every line is a short citation.
 * The chunked importer used to store the whole volume, so those appendixes
 * became rows the historical-text reader rendered as if they were theology.
 *
 * This guard is deliberately fail-closed and cheap: it does not try to trim or
 * repair a source. A slice that looks like an appendix is refused, and a human
 * decides what to do. It runs before any database write, from `buildRows` and
 * `buildSectionRows` in `importer.ts`.
 *
 * The thresholds are measured, not guessed. Calibrated 2026-11-22 against the
 * 2,475 prose rows (`prose_length is null`) and the 107 quarantined furniture
 * rows (`prose_length = 0`) in `historical_texts`:
 *
 *   signal                  prose rows        furniture rows
 *   URL characters           <= 0.10%          >= 15% (link lists), heading rows
 *   letters                  60-80%            0-2% (pointer lists), 27% (links)
 *   bracketed pointer chars  <= 6.9%           >= 20.6% (rows that rely on it)
 *   short numbered lines     <= 3.9% of lines  ~99% of lines (Institutes 101-102)
 *
 * The union of the four rules flags 107/107 furniture rows and 0/2,475 prose
 * rows. The measured bounds are why the pointer threshold is 0.10 rather than
 * the 0.03 the first draft used: at 0.03, 52 patristic prose chunks whose
 * footnotes are bracketed (`[15]`) were falsely refused. See
 * `docs/audits/2026-11-22-index-appendix-quarantine.md`.
 */

import { ParseError } from './types'

export type AppendixReason =
  | 'appendix_heading'
  | 'url_dominated'
  | 'pointer_dominated'
  | 'numbered_citation'

export interface AppendixEvidence {
  reason: AppendixReason
  /** Number of `file:///`, `http://` or `https://` runs in the slice. */
  urlCount: number
  /** URL characters as a fraction of the slice. */
  urlRatio: number
  /** ASCII letters as a fraction of the slice. */
  letterRatio: number
  /** Bracketed citation tokens such as `[1523]`. */
  pointerTokens: number
  /** Characters inside those tokens as a fraction of the slice. */
  pointerRatio: number
  /** Lines that begin with a short citation number and stay under 60 chars. */
  numberedLines: number
  /** Those lines as a fraction of the slice's non-empty lines. */
  numberedLineRatio: number
  /** The heading that triggered `appendix_heading`, when there was one. */
  heading?: string
}

/**
 * A line that is only an index/appendix heading.
 *
 * Matched against a trimmed line, case-insensitively. `Footnotes` is
 * deliberately absent: a real endnote block is content the reader may show,
 * and two prose chunks carry a genuine "Footnotes" section heading. Bare
 * `Index` is included because a line containing only that word is an appendix
 * opening in a CCEL volume, never prose.
 */
const APPENDIX_HEADINGS = new Set([
  'index',
  'indexes',
  'indices',
  'index of scripture references',
  'index of subjects',
  'scripture index',
  'subject index',
  'visible links',
  'references',
])

const URL_PATTERN = /(?:file|https?):\/\/[^\s]+/g
const URL_MIN_COUNT = 10
const URL_MIN_RATIO = 0.15
/** A short slice can still be pure links; catch it with a tighter ratio. */
const SHORT_URL_MIN_COUNT = 3
const SHORT_URL_MIN_RATIO = 0.3
const LETTER_MIN_RATIO = 0.15
const POINTER_MIN_TOKENS = 20
const POINTER_MIN_RATIO = 0.1
const NUMBERED_MIN_LINES = 50
const NUMBERED_MIN_RATIO = 0.5
const NUMBERED_MAX_LINE_CHARS = 60
/** Ratios on a very short line are noise; headings and URLs are still checked. */
const RATIO_MIN_CHARS = 500

function findAppendixHeading(text: string): string | null {
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    const normalized = trimmed.toLowerCase()
    if (APPENDIX_HEADINGS.has(normalized)) return trimmed
  }
  return null
}

export function inspectForAppendix(text: string): AppendixEvidence | null {
  const heading = findAppendixHeading(text)
  const urls = text.match(URL_PATTERN) ?? []
  const urlChars = urls.reduce((total, url) => total + url.length, 0)
  const letters = (text.match(/[A-Za-z]/g) ?? []).length
  const pointers = text.match(/\[\d+\]/g) ?? []
  const pointerChars = pointers.reduce((total, token) => total + token.length, 0)
  const lines = text.split('\n').filter((line) => line.trim().length > 0)
  const numberedLines = lines.filter(
    (line) => /^\s*\d{1,4}[.)]?\s+[A-Z0-9]/.test(line) && line.trim().length < NUMBERED_MAX_LINE_CHARS,
  ).length

  const evidence: AppendixEvidence = {
    reason: heading ? 'appendix_heading' : 'pointer_dominated',
    urlCount: urls.length,
    urlRatio: text.length > 0 ? urlChars / text.length : 0,
    letterRatio: text.length > 0 ? letters / text.length : 1,
    pointerTokens: pointers.length,
    pointerRatio: text.length > 0 ? pointerChars / text.length : 0,
    numberedLines,
    numberedLineRatio: lines.length > 0 ? numberedLines / lines.length : 0,
  }
  if (heading) {
    evidence.heading = heading
    return evidence
  }

  if (evidence.urlCount >= SHORT_URL_MIN_COUNT && evidence.urlRatio >= SHORT_URL_MIN_RATIO) {
    evidence.reason = 'url_dominated'
    return evidence
  }

  if (text.length < RATIO_MIN_CHARS) return null

  if (urls.length >= URL_MIN_COUNT && evidence.urlRatio >= URL_MIN_RATIO) {
    evidence.reason = 'url_dominated'
    return evidence
  }

  if (evidence.letterRatio < LETTER_MIN_RATIO) {
    evidence.reason = 'pointer_dominated'
    return evidence
  }

  if (pointers.length >= POINTER_MIN_TOKENS && evidence.pointerRatio >= POINTER_MIN_RATIO) {
    evidence.reason = 'pointer_dominated'
    return evidence
  }

  if (numberedLines >= NUMBERED_MIN_LINES && evidence.numberedLineRatio >= NUMBERED_MIN_RATIO) {
    evidence.reason = 'numbered_citation'
    return evidence
  }

  return null
}

/**
 * Refuse a slice that carries CCEL appendix furniture.
 *
 * `label` names the work and locator so the failure points at the source
 * section that needs a human decision, not at an anonymous chunk.
 */
export function assertNoAppendixText(text: string, label: string): void {
  const evidence = inspectForAppendix(text)
  if (!evidence) return

  const detail =
    evidence.reason === 'appendix_heading'
      ? `appendix heading "${evidence.heading}"`
      : evidence.reason === 'url_dominated'
        ? `${evidence.urlCount} URLs (${Math.round(evidence.urlRatio * 100)}% of the slice)`
        : evidence.reason === 'numbered_citation'
          ? `citation list (${evidence.numberedLines} short numbered lines, ${Math.round(evidence.numberedLineRatio * 100)}% of lines)`
          : `pointer list (${Math.round(evidence.letterRatio * 100)}% letters, ${evidence.pointerTokens} bracketed pointers)`

  throw new ParseError(
    'appendix_in_body',
    `refusing to store appendix furniture for ${label}: ${detail}. ` +
      'The source volume contains a CCEL index/reference block; slice the work before that heading or add prose_length handling deliberately.',
    { ...evidence },
  )
}
