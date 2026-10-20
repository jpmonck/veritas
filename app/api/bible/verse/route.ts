import { NextRequest, NextResponse } from 'next/server'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isUsableVerse, referenceMatchesCanonical } from '@/lib/bible/verse-text'

const bibleService = new BibleDataService()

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
                  return NextResponse.json({
                    success: true,
                    verses,
                    reference,
                    version,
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

      // Try to load verses one by one
      const servedVersions = new Set<string>()
      for (let verse = 1; verse <= 200; verse++) {
        try {
          const verseRef = `${book} ${chapter}:${verse}`
          const verseData = await bibleService.getVerse(verseRef, version)
          
          if (isUsableVerse(verseData)) {
            // Extract verse number from text if present
            let verseText = verseData.text.trim()
            const verseMatch = verseText.match(/^\[?(\d+)\]?\s+(.+)$/)
            
            if (verseMatch) {
              verseText = verseMatch[2].trim()
            }
            
            verses.push({
              verse: verse,
              text: verseText,
            })
            servedVersions.add(String(verseData.version || version).toUpperCase())
          } else {
            break // End of chapter
          }
        } catch (error: any) {
          // If we've loaded some verses, stop here
          if (verses.length > 0) {
            break
          }
          // If first verse fails, throw
          if (verse === 1) {
            throw error
          }
          break
        }
      }

      if (verses.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No verses found for this chapter' },
          { status: 404 }
        )
      }

      // Report the translation actually served, not the requested one. When a
      // chapter falls back per verse the set can contain e.g. ESV and WEB.
      const servedVersion =
        servedVersions.size > 0 ? Array.from(servedVersions).join('+') : String(version).toUpperCase()

      return NextResponse.json({
        success: true,
        verses,
        reference,
        version: servedVersion,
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

