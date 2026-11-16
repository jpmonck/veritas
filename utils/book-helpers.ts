const HEBREW_BOOKS = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy',
  'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel',
  '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles',
  'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms',
  'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Song Of Songs', 'Isaiah',
  'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel',
  'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah',
  'Micah', 'Nahum', 'Habakkuk', 'Zephaniah',
  'Haggai', 'Zechariah', 'Malachi'
];

const GREEK_BOOKS = [
  'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans',
  '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
  'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
  '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews',
  'James', '1 Peter', '2 Peter', '1 John', '2 John',
  '3 John', 'Jude', 'Revelation'
];

const BOOK_NAME_MAP: Record<string, string> = {
  // Hebrew abbreviations
  gen: 'Genesis', exo: 'Exodus', lev: 'Leviticus', num: 'Numbers', deu: 'Deuteronomy',
  jos: 'Joshua', jdg: 'Judges', rut: 'Ruth', '1sa': '1 Samuel', '2sa': '2 Samuel',
  '1ki': '1 Kings', '2ki': '2 Kings', '1ch': '1 Chronicles', '2ch': '2 Chronicles',
  ezr: 'Ezra', neh: 'Nehemiah', est: 'Esther', job: 'Job', psa: 'Psalms', ps: 'Psalms', psalm: 'Psalms',
  pro: 'Proverbs', ecc: 'Ecclesiastes', sng: 'Song of Solomon', song: 'Song of Solomon',
  isa: 'Isaiah',
  jer: 'Jeremiah', lam: 'Lamentations', ezk: 'Ezekiel', dan: 'Daniel',
  hos: 'Hosea', jol: 'Joel', amo: 'Amos', oba: 'Obadiah', jon: 'Jonah',
  mic: 'Micah', nam: 'Nahum', hab: 'Habakkuk', zep: 'Zephaniah',
  hag: 'Haggai', zec: 'Zechariah', mal: 'Malachi',

  // Greek abbreviations
  mat: 'Matthew', mrk: 'Mark', luk: 'Luke', jhn: 'John', act: 'Acts',
  rom: 'Romans', '1co': '1 Corinthians', '2co': '2 Corinthians', gal: 'Galatians',
  eph: 'Ephesians', php: 'Philippians', col: 'Colossians', '1th': '1 Thessalonians',
  '2th': '2 Thessalonians', '1ti': '1 Timothy', '2ti': '2 Timothy', tit: 'Titus',
  phm: 'Philemon', heb: 'Hebrews', jas: 'James', '1pe': '1 Peter',
  '2pe': '2 Peter', '1jn': '1 John', '2jn': '2 John', '3jn': '3 John',
  jud: 'Jude', rev: 'Revelation'
};

/**
 * Both spellings of the Song, in every abbreviation the app emits. The corpus
 * stores "Song of Songs"; `normalizeBookName` title-cases that input to
 * "Song Of Songs" (the cache key), which is in neither spelling's case; and
 * most reference works use "Song of Solomon".
 */
function isSongFamily(book: string): boolean {
  const key = book.toLowerCase().replace(/\s+/g, '')
  return (
    key === 'songofsongs' ||
    key === 'songofsolomon' ||
    key === 'song' ||
    key === 'sng' ||
    key === 'canticles'
  )
}

export function normalizeBookName(book: string): string {
  if (!book) return book;
  const key = book.toLowerCase().replace(/\s+/g, '');
  return BOOK_NAME_MAP[key] || capitalizeBook(book.trim());
}

export function getAllPossibleBookNames(book: string): string[] {
  const normalized = normalizeBookName(book);
  const variants = new Set<string>();
  variants.add(normalized);
  variants.add(normalized.toUpperCase());
  variants.add(normalized.toLowerCase());

  const abbrevEntry = Object.entries(BOOK_NAME_MAP).find(([, full]) => full === normalized);
  if (abbrevEntry) {
    const [abbrev] = abbrevEntry;
    variants.add(abbrev);
    variants.add(abbrev.toUpperCase());
  }

  if (normalized === 'Psalms') {
    variants.add('Psalm');
    variants.add('ps');
    variants.add('psa');
  }
  // The corpus and `BIBLE_BOOKS` spell this book "Song of Songs"; older cache
  // rows, `chapter-lexicon` and most reference works spell it "Song of
  // Solomon". `normalizeBookName` title-cases the former to "Song Of Songs"
  // (which is also the cache key), and that spelling used to match *none* of
  // the corpus variants. The oracle then returned no rows and a generation
  // could fall through to a source that did not have this book at all. Add
  // every spelling at the one place lookups ask for them.
  if (isSongFamily(book)) {
    variants.add('Song');
    variants.add('Song of Songs');
    variants.add('Song Of Songs');
    variants.add('Song of Solomon');
    variants.add('songofsolomon');
    variants.add('Canticles');
  }

  variants.add(book);
  variants.add(book.toUpperCase());
  variants.add(book.toLowerCase());

  return Array.from(variants);
}

export function isGreekBook(book: string): boolean {
  const normalized = normalizeBookName(book);
  return GREEK_BOOKS.includes(normalized);
}

export function isHebrewBook(book: string): boolean {
  if (isSongFamily(book)) return true;
  const normalized = normalizeBookName(book);
  return HEBREW_BOOKS.includes(normalized);
}

export function isAramaicBook(book: string, chapter: number, verse: number): boolean {
  const normalized = normalizeBookName(book);
  if (!['Daniel', 'Ezra', 'Jeremiah'].includes(normalized)) {
    return false;
  }

  if (normalized === 'Daniel') {
    return chapter >= 2 && chapter <= 7;
  }

  if (normalized === 'Ezra') {
    return (chapter === 4 && verse >= 8) || chapter === 5 || chapter === 6 || (chapter === 7 && verse <= 26);
  }

  return normalized === 'Jeremiah' && chapter === 10 && verse === 11;
}

function capitalizeBook(value: string): string {
  if (!value) return value;
  return value
    .split(' ')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
    .join(' ')
    .replace(/^1st/i, '1')
    .replace(/^2nd/i, '2')
    .replace(/^3rd/i, '3');
}

