/**
 * Populate hebrew_occurrences from the WLC (morphhb) XML source.
 *
 * Every word in the source becomes a row, including words that carry no
 * Strong's number (prepositions and pronominal suffixes such as ל֣/וֹ, whose
 * lemma attribute is `l`). Those rows get hebrew_word_id = NULL but keep their
 * word_index so each verse's sequence is 1..N with no holes.
 *
 * Usage:
 *   npx tsx scripts/populate-hebrew-occurrences.ts --dry-run --dir=/tmp --books=Ruth,Jonah
 *   npx tsx scripts/populate-hebrew-occurrences.ts --dir=/path/to/data/hebrew-raw
 *
 * --dry-run parses (and validates against the live table) without writing.
 * Note: the upsert conflict target includes hebrew_word_id, so re-running a
 * full import over an already-populated table can duplicate the NULL-linked
 * rows. Use scripts/repair-hebrew-occurrence-gaps.ts for idempotent top-ups.
 */
import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync } from 'fs';
import { resolve, basename } from 'path';
import { XMLParser } from 'fast-xml-parser';
import * as dotenv from 'dotenv';
import { loadOrderedWordForms } from './lib/wlc-word-forms';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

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

interface HebrewWordMap {
  [strongs: string]: string;
}

interface OccurrenceRecord {
  /** null when the WLC word has no Strong's number (e.g. a preposition + pronominal suffix) */
  hebrew_word_id: string | null;
  passage: string;
  book: string;
  chapter: number;
  verse: number;
  form: string;
  word_index: number;
  morphological_code?: string;
  context_window?: string;
  syntax_role?: string | null;
  semantic_tags?: string[] | null;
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

async function loadHebrewWordMap(): Promise<HebrewWordMap> {
  const map: HebrewWordMap = {};
  let page = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await supabase
      .from('hebrew_words')
      .select('id, strongs_number')
      .range(page * pageSize, page * pageSize + pageSize - 1);

    if (error) throw error;
    if (!data || data.length === 0) break;

    for (const row of data) {
      if (row.strongs_number) {
        map[row.strongs_number] = row.id;
      }
    }

    if (data.length < pageSize) break;
    page += 1;
  }

  return map;
}

function parseWlcFile(
  filePath: string,
  strongToId: HebrewWordMap,
  options: { legacySkipUnlinked?: boolean } = {}
): OccurrenceRecord[] {
  const xml = readFileSync(filePath, 'utf8');
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text' });
  const doc = parser.parse(xml);
  const orderedForms = loadOrderedWordForms(xml);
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
        .map((w: any) => {
          const id = typeof w === 'object' ? w?.id : '';
          return (id && orderedForms.get(String(id))) || (typeof w === 'string' ? w : w?.text || '');
        })
        .filter(Boolean);

      wordNodes.forEach((word: any, index: number) => {
        const legacyText = typeof word === 'string' ? word : word?.text || '';
        const lemma = typeof word === 'object' ? word.lemma || '' : '';
        const morph = typeof word === 'object' ? word.morph || undefined : undefined;
        const strongs = normalizeStrong(lemma);
        const wlcId = typeof word === 'object' ? (word.id || `${verseId}:${index}`) : `${verseId}:${index}`;
        // Full surface form, including letters WLC nests inside <seg> elements.
        const text = orderedForms.get(String(wlcId)) || legacyText;

        if (options.legacySkipUnlinked && !strongs) {
          return;
        }

        // A word with no Strong's number (or one missing from the lexicon) is
        // still a word in the verse: keep the position with a null link so the
        // word_index sequence stays 1..N. Skipping it left permanent holes.
        const hebrewWordId = strongs ? strongToId[strongs] ?? null : null;
        if (options.legacySkipUnlinked && !hebrewWordId) {
          return;
        }

        const dedupKey = `${hebrewWordId ?? 'unlinked'}|${bookName}|${chapterNumber}|${verseNumber}|${wlcId}`;
        if (seen.has(dedupKey)) {
          return;
        }
        seen.add(dedupKey);

        const occurrence: OccurrenceRecord = {
          hebrew_word_id: hebrewWordId,
          passage: `${bookName} ${chapterNumber}:${verseNumber}`,
          book: bookName,
          chapter: chapterNumber,
          verse: verseNumber,
          form: text,
          word_index: index + 1,
          morphological_code: morph,
          context_window: getContextWindow(verseForms, index),
          syntax_role: null,
          semantic_tags: [],
          wlc_id: wlcId
        };

        occurrences.push(occurrence);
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
      .from('hebrew_occurrences')
      .upsert(batch, {
        onConflict: 'hebrew_word_id,book,chapter,verse,wlc_id'
      });
    if (error) {
      throw new Error(`Batch insert failed: ${error.message}`);
    }
    const progress = (((i + batch.length) / records.length) * 100).toFixed(1);
    console.log(`   ✅ Inserted ${batch.length} occurrences (${progress}%)`);
  }
}

/** Load stored words for the given books, keyed by verse then word_index. */
async function loadTableWords(books: string[]): Promise<Map<string, Map<number, { form: string; wlc_id: string | null }>>> {
  const pageSize = 1000;
  const table = new Map<string, Map<number, { form: string; wlc_id: string | null }>>();
  let from = 0;

  for (;;) {
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select('book,chapter,verse,word_index,form,wlc_id')
      .in('book', books)
      .order('book')
      .order('chapter')
      .order('verse')
      .order('word_index')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;

    for (const row of data) {
      if (row.word_index === null || row.word_index === undefined) continue;
      const key = `${row.book}|${row.chapter}|${row.verse}`;
      if (!table.has(key)) table.set(key, new Map());
      table.get(key)!.set(Number(row.word_index), { form: row.form, wlc_id: row.wlc_id });
    }

    if (data.length < pageSize) break;
    from += pageSize;
  }

  return table;
}

/**
 * Dry-run check: compare what the parser now produces with what is stored.
 * Asserts (a) each verse's produced word_index values are exactly 1..N and
 * (b) every produced position exists in the table with the same form.
 */
async function verifyAgainstTable(records: OccurrenceRecord[]): Promise<boolean> {
  const byVerse = new Map<string, OccurrenceRecord[]>();
  for (const record of records) {
    const key = `${record.book}|${record.chapter}|${record.verse}`;
    if (!byVerse.has(key)) byVerse.set(key, []);
    byVerse.get(key)!.push(record);
  }

  const books = [...new Set(records.map((record) => record.book))];
  console.log(`\n🔍 Verifying ${byVerse.size} verses across ${books.length} books against hebrew_occurrences...`);
  const table = await loadTableWords(books);

  let contiguousVerses = 0;
  let gapVerses = 0;
  let matched = 0;
  let absent = 0;
  let formDiffs = 0;
  let extra = 0;
  const examples: string[] = [];

  for (const [key, verseRecords] of byVerse) {
    const sorted = [...verseRecords].sort((a, b) => a.word_index - b.word_index);
    let contiguous = true;
    sorted.forEach((record, i) => {
      if (record.word_index !== i + 1) contiguous = false;
    });
    if (contiguous) {
      contiguousVerses += 1;
    } else {
      gapVerses += 1;
      if (examples.length < 10) {
        examples.push(`${key}: produced indices ${sorted.map((r) => r.word_index).join(',')}`);
      }
    }

    const stored = table.get(key) ?? new Map();
    for (const record of sorted) {
      const row = stored.get(record.word_index);
      if (!row) {
        absent += 1;
        if (examples.length < 20) examples.push(`${key}#${record.word_index} "${record.form}" absent from table`);
      } else if (row.form !== record.form) {
        formDiffs += 1;
        if (examples.length < 20) {
          examples.push(`${key}#${record.word_index} form differs: table "${row.form}" vs parser "${record.form}"`);
        }
      } else {
        matched += 1;
      }
    }
    for (const index of stored.keys()) {
      if (index > sorted.length) extra += 1;
    }
  }

  const unlinked = records.filter((record) => record.hebrew_word_id === null).length;
  console.log(`   verses with contiguous 1..N positions : ${contiguousVerses}`);
  console.log(`   verses with gaps                     : ${gapVerses}`);
  console.log(`   positions matching stored form       : ${matched}`);
  console.log(`   positions absent from table          : ${absent}`);
  console.log(`   positions with a form difference     : ${formDiffs}`);
  console.log(`   stored positions beyond produced N   : ${extra}`);
  console.log(`   records with hebrew_word_id = NULL   : ${unlinked}`);
  if (examples.length) {
    console.log('   examples:');
    examples.forEach((example) => console.log(`     - ${example}`));
  }

  const ok = gapVerses === 0 && absent === 0 && formDiffs === 0 && extra === 0;
  console.log(ok ? '\n✅ Parser output is contiguous and matches the table.' : '\n❌ Parser output diverges from the table (see above).');
  return ok;
}

async function main() {
  console.log('🎯 Hebrew Occurrences Population');
  console.log('═══════════════════════════════════════════════════\n');

  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  // Verification aid only: reproduces the historical bug (skip words with no
  // Strong's number) so the dry-run comparison can be run both ways.
  const legacySkipUnlinked = args.includes('--legacy');
  const booksArg = args.find((arg) => arg.startsWith('--books='));
  const onlyBooks = booksArg
    ? new Set(booksArg.slice('--books='.length).split(',').map((book) => book.trim()).filter(Boolean))
    : null;

  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='));
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : resolve(process.cwd(), 'data', 'hebrew-raw');
  const wlcDir = resolve(baseDir, 'wlc');

  console.log("📚 Loading Hebrew word Strong's map from Supabase...");
  const strongToId = await loadHebrewWordMap();
  console.log(`   ✅ Cached ${Object.keys(strongToId).length} Strong's numbers.`);

  console.log(`\n📂 Parsing WLC XML files from ${wlcDir}`);
  let files = readdirSync(wlcDir).filter((file) => file.endsWith('.xml'));
  if (!files.length) {
    console.error('❌ No WLC XML files found. Run npm run download:hebrew-curated to fetch them.');
    process.exit(1);
  }
  if (onlyBooks) {
    files = files.filter((file) => onlyBooks.has(BOOK_NAME_MAP[basename(file, '.xml')] || basename(file, '.xml')));
    if (!files.length) {
      console.error(`❌ No WLC files matched --books=${[...onlyBooks].join(',')}`);
      process.exit(1);
    }
  }

  const pending: OccurrenceRecord[] = [];
  let processedBooks = 0;

  for (const file of files) {
    const filePath = resolve(wlcDir, file);
    console.log(`   📖 Processing ${file}...`);
    const records = parseWlcFile(filePath, strongToId, { legacySkipUnlinked });
    console.log(`      → Extracted ${records.length} occurrences.`);
    pending.push(...records);
    processedBooks += 1;
  }

  if (dryRun) {
    console.log(`\n🧪 DRY RUN — parsed ${pending.length} occurrences across ${processedBooks} books. Nothing will be written.`);
    const ok = await verifyAgainstTable(pending);
    if (!ok) process.exitCode = 1;
    return;
  }

  console.log(`\n📦 Preparing to insert ${pending.length} occurrences across ${processedBooks} books.`);
  await insertOccurrences(pending);

  console.log('\n🎉 Hebrew occurrences population complete!');
  console.log('   Run a quick check, e.g.:');
  console.log("   SELECT COUNT(*) FROM hebrew_occurrences;");
  console.log("   SELECT book, COUNT(*) FROM hebrew_occurrences GROUP BY book ORDER BY book;");
}

main().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
