/**
 * Populate hebrew_occurrences from the WLC (morphhb) XML source.
 *
 * Every word in the source becomes a row, including words that carry no
 * Strong's number (prepositions and pronominal suffixes such as ל֣/וֹ, whose
 * lemma attribute is `l`). Those rows get hebrew_word_id = NULL but keep their
 * word_index so each verse's sequence is 1..N with no holes.
 *
 * Usage:
 *   npx tsx scripts/populate-hebrew-occurrences.ts --self-test
 *   npx tsx scripts/populate-hebrew-occurrences.ts --dry-run --dir=/tmp --books=Ruth,Jonah
 *   npx tsx scripts/populate-hebrew-occurrences.ts --dir=/path/to/data/hebrew-raw
 *
 * Re-running is idempotent: rows are matched on
 * (book, chapter, verse, word_index) and only absent positions are inserted, so
 * a full re-run over a populated table inserts nothing. (ON CONFLICT cannot do
 * this job: the unique index is (hebrew_word_id, book, chapter, verse, wlc_id)
 * and NULL hebrew_word_id values never conflict, while no unique index exists on
 * the position itself.) --dry-run parses and reports planned inserts without
 * writing; --self-test checks the planner offline.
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

/**
 * Insert only the rows that do not already exist at the same
 * (book, chapter, verse, word_index) position.
 *
 * Why not ON CONFLICT: the live table's unique index is
 * (hebrew_word_id, book, chapter, verse, wlc_id), and Postgres treats NULLs as
 * distinct in a unique index. The 5,951 rows for words with no Strong's number
 * have hebrew_word_id = NULL, so ON CONFLICT can never match them and would
 * insert a second row at an occupied position. There is also no unique index on
 * (book, chapter, verse, word_index) at all (verified against the live
 * database), so the database cannot catch this for us either.
 *
 * The skip therefore happens here, before any batch is built: if every position
 * already exists, this function issues no write request at all.
 */
function positionKey(record: OccurrenceRecord): string {
  return `${record.book}|${record.chapter}|${record.verse}|${record.word_index}`;
}

function existingPositions(
  table: Map<string, Map<number, { form: string; wlc_id: string | null }>>
): Set<string> {
  const positions = new Set<string>();
  for (const [verseKey, words] of table) {
    for (const wordIndex of words.keys()) positions.add(`${verseKey}|${wordIndex}`);
  }
  return positions;
}

function planInserts(
  records: OccurrenceRecord[],
  existing: Set<string>
): { toInsert: OccurrenceRecord[]; skipped: number } {
  const toInsert = records.filter((record) => !existing.has(positionKey(record)));
  return { toInsert, skipped: records.length - toInsert.length };
}

async function insertOccurrences(records: OccurrenceRecord[]): Promise<number> {
  if (!records.length) {
    console.log('   Nothing to insert — every position already exists.');
    return 0;
  }
  const batchSize = 500;
  let inserted = 0;
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    // Plain insert: positions were filtered above, so there is nothing to
    // conflict with. Upsert would add nothing and its NULL semantics are the
    // source of the bug this guards against.
    const { error } = await supabase.from('hebrew_occurrences').insert(batch);
    if (error) {
      throw new Error(`Batch insert failed: ${error.message}`);
    }
    inserted += batch.length;
    const progress = ((inserted / records.length) * 100).toFixed(1);
    console.log(`   ✅ Inserted ${batch.length} occurrences (${progress}%)`);
  }
  return inserted;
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
async function verifyAgainstTable(
  records: OccurrenceRecord[],
  table: Map<string, Map<number, { form: string; wlc_id: string | null }>>
): Promise<boolean> {
  const byVerse = new Map<string, OccurrenceRecord[]>();
  for (const record of records) {
    const key = `${record.book}|${record.chapter}|${record.verse}`;
    if (!byVerse.has(key)) byVerse.set(key, []);
    byVerse.get(key)!.push(record);
  }

  const books = [...new Set(records.map((record) => record.book))];
  console.log(`\n🔍 Verifying ${byVerse.size} verses across ${books.length} books against hebrew_occurrences...`);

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

/**
 * Offline check of the insert planner: proves that a full re-run inserts
 * nothing, an empty table inserts everything, and a partial table inserts only
 * the missing positions. No network access.
 */
function runSelfTest(): boolean {
  const make = (
    book: string,
    chapter: number,
    verse: number,
    indexes: number[],
    id: string | null
  ): OccurrenceRecord[] =>
    indexes.map((word_index) => ({
      hebrew_word_id: id,
      passage: `${book} ${chapter}:${verse}`,
      book,
      chapter,
      verse,
      form: `w${word_index}`,
      word_index,
      morphological_code: undefined,
      context_window: '',
      syntax_role: null,
      semantic_tags: [],
      wlc_id: `id-${word_index}`,
    }));

  const records: OccurrenceRecord[] = [
    ...make('Ruth', 4, 13, [1, 2, 3, 4, 5, 6, 7], 'uuid-a'), // 6 linked, incl. one NULL
    ...make('Jonah', 1, 3, [1, 2, 3], null),
  ];
  // Make one Ruth row unlinked, mirroring the suffix words.
  records[5] = { ...records[5], hebrew_word_id: null };

  const positionsOf = (subset: OccurrenceRecord[]) =>
    new Set(subset.map((record) => positionKey(record)));

  const nullLinked = records.filter((record) => record.hebrew_word_id === null).length;
  const cases: { label: string; existing: Set<string>; expectInsert: number }[] = [
    { label: 'empty table', existing: new Set(), expectInsert: records.length },
    { label: 'partial table (every other position)', existing: positionsOf(records.filter((_, i) => i % 2 === 0)), expectInsert: Math.ceil(records.length / 2) },
    { label: `partial table (only the ${nullLinked} NULL-linked rows present)`, existing: positionsOf(records.filter((r) => r.hebrew_word_id === null)), expectInsert: records.length - nullLinked },
    { label: 'fully populated table', existing: positionsOf(records), expectInsert: 0 },
  ];

  let ok = true;
  for (const testCase of cases) {
    const { toInsert, skipped } = planInserts(records, testCase.existing);
    const pass = toInsert.length === testCase.expectInsert && skipped === records.length - toInsert.length;
    if (!pass) ok = false;
    console.log(
      `   ${pass ? '✅' : '❌'} ${testCase.label}: planned inserts ${toInsert.length} (expected ${testCase.expectInsert}), skipped ${skipped}`
    );
  }

  // A re-run must be a no-op regardless of whether rows are linked.
  const { toInsert: fullRerun } = planInserts(records, positionsOf(records));
  if (fullRerun.length !== 0) ok = false;
  console.log(`   ${fullRerun.length === 0 ? '✅' : '❌'} full re-run inserts 0 rows, so the write path issues no request`);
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

  if (args.includes('--self-test')) {
    console.log('🧪 Insert planner self-test (offline)\n');
    const ok = runSelfTest();
    if (!ok) process.exitCode = 1;
    return;
  }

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

  const books = [...new Set(pending.map((record) => record.book))].sort();
  console.log(`\n📊 Parsed ${pending.length} occurrences across ${processedBooks} books (${books.length} with rows).`);

  console.log('\nReading existing (book, chapter, verse, word_index) positions...');
  const table = await loadTableWords(books);
  const existing = existingPositions(table);
  const { toInsert, skipped } = planInserts(pending, existing);

  console.log(`   positions already present : ${skipped}`);
  console.log(`   planned inserts           : ${toInsert.length}`);
  console.log(`   records with NULL word link: ${pending.filter((record) => record.hebrew_word_id === null).length}`);

  if (dryRun) {
    console.log('\n🧪 DRY RUN — no rows will be written.');
    const ok = await verifyAgainstTable(pending, table);
    if (!ok) process.exitCode = 1;
    return;
  }

  if (!toInsert.length) {
    console.log('\n✅ Nothing to do: every parsed position already exists. Table left untouched.');
    return;
  }

  console.log(`\n📦 Inserting ${toInsert.length} new occurrences across ${books.length} books.`);
  const inserted = await insertOccurrences(toInsert);

  console.log(`\n🎉 Hebrew occurrences population complete — inserted ${inserted} rows.`);
  console.log('   Run a quick check, e.g.:');
  console.log("   SELECT COUNT(*) FROM hebrew_occurrences;");
  console.log("   SELECT book, COUNT(*) FROM hebrew_occurrences GROUP BY book ORDER BY book;");
}

main().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
