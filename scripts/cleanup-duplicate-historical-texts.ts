/**
 * Cleanup Duplicate Historical Texts
 * 
 * Removes duplicate entries from historical_texts table, keeping:
 * - The most recent record (by updated_at)
 * - Or the one with the longest full_text (most complete)
 * 
 * Usage:
 *   npm run cleanup:historical-duplicates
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

async function findDuplicates() {
  console.log('🔍 Finding duplicate historical texts...\n');
  
  const { data, error } = await supabase
    .from('historical_texts')
    .select('*')
    .order('author', { ascending: true })
    .order('work_title', { ascending: true })
    .order('book_number', { ascending: true })
    .order('chapter_number', { ascending: true })
    .order('section_number', { ascending: true });
  
  if (error) {
    console.error('❌ Error fetching records:', error);
    return [];
  }
  
  // Group by unique key
  const groups = new Map<string, any[]>();
  
  data?.forEach(record => {
    const key = `${record.author}|${record.work_title}|${record.book_number || 0}|${record.chapter_number || 0}|${record.section_number || 0}`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(record);
  });
  
  // Find duplicates
  const duplicates: { key: string; records: any[] }[] = [];
  groups.forEach((records, key) => {
    if (records.length > 1) {
      duplicates.push({ key, records });
    }
  });
  
  return duplicates;
}

async function cleanupDuplicates(dryRun: boolean = true) {
  const duplicates = await findDuplicates();
  
  if (duplicates.length === 0) {
    console.log('✅ No duplicates found!');
    return;
  }
  
  console.log(`📊 Found ${duplicates.length} duplicate groups:\n`);
  
  let totalToDelete = 0;
  const idsToDelete: string[] = [];
  
  for (const { key, records } of duplicates) {
    const [author, work, book, chapter, section] = key.split('|');
    console.log(`\n📚 ${author} - ${work}`);
    console.log(`   Book: ${book}, Chapter: ${chapter}, Section: ${section}`);
    console.log(`   Duplicates: ${records.length}`);
    
    // Sort by: 1. updated_at (newest first), 2. text length (longest first)
    records.sort((a, b) => {
      const dateA = new Date(a.updated_at || a.created_at).getTime();
      const dateB = new Date(b.updated_at || b.created_at).getTime();
      if (dateB !== dateA) return dateB - dateA; // Newest first
      return (b.full_text?.length || 0) - (a.full_text?.length || 0); // Longest first
    });
    
    // Keep the first one (best/most recent), delete the rest
    const keep = records[0];
    const toDelete = records.slice(1);
    
    console.log(`   ✅ Keeping: ${keep.id} (${(keep.full_text?.length || 0).toLocaleString()} chars, updated: ${keep.updated_at || keep.created_at})`);
    
    toDelete.forEach(record => {
      console.log(`   ❌ Deleting: ${record.id} (${(record.full_text?.length || 0).toLocaleString()} chars, updated: ${record.updated_at || record.created_at})`);
      idsToDelete.push(record.id);
      totalToDelete++;
    });
  }
  
  console.log(`\n\n📊 Summary:`);
  console.log(`   Total duplicate groups: ${duplicates.length}`);
  console.log(`   Records to delete: ${totalToDelete}`);
  console.log(`   Records to keep: ${duplicates.reduce((sum, d) => sum + d.records.length - totalToDelete, 0)}`);
  
  if (dryRun) {
    console.log(`\n⚠️  DRY RUN - No records were deleted.`);
    console.log(`   Run with --execute to actually delete duplicates.`);
  } else {
    console.log(`\n🗑️  Deleting ${totalToDelete} duplicate records...`);
    
    // Delete in batches of 100
    const batchSize = 100;
    for (let i = 0; i < idsToDelete.length; i += batchSize) {
      const batch = idsToDelete.slice(i, i + batchSize);
      const { error } = await supabase
        .from('historical_texts')
        .delete()
        .in('id', batch);
      
      if (error) {
        console.error(`❌ Error deleting batch ${Math.floor(i / batchSize) + 1}:`, error);
      } else {
        console.log(`   ✅ Deleted batch ${Math.floor(i / batchSize) + 1} (${batch.length} records)`);
      }
    }
    
    console.log(`\n✅ Cleanup complete! Deleted ${totalToDelete} duplicate records.`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--execute');
  
  if (dryRun) {
    console.log('⚠️  DRY RUN MODE - No changes will be made\n');
  } else {
    console.log('⚠️  EXECUTE MODE - Duplicates will be deleted!\n');
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    
    const answer = await new Promise<string>(resolve => {
      readline.question('Are you sure you want to delete duplicates? (yes/no): ', resolve);
    });
    
    readline.close();
    
    if (answer.toLowerCase() !== 'yes') {
      console.log('❌ Cancelled.');
      process.exit(0);
    }
  }
  
  await cleanupDuplicates(dryRun);
}

main().catch(console.error);

