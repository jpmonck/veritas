import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'
import { BibleDataService, VerseOutOfRangeError } from '@/lib/services/bible-data-service'
import { NoCriticalTextGreekError, isMissingTextBaseColumn, type TextBase } from '@/lib/bible/text-base'
import { fastGreekTranslation } from '@/lib/services/fast-greek-translation'
import { contextAwareAIV } from '@/lib/services/context-aware-aiv'
import { enhancedAIV } from '@/lib/services/enhanced-aiv-service'
import {
  aivPromptStamp,
  buildAivPrompt,
  type AivFallbackLexicalEntry,
  type AivPromptContext,
  type AivPromptWord,
  type AivPromptWordIntelligence,
} from '@/lib/aiv/prompt'
import { aivSourceTextStamp } from '@/lib/aiv/source-text'
import { asRecord, mergeCacheMetadata } from '@/lib/aiv/cache-metadata'
import { transliterate as generalTransliterate } from 'transliteration'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'
import { createClient } from '@supabase/supabase-js'
import * as bookHelpers from '@/utils/book-helpers'
import { verseLanguage, withStudyLanguage, type StudyLanguage } from '@/lib/bible/verse-language'
import { ensureHotPassagesWarm } from '@/lib/services/hot-passages-manager'
import {
  AiResponseFormatError,
  AiResponseTruncatedError,
  interpretAiResponse,
} from '@/lib/services/ai-response-interpretation'
import {
  englishVerseRangeViolation,
  storedOccurrenceCoordinates,
  storedOccurrenceVerses,
} from '@/lib/bible/occurrence-coordinates'
import { isPlaceholderVerseText } from '@/lib/bible/verse-text'
import { localeForCacheKey } from '@/lib/i18n'
import {
  assessOccurrenceCoverage,
  mergeOccurrenceRows,
  type OccurrenceCoverage,
} from '@/lib/bible/occurrence-coverage'
import {
  AivPayloadContractError,
  createSupabaseOracle,
  originalTextDerivationDescribesText,
  originalTextDerivationMarker,
  rederiveOriginalText,
  reportIsCurrent,
  reportWithLedger,
  selectEvidenceTokens,
  tokensFromRouteWords,
  VERIFIER_VERSION,
  verifyAivTranslation,
  type NormalizedAivPayload,
  type Oracle,
  type OriginalTextDerivation,
  type VerificationReport,
} from '@/lib/verification'

interface AITranslationRequest {
  passage: string
  sourceLanguage: 'greek' | 'hebrew' | 'aramaic'
  translationStyle: 'literal' | 'dynamic' | 'theological'
  mode?: 'auto' | 'lexicon'
  context?: {
    book?: string
    author?: string
    date?: string
    audience?: string
    genre?: 'narrative' | 'epistle' | 'poetry' | 'prophecy' | 'gospel' | 'apocalypse'
    purpose?: string
    uiLanguage?: string
  }
}

// The request's `context` is flat (book/author/date/genre/audience as a string),
// while `EnhancedAIVService` models the same information as nested
// temporal/authorial/audience sections. They are different types and must not be
// merged blindly: keep the flat request context for the prompt and derive the
// structured one from the service.
type RequestTranslationContext = NonNullable<AITranslationRequest['context']> & {
  // Internal-only: the route copies the passage into the derived context so
  // downstream prompt builders can reference it. Not accepted from the client.
  passage?: string
}
type TranslationGenre = NonNullable<RequestTranslationContext['genre']>

const bibleService = new BibleDataService()

/**
 * The AIV completion budget. A short verse needs far less; raising this for
 * every call would double the spend on them. A reply that hits it is retried
 * once with `AIV_TRUNCATION_RETRY_COMPLETION_TOKENS` — see
 * `generateAITranslation`.
 */
const AIV_MAX_COMPLETION_TOKENS = 2000
/** The single escalated budget after a `finish_reason: 'length'` reply. */
const AIV_TRUNCATION_RETRY_COMPLETION_TOKENS = 4000

const HOT_PASSAGE_WARM_HEADER = 'x-hot-passage-warm'
const HOT_PASSAGE_WARM_INTERVAL_MS = 15 * 60 * 1000
const warmState = globalThis as typeof globalThis & { __lastHotPassageWarm?: number }

/**
 * Operator-only cache regeneration.
 *
 * Regeneration re-spends on a row the cache would otherwise serve for free, so
 * this is not a client feature: a public flag would be a spend button. The
 * header is honoured only when it carries the shared secret held by a
 * server-side batch script (`AIV_REGENERATE_SECRET`), and absent, empty or
 * mismatched it is ignored — the request is then an ordinary read with exactly
 * the previous behaviour. A cached row is skipped so `POST` rebuilds the verse
 * from the occurrence tables and overwrites the same cache key through the
 * normal write path.
 */
function regenerationRequested(request: NextRequest): boolean {
  const expected = process.env.AIV_REGENERATE_SECRET
  if (!expected) return false
  const supplied = request.headers.get('x-aiv-regenerate')
  if (!supplied) return false
  const suppliedBytes = Buffer.from(supplied, 'utf8')
  const expectedBytes = Buffer.from(expected, 'utf8')
  if (suppliedBytes.length !== expectedBytes.length) return false
  // No early exit, so the compare does not leak the matching prefix length.
  let difference = 0
  for (let index = 0; index < suppliedBytes.length; index += 1) {
    difference |= suppliedBytes[index] ^ expectedBytes[index]
  }
  return difference === 0
}

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for AIV translation route.')
}

/**
 * Read client. It keeps the anon fallback: everything it reads is public corpus
 * or readable through an RLS SELECT policy.
 */
const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * Write client for `cached_translations`, and only for that table.
 *
 * `20261113160000_cache_tables_rls.sql` locks the cache with one SELECT policy
 * and no write policy, so an UPDATE or upsert carrying the anon key is denied
 * at the database. The read client is therefore not a fallback for a write:
 * without the service key this is null and the four write helpers below log the
 * skip instead of sending a write that cannot succeed.
 */
const supabaseWriteKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const supabaseWrite = supabaseWriteKey ? createClient(supabaseUrl, supabaseWriteKey) : null

/**
 * The cache's write client, or null when only the anon key is configured.
 * `NonNullable<typeof supabaseWrite>` is the client type without importing it.
 */
function cachedTranslationsWriter(operation: string): NonNullable<typeof supabaseWrite> | null {
  if (supabaseWrite) return supabaseWrite
  logger.warn(
    `Skipping ${operation} on cached_translations: SUPABASE_SERVICE_ROLE_KEY is not configured and the table has no anon write policy`,
  )
  return null
}

/**
 * Set when `greek_occurrences.text_base` does not exist yet (the TR migration
 * has not been applied). Greek word queries then omit the `.eq('text_base')`
 * filter, which is exactly the pre-migration reading: every row is `na`.
 * Module-scoped because the Supabase client above is too.
 */
let greekTextBaseColumnMissing = false
const canonicalizeBookName = (book: string) => bookHelpers.normalizeBookName(book)

/**
 * Read-only occurrence oracle for the verifier. It is built from the same
 * client/key the route already holds; `null` when credentials are absent (the
 * build imports route modules with placeholders, so construction must not
 * throw — `defaultSupabaseClient` catches that).
 */
const verificationOracle = createSupabaseOracle(supabase)

type TranslationMode = 'auto' | 'lexicon'

interface CachedTranslationRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: any
  word_studies: any
  confidence: number | null
  confidence_breakdown: any
  metadata: any
  usage_count: number | null
  last_accessed: string | null
}

/**
 * Rows written by the old unparseable-JSON fallback carry the model's raw prose
 * in `translation` and `metadata.fallback: true`. The verifier's display check
 * catches JSON echoes and source-script text, not an English essay, so the flag
 * is the only durable evidence that this row was never a verse translation.
 * Such a row is treated as a cache miss rather than served: a fresh generation
 * replaces it on success, and a failed generation leaves it unserved.
 */
function isStoredFallbackRow(row: CachedTranslationRow): boolean {
  const metadata = row.metadata
  const flaggedFallback =
    !!metadata && typeof metadata === 'object' && (metadata as { fallback?: unknown }).fallback === true
  // Rows written by the retired mock translation service have neither the flag
  // nor model prose: they carry a status string ("AI translation not yet
  // available…", "Provisional … seed text") in the field a reader sees as the
  // verse. Whatever wrote them, that string is not Scripture.
  return flaggedFallback || isPlaceholderVerseText(row.translation)
}

/**
 * Rows whose reference does not exist in the source edition and whose stored
 * text is foreign to the book. They must never be served. The flag is the
 * durable evidence; the database is the census, not this comment.
 *
 * The 2026-11-16 sweep flagged 75 such rows. The 65 `Song Of Songs` rows
 * (1:18-31, 3:12-23, 4:17-21, 6:14-20, 7:14-40) were deleted on 2026-11-23
 * after the 1 Corinthians rows at the same chapter:verse were proven to
 * replace them. The 24 rows filed under Ephesians 3:22-23, Jude 1:26-31 and
 * Mark 11:34, 15:48-58 and 16:21-24 (1 Corinthians text beyond those chapters'
 * verse counts) and Nehemiah 7:68 (the stored Hebrew is the verse English
 * prints at 7:69) were quarantined the same day. Treating a quarantined row as
 * a cache miss is deliberate — generation then refuses the out-of-range
 * reference (404) exactly as it does for any other non-existent verse, and no
 * text is invented. The reader gets the "that verse does not exist" answer it
 * gets for John 3:37, instead of Paul's prose.
 */
function isUnservableRow(row: CachedTranslationRow): boolean {
  const metadata = row.metadata
  return (
    !!metadata &&
    typeof metadata === 'object' &&
    (metadata as { unservable?: unknown }).unservable === true
  )
}

/** What one verse's Greek rows say about the tradition that carries it. */
interface GreekTextAvailability {
  available: TextBase[]
  served: TextBase | null
  blocked: boolean
}

/**
 * The critical-text guard, hoisted so it can run before the cache lookup.
 *
 * AIV translates the critical text. A verse the critical text omits has TR
 * rows only, and `fetchOriginalText` refuses it before generation. That refusal
 * was unreachable when a `cached_translations` row existed: the cache branch
 * runs first and serves the stored text. The row cannot be audited either —
 * `rederiveCachedOriginalText` compares against the oracle, and an omitted
 * verse has no critical-text oracle to compare with, so it stays `unverifiable`
 * while being served.
 *
 * Ten such rows served another verse's Greek behind the correct traditional
 * English (Matthew 17:21 held Acts 17:21, John 5:4 held 1 Corinthians 5:4, and
 * so on). The only honest answer for those references is the same 404 the six
 * row-less omissions already get, so the probe runs first for every Greek
 * reference and the cache is never consulted for a verse the critical text
 * does not have.
 *
 * `null` means the probe does not apply: the verse is not Greek (Hebrew and
 * Aramaic are unaffected) or the reference is unparsable (the generation path
 * reports that instead). A probe failure returns `blocked: false`, exactly as
 * before — a database fault must not refuse every Greek verse.
 */
async function probeCriticalText(
  reference: string,
  language: StudyLanguage,
): Promise<GreekTextAvailability | null> {
  if (language !== 'greek') return null
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  const [, book, chapterText, verseText] = match
  return bibleService.getGreekTextAvailability(
    book,
    parseInt(chapterText, 10),
    parseInt(verseText, 10),
    'na',
  )
}

/**
 * The one refusal for a verse outside the critical text, used by the pre-cache
 * probe and by `fetchOriginalText`. Keeping a single builder is what guarantees
 * a cache row and an absent row produce byte-identical responses: status 404,
 * `error: 'Not in the critical text'`, the NA/TR provenance message and
 * `textBase: 'tr'`, and never a `translation` field.
 */
function criticalTextOmissionResponse(error: NoCriticalTextGreekError): NextResponse {
  const message =
    `${error.reference} is not in the critical text (NA27/28). ` +
    'Its Greek is the Textus Receptus (Scrivener 1894), which AIV does not translate as critical text. ' +
    'The reader\'s original-language panel shows the Textus Receptus Greek with that provenance.'
  logger.warn(message)
  return NextResponse.json(
    {
      success: false,
      error: 'Not in the critical text',
      message,
      textBase: 'tr',
    },
    { status: 404 },
  )
}

function canonicalizeReference(passage: string): string {
  const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
  if (!match) {
    return passage.trim()
  }
  const [, rawBook, chapterStr, verseStr] = match
  const normalizedBook = canonicalizeBookName(rawBook)
  const chapter = parseInt(chapterStr, 10)
  const verse = parseInt(verseStr, 10)
  return `${normalizedBook} ${chapter}:${verse}`
}

/**
 * The `ui_language` this request's cache row is filed under.
 *
 * The whole tag is resolved through `localeForCacheKey`, never truncated at the
 * first hyphen: truncating `zh-Hant` produced `zh`, which is the *Simplified*
 * key, and the unique index then let a Traditional reader overwrite a
 * Simplified row. The mapping itself lives in `lib/i18n.ts` so there is one
 * decision, not a copy per route.
 */
function detectUiLanguage(request: NextRequest, preferred?: string): string {
  const explicit = typeof preferred === 'string' ? preferred.trim() : ''
  if (explicit.length > 0) {
    return localeForCacheKey(explicit)
  }
  const acceptLanguage = request.headers.get('accept-language') || ''
  const firstTag = acceptLanguage.split(',')[0]?.split(';')[0]?.trim()
  return localeForCacheKey(firstTag)
}

type VerifiedAivPayload = {
  payload: NormalizedAivPayload
  report: VerificationReport | null
  blocked: boolean
}

interface VerificationEvidence {
  oracle: Oracle | null
  tokens: ReturnType<typeof tokensFromRouteWords>
  chapterLastVerse: number | null
  /** Which path supplied `tokens` when the oracle and the route disagreed. */
  tokenSource: 'oracle' | 'route'
}

/**
 * The verse under study is the authority for its own claims. This function
 * chooses the token list explicitly rather than letting the first available
 * source win:
 *
 * - The oracle is preferred on a tie because it carries the stored
 *   morphology the route does not select (Greek especially).
 * - If the route's merged word list is longer, the route wins. Both lists
 *   describe the same verse, so the extra words are evidence the oracle lost,
 *   not noise. This is what keeps an Aramaic word backfilled from
 *   `hebrew_occurrences` from being reported absent by a short oracle result.
 *
 * `selectEvidenceTokens` owns that precedence so it is a stated contract.
 * The oracle is still returned when it supplied `chapterLastVerse`, so
 * citations to other verses keep their own evidence.
 */
async function loadVerificationEvidence(
  reference: string,
  language: StudyLanguage,
  words: unknown[] | undefined,
): Promise<VerificationEvidence> {
  const routeTokens = tokensFromRouteWords(words ?? [])
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (verificationOracle && match) {
    const [, book, chapterText, verseText] = match
    const chapter = parseInt(chapterText, 10)
    const verseNumber = parseInt(verseText, 10)
    try {
      const evidence = await verificationOracle.verse(book, chapter, verseNumber, language)
      if (evidence) {
        const chapterLastVerse = await verificationOracle.chapterLastVerse(book, chapter, language)
        const chosen = selectEvidenceTokens(evidence.tokens, routeTokens)
        if (chosen.source === 'route' && routeTokens.length > evidence.tokens.length) {
          logger.warn(
            `AIV verifier oracle returned ${evidence.tokens.length} tokens for ${reference} ` +
              `but the route merged ${routeTokens.length}; verifying against the longer route list`,
          )
        }
        return {
          oracle: verificationOracle,
          tokens: chosen.tokens,
          chapterLastVerse,
          tokenSource: chosen.source,
        }
      }
      logger.warn(`AIV verifier found no occurrence rows for ${reference} (${language})`)
    } catch (error) {
      logger.warn(`AIV verifier oracle lookup failed for ${reference}; falling back to route words`, error)
    }
  }
  return { oracle: null, tokens: routeTokens, chapterLastVerse: null, tokenSource: 'route' }
}

function logVerification(
  reference: string,
  origin: VerificationReport['origin'],
  report: VerificationReport,
): void {
  const counts = Object.entries(report.byClass)
    .map(([cls, value]) => `${cls}:${value.checked}`)
    .join(' ')
  if (report.stripped.length === 0 && report.annotations.length === 0) {
    logger.info(
      `🛡️ AIV verification (${origin}) ${reference}: ${report.claimsEvaluated} claims, no contradictions (${counts})`,
    )
    return
  }
  logger.warn(
    `🛡️ AIV verification (${origin}) ${reference}: ${report.claimsEvaluated} claims, ` +
      `${report.stripped.length} historic removal(s), ${report.annotations.length} annotated (${counts})`,
  )
  // A removed span is history from an earlier verifier, and the annotation is
  // what the reader sees now. Both are logged: "the model did not say it" must
  // stay distinguishable from "an older verifier deleted it" (design §3.5).
  if (report.stripped.length > 0) {
    logger.warn(
      `AIV report carries ${report.stripped.length} removal(s) made by ${report.strippedBy ?? 'an earlier verifier'}; prose is not edited by ${VERIFIER_VERSION}`,
    )
  }
  for (const record of report.stripped) {
    logger.warn(
      `AIV historic removal of ${record.class} at ${record.field} (${record.claimId}): ${record.reason} — ${record.evidence}`,
      { removed: record.removed },
    )
  }
  for (const record of report.annotations) {
    logger.info(
      `AIV verifier annotated ${record.class} at ${record.field} (${record.claimId}): ${record.note}`,
    )
  }
  for (const warning of report.warnings) logger.warn(`AIV verifier warning for ${reference}: ${warning}`)
}

/**
 * The removals a stored report recorded for the stored payload. They are
 * carried into a stale re-check because the payload in the row is already the
 * sanitized text: the removal is part of the row's provenance, not a finding
 * the next run should forget.
 */
function priorRecords(report: unknown): { stripped?: unknown; annotations?: unknown; verifierVersion?: unknown } {
  if (!report || typeof report !== 'object') return {}
  const record = report as { stripped?: unknown; annotations?: unknown; verifierVersion?: unknown }
  return {
    ...(Array.isArray(record.stripped) ? { stripped: record.stripped } : {}),
    ...(Array.isArray(record.annotations) ? { annotations: record.annotations } : {}),
    ...(typeof record.verifierVersion === 'string' ? { verifierVersion: record.verifierVersion } : {}),
  }
}

/**
 * Verify a payload before it is displayed, on both paths. A cached row carries
 * the report that produced its sanitized payload; when the verifier version
 * still matches, that report is reused instead of paying another check. A stale
 * report (or a row written before this feature) is re-verified and written
 * back, so the seven pre-warmed passages are not a blind spot (design §1.2).
 */
async function verifyAivPayload(input: {
  payload: NormalizedAivPayload
  reference: string
  language: StudyLanguage
  words?: unknown[]
  storedReport?: unknown
  origin: 'generated' | 'cache'
  /**
   * The source text the prompt was shown (`cached_translations.original_text`
   * on the cached path, `fetchOriginalText`'s text on the generation path).
   *
   * It is the verse as this app read it, which is not always the occurrence
   * index's reading: a variant the edition prints at a marker position is in
   * this string and not in `greek_occurrences`. Passing it is what lets the
   * verifier stop contradicting a translation for reporting the text it was
   * given. The generation prompt itself is untouched — this is a verifier
   * input, not part of the prompt.
   */
  originalText?: string | null
}): Promise<VerifiedAivPayload> {
  if (input.origin === 'cache' && reportIsCurrent(input.storedReport)) {
    // A cached row written before the ledger existed still has the same
    // verifier version and byClass counts. Derive its ledger from those stored
    // fields instead of re-running verification or inventing a percentage.
    const report = reportWithLedger(input.storedReport, input.payload)
    return { payload: input.payload, report, blocked: !!report.blocked }
  }
  try {
    const evidence = await loadVerificationEvidence(input.reference, input.language, input.words)
    // `aiv-10` provenance fix: `cache` means "the stored report was reused,
    // no verification ran". A cache read whose report is stale (or absent)
    // re-verifies the stored payload below, and that is a re-check — stamping it
    // `cache` claimed a cache hit that did not happen. `generated` stays
    // `generated`: that path verified a fresh model response.
    const origin: VerificationReport['origin'] =
      input.origin === 'cache' ? 'cache-recheck' : 'generated'
    const outcome = await verifyAivTranslation({
      payload: input.payload,
      reference: input.reference,
      language: input.language,
      tokens: evidence.tokens,
      chapterLastVerse: evidence.chapterLastVerse,
      oracle: evidence.oracle,
      origin,
      // A stale report describes this same row. Its removals already happened
      // to the stored payload, so a re-check must carry them or the row both
      // loses its audit trail and can be re-badged `verified`.
      ...(input.storedReport ? { prior: priorRecords(input.storedReport) } : {}),
      ...(input.originalText ? { suppliedText: input.originalText } : {}),
    })
    logVerification(input.reference, origin, outcome.report)
    return {
      payload: outcome.payload,
      report: outcome.report,
      blocked: !!outcome.report.blocked,
    }
  } catch (error) {
    // A payload that broke the contract is not a verifier fault: failing open
    // would display and cache exactly the untracked prose the contract exists
    // to reject (multilingual §5.2). The caller turns this into a retryable
    // error and writes nothing.
    if (error instanceof AivPayloadContractError) throw error
    // Fail open: a verifier bug must not take down translation. The status quo
    // before phase 1 was an unverified payload, and this is logged loudly.
    logger.error(`AIV verification failed for ${input.reference}; serving unverified payload`, error)
    return { payload: input.payload, report: null, blocked: false }
  }
}

function verificationBlockedResponse(reference: string, report: VerificationReport) {
  logger.error(
    `AIV response blocked for ${reference}: ${report.blocked?.reason ?? 'unknown'} — ${report.blocked?.evidence ?? ''}`,
  )
  return NextResponse.json(
    {
      success: false,
      error: 'AI response failed verification',
      message:
        'The generated translation did not match the source text closely enough to display. Please try again.',
    },
    { status: 502 },
  )
}

/**
 * The cached source-text audit for one row.
 *
 * `marker` is null when there is nothing to write: either the row already
 * carries a current marker, or the oracle could not be reached (a transient
 * failure must be retried on the next read, not frozen into metadata).
 */
interface CachedOriginalTextAudit {
  originalText: string
  transliteration: string
  changed: boolean
  marker: OriginalTextDerivation | null
  detail?: string
}

/**
 * Re-derive the stored source text from the occurrence oracle, once per
 * derivation version.
 *
 * The marker is what keeps this off the hot path: a row audited by the current
 * rules never pays another oracle lookup. The first read after a version bump
 * pays exactly one verse lookup per row (the oracle merges Aramaic and maps
 * Greek/Hebrew coordinates exactly as generation does), and only rows whose
 * text actually differs pay an UPDATE. Nothing here touches the translation,
 * the insights or the word studies.
 */
async function rederiveCachedOriginalText(
  row: CachedTranslationRow,
  reference: string,
  language: StudyLanguage,
): Promise<CachedOriginalTextAudit> {
  const stored: CachedOriginalTextAudit = {
    originalText: row.original_text ?? '',
    transliteration: row.transliteration ?? '',
    changed: false,
    marker: null,
  }
  // The marker is what keeps this off the hot path: a row whose text it still
  // describes never pays another oracle lookup. It is also checked against the
  // text beside it, because a marker written before a later source repair
  // describes a field that no longer exists — three `unverifiable` rows were
  // frozen that way, since the version match alone skipped the re-audit.
  if (originalTextDerivationDescribesText(row.metadata, row.original_text)) return stored
  if (!verificationOracle) return stored

  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return stored
  const [, book, chapterText, verseText] = match
  const chapter = parseInt(chapterText, 10)
  const verse = parseInt(verseText, 10)

  try {
    // This is the same oracle instance the verifier uses, so a stale report's
    // evidence fetch reuses this result instead of issuing a second query.
    const evidence = await verificationOracle.verse(book, chapter, verse, language)
    const outcome = rederiveOriginalText({
      storedText: row.original_text,
      storedTransliteration: row.transliteration,
      evidence,
      language,
      transliterate: (text: string) => transliterateText(text, language),
    })
    return {
      originalText: outcome.originalText,
      transliteration: outcome.transliteration,
      changed: outcome.changed,
      marker: outcome.marker,
      detail: outcome.detail,
    }
  } catch (error) {
    logger.warn(
      `AIV source-text audit could not read the oracle for ${reference}; serving the stored text and retrying on the next read`,
      error,
    )
    return stored
  }
}

/**
 * Persist a source-text correction on its own, leaving the translation,
 * insights, word studies and trust fields untouched. Used when the stored
 * verification report is still current: the only thing that changed is the
 * source field and its audit marker.
 */
async function persistSourceTextAudit(
  row: CachedTranslationRow,
  audit: CachedOriginalTextAudit,
): Promise<void> {
  if (!audit.marker) return
  const metadata = {
    ...(row.metadata && typeof row.metadata === 'object' ? row.metadata : {}),
    originalTextDerivation: audit.marker,
    // The stored English was written from a shorter or reordered source. It is
    // not being regenerated here — the read path must not spend money — so the
    // row records that the two fields no longer describe the same text. A
    // successful regeneration clears this key (see `saveCachedTranslation`).
    // No `sourceTextHash` is stamped: that would claim the English was built
    // from this source, which is false until the regeneration actually runs.
    ...(audit.changed ? { needsRegeneration: true } : {}),
  }
  const update: Record<string, unknown> = {
    metadata,
    updated_at: new Date().toISOString(),
  }
  if (audit.changed) {
    update.original_text = audit.originalText
    update.transliteration = audit.transliteration
  }
  const writer = cachedTranslationsWriter('the re-derived original text')
  if (!writer) return
  const { error } = await writer.from('cached_translations').update(update).eq('id', row.id)
  if (error) logger.warn('Failed to persist the re-derived original text', error)
}

/**
 * Persist a re-check's report. Prose is deliberately absent from this update:
 * since `aiv-6` verification never edits the payload, writing `translation`,
 * `insights` or `word_studies` back here would be a no-op in the best case and
 * a destructive path in the worst. The reader's response is still built from
 * the sanitized payload passed in; the stored prose is the model's own bytes.
 */
async function persistVerifiedCache(
  row: CachedTranslationRow,
  report: VerificationReport,
  source?: CachedOriginalTextAudit,
): Promise<void> {
  const metadata = {
    ...(row.metadata && typeof row.metadata === 'object' ? row.metadata : {}),
    verification: report,
    ...(source?.marker ? { originalTextDerivation: source.marker } : {}),
    // Same note as `persistSourceTextAudit`: a corrected source under an
    // unchanged translation needs a regeneration, and this write must not
    // pretend the two came from the same text by stamping a hash.
    ...(source?.changed ? { needsRegeneration: true } : {}),
  }
  const update: Record<string, unknown> = {
    metadata,
    updated_at: new Date().toISOString(),
  }
  // Only write the source when the audit actually improved it: an unverifiable
  // or matching row must keep the bytes it had.
  if (source?.changed) {
    update.original_text = source.originalText
    update.transliteration = source.transliteration
  }
  const writer = cachedTranslationsWriter('the verified cache report')
  if (!writer) return
  const { error } = await writer
    .from('cached_translations')
    .update(update)
    .eq('id', row.id)
  if (error) logger.warn('Failed to persist the verified cache report', error)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      passage,
      sourceLanguage = 'greek',
      translationStyle = 'theological',
      context,
      mode = 'auto',
    }: AITranslationRequest = body

    if (!passage) {
      return NextResponse.json(
        { error: 'Passage parameter required' },
        { status: 400 }
      )
    }

    const baseUrl = request.nextUrl.origin
    const skipHotPassageWarm = request.headers.get(HOT_PASSAGE_WARM_HEADER) === '1'
    if (!skipHotPassageWarm) {
      const now = Date.now()
      const lastRun = warmState.__lastHotPassageWarm ?? 0
      if (now - lastRun > HOT_PASSAGE_WARM_INTERVAL_MS) {
        warmState.__lastHotPassageWarm = now
        ensureHotPassagesWarm({ baseUrl }).catch((backgroundError) => {
          logger.warn('Hot passage warm-up failed', backgroundError)
        })
      }
    }

    const canonicalReference = canonicalizeReference(passage)
    // The language of the verse itself, not of the client's request: the
    // reader asks for `hebrew` for the whole Old Testament, so Daniel 2 and
    // Ezra 4 would otherwise be handed back as Hebrew.
    const studyLanguage = verseLanguage(canonicalReference)
    const uiLanguage = detectUiLanguage(request, context?.uiLanguage as string | undefined)

    // Fail closed before the cache is even read. A critical-text omission is a
    // property of the reference, not of whether a row happens to exist: a
    // stored row must not turn "the critical text does not have this verse"
    // into a served translation. See `probeCriticalText`.
    const criticalText = await probeCriticalText(canonicalReference, studyLanguage)
    if (criticalText?.blocked) {
      return criticalTextOmissionResponse(
        new NoCriticalTextGreekError(canonicalReference, criticalText.available),
      )
    }

    const cachedRow = await getCachedTranslation(
      canonicalReference,
      sourceLanguage,
      uiLanguage,
      translationStyle,
      mode
    )
    // A regeneration request deliberately ignores the cache: the row is
    // rebuilt from the same source and overwritten via the normal upsert, so
    // provenance, verification and caching all still apply.
    const regenerate = regenerationRequested(request)

    if (cachedRow && !regenerate && isStoredFallbackRow(cachedRow)) {
      logger.warn(
        `Ignoring cached translation for ${canonicalReference}: it is placeholder text or was stored from an unparseable model response and is not Scripture`,
      )
    }

    if (cachedRow && !regenerate && isUnservableRow(cachedRow)) {
      logger.warn(
        `Quarantined cache row for ${canonicalReference}: the reference has no verse in the source edition; rebuilding refused`,
      )
    }

    if (
      cachedRow &&
      !regenerate &&
      !isStoredFallbackRow(cachedRow) &&
      !isUnservableRow(cachedRow)
    ) {
      const normalized = normalizeTranslationPayload({
        translation: cachedRow.translation,
        insights: cachedRow.insights,
        wordStudies: cachedRow.word_studies,
      })

      // The source field is re-derived before it is served. This must run
      // before `verifyAivPayload` so a stale report's evidence lookup reuses
      // the oracle result instead of paying for it twice; it is free while the
      // row's derivation marker is current.
      const sourceAudit = await rederiveCachedOriginalText(
        cachedRow,
        canonicalReference,
        studyLanguage,
      )

      // Pre-display on the cached path: `cached_translations` is served before
      // any generation, and the seven hot passages are pre-warmed, so checking
      // only fresh generations would miss most reads (design §1.2).
      const verified = await verifyAivPayload({
        payload: normalized,
        reference: canonicalReference,
        language: studyLanguage,
        storedReport: cachedRow.metadata?.verification,
        origin: 'cache',
        // The text the row was generated from, after the source audit above.
        // Verification is the only consumer; the response still serves it.
        originalText: sourceAudit.originalText,
      })
      if (verified.blocked) return verificationBlockedResponse(canonicalReference, verified.report!)

      if (sourceAudit.marker) {
        const verdict = sourceAudit.marker.verdict
        if (sourceAudit.changed) {
          logger.warn(
            `✳️ AIV source text corrected for ${canonicalReference} (${studyLanguage}): ` +
              `${verdict} — ${sourceAudit.detail ?? ''}; the stored translation and insights are unchanged`,
          )
        } else if (verdict === 'unverifiable') {
          // Never replace a row the oracle cannot prove wrong: log it and skip.
          logger.info(
            `AIV source text left unchanged for ${canonicalReference} (${studyLanguage}): ` +
              `${sourceAudit.detail ?? 'not classifiable'}`,
          )
        }
      }

      const freshReport =
        verified.report && verified.report !== cachedRow.metadata?.verification
          ? verified.report
          : null
      if (freshReport) {
        // First read of a row written before this feature, or a row written by
        // an older verifier: store the sanitized payload and the report so the
        // next reader reuses it. The source audit rides the same UPDATE.
        // Prose is not written here on purpose: `aiv-6` verification never
        // edits it, so a re-check persists only its report (and the source
        // audit when that changed).
        await persistVerifiedCache(cachedRow, freshReport, sourceAudit)
      } else if (sourceAudit.changed) {
        // The report is current; only the source field and its marker change.
        // Translation, insights, word studies and trust fields are untouched.
        await persistSourceTextAudit(cachedRow, sourceAudit)
      }

      logger.info(`⚡ Serving cached translation for ${canonicalReference} (${sourceLanguage} → ${uiLanguage})`)
      // A row that needed no correction still records its marker, so the next
      // read skips the oracle. Folding it into the usage UPDATE that already
      // runs on every cache hit means the first pass over the table costs no
      // extra write for the 19,874 rows whose stored text needed no change.
      await touchCachedTranslation(
        cachedRow,
        freshReport || sourceAudit.changed ? undefined : sourceAudit.marker ?? undefined,
      )
      return NextResponse.json({
        success: true,
        passage,
        translation: verified.payload.translation,
        originalText: isPlaceholderVerseText(sourceAudit.originalText)
          ? ''
          : sourceAudit.originalText,
        transliteration: isPlaceholderVerseText(sourceAudit.transliteration)
          ? ''
          : sourceAudit.transliteration,
        insights: verified.payload.insights ?? [],
        // Cached rows written before this field existed get tagged on the way
        // out, so the fix applies to the whole cache without a migration.
        wordStudies: withStudyLanguage(
          verified.payload.wordStudies ?? cachedRow.word_studies ?? [],
          studyLanguage,
        ),
        // The ledger is the reader-facing replacement for the old percentage.
        // It is stored in metadata.verification and reused on a cache hit, so
        // a cached verse and a fresh generation show the same grade.
        verification: verified.report?.ledger ?? null,
        // Retired: the old data-availability percentage. Kept in the response
        // shape as null so a client upgrade cannot resurrect a stored value.
        confidence: null,
        confidenceBreakdown: null,
        cached: true,
      })
    }

    // Get original language text using FAST service (uses our lexicon directly)
    let originalText
    try {
      originalText = await fetchOriginalText(passage, sourceLanguage, mode, criticalText)
    } catch (error) {
      if (error instanceof VerseOutOfRangeError) {
        const canonical = canonicalizeReference(passage)
        const friendlyBook = bookHelpers.normalizeBookName(error.book)
        const message = `${friendlyBook} ${error.chapter} only has ${error.maxVerse} verses. ${canonical} does not exist.`
        logger.warn(message)
        return NextResponse.json(
          {
            success: false,
            error: 'Verse out of range',
            message,
          },
          { status: 404 },
        )
      }
      if (error instanceof NoCriticalTextGreekError) {
        // The verse exists only in the Textus Receptus. AIV translates the
        // critical text, so translating this would present TR prose as NA.
        // Refuse with the provenance instead of falling back silently. The
        // pre-cache probe normally answers first; this keeps the generation
        // path independently correct (e.g. a future caller of this helper).
        return criticalTextOmissionResponse(error)
      }
      throw error
    }

    if (!originalText || !originalText.text || isPlaceholderVerseText(originalText.text)) {
      logger.warn(`No original language data found for ${passage} (${sourceLanguage})`)
      
      // Return error response - AIV requires original language, no English fallback
      return NextResponse.json({
        success: false,
        error: 'Original language text not available',
        message: `No original language data could be found for ${passage}. The AIV (AI Version) translation requires original language text (Greek/Hebrew/Aramaic) to function. Please try a different passage or use a traditional translation.`
      }, { status: 404 })
    }

    // The verifier checks claims against the same token list it is given, so it
    // cannot notice that the list is short. Refuse before generation instead of
    // translating a fragment and presenting it as the verse. 404 is the status
    // the reader already handles: it shows the message and never a blank verse.
    if (originalText.coverage && !originalText.coverage.complete) {
      const message = partialCoverageMessage(passage, sourceLanguage, originalText.coverage)
      logger.warn(message)
      return NextResponse.json(
        {
          success: false,
          error: 'Original language text is incomplete',
          message,
        },
        { status: 404 },
      )
    }

    // Build context from passage if not provided
    let translationContext: RequestTranslationContext = context ?? {}
    if (!context) {
      const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
      if (match) {
        const [, book] = match
        const bookLower = book.toLowerCase()

        const authorMap: { [key: string]: string } = {
          'matthew': 'Matthew', 'mark': 'Mark', 'luke': 'Luke', 'john': 'John',
          'acts': 'Luke', 'romans': 'Paul', '1 corinthians': 'Paul', '2 corinthians': 'Paul',
          'galatians': 'Paul', 'ephesians': 'Paul', 'philippians': 'Paul', 'colossians': 'Paul',
          '1 thessalonians': 'Paul', '2 thessalonians': 'Paul', '1 timothy': 'Paul',
          '2 timothy': 'Paul', 'titus': 'Paul', 'philemon': 'Paul',
          'hebrews': 'Unknown (possibly Paul)', 'james': 'James', '1 peter': 'Peter',
          '2 peter': 'Peter', '1 john': 'John', '2 john': 'John', '3 john': 'John',
          'jude': 'Jude', 'revelation': 'John',
        }

        // A genre is stated only when it is known. The old fallback was
        // `'epistle'` for everything outside the four gospels and Acts, so the
        // prompt told the model that Genesis 1:1 is an epistle. Every book below
        // is one the New Testament calls a letter; narrative, poetry, prophecy
        // and wisdom are left unstated rather than guessed.
        const genreMap: Record<string, TranslationGenre> = {
          'matthew': 'gospel', 'mark': 'gospel', 'luke': 'gospel', 'john': 'gospel',
          'acts': 'narrative', 'revelation': 'apocalypse',
          'romans': 'epistle', '1 corinthians': 'epistle', '2 corinthians': 'epistle',
          'galatians': 'epistle', 'ephesians': 'epistle', 'philippians': 'epistle',
          'colossians': 'epistle', '1 thessalonians': 'epistle', '2 thessalonians': 'epistle',
          '1 timothy': 'epistle', '2 timothy': 'epistle', 'titus': 'epistle',
          'philemon': 'epistle', 'hebrews': 'epistle', 'james': 'epistle',
          '1 peter': 'epistle', '2 peter': 'epistle', '1 john': 'epistle',
          '2 john': 'epistle', '3 john': 'epistle', 'jude': 'epistle',
        }

        const author = authorMap[bookLower]
        const genre = genreMap[bookLower]
        translationContext = {
          book: book,
          ...(author ? { author } : {}),
          ...(genre ? { genre } : {}),
          passage: passage,
        }
      }
    }

    // Generate AI translation using DeepSeek (with context-aware intelligence)
    const aiTranslation = await generateAITranslation(
      originalText,
      passage,
      sourceLanguage,
      translationStyle,
      translationContext
    )

    // The old `calculateConfidence` weighted data availability (word frequency,
    // whether context rows existed, semantic-domain presence) and a global
    // `translation_memory` query. It is retired: the verification ledger below
    // reports what was actually checked, and the English rendering is recorded
    // as unverifiable rather than scored.
    const normalizedPayload = normalizeTranslationPayload({
      translation: aiTranslation.translatedText,
      insights: aiTranslation.insights,
      wordStudies: aiTranslation.wordStudies,
      ...(aiTranslation.schema ? { schema: aiTranslation.schema } : {}),
      ...(aiTranslation.outputLanguage ? { outputLanguage: aiTranslation.outputLanguage } : {}),
      ...(Object.prototype.hasOwnProperty.call(aiTranslation, 'claims')
        ? { claims: aiTranslation.claims }
        : {}),
    })

    // Post-generation, pre-display: a contradicted identity claim is stripped
    // (or replaced) and a blocked response is never cached or shown (design
    // §3.4). Verification is fail-open for availability; see verifyAivPayload.
    const verified = await verifyAivPayload({
      payload: normalizedPayload,
      reference: canonicalReference,
      language: studyLanguage,
      words: originalText.words,
      origin: 'generated',
      // The exact string the prompt printed, so a claim that repeats it is not
      // treated as an invention. The prompt itself is unchanged.
      originalText: originalText.text,
    })
    if (verified.blocked) return verificationBlockedResponse(canonicalReference, verified.report!)

    // Persist the language with the study so the cache carries the same
    // contract the client now relies on.
    const wordStudies = withStudyLanguage(
      (verified.payload.wordStudies as any[] | undefined) ?? aiTranslation.wordStudies ?? [],
      studyLanguage
    )

    try {
      await saveCachedTranslation({
        reference: canonicalReference,
        sourceLanguage,
        uiLanguage,
        translationStyle,
        generationMode: mode,
        // A regeneration overwrites an existing key, so the row's usage
        // history must survive it. A fresh generation starts at 1.
        usageCount: regenerate ? cachedRow?.usage_count ?? 1 : 1,
        originalText: originalText.text,
        transliteration: originalText.transliteration,
        translation: verified.payload.translation,
        insights: (verified.payload.insights as any[] | undefined) ?? aiTranslation.insights ?? [],
        wordStudies,
        metadata: {
          // A fallback row is no longer writable: an unparseable response now
          // fails closed before this point. The key stays so rows written
          // before that change keep the same shape (and can be recognised by
          // `isStoredFallbackRow`), and the admin cache table keeps its column.
          fallback: false,
          model: 'deepseek-chat',
          // Which prompt produced these bytes. The cache key has no prompt
          // dimension, so this stamp is the only durable way to tell a row
          // generated by this prompt from one generated by an earlier one.
          // Rows without it are `legacy` — see `aivPromptProvenance`.
          ...aivPromptStamp({
            version: aiTranslation.promptVersion,
            fingerprint: aiTranslation.promptFingerprint,
          }),
          // The source these bytes were translated from. Without it a source
          // repair makes the row unattributable: the stored `original_text` is
          // corrected, the translation beside it is not, and nothing says which
          // text the model actually saw. Rows without this key are `legacy`; a
          // stamp that no longer matches the stored text is `superseded` — see
          // `aivSourceTextProvenance`. Never backfilled.
          ...aivSourceTextStamp(originalText.text),
          verification: verified.report,
          // The text written here came from a coverage-complete occurrence
          // read, so it needs no oracle audit on its first cache hit. Without
          // this marker every freshly written row would pay one extra lookup.
          originalTextDerivation: originalTextDerivationMarker(
            'generated',
            originalTextTokenCount(originalText.text),
            originalTextTokenCount(originalText.text),
          ),
        },
      })
    } catch (cacheError) {
      logger.warn('Failed to cache translation', cacheError)
    }

    return NextResponse.json({
      success: true,
      passage,
      translation: verified.payload.translation,
      originalText: originalText.text,
      transliteration: originalText.transliteration,
      // A joined or partially overlapping stored verse is not a one-to-one
      // coordinate; say so instead of letting a client present it as exact.
      ...(originalText.mapping ? { mapping: originalText.mapping } : {}),
      insights: verified.payload.insights ?? aiTranslation.insights ?? [],
      wordStudies,
      verification: verified.report?.ledger ?? null,
      // Retired: the old data-availability percentage. Kept as null so the
      // response shape is stable for any client still reading it.
      confidence: null,
      confidenceBreakdown: null,
      cached: false,
    })
  } catch (error) {
    if (error instanceof AivPayloadContractError) {
      // The model ignored the payload contract. Nothing was cached: the throw
      // happens before the cache write, and the sanitized payload is not
      // displayable. 502 keeps "the upstream model misbehaved" distinct from a
      // route bug, matching the unparseable-response envelope.
      logger.error(
        `AIV payload contract failure; nothing cached or displayed: ${error.message}`,
      )
      return NextResponse.json(
        {
          success: false,
          error: 'AI response did not follow the verification contract',
          message:
            'The translation service returned a response that could not be verified. Please try again.',
        },
        { status: 502 },
      )
    }
    if (error instanceof AiResponseTruncatedError) {
      // Name the real failure. The retry at the escalated budget already ran,
      // so this is a row that genuinely does not fit the output limit, not the
      // malformed JSON its missing tail would otherwise look like. Nothing was
      // cached, so a later retry can still succeed.
      logger.error('AI response truncated at the output-token limit; nothing cached', error)
      return NextResponse.json(
        {
          success: false,
          error: 'AI response was truncated',
          message:
            'The translation service stopped before finishing its reply at the output-token limit. Nothing was cached. Please try again.',
        },
        { status: 502 },
      )
    }
    if (error instanceof AiResponseFormatError) {
      // Same envelope as `verificationBlockedResponse`: the model broke the
      // response contract, the request can be retried, and nothing was cached
      // (the throw happens before the cache write). 502 rather than 500 keeps
      // "the upstream model misbehaved" distinct from a bug in this route.
      logger.error('AI response was not a usable translation; nothing cached', error)
      return NextResponse.json(
        {
          success: false,
          error: 'AI response was not a usable translation',
          message:
            'The translation service returned a response that could not be read as a verse translation. Please try again.',
        },
        { status: 502 },
      )
    }
    logger.error('AI translation error', error)
    return NextResponse.json(
      { error: 'Failed to generate AI translation' },
      { status: 500 }
    )
  }
}

interface OriginalTextResult {
  text: string
  transliteration: string
  words?: any[]
  /**
   * Present only when the words came from an occurrence table. The fallback
   * sources do not expose a per-verse position sequence, so their coverage is
   * unknown rather than claimed complete.
   */
  coverage?: OccurrenceCoverage
  /**
   * Present only when the occurrence rows were remapped to a shape that is not
   * a one-to-one coordinate (a joined or partially overlapping stored verse).
   */
  mapping?: { combined?: true; partial?: true }
}

function partialCoverageMessage(
  passage: string,
  language: 'greek' | 'hebrew' | 'aramaic',
  coverage: OccurrenceCoverage,
): string {
  const words = `${coverage.stored} ${language} word${coverage.stored === 1 ? '' : 's'}`
  let detail: string
  switch (coverage.reason) {
    case 'truncated':
      detail =
        `the source text contains at least ${coverage.sourceTokenFloor} words, ` +
        `but only ${words} are stored.`
      break
    case 'not-first':
      detail = `the stored rows do not begin at the verse's first word (${words} stored).`
      break
    case 'gap':
      detail =
        `the stored word positions are not contiguous (${words} stored, ` +
        `highest position ${coverage.lastPosition}).`
      break
    case 'duplicate':
      detail = `more than one stored row claims the same word position (${words} stored).`
      break
    case 'unpositioned':
      detail = `some stored rows have no word position, so their place in the verse is unknown (${words} positioned).`
      break
    default:
      detail = `only ${words} could be placed in the verse.`
  }
  return (
    `The stored ${language} text for ${passage} is incomplete: ${detail} ` +
    (coverage.backfilled > 0
      ? `${coverage.backfilled} of those words were already restored from the Hebrew index, ` +
        `so the shortfall is real. `
      : '') +
    `AIV will not translate a fragment as if it were the whole verse.`
  )
}

async function fetchOriginalText(
  passage: string,
  requestedLanguage: 'greek' | 'hebrew' | 'aramaic',
  mode: 'auto' | 'lexicon',
  /**
   * The pre-cache probe's answer for this verse, when `POST` already ran it.
   * Reused instead of repeating the same narrow query; `undefined` (any other
   * caller) falls back to probing here, unchanged.
   */
  preflight?: GreekTextAvailability | null,
): Promise<OriginalTextResult | null> {
  try {
    const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
    if (!match) {
      logger.warn(`Invalid passage format: ${passage}`)
      return null
    }

    const [, rawBook, chapterStr, verseStr] = match
    const chapter = parseInt(chapterStr, 10)
    const verse = parseInt(verseStr, 10)
    const normalizedBook = canonicalizeBookName(rawBook)

  const inferredLanguage = inferLanguage(normalizedBook, chapter, verse, requestedLanguage)

  // AIV translates the critical text. If this verse exists only in the
  // Textus Receptus, refuse before any word source is read: every later
  // fallback (lexicon, STEP Bible, external corpus) would otherwise be free
  // to fill in text from another tradition.
  if (inferredLanguage === 'greek') {
    const availability =
      preflight ?? (await bibleService.getGreekTextAvailability(
        normalizedBook,
        chapter,
        verse,
        'na',
      ))
    if (availability.blocked) {
      throw new NoCriticalTextGreekError(
        `${normalizedBook} ${chapter}:${verse}`,
        availability.available,
      )
    }
  }

    if (mode === 'lexicon') {
      const lexiconOnly = await fetchLexiconOnly(normalizedBook, chapter, verse, inferredLanguage)
      if (lexiconOnly) {
        logger.info(
          `✅ Lexicon-only mode supplied ${inferredLanguage} data for ${normalizedBook} ${chapter}:${verse}`
        )
        return lexiconOnly
      }

      logger.warn(
        `⚠️ Lexicon-only mode could not resolve ${normalizedBook} ${chapter}:${verse} (${inferredLanguage}). Falling back to auto mode.`
      )
    }

    const wordsFromDb = await fetchWordsFromSupabase(normalizedBook, chapter, verse, inferredLanguage)

    if (wordsFromDb.words.length > 0) {
      logger.info(
        `✅ Found ${wordsFromDb.words.length} ${inferredLanguage} occurrences for ${normalizedBook} ${chapter}:${verse}`
      )

      const text = wordsFromDb.words.map((word) => word.form || word.word || '').filter(Boolean).join(' ')
      const transliteration = wordsFromDb.words
        .map((word) => word.transliteration || '')
        .filter(Boolean)
        .join(' ')

      return {
        text,
        transliteration,
        words: wordsFromDb.words,
        coverage: wordsFromDb.coverage,
        ...(wordsFromDb.mapping ? { mapping: wordsFromDb.mapping } : {}),
      }
    }

    logger.warn(
      `⚠️ No occurrences found in Supabase for ${normalizedBook} ${chapter}:${verse} (${inferredLanguage}). Falling back to legacy fetch.`
    )

    const lexiconFallback = await fetchLexiconOnly(normalizedBook, chapter, verse, inferredLanguage)
    if (lexiconFallback) {
      logger.info(
        `✅ Lexicon fallback provided ${inferredLanguage} data for ${normalizedBook} ${chapter}:${verse}`
      )
      return lexiconFallback
    }

    if (inferredLanguage === 'greek') {
      const result = await fastGreekTranslation.getGreekText(normalizedBook, chapter, verse)
      if (result) {
        logger.info(`✅ Fallback fastGreekTranslation success for ${normalizedBook} ${chapter}:${verse}`)
        return {
          text: result.text,
          transliteration: result.transliteration,
          words: result.words,
        }
      }
    }

    const originalLangData = await bibleService.getOriginalLanguageData(`${normalizedBook} ${chapter}:${verse}`)

    if (!originalLangData || originalLangData.length === 0) {
      logger.warn(`No original language data found for ${normalizedBook} ${chapter}:${verse}`)
      return null
    }

    const text = originalLangData.map((word) => word.word || '').filter(Boolean).join(' ')
    const transliteration = originalLangData.map((word) => word.transliteration || '').filter(Boolean).join(' ')

    return {
      text,
      transliteration,
      words: originalLangData,
    }
  } catch (error) {
    if (error instanceof VerseOutOfRangeError) {
      throw error
    }
    if (error instanceof NoCriticalTextGreekError) {
      throw error
    }
    logger.error('Error fetching original text', error)
    return null
  }
}

async function tryAlternativeSource(
  bookCode: string, 
  chapter: string, 
  language: 'greek' | 'hebrew' | 'aramaic',
  verseStart: string,
  verseEnd: string
): Promise<{ text: string; transliteration: string } | null> {
  // Try STEP Bible API as fallback
  try {
    const bookNameMap: { [key: string]: string } = {
      'gen': 'Gen', 'exo': 'Exod', 'lev': 'Lev', 'num': 'Num', 'deu': 'Deut',
      'jhn': 'John', 'mat': 'Matt', 'mrk': 'Mark', 'luk': 'Luke',
      'rom': 'Rom', '1co': '1Cor', '2co': '2Cor', 'gal': 'Gal', 'eph': 'Eph',
      'php': 'Phil', 'col': 'Col', '1th': '1Thess', '2th': '2Thess',
      '1ti': '1Tim', '2ti': '2Tim', 'tit': 'Titus', 'phm': 'Phlm',
      'heb': 'Heb', 'jas': 'James', '1pe': '1Pet', '2pe': '2Pet',
      '1jn': '1John', '2jn': '2John', '3jn': '3John', 'jud': 'Jude', 'rev': 'Rev'
    }
    
    const stepBook = bookNameMap[bookCode] || bookCode
    const url = `https://www.stepbible.org/api/verse?ref=${stepBook}.${chapter}.${verseStart}&lang=eng`
    
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
    if (response.ok) {
      const data = await response.json()
      // Parse STEP Bible response format
      if (data.words && Array.isArray(data.words)) {
        const text = data.words.map((w: any) => w.text || w.original || '').join(' ')
        const transliteration = data.words.map((w: any) => w.transliteration || w.text || '').join(' ')
        return { text, transliteration }
      }
    }
  } catch (error) {
    logger.warn('STEP Bible fallback failed', error)
  }
  
  return null
}

function originalTextTokenCount(text: string): number {
  const trimmed = text.trim()
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).filter(Boolean).length
}

/**
 * Transliterate original language text to Latin alphabet
 * Uses specialized libraries for extreme precision in Greek and Hebrew
 * Saves results to Supabase when possible for future use
 */
function transliterateText(text: string, language: 'greek' | 'hebrew' | 'aramaic'): string {
  if (!text || text.trim().length === 0) {
    return text
  }

  try {
    switch (language) {
      case 'greek':
        // Use greek-transliteration for academic precision
        // Handles diacritics, accents, and proper Greek transliteration rules
        return greekTransliterate(text)
      
      case 'hebrew':
        // Use hebrew-transliteration for academic precision
        // Handles vowel points (niqqud) and proper Hebrew transliteration
        return hebrewTransliterate(text)
      
      case 'aramaic':
        // Aramaic uses similar alphabet to Hebrew
        // Use Hebrew transliteration as fallback since Aramaic is closely related
        // For more precision, could use specialized Aramaic library if available
        try {
          return hebrewTransliterate(text)
        } catch {
          // Fallback to general transliteration if Hebrew-specific fails
          return generalTransliterate(text)
        }
      
      default:
        // Fallback to general transliteration
        return generalTransliterate(text)
    }
  } catch (error: any) {
    logger.warn(`Transliteration failed for ${language}, using fallback:`, error.message)
    // Fallback to general transliteration library
    return generalTransliterate(text)
  }
}


async function generateAITranslation(
  originalText: { text: string; transliteration: string; words?: any[] },
  passage: string,
  sourceLanguage: 'greek' | 'hebrew' | 'aramaic',
  style: 'literal' | 'dynamic' | 'theological',
  context: any = {}
): Promise<{
  translatedText: string
  insights: string[]
  wordStudies: Array<{ word: string; definition: string }>
  rawContent?: string
  /** v2 contract fields, passed through untouched when the model declares them. */
  claims?: unknown
  schema?: string
  outputLanguage?: string
  /** Provenance of the prompt that produced this payload, stamped on write. */
  promptVersion: string
  promptFingerprint: string
}> {
  const deepseekApiKey = process.env.DEEPSEEK_API_KEY
  if (!deepseekApiKey) {
    throw new Error('DEEPSEEK_API_KEY not configured')
  }

  let promptWords: AivPromptWord[] = []
  let wordIntelligence: AivPromptWordIntelligence[] | undefined
  let promptContext: AivPromptContext = {}
  let fallbackLexical: AivFallbackLexicalEntry[] | undefined

  const hasWordData = Array.isArray(originalText.words) && originalText.words.length > 0

  if (hasWordData) {
    const wordContexts = originalText.words!.map((w: any, index: number) => {
      const semanticDomains = w.semanticDomains || w.semanticRange || []
      return {
        word: w.word || w.form || w.lemma || '',
        lemma: w.lemma || w.word || '',
        strongsNumber: w.strongsNumber || '',
        definition: w.definition || '',
        semanticDomains,
        partOfSpeech: w.partOfSpeech || w.parsing?.partOfSpeech || '',
        frequency: w.frequency || 0,
        position: w.position ?? w.word_index ?? index,
        contextWindow: w.contextWindow || w.context_window || undefined,
        bhsaClauseDomains: w.bhsaClauseDomains || w.bhsa_clause_domains || [],
        bhsaClauseRelations: w.bhsaClauseRelations || w.bhsa_clause_relations || [],
        bhsaPhraseFunctions: w.bhsaPhraseFunctions || w.bhsa_phrase_functions || [],
        originalLanguage: w.originalLanguage || sourceLanguage,
      }
    })

    // The lexicon section has always been driven by the occurrence words. Its
    // entries carry every field the old three blocks printed, once each.
    promptWords = wordContexts.map((word) => ({
      lemma: word.lemma,
      strongsNumber: word.strongsNumber,
      definition: word.definition,
      semanticDomains: word.semanticDomains,
      frequency: word.frequency,
      bhsaClauseDomains: word.bhsaClauseDomains,
      bhsaClauseRelations: word.bhsaClauseRelations,
      bhsaPhraseFunctions: word.bhsaPhraseFunctions,
      contextWindow: word.contextWindow,
    }))

    const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
    const book = match ? match[1] : ''
    const enhancedContext = await enhancedAIV.buildComprehensiveContext(
      passage,
      book,
      context.author || context.book || book,
      context.date
    )

    const collected = await enhancedAIV.collectEnhancedContext(
      wordContexts,
      enhancedContext,
      context
    )
    const intelligence = await contextAwareAIV.collectWordIntelligence(wordContexts, {
      ...context,
      author: context.author ?? enhancedContext.authorial?.author,
      date: context.date ?? enhancedContext.temporal?.writing_date,
      genre: context.genre ?? enhancedContext.literary?.genre,
    })

    // Pair each word with only the values that are genuinely its own: a stored
    // disambiguation (not a domain or a definition prefix, which the entry
    // already states) and a stored temporal/political meaning (not the base
    // definition fallback).
    wordIntelligence = wordContexts.map((_, index) => {
      const sense = intelligence.senses[index]
      const temporal = collected.temporalMeanings[index]
      return {
        sense: sense?.source === 'stored' ? sense.sense : null,
        temporal:
          temporal && temporal.source !== 'lexicon'
            ? {
                value: temporal.meaning,
                source: temporal.source,
                ...(temporal.period ? { period: temporal.period } : {}),
                ...(temporal.note ? { note: temporal.note } : {}),
              }
            : null,
      }
    })

    promptContext = {
      historical: collected.historical,
      authorial: collected.authorial,
      political: collected.political,
      culturalConcepts: collected.culturalConcepts,
      passage: collected.passage,
      semanticDomainsPresent: intelligence.semanticDomainsPresent,
      semanticEvolution: intelligence.semanticEvolution,
      grammaticalFeatures: intelligence.grammaticalFeatures,
    }
  } else if (sourceLanguage === 'greek') {
    // No occurrence words: fall back to the lexicon rows for this passage. This
    // is a different source from the verse's own tokens, so it keeps its own
    // section (it carries part of speech, which the occurrence path does not
    // print here) and cannot duplicate the lexicon section, which needs words.
    try {
      const originalLangData = await bibleService.getOriginalLanguageData(passage)
      if (originalLangData && originalLangData.length > 0) {
        const strongsNumbers = [...new Set(
          originalLangData
            .map(w => w.strongsNumber)
            .filter((s): s is string => !!s && s.startsWith('G'))
        )]

        if (strongsNumbers.length > 0) {
          const { createClient } = await import('@supabase/supabase-js')
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
          const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
          const supabase = createClient(supabaseUrl, supabaseKey)

          const { data: lexiconWords } = await supabase
            .from('greek_words')
            .select('strongs_number, lemma, definition, part_of_speech, semantic_domain, frequency')
            .in('strongs_number', strongsNumbers)

          if (lexiconWords && lexiconWords.length > 0) {
            fallbackLexical = lexiconWords.map((word: any) => ({
              lemma: word.lemma,
              strongsNumber: word.strongs_number,
              definition: word.definition,
              partOfSpeech: word.part_of_speech,
              semanticDomains: word.semantic_domain,
              frequency: word.frequency,
            }))
          }
        }
      }
    } catch (error) {
      logger.warn('Could not fetch lexical context for AIV translation', error)
    }
  }

  const rendered = buildAivPrompt({
    sourceLanguage,
    style,
    passage,
    originalText: originalText.text,
    transliteration: originalText.transliteration,
    words: promptWords,
    ...(wordIntelligence ? { wordIntelligence } : {}),
    context: { ...promptContext, ...(fallbackLexical ? { fallbackLexical } : {}) },
  })
  const prompt = rendered.prompt

  /**
   * One DeepSeek completion. Returns the reply with its `finish_reason`, which
   * the route used to discard: a reply cut off at the output limit is a
   * truncated answer, not a malformed one, and the two must not surface alike.
   */
  const requestCompletion = async (
    maxTokens: number,
  ): Promise<{ content: string; finishReason: string | null }> => {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${deepseekApiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are a biblical translation expert. Always respond with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: maxTokens,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      logger.error('DeepSeek API error', { status: response.status, error: errorText })
      throw new Error(`DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    const choice = data.choices?.[0]
    const content = choice?.message?.content

    if (!content) {
      throw new Error('No content from DeepSeek API')
    }

    return {
      content,
      finishReason: typeof choice?.finish_reason === 'string' ? choice.finish_reason : null,
    }
  }

  try {
    let completion = await requestCompletion(AIV_MAX_COMPLETION_TOKENS)

    if (completion.finishReason === 'length') {
      // The response stopped at the token cap. The tail is missing, so parsing
      // it as JSON reports a format error that is really truncation — the
      // measured Hebrew run's three failures were all exactly 2,000
      // completion tokens and all told the reader "Unable to parse AI JSON".
      // Retry this row once with a bigger budget. The global cap stays put:
      // raising it for every call would double the cost of short verses.
      logger.warn(
        `AIV completion truncated at ${AIV_MAX_COMPLETION_TOKENS} tokens for ${passage}; retrying once at ${AIV_TRUNCATION_RETRY_COMPLETION_TOKENS}`,
        { finishReason: completion.finishReason },
      )
      completion = await requestCompletion(AIV_TRUNCATION_RETRY_COMPLETION_TOKENS)
      if (completion.finishReason === 'length') {
        throw new AiResponseTruncatedError(AIV_TRUNCATION_RETRY_COMPLETION_TOKENS)
      }
    }

    const interpretation = interpretAiResponse(completion.content)

    if (!interpretation.translation || isPlaceholderVerseText(interpretation.translation)) {
      // Fail closed on the one field a reader sees as Scripture. The old
      // fallback substituted the cleaned whole response, which cached and
      // displayed a JSON echo or an English essay as a verse. There is no
      // partial answer to salvage: `insights` and `wordStudies` describe the
      // verse, they are not it, and synthesizing a translation from them would
      // be fabrication. Nothing is cached here, so a retry can succeed.
      logger.error(
        'DeepSeek response had no usable translation field; refusing to display or cache it',
        { message: interpretation.error?.message },
      )
      throw interpretation.error ?? new AiResponseFormatError()
    }

    const parsed = interpretation.parsed ?? {}
    const translationText = interpretation.translation
    const insights = Array.isArray(parsed.insights) ? parsed.insights : []
    const wordStudies = Array.isArray(parsed.wordStudies) ? parsed.wordStudies : []

    // The contract fields are passed through verbatim, including a malformed
    // `claims`. A missing `claims` key on a v2 payload must stay missing so the
    // verifier can fail closed; a non-array must stay non-array for the same
    // reason. Filtering here would silently repair the model's declaration.
    const schema = typeof parsed.schema === 'string' ? parsed.schema : undefined
    const outputLanguage =
      typeof parsed.outputLanguage === 'string' ? parsed.outputLanguage : undefined
    const hasClaims = Object.prototype.hasOwnProperty.call(parsed, 'claims')

    return {
      translatedText: translationText,
      insights,
      wordStudies,
      rawContent: completion.content,
      ...(schema ? { schema } : {}),
      ...(outputLanguage ? { outputLanguage } : {}),
      ...(hasClaims ? { claims: parsed.claims } : {}),
      promptVersion: rendered.version,
      promptFingerprint: rendered.fingerprint,
    }
  } catch (error) {
    // A contract failure is already logged where it is detected, and POST logs
    // it again with the response it returns; anything else is a real fault.
    if (!(error instanceof AiResponseFormatError)) {
      logger.error('Error generating AI translation', error)
    }
    throw error
  }
}

function inferLanguage(
  book: string,
  chapter: number,
  verse: number,
  requested: 'greek' | 'hebrew' | 'aramaic'
): 'greek' | 'hebrew' | 'aramaic' {
  if (requested) {
    return requested
  }

  if (bookHelpers.isGreekBook(book)) {
    return 'greek'
  }

  if (bookHelpers.isAramaicBook(book, chapter, verse)) {
    return 'aramaic'
  }

  if (bookHelpers.isHebrewBook(book)) {
    return 'hebrew'
  }

  return 'greek'
}

interface OccurrenceWords {
  words: any[]
  coverage: OccurrenceCoverage
  /**
   * How the English verse maps onto storage. `combined` means the words are a
   * join of more than one stored verse; `partial` means the stored verse also
   * contains text English prints in a neighbouring verse. Neither is a
   * one-to-one coordinate, and callers must not present it as one.
   */
  mapping?: { combined?: true; partial?: true }
}

function emptyOccurrenceWords(language: 'greek' | 'hebrew' | 'aramaic'): OccurrenceWords {
  return {
    words: [],
    coverage: assessOccurrenceCoverage({ language, positions: [] }),
  }
}

/**
 * Coverage for an English verse assembled from more than one stored verse.
 * Each stored verse is assessed on its own positions (they restart at 1), then
 * the totals are summed. Assessing the joined, renumbered sequence instead
 * would lose the Greek context-window floor: two short verses can total more
 * than either floor while one of them is still truncated.
 */
function combineVerseCoverage(coverages: ReadonlyArray<OccurrenceCoverage>): OccurrenceCoverage {
  if (coverages.length === 0) return assessOccurrenceCoverage({ language: 'greek', positions: [] })
  const incomplete = coverages.find((coverage) => !coverage.complete)
  const floors = coverages
    .map((coverage) => coverage.sourceTokenFloor)
    .filter((floor): floor is number => typeof floor === 'number')
  return {
    complete: !incomplete,
    stored: coverages.reduce((total, coverage) => total + coverage.stored, 0),
    lastPosition: coverages.reduce<number | null>(
      (highest, coverage) =>
        coverage.lastPosition === null
          ? highest
          : highest === null
            ? coverage.lastPosition
            : Math.max(highest, coverage.lastPosition),
      null,
    ),
    sourceTokenFloor: floors.length > 0 ? floors.reduce((total, floor) => total + floor, 0) : null,
    reason: incomplete?.reason ?? 'complete',
    backfilled: coverages.reduce((total, coverage) => total + coverage.backfilled, 0),
  }
}

/**
 * The Hebrew and Aramaic branches read the same row shape (the Aramaic table is
 * a derivative of the Hebrew one), so the selects live here instead of inside a
 * branch: the Aramaic merge has to query the Hebrew table with exactly the
 * columns the Hebrew branch maps.
 */
const HEBREW_OCCURRENCE_SELECT = `form, position, word_index, context_window,
           morphological_code,
           syntax_role,
           semantic_tags,
           bhsa_clause_domains,
           bhsa_clause_relations,
           bhsa_phrase_functions,
           bhsa_slot,
           bhsa_lexeme,
           bhsa_lexeme_cons,
           bhsa_sp,
           bhsa_pdp,
           bhsa_frequency,
           hebrew_words (
             lemma,
             transliteration,
             strongs_number,
             definition,
             part_of_speech,
             gender,
             grammatical_number,
             state,
             stem,
             conjugation,
             semantic_domain,
             frequency,
             cognates
           )`

const ARAMAIC_OCCURRENCE_SELECT = `form, word_index, context_window,
           verse_text,
           morphological_code,
           syntax_role,
           semantic_tags,
           significance_score,
           wlc_id,
           bhsa_clause_domains,
           bhsa_clause_relations,
           bhsa_phrase_functions,
           bhsa_slot,
           bhsa_lexeme,
           bhsa_lexeme_cons,
           bhsa_sp,
           bhsa_pdp,
           bhsa_frequency,
           aramaic_words (
             lemma,
             transliteration,
             strongs_number,
             definition,
             part_of_speech,
             frequency,
             semantic_domain,
             gender,
             grammatical_number,
             state,
             stem,
             conjugation,
             cognates
           )`

function hebrewOccurrenceWord(item: any, position: number) {
  return {
    form: item.form || item.hebrew_words?.lemma || '',
    lemma: item.hebrew_words?.lemma || '',
    strongsNumber: item.hebrew_words?.strongs_number || '',
    transliteration: item.hebrew_words?.transliteration || '',
    definition: item.hebrew_words?.definition || '',
    semanticDomains: item.hebrew_words?.semantic_domain || [],
    frequency: item.hebrew_words?.frequency || 0,
    partOfSpeech: item.hebrew_words?.part_of_speech || '',
    parsing: {
      partOfSpeech: item.hebrew_words?.part_of_speech || undefined,
      gender: item.hebrew_words?.gender || undefined,
      number: item.hebrew_words?.grammatical_number || undefined,
      state: item.hebrew_words?.state || undefined,
      stem: item.hebrew_words?.stem || undefined,
      mood: item.hebrew_words?.conjugation || undefined,
    },
    position,
    contextWindow: item.context_window || '',
    morphologicalCode: item.morphological_code || undefined,
    syntaxRole: item.syntax_role || undefined,
    semanticTags: item.semantic_tags || [],
    significanceScore: typeof item.significance_score === 'number' ? item.significance_score : undefined,
    verseText: item.verse_text || undefined,
    cognates: item.hebrew_words?.cognates || [],
    bhsaClauseDomains: item.bhsa_clause_domains || [],
    bhsaClauseRelations: item.bhsa_clause_relations || [],
    bhsaPhraseFunctions: item.bhsa_phrase_functions || [],
    bhsaSlot: typeof item.bhsa_slot === 'number' ? item.bhsa_slot : undefined,
    bhsaLexeme: item.bhsa_lexeme || undefined,
    bhsaLexemeConsonantal: item.bhsa_lexeme_cons || undefined,
    bhsaSp: item.bhsa_sp || undefined,
    bhsaPdp: item.bhsa_pdp || undefined,
    bhsaFrequency: typeof item.bhsa_frequency === 'number' ? item.bhsa_frequency : undefined,
  }
}

function aramaicOccurrenceWord(item: any, position: number) {
  return {
    form: item.form || item.aramaic_words?.lemma || '',
    lemma: item.aramaic_words?.lemma || '',
    strongsNumber: item.aramaic_words?.strongs_number || '',
    transliteration: item.aramaic_words?.transliteration || '',
    definition: item.aramaic_words?.definition || '',
    semanticDomains: item.aramaic_words?.semantic_domain || [],
    frequency: item.aramaic_words?.frequency || 0,
    partOfSpeech: item.aramaic_words?.part_of_speech || '',
    position,
    contextWindow: item.context_window || '',
    morphologicalCode: item.morphological_code || undefined,
    syntaxRole: item.syntax_role || undefined,
    semanticTags: item.semantic_tags || [],
    significanceScore: typeof item.significance_score === 'number' ? item.significance_score : undefined,
    verseText: item.verse_text || undefined,
    cognates: item.aramaic_words?.cognates || [],
    wlcId: item.wlc_id || undefined,
    bhsaClauseDomains: item.bhsa_clause_domains || [],
    bhsaClauseRelations: item.bhsa_clause_relations || [],
    bhsaPhraseFunctions: item.bhsa_phrase_functions || [],
    bhsaSlot: typeof item.bhsa_slot === 'number' ? item.bhsa_slot : undefined,
    bhsaLexeme: item.bhsa_lexeme || undefined,
    bhsaLexemeConsonantal: item.bhsa_lexeme_cons || undefined,
    bhsaSp: item.bhsa_sp || undefined,
    bhsaPdp: item.bhsa_pdp || undefined,
    bhsaFrequency: typeof item.bhsa_frequency === 'number' ? item.bhsa_frequency : undefined,
    parsing: {
      partOfSpeech: item.aramaic_words?.part_of_speech || undefined,
      gender: item.aramaic_words?.gender || undefined,
      number: item.aramaic_words?.grammatical_number || undefined,
      state: item.aramaic_words?.state || undefined,
      stem: item.aramaic_words?.stem || undefined,
      mood: item.aramaic_words?.conjugation || undefined,
    },
  }
}

async function fetchWordsFromSupabase(
  book: string,
  chapter: number,
  verse: number,
  language: 'greek' | 'hebrew' | 'aramaic'
): Promise<OccurrenceWords> {
  const variants = bookHelpers.getAllPossibleBookNames(book)
  const canonicalBook = canonicalizeBookName(book)

  // Every occurrence table is keyed by the numbering its corpus was imported
  // with: `hebrew_occurrences` and `aramaic_occurrences` keep Leningrad/MT
  // numbering, and `greek_occurrences` keeps TAGNT's primary NRSV numbering,
  // which differs from WEB/KJV in 38 chapters. All three therefore map the
  // caller's English coordinate through `storedOccurrenceCoordinates`; the
  // route-side and verifier-side maps must agree, exactly as they do for
  // Hebrew (`lib/verification/oracle.ts`).
  //
  // Only rows cross this boundary, never the stored coordinate: the caller's
  // chapter/verse travel in the request's own `passage`, and `position` /
  // `word_index` stay in stored order because they index the tokens — moving
  // them into English numbering would detach a word from its place in the
  // verse. Nothing here builds a human-facing reference, so there is no
  // reference string to convert back.
  const stored = storedOccurrenceCoordinates(canonicalBook, chapter, verse, language)
  if (stored.unresolved) {
    // The English verse has no stored verse to look up. Querying the coordinate
    // would return the following verse, so return no words and let the caller
    // proceed without an original-language gloss.
    logger.warn(
      `No ${language} verse exists for ${book} ${chapter}:${verse}; skipping occurrence lookup`,
    )
    return emptyOccurrenceWords(language)
  }

  for (const variant of variants) {
    if (language === 'greek') {
      // An English verse can print more than one stored Greek verse (3 John
      // 1:14 is stored 1:14 + 1:15; Revelation 13:1 is stored 12:18 + 13:1).
      // Reading only the first coordinate dropped the second half, so fetch
      // every stored verse the English verse prints and join them in stored
      // order.
      const coordinates = storedOccurrenceVerses(canonicalBook, chapter, verse, language)
      const parts: Array<{ rows: any[]; coverage: OccurrenceCoverage }> = []
      let missing = false
      for (const coordinate of coordinates) {
        const runGreekQuery = () => {
          const request = supabase
            .from('greek_occurrences')
            .select(
              `strongs_number, form, verse_text, position, context_window,
               syntax_role,
               semantic_tags,
               greek_words (
                 lemma,
                 transliteration,
                 strongs_number,
                 definition,
                 part_of_speech,
                 semantic_domain,
                 frequency
               )`
            )
            .eq('book', variant)
            .eq('chapter', coordinate.chapter)
            .eq('verse', coordinate.verse)
          // AIV translates the critical text. A verse the critical text omits
          // has TR rows only; reading them here would translate the Textus
          // Receptus as if it were NA. The route refuses such a verse before
          // generation (getGreekTextAvailability); this keeps the word query
          // from ever returning the wrong tradition if that probe failed.
          //
          // On a database without the TR migration there is no `text_base`
          // column and every row is pre-migration `na`, so the filter is
          // dropped rather than failing the read.
          return (greekTextBaseColumnMissing ? request : request.eq('text_base', 'na'))
            .order('position', { ascending: true })
        }

        let { data, error } = await runGreekQuery()
        if (error && !greekTextBaseColumnMissing && isMissingTextBaseColumn(error)) {
          greekTextBaseColumnMissing = true
          ;({ data, error } = await runGreekQuery())
        }

        if (error) {
          logger.warn(`Supabase Greek query error for book="${variant}": ${error.message}`)
          missing = true
          break
        }
        if (!data || data.length === 0) {
          missing = true
          break
        }
        // Coverage is judged on each stored verse's raw rows: the mapping below
        // fills a missing position with the array index, which would hide a
        // hole, and positions restart at 1 in every stored verse.
        parts.push({
          rows: data,
          coverage: assessOccurrenceCoverage({
            language: 'greek',
            positions: data.map((item: any) => item.position),
            contextWindows: data.map((item: any) => item.context_window),
          }),
        })
      }
      if (missing || parts.length === 0) continue

      if (coordinates.length > 1) {
        logger.info(
          `ℹ️ Greek ${book} ${chapter}:${verse}: joining ${coordinates.length} stored verses ` +
            `(${coordinates.map((item) => `${item.chapter}:${item.verse}`).join(' + ')})`,
        )
      }
      if (stored.partial) {
        // The stored verse contains this English verse plus text English prints
        // next door. Keeping the neighbour is honest (no text is lost), but the
        // read is not one-to-one and must not be described as such.
        logger.info(
          `ℹ️ Greek ${book} ${chapter}:${verse}: stored ${stored.chapter}:${stored.verse} ` +
            `also contains text English prints in an adjacent verse (partial overlap)`,
        )
      }

      let offset = 0
      const words = parts.flatMap(({ rows }) => {
        const mapped = rows.map((item: any, index: number) => {
          const localPosition = typeof item.position === 'number' ? item.position : index + 1
          return {
            form: item.form || item.verse_text || '',
            lemma: item.greek_words?.lemma || '',
            strongsNumber: item.strongs_number || item.greek_words?.strongs_number || '',
            transliteration: item.greek_words?.transliteration || '',
            definition: item.greek_words?.definition || '',
            semanticDomains: item.greek_words?.semantic_domain || [],
            frequency: item.greek_words?.frequency || 0,
            partOfSpeech: item.greek_words?.part_of_speech || '',
            parsing: {
              partOfSpeech: item.greek_words?.part_of_speech || undefined,
            },
            // A joined verse numbers its words continuously so a position is
            // unique and still indexes the joined sequence.
            position: offset + localPosition,
            contextWindow: item.context_window || '',
            syntaxRole: item.syntax_role || undefined,
            semanticTags: item.semantic_tags || [],
          }
        })
        offset += rows.length
        return mapped
      })
      return {
        words,
        coverage: combineVerseCoverage(parts.map((part) => part.coverage)),
        ...(stored.combined || stored.partial
          ? { mapping: { ...(stored.combined ? { combined: true as const } : {}), ...(stored.partial ? { partial: true as const } : {}) } }
          : {}),
      }
    } else if (language === 'hebrew') {
      const { data, error } = await supabase
        .from('hebrew_occurrences')
        .select(HEBREW_OCCURRENCE_SELECT)
        .eq('book', variant)
        .eq('chapter', stored.chapter)
        .eq('verse', stored.verse)
        // Legacy phase-1 rows are unpositioned duplicates of a real word. They
        // are excluded so the prompt never contains the same word twice;
        // word_index is also the only reliable order here (position is null on
        // the imported rows).
        .not('word_index', 'is', null)
        .order('word_index', { ascending: true })

      if (error) {
        logger.warn(`Supabase Hebrew query error for book="${variant}": ${error.message}`)
        continue
      }

      if (data && data.length > 0) {
        const coverage = assessOccurrenceCoverage({
          language: 'hebrew',
          positions: data.map((item: any) => item.word_index),
        })
        const words = data.map((item: any, index: number) =>
          hebrewOccurrenceWord(item, item.word_index ?? item.position ?? index),
        )
        return { words, coverage }
      }
    } else if (language === 'aramaic') {
      // `aramaic_occurrences` is a partial derivative of `hebrew_occurrences`:
      // 525 of the 4,830 words in the 268 Aramaic verses exist only in the
      // Hebrew table, and a verse can legitimately open in Hebrew and switch to
      // Aramaic mid-verse (Daniel 2:4 stores only positions 5..12). Reading one
      // table therefore 404'd 194 of the 268 Aramaic verses. The verse is
      // assembled from the union, and coverage is assessed on that union; the
      // Aramaic row still wins wherever it exists because it carries the
      // Aramaic lexicon links.
      const [aramaicResult, hebrewResult] = await Promise.all([
        supabase
          .from('aramaic_occurrences')
          .select(ARAMAIC_OCCURRENCE_SELECT)
          .eq('book', variant)
          .eq('chapter', stored.chapter)
          .eq('verse', stored.verse)
          // Legacy rows with no `word_index` come from a coarser tokenisation
          // and overlap words a positioned row already carries. They cannot be
          // merged by position, and ordering them by array index would both
          // fabricate a sequence and duplicate text in the prompt.
          .not('word_index', 'is', null)
          .order('word_index', { ascending: true }),
        supabase
          .from('hebrew_occurrences')
          .select(HEBREW_OCCURRENCE_SELECT)
          .eq('book', variant)
          .eq('chapter', stored.chapter)
          .eq('verse', stored.verse)
          .not('word_index', 'is', null)
          .order('word_index', { ascending: true }),
      ])

      if (aramaicResult.error) {
        logger.warn(`Supabase Aramaic query error for book="${variant}": ${aramaicResult.error.message}`)
      }
      if (hebrewResult.error) {
        logger.warn(
          `Supabase Hebrew backfill query error for book="${variant}": ${hebrewResult.error.message}`,
        )
      }

      const merged = mergeOccurrenceRows<any>(
        aramaicResult.error ? [] : aramaicResult.data ?? [],
        hebrewResult.error ? [] : hebrewResult.data ?? [],
      )

      if (merged.length > 0) {
        const backfilled = merged.filter((entry) => entry.origin === 'backfill').length
        if (backfilled > 0) {
          logger.info(
            `ℹ️ Aramaic ${book} ${stored.chapter}:${stored.verse}: ` +
              `${merged.length - backfilled} words from aramaic_occurrences, ` +
              `${backfilled} restored from hebrew_occurrences`,
          )
        }
        const coverage = assessOccurrenceCoverage({
          language: 'aramaic',
          positions: merged.map((entry) => entry.position),
          backfilled,
        })
        const words = merged.map((entry) => ({
          ...(entry.origin === 'primary'
            ? aramaicOccurrenceWord(entry.row, entry.position)
            : hebrewOccurrenceWord(entry.row, entry.position)),
          // A restored word's lexicon links are H-numbered `hebrew_words`
          // entries. Keep that visible instead of passing the row off as an
          // `aramaic_occurrences` row.
          occurrenceSource:
            entry.origin === 'primary' ? 'aramaic_occurrences' : 'hebrew_occurrences',
        }))
        return { words, coverage }
      }
    }
  }

  // No rows is not an error. After the conversion above it means the verse sits
  // outside the occurrence corpus (a coverage gap, for example Daniel, which
  // `lib/bible/hebrew-versification.ts` does not map yet), and the caller must
  // fail open to its other sources rather than 404. Only a verse
  // that exceeds the length of the ENGLISH chapter the reader asked for is out
  // of range. The old check compared against the stored Hebrew chapter's last
  // verse, so English Joel 2:28 was rejected against Hebrew Joel 2:27 even
  // though English Joel 2 runs to verse 32.
  const violation = englishVerseRangeViolation(canonicalBook, chapter, verse)
  if (violation) {
    throw new VerseOutOfRangeError(canonicalBook, chapter, verse, violation.maxVerse)
  }

  return emptyOccurrenceWords(language)
}

async function fetchLexiconOnly(
  book: string,
  chapter: number,
  verse: number,
  language: 'greek' | 'hebrew' | 'aramaic'
): Promise<{ text: string; transliteration: string; words: any[] } | null> {
  if (language === 'greek') {
    const result = await fastGreekTranslation.getGreekTextLexiconOnly(book, chapter, verse)
    if (result && Array.isArray(result.words) && result.words.length > 0) {
      const words = result.words.map((word, index) => ({
        form: word.form,
        lemma: word.lemma,
        strongsNumber: word.strongsNumber,
        transliteration: word.transliteration,
        definition: word.definition,
        semanticDomains: word.semanticDomains || word.semanticDomain || [],
        frequency: word.frequency || 0,
        partOfSpeech: word.partOfSpeech || '',
        position: word.position ?? index,
        contextWindow: (word as any).contextWindow || '',
      }))

      return {
        text: result.text,
        transliteration: result.transliteration,
        words,
      }
    }

    return null
  }

  logger.warn(`Lexicon-only mode is currently implemented for Greek passages. Requested language: ${language}`)
  return null
}

async function getCachedTranslation(
  reference: string,
  sourceLanguage: string,
  uiLanguage: string,
  translationStyle: string,
  generationMode: TranslationMode
): Promise<CachedTranslationRow | null> {
  const { data, error } = await supabase
    .from('cached_translations')
    .select('*')
    .eq('reference', reference)
    .eq('source_language', sourceLanguage)
    .eq('ui_language', uiLanguage)
    .eq('translation_style', translationStyle)
    .eq('generation_mode', generationMode)
    .limit(1)
    .maybeSingle()

  if (error) {
    logger.warn('Cached translation lookup failed', error)
    return null
  }

  return data ?? null
}

async function touchCachedTranslation(
  row: CachedTranslationRow,
  metadata?: OriginalTextDerivation,
): Promise<void> {
  const storedMetadata =
    row.metadata && typeof row.metadata === 'object' ? (row.metadata as Record<string, unknown>) : {}
  const writer = cachedTranslationsWriter('the cache-hit usage update')
  if (!writer) return
  const { error } = await writer
    .from('cached_translations')
    .update({
      usage_count: (row.usage_count ?? 0) + 1,
      last_accessed: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      // Carried here so an audited row whose text was already correct needs no
      // second UPDATE just to record the derivation marker.
      ...(metadata ? { metadata: { ...storedMetadata, originalTextDerivation: metadata } } : {}),
    })
    .eq('id', row.id)

  if (error) {
    logger.warn('Failed to update cached translation usage', error)
  }
}

interface SaveCachedTranslationInput {
  reference: string
  sourceLanguage: string
  uiLanguage: string
  translationStyle: string
  generationMode: TranslationMode
  /** Existing usage count when a regeneration overwrites the same key. */
  usageCount?: number
  originalText: string
  transliteration: string
  translation: string
  insights: any[]
  wordStudies: any[]
  confidence?: number
  confidenceBreakdown?: any
  metadata?: Record<string, any>
}

async function saveCachedTranslation(input: SaveCachedTranslationInput): Promise<void> {
  const now = new Date().toISOString()
  const writer = cachedTranslationsWriter('a generated translation')
  if (!writer) return

  // Read the row's current metadata immediately before the write and merge the
  // generated keys over it. This is what makes the merge visible in the
  // payload (and testable); it is NOT what makes the write safe.
  //
  // The defect this replaces was `metadata: input.metadata ?? {}` on the
  // upsert: it replaced the whole column with the six keys the generation path
  // owns, so regenerating a row destroyed `unservable` (the quarantine flag
  // `isUnservableRow` reads before it serves a row), `citationsRemoved`, the
  // `envelope_salvage`/`machineGenerated` stamps and every future key.
  //
  // Concurrency: the read above is not a lock, so the atomicity lives in
  // `public.save_cached_translation`, whose `ON CONFLICT DO UPDATE` computes
  // `cached_translations.metadata || excluded.metadata` in the same statement
  // that writes the row. Postgres evaluates that against the row version the
  // statement locks, so a verifier UPDATE that commits between this read and
  // this write is included in the merge, not overwritten. A plain
  // read-modify-write upsert in Node would be a lost-update race; that is why
  // the write is an RPC and the merged object is only a second copy of the
  // same rule, not the rule itself.
  //
  // Rule, deliberately not a whitelist: generated keys win, every other key is
  // kept. A new `sourceTextHash` must never be the stale stored one, and a key
  // this file has never heard of must survive.
  const existing = await writer
    .from('cached_translations')
    .select('metadata')
    .eq('reference', input.reference)
    .eq('source_language', input.sourceLanguage)
    .eq('ui_language', input.uiLanguage)
    .eq('translation_style', input.translationStyle)
    .eq('generation_mode', input.generationMode)
    .limit(1)
    .maybeSingle()
  if (existing.error) {
    // Not fatal: the database merge protects the row even when this read fails.
    logger.warn(
      'Could not read the existing cache metadata before a write; save_cached_translation still merges it',
      existing.error,
    )
  }
  const storedMetadata = asRecord((existing.data as { metadata?: unknown } | null)?.metadata)
  const metadata = mergeCacheMetadata(storedMetadata, input.metadata)
  // `needsRegeneration` is written by the read path when it corrects
  // `original_text` under an unchanged translation. This write is the
  // regeneration that note asked for, so clear it. An explicit `false` is
  // required: the database merge keeps every key the payload omits, so leaving
  // it out would leave the stale `true` in place.
  if (storedMetadata.needsRegeneration === true) metadata.needsRegeneration = false

  const payload = {
    reference: input.reference,
    source_language: input.sourceLanguage,
    ui_language: input.uiLanguage,
    translation_style: input.translationStyle,
    generation_mode: input.generationMode,
    original_text: input.originalText,
    transliteration: input.transliteration,
    translation: input.translation,
    insights: input.insights ?? [],
    word_studies: input.wordStudies ?? [],
    confidence: typeof input.confidence === 'number' ? input.confidence : null,
    confidence_breakdown: input.confidenceBreakdown ?? null,
    metadata,
    usage_count: input.usageCount ?? 1,
    last_accessed: now,
    updated_at: now,
  }

  const { error } = await writer.rpc('save_cached_translation', { payload })

  if (error) {
    // PGRST202/42883 means the migration is not in this database (or the
    // PostgREST schema cache predates it). Fall back to the old upsert with
    // the merged payload: the keys are still preserved against a stale read,
    // only the in-statement protection against a concurrent writer is lost.
    logger.error(
      'Atomic cached-translation write failed; falling back to a plain upsert with merged metadata',
      error,
    )
    const fallback = await writer.from('cached_translations').upsert(payload, {
      onConflict: 'reference,source_language,ui_language,translation_style,generation_mode',
    })
    if (fallback.error) {
      logger.warn('Failed to save cached translation', fallback.error)
    }
  }
}

function extractJsonLike(value: string) {
  const start = value.indexOf('{')
  const end = value.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null
  const candidate = value.slice(start, end + 1)
  try {
    return JSON.parse(candidate)
  } catch {
    try {
      const normalized = candidate
        .replace(/(['\s])([A-Za-z0-9_]+)['\s]*:/g, '"$2":')
        .replace(/'/g, '"')
      return JSON.parse(normalized)
    } catch {
      return null
    }
  }
}

function attemptParseJson(value: unknown) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      return JSON.parse(trimmed)
    } catch {
      const loose = extractJsonLike(trimmed)
      return loose ?? value
    }
  }
  const loose = extractJsonLike(trimmed)
  return loose ?? value
}

function normalizeTranslationPayload(payload: any) {
  let data = payload

  const parsed = attemptParseJson(data)
  if (parsed && typeof parsed === 'object') {
    data = { ...data, ...parsed }
  }

  if (typeof data.translation === 'string') {
    const parsedTranslation = attemptParseJson(data.translation)
    if (parsedTranslation && typeof parsedTranslation === 'object') {
      data = { ...data, ...parsedTranslation }
    }
  }

  if (data.translation && typeof data.translation === 'object') {
    data.translation = data.translation.translation ?? data.translation.text ?? ''
  }

  const translation = typeof data.translation === 'string' ? data.translation : typeof data.text === 'string' ? data.text : ''
  const insights = Array.isArray(data.insights) ? data.insights : undefined
  const wordStudies = Array.isArray(data.wordStudies) ? data.wordStudies : undefined
  const schema = typeof data.schema === 'string' ? data.schema : undefined
  const outputLanguage = typeof data.outputLanguage === 'string' ? data.outputLanguage : undefined
  const hasClaims = !!data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'claims')

  // The model's own `confidence` field is deliberately dropped: it is a
  // self-report with no calibration, and the verification ledger is the only
  // reader-facing statement about what was checked. The contract fields are
  // NOT dropped: the verifier fails closed on a broken one, which it cannot do
  // if normalization repairs the declaration on the way in.
  return {
    translation,
    insights,
    wordStudies,
    ...(schema ? { schema } : {}),
    ...(outputLanguage ? { outputLanguage } : {}),
    ...(hasClaims ? { claims: data.claims } : {}),
  }
}

