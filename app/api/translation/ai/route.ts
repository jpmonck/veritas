import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'
import { BibleDataService, VerseOutOfRangeError } from '@/lib/services/bible-data-service'
import { fastGreekTranslation } from '@/lib/services/fast-greek-translation'
import { contextAwareAIV } from '@/lib/services/context-aware-aiv'
import { enhancedAIV, type TranslationContext } from '@/lib/services/enhanced-aiv-service'
import { transliterate as generalTransliterate } from 'transliteration'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'
import { createClient } from '@supabase/supabase-js'
import * as bookHelpers from '@/utils/book-helpers'
import { verseLanguage, withStudyLanguage, type StudyLanguage } from '@/lib/bible/verse-language'
import { ensureHotPassagesWarm } from '@/lib/services/hot-passages-manager'
import {
  AiResponseFormatError,
  interpretAiResponse,
} from '@/lib/services/ai-response-interpretation'
import {
  englishVerseRangeViolation,
  storedOccurrenceCoordinates,
} from '@/lib/bible/occurrence-coordinates'
import {
  createSupabaseOracle,
  reportIsCurrent,
  tokensFromRouteWords,
  verifyAivTranslation,
  type NormalizedAivPayload,
  type Oracle,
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

const HOT_PASSAGE_WARM_HEADER = 'x-hot-passage-warm'
const HOT_PASSAGE_WARM_INTERVAL_MS = 15 * 60 * 1000
const warmState = globalThis as typeof globalThis & { __lastHotPassageWarm?: number }

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for AIV translation route.')
}

const supabase = createClient(supabaseUrl, supabaseKey)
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
  return !!metadata && typeof metadata === 'object' && metadata.fallback === true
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

function detectUiLanguage(request: NextRequest, preferred?: string): string {
  if (preferred && typeof preferred === 'string' && preferred.trim().length > 0) {
    return preferred.trim().split('-')[0].toLowerCase()
  }
  const acceptLanguage = request.headers.get('accept-language') || ''
  if (!acceptLanguage) {
    return 'en'
  }
  const primaryLocale = acceptLanguage.split(',')[0]?.trim()
  if (!primaryLocale) {
    return 'en'
  }
  const baseLang = primaryLocale.split(';')[0]?.split('-')[0]
  return baseLang ? baseLang.toLowerCase() : 'en'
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
}

/**
 * The verse under study is the authority for its own claims. Prefer the oracle
 * because the route's Greek word rows do not select `morphological_code`
 * (`route.ts:837-856`), which would make every Greek morphology check
 * unresolved. Fall back to the route's words when the oracle is unavailable, so
 * a Supabase hiccup degrades to fewer checks rather than a failed request.
 */
async function loadVerificationEvidence(
  reference: string,
  language: StudyLanguage,
  words: unknown[] | undefined,
): Promise<VerificationEvidence> {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (verificationOracle && match) {
    const [, book, chapterText, verseText] = match
    const chapter = parseInt(chapterText, 10)
    const verseNumber = parseInt(verseText, 10)
    try {
      const evidence = await verificationOracle.verse(book, chapter, verseNumber, language)
      if (evidence) {
        return {
          oracle: verificationOracle,
          tokens: evidence.tokens,
          chapterLastVerse: await verificationOracle.chapterLastVerse(book, chapter, language),
        }
      }
      logger.warn(`AIV verifier found no occurrence rows for ${reference} (${language})`)
    } catch (error) {
      logger.warn(`AIV verifier oracle lookup failed for ${reference}; falling back to route words`, error)
    }
  }
  return { oracle: null, tokens: tokensFromRouteWords(words ?? []), chapterLastVerse: null }
}

function logVerification(reference: string, origin: 'generated' | 'cache', report: VerificationReport): void {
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
      `${report.stripped.length} stripped, ${report.annotations.length} annotated (${counts})`,
  )
  // Never drop a claim silently: the removed text and the oracle's evidence are
  // logged so a later reader can distinguish "the model did not say it" from
  // "the verifier deleted it" (design §3.5).
  for (const record of report.stripped) {
    logger.warn(
      `AIV verifier stripped ${record.class} at ${record.field} (${record.claimId}): ${record.reason} — ${record.evidence}`,
      { removed: record.removed },
    )
  }
  for (const record of report.annotations) {
    logger.info(`AIV verifier annotated ${record.class} at ${record.field} (${record.claimId}): ${record.note}`)
  }
  for (const warning of report.warnings) logger.warn(`AIV verifier warning for ${reference}: ${warning}`)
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
}): Promise<VerifiedAivPayload> {
  if (input.origin === 'cache' && reportIsCurrent(input.storedReport)) {
    return { payload: input.payload, report: input.storedReport, blocked: !!input.storedReport.blocked }
  }
  try {
    const evidence = await loadVerificationEvidence(input.reference, input.language, input.words)
    const outcome = await verifyAivTranslation({
      payload: input.payload,
      reference: input.reference,
      language: input.language,
      tokens: evidence.tokens,
      chapterLastVerse: evidence.chapterLastVerse,
      oracle: evidence.oracle,
      origin: input.origin,
    })
    logVerification(input.reference, input.origin, outcome.report)
    return {
      payload: outcome.payload,
      report: outcome.report,
      blocked: !!outcome.report.blocked,
    }
  } catch (error) {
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

async function persistVerifiedCache(
  row: CachedTranslationRow,
  payload: NormalizedAivPayload,
  report: VerificationReport,
  language: StudyLanguage,
): Promise<void> {
  const metadata = {
    ...(row.metadata && typeof row.metadata === 'object' ? row.metadata : {}),
    verification: report,
  }
  const { error } = await supabase
    .from('cached_translations')
    .update({
      translation: payload.translation,
      insights: payload.insights ?? [],
      word_studies: withStudyLanguage(payload.wordStudies ?? [], language),
      metadata,
      updated_at: new Date().toISOString(),
    })
    .eq('id', row.id)
  if (error) logger.warn('Failed to persist verified cache payload', error)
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

    const cachedRow = await getCachedTranslation(
      canonicalReference,
      sourceLanguage,
      uiLanguage,
      translationStyle,
      mode
    )

    if (cachedRow && isStoredFallbackRow(cachedRow)) {
      logger.warn(
        `Ignoring cached translation for ${canonicalReference}: it was stored from an unparseable model response and is not Scripture`,
      )
    }

    if (cachedRow && !isStoredFallbackRow(cachedRow)) {
      const normalized = normalizeTranslationPayload({
        translation: cachedRow.translation,
        insights: cachedRow.insights,
        wordStudies: cachedRow.word_studies,
        confidence: cachedRow.confidence,
      })

      // Pre-display on the cached path: `cached_translations` is served before
      // any generation, and the seven hot passages are pre-warmed, so checking
      // only fresh generations would miss most reads (design §1.2).
      const verified = await verifyAivPayload({
        payload: normalized,
        reference: canonicalReference,
        language: studyLanguage,
        storedReport: cachedRow.metadata?.verification,
        origin: 'cache',
      })
      if (verified.blocked) return verificationBlockedResponse(canonicalReference, verified.report!)
      if (verified.report && verified.report !== cachedRow.metadata?.verification) {
        // First read of a row written before this feature, or a row written by
        // an older verifier: store the sanitized payload and the report so the
        // next reader reuses it.
        await persistVerifiedCache(cachedRow, verified.payload, verified.report, studyLanguage)
      }

      logger.info(`⚡ Serving cached translation for ${canonicalReference} (${sourceLanguage} → ${uiLanguage})`)
      await touchCachedTranslation(cachedRow)
      return NextResponse.json({
        success: true,
        passage,
        translation: verified.payload.translation,
        originalText: cachedRow.original_text ?? '',
        transliteration: cachedRow.transliteration ?? '',
        insights: verified.payload.insights ?? [],
        // Cached rows written before this field existed get tagged on the way
        // out, so the fix applies to the whole cache without a migration.
        wordStudies: withStudyLanguage(
          verified.payload.wordStudies ?? cachedRow.word_studies ?? [],
          studyLanguage,
        ),
        confidence: verified.payload.confidence ?? cachedRow.confidence ?? null,
        confidenceBreakdown: cachedRow.confidence_breakdown ?? null,
        cached: true,
      })
    }

    // Get original language text using FAST service (uses our lexicon directly)
    let originalText
    try {
      originalText = await fetchOriginalText(passage, sourceLanguage, mode)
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
      throw error
    }

    if (!originalText || !originalText.text) {
      logger.warn(`No original language data found for ${passage} (${sourceLanguage})`)
      
      // Return error response - AIV requires original language, no English fallback
      return NextResponse.json({
        success: false,
        error: 'Original language text not available',
        message: `No original language data could be found for ${passage}. The AIV (AI Version) translation requires original language text (Greek/Hebrew/Aramaic) to function. Please try a different passage or use a traditional translation.`
      }, { status: 404 })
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
        
        const genreMap: Record<string, TranslationGenre> = {
          'matthew': 'gospel', 'mark': 'gospel', 'luke': 'gospel', 'john': 'gospel',
          'acts': 'narrative', 'revelation': 'apocalypse',
        }
        
        translationContext = {
          book: book,
          author: authorMap[bookLower] || 'Unknown',
          genre: genreMap[bookLower] ?? 'epistle',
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

    // Calculate confidence score (reuse context if available)
    let confidenceScore = aiTranslation.confidence
    let confidenceBreakdown: any = undefined
    
    if (originalText.words && Array.isArray(originalText.words)) {
      const wordContexts = originalText.words.map((w: any, index: number) => ({
        word: w.form || w.word || w.lemma,
        lemma: w.lemma,
        strongsNumber: w.strongsNumber,
        definition: w.definition,
        semanticDomains: w.semanticDomains || w.semanticDomain || w.semanticRange || [],
        partOfSpeech: w.partOfSpeech || w.parsing?.partOfSpeech || '',
        frequency: w.frequency || 0,
        position: w.position ?? w.word_index ?? index,
      }))

      // `calculateConfidence` consumes the structured temporal/authorial/political
      // shape, not the flat request context, so derive it from the service. The
      // previous `{ ...flatContext, ...enhancedContext }` spread produced an
      // object that was not a valid TranslationContext (a string `audience` was
      // grafted next to the structured one) and only type-checked by accident.
      const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
      const book = match ? match[1] : ''
      const mergedContext: TranslationContext = await enhancedAIV.buildComprehensiveContext(
        passage,
        book,
        translationContext.author || translationContext.book || book,
        translationContext.date
      )

      const confidence = await enhancedAIV.calculateConfidence(
        aiTranslation.translatedText,
        wordContexts,
        mergedContext
      )

      confidenceScore = confidence.overall
      confidenceBreakdown = {
        factors: confidence.factors,
        breakdown: confidence.breakdown,
      }
    }

    const normalizedPayload = normalizeTranslationPayload({
      translation: aiTranslation.translatedText,
      insights: aiTranslation.insights,
      wordStudies: aiTranslation.wordStudies,
      confidence: confidenceScore,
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
    })
    if (verified.blocked) return verificationBlockedResponse(canonicalReference, verified.report!)

    // Persist the language with the study so the cache carries the same
    // contract the client now relies on.
    const wordStudies = withStudyLanguage(
      (verified.payload.wordStudies as any[] | undefined) ?? aiTranslation.wordStudies ?? [],
      studyLanguage
    )
    const confidence = verified.payload.confidence ?? (typeof confidenceScore === 'number' && Math.abs(confidenceScore - 0.7) >= 0.05 ? confidenceScore : undefined)

    try {
      await saveCachedTranslation({
        reference: canonicalReference,
        sourceLanguage,
        uiLanguage,
        translationStyle,
        generationMode: mode,
        originalText: originalText.text,
        transliteration: originalText.transliteration,
        translation: verified.payload.translation,
        insights: (verified.payload.insights as any[] | undefined) ?? aiTranslation.insights ?? [],
        wordStudies,
        confidence,
        confidenceBreakdown,
        metadata: {
          // A fallback row is no longer writable: an unparseable response now
          // fails closed before this point. The key stays so rows written
          // before that change keep the same shape (and can be recognised by
          // `isStoredFallbackRow`), and the admin cache table keeps its column.
          fallback: false,
          model: 'deepseek-chat',
          verification: verified.report,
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
      insights: verified.payload.insights ?? aiTranslation.insights ?? [],
      wordStudies,
      confidence,
      confidenceBreakdown: confidenceBreakdown,
      cached: false,
    })
  } catch (error) {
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

async function fetchOriginalText(
  passage: string,
  requestedLanguage: 'greek' | 'hebrew' | 'aramaic',
  mode: 'auto' | 'lexicon'
) {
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

    if (wordsFromDb.length > 0) {
      logger.info(
        `✅ Found ${wordsFromDb.length} ${inferredLanguage} occurrences for ${normalizedBook} ${chapter}:${verse}`
      )

      const text = wordsFromDb.map((word) => word.form || word.word || '').filter(Boolean).join(' ')
      const transliteration = wordsFromDb
        .map((word) => word.transliteration || '')
        .filter(Boolean)
        .join(' ')

      return {
        text,
        transliteration,
        words: wordsFromDb,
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
  confidence?: number
  rawContent?: string
}> {
  const deepseekApiKey = process.env.DEEPSEEK_API_KEY
  if (!deepseekApiKey) {
    throw new Error('DEEPSEEK_API_KEY not configured')
  }

  let contextualIntelligence = ''
  let lexicalContext = ''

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

    // Build lexical highlight summary
    lexicalContext = '\n\nLexical Highlights:\n'
    wordContexts.slice(0, 12).forEach((word) => {
      lexicalContext += `- ${word.lemma} (${word.strongsNumber || 'N/A'}): ${word.definition}\n`
      if (word.semanticDomains && word.semanticDomains.length > 0) {
        lexicalContext += `  Domains: ${word.semanticDomains.join(', ')}\n`
      }
      if (word.bhsaClauseDomains && word.bhsaClauseDomains.length > 0) {
        lexicalContext += `  Clause Domains: ${word.bhsaClauseDomains.join(', ')}\n`
      }
      if (word.bhsaPhraseFunctions && word.bhsaPhraseFunctions.length > 0) {
        lexicalContext += `  Phrase Functions: ${word.bhsaPhraseFunctions.join(', ')}\n`
      }
      lexicalContext += '\n'
    })

    const match = passage.match(/^(.+?)\s+(\d+):(\d+)$/i)
    const book = match ? match[1] : ''
    const enhancedContext = await enhancedAIV.buildComprehensiveContext(
      passage,
      book,
      context.author || context.book || book,
      context.date
    )

    const mergedContext: TranslationContext = enhancedContext

    contextualIntelligence = await enhancedAIV.buildEnhancedContext(
      wordContexts,
      mergedContext,
      context
    )
  } else if (sourceLanguage === 'greek') {
    // Fallback: fetch lexical data if not in word data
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
            lexicalContext = '\n\nLexical Data from Greek Lexicon:\n'
            lexiconWords.forEach((word: any) => {
              lexicalContext += `- ${word.lemma} (${word.strongs_number}): ${word.definition}\n`
              if (word.part_of_speech) {
                lexicalContext += `  Part of Speech: ${word.part_of_speech}\n`
              }
              if (word.semantic_domain && word.semantic_domain.length > 0) {
                lexicalContext += `  Semantic Domains: ${word.semantic_domain.join(', ')}\n`
              }
              if (word.frequency) {
                lexicalContext += `  Frequency in NT: ${word.frequency} occurrences\n`
              }
              lexicalContext += '\n'
            })
          }
        }
      }
    } catch (error) {
      logger.warn('Could not fetch lexical context for AIV translation', error)
    }
  }

  const prompt = `You are an expert biblical translator specializing in ${sourceLanguage} texts. Translate the following ${sourceLanguage} passage into English with ${style} equivalence.

Passage: ${passage}
Original ${sourceLanguage.toUpperCase()} Text: ${originalText.text}
Transliteration: ${originalText.transliteration}${contextualIntelligence}${lexicalContext}

**Translation Instructions:**

1. **Contextual Awareness**: Use the contextual intelligence provided to understand:
   - Historical and cultural context
   - Authorial style and intent
   - Semantic domains that shape meaning
   - How word meanings evolved over time

2. **Semantic Domain Priority**: Consider which semantic domains are primary in this passage and let them guide translation choices.

3. **Dynamic Word Sense**: Use the disambiguation data to select the correct sense of polysemous words (words with multiple meanings).

4. **Temporal Fidelity**: Consider how a 1st century reader would understand these terms, not just modern definitions.

5. **Theological Precision**: Maintain theological accuracy while ensuring natural English expression.

6. **Multi-dimensional Translation**: Balance:
   - Theological accuracy (doctrinal faithfulness)
   - Historical fidelity (contextual appropriateness)
   - Literary quality (readability and flow)
   - Emotional impact (preserving the affective dimension)

**Output Format (JSON):**
{
  "translation": "Your contextually-aware English translation",
  "insights": [
    "Theological insight based on semantic domains",
    "Historical/cultural insight",
    "Literary or stylistic insight"
  ],
  "wordStudies": [
    {
      "word": "original_greek_word",
      "transliteration": "transliteration",
      "definition": "Definition from lexicon",
      "contextualMeaning": "How this word functions in THIS specific context",
      "semanticDomains": ["domain1", "domain2"],
      "significance": "Why this word matters theologically/historically"
    }
  ],
  "confidence": 0.95
}`

  try {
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
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      logger.error('DeepSeek API error', { status: response.status, error: errorText })
      throw new Error(`DeepSeek API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      throw new Error('No content from DeepSeek API')
    }

    const interpretation = interpretAiResponse(content)

    if (!interpretation.translation) {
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
    const initialConfidence = typeof parsed.confidence === 'number' ? parsed.confidence : undefined

    return {
      translatedText: translationText,
      insights,
      wordStudies,
      confidence: initialConfidence,
      rawContent: content,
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

async function fetchWordsFromSupabase(
  book: string,
  chapter: number,
  verse: number,
  language: 'greek' | 'hebrew' | 'aramaic'
): Promise<any[]> {
  const variants = bookHelpers.getAllPossibleBookNames(book)
  const canonicalBook = canonicalizeBookName(book)

  // `hebrew_occurrences` and `aramaic_occurrences` are keyed by Leningrad/MT
  // numbering while this route's caller is English-numbered, exactly like the
  // verifier's oracle (`lib/verification/oracle.ts:60-73`). Greek is never
  // remapped because `greek_occurrences` already follows English NT numbering.
  //
  // Only rows cross this boundary, never the stored coordinate: the caller's
  // chapter/verse travel in the request's own `passage`, and `position` /
  // `word_index` stay in stored order because they index the tokens — moving
  // them into English numbering would detach a word from its place in the
  // verse. Nothing here builds a human-facing reference, so there is no
  // reference string to convert back.
  const stored = storedOccurrenceCoordinates(canonicalBook, chapter, verse, language)

  for (const variant of variants) {
    if (language === 'greek') {
      const { data, error } = await supabase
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
        .eq('chapter', chapter)
        .eq('verse', verse)
        .order('position', { ascending: true })

      if (error) {
        logger.warn(`Supabase Greek query error for book="${variant}": ${error.message}`)
        continue
      }

      if (data && data.length > 0) {
        return data.map((item: any, index: number) => ({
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
          position: item.position ?? index,
          contextWindow: item.context_window || '',
          syntaxRole: item.syntax_role || undefined,
          semanticTags: item.semantic_tags || [],
        }))
      }
    } else if (language === 'hebrew') {
      const { data, error } = await supabase
        .from('hebrew_occurrences')
        .select(
          `form, position, word_index, context_window,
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
        )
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
        return data.map((item: any, index: number) => ({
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
          position: item.word_index ?? item.position ?? index,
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
        }))
      }
    } else if (language === 'aramaic') {
      const { data, error } = await supabase
        .from('aramaic_occurrences')
        .select(
          `form, word_index, context_window,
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
        )
        .eq('book', variant)
        .eq('chapter', stored.chapter)
        .eq('verse', stored.verse)
        .order('word_index', { ascending: true, nullsFirst: false })

      if (error) {
        logger.warn(`Supabase Aramaic query error for book="${variant}": ${error.message}`)
        continue
      }

      if (data && data.length > 0) {
        return data.map((item: any, index: number) => ({
          form: item.form || item.aramaic_words?.lemma || '',
          lemma: item.aramaic_words?.lemma || '',
          strongsNumber: item.aramaic_words?.strongs_number || '',
          transliteration: item.aramaic_words?.transliteration || '',
          definition: item.aramaic_words?.definition || '',
          semanticDomains: item.aramaic_words?.semantic_domain || [],
          frequency: item.aramaic_words?.frequency || 0,
          partOfSpeech: item.aramaic_words?.part_of_speech || '',
          position: item.word_index ?? index,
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
        }))
      }
    }
  }

  // No rows is not an error. After the conversion above it means the verse sits
  // outside the occurrence corpus (a coverage gap, for example the Psalms and
  // Daniel, which `lib/bible/hebrew-versification.ts` does not map yet), and the
  // caller must fail open to its other sources rather than 404. Only a verse
  // that exceeds the length of the ENGLISH chapter the reader asked for is out
  // of range. The old check compared against the stored Hebrew chapter's last
  // verse, so English Joel 2:28 was rejected against Hebrew Joel 2:27 even
  // though English Joel 2 runs to verse 32.
  const violation = englishVerseRangeViolation(canonicalBook, chapter, verse)
  if (violation) {
    throw new VerseOutOfRangeError(canonicalBook, chapter, verse, violation.maxVerse)
  }

  return []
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

async function touchCachedTranslation(row: CachedTranslationRow): Promise<void> {
  const { error } = await supabase
    .from('cached_translations')
    .update({
      usage_count: (row.usage_count ?? 0) + 1,
      last_accessed: new Date().toISOString(),
      updated_at: new Date().toISOString(),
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
    metadata: input.metadata ?? {},
    usage_count: 1,
    last_accessed: now,
    updated_at: now,
  }

  const { error } = await supabase
    .from('cached_translations')
    .upsert(payload, {
      onConflict: 'reference,source_language,ui_language,translation_style,generation_mode',
    })

  if (error) {
    logger.warn('Failed to save cached translation', error)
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

  let confidence: number | undefined
  if (typeof data.confidence === 'number') {
    confidence = data.confidence
  } else if (Array.isArray(data.confidence) && typeof data.confidence[0] === 'number') {
    confidence = data.confidence[0]
  } else if (typeof data.confidence === 'string') {
    const parsedConfidence = Number(data.confidence)
    if (Number.isFinite(parsedConfidence)) {
      confidence = parsedConfidence
    }
  }

  if (confidence !== undefined && (!Number.isFinite(confidence) || confidence <= 0 || confidence > 1 || Math.abs(confidence - 0.7) < 0.05)) {
    confidence = undefined
  }

  return {
    translation,
    insights,
    wordStudies,
    confidence,
  }
}

