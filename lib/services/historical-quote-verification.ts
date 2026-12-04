/**
 * Verification for the historical-timeline panel's quotations.
 *
 * The panel asks a model to trace how a passage was read through church
 * history. It returns JSON whose `quotes` array names an author, a work and a
 * sentence. Nothing in that reply is evidence: the model can put invented
 * words in Augustine's mouth and give them a plausible work title. Unlike the
 * Ask surface, this panel has no stored answer and no verification badge, so
 * the honest rule here is stronger — a quotation is shown only when the
 * stored corpus holds it, and the author must own it.
 *
 * The evidence is `historical_texts` (the public-domain patristic and
 * reformation corpus). A quotation is kept when
 *
 * 1. its author resolves to a `historical_texts.author` (never a `translator`),
 * 2. the sentence appears, under that folding rule Ask uses
 *    (`normaliseProse`), in one of that author's rows.
 *
 * Anything else is dropped: an author the corpus does not hold, a sentence the
 * corpus does not print, or a sentence the corpus prints under a different
 * writer. The check is bounded and fail-open in the safe direction — a corpus
 * read error or a timeout drops the quotation rather than showing it, and it
 * never turns a working timeline into an error page. See
 * `docs/audits/2026-12-04-nonsense-audit.md` §13.
 */
import { corpusClient } from '@/lib/services/study-context'
import { normaliseProse } from '@/lib/services/general-verification'

export interface HistoricalQuote {
  author: string
  text: string
  work: string
}

export type QuoteDropReason =
  | 'empty'
  | 'no-author'
  | 'author-not-in-corpus'
  | 'text-not-found'
  | 'author-mismatch'
  | 'read-error'

export interface QuoteVerificationResult {
  quote: HistoricalQuote
  verified: boolean
  reason?: QuoteDropReason
  /** The corpus author that owned the sentence, when one did. */
  matchedAuthor?: string
  /** The corpus work that held the sentence, when one did. */
  matchedWork?: string
}

export interface QuoteVerification {
  checked: number
  results: QuoteVerificationResult[]
}

/**
 * The same ceiling Ask uses for quotations (16). A timeline has four eras and
 * the model is asked for one to two quotes each, so this is generous; a reply
 * that exceeds it is truncated, and the surplus is dropped rather than
 * checked without a bound.
 */
export const MAX_HISTORICAL_QUOTES = 16
/** How long the whole verification may take. The timeline turn is already a
 * model call; this is a small tail, not a second request. */
export const QUOTE_VERIFICATION_BUDGET_MS = 6_000
/** Candidate rows the whole-corpus read may return. It exists to tell an
 * author mismatch from an absent sentence, not to decide whether the named
 * author owns the words; the author-scoped read does that. A pattern of five
 * ordered words is selective, so this is a ceiling, not a page of the table. */
export const QUOTE_CANDIDATE_LIMIT = 60
/** Candidate rows one author's read may return. This read is the evidence, so
 * it is larger than the diagnostic read; 120 rows of one writer is still a
 * narrow slice of the corpus. */
export const QUOTE_AUTHOR_CANDIDATE_LIMIT = 120
/** A needle shorter than this is not evidence of a sentence. Ask uses the
 * same floor, so the two verifiers cannot disagree about "too short". */
export const MIN_QUOTE_CHARS = 12
/** How many leading content words shape the SQL pattern. */
const PATTERN_WORDS = 5

interface HistoricalRow {
  author: string
  work_title: string
  full_text: string
}

/**
 * The matching fold for historical prose. `normaliseProse` already drops
 * punctuation and whitespace; digits are stripped too, so a verse or section
 * number between two words cannot split a sentence the corpus prints.
 */
function normaliseHistoricalProse(value: string): string {
  return normaliseProse(value).replace(/[0-9]+/g, '')
}

/** Honorifics a reader may type but the corpus author column does not carry. */
const NAME_STOP_WORDS = new Set(['pope', 'saint'])

/** The words of a name, folded the same way the author column is read. */
function foldedWords(value: string): string[] {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 4 && !NAME_STOP_WORDS.has(word))
}

/**
 * A sentence is checked as its ellipsis-separated segments, exactly as Ask
 * checks one: "a … b" marks omitted words, not a different quotation, so both
 * sides must be in the corpus. A segment shorter than the floor is ignored,
 * and a quote with no segment left is not evidence.
 */
function quoteNeedles(text: string): string[] {
  return text
    .split(/\.{3,}|\u2026/)
    .map((segment) => normaliseHistoricalProse(segment))
    .filter((segment) => segment.length >= MIN_QUOTE_CHARS)
}

/**
 * The ordered `ilike` pattern that narrows the corpus read. Punctuation is
 * dropped and each word becomes a wildcard, so the pattern survives the
 * line breaks and commas of a 19th-century translation.
 */
export function historicalQuotePattern(text: string): string | null {
  const words = [...new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length >= 3),
  )]
  if (words.length === 0) return null
  return `%${words.slice(0, PATTERN_WORDS).join('%')}%`
}

function matchesNeedles(haystack: string, needles: readonly string[]): boolean {
  const folded = normaliseHistoricalProse(haystack)
  return needles.every((needle) => folded.includes(needle))
}

/**
 * Resolve the model's author against the corpus's own `author` column.
 *
 * Only the author column is read: a translator's name is not the writer's, and
 * the corpus records the distinction (19th-century translators are common).
 * A name no author carries resolves to nothing, which drops the quotation — a
 * modern writer the library does not hold cannot own a sentence here.
 */
async function resolveQuoteAuthors(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  author: string,
): Promise<string[]> {
  const candidates = [...new Set(foldedWords(author))]
  if (candidates.length === 0) return []

  // One ordered pattern, not one pattern per word. `%john%chrysostom%` is
  // selective and cannot fill the row limit with every other John; an OR of
  // `%john%` and `%chrysostom%` could, and measured against the live corpus it
  // did: three real John Chrysostom quotations resolved to nothing because the
  // first 200 rows were other Johns.
  const pattern = `%${candidates.join('%')}%`
  const { data, error } = await client
    .from('historical_texts')
    .select('author')
    .ilike('author', pattern)
    .limit(200)

  if (error || !data) throw new Error('The historical author column could not be read.')

  const resolved = [...new Set(
    (data as Array<Record<string, unknown>>)
      .map((row) => String(row.author || '').trim())
      .filter(Boolean),
  )]

  // A two-word name must match both words; otherwise "John Calvin" would
  // resolve to John Chrysostom and John Wesley too, and a sentence by any of
  // them would be credited to Calvin. A one-word name ("Augustine") is allowed
  // to match a longer corpus name ("Augustine of Hippo").
  const matching = resolved.filter((name) => {
    const words = new Set(foldedWords(name))
    return candidates.every((candidate) => words.has(candidate))
  })

  // When a shorter name competes with a longer one that contains it — Clement
  // of Rome against Pseudo-Clement of Rome — prefer the name whose words are
  // exactly the model's. A single-word name has no exact corpus match, so it
  // keeps the longer-name matches.
  const exact = matching.filter((name) => {
    const words = new Set(foldedWords(name))
    return words.size === candidates.length
  })
  return exact.length > 0 ? exact : matching
}

function toRows(data: unknown[]): HistoricalRow[] {
  return (data as Array<Record<string, unknown>>).map((row) => ({
    author: String(row.author || '').trim(),
    work_title: String(row.work_title || '').trim(),
    full_text: String(row.full_text || ''),
  }))
}

/**
 * The authoritative read: the pattern, restricted to the writers the model's
 * name resolved to. This is the one that can keep a quotation, so it is never
 * replaced by the broader read — a broad read's row limit can truncate before
 * the owning row (measured: the Julian of Norwich triple was outside the first
 * 60 whole-corpus matches and was falsely dropped).
 */
async function readAuthorRows(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  pattern: string,
  authors: readonly string[],
): Promise<HistoricalRow[]> {
  const { data, error } = await client
    .from('historical_texts')
    .select('author, work_title, full_text')
    .in('author', authors)
    .ilike('full_text', pattern)
    .limit(QUOTE_AUTHOR_CANDIDATE_LIMIT)
  if (error || !data) throw new Error('The historical corpus could not be read.')
  return toRows(data)
}

/**
 * The diagnostic read: the same pattern with no author filter, so a sentence
 * the corpus does hold under a different writer is reported as a mismatch
 * rather than as absent. It never decides whether a quotation is kept.
 */
async function readRows(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  pattern: string,
): Promise<HistoricalRow[]> {
  const { data, error } = await client
    .from('historical_texts')
    .select('author, work_title, full_text')
    .ilike('full_text', pattern)
    .limit(QUOTE_CANDIDATE_LIMIT)
  if (error || !data) throw new Error('The historical corpus could not be read.')
  return toRows(data)
}

async function verifyOneQuote(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  quote: HistoricalQuote,
  authorCache: Map<string, Promise<string[]>>,
): Promise<QuoteVerificationResult> {
  const text = quote.text.trim()
  if (!text) return { quote, verified: false, reason: 'empty' }

  const needles = quoteNeedles(text)
  if (needles.length === 0) return { quote, verified: false, reason: 'text-not-found' }

  const author = quote.author.trim()
  if (!author) return { quote, verified: false, reason: 'no-author' }

  let authors: string[]
  try {
    let resolved = authorCache.get(author)
    if (!resolved) {
      resolved = resolveQuoteAuthors(client, author)
      authorCache.set(author, resolved)
    }
    authors = await resolved
  } catch {
    return { quote, verified: false, reason: 'read-error' }
  }
  if (authors.length === 0) return { quote, verified: false, reason: 'author-not-in-corpus' }

  const pattern = historicalQuotePattern(text)
  if (!pattern) return { quote, verified: false, reason: 'text-not-found' }

  // Both reads go out together: the author-scoped read is the evidence, and
  // the whole-corpus read is only how a miss is labelled. Running them
  // sequentially doubled the tail on a 12-quotation reply; running them
  // together costs one round trip.
  const [authorRead, broadRead] = await Promise.allSettled([
    readAuthorRows(client, pattern, authors),
    readRows(client, pattern),
  ])

  if (authorRead.status === 'rejected') {
    // The authoritative read failed. The quotation is dropped rather than
    // shown on the strength of the diagnostic read, which cannot prove that
    // the named writer owns the words.
    return { quote, verified: false, reason: 'read-error' }
  }

  const owned = authorRead.value.find((row) => matchesNeedles(row.full_text, needles))
  if (owned) {
    return {
      quote,
      verified: true,
      matchedAuthor: owned.author,
      matchedWork: owned.work_title,
    }
  }

  // A diagnostic-read failure does not turn a drop into an error, and it does
  // not change the outcome: the quotation is already unverified.
  const found =
    broadRead.status === 'fulfilled'
      ? broadRead.value.filter((row) => matchesNeedles(row.full_text, needles))
      : []
  if (found.length > 0) {
    // The corpus holds the sentence, but not in a row by the writer the model
    // named. A real sentence attributed to the wrong writer is as wrong as an
    // invented one, so it is dropped. The owning row is reported for the
    // audit, not shown to the reader.
    return {
      quote,
      verified: false,
      reason: 'author-mismatch',
      matchedAuthor: found[0]?.author,
      matchedWork: found[0]?.work_title,
    }
  }
  return { quote, verified: false, reason: 'text-not-found' }
}

/**
 * Verify the model's quotations. The result is aligned with the input, and a
 * quote that cannot be verified is never kept. Every failure path returns a
 * result with `verified: false`; this function does not throw.
 */
export async function verifyHistoricalQuotes(
  quotes: readonly HistoricalQuote[],
  options: { budgetMs?: number } = {},
): Promise<QuoteVerification> {
  const checked = quotes.slice(0, MAX_HISTORICAL_QUOTES)
  const empty = (): QuoteVerification => ({
    checked: checked.length,
    results: checked.map((quote) => ({ quote, verified: false, reason: 'read-error' })),
  })

  const client = corpusClient()
  if (!client || checked.length === 0) return empty()

  const authorCache = new Map<string, Promise<string[]>>()
  const work = (async () =>
    Promise.all(checked.map((quote) => verifyOneQuote(client, quote, authorCache)))
  )().catch(() => null)

  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), Math.max(1, options.budgetMs ?? QUOTE_VERIFICATION_BUDGET_MS))
  })

  const results = await Promise.race([work, timeout])
  if (timer) clearTimeout(timer)
  if (!results) return empty()
  return { checked: checked.length, results }
}

interface TimelineLocation {
  event: number
  quote: number
}

interface CollectedQuotes {
  quotes: HistoricalQuote[]
  locations: TimelineLocation[]
}

function isQuoteObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

/**
 * A sentence that is no longer a quotation must not arrive wearing quotation
 * marks. The model sometimes wraps the text it puts in the `text` field; those
 * marks would make a summary look like a citation again.
 */
function asSummary(text: string): string {
  return text.trim().replace(/^["'\u201c\u201d\u2018\u2019]+|["'\u201c\u201d\u2018\u2019]+$/g, '').trim()
}

function toQuote(value: Record<string, unknown>): HistoricalQuote {
  return {
    author: String(value.author ?? '').trim(),
    text: String(value.text ?? '').trim(),
    work: String(value.work ?? '').trim(),
  }
}

function collectQuotes(timeline: readonly Record<string, unknown>[]): CollectedQuotes {
  const quotes: HistoricalQuote[] = []
  const locations: TimelineLocation[] = []
  timeline.forEach((event, eventIndex) => {
    if (!Array.isArray(event.quotes)) return
    event.quotes.forEach((quote, quoteIndex) => {
      if (!isQuoteObject(quote)) return
      quotes.push(toQuote(quote))
      locations.push({ event: eventIndex, quote: quoteIndex })
    })
  })
  return { quotes, locations }
}

interface TimelineObject {
  object: Record<string, unknown>
  timeline: Array<Record<string, unknown>>
}

/** Find the JSON object the panel already parses, tolerating code fences. */
function extractTimeline(analysis: string): TimelineObject | null {
  const start = analysis.indexOf('{')
  const end = analysis.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try {
    const object = JSON.parse(analysis.slice(start, end + 1)) as Record<string, unknown>
    if (!object || !Array.isArray(object.timeline)) return null
    return {
      object,
      timeline: (object.timeline as unknown[]).filter(isQuoteObject) as Array<Record<string, unknown>>,
    }
  } catch {
    return null
  }
}

export interface TimelineQuoteReport {
  parsed: boolean
  checked: number
  verified: number
  truncated: number
  dropped: Array<{ author: string; text: string; reason: QuoteDropReason }>
}

export interface TimelineVerification {
  analysis: string
  report: TimelineQuoteReport
}

/**
 * Verify a timeline reply and return the same JSON with unverified quotations
 * removed. Every other field is preserved verbatim. A reply that is not the
 * requested JSON is returned unchanged: the panel already shows its own error
 * for that case, and inventing a timeline is the failure this module exists to
 * prevent.
 */
export async function verifyTimelineAnalysis(analysis: string): Promise<TimelineVerification> {
  const extracted = extractTimeline(analysis)
  if (!extracted) {
    return {
      analysis,
      report: { parsed: false, checked: 0, verified: 0, truncated: 0, dropped: [] },
    }
  }

  const { object, timeline } = extracted
  try {
    const collected = collectQuotes(timeline)
    const verification = await verifyHistoricalQuotes(collected.quotes)

    const kept = new Set<number>()
    const summariesByEvent = new Map<number, string[]>()
    verification.results.forEach((result, index) => {
      if (result.verified) {
        kept.add(index)
        return
      }
      // Option B for a miss: the sentence survives as the model's own summary,
      // with no quotation marks and no `— Author, Work` attribution. The
      // evidence was too thin to keep it as a quotation, and deleting the
      // prose wholesale would leave an event that says less than the model's
      // answer did; a plain summary claims nothing about who said it.
      const location = collected.locations[index]
      const text = asSummary(result.quote.text)
      if (!location || !text) return
      const summaries = summariesByEvent.get(location.event) ?? []
      if (!summaries.includes(text)) summaries.push(text)
      summariesByEvent.set(location.event, summaries)
    })

    const allowedByEvent = new Map<number, Set<number>>()
    kept.forEach((index) => {
      const location = collected.locations[index]
      if (!location) return
      const allowed = allowedByEvent.get(location.event) ?? new Set<number>()
      allowed.add(location.quote)
      allowedByEvent.set(location.event, allowed)
    })

    const filtered = timeline.map((event, eventIndex) => {
      const allowed = allowedByEvent.get(eventIndex)
      const quotes = Array.isArray(event.quotes) ? event.quotes : []
      return {
        ...event,
        quotes: quotes.filter((quote, quoteIndex) =>
          isQuoteObject(quote) && Boolean(allowed?.has(quoteIndex)),
        ),
        summaries: summariesByEvent.get(eventIndex) ?? [],
      }
    })

    const dropped = verification.results
      .filter((result) => !result.verified)
      .map((result) => ({
        author: result.quote.author,
        text: result.quote.text,
        reason: result.reason ?? 'text-not-found',
      }))

    return {
      analysis: JSON.stringify({ ...object, timeline: filtered }),
      report: {
        parsed: true,
        checked: verification.checked,
        verified: kept.size,
        truncated: Math.max(0, collected.quotes.length - verification.checked),
        dropped,
      },
    }
  } catch {
    // A verifier fault must drop every quotation, never fall back to the
    // model's unchecked JSON. The timeline itself is still a working reply.
    const stripped = timeline.map((event) => ({ ...event, quotes: [] }))
    return {
      analysis: JSON.stringify({ ...object, timeline: stripped }),
      report: {
        parsed: true,
        checked: 0,
        verified: 0,
        truncated: collectQuotes(timeline).quotes.length,
        dropped: [],
      },
    }
  }
}
