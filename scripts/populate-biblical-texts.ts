/**
 * Populate Biblical Texts from Bible API
 * Fetches all verses from the Bible and populates the biblical_texts table
 */

import { createClient } from '@supabase/supabase-js';
import { logger } from '../lib/logger';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Bible book order and chapter counts
const BIBLE_BOOKS = [
  // Old Testament
  { name: 'Genesis', chapters: 50, testament: 'OT' },
  { name: 'Exodus', chapters: 40, testament: 'OT' },
  { name: 'Leviticus', chapters: 27, testament: 'OT' },
  { name: 'Numbers', chapters: 36, testament: 'OT' },
  { name: 'Deuteronomy', chapters: 34, testament: 'OT' },
  { name: 'Joshua', chapters: 24, testament: 'OT' },
  { name: 'Judges', chapters: 21, testament: 'OT' },
  { name: 'Ruth', chapters: 4, testament: 'OT' },
  { name: '1 Samuel', chapters: 31, testament: 'OT' },
  { name: '2 Samuel', chapters: 24, testament: 'OT' },
  { name: '1 Kings', chapters: 22, testament: 'OT' },
  { name: '2 Kings', chapters: 25, testament: 'OT' },
  { name: '1 Chronicles', chapters: 29, testament: 'OT' },
  { name: '2 Chronicles', chapters: 36, testament: 'OT' },
  { name: 'Ezra', chapters: 10, testament: 'OT' },
  { name: 'Nehemiah', chapters: 13, testament: 'OT' },
  { name: 'Esther', chapters: 10, testament: 'OT' },
  { name: 'Job', chapters: 42, testament: 'OT' },
  { name: 'Psalm', chapters: 150, testament: 'OT' },
  { name: 'Proverbs', chapters: 31, testament: 'OT' },
  { name: 'Ecclesiastes', chapters: 12, testament: 'OT' },
  { name: 'Song of Solomon', chapters: 8, testament: 'OT' },
  { name: 'Isaiah', chapters: 66, testament: 'OT' },
  { name: 'Jeremiah', chapters: 52, testament: 'OT' },
  { name: 'Lamentations', chapters: 5, testament: 'OT' },
  { name: 'Ezekiel', chapters: 48, testament: 'OT' },
  { name: 'Daniel', chapters: 12, testament: 'OT' },
  { name: 'Hosea', chapters: 14, testament: 'OT' },
  { name: 'Joel', chapters: 3, testament: 'OT' },
  { name: 'Amos', chapters: 9, testament: 'OT' },
  { name: 'Obadiah', chapters: 1, testament: 'OT' },
  { name: 'Jonah', chapters: 4, testament: 'OT' },
  { name: 'Micah', chapters: 7, testament: 'OT' },
  { name: 'Nahum', chapters: 3, testament: 'OT' },
  { name: 'Habakkuk', chapters: 3, testament: 'OT' },
  { name: 'Zephaniah', chapters: 3, testament: 'OT' },
  { name: 'Haggai', chapters: 2, testament: 'OT' },
  { name: 'Zechariah', chapters: 14, testament: 'OT' },
  { name: 'Malachi', chapters: 4, testament: 'OT' },
  // New Testament
  { name: 'Matthew', chapters: 28, testament: 'NT' },
  { name: 'Mark', chapters: 16, testament: 'NT' },
  { name: 'Luke', chapters: 24, testament: 'NT' },
  { name: 'John', chapters: 21, testament: 'NT' },
  { name: 'Acts', chapters: 28, testament: 'NT' },
  { name: 'Romans', chapters: 16, testament: 'NT' },
  { name: '1 Corinthians', chapters: 16, testament: 'NT' },
  { name: '2 Corinthians', chapters: 13, testament: 'NT' },
  { name: 'Galatians', chapters: 6, testament: 'NT' },
  { name: 'Ephesians', chapters: 6, testament: 'NT' },
  { name: 'Philippians', chapters: 4, testament: 'NT' },
  { name: 'Colossians', chapters: 4, testament: 'NT' },
  { name: '1 Thessalonians', chapters: 5, testament: 'NT' },
  { name: '2 Thessalonians', chapters: 3, testament: 'NT' },
  { name: '1 Timothy', chapters: 6, testament: 'NT' },
  { name: '2 Timothy', chapters: 4, testament: 'NT' },
  { name: 'Titus', chapters: 3, testament: 'NT' },
  { name: 'Philemon', chapters: 1, testament: 'NT' },
  { name: 'Hebrews', chapters: 13, testament: 'NT' },
  { name: 'James', chapters: 5, testament: 'NT' },
  { name: '1 Peter', chapters: 5, testament: 'NT' },
  { name: '2 Peter', chapters: 3, testament: 'NT' },
  { name: '1 John', chapters: 5, testament: 'NT' },
  { name: '2 John', chapters: 1, testament: 'NT' },
  { name: '3 John', chapters: 1, testament: 'NT' },
  { name: 'Jude', chapters: 1, testament: 'NT' },
  { name: 'Revelation', chapters: 22, testament: 'NT' },
];

async function fetchVerse(book: string, chapter: number, verse: number, translation: string = 'esv'): Promise<string | null> {
  try {
    // Normalize book name for API
    const normalizedBook = book.replace(/\s+/g, '').replace(/^(\d+)/, '$1');
    const url = `https://bible-api.com/${normalizedBook}+${chapter}:${verse}?translation=${translation}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        // Verse might not exist (some books have fewer verses in some chapters)
        return null;
      }
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.text || null;
  } catch (error) {
    logger.error(`Error fetching ${book} ${chapter}:${verse}`, error);
    return null;
  }
}

async function populateBibleBook(book: { name: string; chapters: number; testament: string }, translation: string = 'esv') {
  logger.info(`Populating ${book.name} (${book.chapters} chapters)...`);
  
  let totalVerses = 0;
  let successfulVerses = 0;
  const batch: any[] = [];

  for (let chapter = 1; chapter <= book.chapters; chapter++) {
    // Try to fetch verses for this chapter
    // We'll try verses 1-50 (most chapters have fewer than 50 verses)
    for (let verse = 1; verse <= 50; verse++) {
      totalVerses++;
      
      const passage = `${book.name} ${chapter}:${verse}`;
      const text = await fetchVerse(book.name, chapter, verse, translation);
      
      if (text) {
        batch.push({
          passage,
          book: book.name,
          chapter,
          verse,
          testament: book.testament,
          text_content: text.trim(),
          translation: translation.toUpperCase(),
        });
        successfulVerses++;
      } else {
        // If we get a 404, likely no more verses in this chapter
        // Break out of verse loop but continue to next chapter
        break;
      }
      
      // Batch insert every 50 verses
      if (batch.length >= 50) {
        const { error } = await supabase
          .from('biblical_texts')
          .upsert(batch, { onConflict: 'passage' });
        
        if (error) {
          logger.error(`Error inserting batch for ${book.name}`, error);
        } else {
          logger.info(`Inserted batch of ${batch.length} verses`);
        }
        
        batch.length = 0;
        
        // Rate limiting - wait 100ms between batches
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    // Small delay between chapters
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  // Insert remaining verses
  if (batch.length > 0) {
    const { error } = await supabase
      .from('biblical_texts')
      .upsert(batch, { onConflict: 'passage' });
    
    if (error) {
      logger.error(`Error inserting final batch for ${book.name}`, error);
    }
  }
  
  logger.info(`Completed ${book.name}: ${successfulVerses}/${totalVerses} verses`);
  return { successfulVerses, totalVerses };
}

async function populateEntireBible(translation: string = 'esv', startBook?: string) {
  logger.info('🚀 Starting Bible population...');
  
  let startIndex = 0;
  if (startBook) {
    startIndex = BIBLE_BOOKS.findIndex(b => b.name === startBook);
    if (startIndex === -1) startIndex = 0;
  }
  
  let totalSuccessful = 0;
  let totalAttempted = 0;
  
  for (let i = startIndex; i < BIBLE_BOOKS.length; i++) {
    const book = BIBLE_BOOKS[i];
    const result = await populateBibleBook(book, translation);
    totalSuccessful += result.successfulVerses;
    totalAttempted += result.totalVerses;
    
    logger.info(`Progress: ${totalSuccessful}/${totalAttempted} verses (${((totalSuccessful / totalAttempted) * 100).toFixed(1)}%)`);
  }
  
  logger.info(`✅ Bible population complete! ${totalSuccessful}/${totalAttempted} verses`);
  logger.info(`📊 Running enhance_biblical_texts() to add thematic tags...`);
  
  // After populating, run the enhancement function
  const { error } = await supabase.rpc('enhance_biblical_texts');
  if (error) {
    logger.error('Error enhancing biblical texts', error);
  } else {
    logger.info('✅ Enhanced biblical texts with thematic tags');
  }
}

// Run if called directly
if (require.main === module) {
  const translation = process.argv[2] || 'esv';
  const startBook = process.argv[3];
  
  populateEntireBible(translation, startBook)
    .then(() => {
      logger.info('✅ Complete!');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('❌ Fatal error', error);
      process.exit(1);
    });
}

export { populateEntireBible, populateBibleBook };

