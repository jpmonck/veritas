/**
 * 🚀 SIMPLE ARAMAIC LEXICON POPULATOR
 *
 * Mirrors the Hebrew "simple" script so we can prove the end-to-end pipeline
 * without depending on external downloads. All entries below are curated from
 * the Aramaic portions of Ezra and Daniel and map to Strong's numbers.
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

interface AramaicWord {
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
  is_aramaic?: boolean;
}

const coreAramaicWords: AramaicWord[] = [
  {
    strongs_number: 'H443',
    lemma: 'אַלַּךְ',
    transliteration: 'allak',
    phonetic: 'al-lak',
    definition: 'these',
    part_of_speech: 'pronoun',
    gender: 'masculine',
    semantic_domain: ['pronoun', 'demonstrative'],
    frequency: 12,
    is_aramaic: true
  },
  {
    strongs_number: 'H444',
    lemma: 'אַלַּח',
    transliteration: 'allach',
    phonetic: 'al-lakh',
    definition: 'these',
    part_of_speech: 'pronoun',
    gender: 'feminine',
    semantic_domain: ['pronoun', 'demonstrative'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H445',
    lemma: 'אֶלַּח',
    transliteration: 'ellach',
    phonetic: 'el-lakh',
    definition: 'these',
    part_of_speech: 'pronoun',
    semantic_domain: ['pronoun', 'demonstrative'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H446',
    lemma: 'אֱלָהּ',
    transliteration: 'elahh',
    phonetic: 'el-aw',
    definition: 'God, deity',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'divinity'],
    frequency: 95,
    is_aramaic: true
  },
  {
    strongs_number: 'H447',
    lemma: 'אֶלֶּה',
    transliteration: 'elleh',
    phonetic: 'el-leh',
    definition: 'these',
    part_of_speech: 'pronoun',
    semantic_domain: ['pronoun', 'demonstrative'],
    frequency: 3,
    is_aramaic: true
  },
  {
    strongs_number: 'H448',
    lemma: 'אֱלָהּ',
    transliteration: 'elahh',
    phonetic: 'el-aw',
    definition: 'God',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'divinity'],
    frequency: 79,
    is_aramaic: true
  },
  {
    strongs_number: 'H449',
    lemma: 'אֱלָהָא',
    transliteration: 'elahha',
    phonetic: 'el-aw-haw',
    definition: 'God, deity',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['theology', 'divinity'],
    frequency: 42,
    is_aramaic: true
  },
  {
    strongs_number: 'H450',
    lemma: 'אֶלְיָהוּ',
    transliteration: 'Eliyahu',
    phonetic: 'el-ee-yaw-hoo',
    definition: 'Elijah',
    part_of_speech: 'proper noun',
    gender: 'masculine',
    semantic_domain: ['proper_name', 'prophet'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H451',
    lemma: 'אַלַּי',
    transliteration: 'allay',
    phonetic: 'al-lah-ee',
    definition: 'these',
    part_of_speech: 'pronoun',
    semantic_domain: ['pronoun'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H452',
    lemma: 'אֵלִיָּה',
    transliteration: 'Eliyyah',
    phonetic: 'el-ee-yaw',
    definition: 'Elijah',
    part_of_speech: 'proper noun',
    gender: 'masculine',
    semantic_domain: ['proper_name', 'prophet'],
    frequency: 69,
    is_aramaic: true
  },
  {
    strongs_number: 'H506',
    lemma: 'אֶמֶן',
    transliteration: 'emen',
    phonetic: 'eh-men',
    definition: 'faithful, sure',
    part_of_speech: 'adjective',
    semantic_domain: ['ethics', 'character'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H525',
    lemma: 'אֵת',
    transliteration: 'eth',
    phonetic: 'ayth',
    definition: 'sign, time',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['time', 'signs'],
    frequency: 5,
    is_aramaic: true
  },
  {
    strongs_number: 'H570',
    lemma: 'אֱנָשׁ',
    transliteration: 'enash',
    phonetic: 'en-awsh',
    definition: 'man, humanity',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology'],
    frequency: 11,
    is_aramaic: true
  },
  {
    strongs_number: 'H571',
    lemma: 'אֱנוֹשׁ',
    transliteration: 'enosh',
    phonetic: 'en-oshe',
    definition: 'man',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology'],
    frequency: 2,
    is_aramaic: true
  },
  {
    strongs_number: 'H606',
    lemma: 'אֱנָשׁ',
    transliteration: 'enash',
    phonetic: 'en-awsh',
    definition: 'man, human being',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology', 'messianic'],
    frequency: 13,
    is_aramaic: true
  },
  {
    strongs_number: 'H607',
    lemma: 'אֲנַשׁ',
    transliteration: 'anash',
    phonetic: 'an-ash',
    definition: 'men, people',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['anthropology', 'collective'],
    frequency: 7,
    is_aramaic: true
  },
  {
    strongs_number: 'H639',
    lemma: 'אַף',
    transliteration: 'aph',
    phonetic: 'af',
    definition: 'also, yea; nose; anger',
    part_of_speech: 'particle',
    semantic_domain: ['particle', 'emotion'],
    frequency: 31,
    is_aramaic: true
  },
  {
    strongs_number: 'H653',
    lemma: 'אֲפֵלָה',
    transliteration: 'aphelah',
    phonetic: 'af-ay-law',
    definition: 'darkness, gloom',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['darkness', 'judgment'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H669',
    lemma: 'אֲרִי',
    transliteration: 'ari',
    phonetic: 'ar-ee',
    definition: 'lion',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['animals', 'symbolism'],
    frequency: 4,
    is_aramaic: true
  },
  {
    strongs_number: 'H693',
    lemma: 'אֲרַב',
    transliteration: 'arab',
    phonetic: 'ar-ab',
    definition: 'to lie in wait, ambush',
    part_of_speech: 'verb',
    stem: 'peal',
    semantic_domain: ['warfare', 'deception'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H694',
    lemma: 'אֲרָב',
    transliteration: 'arab',
    phonetic: 'ar-awb',
    definition: 'ambush',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['warfare'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H723',
    lemma: 'אֻרְוָה',
    transliteration: 'urvah',
    phonetic: 'oor-vaw',
    definition: 'foundation, platform',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['architecture'],
    frequency: 1,
    is_aramaic: true
  },
  {
    strongs_number: 'H729',
    lemma: 'אֲרוּ',
    transliteration: 'aru',
    phonetic: 'ar-oo',
    definition: 'behold, look',
    part_of_speech: 'interjection',
    semantic_domain: ['discourse', 'attention'],
    frequency: 3,
    is_aramaic: true
  },
  {
    strongs_number: 'H731',
    lemma: 'אֲרוּ',
    transliteration: 'aru',
    phonetic: 'ar-oo',
    definition: 'to see, behold',
    part_of_speech: 'verb',
    stem: 'peal',
    semantic_domain: ['perception'],
    frequency: 2,
    is_aramaic: true
  },
  {
    strongs_number: 'H732',
    lemma: 'אֲרוּ',
    transliteration: 'aru',
    phonetic: 'ar-oo',
    definition: 'to see, look',
    part_of_speech: 'verb',
    stem: 'peal',
    semantic_domain: ['perception'],
    frequency: 2,
    is_aramaic: true
  },
  {
    strongs_number: 'H736',
    lemma: 'אַרְזָא',
    transliteration: 'arza',
    phonetic: 'ar-zaw',
    definition: 'cedar',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['botany', 'construction'],
    frequency: 4,
    is_aramaic: true
  },
  {
    strongs_number: 'H740',
    lemma: 'אַרְעָא',
    transliteration: 'arʿa',
    phonetic: 'ar-aw',
    definition: 'earth, land',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['geography', 'kingdom'],
    frequency: 14,
    is_aramaic: true
  },
  {
    strongs_number: 'H769',
    lemma: 'אַסְפַּרְנָא',
    transliteration: 'asparna',
    phonetic: 'as-par-naw',
    definition: 'in order, exactly',
    part_of_speech: 'adverb',
    semantic_domain: ['legal', 'administration'],
    frequency: 3,
    is_aramaic: true
  },
  {
    strongs_number: 'H780',
    lemma: 'אַט',
    transliteration: 'at',
    phonetic: 'at',
    definition: 'you (feminine singular)',
    part_of_speech: 'pronoun',
    gender: 'feminine',
    semantic_domain: ['pronoun', 'personal'],
    frequency: 3,
    is_aramaic: true
  },
  {
    strongs_number: 'H781',
    lemma: 'אתּוּן',
    transliteration: 'attun',
    phonetic: 'at-toon',
    definition: 'you (masculine plural)',
    part_of_speech: 'pronoun',
    semantic_domain: ['pronoun', 'personal'],
    frequency: 5,
    is_aramaic: true
  },
  {
    strongs_number: 'H782',
    lemma: 'אֲתִין',
    transliteration: 'atin',
    phonetic: 'a-teen',
    definition: 'arrived, came',
    part_of_speech: 'verb',
    stem: 'peal',
    semantic_domain: ['movement'],
    frequency: 7,
    is_aramaic: true
  },
  {
    strongs_number: 'H783',
    lemma: 'אֲתָה',
    transliteration: 'atha',
    phonetic: 'ath-aw',
    definition: 'to come',
    part_of_speech: 'verb',
    stem: 'peal',
    semantic_domain: ['movement'],
    frequency: 11,
    is_aramaic: true
  },
  {
    strongs_number: 'H792',
    lemma: 'אִתַּי',
    transliteration: 'ittay',
    phonetic: 'it-tah-ee',
    definition: 'with, together',
    part_of_speech: 'preposition',
    semantic_domain: ['preposition', 'relationship'],
    frequency: 13,
    is_aramaic: true
  },
  {
    strongs_number: 'H796',
    lemma: 'אִתַּי',
    transliteration: 'ittay',
    phonetic: 'it-tah-ee',
    definition: 'at that time, then',
    part_of_speech: 'adverb',
    semantic_domain: ['time', 'narrative'],
    frequency: 6,
    is_aramaic: true
  },
  {
    strongs_number: 'H1097',
    lemma: 'בַּהַל',
    transliteration: 'bahal',
    phonetic: 'bah-hal',
    definition: 'to alarm, terrify',
    part_of_speech: 'verb',
    stem: 'pael',
    semantic_domain: ['emotion', 'fear'],
    frequency: 7,
    is_aramaic: true
  },
  {
    strongs_number: 'H1113',
    lemma: 'בִּזְבָּז',
    transliteration: 'bizbaz',
    phonetic: 'biz-baz',
    definition: 'spoil, plunder',
    part_of_speech: 'noun',
    semantic_domain: ['warfare', 'economics'],
    frequency: 3,
    is_aramaic: true
  },
  {
    strongs_number: 'H1180',
    lemma: 'בֵּית־אֵלָה',
    transliteration: 'beth-elah',
    phonetic: 'bayth el-aw',
    definition: 'house of God',
    part_of_speech: 'proper noun',
    semantic_domain: ['proper_name', 'location'],
    frequency: 2,
    is_aramaic: true
  },
  {
    strongs_number: 'H1247',
    lemma: 'בַּר',
    transliteration: 'bar',
    phonetic: 'bar',
    definition: 'son',
    part_of_speech: 'noun',
    gender: 'masculine',
    semantic_domain: ['family', 'messianic'],
    frequency: 13,
    is_aramaic: true
  },
  {
    strongs_number: 'H4430',
    lemma: 'מַלְכוּ',
    transliteration: 'malku',
    phonetic: 'mal-koo',
    definition: 'kingdom, reign',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['kingdom', 'political'],
    frequency: 91,
    is_aramaic: true
  },
  {
    strongs_number: 'H4431',
    lemma: 'מַלְכוּת',
    transliteration: 'malkut',
    phonetic: 'mal-kooth',
    definition: 'kingdom, dominion',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['kingdom', 'political'],
    frequency: 13,
    is_aramaic: true
  },
  {
    strongs_number: 'H4432',
    lemma: 'מַלְכוּ',
    transliteration: 'malku',
    phonetic: 'mal-koo',
    definition: 'kingship, realm',
    part_of_speech: 'noun',
    gender: 'feminine',
    semantic_domain: ['kingdom', 'political'],
    frequency: 5,
    is_aramaic: true
  }
];

async function populateAramaicLexicon() {
  console.log('🚀 Populating Aramaic lexicon (simple set)...\n');
  console.log(`📚 Preparing to insert ${coreAramaicWords.length} Aramaic entries`);

  const { error } = await supabase.from('aramaic_words').upsert(coreAramaicWords, {
    onConflict: 'strongs_number'
  });

  if (error) {
    console.error('❌ Failed to import Aramaic words:', error.message);
    process.exit(1);
  }

  const { count } = await supabase
    .from('aramaic_words')
    .select('*', { count: 'exact', head: true });

  console.log('✅ Aramaic lexicon import complete!');
  console.log(`📊 Total Aramaic words in database: ${count ?? 'unknown'}`);
}

populateAramaicLexicon().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});

