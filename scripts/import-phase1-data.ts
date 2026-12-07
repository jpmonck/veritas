/**
 * Import Phase 1 Data into Supabase
 * Loads biblical texts, Greek words, and Greek occurrences from JSON files
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
// Plain console output rather than the application logger: this script is run
// by a person from a shell, and a stack-trace-free banner is the point.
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

/**
 * The five snapshots this importer reads, in import order.
 *
 * They are deliberately absent from the repository (`7ef6949` removed them):
 * `scripts/expand-biblical-texts.ts` generates them, they are stored outside
 * the repo, and they are downloaded into `data/phase1/` before an import. See
 * `docs/resources/DATASETS.md`.
 */
const SNAPSHOTS = [
  'biblical-texts.json',
  'greek-words.json',
  'greek-occurrences.json',
  'hebrew-words.json',
  'hebrew-occurrences.json',
] as const;

const SNAPSHOT_DIR = path.join(process.cwd(), 'data', 'phase1');

/** A setup problem the operator fixes, not an import failure to debug. */
class SetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SetupError';
  }
}

function snapshotPath(name: string): string {
  return path.join(SNAPSHOT_DIR, name);
}

/**
 * Fail before the first write if any snapshot is absent.
 *
 * The importer used to read each file where it needed it, so a missing
 * `greek-words.json` surfaced as a stack trace *after* `biblical-texts` had
 * already been imported — a half-applied import, which is the worst outcome
 * for a script that writes to a shared corpus. Checking up front makes the
 * failure free and names the step that produces the files.
 */
function assertSnapshotsPresent(): void {
  const missing = SNAPSHOTS.filter((name) => !fs.existsSync(snapshotPath(name)));
  if (missing.length === 0) return;
  const guide = 'docs/resources/DATASETS.md';
  throw new SetupError(
    `Missing ${missing.length} of ${SNAPSHOTS.length} Phase 1 snapshots in ` +
      `${path.relative(process.cwd(), SNAPSHOT_DIR)}/: ${missing.join(', ')}.\n` +
      'These files are not in the repository by design. Generate them with ' +
      '`npx tsx scripts/expand-biblical-texts.ts`, store them outside the repo, ' +
      'then download them into data/phase1/ before importing. ' +
      `See ${guide}. Nothing was imported.`,
  );
}

function readSnapshot(name: string): unknown {
  assertSnapshotsPresent();
  return JSON.parse(fs.readFileSync(snapshotPath(name), 'utf-8'));
}

async function importBiblicalTexts() {
  log.info('📖 Importing biblical texts...');
  
  const data = readSnapshot('biblical-texts.json') as any;
  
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
  
  const data = readSnapshot('greek-words.json') as any;
  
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
  
  const data = readSnapshot('greek-occurrences.json') as any;
  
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
  
  const data = readSnapshot('hebrew-words.json') as any;
  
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
  
  const data = readSnapshot('hebrew-occurrences.json') as any;
  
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
    // Before the banner and before any write: a missing snapshot is a setup
    // problem, not an import failure, and finding out after the first table
    // has been written would leave a half-applied corpus.
    assertSnapshotsPresent();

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
    if (error instanceof SetupError) {
      // A missing snapshot is an instruction, not a crash: print the message
      // and leave, without the stack trace an operator would have to read past.
      log.error(error.message);
    } else {
      log.error('❌ Import failed', error);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { importBiblicalTexts, importGreekWords, importGreekOccurrences, importHebrewWords, importHebrewOccurrences };

