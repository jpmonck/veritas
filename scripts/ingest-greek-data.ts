/**
 * 🦆 NUCLEAR GREEK DATA INGESTION
 * Loads massive Greek word database with morphological data into Supabase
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

// Massive Greek word database - Sample data (expand with full Strong's dictionary)
const GREEK_WORDS = [
  {
    strongs_number: 'G3056',
    lemma: 'λόγος',
    transliteration: 'logos',
    phonetic: 'LOG-os',
    definition: 'word, speech, discourse, reason, principle',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 330,
    semantic_domain: ['theology', 'philosophy', 'christology'],
    cognates: ['λογικός', 'λόγιον'],
    nt_usage: {
      total: 330,
      books: ['John', 'Revelation', 'Hebrews'],
      examples: ['John 1:1', 'Hebrews 4:12']
    }
  },
  {
    strongs_number: 'G5485',
    lemma: 'χάρις',
    transliteration: 'charis',
    phonetic: 'KHAR-is',
    definition: 'grace, kindness, favor, goodwill',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 155,
    semantic_domain: ['soteriology', 'theology', 'ethics'],
    cognates: ['χαρίζομαι', 'χάρισμα'],
    nt_usage: {
      total: 155,
      books: ['Romans', 'Ephesians', 'Titus'],
      examples: ['Romans 3:24', 'Ephesians 2:8']
    }
  },
  {
    strongs_number: 'G26',
    lemma: 'ἀγάπη',
    transliteration: 'agape',
    phonetic: 'ag-AH-pay',
    definition: 'love, affection, benevolence',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 116,
    semantic_domain: ['theology', 'ethics', 'anthropology'],
    cognates: ['ἀγαπάω'],
    nt_usage: {
      total: 116,
      books: ['1 John', '1 Corinthians', 'Romans'],
      examples: ['1 John 4:8', '1 Corinthians 13:13']
    }
  },
  {
    strongs_number: 'G4102',
    lemma: 'πίστις',
    transliteration: 'pistis',
    phonetic: 'PIS-tis',
    definition: 'faith, trust, belief',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 243,
    semantic_domain: ['soteriology', 'theology', 'anthropology'],
    cognates: ['πιστεύω', 'πιστός'],
    nt_usage: {
      total: 243,
      books: ['Romans', 'Hebrews', 'James'],
      examples: ['Romans 1:17', 'Hebrews 11:1']
    }
  },
  {
    strongs_number: 'G2222',
    lemma: 'ζωή',
    transliteration: 'zoe',
    phonetic: 'dzo-AY',
    definition: 'life, existence, vitality',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 134,
    semantic_domain: ['soteriology', 'christology', 'anthropology'],
    cognates: ['ζάω', 'ζωοποιέω'],
    nt_usage: {
      total: 134,
      books: ['John', 'Romans', '1 John'],
      examples: ['John 10:10', 'Romans 6:23']
    }
  },
  {
    strongs_number: 'G4991',
    lemma: 'σωτηρία',
    transliteration: 'soteria',
    phonetic: 'so-tay-REE-ah',
    definition: 'salvation, deliverance, rescue',
    part_of_speech: 'noun',
    gender: 'feminine',
    frequency: 46,
    semantic_domain: ['soteriology', 'theology'],
    cognates: ['σώζω', 'σωτήρ'],
    nt_usage: {
      total: 46,
      books: ['Romans', 'Ephesians', 'Hebrews'],
      examples: ['Romans 1:16', 'Ephesians 6:17']
    }
  },
  {
    strongs_number: 'G5547',
    lemma: 'Χριστός',
    transliteration: 'Christos',
    phonetic: 'khris-TOS',
    definition: 'Christ, anointed one, Messiah',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 529,
    semantic_domain: ['christology', 'theology'],
    cognates: ['χρίω'],
    nt_usage: {
      total: 529,
      books: ['All NT books'],
      examples: ['Matthew 1:1', '1 Corinthians 15:3']
    }
  },
  {
    strongs_number: 'G2316',
    lemma: 'θεός',
    transliteration: 'theos',
    phonetic: 'theh-OS',
    definition: 'God, deity, divine being',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 1317,
    semantic_domain: ['theology', 'christology'],
    cognates: ['θεῖος', 'θεότης'],
    nt_usage: {
      total: 1317,
      books: ['All NT books'],
      examples: ['John 1:1', 'Romans 1:20']
    }
  },
  {
    strongs_number: 'G2962',
    lemma: 'κύριος',
    transliteration: 'kyrios',
    phonetic: 'KOO-ree-os',
    definition: 'Lord, master, owner',
    part_of_speech: 'noun',
    gender: 'masculine',
    frequency: 717,
    semantic_domain: ['christology', 'theology'],
    cognates: ['κυριεύω'],
    nt_usage: {
      total: 717,
      books: ['All NT books'],
      examples: ['Romans 10:9', 'Philippians 2:11']
    }
  },
  {
    strongs_number: 'G4151',
    lemma: 'πνεῦμα',
    transliteration: 'pneuma',
    phonetic: 'PNYOO-mah',
    definition: 'spirit, wind, breath',
    part_of_speech: 'noun',
    gender: 'neuter',
    frequency: 379,
    semantic_domain: ['pneumatology', 'theology'],
    cognates: ['πνέω'],
    nt_usage: {
      total: 379,
      books: ['All NT books'],
      examples: ['John 3:8', 'Romans 8:9']
    }
  }
  // TODO: Add full Strong's Greek dictionary (~5,500+ words)
];

async function ingestGreekData() {
  console.log('🚀 Starting nuclear Greek database ingestion...');
  console.log(`📊 Ingesting ${GREEK_WORDS.length} Greek words...\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const word of GREEK_WORDS) {
    try {
      const { data, error } = await supabase
        .from('greek_words')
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

  console.log(`\n🎉 Greek database ingestion complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📊 Total: ${GREEK_WORDS.length}`);
}

// Run ingestion
ingestGreekData().catch(console.error);

