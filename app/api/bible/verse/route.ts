import { NextRequest, NextResponse } from 'next/server'
import {
  BibleDataService,
  type OriginalLanguageReading,
  type VerseFetchOutcome,
} from '@/lib/services/bible-data-service'
import { canonicalBookKey, isUsableVerse, referenceMatchesCanonical } from '@/lib/bible/verse-text'
import { expectedVerseCount, omittedVerseNumbers } from '@/lib/bible/chapter-verse-counts'
import { textBaseRequestForTranslation } from '@/lib/bible/text-base'
import { editionForCode } from '@/lib/bible/versions'
import {
  vulgatePsalmDisclosure,
  vulgatePsalmPlan,
} from '@/lib/bible/vulgate-versification'
import { RATE_LIMIT_POLICIES } from '@/lib/rate-limit/policies'
import { policyIdentity } from '@/lib/rate-limit/identity'
import { consumePolicy } from '@/lib/rate-limit/limiter'
import { rateLimitResponse } from '@/lib/rate-limit/guard'
import { resolvePersonalLexiconViewer } from '@/lib/services/personal-lexicon-viewer'
import {
  loadPersonalLexiconEntries,
  type LexicalGlossResolution,
} from '@/lib/services/personal-lexicon'
import { withReaderLatinHover } from '@/lib/latin/reader'

const bibleService = new BibleDataService()

const MAX_CHAPTER_VERSES = 200
/**
 * Bounded retry policy for chapter assembly: one retry (two attempts total),
 * only for transient provider failures (429/5xx/timeout), never for a
 * definitive 404. Normal chapters retry nothing and are exactly as fast as
 * before; a transient failure adds 150 ms plus one extra request (bounded by
 * the provider fetch timeout: 10 s for bible-api/Biblia, 15 s for ESV).
 */
const CHAPTER_VERSE_RETRY_DELAYS_MS = [150]

/**
 * Wall-clock budget for assembling one traditional chapter verse by verse.
 *
 * The public-domain chapter document is memoised (`public-domain-english.ts`),
 * so an ESV-without-a-key read is one upstream request. This budget is the
 * backstop for the paths that really are one call per verse: it stops the
 * assembly before the reader's own 30 s abort, and a short chapter is returned
 * as `complete: false` — named and recoverable — instead of a blank pane.
 * AIV is excluded: its per-verse model calls are already quota-bounded and a
 * long chapter is a legitimate long read.
 */
const CHAPTER_ASSEMBLY_BUDGET_MS = 20_000

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Durable quota for the remaining chapter reads that can fan out per verse.
 *
 * WEB and KJV used to be here too. Their chapter reads now come from
 * `lib/services/public-domain-english.ts` as one document, so they cost one
 * upstream call and do not belong on this quota. What remains is AIV (one LLM
 * call per verse through this route; the reader itself uses
 * `/api/translation/ai`, which has its own policy) and an ESV read without
 * `ESV_API_KEY` (the service then falls back to a per-verse provider).
 *
 * This deliberately uses the anonymous identity: an auth round trip on a public
 * chapter read is not worth it, and the policy is a spend control, not an
 * authorization boundary. A missing `headers` object (route tests) is treated
 * as an unknown client so the fallback limiter still applies.
 */
const ALWAYS_PER_VERSE_EDITIONS = new Set(['AIV'])

async function guardPerVerseChapter(
  request: NextRequest,
  version: unknown,
): Promise<NextResponse | null> {
  const code = String(version ?? '').toUpperCase()
  const fansOut =
    ALWAYS_PER_VERSE_EDITIONS.has(code) || (code === 'ESV' && !process.env.ESV_API_KEY)
  if (!fansOut) return null

  const policy = RATE_LIMIT_POLICIES.bibleChapterFanout
  const headers = request.headers instanceof Headers ? request.headers : new Headers()
  const decision = await consumePolicy(policy, policyIdentity(policy.name, headers), {
    authenticated: false,
  })
  return decision.allowed ? null : rateLimitResponse(decision, policy.description)
}

/**
 * One original-language word the signed-in reader has re-glossed (or hidden) in
 * their personal lexicon. Only words the personal layer actually answered are
 * sent, so a chapter with no personal rows adds nothing to the payload.
 */
export interface ReaderPersonalGlossWord {
  form: string
  transliteration?: string
  strongsNumber?: string
  language: 'greek' | 'hebrew' | 'aramaic'
  /** The layer's own text. Empty for a suppression: the badge is the marker. */
  gloss: string
  layer: LexicalGlossResolution['layer']
  /** Core senses this user hid. A non-empty list is rendered as a marker. */
  suppressedCoreGlosses: string[]
}

/** The viewer's overlay for a chapter, keyed by verse. */
export interface ReaderPersonalGlosses {
  verses: Array<{ verse: number; words: ReaderPersonalGlossWord[] }>
}

function readerPersonalGlossWord(
  reading: OriginalLanguageReading,
  index: number,
  resolution: LexicalGlossResolution,
): ReaderPersonalGlossWord | null {
  const word = reading.words[index]
  const form = word?.word?.trim() ?? ''
  if (!form) return null
  return {
    form,
    ...(word?.transliteration ? { transliteration: word.transliteration } : {}),
    ...(word?.strongsNumber ? { strongsNumber: word.strongsNumber } : {}),
    language: word?.originalLanguage ?? reading.language,
    gloss: resolution.gloss,
    layer: resolution.layer,
    suppressedCoreGlosses: resolution.suppressedCoreGlosses,
  }
}

/**
 * Attach the reader's personal glosses to a chapter payload.
 *
 * This is the reader's own path: `components/bible-reader.tsx` loads a chapter
 * from this route (`loadTraditionalTranslation`), so the overlay has to travel
 * with that response — fetching another route from the component would add a
 * request for every reader, including the anonymous ones.
 *
 * The viewer is resolved per request, never stored on the service, and every
 * read goes through `readOriginalLanguage(..., { personalLexicon })`. That is
 * safe because the overlay is applied in `withPersonalGlosses` *after* the
 * read is assembled; the service's caches (`uw-*`, `uw-chapter-*`) are written
 * by the external providers before that point and only ever hold core words.
 * See `withPersonalGlosses` in lib/services/bible-data-service.ts.
 *
 * Returns null for an anonymous reader, for a viewer whose personal layer is
 * empty or absent, and on any failure — the chapter text is authoritative and
 * must never fail because of this enhancement. A request with no session
 * cookie returns before the auth lookup, so anonymous readers issue exactly the
 * queries they issued before this was wired.
 */
async function personalGlossesForChapter(
  request: NextRequest,
  book: string,
  chapter: number,
  verses: Array<{ verse: number; text: string }>,
  version: string,
): Promise<ReaderPersonalGlosses | null> {
  if (verses.length === 0) return null

  try {
    // A reader with no Supabase session cookie cannot have a personal layer.
    // Checking the cookie first keeps an anonymous chapter read free of even
    // the auth round trip, so its request count is exactly what it was before.
    // (`@supabase/ssr` names the cookie `sb-<project-ref>-auth-token`, with
    // `.0`, `.1`, … chunks when it is large.)
    const hasSessionCookie = request.cookies
      .getAll()
      .some(({ name }) => name.startsWith('sb-') && name.includes('-auth-token'))
    if (!hasSessionCookie) return null

    const viewer = await resolvePersonalLexiconViewer()
    // No valid session behind the cookie: no personal read, no response key.
    if (!viewer) return null

    // One lookup decides whether this user has an overlay at all, and its rows
    // are handed to every verse read below. A signed-in reader with an empty
    // personal lexicon therefore costs one read, not one per verse — and a
    // chapter with entries no longer re-queries them thirty times. A missing
    // table is cached for the process here, so the reads would answer core-only
    // anyway.
    const entries = await loadPersonalLexiconEntries(viewer)
    if (!entries || entries.length === 0) return null

    const textBase = textBaseRequestForTranslation(version)
    const overlays = await Promise.all(
      verses.map(async (entry) => {
        try {
          const reading = await bibleService.readOriginalLanguage(`${book} ${chapter}:${entry.verse}`, {
            textBase,
            personalLexicon: viewer,
            // Already loaded above; passing it stops the overlay from
            // re-reading the same rows once per verse of the chapter.
            personalLexiconEntries: entries,
            // The chapter text is already loaded. A verse the stored corpus
            // cannot serve has nothing to overlay, and reaching UnfoldingWord
            // per verse would spend external quota on a reader render.
            databaseOnly: true,
          })
          const personal = reading.personalGlosses ?? []
          if (personal.length === 0) return null

          const words = personal
            .map(({ index, resolution }) => readerPersonalGlossWord(reading, index, resolution))
            .filter((word): word is ReaderPersonalGlossWord => word !== null)
          return words.length > 0 ? { verse: entry.verse, words } : null
        } catch (error) {
          // A missing personal table (handled deeper), an RLS denial or any
          // other overlay failure degrades to core-only for this verse.
          console.warn(
            `Personal lexicon overlay skipped for ${book} ${chapter}:${entry.verse}:`,
            error instanceof Error ? error.message : error,
          )
          return null
        }
      }),
    )

    const withGlosses = overlays.filter(
      (overlay): overlay is { verse: number; words: ReaderPersonalGlossWord[] } => overlay !== null,
    )
    return withGlosses.length > 0 ? { verses: withGlosses } : null
  } catch (error) {
    console.warn(
      'Personal lexicon overlay skipped for this chapter:',
      error instanceof Error ? error.message : error,
    )
    return null
  }
}

/**
 * API route to fetch Bible verses
 * This allows client components to use BibleDataService (which has ESV API support)
 * 
 * GET /api/bible/verse?reference=John+1:1&version=ESV
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const reference = searchParams.get('reference')
    const version = searchParams.get('version') || 'ESV'

    if (!reference) {
      return NextResponse.json(
        { success: false, error: 'Reference parameter is required' },
        { status: 400 }
      )
    }

    // Use BibleDataService which handles ESV API, bible-api.com, and fallbacks
    const verse = await bibleService.getVerse(reference, version)
    const versionCode = version.toUpperCase()
    const licensed = versionCode === 'NLT' || versionCode === 'NIV' || versionCode === 'NRSVUE'

    if (!isUsableVerse(verse)) {
      if (licensed) {
        const hasKey = Boolean(process.env.API_BIBLE_API_KEY || process.env.SCRIPTURE_API_KEY)
        return NextResponse.json(
          {
            success: false,
            error: hasKey
              ? `${version} text was unavailable for ${reference}.`
              : `${version} needs an API.Bible key (API_BIBLE_API_KEY) before that text can load.`,
          },
          { status: hasKey ? 404 : 503 }
        )
      }

      return NextResponse.json(
        {
          success: false,
          error: `No ${versionCode} text available for ${reference}.`,
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      verse,
    })
  } catch (error: any) {
    console.error('Error fetching verse:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch verse',
      },
      { status: 500 }
    )
  }
}

/**
 * POST endpoint to fetch multiple verses or a chapter
 * 
 * POST /api/bible/verse
 * Body: { reference: "John 1", version: "ESV" }
 */
export async function POST(request: NextRequest) {
  try {
    let body: any = null
    try {
      body = await request.json()
    } catch (parseError) {
      // If body is empty or invalid JSON, handle gracefully
      if (request.headers.get('content-length')) {
        console.warn('POST /api/bible/verse received invalid JSON body', parseError)
      }
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid request body' },
        { status: 400 }
      )
    }

    const { reference, version: requestedVersion = 'ESV' } = body

    if (!reference) {
      return NextResponse.json(
        { success: false, error: 'Reference parameter is required' },
        { status: 400 }
      )
    }

    // Resolve the request against the one edition table before any provider is
    // touched. An unknown code used to fall through to a per-verse provider
    // loop, which made a typo into an N-call amplification; a code the
    // deployment cannot serve (NRSVue) used to fail once per verse instead of
    // being named. Both are refusals, not substitutions.
    const requestedEdition = editionForCode(requestedVersion)
    if (!requestedEdition) {
      return NextResponse.json(
        {
          success: false,
          error: `“${String(requestedVersion)}” is not a translation this reader serves.`,
        },
        { status: 400 }
      )
    }
    if (requestedEdition.unavailable) {
      return NextResponse.json(
        {
          success: false,
          error: `${requestedEdition.name} (${requestedEdition.code}) cannot be served: ${requestedEdition.unavailable}`,
        },
        { status: 503 }
      )
    }
    const version = requestedEdition.code

    // For chapter references like "John 1", fetch entire chapter at once
    // Parse the reference to see if it's a chapter or verse
    const isChapter = !reference.match(/:\d+/) // No verse number = chapter
    
    if (isChapter) {
      // A per-verse edition costs N upstream calls for this one request. The
      // durable quota is consumed before any provider is touched, so a script
      // cannot turn the public reader into a 176-call amplifier.
      const fanOutDenial = await guardPerVerseChapter(request, version)
      if (fanOutDenial) return fanOutDenial

      // The reader loads a chapter, so this is the request whose response must
      // carry the signed-in reader's own glossary (see
      // `personalGlossesForChapter`). Parsed once here because the ESV fast
      // path returns before the verse-by-verse branch computes `bookMatch`.
      const chapterMatch = reference.match(/^(.+?)\s+(\d+)$/)
      // For ESV API, we can fetch entire chapters directly
      // For other translations, we'll use verse-by-verse
      if (version.toUpperCase() === 'ESV') {
        try {
          // ESV API can fetch entire chapters at once
          const ESV_API_KEY = process.env.ESV_API_KEY
          if (ESV_API_KEY) {
            const formattedRef = reference.replace(/ /g, '+')
            const esvResponse = await fetch(
              `https://api.esv.org/v3/passage/text/?q=${formattedRef}&include-headings=false&include-footnotes=false&include-verse-numbers=true&include-short-copyright=false&include-passage-references=false`,
              {
                headers: {
                  'Authorization': `Token ${ESV_API_KEY}`,
                },
                signal: AbortSignal.timeout(15000),
              }
            )

            if (esvResponse.ok) {
              const esvData = await esvResponse.json()
              const text = esvData.passages?.[0]?.trim() || ''
              const canonical = typeof esvData.canonical === 'string' ? esvData.canonical.trim() : ''

              if (text && canonical && !referenceMatchesCanonical(reference, canonical)) {
                console.warn(
                  `ESV API resolved chapter ${reference} to ${canonical}; refusing to return a different chapter.`
                )
              } else if (text) {
                // ESV API returns text with verse numbers in brackets like:
                // "  [1] In the beginning was the Word... [2] He was in the beginning... [3] All things..."
                // Split by [number] markers and parse each verse
                const verses: Array<{ verse: number; text: string }> = []
                
                // Split by verse markers [1], [2], etc. - this creates an array where:
                // - Even indices (0, 2, 4...) are text segments
                // - Odd indices (1, 3, 5...) are the markers like "[2]"
                const parts = text.split(/(\[\d+\])/g)
                
                // Process the parts: markers and text alternate
                for (let i = 0; i < parts.length; i++) {
                  const part = parts[i].trim()
                  
                  // Check if this is a verse marker like "[2]"
                  const verseMatch = part.match(/\[(\d+)\]/)
                  if (verseMatch) {
                    const verseNum = parseInt(verseMatch[1])
                    // Next part should be the verse text
                    if (i + 1 < parts.length) {
                      const verseText = parts[i + 1].trim()
                      if (verseText) {
                        verses.push({
                          verse: verseNum,
                          text: verseText
                        })
                      }
                    }
                  }
                }

                // Sort by verse number to ensure correct order
                verses.sort((a, b) => a.verse - b.verse)

                if (verses.length > 0) {
                  // A truncated provider response would otherwise be served as
                  // a complete short chapter. Compare the returned numbers with
                  // the ESV's expected slots; verses the ESV does not print
                  // (e.g. Matthew 17:21) are skipped, not reported missing.
                  const refMatch = reference.match(/^(.+?)\s+(\d+)$/)
                  const chapterBook = refMatch ? canonicalBookKey(refMatch[1]) : ''
                  const chapterNumber = refMatch ? parseInt(refMatch[2], 10) : NaN
                  const expected = chapterBook
                    ? expectedVerseCount(chapterBook, chapterNumber, 'ESV')
                    : null
                  const omitted = chapterBook
                    ? omittedVerseNumbers(chapterBook, chapterNumber, 'ESV')
                    : new Set<number>()
                  const returned = new Set(verses.map((entry) => entry.verse))
                  const missing: number[] = []
                  if (expected !== null) {
                    for (let v = 1; v <= expected; v++) {
                      if (!omitted.has(v) && !returned.has(v)) missing.push(v)
                    }
                  }
                  const personalGlosses = chapterMatch
                    ? await personalGlossesForChapter(
                        request,
                        chapterMatch[1],
                        parseInt(chapterMatch[2], 10),
                        verses,
                        version,
                      )
                    : null
                  return NextResponse.json({
                    success: true,
                    verses,
                    reference,
                    version,
                    ...(expected !== null
                      ? { complete: missing.length === 0, missing, expectedVerses: expected }
                      : {}),
                    ...(personalGlosses ? { personalGlosses } : {}),
                  })
                }
              }
            }
          }
        } catch (error: any) {
          console.warn('ESV API chapter fetch failed, falling back to verse-by-verse:', error.message)
          // Fall through to verse-by-verse approach
        }
      }

      // Fallback: Fetch entire chapter verse by verse (for non-ESV or if ESV API fails)
      const verses: Array<{ verse: number; text: string }> = []
      const bookMatch = reference.match(/^(.+?)\s+(\d+)$/)
      
      if (!bookMatch) {
        return NextResponse.json(
          { success: false, error: 'Invalid chapter reference format' },
          { status: 400 }
        )
      }

      const book = bookMatch[1]
      const chapter = parseInt(bookMatch[2])
      const versionCode = String(version).toUpperCase()

      if (versionCode === 'VUL' || versionCode === 'VULGATE' || versionCode === 'CLEMENTINE') {
        const { fetchVulgateChapter, fetchVulgatePsalmChapter } = await import(
          '@/lib/services/vulgate'
        )
        const psalmPlan =
          canonicalBookKey(book) === 'psalms' ? vulgatePsalmPlan(chapter, 'VUL') : null
        if (psalmPlan) {
          // The Vulgate Psalter is not English-numbered. Ask the provider for
          // the Vulgate chapter this English psalm names (see
          // `lib/bible/vulgate-versification.ts`) and return it under the
          // English number, with the dual numbering disclosed.
          const assembled = await fetchVulgatePsalmChapter(chapter)
          if (!assembled) {
            return NextResponse.json(
              {
                success: false,
                error: `The Clementine Vulgate source for Psalms ${chapter} could not be read, so no text is shown under that reference.`,
              },
              { status: 503 },
            )
          }
          // The Psalm is Latin scripture, so the reader's hover payload rides
          // with the chapter (see `withReaderLatinHover`). Off-flag it adds no
          // key and the response is the shape it was.
          const verses = withReaderLatinHover(
            assembled.verses.map(({ verse, text }) => ({ verse, text })),
            'VUL',
          )
          const personalGlosses = await personalGlossesForChapter(
            request,
            book,
            chapter,
            verses,
            version,
          )
          return NextResponse.json({
            success: true,
            verses,
            reference,
            version: 'VUL',
            complete: assembled.complete,
            missing: assembled.missing,
            expectedVerses: psalmPlan.verseCount,
            versification: vulgatePsalmDisclosure(psalmPlan, assembled.missing),
            titles: assembled.titles,
            ...(personalGlosses ? { personalGlosses } : {}),
          })
        }
        const verses = await fetchVulgateChapter(reference)
        if (verses) {
          // The Vulgate is the reader's Latin surface, so its hover payload
          // travels with the chapter. This is the same card the translate page
          // renders; the client only has to render the segments it receives.
          const withHover = withReaderLatinHover(verses, 'VUL')
          const personalGlosses = await personalGlossesForChapter(request, book, chapter, verses, version)
          return NextResponse.json({
            success: true,
            verses: withHover,
            reference,
            version: 'VUL',
            ...(personalGlosses ? { personalGlosses } : {}),
          })
        }
        return NextResponse.json(
          { success: false, error: `No Clementine Vulgate text for ${reference}.` },
          { status: 404 }
        )
      }

      if (versionCode === 'NLT' || versionCode === 'NIV' || versionCode === 'NRSVUE') {
        const { fetchLicensedChapter } = await import('@/lib/services/licensed-english')
        const licensed = await fetchLicensedChapter(version, reference)
        if (licensed.ok) {
          const personalGlosses = await personalGlossesForChapter(
            request,
            book,
            chapter,
            licensed.data,
            version,
          )
          return NextResponse.json({
            success: true,
            verses: licensed.data,
            reference,
            version,
            ...(personalGlosses ? { personalGlosses } : {}),
          })
        }
        if (licensed.reason === 'missing-key') {
          return NextResponse.json(
            { success: false, error: `${version} needs an API.Bible key (API_BIBLE_API_KEY) before that text can load.` },
            { status: 503 }
          )
        }
        // The key exists but API.Bible did not answer. Do not fall through to
        // the verse-by-verse loop: that loop would ask the same provider once
        // per verse and, for a code with no licence (NRSVue), fail 176 times
        // before reporting the same absence. Say what happened once.
        return NextResponse.json(
          {
            success: false,
            error:
              `${version} text could not be loaded from API.Bible. ` +
              `Check the deployment's API_BIBLE_API_KEY and its licence for this edition, then retry.`,
          },
          { status: 503 }
        )
      }

      // Every public-domain edition read from bible.helloao.org as ONE chapter
      // document. This replaces the bible-api.com per-verse loop: that provider
      // rate-limits by IP (429 on 2026-11-14 for every request), and one
      // chapter cost up to 176 upstream calls. One document is both faster and
      // impossible to amplify.
      //
      // The edition's `upstreamId` is the single declaration of that source,
      // so the Chinese Union Version (both scripts), Segond 1910, Reina Valera
      // 1909 and the Douay-Rheims are served here without a second list.
      const publicDomainCode =
        versionCode === 'NASB' || versionCode === 'CSB' ? 'WEB' : versionCode
      const publicDomainEdition = editionForCode(publicDomainCode)
      if (publicDomainEdition?.upstreamId) {
        const { fetchPublicDomainChapter, fetchPublicDomainPsalmChapter } = await import(
          '@/lib/services/public-domain-english'
        )
        const canonicalBook = canonicalBookKey(book)
        // The Douay-Rheims is the one public-domain edition on the Vulgate
        // Psalter. Its psalm chapters are fetched by the Vulgate's number and
        // returned under the English number the reader asked for.
        const psalmPlan =
          publicDomainEdition.code === 'DRA' && canonicalBook === 'psalms'
            ? vulgatePsalmPlan(chapter, 'DRA')
            : null
        const psalmChapter = psalmPlan
          ? await fetchPublicDomainPsalmChapter(chapter, 'DRA')
          : null
        const fetched = psalmPlan
          ? (psalmChapter?.verses.map(({ verse, text }) => ({ verse, text })) ?? null)
          : await fetchPublicDomainChapter(reference, publicDomainEdition.code)
        if (!fetched) {
          return NextResponse.json(
            {
              success: false,
              error: `${versionCode} text is temporarily unavailable for ${reference}.`,
            },
            { status: 503 }
          )
        }

        // The count map was generated from the WEB USFM, and only WEB/KJV are
        // pinned to it. The other editions have their own versification: the
        // Chinese Union Version prints Romans 14 as 23 verses and Revelation
        // 12 as 18, so judging it against the WEB map would report genuine
        // verses as missing. No count is claimed for those editions. A DRA
        // psalm has its own measured count, and its missing verses come from
        // the measured assembly rather than the WEB map.
        const counted = publicDomainCode === 'WEB' || publicDomainCode === 'KJV'
        const expected = counted
          ? expectedVerseCount(canonicalBook, chapter, publicDomainCode)
          : (psalmPlan?.verseCount ?? null)
        const omitted = counted
          ? omittedVerseNumbers(canonicalBook, chapter, publicDomainCode)
          : new Set<number>()
        const returned = new Set(fetched.map((entry) => entry.verse))
        const missing: number[] = psalmChapter ? [...psalmChapter.missing] : []
        if (!psalmPlan && expected !== null) {
          for (let v = 1; v <= expected; v++) {
            // A footnote-only WEB slot is intentionally empty, not missing.
            if (!omitted.has(v) && !returned.has(v)) missing.push(v)
          }
        }

        // The marker is the provenance: `NASB*`/`CSB*` means WEB was served,
        // which the reader turns into `servedEditionNotice`. It is never
        // returned as a bare NASB/CSB label.
        const servedVersion =
          publicDomainCode === versionCode ? publicDomainCode : `${versionCode}*`

        const personalGlosses = await personalGlossesForChapter(
          request,
          book,
          chapter,
          fetched,
          version,
        )

        return NextResponse.json({
          success: true,
          verses: fetched,
          reference,
          version: servedVersion,
          complete: missing.length === 0,
          missing,
          ...(expected !== null ? { expectedVerses: expected } : {}),
          ...(psalmPlan
            ? {
                versification: vulgatePsalmDisclosure(psalmPlan, missing),
                titles: psalmChapter?.titles ?? [],
              }
            : {}),
          ...(personalGlosses ? { personalGlosses } : {}),
        })
      }

      // Load verses one by one. A provider miss only ends the chapter when it
      // is a *definitive* absence (404/400/422). A transient failure (429,
      // 5xx, timeout) is retried a bounded number of times and then reported
      // as an incomplete chapter. It is never mistaken for "end of chapter".
      const canonicalBook = canonicalBookKey(book)
      // ESV, NASB and CSB follow English Protestant numbering. ESV has known
      // deltas (the Romans doxology, 3 John) recorded in the count map; the
      // NASB/CSB provider chain serves WEB text, so the WEB counts describe
      // what the reader receives. Licensed editions (NLT/NIV/NRSVUE) have
      // their own versification and are not judged against this map.
      const canonicalCountApplies = ['WEB', 'KJV', 'ESV', 'NASB', 'CSB'].includes(versionCode)
      const expectedCount = expectedVerseCount(canonicalBook, chapter, versionCode)
      const expectedEnd = canonicalCountApplies ? expectedCount : null
      // Slots this edition intentionally leaves empty: WEB footnote-only
      // verses, the ESV's critical-text omissions, and none in KJV. They are
      // skipped, never requested and never reported as missing.
      const omitted = omittedVerseNumbers(canonicalBook, chapter, versionCode)

      // One predicate shared by the fetch loop and the `missing` ranges, so the
      // two passes can never disagree about which slots are intentionally empty.
      const isSkippedSlot = (v: number): boolean => omitted.has(v)

      const expectedMissing = (from: number, to: number): number[] => {
        const result: number[] = []
        for (let v = from; v <= to; v++) {
          // A slot that is intentionally empty in WEB can never be "missing".
          if (isSkippedSlot(v)) continue
          result.push(v)
        }
        return result
      }

      const servedVersions = new Set<string>()
      const missing: number[] = []
      let incompleteReason: 'transient' | 'unusable' | 'provider-mismatch' | null = null
      let lastOutcome: VerseFetchOutcome | null = null

      async function fetchVerseOutcome(verseNumber: number): Promise<VerseFetchOutcome> {
        const verseRef = `${book} ${chapter}:${verseNumber}`
        // The ESV direct chapter read above is the edition's one attempt. If
        // it did not serve, asking the ESV API again for every verse would be
        // the N-call amplification this branch is here to avoid; the WEB
        // fallback is labelled `WEB`/`ESV*` either way.
        const chapterOptions = versionCode === 'ESV' ? { skipPrimary: true } : undefined
        let outcome = await bibleService.getVerseResult(verseRef, version, chapterOptions)
        for (
          let retry = 0;
          !outcome.ok && outcome.reason === 'transient' && retry < CHAPTER_VERSE_RETRY_DELAYS_MS.length;
          retry++
        ) {
          await sleep(CHAPTER_VERSE_RETRY_DELAYS_MS[retry])
          outcome = await bibleService.getVerseResult(verseRef, version, chapterOptions)
        }
        return outcome
      }

      function appendVerse(verseNumber: number, served: { text: string; version?: string }): void {
        let verseText = served.text.trim()
        const verseMatch = verseText.match(/^\[?(\d+)\]?\s+(.+)$/)
        if (verseMatch) {
          verseText = verseMatch[2].trim()
        }
        verses.push({ verse: verseNumber, text: verseText })
        servedVersions.add(String(served.version || version).toUpperCase())
      }

      let verse = 1
      const assemblyStartedAt = Date.now()
      const assemblyBudgetApplies = versionCode !== 'AIV'
      while (verse <= MAX_CHAPTER_VERSES) {
        // Past this edition's known last verse the chapter is over. Stop before
        // requesting: a probe here can only be discarded, and it must never add
        // a verse, a missing entry, or an incompleteReason — a fallback edition
        // may even answer past this canon (e.g. WEB Romans 14:24-26 for KJV).
        if (expectedEnd !== null && verse > expectedEnd) {
          break
        }

        // The reader aborts at 30 s. Stop the fan-out before that so a slow
        // provider produces a named, recoverable incomplete chapter rather
        // than an unhandled abort on the client.
        if (assemblyBudgetApplies && Date.now() - assemblyStartedAt > CHAPTER_ASSEMBLY_BUDGET_MS) {
          incompleteReason = 'transient'
          missing.push(...(expectedEnd !== null ? expectedMissing(verse, expectedEnd) : [verse]))
          break
        }

        // This slot is intentionally empty in WEB (footnote only, no body
        // text). It is not a failed fetch and not a missing verse, so skip it
        // and keep loading the genuine verses that follow it. Never request
        // it: the USFM source proves there is no scripture text to fetch.
        if (isSkippedSlot(verse)) {
          verse++
          continue
        }

        const outcome = await fetchVerseOutcome(verse)
        lastOutcome = outcome

        if (outcome.ok && isUsableVerse(outcome.verse)) {
          appendVerse(verse, outcome.verse)
          verse++
          continue
        }

        if (outcome.ok) {
          // Provider returned text that the shared guard rejects (placeholder
          // or empty). Never emit it and never treat it as end-of-chapter.
          incompleteReason = 'unusable'
          missing.push(...(expectedEnd !== null ? expectedMissing(verse, expectedEnd) : [verse]))
          break
        }

        if (outcome.reason === 'transient') {
          incompleteReason = 'transient'
          missing.push(...(expectedEnd !== null ? expectedMissing(verse, expectedEnd) : [verse]))
          break
        }

        // Definitive absence. If the canon says this verse should exist, the
        // chapter is short; report the gap instead of calling it complete.
        if (expectedEnd !== null) {
          incompleteReason = 'provider-mismatch'
          missing.push(...expectedMissing(verse, expectedEnd))
          break
        }

        // Definitive absence and no versification map for this edition: the
        // provider may have said "no such verse" at the true end of the
        // chapter, or it may have withheld a verse in the middle (401/403
        // quota used to be classified as definitive). Without a known last
        // verse the two are indistinguishable from this one response, so
        // probe the next slot once. Scripture there proves a mid-chapter gap;
        // a second definitive absence is the end of the chapter.
        if (verse < MAX_CHAPTER_VERSES) {
          const probeOutcome = await fetchVerseOutcome(verse + 1)
          if (probeOutcome.ok && isUsableVerse(probeOutcome.verse)) {
            incompleteReason = 'provider-mismatch'
            missing.push(verse)
            appendVerse(verse + 1, probeOutcome.verse)
            verse += 2
            continue
          }
          lastOutcome = probeOutcome
          if (!probeOutcome.ok && probeOutcome.reason === 'transient') {
            incompleteReason = 'transient'
            missing.push(verse)
            break
          }
          if (probeOutcome.ok) {
            incompleteReason = 'unusable'
            missing.push(verse)
            break
          }
        }

        // Genuine end of chapter.
        break
      }

      if (verses.length === 0) {
        const transient = lastOutcome !== null && !lastOutcome.ok && lastOutcome.reason === 'transient'
        return NextResponse.json(
          {
            success: false,
            error: transient
              ? `${String(version).toUpperCase()} text is temporarily unavailable for ${reference}.`
              : 'No verses found for this chapter',
          },
          { status: transient ? 503 : 404 }
        )
      }

      if (incompleteReason) {
        console.warn(
          `Chapter ${reference} (${String(version).toUpperCase()}) is incomplete (${incompleteReason}); missing verses: ${missing.join(', ') || 'unknown'}`
        )
      }

      // Report the translation actually served, not the requested one. When a
      // chapter falls back per verse the set can contain e.g. ESV and WEB.
      const servedVersion =
        servedVersions.size > 0 ? Array.from(servedVersions).join('+') : String(version).toUpperCase()

      const complete = incompleteReason === null

      const personalGlosses = await personalGlossesForChapter(request, book, chapter, verses, version)

      return NextResponse.json({
        success: true,
        verses,
        reference,
        version: servedVersion,
        complete,
        missing,
        ...(canonicalCountApplies && expectedCount !== null
          ? { expectedVerses: expectedCount }
          : {}),
        ...(personalGlosses ? { personalGlosses } : {}),
      })
    } else {
      // Single verse
      const verse = await bibleService.getVerse(reference, version)
      if (!isUsableVerse(verse)) {
        return NextResponse.json(
          {
            success: false,
            error: `No ${String(version).toUpperCase()} text available for ${reference}.`,
          },
          { status: 404 }
        )
      }
      return NextResponse.json({
        success: true,
        verse,
      })
    }
  } catch (error: any) {
    console.error('Error fetching verse:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch verse',
      },
      { status: 500 }
    )
  }
}

