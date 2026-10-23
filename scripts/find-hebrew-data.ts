import { mkdir } from 'fs/promises';
import { createWriteStream } from 'fs';
import { Readable } from 'stream';
import { basename, dirname, resolve } from 'path';
import { pipeline } from 'stream/promises';

interface DataSource {
  name: string;
  url: string;
  target?: string;
  license: string;
  description: string;
}

const WLC_BOOKS = [
  'Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs',
  '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer',
  'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph',
  'Hag', 'Zech', 'Mal'
];

const sources: DataSource[] = [
  {
    name: "STEP Bible TBESH (Extended Strong's Hebrew)",
    url: 'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master/Lexicons/TBESH%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Hebrew%20-%20STEPBible.org%20CC%20BY.txt',
    target: 'tbesh-strongs-hebrew.tsv',
    license: 'CC BY 4.0 (STEPBible)',
    description: "8674-entry Strong's-based Hebrew dictionary with keyed glosses and extended fields."
  },
  {
    name: 'Open Scriptures Hebrew Strong (XML)',
    url: 'https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/HebrewStrong.xml',
    target: 'open-scriptures-strongs.xml',
    license: 'CC BY-SA 3.0 (Open Scriptures)',
    description: "Canonical Strong's Hebrew lexicon in XML (machine-readable schema)."
  },
  {
    name: 'Open Scriptures Brown-Driver-Briggs (XML)',
    url: 'https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/BrownDriverBriggs.xml',
    target: 'open-scriptures-bdb.xml',
    license: 'CC BY-SA 3.0 (Open Scriptures)',
    description: "Full BDB entries cross-linked to Strong's numbers."
  },
  {
    name: "Open Scriptures Lexical Index (Strong's ⇄ BDB)",
    url: 'https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/LexicalIndex.xml',
    target: 'lexical-index.xml',
    license: 'CC BY-SA 3.0 (Open Scriptures)',
    description: 'Mapping table linking Strong\'s numbers to BDB article identifiers.'
  },
  {
    name: 'ETCBC BHSA TF dataset (v1.5, package 4)',
    url: 'https://github.com/ETCBC/bhsa/releases/download/1.5/tf-4.zip',
    target: 'bhsa-tf-4.zip',
    license: 'CC BY 4.0 (ETCBC)',
    description: 'Text-Fabric package with full BHSA corpus, morphology, and occurrences.'
  },
  {
    name: 'Unabridged BDB (JSON)',
    url: 'https://raw.githubusercontent.com/eliranwong/unabridged-BDB-Hebrew-lexicon/master/DictBDB.json',
    target: 'unabridged-bdb.json',
    license: 'CC BY-SA 4.0 (per repository README)',
    description: 'JSON export of the unabridged Brown-Driver-Briggs lexicon.'
  },
  {
    name: 'Unabridged BDB (CSV, zipped)',
    url: 'https://raw.githubusercontent.com/eliranwong/unabridged-BDB-Hebrew-lexicon/master/unabridged-BDB-Hebrew-lexicon.csv.zip',
    target: 'unabridged-bdb.csv.zip',
    license: 'CC BY-SA 4.0 (per repository README)',
    description: 'CSV rendition of the unabridged BDB lexicon (compressed).'
  }
];

for (const book of WLC_BOOKS) {
  sources.push({
    name: `Open Scriptures WLC Morphology (${book})`,
    url: `https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/${book}.xml`,
    target: `wlc/${book}.xml`,
    license: 'CC BY-SA 3.0 (Open Scriptures)',
    description: 'Westminster Leningrad Codex morphology (per-book OSIS XML).'
  });
}

async function download(source: DataSource, destDir: string) {
  const filename = source.target ?? basename(new URL(source.url).pathname);
  const destination = resolve(destDir, filename);
  await mkdir(dirname(destination), { recursive: true });

  console.log(`\n📥 ${source.name}`);
  console.log(`   URL: ${source.url}`);
  console.log(`   License: ${source.license}`);
  console.log(`   Notes: ${source.description}`);

  const response = await fetch(source.url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download ${source.url}: ${response.status} ${response.statusText}`);
  }

  // `fetch` returns the DOM `ReadableStream`, which is structurally identical to
  // Node's `stream/web` one but comes from a different lib declaration; the cast
  // bridges the two so the stream can be piped to disk without buffering the file.
  const body = Readable.fromWeb(response.body as unknown as import('stream/web').ReadableStream<Uint8Array>);
  await pipeline(body, createWriteStream(destination));
  console.log(`   ✅ Saved to ${destination}`);
}

async function main() {
  const outputDir = resolve(process.cwd(), 'data', 'hebrew-raw');
  await mkdir(outputDir, { recursive: true });
  console.log(`📂 Output directory: ${outputDir}`);

  for (const src of sources) {
    try {
      await download(src, outputDir);
    } catch (error) {
      console.error(`   ❌ ${src.name}:`, (error as Error).message);
    }
  }

  console.log('\n🎉 Done. Review the files and unzip any archives as needed.');
  console.log('   For example, unzip the BHSA package:');
  console.log('     unzip -d data/hebrew-raw/bhsa-tf data/hebrew-raw/bhsa-tf-4.zip');
}

main().catch((err) => {
  console.error('Unexpected failure:', err);
  process.exit(1);
});
