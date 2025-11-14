import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import Database from 'better-sqlite3'
import * as fs from 'fs'
import * as path from 'path'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Book code to full name mapping
const BOOK_MAP: Record<string, string> = {
  '40': 'Matthew',
  '41': 'Mark',
  '42': 'Luke',
  '43': 'John',
  '44': 'Acts',
  '45': 'Romans',
  '46': '1 Corinthians',
  '47': '2 Corinthians',
  '48': 'Galatians',
  '49': 'Ephesians',
  '50': 'Philippians',
  '51': 'Colossians',
  '52': '1 Thessalonians',
  '53': '2 Thessalonians',
  '54': '1 Timothy',
  '55': '2 Timothy',
  '56': 'Titus',
  '57': 'Philemon',
  '58': 'Hebrews',
  '59': 'James',
  '60': '1 Peter',
  '61': '2 Peter',
  '62': '1 John',
  '63': '2 John',
  '64': '3 John',
  '65': 'Jude',
  '66': 'Revelation',
}

class SQLiteOccurrencePopulator {
  private strongsCache: Map<string, string> = new Map()
  private processedCount = 0
  private insertedCount = 0
  private errorCount = 0
  private errors: string[] = []

  async initializeCache() {
    console.log('📚 Caching Strong\'s number mappings...')
    
    let allWords: any[] = []
    let page = 0
    const pageSize = 1000
    
    while (true) {
      const { data, error } = await supabase
        .from('greek_words')
        .select('lemma, strongs_number')
        .range(page * pageSize, (page + 1) * pageSize - 1)
      
      if (error || !data || data.length === 0) break
      
      allWords = allWords.concat(data)
      if (data.length < pageSize) break
      page++
    }

    console.log(`📖 Found ${allWords.length} Greek words in database`)

    allWords.forEach((word: any) => {
      if (word.lemma && word.strongs_number) {
        const lemma = word.lemma.trim()
        if (!lemma) return
        
        this.strongsCache.set(lemma.toLowerCase(), word.strongs_number)
        this.strongsCache.set(lemma, word.strongs_number)
        
        const normalized = lemma
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
        if (normalized && normalized !== lemma.toLowerCase()) {
          this.strongsCache.set(normalized, word.strongs_number)
        }
      }
    })

    console.log(`✅ Cached ${this.strongsCache.size} Strong's number mappings\n`)
  }

  async populateFromSQLite(dbPath: string) {
    console.log('🚀 Starting population from SQLite database...')
    console.log(`📖 Reading from: ${dbPath}\n`)

    if (!fs.existsSync(dbPath)) {
      throw new Error(`Database not found: ${dbPath}\n\nDownload it with:\ncurl -L -o sblgnt.sqlite "https://github.com/biblicalhumanities/greek-new-testament/raw/master/syntax-trees/sblgnt.sqlite"`)
    }

    await this.initializeCache()

    const db = new Database(dbPath, { readonly: true })

    // Check what tables exist
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
    console.log('📊 Database tables:', tables.map((t: any) => t.name).join(', '))

    // Try to find the words/occurrences table
    // Common table names: words, occurrences, greek_words, etc.
    let wordsTable = null
    const possibleTables = ['words', 'occurrences', 'greek_words', 'word', 'verse_words', 'morphgnt']
    
    for (const tableName of possibleTables) {
      try {
        const test = db.prepare(`SELECT COUNT(*) as count FROM ${tableName} LIMIT 1`).get()
        if (test) {
          wordsTable = tableName
          console.log(`✅ Found words table: ${wordsTable}`)
          break
        }
      } catch (e) {
        // Table doesn't exist, try next
      }
    }

    if (!wordsTable) {
      // List all tables and their schemas
      console.log('\n📋 Available tables and their schemas:')
      for (const table of tables as any[]) {
        try {
          const schema = db.prepare(`PRAGMA table_info(${table.name})`).all()
          console.log(`\n${table.name}:`)
          schema.forEach((col: any) => {
            console.log(`  - ${col.name} (${col.type})`)
          })
        } catch (e) {
          // Skip
        }
      }
      throw new Error('Could not find words table. Please check the table structure above.')
    }

    // Get sample row to understand structure
    const sample = db.prepare(`SELECT * FROM ${wordsTable} LIMIT 1`).get() as any
    console.log('\n📋 Sample row structure:')
    if (sample) {
      Object.keys(sample).forEach(key => {
        console.log(`  ${key}: ${sample[key]}`)
      })
    }

    // Query all words
    const allWords = db.prepare(`SELECT * FROM ${wordsTable}`).all() as any[]
    console.log(`\n📊 Found ${allWords.length} word occurrences in database`)

    const BATCH_SIZE = 1000
    const batches: any[] = []

    for (const word of allWords) {
      this.processedCount++

      if (this.processedCount % 10000 === 0) {
        const percent = ((this.processedCount / allWords.length) * 100).toFixed(1)
        console.log(`⏳ Progress: ${this.processedCount.toLocaleString()}/${allWords.length.toLocaleString()} (${percent}%)`)
      }

      // Map database columns to our schema
      // Common column names: book, chapter, verse, word, lemma, strongs, morph, etc.
      const bookCode = word.book_id || word.book || word.book_code || word.booknum
      const book = BOOK_MAP[bookCode] || BOOK_MAP[String(bookCode)]
      
      if (!book) {
        this.errorCount++
        if (this.errors.length < 10) {
          this.errors.push(`Unknown book code: ${bookCode} for word: ${JSON.stringify(word)}`)
        }
        continue
      }

      const chapter = word.chapter || word.chap || word.ch
      const verse = word.verse || word.vs || word.v
      const greekWord = word.word || word.text || word.form || word.greek || word.lemma
      const lemma = word.lemma || word.lexeme || word.dictionary_form || greekWord
      const morphCode = word.morph || word.parsing || word.morphology || word.morph_code || ''
      const strongsNumber = word.strongs || word.strongs_number || word.strong || null

      if (!greekWord || !chapter || !verse) {
        this.errorCount++
        continue
      }

      // Try to find Strong's number if not provided
      let finalStrongs = strongsNumber
      if (!finalStrongs && lemma) {
        finalStrongs = this.strongsCache.get(lemma.toLowerCase()) || 
                      this.strongsCache.get(lemma) ||
                      null
      }

      if (!finalStrongs) {
        this.errorCount++
        if (this.errors.length < 10) {
          this.errors.push(`No Strong's for: "${greekWord}" (lemma: "${lemma}") in ${book} ${chapter}:${verse}`)
        }
        continue
      }

      // Ensure Strong's number format (add G prefix if needed)
      if (!finalStrongs.startsWith('G') && !finalStrongs.startsWith('H')) {
        finalStrongs = `G${finalStrongs}`
      }

      batches.push({
        strongs_number: finalStrongs,
        book: book,
        chapter: parseInt(String(chapter), 10),
        verse: parseInt(String(verse), 10),
        verse_text: String(greekWord),
        form: String(greekWord),
        morphological_code: String(morphCode || ''),
        context_tags: [],
        significance_score: 0.5,
        passage: `${book} ${chapter}:${verse}`,
      })

      // Insert batch when full
      if (batches.length >= BATCH_SIZE) {
        await this.insertBatch(batches)
        batches.length = 0
      }
    }

    // Insert remaining
    if (batches.length > 0) {
      await this.insertBatch(batches)
    }

    db.close()

    console.log('\n✅ POPULATION COMPLETE!')
    console.log(`📊 Processed: ${this.processedCount.toLocaleString()} words`)
    console.log(`✅ Inserted: ${this.insertedCount.toLocaleString()} occurrences`)
    console.log(`❌ Errors: ${this.errorCount.toLocaleString()}`)
    console.log(`📈 Success rate: ${((this.insertedCount / this.processedCount) * 100).toFixed(1)}%`)

    if (this.errors.length > 0) {
      console.log('\n⚠️  First 10 errors:')
      this.errors.slice(0, 10).forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`)
      })
    }

    return {
      processed: this.processedCount,
      inserted: this.insertedCount,
      errors: this.errorCount,
    }
  }

  async insertBatch(batches: any[]) {
    try {
      // Look up greek_word_id for each occurrence
      const enrichedBatches = await Promise.all(
        batches.map(async (occ) => {
          const { data: wordData } = await supabase
            .from('greek_words')
            .select('id')
            .eq('strongs_number', occ.strongs_number)
            .single()

          return {
            ...occ,
            greek_word_id: wordData?.id || null,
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
    }
  }
}

async function main() {
  const dbPath = process.argv[2] || path.join(process.cwd(), 'sblgnt.sqlite')

  console.log('🎯 Greek Occurrences Population from SQLite')
  console.log('==========================================\n')

  try {
    const populator = new SQLiteOccurrencePopulator()
    const result = await populator.populateFromSQLite(dbPath)

    console.log('\n🎉 Done! Check your Supabase table for Greek occurrences!')
    console.log(`\n💡 Verify with:`)
    console.log(`   SELECT COUNT(*) FROM greek_occurrences;`)
    console.log(`   SELECT book, COUNT(*) FROM greek_occurrences GROUP BY book;`)

    process.exit(0)
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message)
    process.exit(1)
  }
}

main()




