/**
 * Import CCEL (Christian Classics Ethereal Library) Historical Theology Texts
 * 
 * This script imports historical theology texts from CCEL into the historical_texts table.
 * CCEL provides free public domain texts from Church Fathers, Reformers, and theologians.
 * 
 * Usage:
 *   npm run import:ccel -- --author "Augustine" --work "Confessions"
 *   npm run import:ccel -- --url "https://www.ccel.org/ccel/augustine/confessions"
 *   npm run import:ccel -- --file ./data/ccel-augustine-confessions.html
 *   npm run import:ccel -- --batch  # Import predefined list of major works
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Major theologians and their works with metadata
interface WorkSource {
  title: string
  abbrev?: string
  url: string
}

interface TheologianSource {
  author: string
  author_dates: string
  century: number
  era: HistoricalText['era']
  works: WorkSource[]
}

const CCEL_WORKS: TheologianSource[] = [
  // Early Church Fathers
  {
    author: 'Augustine of Hippo',
    author_dates: '354-430 AD',
    century: 4,
    era: 'early-church',
    works: [
      { title: 'Confessions', abbrev: 'Conf.', url: 'https://www.ccel.org/ccel/augustine/confessions' },
      { title: 'City of God', abbrev: 'Civ.', url: 'https://www.ccel.org/ccel/augustine/city_of_god.html' },
      { title: 'On Christian Doctrine', abbrev: 'Doctr. Chr.', url: 'https://www.ccel.org/ccel/augustine/doctrine' },
      { title: 'Enchiridion', abbrev: 'Ench.', url: 'https://www.ccel.org/ccel/augustine/enchiridion' },
      { title: 'On the Trinity', abbrev: 'Trin.', url: 'https://www.ccel.org/ccel/augustine/trinity' },
    ],
  },
  {
    author: 'Thomas Aquinas',
    author_dates: '1225-1274 AD',
    century: 13,
    era: 'medieval',
    works: [
      { title: 'Summa Theologica', abbrev: 'ST', url: 'https://www.ccel.org/ccel/aquinas/summa' },
      { title: 'Summa Contra Gentiles', abbrev: 'SCG', url: 'https://www.ccel.org/ccel/aquinas/gentiles' },
    ],
  },
  {
    author: 'John Calvin',
    author_dates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    works: [
      { title: 'Institutes of the Christian Religion', abbrev: 'Inst.', url: 'https://www.ccel.org/ccel/calvin/institutes' },
      { title: 'Commentary on Romans', abbrev: 'Rom.', url: 'https://www.ccel.org/ccel/calvin/calcom38' },
    ],
  },
  {
    author: 'Martin Luther',
    author_dates: '1483-1546 AD',
    century: 16,
    era: 'reformation',
    works: [
      { title: 'Table Talk', abbrev: 'TT', url: 'https://www.ccel.org/ccel/luther/tabletalk' },
      { title: 'Commentary on Galatians', abbrev: 'Gal.', url: 'https://www.ccel.org/ccel/luther/galatians' },
    ],
  },
  {
    author: 'Athanasius',
    author_dates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    works: [
      { title: 'On the Incarnation', abbrev: 'Incarn.', url: 'https://www.ccel.org/ccel/athanasius/incarnation' },
    ],
  },
  {
    author: 'John Chrysostom',
    author_dates: 'c. 349-407 AD',
    century: 4,
    era: 'early-church',
    works: [
      { title: 'Homilies on John', abbrev: 'Hom. John', url: 'https://www.ccel.org/ccel/schaff/npnf114' },
    ],
  },
  {
    author: 'Anselm of Canterbury',
    author_dates: '1033-1109 AD',
    century: 11,
    era: 'medieval',
    works: [
      { title: 'Proslogion', abbrev: 'Pros.', url: 'https://www.ccel.org/ccel/anselm/basic_works' },
    ],
  },
];

interface HistoricalText {
  author: string;
  author_dates?: string;
  work_title: string;
  work_abbreviation?: string;
  book_number?: number;
  chapter_number?: number;
  section_number?: number;
  century: number;
  era: 'early-church' | 'medieval' | 'reformation' | 'modern';
  language?: string;
  full_text: string;
  excerpt?: string;
  source?: string;
  source_url?: string;
  ccel_id?: string;
  tags?: string[];
  topics?: string[];
  passage_references?: string[];
}

/**
 * Extract plain text from HTML
 */
function extractTextFromHTML(html: string): string {
  // Remove script and style tags
  let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  
  // Remove HTML tags but preserve line breaks
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/p>/gi, '\n\n');
  text = text.replace(/<\/div>/gi, '\n');
  text = text.replace(/<[^>]+>/g, '');
  
  // Decode HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  
  // Clean up whitespace
  text = text.replace(/\n\s*\n\s*\n/g, '\n\n');
  text = text.trim();
  
  return text;
}

/**
 * Extract Bible passage references from text
 */
function extractPassageReferences(text: string): string[] {
  // Common patterns: "John 3:16", "Rom. 8:28", "1 Cor. 15:1", "Psalm 23:1-6"
  const patterns = [
    /(\d?\s*[A-Za-z]+)\s+(\d+):(\d+)(?:-(\d+))?/g,
    /(?:see|cf\.|ref\.|compare)\s+(\d?\s*[A-Za-z]+)\s+(\d+):(\d+)/gi,
  ];
  
  const references = new Set<string>();
  
  patterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const book = match[1] || match[2];
      const chapter = match[2] || match[3];
      const verse = match[3] || match[4];
      const verseEnd = match[4];
      
      if (book && chapter && verse) {
        const ref = `${book} ${chapter}:${verse}${verseEnd ? `-${verseEnd}` : ''}`;
        references.add(ref);
      }
    }
  });
  
  return Array.from(references).slice(0, 20); // Limit to 20 references
}

/**
 * Generate excerpt from text (first 500 characters with sentence boundary)
 */
function generateExcerpt(text: string, maxLength: number = 500): string {
  if (text.length <= maxLength) return text;
  
  const truncated = text.substring(0, maxLength);
  const lastSentence = truncated.lastIndexOf('.');
  const lastSpace = truncated.lastIndexOf(' ');
  
  const cutPoint = lastSentence > maxLength * 0.7 ? lastSentence + 1 : lastSpace;
  
  return truncated.substring(0, cutPoint) + '...';
}

/**
 * Infer theological topics from text
 */
function inferTopics(text: string): string[] {
  const topics: string[] = [];
  const textLower = text.toLowerCase();
  
  // Common theological topics
  const topicKeywords: Record<string, string> = {
    'grace': 'grace',
    'salvation': 'salvation',
    'justification': 'justification',
    'trinity': 'trinity',
    'incarnation': 'incarnation',
    'atonement': 'atonement',
    'redemption': 'redemption',
    'sanctification': 'sanctification',
    'predestination': 'predestination',
    'election': 'election',
    'covenant': 'covenant',
    'church': 'ecclesiology',
    'sacrament': 'sacraments',
    'baptism': 'baptism',
    'lord\'s supper': 'lord\'s supper',
    'eschatology': 'eschatology',
    'resurrection': 'resurrection',
    'christology': 'christology',
    'pneumatology': 'holy spirit',
    'sin': 'sin',
    'faith': 'faith',
    'hope': 'hope',
    'love': 'love',
  };
  
  Object.entries(topicKeywords).forEach(([keyword, topic]) => {
    if (textLower.includes(keyword)) {
      topics.push(topic);
    }
  });
  
  return [...new Set(topics)].slice(0, 10); // Limit to 10 unique topics
}

/**
 * Fetch text from CCEL URL
 * Tries multiple URL variations if the first one fails
 */
async function fetchCCELText(url: string): Promise<string> {
  // Try multiple URL variations
  const urlVariations = [
    url,
    url.replace(/\.html$/, ''), // Remove .html if present
    url + '.html', // Add .html if not present
    url.replace(/\/$/, ''), // Remove trailing slash
    url + '/', // Add trailing slash
  ];
  
  // Remove duplicates
  const uniqueUrls = [...new Set(urlVariations)];
  
  for (const tryUrl of uniqueUrls) {
    try {
      console.log(`📥 Fetching: ${tryUrl}`);
      const response = await fetch(tryUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Veritas-CCEL-Importer/1.0)',
        },
      });
      
      if (!response.ok) {
        continue; // Try next variation
      }
      
      const html = await response.text();
      const text = extractTextFromHTML(html);
      
      // Check if we got meaningful content (not just error page)
      if (text.length > 500) {
        return text;
      }
    } catch (error: any) {
      // Try next variation
      continue;
    }
  }
  
  // All variations failed
  throw new Error(`Failed to fetch from all URL variations for: ${url}`);
}

/**
 * Import a single work
 */
async function importWork(
  author: string,
  author_dates: string,
  century: number,
  era: 'early-church' | 'medieval' | 'reformation' | 'modern',
  work: { title: string; abbrev?: string; url?: string },
  text?: string
): Promise<number> {
  console.log(`\n📚 Importing: ${author} - ${work.title}`);
  
  let fullText = text;
  
  // Fetch text if not provided
  if (!fullText && work.url) {
    try {
      fullText = await fetchCCELText(work.url);
    } catch (error) {
      console.warn(`⚠️  Could not fetch ${work.url}, skipping...`);
      return 0;
    }
  }
  
  if (!fullText || fullText.length < 100) {
    console.warn(`⚠️  No text content found for ${work.title}, skipping...`);
    return 0;
  }
  
  // For large works, split into chapters/sections
  // For now, we'll import as single entries, but can be enhanced to split by chapters
  const chunkSize = 10000; // Characters per chunk
  const chunks = [];
  
  if (fullText.length > chunkSize) {
    // Split by paragraphs or sections
    const paragraphs = fullText.split(/\n\s*\n/);
    let currentChunk = '';
    
    for (const para of paragraphs) {
      if (currentChunk.length + para.length > chunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk);
        currentChunk = para;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + para;
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk);
    }
  } else {
    chunks.push(fullText);
  }
  
  console.log(`   📝 Split into ${chunks.length} section(s)`);
  
  let imported = 0;
  
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const excerpt = generateExcerpt(chunk);
    const passageRefs = extractPassageReferences(chunk);
    const topics = inferTopics(chunk);
    
    const textData: HistoricalText = {
      author,
      author_dates,
      work_title: work.title,
      work_abbreviation: work.abbrev,
      // Use 0 instead of undefined for NULL values to ensure unique constraint works
      // PostgreSQL treats NULL as distinct in unique constraints, so we need actual values
      book_number: chunks.length > 1 ? i + 1 : 0,
      chapter_number: 0, // Can be enhanced to parse chapter numbers
      section_number: 0,
      century,
      era,
      language: 'english', // Most CCEL texts are in English translation
      full_text: chunk,
      excerpt,
      source: 'ccel',
      source_url: work.url,
      ccel_id: work.url?.split('/').pop(),
      tags: [author.toLowerCase(), era, work.title.toLowerCase()],
      topics,
      passage_references: passageRefs.length > 0 ? passageRefs : undefined,
    };
    
    try {
      // Check for existing record with same author, work, and section numbers
      // This prevents duplicates when re-running the import
      const { data: existing } = await supabase
        .from('historical_texts')
        .select('id')
        .eq('author', author)
        .eq('work_title', work.title)
        .eq('book_number', textData.book_number)
        .eq('chapter_number', textData.chapter_number)
        .eq('section_number', textData.section_number)
        .maybeSingle();
      
      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from('historical_texts')
          .update({
            full_text: chunk,
            excerpt,
            topics,
            passage_references: passageRefs.length > 0 ? passageRefs : undefined,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
        
        if (error) {
          console.error(`   ❌ Error updating section ${i + 1}:`, error.message);
        } else {
          imported++;
          console.log(`   ♻️  Updated section ${i + 1}/${chunks.length} (existing record)`);
        }
      } else {
        // Insert new record
        const { error } = await supabase
          .from('historical_texts')
          .insert(textData);
        
        if (error) {
          console.error(`   ❌ Error importing section ${i + 1}:`, error.message);
        } else {
          imported++;
          console.log(`   ✅ Imported section ${i + 1}/${chunks.length}`);
        }
      }
    } catch (error: any) {
      console.error(`   ❌ Error:`, error.message);
    }
  }
  
  return imported;
}

/**
 * Import from local file
 */
async function importFromFile(filePath: string, metadata: Partial<HistoricalText>): Promise<number> {
  console.log(`\n📄 Importing from file: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    return 0;
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const text = extractTextFromHTML(content);
  
  if (!metadata.author || !metadata.work_title || !metadata.century || !metadata.era) {
    console.error('❌ Missing required metadata: author, work_title, century, era');
    return 0;
  }
  
  return await importWork(
    metadata.author!,
    metadata.author_dates || '',
    metadata.century!,
    metadata.era!,
    { title: metadata.work_title!, abbrev: metadata.work_abbreviation, url: metadata.source_url },
    text
  );
}

/**
 * Batch import predefined works
 */
async function batchImport(): Promise<void> {
  console.log('🚀 Starting batch import of CCEL texts...\n');
  
  let totalImported = 0;
  
  for (const theologian of CCEL_WORKS) {
    for (const work of theologian.works) {
      try {
        const imported = await importWork(
          theologian.author,
          theologian.author_dates,
          theologian.century,
          theologian.era,
          work
        );
        totalImported += imported;
        
        // Rate limiting - be respectful to CCEL servers
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      } catch (error: any) {
        console.error(`❌ Failed to import ${work.title}:`, error.message);
      }
    }
  }
  
  console.log(`\n✅ Batch import complete! Imported ${totalImported} sections total.`);
}

/**
 * Main function
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--batch')) {
    await batchImport();
    return;
  }
  
  if (args.includes('--file')) {
    const fileIndex = args.indexOf('--file');
    const filePath = args[fileIndex + 1];
    
    if (!filePath) {
      console.error('❌ --file requires a file path');
      process.exit(1);
    }
    
    // Extract metadata from args or use defaults
    const metadata: Partial<HistoricalText> = {
      author: args.find(a => a.startsWith('--author='))?.split('=')[1] || 'Unknown',
      work_title: args.find(a => a.startsWith('--work='))?.split('=')[1] || 'Unknown Work',
      century: parseInt(args.find(a => a.startsWith('--century='))?.split('=')[1] || '0'),
      era: (args.find(a => a.startsWith('--era='))?.split('=')[1] || 'modern') as any,
    };
    
    await importFromFile(filePath, metadata);
    return;
  }
  
  if (args.includes('--url')) {
    const urlIndex = args.indexOf('--url');
    const url = args[urlIndex + 1];
    
    if (!url) {
      console.error('❌ --url requires a URL');
      process.exit(1);
    }
    
    const metadata: Partial<HistoricalText> = {
      author: args.find(a => a.startsWith('--author='))?.split('=')[1] || 'Unknown',
      work_title: args.find(a => a.startsWith('--work='))?.split('=')[1] || 'Unknown Work',
      century: parseInt(args.find(a => a.startsWith('--century='))?.split('=')[1] || '0'),
      era: (args.find(a => a.startsWith('--era='))?.split('=')[1] || 'modern') as any,
    };
    
    const text = await fetchCCELText(url);
    await importWork(
      metadata.author!,
      metadata.author_dates || '',
      metadata.century!,
      metadata.era!,
      { title: metadata.work_title!, url },
      text
    );
    return;
  }
  
  // Default: show help
  console.log(`
📚 CCEL Historical Theology Import Script

Usage:
  npm run import:ccel -- --batch
  npm run import:ccel -- --url <ccel-url> --author "Author Name" --work "Work Title" --century 4 --era early-church
  npm run import:ccel -- --file <path-to-html> --author "Author Name" --work "Work Title" --century 4 --era early-church

Options:
  --batch              Import predefined list of major works
  --url <url>          Fetch and import from CCEL URL
  --file <path>        Import from local HTML file
  --author <name>      Author name (required for --url and --file)
  --work <title>       Work title (required for --url and --file)
  --century <number>   Century (e.g., 4 for 300s AD) (required for --url and --file)
  --era <era>          Era: early-church, medieval, reformation, modern (required for --url and --file)
  --dates <dates>     Author dates (optional, e.g., "354-430 AD")

Examples:
  npm run import:ccel -- --batch
  npm run import:ccel -- --url "https://www.ccel.org/ccel/augustine/confessions" --author "Augustine of Hippo" --work "Confessions" --century 4 --era early-church --dates "354-430 AD"
`);
}

main().catch(console.error);

