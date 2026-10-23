/**
 * Fast Greek Translation Service
 * Uses our Strong's lexicon directly from Supabase for lightning-fast translations
 */

import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import { GREEK_TEXT_SAMPLES } from '@/data/greek-text-samples'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

interface VerseWord {
  form: string
  lemma: string
  strongsNumber: string
  transliteration: string
  definition: string
  partOfSpeech: string
  semanticDomain?: string[]
  semanticDomains?: string[] // Alias for compatibility
  frequency: number
  position: number
}

interface LexiconMatchOptions {
  skipBibleService?: boolean
}

export class FastGreekTranslationService {
  private supabase = createClient(supabaseUrl, supabaseKey)

  private readonly defaultLexiconOptions: LexiconMatchOptions = {}

  private buildOptions(options?: LexiconMatchOptions): LexiconMatchOptions {
    return {
      ...this.defaultLexiconOptions,
      ...(options || {}),
    }
  }

  /**
   * Get Greek text with full lexical data from our database
   * PRIORITY 1: Try greek_occurrences (if populated), otherwise get Strong's numbers and use greek_words directly
   */
  async getGreekTextWithLexicon(
    book: string,
    chapter: number,
    verse: number
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    try {
      // Normalize book name
      const normalizedBook = this.normalizeBook(book)
      
      // Quick check: Does greek_occurrences have ANY data for this verse?
      const { count } = await this.supabase
        .from('greek_occurrences')
        .select('*', { count: 'exact', head: true })
        .eq('book', normalizedBook)
        .eq('chapter', chapter)
        .eq('verse', verse)

      // If greek_occurrences is empty, skip it and go straight to Strong's numbers + greek_words
      if (!count || count === 0) {
        logger.info(`greek_occurrences is empty, getting Strong's numbers to use greek_words directly`)
        return await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
      }

      // greek_occurrences has data - use it with our lexicon!
      // This is the FASTEST path - everything is in our database
      const { data: occurrences, error } = await this.supabase
        .from('greek_occurrences')
        .select(`
          strongs_number,
          verse_text,
          form,
          morphological_code,
          context_tags,
          significance_score,
          position,
          greek_word_id,
          greek_words!inner (
            lemma,
            transliteration,
            strongs_number,
            definition,
            part_of_speech,
            semantic_domain,
            frequency
          )
        `)
        .eq('book', normalizedBook)
        .eq('chapter', chapter)
        .eq('verse', verse)
        .order('position', { ascending: true })

      if (error) {
        logger.warn(`Database query error: ${error.message}`)
        return await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
      }

      if (!occurrences || occurrences.length === 0) {
        return await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
      }

      // Build text and transliteration from occurrences using OUR LEXICON
      // This is the BEATING HEART - using greek_occurrences with full context!
      const words: VerseWord[] = occurrences.map((occ: any) => ({
        form: occ.verse_text || occ.form || occ.greek_words?.lemma || '',
        lemma: occ.greek_words?.lemma || '',
        strongsNumber: occ.strongs_number || occ.greek_words?.strongs_number || '',
        transliteration: occ.greek_words?.transliteration || '',
        definition: occ.greek_words?.definition || '',
        partOfSpeech: occ.greek_words?.part_of_speech || occ.morphological_code || '',
        semanticDomain: occ.greek_words?.semantic_domain || [],
        semanticDomains: occ.greek_words?.semantic_domain || [],
        frequency: occ.greek_words?.frequency || 0,
        position: occ.position || 0,
        // Additional context from occurrences
        morphologicalCode: occ.morphological_code,
        contextTags: occ.context_tags || [],
        significanceScore: occ.significance_score || 0.5,
      })).filter((w: any) => w.form && w.form.trim().length > 0)

      if (words.length === 0) {
        return await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
      }

      const text = words.map(w => w.form).join(' ')
      const transliteration = words.map(w => w.transliteration || w.lemma).join(' ')

      logger.info(`✅ Using greek_occurrences (BEATING HEART!) + greek_words for ${book} ${chapter}:${verse} - ${words.length} words`)
      return {
        text,
        transliteration,
        words,
        hasFullData: true,
      }
    } catch (error) {
      logger.error('Error fetching Greek text with lexicon:', error)
      return await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
    }
  }

  /**
   * Get Strong's numbers from external source, then use OUR LEXICON
   * FALLBACK: If we can't get Strong's numbers, get Greek text and match to our lexicon
   */
  async getGreekTextFromStrongsNumbers(
    book: string,
    chapter: number,
    verse: number,
    options: LexiconMatchOptions = this.defaultLexiconOptions,
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    // Step 1: Try to get Strong's numbers from external API
    const strongsNumbers = await this.fetchStrongsNumbersForVerse(book, chapter, verse)
    
    if (strongsNumbers && strongsNumbers.length > 0) {
      logger.info(`Got ${strongsNumbers.length} Strong's numbers, using OUR LEXICON for all data`)

      // Use OUR COMPLETE LEXICON for everything
      const { data: lexiconWords, error: lexiconError } = await this.supabase
        .from('greek_words')
        .select('strongs_number, lemma, transliteration, definition, part_of_speech, semantic_domain, frequency')
        .in('strongs_number', strongsNumbers)

      if (!lexiconError && lexiconWords && lexiconWords.length > 0) {
        const lexiconMap = new Map(
          lexiconWords.map((w: any) => [w.strongs_number, w])
        )

        const words: VerseWord[] = strongsNumbers
          .map((strongs, index): VerseWord | null => {
            const lexicon = lexiconMap.get(strongs)
            if (!lexicon) return null

            return {
              form: lexicon.lemma,
              lemma: lexicon.lemma,
              strongsNumber: lexicon.strongs_number,
              transliteration: lexicon.transliteration || '',
              definition: lexicon.definition || '',
              partOfSpeech: lexicon.part_of_speech || '',
              semanticDomain: lexicon.semantic_domain || [],
              semanticDomains: lexicon.semantic_domain || [],
              frequency: lexicon.frequency || 0,
              position: index,
            }
          })
          .filter((w): w is VerseWord => w !== null)

        if (words.length > 0) {
          const text = words.map(w => w.form).join(' ')
          const transliteration = words.map(w => w.transliteration || w.lemma).join(' ')
          logger.info(`✅ Built verse from OUR LEXICON using Strong's numbers: ${words.length} words`)
          return { text, transliteration, words, hasFullData: true }
        }
      }
    }

    // FALLBACK: Get Greek text directly and match to our lexicon by lemma
    logger.info(`No Strong's numbers available, fetching Greek text and matching to OUR LEXICON`)
    return await this.getGreekTextAndMatchToLexicon(book, chapter, verse, options)
  }

  /**
   * Get Greek text from any source and match words to OUR LEXICON
   * ULTIMATE FALLBACK: Get Greek text, then match to greek_words by lemma
   */
  private async getGreekTextFromSamples(
    book: string,
    chapter: number,
    verse: number
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    const trimmedBook = book.trim()
    const normalizedCode = this.normalizeBook(book)
    const properCased = trimmedBook
      .split(' ')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ')

    const variants = new Set<string>([
      `${trimmedBook} ${chapter}:${verse}`,
      `${properCased} ${chapter}:${verse}`,
      `${normalizedCode} ${chapter}:${verse}`,
      `${normalizedCode.toLowerCase()} ${chapter}:${verse}`,
    ])

    for (const key of variants) {
      const sample = GREEK_TEXT_SAMPLES[key]
      if (!sample) continue

      const cleanedWords = sample
        .replace(/[··,.;:!?…“”"'’‘«»()\[\]{}—–-]/g, ' ')
        .split(/\s+/)
        .map(word => word.trim())
        .filter(Boolean)

      if (cleanedWords.length === 0) {
        continue
      }

      const lexiconResult = await this.matchGreekWordsToLexicon(cleanedWords)
      if (!lexiconResult) {
        continue
      }

      return {
        text: sample,
        transliteration: lexiconResult.transliteration,
        words: lexiconResult.words,
        hasFullData: lexiconResult.hasFullData,
      }
    }

    return null
  }

  async getGreekTextAndMatchToLexicon(
    book: string,
    chapter: number,
    verse: number,
    options: LexiconMatchOptions = this.defaultLexiconOptions,
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    try {
      // Try to get Greek text from a reliable source
      // Use a public domain Greek New Testament text
      const passage = `${book} ${chapter}:${verse}`

      const sampleResult = await this.getGreekTextFromSamples(book, chapter, verse)
      if (sampleResult) {
        return sampleResult
      }
      
      // Try multiple sources for Greek text
      let greekText: string | null = null
      let greekWords: string[] = []
      
      if (!options.skipBibleService) {
        // Source 1: Try to get from a static Greek NT source or API
        // For now, we'll use BibleDataService which might have cached data
        const { BibleDataService } = await import('./bible-data-service')
        const bibleService = new BibleDataService()
        
        logger.info(`Trying BibleDataService for Greek text: ${passage}`)
        const originalLangData = await bibleService.getOriginalLanguageData(passage)
        
        if (originalLangData && originalLangData.length > 0) {
          // Extract Greek words and Strong's numbers
          greekWords = originalLangData.map(w => w.word || '').filter(Boolean)
          const strongsNumbers = originalLangData
            .map(w => w.strongsNumber)
            .filter((s): s is string => !!s && typeof s === 'string' && s.startsWith('G'))

          if (strongsNumbers.length > 0) {
            // We have Strong's numbers! Use greek_words directly!
            logger.info(`Got ${strongsNumbers.length} Strong's numbers from BibleDataService, using greek_words`)
            
            const { data: lexiconWords } = await this.supabase
              .from('greek_words')
              .select('strongs_number, lemma, transliteration, definition, part_of_speech, semantic_domain, frequency')
              .in('strongs_number', strongsNumbers)

            if (lexiconWords && lexiconWords.length > 0) {
              const lexiconMap = new Map(
                lexiconWords.map((w: any) => [w.strongs_number, w])
              )

              const enrichedWords: VerseWord[] = originalLangData.map((w, index) => {
                const lexicon = w.strongsNumber ? lexiconMap.get(w.strongsNumber) : null
                
                return {
                  form: w.word || lexicon?.lemma || '',
                  lemma: lexicon?.lemma || w.lemma || w.word || '',
                  strongsNumber: lexicon?.strongs_number || w.strongsNumber || '',
                  transliteration: lexicon?.transliteration || w.transliteration || '',
                  definition: lexicon?.definition || w.definition || '',
                  partOfSpeech: lexicon?.part_of_speech || w.parsing?.partOfSpeech || '',
                  semanticDomain: lexicon?.semantic_domain || [],
                  semanticDomains: lexicon?.semantic_domain || [],
                  frequency: lexicon?.frequency || 0,
                  position: index,
                }
              }).filter(w => w.form && w.form.trim().length > 0)

              if (enrichedWords.length > 0) {
                const text = enrichedWords.map(w => w.form).join(' ')
                const transliteration = enrichedWords.map(w => w.transliteration || w.lemma).join(' ')
                logger.info(`✅ Enriched ${enrichedWords.length} words using greek_words`)
                return { text, transliteration, words: enrichedWords, hasFullData: true }
              }
            }
          }
          
          // If we have Greek words but no Strong's, try to match by lemma
          if (greekWords.length > 0) {
            logger.info(`Got ${greekWords.length} Greek words, matching to greek_words by lemma`)
            return await this.matchGreekWordsToLexicon(greekWords)
          }
        }
      }

      // If BibleDataService failed, we're out of options
      logger.warn(`Could not get Greek text for ${passage} from any source`)
      return null
    } catch (error) {
      logger.error('Error in getGreekTextAndMatchToLexicon:', error)
      return null
    }
  }

  /**
   * Match Greek words to our lexicon by lemma
   * This is the fallback when we have Greek text but no Strong's numbers
   */
  async matchGreekWordsToLexicon(
    greekWords: string[]
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    if (greekWords.length === 0) return null

    // Get all lemmas from our lexicon for matching
    // We'll do a batch query and match in memory
    const { data: allLexiconWords } = await this.supabase
      .from('greek_words')
      .select('strongs_number, lemma, transliteration, definition, part_of_speech, semantic_domain, frequency')
      .limit(10000) // Get enough for matching

    if (!allLexiconWords || allLexiconWords.length === 0) {
      logger.warn('greek_words table is empty or inaccessible')
      return null
    }

    // Create lookup maps
    const exactLemmaMap = new Map<string, any>()
    const normalizedLemmaMap = new Map<string, any>()
    
    allLexiconWords.forEach((w: any) => {
      const lemma = w.lemma
      exactLemmaMap.set(lemma.toLowerCase(), w)
      // Also map without accents
      const normalized = lemma.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      if (!normalizedLemmaMap.has(normalized)) {
        normalizedLemmaMap.set(normalized, w)
      }
    })

    const matchedWords: VerseWord[] = []
    
    for (let i = 0; i < greekWords.length; i++) {
      const form = greekWords[i].trim()
      if (!form) continue

      // Try to match to our lexicon
      let matched: any = null
      
      // Strategy 1: Exact match (if form is a lemma)
      matched = exactLemmaMap.get(form.toLowerCase())
      
      // Strategy 2: Match without accents
      if (!matched) {
        const normalized = form.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        matched = normalizedLemmaMap.get(normalized)
      }
      
      // Strategy 3: Prefix match (for inflected forms)
      if (!matched) {
        const formStem = form.substring(0, Math.min(5, form.length)).toLowerCase()
        matched = allLexiconWords.find((w: any) => {
          const lemmaStem = w.lemma.substring(0, Math.min(5, w.lemma.length)).toLowerCase()
          return lemmaStem === formStem || form.toLowerCase().startsWith(lemmaStem) || w.lemma.toLowerCase().startsWith(formStem)
        })
      }

      if (matched) {
        matchedWords.push({
          form: form,
          lemma: matched.lemma,
          strongsNumber: matched.strongs_number,
          transliteration: matched.transliteration || '',
          definition: matched.definition || '',
          partOfSpeech: matched.part_of_speech || '',
          semanticDomain: matched.semantic_domain || [],
          semanticDomains: matched.semantic_domain || [],
          frequency: matched.frequency || 0,
          position: i,
        })
      } else {
        // No match - include word but without lexicon data
        matchedWords.push({
          form: form,
          lemma: form,
          strongsNumber: '',
          transliteration: '',
          definition: '',
          partOfSpeech: '',
          semanticDomain: [],
          semanticDomains: [],
          frequency: 0,
          position: i,
        })
      }
    }

    if (matchedWords.length === 0) return null

    const text = matchedWords.map(w => w.form).join(' ')
    const transliteration = matchedWords.map(w => w.transliteration || w.lemma).join(' ')
    const matchedCount = matchedWords.filter(w => w.strongsNumber).length

    logger.info(`✅ Matched ${matchedCount}/${matchedWords.length} words to greek_words`)
    return {
      text,
      transliteration,
      words: matchedWords,
      hasFullData: matchedCount > 0,
    }
  }

  /**
   * Fetch Strong's numbers for a verse from external APIs
   * Try multiple reliable sources
   */
  async fetchStrongsNumbersForVerse(
    book: string,
    chapter: number,
    verse: number
  ): Promise<string[]> {
    const normalizedBook = this.normalizeBook(book)
    const passage = `${book}+${chapter}:${verse}`
    
    // Try multiple sources for Strong's numbers
    const sources = [
      // Source 1: Try Unfolding Word with different URL formats
      async () => {
        const formats = [
          `https://api.unfoldingword.org/uw/txt/2.0/gnt/ugnt/v0.2/json/${normalizedBook}/${chapter}/${verse}.json`,
          `https://api.unfoldingword.org/uw/txt/2.0/gnt/ugnt/v0.2/json/${normalizedBook.toUpperCase()}/${chapter}/${verse}.json`,
        ]
        
        for (const url of formats) {
          try {
            const response = await fetch(url, { signal: AbortSignal.timeout(3000) })
            if (response.ok) {
              const contentType = response.headers.get('content-type')
              if (contentType && contentType.includes('application/json')) {
                const data = await response.json()
                if (data.verses && Array.isArray(data.verses)) {
                  const words = data.verses.flatMap((v: any) => v.words || [])
                  const strongs = words
                    .map((w: any) => w.strong || w.strongs || w.strongsNumber)
                    .filter((s: any): s is string => !!s && typeof s === 'string' && s.startsWith('G'))
                  
                  if (strongs.length > 0) {
                    logger.info(`✅ Got ${strongs.length} Strong's numbers from Unfolding Word`)
                    return strongs
                  }
                }
              }
            }
          } catch (error) {
            continue
          }
        }
        return []
      },
      // Source 2: Try Bible Gateway Greek text (they have it for many verses)
      async () => {
        try {
          // Bible Gateway doesn't have a public API, but we can try their mobile API
          const url = `https://www.biblegateway.com/passage/?search=${passage}&version=SBLGNT`
          // This won't work directly, but we can try other sources
          return []
        } catch (error) {
          return []
        }
      },
      // Source 3: Try API.Bible (if available)
      async () => {
        try {
          // API.Bible might have Greek text
          const url = `https://api.scripture.api.bible/v1/bibles/de4e12af7f28f599-02/passages/${passage}?content-type=text&include-notes=false&include-titles=false`
          // Would need API key
          return []
        } catch (error) {
          return []
        }
      },
    ]

    // Try each source
    for (const source of sources) {
      const strongs = await source()
      if (strongs && strongs.length > 0) {
        return strongs
      }
    }

    // If all fail, return empty - we'll use the fallback that gets Greek text directly
    return []
  }

  /**
   * Fallback: Get Greek text from fast public API and enrich with our lexicon
   */
  async getGreekTextWithLexiconFallback(
    book: string,
    chapter: number,
    verse: number
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
    hasFullData: boolean
  } | null> {
    // Try multiple sources
    const sources = [
      // Source 1: Bible SuperSearch API (has Strong's numbers)
      // NOTE: This API may not work reliably, so we'll skip it for now
      // async () => { return null }, // Disabled - API returns HTML
      // Source 2: Use Unfolding Word API format (we know this works sometimes)
      async () => {
        try {
          const normalizedBook = this.normalizeBook(book)
          const url = `https://api.unfoldingword.org/uw/txt/2.0/gnt/ugnt/v0.2/json/${normalizedBook}/${chapter}/${verse}.json`
          
          const response = await fetch(url, { 
            signal: AbortSignal.timeout(3000)
          })

          if (!response.ok) return null

          // Check content-type before parsing
          const contentType = response.headers.get('content-type')
          if (!contentType || !contentType.includes('application/json')) {
            logger.warn('Unfolding Word returned non-JSON response')
            return null
          }

          const data = await response.json()
          return data
        } catch (error) {
          logger.warn('Unfolding Word API failed:', error)
          return null
        }
      },
    ]

    // Try each source
    for (const source of sources) {
      try {
        const data = await source()
        if (!data) continue

        // Try to extract words with Strong's numbers
        let words: any[] = []
        let strongsNumbers: string[] = []

        // Handle different API response formats
        if (data.verses && Array.isArray(data.verses)) {
          // Unfolding Word format
          words = data.verses.flatMap((v: any) => v.words || [])
          strongsNumbers = words
            .map((w: any) => w.strong || w.strongs || w.strongsNumber)
            .filter((s: any): s is string => !!s && typeof s === 'string' && s.startsWith('G'))
        } else if (data.words && Array.isArray(data.words)) {
          // STEP Bible or similar format
          words = data.words
          strongsNumbers = words
            .map((w: any) => w.strongs || w.strongsNumber || w.strongs_number)
            .filter((s: any): s is string => !!s && typeof s === 'string' && s.startsWith('G'))
        } else {
          continue // Try next source
        }

        if (strongsNumbers.length === 0) {
          continue // No Strong's numbers, try next source
        }

        // Fetch lexical data from our lexicon (FAST - all in Supabase)
        const { data: lexiconWords, error: lexiconError } = await this.supabase
          .from('greek_words')
          .select('strongs_number, lemma, transliteration, definition, part_of_speech, semantic_domain, frequency')
          .in('strongs_number', strongsNumbers)

        if (lexiconError) {
          logger.warn('Lexicon query error:', lexiconError)
          continue
        }

        if (!lexiconWords || lexiconWords.length === 0) {
          logger.warn(`No lexicon words found for Strong's numbers: ${strongsNumbers.slice(0, 5).join(', ')}...`)
          continue
        }

        // Build lexicon map for fast lookup
        const lexiconMap = new Map(
          lexiconWords.map((w: any) => [w.strongs_number, w])
        )

        // Build words array with lexicon data
        const enrichedWords: VerseWord[] = words
          .map((w: any, index: number): VerseWord | null => {
            const strongs = w.strongs || w.strongsNumber || w.strongs_number || w.strong
            if (!strongs || !strongs.startsWith('G')) return null

            const lexicon = lexiconMap.get(strongs)
            if (!lexicon) return null

            return {
              form: w.text || w.original || w.form || w.content || lexicon.lemma,
              lemma: lexicon.lemma,
              strongsNumber: lexicon.strongs_number,
              transliteration: lexicon.transliteration || '',
              definition: lexicon.definition || '',
              partOfSpeech: lexicon.part_of_speech || '',
              semanticDomain: lexicon.semantic_domain || [],
              semanticDomains: lexicon.semantic_domain || [],
              frequency: lexicon.frequency || 0,
              position: index,
            }
          })
          .filter((w): w is VerseWord => w !== null)

        if (enrichedWords.length === 0) {
          continue // Try next source
        }

        // Build text and transliteration
        const text = enrichedWords.map(w => w.form).join(' ')
        const transliteration = enrichedWords.map(w => w.transliteration || w.lemma).join(' ')

        logger.info(`✅ Fallback success: Got ${enrichedWords.length} words from API + lexicon`)

        return {
          text,
          transliteration,
          words: enrichedWords,
          hasFullData: true,
        }
      } catch (error) {
        logger.warn('Source failed, trying next:', error)
        continue
      }
    }

    // All sources failed
    logger.warn(`All fallback sources failed for ${book} ${chapter}:${verse}`)
    return null
  }

  /**
   * Main method: Get Greek text using greek_words directly
   * Strategy: Get Strong's numbers, then query greek_words (which IS populated!)
   */
  async getGreekTextLexiconOnly(
    book: string,
    chapter: number,
    verse: number,
    options: LexiconMatchOptions = this.defaultLexiconOptions,
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
  } | null> {
    const mergedOptions = this.buildOptions(options)

    const lexiconMatched = await this.getGreekTextAndMatchToLexicon(book, chapter, verse, mergedOptions)
    if (lexiconMatched) {
      return {
        text: lexiconMatched.text,
        transliteration: lexiconMatched.transliteration,
        words: lexiconMatched.words,
      }
    }

    const fallback = await this.getGreekTextWithLexiconFallback(book, chapter, verse)
    if (fallback) {
      return {
        text: fallback.text,
        transliteration: fallback.transliteration,
        words: fallback.words,
      }
    }

    return null
  }

  async getGreekText(
    book: string,
    chapter: number,
    verse: number
  ): Promise<{
    text: string
    transliteration: string
    words: VerseWord[]
  } | null> {
    // PRIORITY 1: Try greek_occurrences (if it has data), otherwise skip to Strong's + greek_words
    const dbResult = await this.getGreekTextWithLexicon(book, chapter, verse)
    if (dbResult) {
      return dbResult
    }

    // PRIORITY 2: Get Strong's numbers, then use greek_words DIRECTLY (this is what we have!)
    // This is the PRIMARY path since greek_occurrences is empty
    const lexiconResult = await this.getGreekTextFromStrongsNumbers(book, chapter, verse)
    if (lexiconResult) {
      return lexiconResult
    }

    // PRIORITY 3: Last resort - use BibleDataService then enrich with greek_words
    logger.warn(`Could not get Strong's numbers for ${book} ${chapter}:${verse}, using BibleDataService + greek_words`)
    const fallbackResult = await this.getGreekTextAndMatchToLexicon(book, chapter, verse)
    if (fallbackResult) {
      return fallbackResult
    }

    return null
  }

  private normalizeBook(book: string): string {
    const bookMap: { [key: string]: string } = {
      'john': 'jhn',
      'matthew': 'mat',
      'mark': 'mrk',
      'luke': 'luk',
      'acts': 'act',
      'romans': 'rom',
      '1 corinthians': '1co',
      '2 corinthians': '2co',
      'galatians': 'gal',
      'ephesians': 'eph',
      'philippians': 'php',
      'colossians': 'col',
      '1 thessalonians': '1th',
      '2 thessalonians': '2th',
      '1 timothy': '1ti',
      '2 timothy': '2ti',
      'titus': 'tit',
      'philemon': 'phm',
      'hebrews': 'heb',
      'james': 'jas',
      '1 peter': '1pe',
      '2 peter': '2pe',
      '1 john': '1jn',
      '2 john': '2jn',
      '3 john': '3jn',
      'jude': 'jud',
      'revelation': 'rev',
    }

    const normalized = book.toLowerCase().trim()
    return bookMap[normalized] || normalized.slice(0, 3)
  }

  private mapBookToSTEP(book: string): string {
    const stepMap: { [key: string]: string } = {
      'john': 'John',
      'matthew': 'Matt',
      'mark': 'Mark',
      'luke': 'Luke',
      'acts': 'Acts',
      'romans': 'Rom',
      '1 corinthians': '1Cor',
      '2 corinthians': '2Cor',
      'galatians': 'Gal',
      'ephesians': 'Eph',
      'philippians': 'Phil',
      'colossians': 'Col',
      '1 thessalonians': '1Thess',
      '2 thessalonians': '2Thess',
      '1 timothy': '1Tim',
      '2 timothy': '2Tim',
      'titus': 'Titus',
      'philemon': 'Phlm',
      'hebrews': 'Heb',
      'james': 'James',
      '1 peter': '1Pet',
      '2 peter': '2Pet',
      '1 john': '1John',
      '2 john': '2John',
      '3 john': '3John',
      'jude': 'Jude',
      'revelation': 'Rev',
    }

    const normalized = book.toLowerCase().trim()
    return stepMap[normalized] || book
  }
}

export const fastGreekTranslation = new FastGreekTranslationService()

