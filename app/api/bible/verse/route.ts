import { NextRequest, NextResponse } from 'next/server'
import { BibleDataService, type VerseFetchOutcome } from '@/lib/services/bible-data-service'
import { canonicalBookKey, isUsableVerse, referenceMatchesCanonical } from '@/lib/bible/verse-text'
import { expectedVerseCount, omittedVerseNumbers } from '@/lib/bible/chapter-verse-counts'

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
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

    const { reference, version = 'ESV' } = body

    if (!reference) {
      return NextResponse.json(
        { success: false, error: 'Reference parameter is required' },
        { status: 400 }
      )
    }

    // For chapter references like "John 1", fetch entire chapter at once
    // Parse the reference to see if it's a chapter or verse
    const isChapter = !reference.match(/:\d+/) // No verse number = chapter
    
    if (isChapter) {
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
                  return NextResponse.json({
                    success: true,
                    verses,
                    reference,
                    version,
                    ...(expected !== null
                      ? { complete: missing.length === 0, missing, expectedVerses: expected }
                      : {}),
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
        const { fetchVulgateChapter } = await import('@/lib/services/vulgate')
        const verses = await fetchVulgateChapter(reference)
        if (verses) {
          return NextResponse.json({ success: true, verses, reference, version: 'VUL' })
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
          return NextResponse.json({
            success: true,
            verses: licensed.data,
            reference,
            version,
          })
        }
        if (licensed.reason === 'missing-key') {
          return NextResponse.json(
            { success: false, error: `${version} needs an API.Bible key (API_BIBLE_API_KEY) before that text can load.` },
            { status: 503 }
          )
        }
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
        let outcome = await bibleService.getVerseResult(verseRef, version)
        for (
          let retry = 0;
          !outcome.ok && outcome.reason === 'transient' && retry < CHAPTER_VERSE_RETRY_DELAYS_MS.length;
          retry++
        ) {
          await sleep(CHAPTER_VERSE_RETRY_DELAYS_MS[retry])
          outcome = await bibleService.getVerseResult(verseRef, version)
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
      while (verse <= MAX_CHAPTER_VERSES) {
        // Past this edition's known last verse the chapter is over. Stop before
        // requesting: a probe here can only be discarded, and it must never add
        // a verse, a missing entry, or an incompleteReason — a fallback edition
        // may even answer past this canon (e.g. WEB Romans 14:24-26 for KJV).
        if (expectedEnd !== null && verse > expectedEnd) {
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

