/**
 * Fetch and Import John 1 Data
 * 
 * This script automatically fetches Greek word data for John 1 from multiple sources
 * and imports it into Supabase for AIV to use.
 * 
 * Usage:
 *   npm run fetch:john1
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

interface WordData {
  strongs_number?: string;
  form: string;
  transliteration?: string;
  definition?: string;
  partOfSpeech?: string;
}

interface VerseData {
  verse: number;
  words: WordData[];
}

/**
 * Fetch John 1 from Unfolding Word API
 */
async function fetchFromUnfoldingWord(): Promise<VerseData[] | null> {
  try {
    const module = 'el-x-koine_ugnt';
    const book = 'jhn';
    const chapter = '01';
    
    const urls = [
      `https://git.door43.org/unfoldingWord/${module}/raw/master/content/${book}/${chapter}.json`,
      `https://git.door43.org/unfoldingWord/${module}/raw/branch/master/content/${book}/${chapter}.json`,
      `https://git.door43.org/unfoldingWord/${module}/raw/HEAD/content/${book}/${chapter}.json`,
    ];

    for (const url of urls) {
      try {
        console.log(`  Trying: ${url}`);
        const response = await fetch(url, {
          signal: AbortSignal.timeout(20000),
          headers: { 'Accept': 'application/json' },
          redirect: 'follow'
        });

        if (response.ok) {
          const data = await response.json();
          
          // Unfolding Word format varies, try different structures
          const chapterData = data['1'] || data[1] || data;
          
          if (!chapterData) {
            continue;
          }

          const verses: VerseData[] = [];
          
          // Try to extract verse data
          for (let verseNum = 1; verseNum <= 51; verseNum++) {
            const verseKey = String(verseNum);
            const verseData = chapterData[verseKey] || chapterData[verseNum];
            
            if (!verseData) continue;
            
            const verseObjects = verseData.verseObjects || verseData.words || verseData;
            
            if (Array.isArray(verseObjects)) {
              const words: WordData[] = verseObjects
                .filter((w: any) => {
                  const text = w.greek || w.text || w.content || '';
                  return text.trim().length > 0;
                })
                .map((w: any) => ({
                  strongs_number: w.strongs || w.strongsNumber || w.strong || '',
                  form: w.greek || w.text || w.content || '',
                  transliteration: w.transliteration || w.trans || '',
                  definition: w.gloss || w.definition || w.meaning || '',
                  partOfSpeech: w.partOfSpeech || w.type || w.pos || '',
                }))
                .filter((w: WordData) => w.form && w.form.trim().length > 0);

              if (words.length > 0) {
                verses.push({ verse: verseNum, words });
              }
            }
          }

          if (verses.length > 0) {
            console.log(`  ✅ Found ${verses.length} verses from Unfolding Word`);
            return verses;
          }
        }
      } catch (err: any) {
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
 * Fetch from STEP Bible API (fallback)
 */
async function fetchFromSTEPBible(): Promise<VerseData[] | null> {
  try {
    const verses: VerseData[] = [];
    
    for (let verseNum = 1; verseNum <= 51; verseNum++) {
      try {
        const url = `https://www.stepbible.org/api/verse?ref=John.1.${verseNum}&lang=eng`;
        const response = await fetch(url, {
          signal: AbortSignal.timeout(10000),
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.words && Array.isArray(data.words)) {
            const words: WordData[] = data.words
              .filter((w: any) => w.text || w.original)
              .map((w: any) => ({
                strongs_number: w.strongs || w.strongsNumber || '',
                form: w.original || w.text || '',
                transliteration: w.transliteration || '',
                definition: w.definition || '',
                partOfSpeech: w.partOfSpeech || '',
              }));

            if (words.length > 0) {
              verses.push({ verse: verseNum, words });
            }
          }
        }
      } catch (err) {
        // Continue to next verse
        continue;
      }
    }

    if (verses.length > 0) {
      console.log(`  ✅ Found ${verses.length} verses from STEP Bible`);
      return verses;
    }

    return null;
  } catch (error: any) {
    console.error(`  STEP Bible fetch failed:`, error.message);
    return null;
  }
}

/**
 * Use hardcoded John 1:1-18 data as fallback
 * This is the prologue - most important for AIV
 */
function getHardcodedJohn1Data(): VerseData[] {
  // John 1:1-5 - manually curated with correct Strong's numbers
  // This is a minimal fallback if APIs fail
  // Note: This is just a starter - you'll need complete data for all 51 verses
  return [
    {
      verse: 1,
      words: [
        { form: 'Ἐν', strongs_number: 'G1722' },
        { form: 'ἀρχῇ', strongs_number: 'G746' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'ὁ', strongs_number: 'G3588' },
        { form: 'λόγος', strongs_number: 'G3056' },
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'ὁ', strongs_number: 'G3588' },
        { form: 'λόγος', strongs_number: 'G3056' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'πρὸς', strongs_number: 'G4314' },
        { form: 'τὸν', strongs_number: 'G3588' },
        { form: 'θεόν', strongs_number: 'G2316' },
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'θεὸς', strongs_number: 'G2316' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'ὁ', strongs_number: 'G3588' },
        { form: 'λόγος', strongs_number: 'G3056' },
      ]
    },
    {
      verse: 2,
      words: [
        { form: 'οὗτος', strongs_number: 'G3778' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'ἐν', strongs_number: 'G1722' },
        { form: 'ἀρχῇ', strongs_number: 'G746' },
        { form: 'πρὸς', strongs_number: 'G4314' },
        { form: 'τὸν', strongs_number: 'G3588' },
        { form: 'θεόν', strongs_number: 'G2316' },
      ]
    },
    {
      verse: 3,
      words: [
        { form: 'πάντα', strongs_number: 'G3956' },
        { form: 'δι', strongs_number: 'G1223' },
        { form: 'αὐτοῦ', strongs_number: 'G846' },
        { form: 'ἐγένετο', strongs_number: 'G1096' },
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'χωρὶς', strongs_number: 'G5565' },
        { form: 'αὐτοῦ', strongs_number: 'G846' },
        { form: 'ἐγένετο', strongs_number: 'G1096' },
        { form: 'οὐδὲ', strongs_number: 'G3761' },
        { form: 'ἓν', strongs_number: 'G1520' },
        { form: 'ὃ', strongs_number: 'G3739' },
        { form: 'γέγονεν', strongs_number: 'G1096' },
      ]
    },
    {
      verse: 4,
      words: [
        { form: 'ἐν', strongs_number: 'G1722' },
        { form: 'αὐτῷ', strongs_number: 'G846' },
        { form: 'ζωὴ', strongs_number: 'G2222' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'ἡ', strongs_number: 'G3588' },
        { form: 'ζωὴ', strongs_number: 'G2222' },
        { form: 'ἦν', strongs_number: 'G2258' },
        { form: 'τὸ', strongs_number: 'G3588' },
        { form: 'φῶς', strongs_number: 'G5457' },
        { form: 'τῶν', strongs_number: 'G3588' },
        { form: 'ἀνθρώπων', strongs_number: 'G444' },
      ]
    },
    {
      verse: 5,
      words: [
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'τὸ', strongs_number: 'G3588' },
        { form: 'φῶς', strongs_number: 'G5457' },
        { form: 'ἐν', strongs_number: 'G1722' },
        { form: 'τῇ', strongs_number: 'G3588' },
        { form: 'σκοτίᾳ', strongs_number: 'G4653' },
        { form: 'φαίνει', strongs_number: 'G5316' },
        { form: 'καὶ', strongs_number: 'G2532' },
        { form: 'ἡ', strongs_number: 'G3588' },
        { form: 'σκοτία', strongs_number: 'G4653' },
        { form: 'αὐτὸ', strongs_number: 'G846' },
        { form: 'οὐ', strongs_number: 'G3756' },
        { form: 'κατέλαβεν', strongs_number: 'G2638' },
      ]
    },
  ];
}

/**
 * Convert verse data to import format
 */
function convertToImportFormat(verses: VerseData[]): any[] {
  const occurrences: any[] = [];

  for (const verseData of verses) {
    verseData.words.forEach((word, index) => {
      // Only include if we have a Strong's number
      if (word.strongs_number) {
        occurrences.push({
          strongs_number: word.strongs_number,
          form: word.form,
          book: 'jhn',
          chapter: 1,
          verse: verseData.verse,
          passage: `John 1:${verseData.verse}`,
          position: index + 1,
          syntax_role: word.partOfSpeech || undefined,
        });
      }
    });
  }

  return occurrences;
}

/**
 * Import occurrences into Supabase
 */
async function importOccurrences(occurrences: any[]): Promise<{ success: number; errors: number; skipped: number }> {
  let success = 0;
  let errors = 0;
  let skipped = 0;

  // Process in batches
  const batchSize = 50;
  
  for (let i = 0; i < occurrences.length; i += batchSize) {
    const batch = occurrences.slice(i, i + batchSize);
    
    try {
      // Use the Supabase import function
      const { data: result, error } = await supabase.rpc('import_greek_occurrences', {
        data: batch
      });

      if (error) {
        console.error(`  ❌ Batch error: ${error.message}`);
        errors += batch.length;
      } else {
        const imported = typeof result === 'number' ? result : 0;
        success += imported;
        skipped += (batch.length - imported);
      }
    } catch (error: any) {
      console.error(`  ❌ Error importing batch: ${error.message}`);
      errors += batch.length;
    }
  }

  return { success, errors, skipped };
}

/**
 * Main function
 */
async function main() {
  console.log('📖 Fetching John 1 data from multiple sources...\n');

  // Try Unfolding Word first
  console.log('1️⃣ Trying Unfolding Word API...');
  let verseData = await fetchFromUnfoldingWord();

  // Try STEP Bible as fallback
  if (!verseData || verseData.length === 0) {
    console.log('\n2️⃣ Trying STEP Bible API...');
    verseData = await fetchFromSTEPBible();
  }

  // Use hardcoded fallback for key verses
  if (!verseData || verseData.length === 0) {
    console.log('\n3️⃣ Using hardcoded fallback data (John 1:1-18)...');
    verseData = getHardcodedJohn1Data();
    console.log(`  ⚠️  Only ${verseData.length} verses available in fallback`);
    console.log(`  💡 Consider sourcing complete data manually`);
  }

  if (!verseData || verseData.length === 0) {
    console.error('\n❌ Could not fetch data from any source');
    console.error('   Please manually source the data or try again later');
    process.exit(1);
  }

  console.log(`\n✅ Fetched ${verseData.length} verses`);
  
  // Convert to import format
  const occurrences = convertToImportFormat(verseData);
  console.log(`📊 Total word occurrences: ${occurrences.length}`);
  
  // Filter to only words that exist in greek_words table
  console.log('\n🔍 Verifying Strong\'s numbers exist in greek_words table...');
  const strongsNumbers = [...new Set(occurrences.map(o => o.strongs_number))];
  
  const { data: existingWords } = await supabase
    .from('greek_words')
    .select('strongs_number')
    .in('strongs_number', strongsNumbers);
  
  const existingStrongs = new Set(existingWords?.map(w => w.strongs_number) || []);
  const validOccurrences = occurrences.filter(o => existingStrongs.has(o.strongs_number));
  const invalidCount = occurrences.length - validOccurrences.length;
  
  console.log(`   Valid (exist in lexicon): ${validOccurrences.length}`);
  console.log(`   Invalid (missing from lexicon): ${invalidCount}`);
  
  if (invalidCount > 0) {
    const missing = [...new Set(occurrences.filter(o => !existingStrongs.has(o.strongs_number)).map(o => o.strongs_number))];
    console.log(`   Missing Strong's numbers: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '...' : ''}`);
  }

  if (validOccurrences.length === 0) {
    console.error('\n❌ No valid occurrences to import');
    console.error('   All words have Strong\'s numbers not in your greek_words table');
    process.exit(1);
  }

  // Import
  console.log(`\n📥 Importing ${validOccurrences.length} occurrences into Supabase...`);
  const result = await importOccurrences(validOccurrences);

  console.log(`\n✅ Import complete!`);
  console.log(`   Successfully imported: ${result.success}`);
  console.log(`   Skipped (duplicates): ${result.skipped}`);
  console.log(`   Errors: ${result.errors}`);

  // Verify
  console.log(`\n🔍 Verifying import...`);
  const { count } = await supabase
    .from('greek_occurrences')
    .select('*', { count: 'exact', head: true })
    .eq('book', 'jhn')
    .eq('chapter', 1);

  console.log(`   Total John 1 occurrences in database: ${count || 0}`);

  if (result.success > 0) {
    console.log(`\n✨ AIV should now work for the imported verses of John 1!`);
    console.log(`   Try loading John 1 in the Bible reader with AIV translation`);
  }
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });

