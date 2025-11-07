/**
 * Populate Original Language Verse Occurrences
 * Fetches Greek/Hebrew text from external APIs and stores in database
 * This is what AIV needs to translate from original languages
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface VerseToIngest {
  book: string;
  chapter: number;
  verse: number;
  language: 'greek' | 'hebrew';
}

// Start with John 1 (most requested for AIV)
const VERSES_TO_INGEST: VerseToIngest[] = [
  // John 1:1-18 (Prologue)
  { book: 'jhn', chapter: 1, verse: 1, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 2, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 3, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 4, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 5, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 6, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 7, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 8, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 9, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 10, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 11, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 12, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 13, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 14, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 15, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 16, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 17, language: 'greek' },
  { book: 'jhn', chapter: 1, verse: 18, language: 'greek' },
  // Add more verses as needed
];

/**
 * Fetch Greek text from Unfolding Word API
 */
async function fetchFromUnfoldingWord(book: string, chapter: number, verse: number): Promise<any[] | null> {
  try {
    const module = 'el-x-koine_ugnt'; // Greek New Testament
    const chapterStr = String(chapter).padStart(2, '0');
    
    // Try multiple URL formats
    const urls = [
      `https://git.door43.org/unfoldingWord/${module}/raw/master/content/${book}/${chapterStr}.json`,
      `https://git.door43.org/unfoldingWord/${module}/raw/branch/master/content/${book}/${chapterStr}.json`,
      `https://git.door43.org/unfoldingWord/${module}/raw/HEAD/content/${book}/${chapterStr}.json`,
    ];

    for (const url of urls) {
      try {
        console.log(`  Trying Unfolding Word: ${url}`);
        const response = await fetch(url, {
          signal: AbortSignal.timeout(15000),
          headers: { 'Accept': 'application/json' },
          redirect: 'follow'
        });

        if (response.ok) {
          const data = await response.json();
          
          // Unfolding Word format: data[chapter][verse] = { verseObjects: [...] }
          const verseData = data[String(chapter)]?.[String(verse)];
          
          if (verseData && verseData.verseObjects && Array.isArray(verseData.verseObjects)) {
            // Transform to word format
            const words = verseData.verseObjects
              .filter((w: any) => {
                const text = w.greek || w.text || '';
                return text.trim().length > 0 && !/^[^\w\u0370-\u03FF]/.test(text);
              })
              .map((w: any, index: number) => ({
                original: w.greek || w.text || '',
                text: w.greek || w.text || '',
                transliteration: w.transliteration || '',
                strongs: w.strongs || w.strongsNumber || '',
                definition: w.gloss || w.definition || '',
                partOfSpeech: w.partOfSpeech || w.type || '',
                position: index
              }));

            if (words.length > 0) {
              console.log(`  ✅ Found ${words.length} words from Unfolding Word`);
              return words;
            }
          }
        }
      } catch (err: any) {
        // Try next URL
        console.log(`    Failed: ${err.message}`);
        continue;
      }
    }

    return null;
  } catch (error: any) {
    console.error(`  Unfolding Word fetch failed:`, error.message);
    return null;
  }
}

/**
 * Process and store verse occurrences
 */
async function ingestVerse(verse: VerseToIngest) {
  const reference = `${verse.book} ${verse.chapter}:${verse.verse}`;
  console.log(`\n📖 Processing ${reference} (${verse.language})...`);

  // Fetch from Unfolding Word (more reliable than STEP Bible)
  const words = await fetchFromUnfoldingWord(verse.book, verse.chapter, verse.verse);

  if (!words || words.length === 0) {
    console.log(`  ⚠️  No data found for ${reference}`);
    return { success: false, reason: 'no_data' };
  }

  console.log(`  ✅ Found ${words.length} words`);

  // Get or create word records and store occurrences
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const originalText = word.original || word.text || '';
    const strongsNumber = word.strongs || word.strongsNumber || '';

    if (!originalText || originalText.trim().length === 0) {
      continue; // Skip empty words
    }

    try {
      if (verse.language === 'greek') {
        // Find or create Greek word
        let greekWordId: string | null = null;

        if (strongsNumber) {
          const { data: existingWord } = await supabase
            .from('greek_words')
            .select('id')
            .eq('strongs_number', strongsNumber)
            .single();

          if (existingWord) {
            greekWordId = existingWord.id;
          } else {
            // Create word if doesn't exist (minimal data)
            const { data: newWord, error: createError } = await supabase
              .from('greek_words')
              .insert({
                strongs_number: strongsNumber,
                lemma: originalText,
                transliteration: word.transliteration || '',
                definition: word.definition || word.gloss || originalText,
                part_of_speech: word.partOfSpeech || 'unknown',
                frequency: 1
              })
              .select('id')
              .single();

            if (newWord && !createError) {
              greekWordId = newWord.id;
            }
          }
        }

        if (greekWordId) {
          // Insert occurrence
          const { error: occError } = await supabase
            .from('greek_occurrences')
            .upsert({
              greek_word_id: greekWordId,
              passage: reference,
              book: verse.book,
              chapter: verse.chapter,
              verse: verse.verse,
              form: originalText,
              position: i
            }, {
              onConflict: 'greek_word_id,passage'
            });

          if (!occError) {
            successCount++;
          } else {
            console.error(`  ❌ Error inserting occurrence: ${occError.message}`);
            errorCount++;
          }
        }
      } else if (verse.language === 'hebrew') {
        // Similar for Hebrew (implement as needed)
        console.log(`  ⚠️  Hebrew ingestion not fully implemented yet`);
      }
    } catch (error: any) {
      console.error(`  ❌ Error processing word ${i}: ${error.message}`);
      errorCount++;
    }
  }

  if (successCount > 0) {
    console.log(`  ✅ Stored ${successCount} occurrences for ${reference}`);
    return { success: true, count: successCount };
  }

  return { success: false, reason: 'insert_failed', errors: errorCount };
}

/**
 * Main ingestion function
 */
async function main() {
  console.log('🚀 Starting Original Language Verse Occurrence Ingestion');
  console.log(`📊 Processing ${VERSES_TO_INGEST.length} verses...\n`);
  console.log('⚠️  NOTE: External APIs (Unfolding Word, STEP Bible) may be unreliable.');
  console.log('   If ingestion fails, consider:\n');
  console.log('   1. Using a commercial Bible data API (Logos, BibleWorks, etc.)');
  console.log('   2. Purchasing a Strong\'s dictionary dataset');
  console.log('   3. Using public domain sources and importing manually\n');

  let totalSuccess = 0;
  let totalErrors = 0;

  for (const verse of VERSES_TO_INGEST) {
    const result = await ingestVerse(verse);
    if (result.success) {
      totalSuccess++;
    } else {
      totalErrors++;
      console.log(`   💡 Tip: Check if verse ${verse.book} ${verse.chapter}:${verse.verse} exists in external sources`);
    }

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log(`\n🎉 Ingestion Complete!`);
  console.log(`✅ Success: ${totalSuccess}`);
  console.log(`❌ Errors: ${totalErrors}`);
  console.log(`📊 Total: ${VERSES_TO_INGEST.length}`);
  
  if (totalSuccess === 0) {
    console.log(`\n⚠️  No data was ingested. External APIs may be down.`);
    console.log(`   AIV will fall back to external APIs at runtime, but may be slower.`);
  }
  
  console.log('');
}

main().catch(console.error);

