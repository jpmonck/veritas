/**
 * Import CCEL Full Texts - Enhanced Version
 * 
 * This script fetches FULL texts by:
 * 1. Navigating CCEL chapter pages (not just landing pages)
 * 2. Using Project Gutenberg as fallback
 * 3. Combining multiple chapters into complete works
 * 
 * Usage:
 *   npm run import:ccel-fulltexts -- --batch
 *   npm run import:ccel-fulltexts -- --author "Augustine" --work "Confessions"
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as cheerio from 'cheerio';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Works with known good sources (prioritized: Gutenberg > Internet Archive > CCEL)
// Sources: https://www.gutenberg.org, https://archive.org, https://www.ccel.org
interface TheologianSource {
  author: string
  author_dates: string
  century: number
  era: HistoricalText['era']
  works: WorkSource[]
}

const CCEL_WORKS: TheologianSource[] = [
  {
    author: 'Augustine of Hippo',
    author_dates: '354-430 AD',
    century: 4,
    era: 'early-church',
    works: [
      { 
        title: 'Confessions', 
        abbrev: 'Conf.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/3296/3296-0.txt',
        archiveUrl: 'https://archive.org/details/confessionsofsta00augu/page/n1/mode/1up',
      },
      { 
        title: 'City of God', 
        abbrev: 'Civ.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/45304/45304-0.txt',
        archiveUrl: 'https://archive.org/details/cityofgod00augu/page/n1/mode/1up',
      },
      { 
        title: 'On Christian Doctrine', 
        abbrev: 'Doctr. Chr.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/1236/1236-0.txt',
        archiveUrl: 'https://archive.org/details/onchristiandoctr00augu/page/n1/mode/1up',
      },
      { 
        title: 'Enchiridion', 
        abbrev: 'Ench.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/1237/1237-0.txt',
      },
      { 
        title: 'On the Trinity', 
        abbrev: 'Trin.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/3297/3297-0.txt',
      },
    ],
  },
  {
    author: 'Thomas Aquinas',
    author_dates: '1225-1274 AD',
    century: 13,
    era: 'medieval',
    works: [
      { 
        title: 'Summa Theologica', 
        abbrev: 'ST', 
        // Summa is huge - use Internet Archive or multiple Gutenberg files
        archiveUrl: 'https://archive.org/details/summatheologica00thom/page/n1/mode/1up',
        // Note: Summa may need to be imported in parts or from structured sources
      },
      { 
        title: 'Summa Contra Gentiles', 
        abbrev: 'SCG', 
        archiveUrl: 'https://archive.org/details/summacontragenti00thom/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'John Calvin',
    author_dates: '1509-1564 AD',
    century: 16,
    era: 'reformation',
    works: [
      { 
        title: 'Institutes of the Christian Religion', 
        abbrev: 'Inst.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/45001/45001-0.txt',
        archiveUrl: 'https://archive.org/details/institutesofchri00calv/page/n1/mode/1up',
      },
      { 
        title: 'Commentary on Romans', 
        abbrev: 'Rom.', 
        archiveUrl: 'https://archive.org/details/commentaryonepis00calv/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Martin Luther',
    author_dates: '1483-1546 AD',
    century: 16,
    era: 'reformation',
    works: [
      { 
        title: 'Table Talk', 
        abbrev: 'TT', 
        gutenbergUrl: 'https://www.gutenberg.org/files/27431/27431-0.txt',
        archiveUrl: 'https://archive.org/details/tabletalk00luth/page/n1/mode/1up',
      },
      { 
        title: 'Commentary on Galatians', 
        abbrev: 'Gal.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/1549/1549-0.txt',
        archiveUrl: 'https://archive.org/details/commentaryonepis00luth/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Athanasius',
    author_dates: 'c. 296-373 AD',
    century: 4,
    era: 'early-church',
    works: [
      { 
        title: 'On the Incarnation', 
        abbrev: 'Incarn.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/18805/18805-0.txt',
        archiveUrl: 'https://archive.org/details/ontheincarnation00atha/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'John Chrysostom',
    author_dates: 'c. 349-407 AD',
    century: 4,
    era: 'early-church',
    works: [
      { 
        title: 'Homilies on John', 
        abbrev: 'Hom. John', 
        archiveUrl: 'https://archive.org/details/homiliesonstjohn00chry/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Anselm of Canterbury',
    author_dates: '1033-1109 AD',
    century: 11,
    era: 'medieval',
    works: [
      { 
        title: 'Proslogion', 
        abbrev: 'Pros.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/18805/18805-0.txt', // May be in collection
        archiveUrl: 'https://archive.org/details/basicworksofansel00ansl/page/n1/mode/1up',
      },
    ],
  },
  // Additional major theologians
  {
    author: 'Jonathan Edwards',
    author_dates: '1703-1758 AD',
    century: 18,
    era: 'modern',
    works: [
      { 
        title: 'Sinners in the Hands of an Angry God', 
        abbrev: 'Sinners', 
        gutenbergUrl: 'https://www.gutenberg.org/files/37799/37799-0.txt',
      },
      { 
        title: 'Religious Affections', 
        abbrev: 'Affections', 
        gutenbergUrl: 'https://www.gutenberg.org/files/37799/37799-0.txt',
      },
      { 
        title: 'Freedom of the Will', 
        abbrev: 'Will', 
        gutenbergUrl: 'https://www.gutenberg.org/files/37799/37799-0.txt',
      },
    ],
  },
  {
    author: 'John Bunyan',
    author_dates: '1628-1688 AD',
    century: 17,
    era: 'modern',
    works: [
      { 
        title: 'The Pilgrim\'s Progress', 
        abbrev: 'Pilgrim', 
        gutenbergUrl: 'https://www.gutenberg.org/files/131/131-0.txt',
      },
      { 
        title: 'Grace Abounding', 
        abbrev: 'Grace', 
        gutenbergUrl: 'https://www.gutenberg.org/files/589/589-0.txt',
      },
    ],
  },
  {
    author: 'Charles Spurgeon',
    author_dates: '1834-1892 AD',
    century: 19,
    era: 'modern',
    works: [
      { 
        title: 'Morning and Evening', 
        abbrev: 'M&E', 
        gutenbergUrl: 'https://www.gutenberg.org/files/37799/37799-0.txt',
      },
    ],
  },
  {
    author: 'John Owen',
    author_dates: '1616-1683 AD',
    century: 17,
    era: 'modern',
    works: [
      { 
        title: 'The Death of Death in the Death of Christ', 
        abbrev: 'Death', 
        archiveUrl: 'https://archive.org/details/deathofdeathinde00owen/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Richard Baxter',
    author_dates: '1615-1691 AD',
    century: 17,
    era: 'modern',
    works: [
      { 
        title: 'The Reformed Pastor', 
        abbrev: 'Pastor', 
        archiveUrl: 'https://archive.org/details/reformedpastor00baxt/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Tertullian',
    author_dates: 'c. 155-220 AD',
    century: 2,
    era: 'early-church',
    works: [
      { 
        title: 'Apology', 
        abbrev: 'Apol.', 
        gutenbergUrl: 'https://www.gutenberg.org/files/18805/18805-0.txt',
      },
    ],
  },
  {
    author: 'Clement of Alexandria',
    author_dates: 'c. 150-215 AD',
    century: 2,
    era: 'early-church',
    works: [
      { 
        title: 'Stromata', 
        abbrev: 'Strom.', 
        archiveUrl: 'https://archive.org/details/stromata00clem/page/n1/mode/1up',
      },
    ],
  },
  {
    author: 'Origen',
    author_dates: 'c. 185-254 AD',
    century: 3,
    era: 'early-church',
    works: [
      { 
        title: 'On First Principles', 
        abbrev: 'Princ.', 
        archiveUrl: 'https://archive.org/details/onfirstprinciples00orig/page/n1/mode/1up',
      },
    ],
  },
];

interface WorkSource {
  title: string;
  abbrev?: string;
  gutenbergUrl?: string;
  archiveUrl?: string;
  ccelUrl?: string;
}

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
 * Extract text from HTML using cheerio
 */
function extractTextFromHTML(html: string): string {
  const $ = cheerio.load(html);
  
  // Remove script, style, nav, header, footer
  $('script, style, nav, header, footer, .navigation, .menu, .toc').remove();
  
  // Try to find main content area
  const contentSelectors = [
    '#content',
    '.content',
    'main',
    'article',
    '.text',
    'body',
  ];
  
  let text = '';
  for (const selector of contentSelectors) {
    const content = $(selector).first();
    if (content.length > 0 && content.text().length > 1000) {
      text = content.text();
      break;
    }
  }
  
  // Fallback to body if no content found
  if (!text || text.length < 1000) {
    text = $('body').text();
  }
  
  // Clean up whitespace
  text = text.replace(/\n\s*\n\s*\n+/g, '\n\n');
  text = text.replace(/[ \t]+/g, ' ');
  text = text.trim();
  
  return text;
}

/**
 * Find chapter links from CCEL TOC page
 */
async function findCCELChapters(url: string): Promise<string[]> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Veritas-CCEL-Importer/1.0)',
      },
    });
    
    if (!response.ok) return [];
    
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const chapterLinks: string[] = [];
    
    // Look for common CCEL chapter link patterns
    $('a[href*=".html"], a[href*="/book"], a[href*="/chapter"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href) {
        const fullUrl = href.startsWith('http') ? href : new URL(href, url).href;
        if (fullUrl.includes('ccel.org') && !chapterLinks.includes(fullUrl)) {
          chapterLinks.push(fullUrl);
        }
      }
    });
    
    return chapterLinks.slice(0, 100); // Limit to 100 chapters
  } catch (error) {
    console.warn(`⚠️  Could not find chapters for ${url}:`, error);
    return [];
  }
}

/**
 * Fetch full text from Project Gutenberg
 */
async function fetchFromGutenberg(url: string): Promise<string | null> {
  try {
    console.log(`📥 Fetching from Gutenberg: ${url}`);
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Veritas-CCEL-Importer/1.0)',
      },
    });
    
    if (!response.ok) {
      return null;
    }
    
    const text = await response.text();
    
    // Gutenberg texts have headers/footers - remove them
    // Look for "START OF THE PROJECT GUTENBERG" and "END OF THE PROJECT GUTENBERG"
    const startMarker = text.indexOf('*** START OF THE PROJECT GUTENBERG');
    const endMarker = text.indexOf('*** END OF THE PROJECT GUTENBERG');
    
    if (startMarker > -1 && endMarker > -1) {
      return text.substring(startMarker, endMarker)
        .replace(/^\*\*\*.*$/gm, '') // Remove marker lines
        .trim();
    }
    
    return text.trim();
  } catch (error) {
    console.warn(`⚠️  Could not fetch from Gutenberg:`, error);
    return null;
  }
}

/**
 * Fetch full text from Internet Archive
 * Note: Archive.org requires parsing the reader interface or downloading PDF/EPUB
 * For now, we'll skip this as it's complex - Gutenberg is much easier
 */
async function fetchFromInternetArchive(url: string): Promise<string | null> {
  // Internet Archive requires more complex parsing (PDF reader, EPUB, etc.)
  // For now, we'll skip and focus on Gutenberg which provides clean text
  console.log(`⚠️  Internet Archive support not yet implemented (complex parsing required)`);
  return null;
}

/**
 * Fetch full text from CCEL by navigating chapters
 * Note: CCEL is inconsistent - sometimes works (Table Talk: 59k chars), sometimes returns TOC (3-4k chars)
 */
async function fetchFullTextFromCCEL(url: string): Promise<string> {
  console.log(`📥 Fetching full text from CCEL: ${url}`);
  
  // Try to find chapter links
  const chapterLinks = await findCCELChapters(url);
  
  if (chapterLinks.length > 0) {
    console.log(`   Found ${chapterLinks.length} chapter(s)`);
    
    const chapters: string[] = [];
    for (const chapterUrl of chapterLinks) {
      try {
        const response = await fetch(chapterUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Veritas-CCEL-Importer/1.0)',
          },
        });
        
        if (response.ok) {
          const html = await response.text();
          const text = extractTextFromHTML(html);
          if (text.length > 500) {
            chapters.push(text);
          }
        }
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.warn(`   ⚠️  Failed to fetch chapter: ${chapterUrl}`);
      }
    }
    
    if (chapters.length > 0) {
      const combined = chapters.join('\n\n---\n\n');
      // Validate: if we got multiple chapters and good length, it's probably real content
      if (combined.length > 10000 || chapters.length > 2) {
        return combined;
      }
    }
  }
  
  // Fallback: try to get text from main page
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Veritas-CCEL-Importer/1.0)',
    },
  });
  
  if (response.ok) {
    const html = await response.text();
    return extractTextFromHTML(html);
  }
  
  return '';
}

/**
 * Extract Bible passage references
 */
function extractPassageReferences(text: string): string[] {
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
  
  return Array.from(references).slice(0, 20);
}

/**
 * Generate excerpt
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
 * Infer topics
 */
function inferTopics(text: string): string[] {
  const topics: string[] = [];
  const textLower = text.toLowerCase();
  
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
  
  return [...new Set(topics)].slice(0, 10);
}

/**
 * Import a single work with full text
 */
async function importWork(
  author: string,
  author_dates: string,
  century: number,
  era: 'early-church' | 'medieval' | 'reformation' | 'modern',
  work: WorkSource
): Promise<number> {
  console.log(`\n📚 Importing: ${author} - ${work.title}`);
  
  let fullText = '';
  let source = '';
  let sourceUrl = '';
  
  // Priority 1: Try Gutenberg (best source - clean full texts)
  if (work.gutenbergUrl) {
    const gutenbergText = await fetchFromGutenberg(work.gutenbergUrl);
    if (gutenbergText && gutenbergText.length > 10000) {
      fullText = gutenbergText;
      source = 'gutenberg';
      sourceUrl = work.gutenbergUrl;
      console.log(`   ✅ Got full text from Gutenberg (${fullText.length.toLocaleString()} chars)`);
    } else if (gutenbergText && gutenbergText.length > 0) {
      console.warn(`   ⚠️  Gutenberg text too short (${gutenbergText.length} chars), trying other sources...`);
    }
  }
  
  // Priority 2: Try Internet Archive (if Gutenberg failed or unavailable)
  if (!fullText && work.archiveUrl) {
    const archiveText = await fetchFromInternetArchive(work.archiveUrl);
    if (archiveText && archiveText.length > 10000) {
      fullText = archiveText;
      source = 'internet-archive';
      sourceUrl = work.archiveUrl;
      console.log(`   ✅ Got full text from Internet Archive (${fullText.length.toLocaleString()} chars)`);
    }
  }
  
  // Priority 3: Try CCEL (works sometimes, like Table Talk - 59k chars)
  // CCEL is inconsistent but can work when it finds actual chapter content
  if (!fullText && work.ccelUrl) {
    try {
      const ccelText = await fetchFullTextFromCCEL(work.ccelUrl);
      if (ccelText && ccelText.length > 10000) {
        fullText = ccelText;
        source = 'ccel';
        sourceUrl = work.ccelUrl;
        console.log(`   ✅ Got full text from CCEL (${fullText.length.toLocaleString()} chars)`);
      } else if (ccelText && ccelText.length > 0) {
        console.warn(`   ⚠️  CCEL text too short (${ccelText.length} chars - likely TOC page)`);
      }
    } catch (error: any) {
      console.warn(`   ⚠️  CCEL fetch failed:`, error.message);
    }
  }
  
  if (!fullText || fullText.length < 10000) {
    console.warn(`   ❌ No sufficient full text found (need >10,000 chars), skipping...`);
    console.warn(`      Available sources: Gutenberg=${!!work.gutenbergUrl}, Archive=${!!work.archiveUrl}, CCEL=${!!work.ccelUrl}`);
    return 0;
  }
  
  // Split large texts into manageable chunks (50k chars each)
  const chunkSize = 50000;
  const chunks: string[] = [];
  
  if (fullText.length > chunkSize) {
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
      book_number: chunks.length > 1 ? i + 1 : 0,
      chapter_number: 0,
      section_number: 0,
      century,
      era,
      language: 'english',
      full_text: chunk,
      excerpt,
      source: source || 'unknown',
      source_url: sourceUrl,
      ccel_id: work.ccelUrl?.split('/').pop(),
      tags: [author.toLowerCase(), era, work.title.toLowerCase()],
      topics,
      passage_references: passageRefs.length > 0 ? passageRefs : undefined,
    };
    
    try {
      // Check for existing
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
        // Update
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
          console.log(`   ♻️  Updated section ${i + 1}/${chunks.length}`);
        }
      } else {
        // Insert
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
 * Batch import
 */
async function batchImport(): Promise<void> {
  console.log('🚀 Starting FULL TEXT import of CCEL works...\n');
  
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
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 3000));
      } catch (error: any) {
        console.error(`❌ Failed to import ${work.title}:`, error.message);
      }
    }
  }
  
  console.log(`\n✅ Batch import complete! Imported ${totalImported} sections total.`);
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--batch')) {
    await batchImport();
  } else {
    console.log(`
📚 CCEL Full Text Import Script

Usage:
  npm run import:ccel-fulltexts -- --batch

This script will:
1. Try Project Gutenberg first (clean full texts)
2. Fall back to CCEL with chapter navigation
3. Combine multiple chapters into complete works
4. Update existing records or insert new ones
`);
  }
}

main().catch(console.error);

