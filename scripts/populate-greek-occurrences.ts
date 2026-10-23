import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import { logger } from '@/lib/logger'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Book code to full name mapping (MorphGNT format)
// The file uses 01-27 for books, NOT 61-87!
const BOOK_MAP: Record<string, string> = {
  '01': 'Matthew',
  '02': 'Mark',
  '03': 'Luke',
  '04': 'John',
  '05': 'Acts',
  '06': 'Romans',
  '07': '1 Corinthians',
  '08': '2 Corinthians',
  '09': 'Galatians',
  '10': 'Ephesians',
  '11': 'Philippians',
  '12': 'Colossians',
  '13': '1 Thessalonians',
  '14': '2 Thessalonians',
  '15': '1 Timothy',
  '16': '2 Timothy',
  '17': 'Titus',
  '18': 'Philemon',
  '19': 'Hebrews',
  '20': 'James',
  '21': '1 Peter',
  '22': '2 Peter',
  '23': '1 John',
  '24': '2 John',
  '25': '3 John',
  '26': 'Jude',
  '27': 'Revelation',
}

// Theological terms that get significance boost
const THEOLOGICAL_WORDS = new Set([
  'χριστός',
  'θεός',
  'κύριος',
  'πνεῦμα',
  'ἅγιος',
  'ἀγάπη',
  'πίστις',
  'χάρις',
  'σωτήρ',
  'βασιλεία',
])

// Key chapters for significance boost
const KEY_CHAPTERS: Record<string, number[]> = {
  'John': [1, 3, 14, 17],
  'Romans': [3, 5, 8, 12],
  '1 Corinthians': [13, 15],
  'Matthew': [5, 6, 7, 28],
  'Mark': [8, 16],
  'Luke': [15, 24],
  'Galatians': [3, 5],
  'Ephesians': [1, 2],
  'Philippians': [2, 3],
  'Colossians': [1, 2],
  'Hebrews': [1, 11],
  'Revelation': [21, 22],
}

// Word-based context tags
const WORD_TAGS: Record<string, string[]> = {
  'ἀγάπη': ['love', 'relationships'],
  'πίστις': ['faith', 'belief'],
  'ἁμαρτία': ['sin', 'forgiveness'],
  'βασιλεία': ['kingdom', 'eschatology'],
  'παραβολή': ['parable', 'teaching'],
  'συναγωγή': ['synagogue', 'judaism'],
  'εὐαγγέλιον': ['gospel', 'proclamation'],
  'χριστός': ['christology', 'messiah'],
  'θεός': ['theology', 'deity'],
  'πνεῦμα': ['spirit', 'holy_spirit'],
  'ἐκκλησία': ['church', 'community'],
  'μαθητής': ['discipleship', 'following'],
  'σταυρός': ['cross', 'crucifixion'],
  'ἀνάστασις': ['resurrection', 'eschatology'],
}

interface ParsedGreekWord {
  book: string
  chapter: number
  verse: number
  greekWord: string
  morphCode: string
  strongsNumber: string | null
  /** Every lemma form probed for the word, retained for debug logging. */
  candidates: string[]
}

class OccurrencePopulator {
  private strongsCache: Map<string, string> = new Map()
  private processedCount = 0
  private insertedCount = 0
  private errorCount = 0
  private errors: string[] = []

  /**
   * Cache all Greek word to Strong's number mappings for performance
   */
  async cacheStrongsNumbers() {
    console.log('📚 Caching Strong\'s number mappings...')
    
    // Fetch ALL Greek words (no limit)
    let allWords: any[] = []
    let page = 0
    const pageSize = 1000
    
    while (true) {
      const { data, error } = await supabase
        .from('greek_words')
        .select('lemma, strongs_number')
        .range(page * pageSize, (page + 1) * pageSize - 1)
      
      if (error) {
        throw new Error(`Failed to cache Strong's numbers: ${error.message}`)
      }
      
      if (!data || data.length === 0) {
        break
      }
      
      allWords = allWords.concat(data)
      
      if (data.length < pageSize) {
        break // Last page
      }
      
      page++
    }

    if (!allWords || allWords.length === 0) {
      throw new Error('greek_words table is empty! Populate it first.')
    }

    console.log(`📖 Found ${allWords.length} Greek words in database`)

    allWords.forEach((word: any) => {
      if (word.lemma && word.strongs_number) {
        const lemma = word.lemma.trim()
        if (!lemma) return
        
        // Store exact match (case-insensitive) - THIS IS THE PRIMARY KEY
        this.strongsCache.set(lemma.toLowerCase(), word.strongs_number)
        
        // Also store the original case (in case it matters)
        this.strongsCache.set(lemma, word.strongs_number)
        
        // Store normalized (no accents, no diacritics)
        const normalized = lemma
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
        if (normalized && normalized !== lemma.toLowerCase()) {
          this.strongsCache.set(normalized, word.strongs_number)
        }
        
        // Store with final sigma normalized (ς -> σ)
        const sigmaNormalized = normalized.replace(/ς/g, 'σ')
        if (sigmaNormalized && sigmaNormalized !== normalized) {
          this.strongsCache.set(sigmaNormalized, word.strongs_number)
        }
        
        // Store without punctuation
        const noPunct = normalized.replace(/[.,;:!?]/g, '')
        if (noPunct && noPunct !== normalized) {
          this.strongsCache.set(noPunct, word.strongs_number)
        }
      }
    })
    
    // Debug: Verify cache has common words
    const testWords = ['βίβλος', 'γένεσις', 'Ἰησοῦς', 'Χριστός']
    console.log('\n🔍 Verifying cache with test words:')
    testWords.forEach(word => {
      const found = this.strongsCache.has(word.toLowerCase())
      console.log(`   "${word}" (lowercase): ${found ? '✅' : '❌'}`)
      if (!found) {
        const normalized = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        const foundNorm = this.strongsCache.has(normalized)
        console.log(`   "${normalized}" (normalized): ${foundNorm ? '✅' : '❌'}`)
      }
    })

    console.log(`✅ Cached ${this.strongsCache.size} Strong's number mappings (with variations)`)
  }

/**
   * Parse a line from the MorphGNT file
   * Format: BOOKCHAPTERVERSE MORPH_CODE WORD_FORM LEMMA [additional forms...]
   * Example: "010101 N- ----NSF- Βίβλος Βίβλος βίβλος βίβλος"
   */
  parseMorphGNTLine(line: string): ParsedGreekWord | null {
    const trimmed = line.trim()
    if (!trimmed || trimmed.length === 0) {
      return null
    }

    // Split by whitespace (space-separated, not tab-separated!)
    const parts = trimmed.split(/\s+/)
    if (parts.length < 4) {
      return null
    }

    // First part: BOOKCHAPTERVERSE (e.g., "010101" = Matthew 1:1)
    const locationCode = parts[0]
    if (locationCode.length < 6) {
      return null
    }

    const bookCode = locationCode.substring(0, 2)
    const chapter = parseInt(locationCode.substring(2, 4), 10)
    const verse = parseInt(locationCode.substring(4, 6), 10)

    const book = BOOK_MAP[bookCode]
    if (!book || isNaN(chapter) || isNaN(verse)) {
      // Debug: Log why parsing failed
      if (this.errorCount < 3) {
        console.log(`\n🔍 Parse failed for line: ${line.substring(0, 60)}`)
        console.log(`   Book code: "${bookCode}"`)
        console.log(`   Book in map: ${book ? 'YES' : 'NO'}`)
        console.log(`   Chapter: ${chapter} (valid: ${!isNaN(chapter)})`)
        console.log(`   Verse: ${verse} (valid: ${!isNaN(verse)})`)
      }
      return null
    }

    // Parts structure: BOOKCHAPTERVERSE PART_OF_SPEECH MORPH_CODE WORD_FORM [additional forms...]
    // Example: "010101 N- ----NSF- Βίβλος Βίβλος βίβλος βίβλος"
    // parts[0] = "010101" (location)
    // parts[1] = "N-" (part of speech)
    // parts[2] = "----NSF-" (morphological code)
    // parts[3] = "Βίβλος" (word form, capitalized)
    // parts[4+] = additional forms/lemmas (usually the last one is the lemma)
    
    const partOfSpeech = parts[1] || ''
    const morphCode = parts[2] || ''
    
    // Word form starts at parts[3] - this is the actual word as it appears
    let greekWord = parts[3] || ''
    if (!greekWord) {
      return null
    }
    
    // Remove punctuation from word form
    greekWord = greekWord.replace(/[.,;·]/g, '')

    // Try to find Strong's number using the lemma
    // The lemma is usually the LAST part (dictionary form, lowercase)
    // Collect all word forms from parts[3] onwards
    const candidates: string[] = []
    for (let i = 3; i < parts.length; i++) {
      const part = parts[i]?.trim().replace(/[.,;·]/g, '')
      if (part && part.length > 0) {
        candidates.push(part)
      }
    }
    
    // The lemma is usually the last candidate (dictionary form)
    // But also try all candidates in reverse order (most likely lemma first)
    const reversedCandidates = [...candidates].reverse()
    
    // Also try the cleaned greekWord itself
    if (greekWord && !candidates.includes(greekWord)) {
      candidates.push(greekWord)
    }
    
    // `Map.get` returns `undefined` on a miss; the variable is only read behind
    // truthiness checks and normalised to `null` on return.
    let strongsNumber: string | null | undefined = null
    let matchedStrategy = ''
    
    // Try candidates in reverse order (lemma is usually last, so try it first)
    // Also try the original order
    const allCandidates = [...reversedCandidates, ...candidates]
    
    // Try each candidate with multiple matching strategies
    for (const candidate of allCandidates) {
      if (!candidate || candidate.trim().length === 0) continue
      
      const clean = candidate.trim().toLowerCase()
      
      // Strategy 1: Exact match (case-insensitive)
      strongsNumber = this.strongsCache.get(clean)
      if (strongsNumber) {
        matchedStrategy = 'exact'
        break
      }
      
      // Strategy 1b: Try original case (in case stored that way)
      strongsNumber = this.strongsCache.get(candidate.trim())
      if (strongsNumber) {
        matchedStrategy = 'exact-original-case'
        break
      }
      
      // Strategy 2: Normalized (no accents)
      const normalized = clean
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
      strongsNumber = this.strongsCache.get(normalized)
      if (strongsNumber) {
        matchedStrategy = 'normalized'
        break
      }
      
      // Strategy 3: Normalize final sigma (ς -> σ)
      const sigmaNormalized = normalized.replace(/ς/g, 'σ')
      strongsNumber = this.strongsCache.get(sigmaNormalized)
      if (strongsNumber) {
        matchedStrategy = 'sigma-normalized'
        break
      }
      
      // Strategy 4: Remove punctuation
      const noPunct = normalized.replace(/[.,;:!?]/g, '')
      strongsNumber = this.strongsCache.get(noPunct)
      if (strongsNumber) {
        matchedStrategy = 'no-punctuation'
        break
      }
      
      // Strategy 5: Remove breathing marks (rough/smooth breathing)
      const noBreathing = clean
        .replace(/[᾽᾿῀῁῍῎῏῝῞῟῭΅`´῾]/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ς/g, 'σ')
      strongsNumber = this.strongsCache.get(noBreathing)
      if (strongsNumber) {
        matchedStrategy = 'no-breathing'
        break
      }
      
      // Strategy 6: Very aggressive normalization - remove ALL diacritics
      const veryNormalized = clean
        .normalize('NFD')
        .replace(/[\u0300-\u036f\u1F00-\u1FFF]/g, '') // Remove all combining diacritics and Greek extended
        .replace(/ς/g, 'σ')
        .replace(/[.,;:!?᾽᾿῀῁῍῎῏῝῞῟῭΅`´῾]/g, '')
      strongsNumber = this.strongsCache.get(veryNormalized)
      if (strongsNumber) {
        matchedStrategy = 'very-normalized'
        break
      }
    }
    
    // Debug: Log first few failures to understand the issue
    // Check BEFORE incrementing errorCount
    if (!strongsNumber) {
      // Only log first 5 to avoid spam
      const shouldLog = this.errors.length < 5
      
      if (shouldLog) {
        const sampleCacheKeys = Array.from(this.strongsCache.keys())
          .filter(k => k.length < 20 && k.length > 0) // Only show short, non-empty keys
          .slice(0, 15)
        
        console.log(`\n🔍 Debug #${this.errors.length + 1} - No match for: "${greekWord}"`)
        console.log(`   Location: ${book} ${chapter}:${verse}`)
        console.log(`   All candidates: ${allCandidates.slice(0, 5).map(c => `"${c}"`).join(', ')}`)
        console.log(`   First candidate normalized: "${allCandidates[0]?.toLowerCase()}"`)
        
        // Check if first candidate exists in cache
        const firstCandidate = allCandidates[0]?.toLowerCase()
        if (firstCandidate) {
          const exactMatch = this.strongsCache.has(firstCandidate)
          const normalized = firstCandidate.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          const normalizedMatch = this.strongsCache.has(normalized)
          console.log(`   First candidate "${firstCandidate}" in cache (exact): ${exactMatch}`)
          console.log(`   First candidate "${normalized}" in cache (normalized): ${normalizedMatch}`)
        }
        
        console.log(`   Sample cache keys (first 10): ${sampleCacheKeys.slice(0, 10).join(', ')}`)
        
        // Try to find similar lemmas in cache
        if (allCandidates.length > 0) {
          const testWord = allCandidates[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
          const similar = sampleCacheKeys.filter(k => {
            const kNorm = k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
            return kNorm.substring(0, Math.min(4, kNorm.length)) === testWord.substring(0, Math.min(4, testWord.length))
          })
          if (similar.length > 0) {
            console.log(`   Similar in cache (first 3 chars match): ${similar.slice(0, 5).join(', ')}`)
          }
        }
      }
    }

    return {
      book,
      chapter,
      verse,
      greekWord,
      morphCode,
      strongsNumber: strongsNumber ?? null,
      candidates: allCandidates, // Include for debugging
    }
  }

  /**
   * Calculate significance score (0.0-1.0)
   */
  calculateSignificance(
    greekWord: string,
    book: string,
    chapter: number,
    verse: number
  ): number {
    let score = 0.5

    // Boost theological terms
    if (THEOLOGICAL_WORDS.has(greekWord)) {
      score += 0.3
    }

    // Boost words in key chapters
    const keyChapters = KEY_CHAPTERS[book]
    if (keyChapters && keyChapters.includes(chapter)) {
      score += 0.2
    }

    return Math.min(1.0, score)
  }

  /**
   * Generate context tags based on word and book
   */
  generateContextTags(
    greekWord: string,
    book: string,
    chapter: number,
    verse: number
  ): string[] {
    const tags: string[] = []

    // Word-based tags
    if (WORD_TAGS[greekWord]) {
      tags.push(...WORD_TAGS[greekWord])
    }

    // Book-based tags
    if (['Matthew', 'Mark', 'Luke', 'John'].includes(book)) {
      tags.push('gospel')
    } else if (book === 'Acts') {
      tags.push('church_history')
    } else if (['Romans', 'Galatians', 'Hebrews'].includes(book)) {
      tags.push('theology')
    } else if (book === 'Revelation') {
      tags.push('apocalyptic', 'eschatology')
    }

    // Remove duplicates
    return [...new Set(tags)]
  }

  /**
   * Main method to populate all occurrences
   */
  async populateOccurrences(filePath: string) {
    console.log('🚀 Starting Greek occurrences population...')
    console.log(`📖 Reading from: ${filePath}`)

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}\n\nDownload it with:\nwget https://github.com/morphgnt/sblgnt/raw/master/sblgnt.txt`)
    }

    // Cache Strong's numbers first
    await this.cacheStrongsNumbers()

    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const lines = fileContent.split('\n').filter(line => line.trim().length > 0)
    const totalLines = lines.length

    console.log(`📊 Processing ${totalLines.toLocaleString()} lines...`)

    // Process in batches for better performance
    const BATCH_SIZE = 1000
    const batches: any[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      this.processedCount++

      if (this.processedCount % 10000 === 0) {
        const percent = ((this.processedCount / totalLines) * 100).toFixed(1)
        console.log(`⏳ Progress: ${this.processedCount.toLocaleString()}/${totalLines.toLocaleString()} (${percent}%)`)
      }

      const parsed = this.parseMorphGNTLine(line)
      if (!parsed) {
        this.errorCount++
        if (this.errors.length < 10) {
          this.errors.push(`Could not parse line: ${line.substring(0, 50)}...`)
        }
        continue
      }
      
      // Debug first few matches
      if (this.insertedCount === 0 && this.errorCount < 3) {
        console.log(`\n🔍 First match attempt:`)
        console.log(`   Word: "${parsed.greekWord}"`)
        console.log(`   Candidates: ${parsed.candidates?.slice(0, 4).join(', ') || 'none'}`)
        console.log(`   Strong's found: ${parsed.strongsNumber || 'NO'}`)
        if (parsed.strongsNumber) {
          console.log(`   ✅ SUCCESS!`)
        }
      }
      
      if (!parsed.strongsNumber) {
        this.errorCount++
        if (this.errors.length < 10) {
          this.errors.push(`No Strong's for: "${parsed.greekWord}" in ${parsed.book} ${parsed.chapter}:${parsed.verse} | Candidates: ${parsed.candidates?.slice(0, 3).join(', ') || 'none'}`)
        }
        continue
      }

      const occurrence = {
        strongs_number: parsed.strongsNumber,
        book: parsed.book, // Use 'book' not 'bible_book' to match existing schema
        chapter: parsed.chapter,
        verse: parsed.verse,
        verse_text: parsed.greekWord,
        form: parsed.greekWord, // Also set 'form' for compatibility
        morphological_code: parsed.morphCode,
        context_tags: this.generateContextTags(
          parsed.greekWord,
          parsed.book,
          parsed.chapter,
          parsed.verse
        ),
        significance_score: this.calculateSignificance(
          parsed.greekWord,
          parsed.book,
          parsed.chapter,
          parsed.verse
        ),
        passage: `${parsed.book} ${parsed.chapter}:${parsed.verse}`, // Add passage for compatibility
      }

      batches.push(occurrence)

      // Insert batch when it reaches size
      if (batches.length >= BATCH_SIZE) {
        await this.insertBatch(batches)
        batches.length = 0 // Clear array
      }
    }

    // Insert remaining batch
    if (batches.length > 0) {
      await this.insertBatch(batches)
    }

    console.log('\n✅ POPULATION COMPLETE!')
    console.log(`📊 Processed: ${this.processedCount.toLocaleString()} lines`)
    console.log(`✅ Inserted: ${this.insertedCount.toLocaleString()} occurrences`)
    console.log(`❌ Errors: ${this.errorCount.toLocaleString()}`)
    console.log(`📈 Success rate: ${((this.insertedCount / this.processedCount) * 100).toFixed(1)}%`)

    if (this.errors.length > 0) {
      console.log('\n⚠️  First 10 errors:')
      this.errors.forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`)
      })
    }

    return {
      processed: this.processedCount,
      inserted: this.insertedCount,
      errors: this.errorCount,
    }
  }

  /**
   * Insert a batch of occurrences
   * Also looks up greek_word_id from strongs_number for compatibility
   */
  async insertBatch(batches: any[]) {
    try {
      // First, enrich batches with greek_word_id and passage
      const enrichedBatches = await Promise.all(
        batches.map(async (occ) => {
          // Look up greek_word_id from strongs_number
          const { data: wordData } = await supabase
            .from('greek_words')
            .select('id')
            .eq('strongs_number', occ.strongs_number)
            .single()

          return {
            ...occ,
            greek_word_id: wordData?.id || null,
            passage: `${occ.book} ${occ.chapter}:${occ.verse}`,
          }
        })
      )

      const { error } = await supabase
        .from('greek_occurrences')
        .upsert(enrichedBatches, {
          onConflict: 'strongs_number,book,chapter,verse',
          ignoreDuplicates: false,
        })

      if (error) {
        throw error
      }

      this.insertedCount += batches.length
    } catch (error: any) {
      console.error(`❌ Batch insert error: ${error.message}`)
      this.errorCount += batches.length
      // Try individual inserts as fallback
      for (const occurrence of batches) {
        try {
          // Look up greek_word_id
          const { data: wordData } = await supabase
            .from('greek_words')
            .select('id')
            .eq('strongs_number', occurrence.strongs_number)
            .single()

          const enrichedOccurrence = {
            ...occurrence,
            greek_word_id: wordData?.id || null,
            passage: `${occurrence.book} ${occurrence.chapter}:${occurrence.verse}`,
          }

          const { error: singleError } = await supabase
            .from('greek_occurrences')
            .upsert(enrichedOccurrence, {
              onConflict: 'strongs_number,book,chapter,verse',
            })

          if (!singleError) {
            this.insertedCount++
            this.errorCount--
          }
        } catch (e) {
          // Skip this occurrence
        }
      }
    }
  }
}

// Main execution
async function main() {
  const filePath = process.argv[2] || path.join(process.cwd(), 'sblgnt.txt')

  console.log('🎯 Greek Occurrences Population Script')
  console.log('=====================================\n')

  try {
    const populator = new OccurrencePopulator()
    const result = await populator.populateOccurrences(filePath)

    console.log('\n🎉 Done! Check your Supabase table for Greek occurrences!')
    console.log(`\n💡 Verify with:`)
    console.log(`   SELECT COUNT(*) FROM greek_occurrences;`)
    console.log(`   SELECT bible_book, COUNT(*) FROM greek_occurrences GROUP BY bible_book;`)

    process.exit(0)
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message)
    console.error('\n💡 Troubleshooting:')
    console.error('   1. Make sure you downloaded sblgnt.txt')
    console.error('   2. Check your Supabase credentials')
    console.error('   3. Ensure greek_words table is populated')
    process.exit(1)
  }
}

main()

