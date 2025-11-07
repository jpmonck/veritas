/**
 * Import John 1 Greek Occurrence Data
 * 
 * This script imports verse-level Greek word data for John 1
 * into the greek_occurrences table.
 * 
 * Usage:
 *   npm run import:john1 <path-to-json-file>
 * 
 * Example:
 *   npm run import:john1 ./data/john1-complete.json
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface WordOccurrence {
  strongs_number: string; // e.g., "G3056"
  form: string; // Greek word as it appears: "λόγος"
  book: string; // "jhn"
  chapter: number; // 1
  verse: number; // 1, 2, 3, etc.
  passage: string; // "John 1:1"
  position: number; // 1, 2, 3, etc. (word order in verse)
  syntax_role?: string; // optional
  context_window?: string; // optional
}

async function importJohn1Data(jsonFilePath: string) {
  console.log(`📖 Importing John 1 data from: ${jsonFilePath}\n`);

  // Read JSON file
  let data: WordOccurrence[];
  try {
    const fileContent = fs.readFileSync(jsonFilePath, 'utf-8');
    data = JSON.parse(fileContent);
  } catch (error: any) {
    console.error(`❌ Error reading JSON file: ${error.message}`);
    process.exit(1);
  }

  if (!Array.isArray(data)) {
    console.error('❌ JSON file must contain an array of word occurrences');
    process.exit(1);
  }

  console.log(`✅ Loaded ${data.length} word occurrences\n`);

  // Validate data format
  const requiredFields = ['strongs_number', 'form', 'book', 'chapter', 'verse', 'passage', 'position'];
  const invalid = data.filter(item => {
    return requiredFields.some(field => !(field in item) || item[field as keyof WordOccurrence] === null || item[field as keyof WordOccurrence] === undefined);
  });

  if (invalid.length > 0) {
    console.error(`❌ Found ${invalid.length} items with missing required fields:`);
    invalid.slice(0, 5).forEach(item => {
      console.error(`   Missing fields in: ${JSON.stringify(item).substring(0, 100)}...`);
    });
    process.exit(1);
  }

  // Group by verse for progress reporting
  const byVerse = new Map<string, WordOccurrence[]>();
  data.forEach(word => {
    const key = `${word.book} ${word.chapter}:${word.verse}`;
    if (!byVerse.has(key)) {
      byVerse.set(key, []);
    }
    byVerse.get(key)!.push(word);
  });

  console.log(`📊 Found data for ${byVerse.size} verses\n`);

  // Import using Supabase function
  let successCount = 0;
  let errorCount = 0;
  let skippedCount = 0;

  // Process in batches to avoid overwhelming the database
  const batchSize = 100;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    
    try {
      // Call the import function
      const { data: result, error } = await supabase.rpc('import_greek_occurrences', {
        data: batch
      });

      if (error) {
        console.error(`❌ Batch error (items ${i}-${i + batch.length - 1}): ${error.message}`);
        errorCount += batch.length;
      } else {
        const imported = typeof result === 'number' ? result : 0;
        successCount += imported;
        skippedCount += (batch.length - imported);
        
        if ((i / batchSize) % 10 === 0 || i + batchSize >= data.length) {
          console.log(`   Progress: ${Math.min(i + batchSize, data.length)}/${data.length} words processed`);
        }
      }
    } catch (error: any) {
      console.error(`❌ Error processing batch: ${error.message}`);
      errorCount += batch.length;
    }
  }

  // Summary
  console.log(`\n✅ Import complete!`);
  console.log(`   Successfully imported: ${successCount} occurrences`);
  console.log(`   Skipped (duplicates): ${skippedCount} occurrences`);
  console.log(`   Errors: ${errorCount} occurrences`);
  console.log(`   Total verses: ${byVerse.size}`);

  // Verify import
  console.log(`\n🔍 Verifying import...`);
  const { count } = await supabase
    .from('greek_occurrences')
    .select('*', { count: 'exact', head: true })
    .eq('book', 'jhn')
    .eq('chapter', 1);

  console.log(`   Total John 1 occurrences in database: ${count || 0}`);
}

// Main
const jsonFilePath = process.argv[2];

if (!jsonFilePath) {
  console.error('❌ Usage: npm run import:john1 <path-to-json-file>');
  console.error('   Example: npm run import:john1 ./data/john1-complete.json');
  process.exit(1);
}

const fullPath = path.isAbsolute(jsonFilePath) ? jsonFilePath : path.join(process.cwd(), jsonFilePath);

if (!fs.existsSync(fullPath)) {
  console.error(`❌ File not found: ${fullPath}`);
  process.exit(1);
}

importJohn1Data(fullPath)
  .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });

