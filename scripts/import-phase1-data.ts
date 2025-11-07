/**
 * Import Phase 1 Data into Supabase
 * Loads biblical texts, Greek words, and Greek occurrences from JSON files
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { logger } from '../lib/logger';

// Ensure logger outputs to console
const log = {
  info: (msg: string, ...args: any[]) => console.log(`ℹ️  ${msg}`, ...args),
  error: (msg: string, ...args: any[]) => console.error(`❌ ${msg}`, ...args),
  warn: (msg: string, ...args: any[]) => console.warn(`⚠️  ${msg}`, ...args),
};

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase credentials');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function importBiblicalTexts() {
  log.info('📖 Importing biblical texts...');
  
  const filePath = path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  
  const { data: result, error } = await supabase.rpc('import_biblical_texts', {
    data: data
  });
  
  if (error) {
    log.error('Error importing biblical texts', error);
    throw error;
  }
  
  log.info(`✅ Imported ${result?.[0]?.imported_count || 0} biblical texts`);
  log.info(`✅ Updated ${result?.[0]?.updated_count || 0} existing texts`);
}

async function importGreekWords() {
  log.info('🏛️ Importing Greek words...');
  
  const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-words.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  
  const { data: result, error } = await supabase.rpc('import_greek_words', {
    data: data
  });
  
  if (error) {
    log.error('Error importing Greek words', error);
    throw error;
  }
  
  log.info(`✅ Imported ${result?.[0]?.imported_count || 0} Greek words`);
  log.info(`✅ Updated ${result?.[0]?.updated_count || 0} existing words`);
}

async function importGreekOccurrences() {
  log.info('📍 Importing Greek occurrences...');
  
  const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-occurrences.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  
  const { data: result, error } = await supabase.rpc('import_greek_occurrences', {
    data: data
  });
  
  if (error) {
    log.error('Error importing Greek occurrences', error);
    throw error;
  }
  
  log.info(`✅ Imported ${result || 0} Greek occurrences`);
}

async function importHebrewWords() {
  log.info('🇮🇱 Importing Hebrew words...');
  
  const filePath = path.join(process.cwd(), 'data', 'phase1', 'hebrew-words.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  
  const { data: result, error } = await supabase.rpc('import_hebrew_words', {
    data: data
  });
  
  if (error) {
    log.error('Error importing Hebrew words', error);
    throw error;
  }
  
  log.info(`✅ Imported ${result?.[0]?.imported_count || 0} Hebrew words`);
  log.info(`✅ Updated ${result?.[0]?.updated_count || 0} existing words`);
}

async function importHebrewOccurrences() {
  log.info('📍 Importing Hebrew occurrences...');
  
  const filePath = path.join(process.cwd(), 'data', 'phase1', 'hebrew-occurrences.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  
  const { data: result, error } = await supabase.rpc('import_hebrew_occurrences', {
    data: data
  });
  
  if (error) {
    log.error('Error importing Hebrew occurrences', error);
    throw error;
  }
  
  log.info(`✅ Imported ${result || 0} Hebrew occurrences`);
}

async function enhanceTexts() {
  log.info('✨ Enhancing biblical texts with thematic tags...');
  
  const { data, error } = await supabase.rpc('enhance_biblical_texts');
  
  if (error) {
    log.error('Error enhancing texts', error);
    throw error;
  }
  
  log.info(`✅ Processed ${data?.[0]?.processed_count || 0} verses`);
  log.info(`✅ Tagged ${data?.[0]?.tagged_count || 0} verses with themes`);
}

async function refreshLightningSearch() {
  log.info('⚡ Refreshing lightning search...');
  
  const { error } = await supabase.rpc('refresh_lightning_search');
  
  if (error) {
    log.error('Error refreshing lightning search', error);
    throw error;
  }
  
  log.info('✅ Lightning search refreshed');
}

async function main() {
  try {
    log.info('🚀 Starting Phase 1 data import...');
    
    // Import in order
    await importBiblicalTexts();
    await importGreekWords();
    await importGreekOccurrences();
    await importHebrewWords();
    await importHebrewOccurrences();
    
    // Enhance texts with thematic tags
    await enhanceTexts();
    
    // Refresh materialized view
    await refreshLightningSearch();
    
    log.info('🎉 Phase 1 import complete!');
    console.log('');
    log.info('Next steps:');
    console.log('1. Test: SELECT * FROM get_verse(\'John\', 1, 1);');
    console.log('2. Test: SELECT * FROM explore_theme(\'grace\');');
    console.log('3. Test semantic search in the UI');
    
  } catch (error) {
    log.error('❌ Import failed', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { importBiblicalTexts, importGreekWords, importGreekOccurrences, importHebrewWords, importHebrewOccurrences };

