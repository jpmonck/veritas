/**
 * Parse verse references from search queries
 * Handles formats like: "John 1:14", "john1:14", "John 1:14-18", etc.
 */

export interface ParsedVerse {
  book: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  endChapter?: number; // For ranges like "Malachi 3:16 - 4" (means through all of chapter 4)
  originalQuery: string;
  formatted: string; // "John 1:14" or "John 1:14-18" or "Malachi 3:16 - 4"
}

const BOOK_NAMES = [
  'genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy',
  'joshua', 'judges', 'ruth', '1 samuel', '2 samuel', '1 kings', '2 kings',
  '1 chronicles', '2 chronicles', 'ezra', 'nehemiah', 'esther', 'job',
  'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'song of solomon',
  'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea',
  'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
  'zephaniah', 'haggai', 'zechariah', 'malachi',
  'matthew', 'mark', 'luke', 'john', 'acts', 'romans', '1 corinthians',
  '2 corinthians', 'galatians', 'ephesians', 'philippians', 'colossians',
  '1 thessalonians', '2 thessalonians', '1 timothy', '2 timothy', 'titus',
  'philemon', 'hebrews', 'james', '1 peter', '2 peter', '1 john', '2 john',
  '3 john', 'jude', 'revelation'
];

export function parseVerseReference(query: string): ParsedVerse | null {
  // Clean the query
  const cleanQuery = query.trim();
  
  // Pattern: Book name (optional number) Chapter:Verse or Chapter:Verse-Verse
  // Examples:
  // - "John 1:14"
  // - "john1:14"
  // - "John 1:14-18"
  // - "Malachi 3:16 - 4" (chapter range: 3:16 through all of chapter 4)
  // - "Romans 8:28"
  // - "1 Corinthians 13:4"
  
  // Try chapter range pattern first: "Book Chapter:Verse - EndChapter"
  // e.g., "Malachi 3:16 - 4" means Malachi 3:16 through all of chapter 4.
  //
  // The whitespace around the dash is required. Without it this pattern also
  // matched an ordinary verse range: "John 1:14-18" became chapter 1, verse 14
  // through chapter 18 (endChapter 18, no endVerse), so every consumer that
  // reads `endVerse` — the commentary pericope expansion among them — silently
  // saw a single verse. The unspaced form is handled by the pattern below.
  const chapterRangePattern = /^([1-3]?\s?[A-Za-z]+)\s+(\d+):(\d+)\s+-\s+(\d+)$/i;
  const chapterRangeMatch = cleanQuery.match(chapterRangePattern);
  if (chapterRangeMatch) {
    const [, bookPart, chapterStr, verseStr, endChapterStr] = chapterRangeMatch;
    const book = bookPart.trim().replace(/\s+/g, ' ').toLowerCase();
    
    // Check if it's a valid book name
    const isValidBook = BOOK_NAMES.some(b => 
      book.includes(b) || b.includes(book) || 
      book.replace(/^[1-3]\s*/, '').includes(b.replace(/^[1-3]\s*/, ''))
    );
    
    if (isValidBook || book.length >= 2) {
      const chapter = parseInt(chapterStr, 10);
      const verse = parseInt(verseStr, 10);
      const endChapter = parseInt(endChapterStr, 10);
      
      if (!isNaN(chapter) && !isNaN(verse) && !isNaN(endChapter) && endChapter >= chapter) {
        const formattedBook = formatBookName(bookPart.trim());
        const formatted = `${formattedBook} ${chapter}:${verse} - ${endChapter}`;
        
        return {
          book: formattedBook,
          chapter,
          verse,
          endChapter,
          originalQuery: cleanQuery,
          formatted,
        };
      }
    }
  }
  
  // Try various patterns for standard verse references
  const patterns = [
    // Standard format: "Book Chapter:Verse"
    /^([1-3]?\s?[A-Za-z]+)\s+(\d+):(\d+)(?:-(\d+))?$/i,
    // No space: "BookChapter:Verse"
    /^([1-3]?[A-Za-z]+)(\d+):(\d+)(?:-(\d+))?$/i,
    // With commas/spaces: "Book, Chapter:Verse"
    /^([1-3]?\s?[A-Za-z]+)[,\s]+(\d+):(\d+)(?:-(\d+))?$/i,
  ];

  for (const pattern of patterns) {
    const match = cleanQuery.match(pattern);
    if (match) {
      const [, bookPart, chapterStr, verseStr, endVerseStr] = match;
      
      // Clean book name
      const book = bookPart.trim().replace(/\s+/g, ' ').toLowerCase();
      
      // Check if it's a valid book name (fuzzy match)
      const isValidBook = BOOK_NAMES.some(b => 
        book.includes(b) || b.includes(book) || 
        book.replace(/^[1-3]\s*/, '').includes(b.replace(/^[1-3]\s*/, ''))
      );
      
      if (!isValidBook && book.length < 2) {
        continue; // Try next pattern
      }
      
      const chapter = parseInt(chapterStr, 10);
      const verse = parseInt(verseStr, 10);
      const endVerse = endVerseStr ? parseInt(endVerseStr, 10) : undefined;
      
      if (isNaN(chapter) || isNaN(verse) || (endVerse !== undefined && isNaN(endVerse))) {
        continue;
      }
      
      // Format the book name properly (capitalize)
      const formattedBook = formatBookName(bookPart.trim());
      const formatted = endVerse 
        ? `${formattedBook} ${chapter}:${verse}-${endVerse}`
        : `${formattedBook} ${chapter}:${verse}`;
      
      return {
        book: formattedBook,
        chapter,
        verse,
        endVerse,
        originalQuery: cleanQuery,
        formatted,
      };
    }
  }
  
  return null;
}

function formatBookName(book: string): string {
  // Capitalize properly
  // "john" -> "John"
  // "1 john" -> "1 John"
  // "1corinthians" -> "1 Corinthians"
  
  const parts = book.replace(/([0-9]+)/, '$1 ').trim().split(/\s+/);
  
  return parts.map((part, index) => {
    if (/^\d+$/.test(part)) {
      return part; // Keep numbers as-is
    }
    
    // Capitalize first letter
    return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
  }).join(' ');
}

/**
 * Extract verse reference from natural language query
 * e.g., "tell me about John 1:14" -> "John 1:14"
 */
export function extractVerseFromQuery(query: string): ParsedVerse | null {
  // Look for verse patterns in the query (including chapter ranges)
  const versePattern = /([1-3]?\s?[A-Za-z]+\s+\d+:\d+(?:\s*-\s*\d+)?)/gi;
  const matches = query.match(versePattern);
  
  if (matches && matches.length > 0) {
    // Use the first match
    return parseVerseReference(matches[0]);
  }
  
  // Try parsing the whole query
  return parseVerseReference(query);
}

/**
 * Format a parsed verse reference for Bible API calls
 * Expands chapter ranges like "Malachi 3:16 - 4" to "Malachi 3:16-4"
 * (Many Bible APIs accept this format to mean "through end of chapter 4")
 */
export function formatVerseForApi(parsed: ParsedVerse): string {
  if (parsed.endChapter) {
    // Chapter range: "Malachi 3:16 - 4" -> "Malachi 3:16-4"
    // Most Bible APIs interpret this as "through end of chapter 4"
    return `${parsed.book} ${parsed.chapter}:${parsed.verse}-${parsed.endChapter}`;
  }
  if (parsed.endVerse) {
    // Verse range: "John 1:14-18"
    return `${parsed.book} ${parsed.chapter}:${parsed.verse}-${parsed.endVerse}`;
  }
  // Single verse: "John 1:14"
  return `${parsed.book} ${parsed.chapter}:${parsed.verse}`;
}
