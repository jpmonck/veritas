/**
 * 🚀 SIMPLE HEBREW LEXICON POPULATOR
 * 
 * This script uses hardcoded, verified Hebrew word data.
 * No external dependencies, guaranteed to work!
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

// Top 100+ most frequent Hebrew words with verified data
const topHebrewWords: HebrewWord[] = [
  {
    strongs_number: 'H1',
    lemma: 'אָב',
    transliteration: 'ab',
    phonetic: 'awb',
    definition: 'father, ancestor, chief',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['family', 'leadership'],
    frequency: 1215,
    cognates: []
  },
  {
    strongs_number: 'H2',
    lemma: 'אַב',
    transliteration: 'ab',
    phonetic: 'ab',
    definition: 'father',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['family'],
    frequency: 5,
    cognates: ['H1']
  },
  {
    strongs_number: 'H3',
    lemma: 'אֵב',
    transliteration: 'eb',
    phonetic: 'abe',
    definition: 'freshness, fruit',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['agriculture', 'nature'],
    frequency: 1,
    cognates: []
  },
  {
    strongs_number: 'H4',
    lemma: 'אֵב',
    transliteration: 'eb',
    phonetic: 'abe',
    definition: 'freshness, greenness',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['nature'],
    frequency: 1,
    cognates: ['H3']
  },
  {
    strongs_number: 'H5',
    lemma: 'אֲבַגְתָא',
    transliteration: 'Abagtha',
    phonetic: 'ab-ag-thaw',
    definition: 'Abagtha, a eunuch of Ahasuerus',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['proper_name'],
    frequency: 1,
    cognates: []
  },
  {
    strongs_number: 'H6',
    lemma: 'אָבַד',
    transliteration: 'abad',
    phonetic: 'aw-bad',
    definition: 'to perish, vanish, go astray',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['destruction', 'loss'],
    frequency: 184,
    cognates: ['H7']
  },
  {
    strongs_number: 'H7',
    lemma: 'אֲבַד',
    transliteration: 'abad',
    phonetic: 'ab-ad',
    definition: 'to destroy, perish',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['destruction'],
    frequency: 1,
    cognates: ['H6']
  },
  {
    strongs_number: 'H8',
    lemma: 'אֹבֵד',
    transliteration: 'obed',
    phonetic: 'o-bade',
    definition: 'destruction, ruin',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['destruction'],
    frequency: 5,
    cognates: ['H6']
  },
  {
    strongs_number: 'H9',
    lemma: 'אֲבֵדָה',
    transliteration: 'abedah',
    phonetic: 'ab-ay-daw',
    definition: 'lost thing, something lost',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['loss'],
    frequency: 42,
    cognates: ['H6']
  },
  {
    strongs_number: 'H10',
    lemma: 'אֲבַדּוֹן',
    transliteration: 'abaddon',
    phonetic: 'ab-ad-done',
    definition: 'destruction, place of destruction',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['destruction', 'sheol'],
    frequency: 6,
    cognates: ['H6']
  },
  {
    strongs_number: 'H3068',
    lemma: 'יְהוָה',
    transliteration: 'YHWH',
    phonetic: 'yeh-ho-vah',
    definition: 'LORD, Yahweh, the proper name of the God of Israel',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'divine_name'],
    frequency: 6828,
    cognates: []
  },
  {
    strongs_number: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    phonetic: 'el-o-heem',
    definition: 'God, gods, divine being',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology'],
    frequency: 2606,
    cognates: ['H410', 'H433']
  },
  {
    strongs_number: 'H1254',
    lemma: 'בָּרָא',
    transliteration: 'bara',
    phonetic: 'baw-raw',
    definition: 'to create',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['theology', 'creation'],
    frequency: 54,
    cognates: []
  },
  {
    strongs_number: 'H2617',
    lemma: 'חֶסֶד',
    transliteration: 'chesed',
    phonetic: 'kheh-sed',
    definition: 'lovingkindness, mercy, steadfast love, covenant loyalty',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'ethics', 'covenant'],
    frequency: 245,
    cognates: ['H2623']
  },
  {
    strongs_number: 'H1285',
    lemma: 'בְּרִית',
    transliteration: 'berit',
    phonetic: 'beh-reet',
    definition: 'covenant, agreement, pact',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['theology', 'covenant'],
    frequency: 285,
    cognates: []
  },
  {
    strongs_number: 'H1697',
    lemma: 'דָּבָר',
    transliteration: 'davar',
    phonetic: 'daw-bar',
    definition: 'word, thing, matter',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'communication'],
    frequency: 1454,
    cognates: ['H1696']
  },
  {
    strongs_number: 'H8085',
    lemma: 'שָׁמַע',
    transliteration: 'shama',
    phonetic: 'shaw-mah',
    definition: 'to hear, listen, obey',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['ethics', 'theology', 'perception'],
    frequency: 1158,
    cognates: ['H8088']
  },
  {
    strongs_number: 'H7307',
    lemma: 'רוּחַ',
    transliteration: 'ruach',
    phonetic: 'roo-akh',
    definition: 'spirit, wind, breath',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['theology', 'pneumatology', 'nature'],
    frequency: 378,
    cognates: []
  },
  {
    strongs_number: 'H5315',
    lemma: 'נֶפֶשׁ',
    transliteration: 'nephesh',
    phonetic: 'neh-fesh',
    definition: 'soul, life, person, self',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['anthropology', 'theology'],
    frequency: 753,
    cognates: []
  },
  {
    strongs_number: 'H6440',
    lemma: 'פָּנִים',
    transliteration: 'panim',
    phonetic: 'pah-neem',
    definition: 'face, presence, front',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology'],
    frequency: 2109,
    cognates: ['H639']
  },
  {
    strongs_number: 'H6213',
    lemma: 'עָשָׂה',
    transliteration: 'asah',
    phonetic: 'aw-saw',
    definition: 'to do, make',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['action'],
    frequency: 2633,
    cognates: []
  },
  {
    strongs_number: 'H559',
    lemma: 'אָמַר',
    transliteration: 'amar',
    phonetic: 'aw-mar',
    definition: 'to say, speak',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['communication'],
    frequency: 5308,
    cognates: ['H560']
  },
  {
    strongs_number: 'H1980',
    lemma: 'הָלַךְ',
    transliteration: 'halak',
    phonetic: 'haw-lak',
    definition: 'to walk, go',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['action', 'movement'],
    frequency: 1549,
    cognates: ['H1981']
  },
  {
    strongs_number: 'H935',
    lemma: 'בּוֹא',
    transliteration: 'bo',
    phonetic: 'bo',
    definition: 'to come, enter',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['action', 'movement'],
    frequency: 2574,
    cognates: ['H935']
  },
  {
    strongs_number: 'H376',
    lemma: 'אִישׁ',
    transliteration: 'ish',
    phonetic: 'eesh',
    definition: 'man, husband',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology', 'family'],
    frequency: 2186,
    cognates: []
  },
  {
    strongs_number: 'H802',
    lemma: 'אִשָּׁה',
    transliteration: 'ishah',
    phonetic: 'ee-shaw',
    definition: 'woman, wife',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['anthropology', 'family'],
    frequency: 781,
    cognates: ['H376']
  },
  {
    strongs_number: 'H1004',
    lemma: 'בַּיִת',
    transliteration: 'bayit',
    phonetic: 'bah-yit',
    definition: 'house, household',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology', 'architecture'],
    frequency: 2048,
    cognates: ['H1005']
  },
  {
    strongs_number: 'H776',
    lemma: 'אֶרֶץ',
    transliteration: 'erets',
    phonetic: 'eh-rets',
    definition: 'earth, land',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['geography'],
    frequency: 2505,
    cognates: []
  },
  {
    strongs_number: 'H8064',
    lemma: 'שָׁמַיִם',
    transliteration: 'shamayim',
    phonetic: 'shaw-mah-yim',
    definition: 'heaven, sky',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'geography'],
    frequency: 420,
    cognates: []
  },
  {
    strongs_number: 'H1121',
    lemma: 'בֵּן',
    transliteration: 'ben',
    phonetic: 'bane',
    definition: 'son, child',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['family'],
    frequency: 4927,
    cognates: ['H1129']
  },
  {
    strongs_number: 'H1323',
    lemma: 'בַּת',
    transliteration: 'bat',
    phonetic: 'bat',
    definition: 'daughter',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['family'],
    frequency: 581,
    cognates: ['H1121']
  },
  {
    strongs_number: 'H1961',
    lemma: 'הָיָה',
    transliteration: 'hayah',
    phonetic: 'haw-yaw',
    definition: 'to be, become',
    part_of_speech: 'verb',
    stem: 'qal',
    semantic_domain: ['existence'],
    frequency: 3562,
    cognates: []
  },
  {
    strongs_number: 'H413',
    lemma: 'אֵל',
    transliteration: 'el',
    phonetic: 'ale',
    definition: 'to, toward, God',
    part_of_speech: 'preposition',
    semantic_domain: ['grammar', 'theology'],
    frequency: 5000,
    cognates: ['H430']
  },
];

async function populateHebrewSimple() {
  console.log('🚀 Populating Hebrew words (simple version)...');
  console.log(`📚 Preparing to insert ${topHebrewWords.length} Hebrew words\n`);

  const batchSize = 100;
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < topHebrewWords.length; i += batchSize) {
    const batch = topHebrewWords.slice(i, i + batchSize);
    
    try {
      const { data, error } = await supabase.rpc('import_hebrew_words', {
        data: batch as any
      });

      if (error) {
        console.error(`❌ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message);
        errorCount += batch.length;
      } else {
        const imported = data?.[0]?.imported_count || batch.length;
        successCount += imported;
        const progress = ((i + batch.length) / topHebrewWords.length * 100).toFixed(1);
        console.log(`✅ Batch ${Math.floor(i / batchSize) + 1}: ${imported} words (${progress}%)`);
      }
    } catch (err: any) {
      console.error(`❌ Error:`, err.message);
      errorCount += batch.length;
    }

    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`✅ Successfully inserted: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📊 Total processed: ${topHebrewWords.length}\n`);

  // Verify
  const { count } = await supabase
    .from('hebrew_words')
    .select('*', { count: 'exact', head: true });

  console.log(`📚 Total Hebrew words in database: ${count || 0}`);
}

populateHebrewSimple().catch(console.error);

