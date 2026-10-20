import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { writeFileSync } from 'fs';
import path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface GreekWord {
  strongs_number: string;
  lemma: string;
  transliteration?: string;
  phonetic?: string;
  definition: string;
  part_of_speech?: string;
  gender?: string;
  grammatical_case?: string;
  grammatical_number?: string;
  tense?: string;
  voice?: string;
  mood?: string;
  person?: string;
  semantic_domain?: string[];
  frequency?: number;
  cognates?: string[];
  nt_usage?: Record<string, any> | null;
  lxx_usage?: Record<string, any> | null;
}

const OPEN_SCRIPTURES_GREEK_URL =
  'https://raw.githubusercontent.com/openscriptures/strongs/master/greek/strongs-greek-dictionary.js';

function normalizeWhitespace(text: string | undefined | null) {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

// House transliteration style: keep the macron that distinguishes η/ω and the
// diaeresis, but drop the acute/grave/circumflex and breathing marks. The
// source dictionary ships "tís"/"Aígyptos"; the lexicon stores "tis"/"Aigyptos".
function normalizeTransliteration(text: string | undefined | null) {
  return normalizeWhitespace(text)
    .normalize('NFD')
    .replace(/[\u0300-\u0303\u0313\u0314\u0342]/g, '')
    .normalize('NFC');
}

function buildDefinition(entry: any) {
  const parts: string[] = [];
  const strongs = normalizeWhitespace(entry.strongs_def);
  const kjv = normalizeWhitespace(entry.kjv_def);
  const derivation = normalizeWhitespace(entry.derivation);

  if (strongs) parts.push(strongs);
  if (kjv) parts.push(`KJV: ${kjv}`);
  if (derivation) parts.push(`Derivation: ${derivation}`);

  const definition = parts.join(' | ').trim();
  return definition || normalizeWhitespace(entry.definition);
}

async function fetchOpenScripturesGreekLexicon(): Promise<GreekWord[]> {
  console.log('📥 Fetching Strong’s Greek dictionary from Open Scriptures…');

  const response = await fetch(OPEN_SCRIPTURES_GREEK_URL, {
    headers: { 'User-Agent': 'Veritas-Greek-Lexicon-Populator/1.0' },
  });

  if (!response.ok) {
    throw new Error(`Failed to download Greek lexicon (HTTP ${response.status})`);
  }

  const rawText = await response.text();
  const startIndex = rawText.indexOf('{');
  const endIndex = rawText.lastIndexOf('}');

  if (startIndex === -1 || endIndex === -1) {
    throw new Error('Could not locate JSON payload in strongs-greek-dictionary.js');
  }

  const jsonPayload = rawText.slice(startIndex, endIndex + 1);
  const parsed = JSON.parse(jsonPayload) as Record<string, any>;

  const words: GreekWord[] = [];

  for (const [key, entry] of Object.entries(parsed)) {
    const lemma = normalizeWhitespace(entry.lemma);
    const definition = buildDefinition(entry);

    if (!lemma || !definition) {
      continue;
    }

    const strongsNumber = key.startsWith('G') ? key : `G${key}`;

    words.push({
      strongs_number: strongsNumber,
      lemma,
      transliteration: normalizeTransliteration(entry.translit),
      phonetic: normalizeWhitespace(entry.translit),
      definition,
      part_of_speech: normalizeWhitespace(entry.pos),
      gender: normalizeWhitespace(entry.gender),
      grammatical_case: normalizeWhitespace(entry.case),
      grammatical_number: normalizeWhitespace(entry.number),
      tense: normalizeWhitespace(entry.tense),
      voice: normalizeWhitespace(entry.voice),
      mood: normalizeWhitespace(entry.mood),
      person: normalizeWhitespace(entry.person),
      semantic_domain: [],
      frequency: 0,
      cognates: [],
      nt_usage: null,
      lxx_usage: null,
    });
  }

  console.log(`✅ Retrieved ${words.length.toLocaleString()} Greek entries`);
  return words;
}

async function populateGreekWords(words: GreekWord[]) {
  console.log(`\n🚀 Inserting ${words.length.toLocaleString()} Greek words into Supabase…\n`);

  const batchSize = 200;
  let imported = 0;
  let errors = 0;

  for (let i = 0; i < words.length; i += batchSize) {
    const batch = words.slice(i, i + batchSize);

    try {
      const { data, error } = await supabase.rpc('import_greek_words', {
        data: batch as any,
      });

      if (error) {
        console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message);
        errors += batch.length;
      } else {
        const importedCount = data?.[0]?.imported_count ?? batch.length;
        const updatedCount = data?.[0]?.updated_count ?? 0;
        imported += importedCount;
        console.log(
          `✅ Batch ${Math.floor(i / batchSize) + 1}: ${importedCount} imported, ${updatedCount} updated (${Math.min(i + batch.length, words.length)}/${words.length})`,
        );
      }
    } catch (err: any) {
      console.error(`💥 Batch ${Math.floor(i / batchSize) + 1} error:`, err.message);
      errors += batch.length;
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log('🎉 GREEK LEXICON POPULATION COMPLETE!\n');
  console.log(`✅ Successfully processed: ${imported}`);
  console.log(`❌ Errors: ${errors}`);
}

async function checkProgress() {
  const { count, error } = await supabase
    .from('greek_words')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error('❌ Failed to fetch current Greek word count:', error.message);
    return;
  }

  console.log(`📊 Current Greek words in database: ${count?.toLocaleString() ?? '0'}`);
}

async function main() {
  try {
    console.log('🎉 AUTOMATED GREEK LEXICON POPULATION');
    console.log('═══════════════════════════════════════════════════\n');

    await checkProgress();

    const words = await fetchOpenScripturesGreekLexicon();

    const savePath = process.argv.find((arg) => arg.startsWith('--save='));
    if (savePath) {
      const outputPath = path.resolve(savePath.split('=')[1]);
      writeFileSync(outputPath, JSON.stringify(words, null, 2), 'utf-8');
      console.log(`💾 Saved fetched lexicon to ${outputPath}\n`);
    }

    await populateGreekWords(words);
    await checkProgress();
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message);
    process.exit(1);
  }
}

main();

