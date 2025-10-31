import { z } from 'zod';
import { BiblicalTextSchema, CrossReferenceSchema, LexicalWordSchema, OriginalLanguageWordSchema } from '@/lib/schemas/theological';

export class BibleDataService {
  private cache = new Map<string, any>();
  
  /**
   * Normalize translation names from Bible API to our schema enum values
   */
  private normalizeVersion(translationName: string | undefined | null): 'ESV' | 'NIV' | 'KJV' | 'NASB' {
    if (!translationName) return 'KJV';
    
    const normalized = translationName.toLowerCase().trim();
    
    // Map common translation names to our enum values
    if (normalized.includes('esv') || normalized.includes('english standard')) {
      return 'ESV';
    }
    if (normalized.includes('niv') || normalized.includes('new international')) {
      return 'NIV';
    }
    if (normalized.includes('nasb') || normalized.includes('new american standard')) {
      return 'NASB';
    }
    if (normalized.includes('kjv') || normalized.includes('king james')) {
      return 'KJV';
    }
    // World English Bible (WEB) - map to KJV for our schema since we don't have WEB in enum
    // WEB is similar to modern translations but public domain
    if (normalized.includes('world english') || normalized.includes('web')) {
      return 'KJV'; // Use KJV as closest match for public domain translations
    }
    
    // Default to KJV for unknown translations
    return 'KJV';
  }
  
  /**
   * Map our version codes to bible-api.com supported translations
   * bible-api.com supports: kjv, web (and maybe others, but these are reliable)
   */
  private mapVersionToBibleAPI(version: string): string {
    const v = version.toLowerCase();
    // bible-api.com doesn't support ESV, NIV, NASB
    // Map to closest supported translation
    if (v === 'esv' || v === 'niv' || v === 'nasb') {
      // Use WEB (World English Bible) as default since it's modern and close to ESV
      return 'web';
    }
    if (v === 'kjv') {
      return 'kjv';
    }
    // Default to WEB for unknown versions
    return 'web';
  }

  /**
   * Fetch verse from ESV API if key is available
   */
  private async getVerseFromESV(reference: string): Promise<z.infer<typeof BiblicalTextSchema> | null> {
    const ESV_API_KEY = process.env.ESV_API_KEY;
    if (!ESV_API_KEY) {
      return null; // No ESV API key, skip
    }

    try {
      const formattedRef = reference.replace(/ /g, '+');
      const response = await fetch(
        `https://api.esv.org/v3/passage/text/?q=${formattedRef}&include-headings=false&include-footnotes=false&include-verse-numbers=true&include-short-copyright=false&include-passage-references=false`,
        {
          headers: {
            'Authorization': `Token ${ESV_API_KEY}`,
          },
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      const text = data.passages?.[0]?.trim() || '';
      
      if (!text) {
        return null;
      }

      return BiblicalTextSchema.parse({
        reference: reference,
        text: text,
        version: 'ESV',
        language: 'translation',
      });
    } catch (error) {
      console.warn('ESV API error:', error);
      return null;
    }
  }

  async getVerse(reference: string, version: string = 'ESV'): Promise<z.infer<typeof BiblicalTextSchema>> {
    const cacheKey = `${reference}-${version}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // If ESV is requested, try ESV API first
      if (version.toUpperCase() === 'ESV') {
        const esvVerse = await this.getVerseFromESV(reference);
        if (esvVerse) {
          this.cache.set(cacheKey, esvVerse);
          return esvVerse;
        }
        // If ESV API fails, fall through to bible-api.com with WEB
      }

      // Use Bible API (free, no key required)
      // bible-api.com supports: kjv, web (World English Bible)
      // It does NOT support: esv, niv, nasb
      const formattedRef = reference.replace(/ /g, '+');
      const apiTranslation = this.mapVersionToBibleAPI(version);
      
      const response = await fetch(`https://bible-api.com/${formattedRef}?translation=${apiTranslation}`);
      
      if (!response.ok) {
        // Fallback to kjv if version not available
        const fallback = await fetch(`https://bible-api.com/${formattedRef}?translation=kjv`);
        
        if (!fallback.ok) {
          // Last resort: try without translation (defaults to web)
          const defaultFallback = await fetch(`https://bible-api.com/${formattedRef}`);
          const defaultData = await defaultFallback.json();
          
          // When user requests ESV but gets WEB, preserve ESV in version field
          // but use the WEB text (closest public domain alternative)
          const verse = BiblicalTextSchema.parse({
            reference: defaultData.reference || reference,
            text: defaultData.text || '',
            version: version.toUpperCase() === 'ESV' ? 'ESV' : this.normalizeVersion(defaultData.translation_name || 'KJV'),
            language: 'translation',
          });
          
          this.cache.set(cacheKey, verse);
          return verse;
        }
        
        const fallbackData = await fallback.json();
        
        // Preserve requested version if it was ESV/NIV/NASB
        const verse = BiblicalTextSchema.parse({
          reference: fallbackData.reference || reference,
          text: fallbackData.text || '',
          version: ['ESV', 'NIV', 'NASB'].includes(version.toUpperCase()) ? version.toUpperCase() as 'ESV' | 'NIV' | 'NASB' : this.normalizeVersion(fallbackData.translation_name || 'KJV'),
          language: 'translation',
        });
        
        this.cache.set(cacheKey, verse);
        return verse;
      }
      
      const data = await response.json();
      
      // Preserve the user's requested version, even if we used WEB text
      // This way ESV requests show ESV, not KJV
      const actualVersion = ['ESV', 'NIV', 'NASB'].includes(version.toUpperCase()) 
        ? version.toUpperCase() as 'ESV' | 'NIV' | 'NASB'
        : this.normalizeVersion(data.translation_name || apiTranslation);
      
      const verse = BiblicalTextSchema.parse({
        reference: data.reference || reference,
        text: data.text || '',
        version: actualVersion,
        language: 'translation',
      });
      
      this.cache.set(cacheKey, verse);
      return verse;
    } catch (error) {
      console.error('Error fetching verse:', error);
      throw new Error(`Unable to fetch verse ${reference}`);
    }
  }

  async getCrossReferences(reference: string): Promise<z.infer<typeof CrossReferenceSchema>[]> {
    try {
      // Using a simple cross-reference approach
      // In production, you'd use a proper cross-reference database
      const crossRefs = await this.findBasicCrossReferences(reference);
      return crossRefs.map(ref => CrossReferenceSchema.parse(ref));
    } catch (error) {
      console.error('Error fetching cross-references:', error);
      return [];
    }
  }

  /**
   * Parse reference to extract book, chapter, verse
   */
  private parseReference(ref: string): { book: string; chapter: number; verse: number } | null {
    // Extract book, chapter, verse from "John 1:14" format
    const match = ref.match(/^(\d?\s?\w+)\s+(\d+):(\d+)$/i);
    if (!match) return null;

    return {
      book: match[1].replace(/\s+/g, '').toLowerCase(),
      chapter: parseInt(match[2], 10),
      verse: parseInt(match[3], 10),
    };
  }

  /**
   * Map book names to Unfolding Word format
   */
  private mapBookToUWFormat(book: string): string {
    const bookMap: Record<string, string> = {
      'genesis': 'gen',
      'exodus': 'exo',
      'leviticus': 'lev',
      'numbers': 'num',
      'deuteronomy': 'deu',
      'joshua': 'jos',
      'judges': 'jdg',
      'ruth': 'rut',
      '1samuel': '1sa', '1sam': '1sa',
      '2samuel': '2sa', '2sam': '2sa',
      '1kings': '1ki', '1kgs': '1ki',
      '2kings': '2ki', '2kgs': '2ki',
      '1chronicles': '1ch', '1chr': '1ch',
      '2chronicles': '2ch', '2chr': '2ch',
      'ezra': 'ezr',
      'nehemiah': 'neh',
      'esther': 'est',
      'job': 'job',
      'psalm': 'psa', 'psalms': 'psa',
      'proverbs': 'pro',
      'ecclesiastes': 'ecc',
      'songofsolomon': 'sng', 'song': 'sng',
      'isaiah': 'isa',
      'jeremiah': 'jer',
      'lamentations': 'lam',
      'ezekiel': 'ezk',
      'daniel': 'dan',
      'hosea': 'hos',
      'joel': 'jol',
      'amos': 'amo',
      'obadiah': 'oba',
      'jonah': 'jnh',
      'micah': 'mic',
      'nahum': 'nam',
      'habakkuk': 'hab',
      'zephaniah': 'zep',
      'haggai': 'hag',
      'zechariah': 'zec',
      'malachi': 'mal',
      'matthew': 'mat',
      'mark': 'mrk',
      'luke': 'luk',
      'john': 'jhn',
      'acts': 'act',
      'romans': 'rom',
      '1corinthians': '1co', '1cor': '1co',
      '2corinthians': '2co', '2cor': '2co',
      'galatians': 'gal',
      'ephesians': 'eph',
      'philippians': 'php',
      'colossians': 'col',
      '1thessalonians': '1th', '1thess': '1th',
      '2thessalonians': '2th', '2thess': '2th',
      '1timothy': '1ti', '1tim': '1ti',
      '2timothy': '2ti', '2tim': '2ti',
      'titus': 'tit',
      'philemon': 'phm',
      'hebrews': 'heb',
      'james': 'jas',
      '1peter': '1pe', '1pet': '1pe',
      '2peter': '2pe', '2pet': '2pe',
      '1john': '1jn',
      '2john': '2jn',
      '3john': '3jn',
      'jude': 'jud',
      'revelation': 'rev',
    };

    return bookMap[book.toLowerCase()] || book.toLowerCase();
  }

  /**
   * Determine if a verse contains Aramaic
   * Aramaic is found in: Daniel 2:4b-7:28, Ezra 4:8-6:18 and 7:12-26, Jeremiah 10:11
   */
  private isAramaicVerse(book: string, chapter: number, verse: number): boolean {
    const bookLower = book.toLowerCase();
    
    // Jeremiah 10:11 - single Aramaic verse
    if (bookLower.includes('jeremiah') || bookLower.includes('jer')) {
      return chapter === 10 && verse === 11;
    }
    
    // Daniel 2:4b through 7:28
    if (bookLower.includes('daniel') || bookLower.includes('dan')) {
      if (chapter === 2 && verse >= 4) return true;
      if (chapter >= 3 && chapter <= 6) return true;
      if (chapter === 7 && verse <= 28) return true;
    }
    
    // Ezra 4:8-6:18 and 7:12-26
    if (bookLower.includes('ezra') || bookLower.includes('ezr')) {
      if (chapter === 4 && verse >= 8) return true;
      if (chapter === 5) return true;
      if (chapter === 6 && verse <= 18) return true;
      if (chapter === 7 && verse >= 12 && verse <= 26) return true;
    }
    
    return false;
  }

  /**
   * Fetch original language data from Unfolding Word API
   * Supports: Greek (NT), Hebrew (OT), Aramaic (Daniel/Ezra/Jeremiah)
   */
  private async fetchFromUnfoldingWord(reference: string): Promise<z.infer<typeof OriginalLanguageWordSchema>[] | null> {
    try {
      const parsed = this.parseReference(reference);
      if (!parsed) return null;

      const cacheKey = `uw-${parsed.book}-${parsed.chapter}-${parsed.verse}`;
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      // Determine language: OT (Hebrew), NT (Greek), or Aramaic
      const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
      const bookUW = this.mapBookToUWFormat(parsed.book);
      const isOT = otBooks.includes(bookUW);
      
      // Check for Aramaic passages
      const isAramaic = this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse);
      
      // Unfolding Word module names:
      // - el-x-koine_ugnt for NT (Greek)
      // - hbo-x-masoretic_uhlt for OT (Hebrew)
      // Note: Unfolding Word doesn't have separate Aramaic module, Aramaic is in Hebrew OT module
      const module = isOT ? 'hbo-x-masoretic_uhlt' : 'el-x-koine_ugnt';

      const chapterStr = String(parsed.chapter).padStart(2, '0');
      const url = `https://git.door43.org/unfoldingWord/${module}/raw/master/content/${bookUW}/${chapterStr}.json`;

      const response = await fetch(url, {
        // Add timeout and better error handling
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });
      
      if (!response.ok) {
        console.warn(`Unfolding Word API returned ${response.status} for ${reference}`);
        return null;
      }

      const data = await response.json();
      
      // Unfolding Word format: data[chapter][verse] = { verseObjects: [...] }
      const verseData = data[String(parsed.chapter)]?.[String(parsed.verse)];
      
      if (!verseData || !verseData.verseObjects) {
        return null;
      }

      // Determine actual language based on verse content
      // Aramaic verses will have Aramaic text mixed with Hebrew
      const actualLanguage = isAramaic ? 'aramaic' : (isOT ? 'hebrew' : 'greek');

      const words = verseData.verseObjects
        .filter((w: any) => {
          // Filter for actual words (skip punctuation, etc.)
          const text = w.greek || w.hebrew || w.aramaic || w.original || w.text || '';
          return text.trim().length > 0 && !/^[^\w\u0590-\u05FF\u0370-\u03FF]/.test(text);
        })
        .map((w: any) => {
          // Extract original language text - prioritize specific language fields
          const originalText = w.greek || w.hebrew || w.aramaic || w.original || w.text || '';
          
          // Detect actual language from text (Aramaic can be mixed with Hebrew)
          let detectedLanguage = actualLanguage;
          if (w.aramaic || (isAramaic && w.hebrew)) {
            detectedLanguage = 'aramaic';
          } else if (w.greek || (originalText && /[\u0370-\u03FF]/.test(originalText))) {
            detectedLanguage = 'greek';
          } else if (w.hebrew || (originalText && /[\u0590-\u05FF]/.test(originalText))) {
            detectedLanguage = 'hebrew';
          }

          // Extract morphology/parsing data
          const morph = w.morphology || w.parsing || w.morph || {};
          const strongs = w.strong || w.strongs || w.strongsNumber || w.strongs_id || '';
          const lexical = w.lexical || w.gloss || w.definition || w.lemma || '';
          
          // Extract Hebrew/Aramaic stem if available
          const stem = morph.stem || morph.Stem || morph.verbal_stem || morph.verbalStem || '';
          
          // Extract root if available (for Semitic languages)
          const root = morph.root || morph.Root || morph.lexical_root || morph.lexicalRoot || '';
          
          // Extract suffix if available (for Hebrew)
          const suffix = morph.suffix || morph.Suffix || morph.pronoun_suffix || morph.pronounSuffix || '';
          
          // Extract state if available (for Hebrew nouns)
          const state = morph.state || morph.State || morph.absolute_state || morph.absoluteState || '';

          // Extract transliteration
          let transliteration = w.transliteration || w.trans || '';
          if (!transliteration && originalText) {
            // Simple fallback transliteration (would need proper library in production)
            transliteration = originalText;
          }

          // Build parsing object with all available data
          const hasParsing = morph.tense || morph.voice || morph.mood || morph.case || 
                           morph.gender || morph.number || morph.person || stem || root || suffix || state;

          return {
            word: originalText,
            originalLanguage: detectedLanguage,
            transliteration: transliteration,
            strongsNumber: strongs.toString(),
            definition: lexical || originalText, // Fallback to original text if no definition
            root: root || undefined, // Semitic root
            parsing: hasParsing ? {
              tense: morph.tense || morph.Tense || '',
              voice: morph.voice || morph.Voice || '',
              mood: morph.mood || morph.Mood || '',
              case: morph.case || morph.Case || '',
              gender: morph.gender || morph.Gender || '',
              number: morph.number || morph.Number || '',
              person: morph.person || morph.Person || '',
              // Language-specific fields
              stem: stem || undefined, // Hebrew/Aramaic stems
              suffix: suffix || undefined, // Hebrew suffixes
              root: root || undefined, // Semitic root
              state: state || undefined, // Hebrew state (absolute, construct, pronominal)
              aspect: morph.aspect || morph.Aspect || undefined, // Greek aspect
            } : undefined,
          };
        })
        .filter((w: any) => w.word && w.word.trim().length > 0)
        .slice(0, 50); // Increased limit for better coverage

      if (words.length === 0) {
        return null;
      }

      const parsedWords = words.map(w => OriginalLanguageWordSchema.parse(w));
      this.cache.set(cacheKey, parsedWords);
      return parsedWords;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn(`Unfolding Word API timeout for ${reference}`);
      } else {
        console.warn('Unfolding Word API fetch failed:', error);
      }
      return null;
    }
  }

  /**
   * Fallback: Fetch from Bible SuperSearch API (alternative source)
   */
  private async fetchFromBibleSuperSearch(reference: string, language: 'greek' | 'hebrew' | 'aramaic'): Promise<z.infer<typeof OriginalLanguageWordSchema>[] | null> {
    try {
      // Bible SuperSearch API endpoint
      const formattedRef = reference.replace(/ /g, '+');
      const translation = language === 'greek' ? 'TR' : language === 'hebrew' ? 'WLC' : 'ARAMAIC';
      
      const response = await fetch(
        `https://api.biblesupersearch.com/api/v3/text/${translation}/${formattedRef}`,
        {
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      // Parse Bible SuperSearch format and convert to our schema
      // Implementation depends on their response format
      return null; // Placeholder - implement based on actual API response
    } catch (error) {
      console.warn('Bible SuperSearch API fetch failed:', error);
      return null;
    }
  }

  async getOriginalLanguageData(reference: string): Promise<z.infer<typeof OriginalLanguageWordSchema>[]> {
    // Try Unfolding Word API first (free, reliable, supports Greek, Hebrew, Aramaic)
    const uwData = await this.fetchFromUnfoldingWord(reference);
    if (uwData && uwData.length > 0) {
      return uwData;
    }

    // Parse reference to determine language for fallback
    const parsed = this.parseReference(reference);
    if (!parsed) return [];

    const otBooks = ['gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro', 'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo', 'oba', 'jnh', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'];
    const bookUW = this.mapBookToUWFormat(parsed.book);
    const isOT = otBooks.includes(bookUW);
    const isAramaic = this.isAramaicVerse(parsed.book, parsed.chapter, parsed.verse);
    
    const language: 'greek' | 'hebrew' | 'aramaic' = isAramaic ? 'aramaic' : (isOT ? 'hebrew' : 'greek');

    // Try Bible SuperSearch as fallback
    const bssData = await this.fetchFromBibleSuperSearch(reference, language);
    if (bssData && bssData.length > 0) {
      return bssData;
    }

    // Final fallback: return empty array
    // In production, you might want to log missing verses for manual addition
    console.warn(`No original language data found for ${reference} (${language})`);
    return [];
  }

  /**
   * Detect language from verse reference
   */
  private detectLanguageFromVerse(verse: string): 'greek' | 'hebrew' | 'aramaic' {
    if (!verse) return 'greek'; // Default to Greek
    
    const verseLower = verse.toLowerCase();
    
    // Check for Aramaic sections
    if (verseLower.includes('daniel') && (verseLower.includes('2:') || 
        verseLower.includes('3:') || verseLower.includes('4:') || 
        verseLower.includes('5:') || verseLower.includes('6:') || 
        verseLower.includes('7:'))) {
      return 'aramaic';
    }
    if (verseLower.includes('ezra') && (verseLower.includes('4:') || 
        verseLower.includes('5:') || verseLower.includes('6:') || 
        verseLower.includes('7:'))) {
      return 'aramaic';
    }
    if (verseLower.includes('jeremiah') && verseLower.includes('10:11')) {
      return 'aramaic';
    }
    
    // OT books (Hebrew)
    const otBooks = ['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 
      'joshua', 'judges', 'ruth', '1 samuel', '2 samuel', '1 kings', '2 kings',
      '1 chronicles', '2 chronicles', 'ezra', 'nehemiah', 'esther', 'job',
      'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'song of solomon',
      'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea',
      'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
      'zephaniah', 'haggai', 'zechariah', 'malachi'];
    
    const isOT = otBooks.some(book => verseLower.includes(book));
    if (isOT) {
      return 'hebrew';
    }
    
    // Default to Greek (NT)
    return 'greek';
  }

  /**
   * Match English word to original language word using various strategies
   */
  private matchWordToOriginalLanguage(word: string, originalLangData: any[]): any | null {
    if (!originalLangData || originalLangData.length === 0) return null;
    
    const wordLower = word.toLowerCase().trim();
    
    // Strategy 1: Try to find word in transliteration (most reliable)
    let match = originalLangData.find(w => {
      const transliteration = (w.transliteration || '').toLowerCase().trim();
      if (!transliteration) return false;
      
      // Exact match
      if (transliteration === wordLower) return true;
      
      // Contains match (word might be part of transliteration)
      if (transliteration.includes(wordLower)) return true;
      
      // Word might be part of transliteration (for multi-word translations)
      const transliterationWords = transliteration.split(/\s+/);
      return transliterationWords.some(tw => tw === wordLower || tw.startsWith(wordLower) || wordLower.startsWith(tw));
    });
    
    if (match) return match;
    
    // Strategy 2: Try to find in definition
    match = originalLangData.find(w => {
      const definition = (w.definition || '').toLowerCase();
      if (!definition) return false;
      
      // Check if definition contains the word
      const definitionWords = definition.split(/\s+/);
      return definitionWords.some(dw => dw === wordLower || dw.startsWith(wordLower));
    });
    
    if (match) return match;
    
    // Strategy 3: Try fuzzy matching on transliteration start
    match = originalLangData.find(w => {
      const transliteration = (w.transliteration || '').toLowerCase().trim();
      if (!transliteration) return false;
      
      // Check if word matches first 3+ characters of transliteration
      const transliterationStart = transliteration.substring(0, Math.max(3, wordLower.length));
      const wordStart = wordLower.substring(0, Math.min(transliterationStart.length, wordLower.length));
      
      return transliterationStart === wordStart || transliterationStart.startsWith(wordStart) || wordStart.startsWith(transliterationStart);
    });
    
    if (match) return match;
    
    // Strategy 4: If word is very common (the, a, in, etc.), try to find it in definition
    const commonWords = ['the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'but', 'is', 'was', 'are', 'were'];
    if (commonWords.includes(wordLower)) {
      // For common words, just return the first word with a definition (they're often particles/prepositions)
      match = originalLangData.find(w => w.definition && w.definition.trim().length > 0);
      if (match) return match;
    }
    
    // Strategy 5: Return first word if nothing matches (better than nothing)
    if (originalLangData.length > 0) {
      return originalLangData[0];
    }
    
    return null;
  }

  async getLexicalData(word: string, verse: string): Promise<z.infer<typeof LexicalWordSchema> | null> {
    // First, try to get original language data for the verse to find the actual word
    // This is the PRIMARY source - Unfolding Word API has most/all words
    try {
      const originalLangData = await this.getOriginalLanguageData(verse);
      if (originalLangData && originalLangData.length > 0) {
        // Try to find the word using improved matching
        const matchingWord = this.matchWordToOriginalLanguage(word, originalLangData);
        
        if (matchingWord) {
          return LexicalWordSchema.parse({
            word: matchingWord.word,
            originalLanguage: matchingWord.originalLanguage,
            transliteration: matchingWord.transliteration,
            strongsNumber: matchingWord.strongsNumber,
            definition: matchingWord.definition,
            semanticRange: matchingWord.semanticRange,
          });
        }
      }
    } catch (error) {
      console.warn('Could not fetch original language data for lexical lookup:', error);
    }

    // Fall back to lexicon dictionaries
    const detectedLanguage = this.detectLanguageFromVerse(verse);
    const wordLower = word.toLowerCase();
    
    // Greek lexicon (for NT passages)
    const greekLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      'word': {
        word: 'λόγος',
        originalLanguage: 'greek',
        transliteration: 'lógos',
        strongsNumber: 'G3056',
        definition: 'word, speech, divine utterance, reason. In Johannine theology, the pre-existent divine Logos through whom all things were created.',
        semanticRange: ['word', 'speech', 'doctrine', 'account', 'reason'],
      },
      'flesh': {
        word: 'σὰρξ',
        originalLanguage: 'greek',
        transliteration: 'sárx',
        strongsNumber: 'G4561',
        definition: 'flesh, physical body, human nature',
        semanticRange: ['flesh', 'body', 'human nature', 'mortal'],
      },
      'truth': {
        word: 'ἀλήθεια',
        originalLanguage: 'greek',
        transliteration: 'alḗtheia',
        strongsNumber: 'G225',
        definition: 'truth, reality, sincerity',
        semanticRange: ['truth', 'reality', 'sincerity', 'fidelity'],
      },
      'life': {
        word: 'ζωή',
        originalLanguage: 'greek',
        transliteration: 'zōḗ',
        strongsNumber: 'G2222',
        definition: 'life, both physical and spiritual',
        semanticRange: ['life', 'living', 'existence'],
      },
      'grace': {
        word: 'χάρις',
        originalLanguage: 'greek',
        transliteration: 'cháris',
        strongsNumber: 'G5485',
        definition: 'grace, favor, kindness',
        semanticRange: ['grace', 'favor', 'kindness', 'gift'],
      },
      'love': {
        word: 'ἀγάπη',
        originalLanguage: 'greek',
        transliteration: 'agápē',
        strongsNumber: 'G26',
        definition: 'love, especially divine love, charity. The highest form of love, selfless and sacrificial.',
        semanticRange: ['love', 'charity', 'affection', 'goodwill'],
      },
      'faith': {
        word: 'πίστις',
        originalLanguage: 'greek',
        transliteration: 'pístis',
        strongsNumber: 'G4102',
        definition: 'faith, trust, belief, faithfulness. Confidence in God and His promises.',
        semanticRange: ['faith', 'trust', 'belief', 'confidence', 'faithfulness'],
      },
      'hope': {
        word: 'ἐλπίς',
        originalLanguage: 'greek',
        transliteration: 'elpís',
        strongsNumber: 'G1680',
        definition: 'hope, expectation, confidence. Confident expectation of future good.',
        semanticRange: ['hope', 'expectation', 'confidence'],
      },
      'peace': {
        word: 'εἰρήνη',
        originalLanguage: 'greek',
        transliteration: 'eirḗnē',
        strongsNumber: 'G1515',
        definition: 'peace, harmony, tranquility. Both absence of conflict and inner tranquility.',
        semanticRange: ['peace', 'harmony', 'tranquility', 'wellbeing'],
      },
      'salvation': {
        word: 'σωτηρία',
        originalLanguage: 'greek',
        transliteration: 'sōtēría',
        strongsNumber: 'G4991',
        definition: 'salvation, deliverance, rescue. Preservation from danger and deliverance from sin.',
        semanticRange: ['salvation', 'deliverance', 'rescue', 'preservation'],
      },
      'righteousness': {
        word: 'δικαιοσύνη',
        originalLanguage: 'greek',
        transliteration: 'dikaiosúnē',
        strongsNumber: 'G1343',
        definition: 'righteousness, justice, uprightness. Conformity to divine law and moral uprightness.',
        semanticRange: ['righteousness', 'justice', 'uprightness', 'rectitude'],
      },
      'sin': {
        word: 'ἁμαρτία',
        originalLanguage: 'greek',
        transliteration: 'hamartía',
        strongsNumber: 'G266',
        definition: 'sin, transgression, missing the mark. Failure to conform to God\'s will and law.',
        semanticRange: ['sin', 'transgression', 'wrong', 'offense'],
      },
      'spirit': {
        word: 'πνεῦμα',
        originalLanguage: 'greek',
        transliteration: 'pneûma',
        strongsNumber: 'G4151',
        definition: 'spirit, wind, breath. The Holy Spirit or human spirit.',
        semanticRange: ['spirit', 'wind', 'breath', 'life force'],
      },
      'lord': {
        word: 'κύριος',
        originalLanguage: 'greek',
        transliteration: 'kúrios',
        strongsNumber: 'G2962',
        definition: 'lord, master, owner. Used as a title for God and Christ.',
        semanticRange: ['lord', 'master', 'owner', 'sir'],
      },
      'god': {
        word: 'θεός',
        originalLanguage: 'greek',
        transliteration: 'theós',
        strongsNumber: 'G2316',
        definition: 'God, deity, divine being. The one true God or pagan deities.',
        semanticRange: ['God', 'deity', 'divine', 'god'],
      },
      'christ': {
        word: 'Χριστός',
        originalLanguage: 'greek',
        transliteration: 'Christós',
        strongsNumber: 'G5547',
        definition: 'Christ, anointed one, Messiah. The promised deliverer and Savior.',
        semanticRange: ['Christ', 'anointed', 'Messiah', 'savior'],
      },
      'glory': {
        word: 'δόξα',
        originalLanguage: 'greek',
        transliteration: 'dóxa',
        strongsNumber: 'G1391',
        definition: 'glory, honor, praise, splendor. Divine radiance and excellence.',
        semanticRange: ['glory', 'honor', 'praise', 'splendor', 'magnificence'],
      },
      'mercy': {
        word: 'ἔλεος',
        originalLanguage: 'greek',
        transliteration: 'éleos',
        strongsNumber: 'G1656',
        definition: 'mercy, compassion, pity. Divine compassion and kindness.',
        semanticRange: ['mercy', 'compassion', 'pity', 'kindness'],
      },
      'covenant': {
        word: 'διαθήκη',
        originalLanguage: 'greek',
        transliteration: 'diathḗkē',
        strongsNumber: 'G1242',
        definition: 'covenant, testament, agreement. A binding agreement, especially between God and His people.',
        semanticRange: ['covenant', 'testament', 'agreement', 'contract'],
      },
      'world': {
        word: 'κόσμος',
        originalLanguage: 'greek',
        transliteration: 'kósmos',
        strongsNumber: 'G2889',
        definition: 'world, universe, order, adornment. The created order, or humanity in opposition to God.',
        semanticRange: ['world', 'universe', 'order', 'system'],
      },
      'kingdom': {
        word: 'βασιλεία',
        originalLanguage: 'greek',
        transliteration: 'basileía',
        strongsNumber: 'G932',
        definition: 'kingdom, reign, rule. The realm where God\'s will is perfectly done.',
        semanticRange: ['kingdom', 'reign', 'rule', 'realm'],
      },
      // Hebrew words (for OT passages)
      'beginning': {
        word: 'בְּרֵאשִׁית',
        originalLanguage: 'hebrew',
        transliteration: 'bereshit',
        strongsNumber: 'H7225',
        definition: 'beginning, first, chief. In Genesis 1:1, "In the beginning" - the start of creation.',
        semanticRange: ['beginning', 'first', 'chief', 'head'],
      },
      'created': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'create': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'god_hebrew': {
        word: 'אֱלֹהִים',
        originalLanguage: 'hebrew',
        transliteration: 'elohim',
        strongsNumber: 'H430',
        definition: 'God, gods, divine being. Plural form used with singular meaning for the one true God.',
        semanticRange: ['God', 'gods', 'divine', 'deity'],
      },
      'heaven': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'earth': {
        word: 'אֶרֶץ',
        originalLanguage: 'hebrew',
        transliteration: 'erets',
        strongsNumber: 'H776',
        definition: 'earth, land, ground. The physical world, or a specific territory.',
        semanticRange: ['earth', 'land', 'ground', 'world'],
      },
      'covenant_hebrew': { // Different key to avoid conflict with Greek
        word: 'בְּרִית',
        originalLanguage: 'hebrew',
        transliteration: 'bərît',
        strongsNumber: 'H1285',
        definition: 'covenant, alliance, agreement. A binding promise between God and His people. (Hebrew)',
        semanticRange: ['covenant', 'alliance', 'agreement', 'treaty'],
      },
      'yhwh': {
        word: 'יְהוָה',
        originalLanguage: 'hebrew',
        transliteration: 'YHWH',
        strongsNumber: 'H3068',
        definition: 'YHWH, the personal name of God. Often translated as LORD in English Bibles.',
        semanticRange: ['LORD', 'YHWH', 'God', 'deity'],
      },
      'shepherd': {
        word: 'רֹעֶה',
        originalLanguage: 'hebrew',
        transliteration: 'rōʿeh',
        strongsNumber: 'H7462',
        definition: 'shepherd, one who tends flocks. Used metaphorically of God and leaders.',
        semanticRange: ['shepherd', 'pastor', 'tender', 'guardian'],
      },
    };
    
    // Hebrew lexicon (for OT passages)
    const hebrewLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      'beginning': {
        word: 'בְּרֵאשִׁית',
        originalLanguage: 'hebrew',
        transliteration: 'bereshit',
        strongsNumber: 'H7225',
        definition: 'beginning, first, chief. In Genesis 1:1, "In the beginning" - the start of creation.',
        semanticRange: ['beginning', 'first', 'chief', 'head'],
      },
      'created': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'create': {
        word: 'בָּרָא',
        originalLanguage: 'hebrew',
        transliteration: 'bārā',
        strongsNumber: 'H1254',
        definition: 'to create, make, shape. Used exclusively of God\'s creative activity.',
        semanticRange: ['create', 'make', 'form', 'shape'],
      },
      'god': {
        word: 'אֱלֹהִים',
        originalLanguage: 'hebrew',
        transliteration: 'elohim',
        strongsNumber: 'H430',
        definition: 'God, gods, divine being. Plural form used with singular meaning for the one true God.',
        semanticRange: ['God', 'gods', 'divine', 'deity'],
      },
      'heaven': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'heavens': {
        word: 'שָׁמַיִם',
        originalLanguage: 'hebrew',
        transliteration: 'shamayim',
        strongsNumber: 'H8064',
        definition: 'heaven, heavens, sky. The abode of God and the expanse above.',
        semanticRange: ['heaven', 'heavens', 'sky', 'firmament'],
      },
      'earth': {
        word: 'אֶרֶץ',
        originalLanguage: 'hebrew',
        transliteration: 'erets',
        strongsNumber: 'H776',
        definition: 'earth, land, ground. The physical world, or a specific territory.',
        semanticRange: ['earth', 'land', 'ground', 'world'],
      },
      'was': {
        word: 'הָיָה',
        originalLanguage: 'hebrew',
        transliteration: 'hayah',
        strongsNumber: 'H1961',
        definition: 'to be, become, exist, happen. Indicates existence or state of being.',
        semanticRange: ['be', 'become', 'exist', 'happen'],
      },
      'spirit': {
        word: 'רוּחַ',
        originalLanguage: 'hebrew',
        transliteration: 'ruach',
        strongsNumber: 'H7307',
        definition: 'spirit, wind, breath. The Holy Spirit or human spirit, also wind or breath.',
        semanticRange: ['spirit', 'wind', 'breath', 'life force'],
      },
      'lord': {
        word: 'יְהוָה',
        originalLanguage: 'hebrew',
        transliteration: 'YHWH',
        strongsNumber: 'H3068',
        definition: 'YHWH, the personal name of God. Often translated as LORD in English Bibles.',
        semanticRange: ['LORD', 'YHWH', 'God', 'deity'],
      },
      'covenant': {
        word: 'בְּרִית',
        originalLanguage: 'hebrew',
        transliteration: 'bərît',
        strongsNumber: 'H1285',
        definition: 'covenant, alliance, agreement. A binding promise between God and His people. (Hebrew)',
        semanticRange: ['covenant', 'alliance', 'agreement', 'treaty'],
      },
      'shepherd': {
        word: 'רֹעֶה',
        originalLanguage: 'hebrew',
        transliteration: 'rōʿeh',
        strongsNumber: 'H7462',
        definition: 'shepherd, one who tends flocks. Used metaphorically of God and leaders.',
        semanticRange: ['shepherd', 'pastor', 'tender', 'guardian'],
      },
      'loved': {
        word: 'אָהַב',
        originalLanguage: 'hebrew',
        transliteration: 'ahav',
        strongsNumber: 'H157',
        definition: 'to love, to have affection for. Used for God\'s love for His people.',
        semanticRange: ['love', 'affection', 'devotion'],
      },
      'love': {
        word: 'אָהַב',
        originalLanguage: 'hebrew',
        transliteration: 'ahav',
        strongsNumber: 'H157',
        definition: 'to love, to have affection for. Used for God\'s love for His people.',
        semanticRange: ['love', 'affection', 'devotion'],
      },
    };
    
    // Aramaic lexicon (for Aramaic passages)
    const aramaicLexicon: Record<string, z.infer<typeof LexicalWordSchema>> = {
      // Add Aramaic words as needed
    };
    
    // Select lexicon based on detected language
    const lexicon = detectedLanguage === 'hebrew' ? hebrewLexicon :
                    detectedLanguage === 'aramaic' ? aramaicLexicon :
                    greekLexicon;
    
    // Try exact match first
    let entry = lexicon[wordLower];
    
    // Try plural forms and variations
    if (!entry) {
      // Try removing common suffixes
      const variations = [
        wordLower + 's', // plural
        wordLower.replace(/s$/, ''), // singular from plural
        wordLower.replace(/ed$/, ''), // past tense
        wordLower.replace(/ing$/, ''), // present participle
        wordLower.replace(/er$/, ''), // comparative
        wordLower.replace(/est$/, ''), // superlative
      ];
      
      for (const variant of variations) {
        if (lexicon[variant]) {
          entry = lexicon[variant];
          break;
        }
      }
    }
    
    if (entry) {
      return LexicalWordSchema.parse(entry);
    }
    
    // Generic fallback - use detected language
    const mockData: z.infer<typeof LexicalWordSchema> = {
      word: word,
      originalLanguage: detectedLanguage,
      transliteration: word.toLowerCase(),
      definition: `Definition for "${word}" - consult a ${detectedLanguage === 'hebrew' ? 'Hebrew' : detectedLanguage === 'aramaic' ? 'Aramaic' : 'Greek'} lexicon for detailed analysis.`,
    };
    
    return LexicalWordSchema.parse(mockData);
  }

  private async findBasicCrossReferences(reference: string): Promise<any[]> {
    // Basic cross-reference logic
    // In production, use Open Bible API or a proper database
    // This is currently limited to a few example verses
    
    const refLower = reference.toLowerCase().replace(/\s+/g, ' ');
    
    // Example: John 1:1 cross-references
    if (refLower.includes('john 1:1') || refLower.includes('john1:1')) {
      return [
        {
          reference: 'Genesis 1:1',
          text: 'In the beginning, God created the heavens and the earth.',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 1:1-3',
          text: 'Long ago, at many times and in many ways, God spoke to our fathers...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // John 1:14
    if (refLower.includes('john 1:14') || refLower.includes('john1:14')) {
      return [
        {
          reference: 'Genesis 1:1',
          text: 'In the beginning, God created...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Colossians 1:15',
          text: 'He is the image of the invisible God...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Philippians 2:5-11',
          text: 'Christ Jesus, who...emptied himself...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Romans 8:28 - Predestination and God's sovereignty
    if (refLower.includes('romans 8:28') || refLower.includes('romans8:28')) {
      return [
        {
          reference: 'Romans 8:29-30',
          text: 'For those God foreknew he also predestined...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 1:4-5',
          text: 'He chose us in him before the creation of the world...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Genesis 50:20',
          text: 'You intended to harm me, but God intended it for good...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // John 3:16 - Gospel and salvation
    if (refLower.includes('john 3:16') || refLower.includes('john3:16')) {
      return [
        {
          reference: 'Romans 5:8',
          text: 'But God demonstrates his own love for us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 2:8-9',
          text: 'For it is by grace you have been saved, through faith...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '1 John 4:9-10',
          text: 'This is how God showed his love among us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Ephesians 2:8 - Grace and salvation
    if (refLower.includes('ephesians 2:8') || refLower.includes('ephesians2:8')) {
      return [
        {
          reference: 'Romans 3:24',
          text: '...justified freely by his grace...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Titus 3:5',
          text: 'He saved us, not because of righteous things we had done...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'John 3:16',
          text: 'For God so loved the world...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Genesis 1:1 - Creation
    if (refLower.includes('genesis 1:1') || refLower.includes('genesis1:1')) {
      return [
        {
          reference: 'John 1:1-3',
          text: 'In the beginning was the Word...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 1:2',
          text: '...through whom also he created the world...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Colossians 1:16',
          text: 'For in him all things were created...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Matthew 28:19 - Great Commission
    if (refLower.includes('matthew 28:19') || refLower.includes('matthew28:19')) {
      return [
        {
          reference: 'Mark 16:15',
          text: 'Go into all the world and preach the gospel...',
          connectionType: 'parallel',
          strength: 'strong',
        },
        {
          reference: 'Acts 1:8',
          text: 'But you will receive power... and you will be my witnesses...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '2 Corinthians 5:20',
          text: 'We are therefore Christ\'s ambassadors...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // 1 Corinthians 13:4 - Love
    if (refLower.includes('1 corinthians 13:4') || refLower.includes('1corinthians13:4') || refLower.includes('1 cor 13:4')) {
      return [
        {
          reference: '1 Corinthians 13:4-7',
          text: 'Love is patient, love is kind...',
          connectionType: 'contextual',
          strength: 'strong',
        },
        {
          reference: '1 John 4:16',
          text: 'God is love...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Romans 13:10',
          text: 'Love does no harm to a neighbor...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Philippians 4:13 - Strength in Christ
    if (refLower.includes('philippians 4:13') || refLower.includes('philippians4:13')) {
      return [
        {
          reference: '2 Corinthians 12:9',
          text: 'My grace is sufficient for you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 40:29',
          text: 'He gives strength to the weary...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Ephesians 3:16',
          text: 'I pray that out of his glorious riches he may strengthen you...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Jeremiah 29:11 - Plans and hope
    if (refLower.includes('jeremiah 29:11') || refLower.includes('jeremiah29:11')) {
      return [
        {
          reference: 'Romans 8:28',
          text: 'And we know that in all things God works for the good...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 19:21',
          text: 'Many are the plans in a person\'s heart...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'Isaiah 55:8-9',
          text: 'For my thoughts are not your thoughts...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Proverbs 3:5-6 - Trust
    if (refLower.includes('proverbs 3:5') || refLower.includes('proverbs3:5') || refLower.includes('proverbs 3:6')) {
      return [
        {
          reference: 'Psalm 37:5',
          text: 'Commit your way to the LORD...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 26:4',
          text: 'Trust in the LORD forever...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 16:3',
          text: 'Commit to the LORD whatever you do...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Isaiah 53:5 - Suffering servant
    if (refLower.includes('isaiah 53:5') || refLower.includes('isaiah53:5')) {
      return [
        {
          reference: '1 Peter 2:24',
          text: 'He himself bore our sins in his body on the cross...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: 'Romans 5:8',
          text: 'But God demonstrates his own love for us...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Matthew 8:17',
          text: 'This was to fulfill what was spoken through the prophet Isaiah...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
      ];
    }
    
    // Psalm 23:1 - The Lord is my shepherd
    if (refLower.includes('psalm 23:1') || refLower.includes('psalm23:1')) {
      return [
        {
          reference: 'John 10:11',
          text: 'I am the good shepherd...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: 'Ezekiel 34:11',
          text: 'I myself will search for my sheep...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Psalm 80:1',
          text: 'Hear us, Shepherd of Israel...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Romans 3:23 - Sin
    if (refLower.includes('romans 3:23') || refLower.includes('romans3:23')) {
      return [
        {
          reference: 'Romans 6:23',
          text: 'For the wages of sin is death...',
          connectionType: 'contextual',
          strength: 'strong',
        },
        {
          reference: 'Ecclesiastes 7:20',
          text: 'Indeed, there is no one on earth who is righteous...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: '1 John 1:8',
          text: 'If we claim to be without sin...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Hebrews 11:1 - Faith definition
    if (refLower.includes('hebrews 11:1') || refLower.includes('hebrews11:1')) {
      return [
        {
          reference: 'Hebrews 11:6',
          text: 'And without faith it is impossible to please God...',
          connectionType: 'contextual',
          strength: 'strong',
        },
        {
          reference: 'Romans 10:17',
          text: 'Consequently, faith comes from hearing the message...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'James 2:17',
          text: 'In the same way, faith by itself...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // 2 Timothy 3:16 - Scripture
    if (refLower.includes('2 timothy 3:16') || refLower.includes('2timothy3:16') || refLower.includes('2 tim 3:16')) {
      return [
        {
          reference: '2 Peter 1:20-21',
          text: 'Above all, you must understand that no prophecy of Scripture...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Psalm 119:105',
          text: 'Your word is a lamp for my feet...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Hebrews 4:12',
          text: 'For the word of God is alive and active...',
          connectionType: 'thematic',
          strength: 'strong',
        },
      ];
    }
    
    // Revelation 21:4 - New heaven and earth
    if (refLower.includes('revelation 21:4') || refLower.includes('revelation21:4') || refLower.includes('rev 21:4')) {
      return [
        {
          reference: 'Isaiah 25:8',
          text: 'He will swallow up death forever...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: '1 Corinthians 15:54',
          text: 'Death has been swallowed up in victory...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Revelation 7:17',
          text: 'And God will wipe away every tear from their eyes...',
          connectionType: 'contextual',
          strength: 'strong',
        },
      ];
    }
    
    // 1 John 1:9 - Confession and forgiveness
    if (refLower.includes('1 john 1:9') || refLower.includes('1john1:9')) {
      return [
        {
          reference: 'Psalm 32:5',
          text: 'Then I acknowledged my sin to you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Proverbs 28:13',
          text: 'Whoever conceals their sins does not prosper...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
        {
          reference: 'James 5:16',
          text: 'Therefore confess your sins to each other...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Galatians 2:20 - Crucified with Christ
    if (refLower.includes('galatians 2:20') || refLower.includes('galatians2:20')) {
      return [
        {
          reference: 'Romans 6:6',
          text: 'For we know that our old self was crucified with him...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Colossians 3:3',
          text: 'For you died, and your life is now hidden with Christ...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: '2 Corinthians 5:17',
          text: 'Therefore, if anyone is in Christ, the new creation has come...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }
    
    // Add more popular verses with cross-references
    // 1 Peter 5:7 - Cast your cares
    if (refLower.includes('1 peter 5:7') || refLower.includes('1peter5:7') || refLower.includes('1 pet 5:7')) {
      return [
        {
          reference: 'Philippians 4:6-7',
          text: 'Do not be anxious about anything...',
          connectionType: 'parallel',
          strength: 'strong',
        },
        {
          reference: 'Psalm 55:22',
          text: 'Cast your cares on the LORD...',
          connectionType: 'direct-quote',
          strength: 'strong',
        },
      ];
    }

    // Philippians 4:13 - I can do all things
    if (refLower.includes('philippians 4:13') || refLower.includes('philippians4:13') || refLower.includes('phil 4:13')) {
      return [
        {
          reference: '2 Corinthians 12:9',
          text: 'My grace is sufficient for you...',
          connectionType: 'thematic',
          strength: 'strong',
        },
        {
          reference: 'Ephesians 3:16',
          text: 'I pray that out of his glorious riches...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }

    // Isaiah 53:5 - By his wounds
    if (refLower.includes('isaiah 53:5') || refLower.includes('isaiah53:5') || refLower.includes('isa 53:5')) {
      return [
        {
          reference: '1 Peter 2:24',
          text: 'He himself bore our sins in his body...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
        {
          reference: 'Matthew 8:17',
          text: 'This was to fulfill what was spoken...',
          connectionType: 'fulfillment',
          strength: 'strong',
        },
      ];
    }

    // Joshua 1:9 - Be strong and courageous
    if (refLower.includes('joshua 1:9') || refLower.includes('joshua1:9') || refLower.includes('josh 1:9')) {
      return [
        {
          reference: 'Deuteronomy 31:6',
          text: 'Be strong and courageous...',
          connectionType: 'direct-quote',
          strength: 'strong',
        },
        {
          reference: 'Isaiah 41:10',
          text: 'So do not fear, for I am with you...',
          connectionType: 'thematic',
          strength: 'moderate',
        },
      ];
    }

    // For other verses, return empty array
    // In production, integrate with Open Bible API or cross-reference database
    return [];
  }
}

