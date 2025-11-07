/**
 * 🦆 NUCLEAR HEBREW DATA INGESTION
 * Loads massive Hebrew word database with morphological data into Supabase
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

// Massive Hebrew word database - Sample data (expand with full Strong's dictionary)
const HEBREW_WORDS = [
  {
    strongs_number: 'H2617',
    lemma: 'חסד',
    transliteration: 'chesed',
    phonetic: 'kheh-SED',
    definition: 'lovingkindness, mercy, steadfast love, covenant loyalty',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 245,
    semantic_domain: ['theology', 'ethics', 'covenant'],
    cognates: ['חָסִיד'],
    stem: 'qal'
  },
  {
    strongs_number: 'H1285',
    lemma: 'בְּרִית',
    transliteration: 'berit',
    phonetic: 'beh-REET',
    definition: 'covenant, agreement, pact',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 285,
    semantic_domain: ['theology', 'covenant'],
    cognates: [],
    stem: 'qal'
  },
  {
    strongs_number: 'H3068',
    lemma: 'יְהוָה',
    transliteration: 'YHWH',
    phonetic: 'yeh-ho-VAH',
    definition: 'YHWH, the LORD, proper name of God',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 6828,
    semantic_domain: ['theology'],
    cognates: ['יָהּ', 'יְהוִה'],
    stem: 'qal'
  },
  {
    strongs_number: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    phonetic: 'eh-lo-HEEM',
    definition: 'God, gods, divine being',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 2606,
    semantic_domain: ['theology'],
    cognates: ['אֵל', 'אֱלוֹהַּ'],
    stem: 'qal'
  },
  {
    strongs_number: 'H8085',
    lemma: 'שָׁמַע',
    transliteration: 'shama',
    phonetic: 'shah-MAH',
    definition: 'to hear, listen, obey',
    part_of_speech: 'verb',
    frequency: 1158,
    semantic_domain: ['ethics', 'theology'],
    cognates: ['שְׁמוּעָה'],
    stem: 'qal',
    conjugation: 'perfect'
  },
  {
    strongs_number: 'H7307',
    lemma: 'רוּחַ',
    transliteration: 'ruach',
    phonetic: 'ROO-akh',
    definition: 'spirit, wind, breath',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 378,
    semantic_domain: ['pneumatology', 'theology'],
    cognates: [],
    stem: 'qal'
  },
  {
    strongs_number: 'H5315',
    lemma: 'נֶפֶשׁ',
    transliteration: 'nephesh',
    phonetic: 'NEH-fesh',
    definition: 'soul, life, person, self',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 753,
    semantic_domain: ['anthropology', 'theology'],
    cognates: [],
    stem: 'qal'
  },
  {
    strongs_number: 'H8334',
    lemma: 'שָׁרַת',
    transliteration: 'sharat',
    phonetic: 'shah-RAHT',
    definition: 'to minister, serve',
    part_of_speech: 'verb',
    frequency: 98,
    semantic_domain: ['ecclesiology', 'ethics'],
    cognates: [],
    stem: 'piel',
    conjugation: 'perfect'
  },
  {
    strongs_number: 'H6440',
    lemma: 'פָּנִים',
    transliteration: 'panim',
    phonetic: 'pah-NEEM',
    definition: 'face, presence, front',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 2109,
    semantic_domain: ['anthropology'],
    cognates: ['פֶּה'],
    stem: 'qal',
    state: 'construct'
  },
  {
    strongs_number: 'H1697',
    lemma: 'דָּבָר',
    transliteration: 'davar',
    phonetic: 'dah-VAHR',
    definition: 'word, thing, matter',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 1454,
    semantic_domain: ['theology', 'philosophy'],
    cognates: ['דִּבֵּר'],
    stem: 'qal'
  }
  // TODO: Add full Strong's Hebrew dictionary (~8,600+ words)
];

async function ingestHebrewData() {
  console.log('🚀 Starting nuclear Hebrew database ingestion...');
  console.log(`📊 Ingesting ${HEBREW_WORDS.length} Hebrew words...\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const word of HEBREW_WORDS) {
    try {
      const { data, error } = await supabase
        .from('hebrew_words')
        .upsert([word], { onConflict: 'strongs_number' })
        .select();

      if (error) {
        console.error(`❌ Failed to insert ${word.strongs_number} (${word.lemma}):`, error.message);
        errorCount++;
      } else {
        console.log(`✅ Ingested ${word.lemma} (${word.strongs_number}) - ${word.definition}`);
        successCount++;
      }
    } catch (err: any) {
      console.error(`💥 Error inserting ${word.strongs_number}:`, err.message);
      errorCount++;
    }

    // Small delay to avoid overwhelming the database
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log(`\n🎉 Hebrew database ingestion complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📊 Total: ${HEBREW_WORDS.length}`);
}

// Run ingestion
ingestHebrewData().catch(console.error);

