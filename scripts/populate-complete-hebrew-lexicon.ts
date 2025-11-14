/**
 * 🎉 AUTOMATED HEBREW LEXICON POPULATION
 * 
 * This script automatically populates the complete Hebrew lexicon (~8,674 words)
 * from real data sources. No manual entry required!
 * 
 * Data Sources Supported:
 * 1. Open Scriptures Hebrew Lexicon (GitHub)
 * 2. Strong's Hebrew Dictionary (JSON/CSV)
 * 3. Local JSON file
 * 4. Local CSV file
 * 
 * Usage:
 *   npm run populate:hebrew-lexicon -- --source=openscriptures
 *   npm run populate:hebrew-lexicon -- --source=strongs --file=./strongs-hebrew.json
 *   npm run populate:hebrew-lexicon -- --source=csv --file=./hebrew-lexicon.csv
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ============================================================================
// DATA SOURCE INTERFACES
// ============================================================================

interface HebrewWord {
  strongs_number: string;
  lemma: string;
  transliteration?: string;
  phonetic?: string;
  definition: string;
  part_of_speech?: string;
  gender?: string;
  grammatical_number?: string;
  state?: string;
  stem?: string;
  conjugation?: string;
  semantic_domain?: string[];
  frequency?: number;
  cognates?: string[];
}

// ============================================================================
// DATA FETCHERS
// ============================================================================

/**
 * Fetch Open Scriptures Hebrew Lexicon from GitHub
 */
async function fetchOpenScripturesLexicon(): Promise<HebrewWord[]> {
  console.log('📥 Fetching Open Scriptures Hebrew Lexicon from GitHub...');
  
  // Try multiple URLs - different repos may have the data in different formats
  const urls = [
    'https://raw.githubusercontent.com/openscriptures/morphhb/master/strongs/strongs-hebrew.json',
    'https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/HebrewLexicon.txt',
    'https://api.github.com/repos/openscriptures/HebrewLexicon/contents/HebrewLexicon.txt',
    'https://raw.githubusercontent.com/biblicalhumanities/hebrew-lexicon/master/lexicon.json',
    'https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js',
  ];
  
  for (const url of urls) {
    try {
      console.log(`   Trying: ${url}`);
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Veritas-Hebrew-Lexicon-Populator/1.0',
        },
      });
      
      if (!response.ok) {
        console.log(`   ⚠️  HTTP ${response.status}, trying next URL...`);
        continue;
      }
      
      let data: any;
      const contentType = response.headers.get('content-type') || '';
      
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else if (url.includes('api.github.com')) {
        // GitHub API returns file metadata with base64 content
        const fileData = await response.json();
        if (fileData.content) {
          const content = Buffer.from(fileData.content, 'base64').toString('utf-8');
          // Try to parse as JSON first
          try {
            data = JSON.parse(content);
          } catch {
            // If not JSON, parse as text format
            return parseTextFormat(content);
          }
        } else {
          continue;
        }
      } else {
        // Try to parse as text/JS
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          const jsWords = parseJsDictionary(text);
          if (jsWords.length > 0) {
            return jsWords;
          }
          return parseTextFormat(text);
        }
      }
      
      // Transform to our format
      const words = parseStrongsData(data);
      
      if (words.length > 0) {
        console.log(`✅ Fetched ${words.length} words from Open Scriptures`);
        return words;
      }
    } catch (error: any) {
      console.log(`   ⚠️  Error fetching from ${url}: ${error.message}`);
      continue;
    }
  }
  
  throw new Error('Could not fetch from any Open Scriptures URL. Try using --source=json with a local file instead.');
}

/**
 * Fetch Strong's Hebrew Dictionary from alternative source
 */
async function fetchStrongsHebrewDictionary(): Promise<HebrewWord[]> {
  console.log('📥 Fetching Strong\'s Hebrew Dictionary...');
  
  // Try multiple alternative sources
  const urls = [
    'https://raw.githubusercontent.com/biblicalhumanities/hebrew-lexicon/master/lexicon.json',
    'https://raw.githubusercontent.com/openscriptures/morphhb/master/strongs/strongs-hebrew.json',
    'https://api.github.com/repos/aruljohn/Bible-Databases/contents/strongs-hebrew-dictionary.json',
  ];
  
  for (const url of urls) {
    try {
      console.log(`   Trying: ${url}`);
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Veritas-Hebrew-Lexicon-Populator/1.0',
        },
      });
      
      if (!response.ok) {
        console.log(`   ⚠️  HTTP ${response.status}, trying next URL...`);
        continue;
      }
      
      let data: any = null;
      if (url.includes('api.github.com')) {
        const fileData = await response.json();
        if (fileData.content) {
          const content = Buffer.from(fileData.content, 'base64').toString('utf-8');
          try {
            data = JSON.parse(content);
          } catch {
            const jsWords = parseJsDictionary(content);
            if (jsWords.length > 0) {
              return jsWords;
            }
            return parseTextFormat(content);
          }
        } else {
          continue;
        }
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          const jsWords = parseJsDictionary(text);
          if (jsWords.length > 0) {
            return jsWords;
          }
          return parseTextFormat(text);
        }
      }
      
      const words = parseStrongsData(data);
      
      if (words.length > 0) {
        console.log(`✅ Fetched ${words.length} words from Strong's source`);
        return words;
      }
    } catch (error: any) {
      console.log(`   ⚠️  Error: ${error.message}, trying next...`);
      continue;
    }
  }
  
  throw new Error('Could not fetch from any Strong\'s source. Try using --source=json with a local file instead.');
}

/**
 * Parse Strong's data in various formats
 */
function parseStrongsData(data: any): HebrewWord[] {
  const words: HebrewWord[] = [];
  
  // Handle different data structures
  if (Array.isArray(data)) {
    for (const entry of data) {
      words.push(transformToHebrewWord(entry));
    }
  } else if (data.content) {
    // GitHub file content (base64 encoded)
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    // Parse as JSON or text format
    try {
      const parsed = JSON.parse(content);
      return parseStrongsData(parsed);
    } catch {
      // Try parsing as text/CSV format
      return parseTextFormat(content);
    }
  } else if (typeof data === 'object') {
    // Object with keys as Strong's numbers
    for (const [key, value] of Object.entries(data)) {
      const word = transformToHebrewWord(value as any);
      if (!word.strongs_number) {
        word.strongs_number = key.startsWith('H') ? key : `H${key}`;
      }
      words.push(word);
    }
  }
  
  return words.filter(w => w.lemma && w.definition);
}

/**
 * Parse text-based format (TSV/CSV-like)
 */
function parseJsDictionary(content: string): HebrewWord[] {
  const startIndex = content.indexOf('{');
  const endIndex = content.lastIndexOf('}');

  if (startIndex === -1 || endIndex === -1) {
    return [];
  }

  try {
    const json = JSON.parse(content.slice(startIndex, endIndex + 1));
    return parseStrongsData(json);
  } catch {
    return [];
  }
}

/**
 * Parse text-based format (TSV/CSV-like)
 */
function parseTextFormat(content: string): HebrewWord[] {
  const words: HebrewWord[] = [];
  const lines = content.split('\n').filter(line => line.trim());
  
  // Try to detect format and parse accordingly
  // This is a simplified parser - you may need to adjust based on actual format
  for (const line of lines.slice(1)) { // Skip header
    const parts = line.split('\t');
    if (parts.length >= 3) {
      words.push({
        strongs_number: parts[0]?.startsWith('H') ? parts[0] : `H${parts[0]}`,
        lemma: parts[1] || '',
        transliteration: parts[2] || '',
        definition: parts.slice(3).join(' ').trim() || '',
        frequency: 0,
      });
    }
  }
  
  return words;
}

/**
 * Transform any entry format to our HebrewWord format
 */
function transformToHebrewWord(entry: any): HebrewWord {
  // Handle multiple field name variations (strongs, strongs_number, etc.)
  const strongs = entry.strongs || entry.strongs_number || entry.strongsNumber || entry.id || entry.number || entry.key || '';
  const strongsNumber = typeof strongs === 'string' 
    ? (strongs.startsWith('H') ? strongs : `H${strongs}`)
    : strongs ? `H${strongs}` : '';

  const transliteration =
    entry.transliteration ||
    entry.translit ||
    entry.romanization ||
    entry.t ||
    entry.xlit ||
    '';

  const phonetic =
    entry.phonetic ||
    entry.pronunciation ||
    entry.pron ||
    entry.pronounce ||
    '';

  const definitionPieces: string[] = [];
  const baseDefinition =
    entry.definition || entry.gloss || entry.meaning || entry.def || entry.d || '';
  const strongsDefinition = entry.strongs_def || entry.strongsDef || '';
  const kjvDefinition = entry.kjv_def || entry.kjvDef || '';
  const derivation = entry.derivation || entry.etymology || '';

  if (baseDefinition) definitionPieces.push(baseDefinition.trim());
  if (strongsDefinition) definitionPieces.push(strongsDefinition.trim());
  if (kjvDefinition) definitionPieces.push(`KJV: ${kjvDefinition.trim()}`);
  if (derivation) definitionPieces.push(`Derivation: ${derivation.trim()}`);

  const definition = definitionPieces.join(' | ').trim();
  
  return {
    strongs_number: strongsNumber,
    lemma: entry.lemma || entry.hebrew || entry.word || entry.h || '',
    transliteration,
    phonetic,
    definition,
    part_of_speech: entry.pos || entry.part_of_speech || entry.partOfSpeech || entry.type || entry.p || '',
    gender: entry.gender || entry.g || '',
    grammatical_number: entry.number || entry.grammatical_number || entry.grammaticalNumber || entry.n || '',
    state: entry.state || entry.s || '',
    stem: entry.stem || entry.binyan || entry.b || '',
    conjugation: entry.conjugation || entry.tense || entry.c || '',
    semantic_domain: Array.isArray(entry.semantic_domain) ? entry.semantic_domain :
                    Array.isArray(entry.semanticDomain) ? entry.semanticDomain :
                    entry.domains ? [].concat(entry.domains) :
                    entry.domain ? [entry.domain] : [],
    frequency: typeof entry.frequency === 'number' ? entry.frequency :
              entry.count ? parseInt(entry.count) :
              entry.freq ? parseInt(entry.freq) : 0,
    cognates: Array.isArray(entry.cognates) ? entry.cognates : [],
  };
}

/**
 * Load from local JSON file
 */
function loadFromJSONFile(filePath: string): HebrewWord[] {
  console.log(`📂 Loading Hebrew lexicon from JSON file: ${filePath}`);
  
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  const content = readFileSync(filePath, 'utf-8');
  const data = JSON.parse(content);
  
  const words = parseStrongsData(data);
  console.log(`✅ Loaded ${words.length} words from JSON file`);
  return words;
}

/**
 * Load from local CSV file
 */
function loadFromCSVFile(filePath: string): HebrewWord[] {
  console.log(`📂 Loading Hebrew lexicon from CSV file: ${filePath}`);
  
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  if (lines.length === 0) {
    throw new Error('CSV file is empty');
  }
  
  // Parse CSV (simple implementation - assumes comma-separated)
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const words: HebrewWord[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const entry: any = {};
    
    headers.forEach((header, index) => {
      entry[header] = values[index] || '';
    });
    
    const word = transformToHebrewWord(entry);
    if (word.strongs_number && word.lemma && word.definition) {
      words.push(word);
    }
  }
  
  console.log(`✅ Loaded ${words.length} words from CSV file`);
  return words;
}

// ============================================================================
// DATA POPULATION
// ============================================================================

/**
 * Populate Hebrew words using the RPC function
 */
async function populateHebrewWords(words: HebrewWord[]): Promise<{ success: number; errors: number }> {
  console.log(`\n🚀 Starting population of ${words.length} Hebrew words...\n`);
  
  // Filter out invalid entries
  const validWords = words.filter(w => {
    if (!w.strongs_number) {
      console.warn(`⚠️  Skipping word without Strong's number: ${JSON.stringify(w)}`);
      return false;
    }
    if (!w.lemma) {
      console.warn(`⚠️  Skipping word without lemma: ${w.strongs_number}`);
      return false;
    }
    if (!w.definition) {
      console.warn(`⚠️  Skipping word without definition: ${w.strongs_number} (${w.lemma})`);
      return false;
    }
    return true;
  });
  
  console.log(`📊 Valid words: ${validWords.length} / ${words.length}`);
  
  if (validWords.length === 0) {
    throw new Error('No valid words to insert');
  }
  
  // Use batch processing (100 words at a time)
  const batchSize = 100;
  let successCount = 0;
  let errorCount = 0;
  
  for (let i = 0; i < validWords.length; i += batchSize) {
    const batch = validWords.slice(i, i + batchSize);
    
    try {
      // Use the RPC function for efficient batch insertion
      const { data, error } = await supabase.rpc('import_hebrew_words', {
        data: batch as any
      });
      
      if (error) {
        console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message);
        errorCount += batch.length;
      } else {
        const imported = data?.[0]?.imported_count || batch.length;
        const updated = data?.[0]?.updated_count || 0;
        successCount += imported;
        
        const progress = ((i + batch.length) / validWords.length * 100).toFixed(1);
        console.log(
          `✅ Batch ${Math.floor(i / batchSize) + 1}: ${imported} imported, ${updated} updated ` +
          `(${progress}% - ${i + batch.length}/${validWords.length})`
        );
      }
    } catch (err: any) {
      console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} error:`, err.message);
      errorCount += batch.length;
    }
    
    // Small delay to avoid overwhelming the database
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return { success: successCount, errors: errorCount };
}

/**
 * Check current progress in database
 */
async function checkProgress(): Promise<void> {
  console.log('\n📊 Checking current database state...\n');
  
  try {
    const { count, error } = await supabase
      .from('hebrew_words')
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.error('❌ Error checking database:', error.message);
      return;
    }
    
    console.log(`📚 Current Hebrew words in database: ${count || 0} / ~8,674`);
    console.log(`   Progress: ${((count || 0) / 8674 * 100).toFixed(1)}%\n`);
  } catch (err: any) {
    console.error('❌ Error:', err.message);
  }
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const sourceArg = args.find(arg => arg.startsWith('--source='));
  const fileArg = args.find(arg => arg.startsWith('--file='));
  const saveArg = args.find(arg => arg.startsWith('--save='));
  
  const source = sourceArg?.split('=')[1] || 'openscriptures';
  const filePath = fileArg?.split('=')[1];
  const savePath = saveArg?.split('=')[1];
  
  console.log('🎉 AUTOMATED HEBREW LEXICON POPULATION');
  console.log('═══════════════════════════════════════════════════\n');
  
  // Check current progress
  await checkProgress();
  
  let words: HebrewWord[] = [];
  
  try {
    // Load words based on source
    switch (source.toLowerCase()) {
      case 'openscriptures':
        words = await fetchOpenScripturesLexicon();
        break;
      
      case 'strongs':
        words = await fetchStrongsHebrewDictionary();
        break;
      
      case 'json':
        if (!filePath) {
          throw new Error('--file parameter required for JSON source');
        }
        words = loadFromJSONFile(filePath);
        break;
      
      case 'csv':
        if (!filePath) {
          throw new Error('--file parameter required for CSV source');
        }
        words = loadFromCSVFile(filePath);
        break;
      
      default:
        throw new Error(`Unknown source: ${source}. Use: openscriptures, strongs, json, or csv`);
    }
    
    // Optionally save fetched data
    if (savePath) {
      console.log(`\n💾 Saving fetched data to ${savePath}...`);
      writeFileSync(savePath, JSON.stringify(words, null, 2), 'utf-8');
      console.log(`✅ Saved ${words.length} words to ${savePath}`);
    }
    
    // Populate database
    const result = await populateHebrewWords(words);
    
    // Final summary
    console.log('\n═══════════════════════════════════════════════════');
    console.log('🎉 HEBREW LEXICON POPULATION COMPLETE!\n');
    console.log(`✅ Successfully imported: ${result.success}`);
    console.log(`❌ Errors: ${result.errors}`);
    console.log(`📊 Total processed: ${words.length}\n`);
    
    // Check final state
    await checkProgress();
    
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);

