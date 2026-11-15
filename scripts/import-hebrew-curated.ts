import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { XMLParser } from 'fast-xml-parser';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

type LanguageCode = 'hebrew' | 'aramaic' | 'greek' | 'name' | 'unknown';

interface TbeshRow {
  lemma?: string;
  transliteration?: string;
  partOfSpeech?: string;
  glosses: Set<string>;
  definitions: string[];
  variants: string[];
  rawRows: string[];
  languages: Set<LanguageCode>;
}

interface StrongEntry {
  lemma?: string;
  transliteration?: string;
  phonetic?: string;
  partOfSpeech?: string;
  definition?: string;
  usage?: string;
  source?: string;
}

interface SupabaseHebrewWord {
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

interface SupabaseAramaicWord extends SupabaseHebrewWord {
  is_aramaic?: boolean;
}

function detectLanguage(tag?: string, rawLine?: string): LanguageCode | undefined {
  if (!tag && rawLine) {
    if (/\bAramaic\b/i.test(rawLine)) {
      return 'aramaic';
    }
    return undefined;
  }
  if (!tag) return undefined;
  const firstSection = tag.split(':')[0]?.trim();
  if (!firstSection) return undefined;
  const normalized = firstSection.toUpperCase();
  if (normalized.startsWith('A')) return 'aramaic';
  if (normalized.startsWith('H')) return 'hebrew';
  if (normalized.startsWith('G')) return 'greek';
  if (normalized.startsWith('N')) return 'name';
  return undefined;
}

function normalizeStrong(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const match = value.trim().match(/H+0*(\d+)/i);
  if (match) {
    return `H${parseInt(match[1], 10)}`;
  }
  const digits = value.trim().match(/\d+/);
  if (digits) {
    return `H${parseInt(digits[0], 10)}`;
  }
  return value.trim().toUpperCase();
}

function cleanHtml(input: any): string {
  if (input === null || input === undefined) {
    return '';
  }
  // Recurse into every element. `join(' ')` on an array or an object's values
  // stringifies a nested object as the literal `[object Object]`, which is how
  // 6,947 hebrew_words rows and 611 aramaic_words rows acquired
  // `Source: [object Object]` and 44 acquired `Usage: [object Object],...`.
  if (Array.isArray(input)) {
    return input
      .map((item) => cleanHtml(item))
      .filter((item) => item.length > 0)
      .join(' ');
  }
  if (typeof input === 'object') {
    return Object.values(input)
      .map((value) => cleanHtml(value))
      .filter((value) => value.length > 0)
      .join(' ');
  }
  const textValue = String(input);
  return textValue
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<p>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<i>(.*?)<\/i>/gi, '$1')
    .replace(/<em>(.*?)<\/em>/gi, '$1')
    .replace(/<strong>(.*?)<\/strong>/gi, '$1')
    .replace(/<sup>(.*?)<\/sup>/gi, '$1')
    .replace(/<sub>(.*?)<\/sub>/gi, '$1')
    .replace(/<span[^>]*>(.*?)<\/span>/gi, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

const POS_MAP: Record<string, string> = {
  N: 'noun',
  V: 'verb',
  A: 'adjective',
  ADV: 'adverb',
  P: 'pronoun',
  PRON: 'pronoun',
  PREP: 'preposition',
  CONJ: 'conjunction',
  INT: 'interjection',
  NUM: 'numeral',
  DET: 'determiner',
  ART: 'article',
  PRT: 'particle'
};

const GENDER_MAP: Record<string, string> = {
  M: 'masculine',
  F: 'feminine',
  C: 'common',
  MF: 'masculine/feminine'
};

const NUMBER_MAP: Record<string, string> = {
  S: 'singular',
  P: 'plural',
  D: 'dual'
};

function parsePartOfSpeech(tag?: string) {
  const result: { part_of_speech?: string; gender?: string; grammatical_number?: string } = {};
  if (!tag) return result;
  const trimmed = tag.trim();
  const sections = trimmed.split(':');
  const payload = sections[sections.length - 1];
  const parts = payload.split('-').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 0) {
    const posCode = parts[0].toUpperCase();
    result.part_of_speech = POS_MAP[posCode] || posCode.toLowerCase();
  }
  if (parts.length > 1) {
    const genderCode = parts[1].toUpperCase();
    result.gender = GENDER_MAP[genderCode] || genderCode.toLowerCase();
  }
  if (parts.length > 2) {
    const numCode = parts[2].toUpperCase();
    result.grammatical_number = NUMBER_MAP[numCode] || numCode.toLowerCase();
  }
  return result;
}

function loadTbesh(filePath: string): Map<string, TbeshRow> {
  if (!existsSync(filePath)) {
    throw new Error(`Missing TBESH dataset at ${filePath}. Run npm run download:hebrew-curated first.`);
  }
  const rows = new Map<string, TbeshRow>();
  const content = readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    if (!line.startsWith('H')) continue;
    const parts = line.replace(/\r/g, '').split('\t');
    if (parts.length < 7) continue;
    const strongs = normalizeStrong(parts[0]);
    if (!strongs) continue;
    const lemma = parts[3]?.trim() || undefined;
    const transliteration = parts[4]?.trim() || undefined;
    const posTag = parts[5]?.trim() || undefined;
    const gloss = parts[6]?.trim() || undefined;
    const definitionRaw = parts.slice(7).join(' ').trim();
    const definition = definitionRaw ? cleanHtml(definitionRaw) : undefined;

    const entry = rows.get(strongs) ?? {
      lemma: undefined,
      transliteration: undefined,
      partOfSpeech: undefined,
      glosses: new Set<string>(),
      definitions: [],
      variants: [],
      rawRows: [],
      languages: new Set<LanguageCode>()
    };

    if (!entry.lemma && lemma) entry.lemma = lemma;
    if (!entry.transliteration && transliteration) entry.transliteration = transliteration;
    if (!entry.partOfSpeech && posTag) entry.partOfSpeech = posTag;
    if (gloss) entry.glosses.add(gloss);
    if (definition) entry.definitions.push(definition);

    const language = detectLanguage(posTag, line);
    if (language) {
      entry.languages.add(language);
    }

    const variantCode = parts[1]?.trim();
    const variantTarget = parts[2]?.trim();
    if (variantCode || variantTarget) {
      entry.variants.push([variantCode, variantTarget].filter(Boolean).join(' ⇒ '));
    }

    entry.rawRows.push(line.trim());
    rows.set(strongs, entry);
  }
  return rows;
}

function loadHebrewStrong(filePath: string): Map<string, StrongEntry> {
  if (!existsSync(filePath)) {
    throw new Error(`Missing HebrewStrong dataset at ${filePath}. Run npm run download:hebrew-curated first.`);
  }
  const xml = readFileSync(filePath, 'utf8');
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text', removeNSPrefix: true });
  const json = parser.parse(xml);
  const entries: any[] = Array.isArray(json.lexicon?.entry) ? json.lexicon.entry : [];
  const map = new Map<string, StrongEntry>();
  for (const entry of entries) {
    const id = normalizeStrong(entry.id);
    if (!id) continue;
    const word = entry.w || {};
    const lemma = typeof word === 'string' ? word : word.text;
    const transliteration = typeof word === 'object' ? (word.xlit || word.roman || undefined) : undefined;
    const phonetic = typeof word === 'object' ? (word.pron || undefined) : undefined;
    const pos = typeof word === 'object' ? (word.pos || undefined) : undefined;

    const defParts: string[] = [];
    if (entry.meaning?.def) defParts.push(entry.meaning.def);
    if (entry.meaning?.text) defParts.push(entry.meaning.text);
    // `source` is an object in the source XML for some entries, and the old
    // template literal turned it into `Source: [object Object]`. Read it as
    // text, and omit the field when the node carries none.
    const sourceText = cleanHtml(entry.source);
    if (sourceText) defParts.push(`Source: ${sourceText}`);
    const definition = defParts.length ? cleanHtml(defParts.join(' ')) : undefined;
    const usage = entry.usage ? cleanHtml(entry.usage) : undefined;

    map.set(id, {
      lemma: lemma ? lemma.trim() : undefined,
      transliteration: transliteration ? transliteration.trim() : undefined,
      phonetic: phonetic ? phonetic.trim() : undefined,
      partOfSpeech: pos ? pos.trim() : undefined,
      definition,
      usage,
      source: entry.source || undefined
    });
  }
  return map;
}

function loadLexicalIndex(filePath: string): Map<string, string[]> {
  const mapping = new Map<string, string[]>();
  if (!existsSync(filePath)) {
    console.warn(`⚠️  Lexical index not found at ${filePath}.`);
    return mapping;
  }

  const xml = readFileSync(filePath, 'utf8');
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text' });
  const doc = parser.parse(xml);
  const parts = Array.isArray(doc.index?.part) ? doc.index.part : doc.index?.part ? [doc.index.part] : [];

  for (const part of parts) {
    const entries = Array.isArray(part.entry) ? part.entry : part.entry ? [part.entry] : [];
    for (const entry of entries) {
      const strongValue = entry.xref?.strong;
      const bdbValue = entry.xref?.bdb;
      if (!strongValue || !bdbValue) continue;

      const strongs = normalizeStrong(`H${String(strongValue).replace(/[^0-9]/g, '')}`);
      if (!strongs) continue;

      const ids = String(bdbValue)
        .split(/[\s,;]+/)
        .map((id) => id.trim())
        .filter(Boolean);

      if (!ids.length) continue;
      const current = mapping.get(strongs) ?? [];
      for (const id of ids) {
        if (!current.includes(id)) current.push(id);
      }
      mapping.set(strongs, current);
    }
  }

  return mapping;
}

function collectBdbText(node: unknown): string[] {
  if (node === null || node === undefined) return [];
  if (typeof node === 'string') return [node];
  if (typeof node === 'number' || typeof node === 'boolean') return [String(node)];
  if (Array.isArray(node)) return node.flatMap(collectBdbText);
  if (typeof node !== 'object') return [];

  // Parsed XML nodes are untyped bags of child elements, so read them through a
  // record and recurse into `unknown` values rather than assuming a shape.
  const record = node as Record<string, unknown>;
  const pieces: string[] = [];
  if (record.text !== undefined) pieces.push(...collectBdbText(record.text));
  for (const [key, value] of Object.entries(record)) {
    if (key === 'text' || key === 'id' || key.startsWith('xml')) continue;
    if (key === 'w') {
      const items = Array.isArray(value) ? value : [value];
      const forms = items
        .map((item) => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') {
            const text = (item as Record<string, unknown>).text;
            if (typeof text === 'string') return text;
          }
          return '';
        })
        .filter(Boolean);
      if (forms.length) pieces.push(forms.join(', '));
      continue;
    }
    pieces.push(...collectBdbText(value));
  }
  return pieces;
}

function loadBdbEntries(filePath: string): Map<string, string> {
  const entries = new Map<string, string>();
  if (!existsSync(filePath)) {
    console.warn(`⚠️  BDB lexicon not found at ${filePath}.`);
    return entries;
  }

  const xml = readFileSync(filePath, 'utf8');
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', textNodeName: 'text' });
  const doc = parser.parse(xml);
  const parts = Array.isArray(doc.lexicon?.part) ? doc.lexicon.part : doc.lexicon?.part ? [doc.lexicon.part] : [];

  for (const part of parts) {
    const sections = Array.isArray(part.section) ? part.section : part.section ? [part.section] : [];
    for (const section of sections) {
      const items = Array.isArray(section.entry) ? section.entry : section.entry ? [section.entry] : [];
      for (const item of items) {
        if (!item?.id) continue;
        const text = cleanHtml(collectBdbText(item).join(' ').replace(/\s+/g, ' ').trim());
        if (text) entries.set(item.id, text);
        if (item.entry) {
          const nested = Array.isArray(item.entry) ? item.entry : [item.entry];
          for (const sub of nested) {
            if (!sub?.id) continue;
            const nestedText = cleanHtml(collectBdbText(sub).join(' ').replace(/\s+/g, ' ').trim());
            if (nestedText) entries.set(sub.id, nestedText);
          }
        }
      }
    }
  }

  return entries;
}

async function main() {
  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='));
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : path.resolve(process.cwd(), 'data', 'hebrew-raw');
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const targetList = onlyArg
    ? onlyArg
        .replace('--only=', '')
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    : [];
  const importHebrew = targetList.length === 0 || targetList.includes('hebrew') || targetList.includes('both');
  const importAramaic = targetList.length === 0 || targetList.includes('aramaic') || targetList.includes('both');

  const tbeshPath = path.resolve(baseDir, 'tbesh-strongs-hebrew.tsv');
  const hebrewStrongPath = path.resolve(baseDir, 'open-scriptures-strongs.xml');
  const lexicalIndexPath = path.resolve(baseDir, 'lexical-index.xml');
  const bdbPath = path.resolve(baseDir, 'open-scriptures-bdb.xml');

  const tbesh = loadTbesh(tbeshPath);
  const strongMap = loadHebrewStrong(hebrewStrongPath);
  const lexicalIndex = loadLexicalIndex(lexicalIndexPath);
  const bdbEntries = loadBdbEntries(bdbPath);

  const allStrongs = new Set<string>([...tbesh.keys(), ...strongMap.keys()]);
  const combined: SupabaseHebrewWord[] = [];
  const aramaic: SupabaseAramaicWord[] = [];

  for (const strongs of allStrongs) {
    const tbeshEntry = tbesh.get(strongs);
    const strongEntry = strongMap.get(strongs);
    const languageSet = tbeshEntry?.languages ?? new Set<LanguageCode>();
    const isAramaicWord = languageSet.has('aramaic');

    const definitionSegments: string[] = [];
    if (tbeshEntry?.definitions.length) {
      definitionSegments.push(tbeshEntry.definitions.join('\n\n'));
    }
    if (tbeshEntry?.variants.length) {
      definitionSegments.push('Variants:\n- ' + tbeshEntry.variants.join('\n- '));
    }
    if (strongEntry?.definition) {
      definitionSegments.push("Strong's Definition:\n" + strongEntry.definition);
    }
    if (strongEntry?.usage) {
      definitionSegments.push('Usage:\n' + strongEntry.usage);
    }

    const bdbIds = lexicalIndex.get(strongs) ?? [];
    const bdbDefinitions = bdbIds
      .map((id) => bdbEntries.get(id))
      .filter((text): text is string => Boolean(text));
    if (bdbDefinitions.length) {
      definitionSegments.push('BDB:\n' + bdbDefinitions.join('\n\n'));
    }

    const rawDefinition = cleanHtml(definitionSegments.filter(Boolean).join('\n\n'));
    const glossText = tbeshEntry?.glosses.size ? cleanHtml(Array.from(tbeshEntry.glosses).join('; ')) : '';
    const finalDefinition = [glossText, rawDefinition].filter(Boolean).join('\n\n');

    const lemma = tbeshEntry?.lemma || strongEntry?.lemma;
    if (!lemma || !finalDefinition) {
      continue; // Skip entries without essential data
    }

    const posDetails = parsePartOfSpeech(tbeshEntry?.partOfSpeech || strongEntry?.partOfSpeech);

    const word: SupabaseHebrewWord = {
      strongs_number: strongs,
      lemma,
      transliteration: tbeshEntry?.transliteration || strongEntry?.transliteration,
      phonetic: strongEntry?.phonetic,
      definition: finalDefinition,
      part_of_speech: posDetails.part_of_speech,
      gender: posDetails.gender,
      grammatical_number: posDetails.grammatical_number,
      semantic_domain: [],
      cognates: []
    };

    combined.push(word);

    if (isAramaicWord) {
      aramaic.push({
        ...word,
        is_aramaic: true
      });
    }
  }

  console.log(`📚 Prepared ${combined.length} Hebrew word entries for import.`);
  console.log(`📜 Identified ${aramaic.length} Aramaic word entries for import.`);

  if (importHebrew) {
    if (combined.length === 0) {
      console.log('ℹ️ No Hebrew entries to import.');
    } else {
      const batchSize = 200;
      let success = 0;
      for (let i = 0; i < combined.length; i += batchSize) {
        const batch = combined.slice(i, i + batchSize);
        const { error, data } = await supabase.rpc('import_hebrew_words', { data: batch as any });
        if (error) {
          console.error(`❌ Batch ${i / batchSize + 1} failed:`, error.message);
        } else {
          const imported = data?.[0]?.imported_count ?? batch.length;
          const updated = data?.[0]?.updated_count ?? 0;
          success += imported;
          const progress = (((i + batch.length) / combined.length) * 100).toFixed(1);
          console.log(`✅ Batch ${i / batchSize + 1}: ${imported} imported, ${updated} updated (${progress}%)`);
        }
      }

      console.log(`\n🎉 Hebrew import complete. Successfully processed ${success} entries.`);
    }
  } else {
    console.log('⏭️ Skipping Hebrew import (per --only flag).');
  }

  if (importAramaic) {
    if (aramaic.length === 0) {
      console.log('ℹ️ No Aramaic entries to import.');
    } else {
      const batchSize = 200;
      let success = 0;
      for (let i = 0; i < aramaic.length; i += batchSize) {
        const batch = aramaic.slice(i, i + batchSize);
        const { error } = await supabase
          .from('aramaic_words')
          .upsert(batch, { onConflict: 'strongs_number' });
        if (error) {
          console.error(`❌ Aramaic batch ${i / batchSize + 1} failed:`, error.message);
        } else {
          success += batch.length;
          const progress = (((i + batch.length) / aramaic.length) * 100).toFixed(1);
          console.log(`✅ Aramaic batch ${i / batchSize + 1}: ${batch.length} processed (${progress}%)`);
        }
      }
      console.log(`\n🎉 Aramaic import complete. Successfully processed ${success} entries.`);
    }
  } else {
    console.log('⏭️ Skipping Aramaic import (per --only flag).');
  }
}

main().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
