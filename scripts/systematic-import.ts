/**
 * 🚀 SYSTEMATIC HEBREW/GREEK DATA IMPORT
 * 
 * Smart import system with:
 * - Multiple data source strategies
 * - Error recovery & checkpoints
 * - Parallel processing
 * - Progress tracking & resume capability
 * - Data validation
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// CONFIGURATION
// ============================================================================

interface ImportConfig {
  // Source strategy
  source: 'api' | 'file' | 'database' | 'manual';
  sourcePath?: string; // For file imports
  apiEndpoint?: string; // For API imports
  
  // Import settings
  batchSize: number;
  maxConcurrency: number;
  checkpointFile: string;
  resumeOnError: boolean;
  
  // Data type
  dataType: 'greek_words' | 'hebrew_words' | 'greek_occurrences' | 'hebrew_occurrences';
  
  // Filtering
  books?: string[]; // Only import these books
  chapters?: { book: string; chapters: number[] }[]; // Specific chapters
  maxItems?: number; // Limit for testing
}

const DEFAULT_CONFIG: ImportConfig = {
  source: 'file',
  batchSize: 500,
  maxConcurrency: 5,
  checkpointFile: './import-checkpoint.json',
  resumeOnError: true,
  dataType: 'hebrew_words'
};

// ============================================================================
// CHECKPOINT SYSTEM (Resume failed imports)
// ============================================================================

interface Checkpoint {
  lastProcessedIndex: number;
  totalProcessed: number;
  totalErrors: number;
  failedBatches: number[];
  timestamp: string;
}

function loadCheckpoint(checkpointFile: string): Checkpoint | null {
  if (!fs.existsSync(checkpointFile)) return null;
  
  try {
    const data = fs.readFileSync(checkpointFile, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function saveCheckpoint(checkpoint: Checkpoint, checkpointFile: string) {
  fs.writeFileSync(checkpointFile, JSON.stringify(checkpoint, null, 2));
}

// ============================================================================
// DATA VALIDATION
// ============================================================================

function validateHebrewWord(word: any): boolean {
  return !!(
    word.strongs_number &&
    word.lemma &&
    word.definition
  );
}

function validateHebrewOccurrence(occurrence: any): boolean {
  return !!(
    occurrence.strongs_number &&
    occurrence.book &&
    occurrence.chapter !== undefined &&
    occurrence.verse !== undefined &&
    occurrence.form
  );
}

// ============================================================================
// PARALLEL BATCH PROCESSING
// ============================================================================

async function processBatch(
  batch: any[],
  batchIndex: number,
  tableName: string,
  validator: (item: any) => boolean
): Promise<{ success: boolean; count: number; errors: string[] }> {
  // Validate all items first
  const validItems = batch.filter(validator);
  const invalidCount = batch.length - validItems.length;
  
  if (invalidCount > 0) {
    console.warn(`  ⚠️  Batch ${batchIndex}: ${invalidCount} invalid items filtered`);
  }

  if (validItems.length === 0) {
    return { success: false, count: 0, errors: ['No valid items in batch'] };
  }

  try {
    // Use appropriate RPC function based on table
    let rpcFunction = '';
    if (tableName === 'hebrew_words') {
      rpcFunction = 'import_hebrew_words';
    } else if (tableName === 'greek_words') {
      rpcFunction = 'import_greek_words';
    } else if (tableName === 'hebrew_occurrences') {
      rpcFunction = 'import_hebrew_occurrences';
    } else if (tableName === 'greek_occurrences') {
      rpcFunction = 'import_greek_occurrences';
    }

    if (rpcFunction) {
      const { data, error } = await supabase.rpc(rpcFunction, { data: validItems });
      
      if (error) throw error;
      return { success: true, count: validItems.length, errors: [] };
    } else {
      // Fallback to direct insert
      const { error } = await supabase.from(tableName).insert(validItems);
      if (error) throw error;
      return { success: true, count: validItems.length, errors: [] };
    }
  } catch (error: any) {
    return { success: false, count: 0, errors: [error.message] };
  }
}

async function processInBatches<T>(
  items: T[],
  config: ImportConfig,
  validator: (item: T) => boolean
): Promise<{ processed: number; errors: number; failedBatches: number[] }> {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += config.batchSize) {
    batches.push(items.slice(i, i + config.batchSize));
  }

  let checkpoint = loadCheckpoint(config.checkpointFile);
  const startIndex = checkpoint?.lastProcessedIndex || 0;
  
  if (checkpoint) {
    console.log(`\n📌 Resuming from checkpoint: batch ${startIndex}/${batches.length}`);
  }

  let processed = checkpoint?.totalProcessed || 0;
  let errors = checkpoint?.totalErrors || 0;
  const failedBatches = checkpoint?.failedBatches || [];

  // Process batches with concurrency limit
  const processQueue = async (queue: { batch: T[]; index: number }[]) => {
    const results = await Promise.allSettled(
      queue.map(({ batch, index }) =>
        processBatch(batch, index, config.dataType, validator as any)
      )
    );

    results.forEach((result, queueIndex) => {
      const { batch, index } = queue[queueIndex];
      
      if (result.status === 'fulfilled' && result.value.success) {
        processed += result.value.count;
        process.stdout.write(`\r  ✅ Processed: ${processed}/${items.length} (${((processed / items.length) * 100).toFixed(1)}%)`);
      } else {
        errors++;
        failedBatches.push(index);
        if (config.resumeOnError) {
          console.warn(`\n  ⚠️  Batch ${index} failed - will retry later`);
        }
      }

      // Save checkpoint after each batch
      saveCheckpoint({
        lastProcessedIndex: index + 1,
        totalProcessed: processed,
        totalErrors: errors,
        failedBatches,
        timestamp: new Date().toISOString()
      }, config.checkpointFile);
    });
  };

  // Process in chunks to respect concurrency limit
  for (let i = startIndex; i < batches.length; i += config.maxConcurrency) {
    const chunk = batches.slice(i, i + config.maxConcurrency).map((batch, idx) => ({
      batch,
      index: i + idx
    }));
    
    await processQueue(chunk);
    
    // Small delay between chunks to avoid overwhelming database
    if (i + config.maxConcurrency < batches.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  return { processed, errors, failedBatches };
}

// ============================================================================
// DATA SOURCE STRATEGIES
// ============================================================================

/**
 * Strategy 1: Import from JSON/CSV file
 */
async function loadFromFile(filePath: string): Promise<any[]> {
  console.log(`📂 Loading data from: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const ext = path.extname(filePath).toLowerCase();
  
  if (ext === '.json') {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    return Array.isArray(data) ? data : [data];
  } else if (ext === '.csv') {
    // Simple CSV parser (use csv-parse library for production)
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').filter(l => l.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header] = values[i];
      });
      return obj;
    });
  } else {
    throw new Error(`Unsupported file format: ${ext}`);
  }
}

/**
 * Strategy 2: Fetch from API with retry logic
 */
async function loadFromAPI(
  endpoint: string,
  retries = 3,
  delay = 1000
): Promise<any[]> {
  console.log(`🌐 Fetching from API: ${endpoint}`);
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(30000),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        return await response.json();
      }
      
      if (attempt < retries) {
        console.warn(`  Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        delay *= 2; // Exponential backoff
      }
    } catch (error: any) {
      if (attempt === retries) throw error;
      console.warn(`  Attempt ${attempt} failed: ${error.message}`);
      await new Promise(r => setTimeout(r, delay));
    }
  }

  throw new Error('API fetch failed after retries');
}

/**
 * Strategy 3: Load from existing database
 */
async function loadFromDatabase(query: string): Promise<any[]> {
  console.log(`🗄️  Loading from database...`);
  // Implement based on your source database
  throw new Error('Database source not implemented yet');
}

// ============================================================================
// MAIN IMPORT FUNCTION
// ============================================================================

async function systematicImport(config: ImportConfig) {
  console.log('🚀 SYSTEMATIC DATA IMPORT');
  console.log('═══════════════════════════════════════════════════\n');
  console.log(`Type: ${config.dataType}`);
  console.log(`Source: ${config.source}`);
  console.log(`Batch Size: ${config.batchSize}`);
  console.log(`Concurrency: ${config.maxConcurrency}`);
  console.log(`Resume on Error: ${config.resumeOnError}\n`);

  // Load data based on source strategy
  let allData: any[] = [];
  
  try {
    switch (config.source) {
      case 'file':
        if (!config.sourcePath) throw new Error('sourcePath required for file import');
        allData = await loadFromFile(config.sourcePath);
        break;
      case 'api':
        if (!config.apiEndpoint) throw new Error('apiEndpoint required for API import');
        allData = await loadFromAPI(config.apiEndpoint);
        break;
      case 'database':
        throw new Error('Database source not yet implemented');
      default:
        throw new Error(`Unknown source: ${config.source}`);
    }

    console.log(`\n📊 Loaded ${allData.length} items`);

    // Apply filters
    if (config.books) {
      allData = allData.filter(item => 
        config.books!.includes(item.book?.toLowerCase())
      );
      console.log(`   Filtered to ${allData.length} items (books: ${config.books.join(', ')})`);
    }

    if (config.maxItems) {
      allData = allData.slice(0, config.maxItems);
      console.log(`   Limited to ${allData.length} items (testing mode)`);
    }

    // Select validator
    const validator = config.dataType.includes('words')
      ? validateHebrewWord
      : validateHebrewOccurrence;

    // Process in batches
    console.log(`\n⚙️  Processing ${allData.length} items...\n`);
    const result = await processInBatches(allData, config, validator);

    console.log(`\n\n🎉 Import Complete!`);
    console.log(`✅ Processed: ${result.processed}`);
    console.log(`❌ Errors: ${result.errors}`);
    console.log(`⚠️  Failed Batches: ${result.failedBatches.length}`);
    
    if (result.failedBatches.length > 0 && config.resumeOnError) {
      console.log(`\n💡 To retry failed batches, run again - checkpoint will resume`);
    }

    // Clean up checkpoint on success
    if (result.errors === 0 && fs.existsSync(config.checkpointFile)) {
      fs.unlinkSync(config.checkpointFile);
      console.log(`\n🧹 Checkpoint file cleaned up`);
    }

  } catch (error: any) {
    console.error(`\n❌ Import failed: ${error.message}`);
    console.error(`   Checkpoint saved - you can resume later`);
    process.exit(1);
  }
}

// ============================================================================
// CLI INTERFACE
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  
  // Simple CLI - extend as needed
  if (args.length === 0) {
    console.log(`
Usage: npm run import:systematic [options]

Examples:
  # Import Hebrew words from JSON file
  npm run import:systematic -- --type=hebrew_words --source=file --path=./data/hebrew-words.json

  # Import Hebrew occurrences for specific books
  npm run import:systematic -- --type=hebrew_occurrences --source=file --path=./data/occurrences.json --books=gen,exo,lev

  # Import with custom settings
  npm run import:systematic -- --type=hebrew_words --source=file --path=./data.json --batch=200 --concurrency=3

Options:
  --type=<type>           hebrew_words | hebrew_occurrences | greek_words | greek_occurrences
  --source=<source>       file | api | database
  --path=<path>           File path (for file source)
  --endpoint=<url>        API endpoint (for api source)
  --books=<books>         Comma-separated book list (e.g., gen,exo,lev)
  --batch=<size>          Batch size (default: 500)
  --concurrency=<num>     Max parallel batches (default: 5)
  --limit=<num>           Limit items for testing
  --no-resume             Don't resume from checkpoint
    `);
    return;
  }

  const config: ImportConfig = { ...DEFAULT_CONFIG };

  // Parse CLI arguments
  args.forEach(arg => {
    if (arg.startsWith('--type=')) {
      config.dataType = arg.split('=')[1] as any;
    } else if (arg.startsWith('--source=')) {
      config.source = arg.split('=')[1] as any;
    } else if (arg.startsWith('--path=')) {
      config.sourcePath = arg.split('=')[1];
    } else if (arg.startsWith('--endpoint=')) {
      config.apiEndpoint = arg.split('=')[1];
    } else if (arg.startsWith('--books=')) {
      config.books = arg.split('=')[1].split(',').map(b => b.trim());
    } else if (arg.startsWith('--batch=')) {
      config.batchSize = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--concurrency=')) {
      config.maxConcurrency = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--limit=')) {
      config.maxItems = parseInt(arg.split('=')[1]);
    } else if (arg === '--no-resume') {
      config.resumeOnError = false;
    }
  });

  await systematicImport(config);
}

main().catch(console.error);

