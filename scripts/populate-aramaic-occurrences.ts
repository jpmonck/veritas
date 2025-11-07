import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync } from 'fs';
import { basename, resolve } from 'path';
import { XMLParser } from 'fast-xml-parser';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BOOK_NAME_MAP: Record<string, string> = {
  Gen: 'Genesis',
  Exod: 'Exodus',
  Lev: 'Leviticus',
  Num: 'Numbers',
  Deut: 'Deuteronomy',
  Josh: 'Joshua',
  Judg: 'Judges',
  Ruth: 'Ruth',
  '1Sam': '1 Samuel',
  '2Sam': '2 Samuel',
  '1Kgs': '1 Kings',
  '2Kgs': '2 Kings',
  '1Chr': '1 Chronicles',
  '2Chr': '2 Chronicles',
  Ezra: 'Ezra',
  Neh: 'Nehemiah',
  Esth: 'Esther',
  Job: 'Job',
  Ps: 'Psalms',
  Prov: 'Proverbs',
  Eccl: 'Ecclesiastes',
  Song: 'Song of Songs',
  Isa: 'Isaiah',
  Jer: 'Jeremiah',
  Lam: 'Lamentations',
  Ezek: 'Ezekiel',
  Dan: 'Daniel',
  Hos: 'Hosea',
  Joel: 'Joel',
  Amos: 'Amos',
  Obad: 'Obadiah',
  Jonah: 'Jonah',
  Mic: 'Micah',
  Nah: 'Nahum',
  Hab: 'Habakkuk',
  Zeph: 'Zephaniah',
  Hag: 'Haggai',
  Zech: 'Zechariah',
  Mal: 'Malachi'
};

type AramaicWordMap = Record<string, string>;

interface OccurrenceRecord {
  aramaic_word_id: string;
  strongs_number: string;
  passage: string;
  book: string;
  chapter: number;
  verse: number;
  form: string;
  verse_text: string;
  word_index: number;
  morphological_code?: string;
  context_window: string;
  syntax_role: string | null;
  semantic_tags: string[];
  significance_score: number;
  wlc_id: string;
}

function normalizeStrong(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const digits = value.match(/\d+/g);
  if (!digits || !digits.length) return undefined;
  const last = digits[digits.length - 1];
  return `H${parseInt(last, 10)}`;
}

function getContextWindow(words: string[], index: number, radius = 3): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(words.length, index + radius + 1);
  return words.slice(start, end).join(' ').replace(/\s+/g, ' ').trim();
}

async function loadAramaicWordMap(): Promise<AramaicWordMap> {
  const map: AramaicWordMap = {};
  let page = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await supabase
      .from('aramaic_words')
      .select('id, strongs_number')
      .range(page * pageSize, page * pageSize + pageSize - 1);

    if (error) {
      throw new Error(`Failed to load Aramaic word map: ${error.message}`);
    }

    if (!data || data.length === 0) {
      break;
    }

    for (const row of data) {
      if (row.strongs_number) {
        map[row.strongs_number] = row.id;
      }
    }

    if (data.length < pageSize) {
      break;
    }

    page += 1;
  }

  return map;
}

function parseWlcFile(filePath: string, strongToId: AramaicWordMap): OccurrenceRecord[] {
  const xml = readFileSync(filePath, 'utf8');
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text' });
  const doc = parser.parse(xml);
  const occurrences: OccurrenceRecord[] = [];
  const seen = new Set<string>();

  const bookCode = basename(filePath, '.xml');
  const bookName = BOOK_NAME_MAP[bookCode] || bookCode;

  const chapters = Array.isArray(doc.osis?.osisText?.div?.chapter)
    ? doc.osis.osisText.div.chapter
    : doc.osis?.osisText?.div?.chapter
    ? [doc.osis.osisText.div.chapter]
    : [];

  for (const chapterNode of chapters) {
    const verses = Array.isArray(chapterNode.verse)
      ? chapterNode.verse
      : chapterNode.verse
      ? [chapterNode.verse]
      : [];

    const chapterNumber = parseInt(String(chapterNode.osisID?.split('.')?.[1] || '0'), 10);

    for (const verseNode of verses) {
      const verseId = verseNode.osisID || '';
      const [, , verseSuffix] = verseId.split('.');
      const verseNumber = parseInt(verseSuffix || '0', 10);

      const wordNodes = Array.isArray(verseNode.w)
        ? verseNode.w
        : verseNode.w
        ? [verseNode.w]
        : [];

      const verseForms = wordNodes
        .map((w: any) => (typeof w === 'string' ? w : w?.text || ''))
        .filter(Boolean);
      const verseText = verseForms.join(' ').replace(/\s+/g, ' ').trim();

      wordNodes.forEach((word: any, index: number) => {
        if (typeof word !== 'object') {
          return;
        }

        const text = word.text || '';
        const lemma = word.lemma || '';
        const morph = word.morph || '';
        const strongs = normalizeStrong(lemma);
        const wlcId = word.id || `${verseId}:${index}`;

        if (!morph || !morph.startsWith('A')) {
          return; // Skip non-Aramaic or undefined morphology
        }

        if (!strongs) {
          return;
        }

        const aramaicWordId = strongToId[strongs];
        if (!aramaicWordId) {
          return;
        }

        const dedupKey = `${aramaicWordId}|${bookName}|${chapterNumber}|${verseNumber}|${wlcId}`;
        if (seen.has(dedupKey)) {
          return;
        }
        seen.add(dedupKey);

        occurrences.push({
          aramaic_word_id: aramaicWordId,
          strongs_number: strongs,
          passage: `${bookName} ${chapterNumber}:${verseNumber}`,
          book: bookName,
          chapter: chapterNumber,
          verse: verseNumber,
          form: text,
          verse_text: verseText,
          word_index: index + 1,
          morphological_code: morph,
          context_window: getContextWindow(verseForms, index),
          syntax_role: null,
          semantic_tags: [],
          significance_score: 0.5,
          wlc_id: wlcId
        });
      });
    }
  }

  return occurrences;
}

async function insertOccurrences(records: OccurrenceRecord[]) {
  const batchSize = 500;
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    const { error } = await supabase
      .from('aramaic_occurrences')
      .upsert(batch, { onConflict: 'aramaic_word_id,book,chapter,verse,wlc_id' });

    if (error) {
      throw new Error(`Batch insert failed: ${error.message}`);
    }

    const progress = (((i + batch.length) / records.length) * 100).toFixed(1);
    console.log(`   ✅ Inserted ${batch.length} occurrences (${progress}%)`);
  }
}

async function main() {
  console.log('🎯 Aramaic Occurrences Population');
  console.log('═══════════════════════════════════════════════════\n');

  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='));
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : resolve(process.cwd(), 'data', 'hebrew-raw');
  const wlcDir = resolve(baseDir, 'wlc');

  console.log("📚 Loading Aramaic word Strong's map from Supabase...");
  const strongToId = await loadAramaicWordMap();
  console.log(`   ✅ Cached ${Object.keys(strongToId).length} Strong's numbers.`);

  console.log(`\n📂 Parsing WLC XML files from ${wlcDir}`);
  const files = readdirSync(wlcDir).filter((file) => file.endsWith('.xml'));
  if (!files.length) {
    console.error('❌ No WLC XML files found. Run npm run download:hebrew-curated to fetch them.');
    process.exit(1);
  }

  const pending: OccurrenceRecord[] = [];
  let processedBooks = 0;

  for (const file of files) {
    const filePath = resolve(wlcDir, file);
    console.log(`   📖 Processing ${file}...`);
    const records = parseWlcFile(filePath, strongToId);
    if (records.length === 0) {
      console.log('      → No Aramaic occurrences detected.');
      continue;
    }
    console.log(`      → Extracted ${records.length} occurrences.`);
    pending.push(...records);
    processedBooks += 1;
  }

  if (!pending.length) {
    console.log('\nℹ️ No Aramaic occurrences discovered across supplied files.');
    return;
  }

  console.log(`\n📦 Preparing to insert ${pending.length} occurrences across ${processedBooks} books.`);
  await insertOccurrences(pending);

  console.log('\n🎉 Aramaic occurrences population complete!');
  console.log('   Run a quick check, e.g.:');
  console.log("   SELECT COUNT(*) FROM aramaic_occurrences;");
  console.log("   SELECT book, COUNT(*) FROM aramaic_occurrences GROUP BY book ORDER BY book;");
}

main().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});

