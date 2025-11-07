/**
 * Phased Hebrew Data Import
 * Import Hebrew words and occurrences progressively, book by book
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// PHASE CONFIGURATION
// ============================================================================

/**
 * Define which books/chapters to import in each phase
 * Update this as you progress through imports
 */
const IMPORT_PHASES = {
  phase1_torah: {
    name: 'Phase 1: Torah (Genesis - Deuteronomy)',
    books: ['gen', 'exo', 'lev', 'num', 'deu'],
    priority: 1, // Start here - foundational books
    estimatedVerses: 5853,
    estimatedOccurrences: 110000
  },
  phase2_history: {
    name: 'Phase 2: Historical Books (Joshua - Esther)',
    books: ['jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est'],
    priority: 2,
    estimatedVerses: 7669,
    estimatedOccurrences: 145000
  },
  phase3_wisdom: {
    name: 'Phase 3: Wisdom Literature (Job - Song of Songs)',
    books: ['job', 'psa', 'pro', 'ecc', 'sng'],
    priority: 3,
    estimatedVerses: 3186,
    estimatedOccurrences: 82000
  },
  phase4_major_prophets: {
    name: 'Phase 4: Major Prophets (Isaiah - Daniel)',
    books: ['isa', 'jer', 'lam', 'ezk', 'dan'],
    priority: 4,
    estimatedVerses: 4701,
    estimatedOccurrences: 97000
  },
  phase5_minor_prophets: {
    name: 'Phase 5: Minor Prophets (Hosea - Malachi)',
    books: ['hos', 'jol', 'amo', 'oba', 'jon', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal'],
    priority: 5,
    estimatedVerses: 1736,
    estimatedOccurrences: 35000
  }
};

// Book name to abbreviation mapping
const BOOK_ABBREVIATIONS: { [key: string]: string } = {
  'genesis': 'gen', 'exodus': 'exo', 'leviticus': 'lev', 'numbers': 'num',
  'deuteronomy': 'deu', 'joshua': 'jos', 'judges': 'jdg', 'ruth': 'rut',
  '1 samuel': '1sa', '2 samuel': '2sa', '1 kings': '1ki', '2 kings': '2ki',
  '1 chronicles': '1ch', '2 chronicles': '2ch', 'ezra': 'ezr', 'nehemiah': 'neh',
  'esther': 'est', 'job': 'job', 'psalm': 'psa', 'psalms': 'psa',
  'proverbs': 'pro', 'ecclesiastes': 'ecc', 'song of songs': 'sng',
  'isaiah': 'isa', 'jeremiah': 'jer', 'lamentations': 'lam', 'ezekiel': 'ezk',
  'daniel': 'dan', 'hosea': 'hos', 'joel': 'jol', 'amos': 'amo',
  'obadiah': 'oba', 'jonah': 'jon', 'micah': 'mic', 'nahum': 'nah',
  'habakkuk': 'hab', 'zephaniah': 'zep', 'haggai': 'hag', 'zechariah': 'zec',
  'malachi': 'mal'
};

// ============================================================================
// IMPLEMENTATION FUNCTIONS
// ============================================================================

/**
 * Import Hebrew words dictionary
 * Run this ONCE - it imports all word definitions
 */
async function importHebrewWords(wordsData: any[]) {
  console.log(`\n📚 Importing Hebrew Words Dictionary...`);
  console.log(`   Total words: ${wordsData.length}`);
  
  const batchSize = 100;
  let imported = 0;
  let errors = 0;

  for (let i = 0; i < wordsData.length; i += batchSize) {
    const batch = wordsData.slice(i, i + batchSize);
    
    try {
      // Use the import function from your migration
      const { data, error } = await supabase
        .rpc('import_hebrew_words', { data: batch });

      if (error) {
        console.error(`   ❌ Batch ${i / batchSize + 1} failed:`, error.message);
        errors++;
      } else {
        imported += batch.length;
        process.stdout.write(`\r   ✅ Imported: ${imported}/${wordsData.length}`);
      }
    } catch (err: any) {
      console.error(`   ❌ Error:`, err.message);
      errors++;
    }
  }

  console.log(`\n   ✅ Dictionary import complete: ${imported} words, ${errors} errors\n`);
  return { imported, errors };
}

/**
 * Import Hebrew occurrences for specific books/chapters
 */
async function importHebrewOccurrences(occurrencesData: any[], phase: string) {
  console.log(`\n📖 Importing Hebrew Occurrences for ${phase}...`);
  console.log(`   Total occurrences: ${occurrencesData.length}`);
  
  const batchSize = 500;
  let imported = 0;
  let errors = 0;

  for (let i = 0; i < occurrencesData.length; i += batchSize) {
    const batch = occurrencesData.slice(i, i + batchSize);
    
    try {
      const { data, error } = await supabase
        .rpc('import_hebrew_occurrences', { data: batch });

      if (error) {
        console.error(`   ❌ Batch ${i / batchSize + 1} failed:`, error.message);
        errors++;
      } else {
        imported += batch.length;
        if (i % (batchSize * 10) === 0) {
          process.stdout.write(`\r   ✅ Imported: ${imported}/${occurrencesData.length}`);
        }
      }
    } catch (err: any) {
      console.error(`   ❌ Error:`, err.message);
      errors++;
    }
  }

  console.log(`\n   ✅ Occurrences import complete: ${imported} imported, ${errors} errors\n`);
  return { imported, errors };
}

/**
 * Check what's already imported
 */
async function checkProgress() {
  console.log('\n📊 Checking Import Progress...\n');

  // Check Hebrew words
  const { count: wordCount } = await supabase
    .from('hebrew_words')
    .select('*', { count: 'exact', head: true });

  console.log(`   Hebrew Words: ${wordCount || 0} / ~8,500 (${((wordCount || 0) / 8500 * 100).toFixed(1)}%)`);

  // Check occurrences by book
  const { data: bookStats } = await supabase
    .from('hebrew_occurrences')
    .select('book')
    .then(({ data, error }) => {
      if (error) return { data: null };
      const counts: { [key: string]: number } = {};
      data?.forEach(item => {
        counts[item.book] = (counts[item.book] || 0) + 1;
      });
      return { data: counts };
    });

  if (bookStats) {
    console.log(`\n   Occurrences by Book:`);
    const sortedBooks = Object.entries(bookStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);
    
    sortedBooks.forEach(([book, count]) => {
      console.log(`     ${book}: ${count.toLocaleString()}`);
    });
  }

  const { count: totalOccurrences } = await supabase
    .from('hebrew_occurrences')
    .select('*', { count: 'exact', head: true });

  console.log(`\n   Total Occurrences: ${(totalOccurrences || 0).toLocaleString()} / ~430,000`);
  console.log('');
}

/**
 * Main function - customize based on your data source
 */
async function main() {
  console.log('🚀 Hebrew Data Phased Import');
  console.log('═══════════════════════════════════════════════════\n');

  // Show available phases
  console.log('Available Import Phases:\n');
  Object.entries(IMPORT_PHASES).forEach(([key, phase]) => {
    console.log(`  ${phase.priority}. ${phase.name}`);
    console.log(`     Books: ${phase.books.join(', ')}`);
    console.log(`     Estimated: ${phase.estimatedVerses.toLocaleString()} verses, ${phase.estimatedOccurrences.toLocaleString()} occurrences\n`);
  });

  // Check current progress
  await checkProgress();

  console.log('═══════════════════════════════════════════════════');
  console.log('\n📝 HOW TO USE:\n');
  console.log('1. Import Hebrew words dictionary ONCE (all ~8,500 words)');
  console.log('2. Import occurrences phase by phase:');
  console.log('   - Start with Phase 1 (Torah) - most foundational');
  console.log('   - Move to next phase when ready');
  console.log('   - Use checkProgress() to see what\'s imported\n');
  console.log('3. Customize this script with your data source:\n');
  console.log('   importHebrewWords(yourWordsArray)');
  console.log('   importHebrewOccurrences(yourOccurrencesArray, "phase1_torah")\n');
  console.log('═══════════════════════════════════════════════════\n');
}

main().catch(console.error);

