/**
 * Reference parsing shared by the scripture fidelity audits.
 *
 * The courses cite passages in slightly different styles ("Daniel 2:12–13",
 * "Psalms 22, 50, 129", "Genesis 7:24–8:2", "John 6:54 (English 6:53)"). This
 * module turns any of them into book/chapter/verse lists the corpora can key
 * on, and keeps the book alias map in one place so four audits cannot drift.
 *
 * The Daniel coordinate map is not kept here. It lives in
 * `lib/bible/hebrew-versification.ts` with the Joel, Malachi and Psalm maps so
 * the runtime and the offline audit read the same data; two copies could drift
 * and one of them would silently verify the wrong verse.
 */
import {
  englishToHebrewVerse,
  hebrewToEnglishVerse,
} from '../../lib/bible/hebrew-versification'

export interface ReferencePart {
  book: string
  chapter: number
  /** null means the whole chapter was cited. */
  verses: number[] | null
  /** Set only for cross-chapter ranges: continue through this verse. */
  through?: { chapter: number; verse: number }
}

export interface VerseRef {
  book: string
  chapter: number
  verse: number
}

/** Canonical full book names, as used by greek_occurrences/hebrew_occurrences. */
export const BOOK_NAMES: Record<string, string> = {
  gen: 'Genesis', genesis: 'Genesis',
  exo: 'Exodus', exod: 'Exodus', exodus: 'Exodus',
  lev: 'Leviticus', leviticus: 'Leviticus',
  num: 'Numbers', numbers: 'Numbers',
  deu: 'Deuteronomy', deut: 'Deuteronomy', deuteronomy: 'Deuteronomy',
  jos: 'Joshua', josh: 'Joshua', joshua: 'Joshua',
  jdg: 'Judges', judg: 'Judges', judges: 'Judges',
  rut: 'Ruth', ruth: 'Ruth',
  '1sa': '1 Samuel', '1sam': '1 Samuel', '1 samuel': '1 Samuel', '1 sam': '1 Samuel',
  '2sa': '2 Samuel', '2sam': '2 Samuel', '2 samuel': '2 Samuel', '2 sam': '2 Samuel',
  '1ki': '1 Kings', '1kgs': '1 Kings', '1 kings': '1 Kings',
  '2ki': '2 Kings', '2kgs': '2 Kings', '2 kings': '2 Kings',
  '1ch': '1 Chronicles', '1chr': '1 Chronicles', '1 chronicles': '1 Chronicles',
  '2ch': '2 Chronicles', '2chr': '2 Chronicles', '2 chronicles': '2 Chronicles',
  ezr: 'Ezra', ezra: 'Ezra',
  neh: 'Nehemiah', nehemiah: 'Nehemiah',
  est: 'Esther', esth: 'Esther', esther: 'Esther',
  job: 'Job',
  psa: 'Psalms', ps: 'Psalms', psalm: 'Psalms', psalms: 'Psalms',
  pro: 'Proverbs', prov: 'Proverbs', proverbs: 'Proverbs',
  ecc: 'Ecclesiastes', eccl: 'Ecclesiastes', ecclesiastes: 'Ecclesiastes',
  sng: 'Song of Songs', song: 'Song of Songs', 'song of songs': 'Song of Songs', canticles: 'Song of Songs',
  isa: 'Isaiah', isaiah: 'Isaiah',
  jer: 'Jeremiah', jeremiah: 'Jeremiah',
  lam: 'Lamentations', lamentations: 'Lamentations',
  ezk: 'Ezekiel', ezek: 'Ezekiel', ezekiel: 'Ezekiel',
  dan: 'Daniel', daniel: 'Daniel',
  hos: 'Hosea', hosea: 'Hosea',
  jol: 'Joel', joel: 'Joel',
  amo: 'Amos', amos: 'Amos',
  oba: 'Obadiah', obad: 'Obadiah', obadiah: 'Obadiah',
  jon: 'Jonah', jonah: 'Jonah',
  mic: 'Micah', micah: 'Micah',
  nam: 'Nahum', nah: 'Nahum', nahum: 'Nahum',
  hab: 'Habakkuk', habakkuk: 'Habakkuk',
  zep: 'Zephaniah', zeph: 'Zephaniah', zephaniah: 'Zephaniah',
  hag: 'Haggai', haggai: 'Haggai',
  zec: 'Zechariah', zech: 'Zechariah', zechariah: 'Zechariah',
  mal: 'Malachi', malachi: 'Malachi',
  mat: 'Matthew', matt: 'Matthew', matthew: 'Matthew',
  mrk: 'Mark', mark: 'Mark',
  luk: 'Luke', luke: 'Luke',
  jhn: 'John', joh: 'John', john: 'John',
  act: 'Acts', acts: 'Acts',
  rom: 'Romans', romans: 'Romans',
  '1co': '1 Corinthians', '1cor': '1 Corinthians', '1 corinthians': '1 Corinthians',
  '2co': '2 Corinthians', '2cor': '2 Corinthians', '2 corinthians': '2 Corinthians',
  gal: 'Galatians', galatians: 'Galatians',
  eph: 'Ephesians', ephesians: 'Ephesians',
  php: 'Philippians', phil: 'Philippians', philippians: 'Philippians',
  col: 'Colossians', colossians: 'Colossians',
  '1th': '1 Thessalonians', '1thess': '1 Thessalonians', '1 thessalonians': '1 Thessalonians',
  '2th': '2 Thessalonians', '2thess': '2 Thessalonians', '2 thessalonians': '2 Thessalonians',
  '1ti': '1 Timothy', '1tim': '1 Timothy', '1 timothy': '1 Timothy',
  '2ti': '2 Timothy', '2tim': '2 Timothy', '2 timothy': '2 Timothy',
  tit: 'Titus', titus: 'Titus',
  phm: 'Philemon', philemon: 'Philemon',
  heb: 'Hebrews', hebrews: 'Hebrews',
  jas: 'James', james: 'James',
  '1pe': '1 Peter', '1pet': '1 Peter', '1 peter': '1 Peter',
  '2pe': '2 Peter', '2pet': '2 Peter', '2 peter': '2 Peter',
  '1jn': '1 John', '1john': '1 John', '1 john': '1 John',
  '2jn': '2 John', '2john': '2 John', '2 john': '2 John',
  '3jn': '3 John', '3john': '3 John', '3 john': '3 John',
  jud: 'Jude', jude: 'Jude',
  rev: 'Revelation', revelation: 'Revelation', apocalypse: 'Revelation',
  tob: 'Tobit', tobias: 'Tobit',
  jdt: 'Judith', judith: 'Judith',
  wis: 'Wisdom', wisdom: 'Wisdom',
  sir: 'Sirach', sirach: 'Sirach', ecclesiasticus: 'Sirach',
  bar: 'Baruch', baruch: 'Baruch',
  '1ma': '1 Maccabees', '1 maccabees': '1 Maccabees',
  '2ma': '2 Maccabees', '2 maccabees': '2 Maccabees',
}

export function canonicalBook(name: string): string {
  const key = name.trim().toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ')
  return BOOK_NAMES[key] ?? name.trim()
}

/** Parentheticals are alternative numbering hints, never the primary citation. */
export function stripParentheticals(reference: string): string {
  return reference.replace(/\([^)]*\)/g, '').trim()
}

/**
 * Parse a citation into ordered parts. Returns [] when the reference is not a
 * scripture citation (the caller reports that instead of guessing).
 */
export function parseReference(reference: string): ReferencePart[] {
  const text = stripParentheticals(reference)
  const parts: ReferencePart[] = []
  for (const segment of text.split(';')) {
    const part = segment.trim()
    if (!part) continue
    const match = part.match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z. ]*?)\s+(\d+)(?::\s*(.+))?$/)
    if (!match) continue
    const book = canonicalBook(match[1])
    const chapter = Number(match[2])
    if (!match[3]) {
      parts.push({ book, chapter, verses: null })
      continue
    }
    const verses: number[] = []
    let through: { chapter: number; verse: number } | undefined
    for (const raw of match[3].split(',')) {
      const chunk = raw.trim()
      if (!chunk) continue
      const cross = chunk.match(/^(\d+)\s*[–—\-]\s*(\d+)\s*:\s*(\d+)$/)
      if (cross) {
        verses.push(Number(cross[1]))
        through = { chapter: Number(cross[2]), verse: Number(cross[3]) }
        continue
      }
      const span = chunk.split(/[–—\-]/).map((piece) => piece.trim())
      if (span.length === 2 && /^\d+$/.test(span[0]) && /^\d+$/.test(span[1])) {
        for (let n = Number(span[0]); n <= Number(span[1]); n += 1) verses.push(n)
      } else if (/^\d+$/.test(chunk)) {
        verses.push(Number(chunk))
      }
    }
    if (verses.length) parts.push({ book, chapter, verses, through })
  }
  return parts
}

/**
 * Daniel is cited in the courses with English numbering, while WLC (and so
 * hebrew_occurrences and aramaic_occurrences) stores Hebrew numbering. The map
 * itself lives in `lib/bible/hebrew-versification.ts`; this wrapper only adds
 * the canonical book name the audit's `VerseRef` carries.
 *
 * The Daniel guard is deliberate. `referenceErrorsFor` is the only caller, and
 * widening this to Joel, Malachi and Psalms would change which citations the
 * fidelity audit treats as out of range; those books are already handled by the
 * corpora's own verse maps (`corpus.englishToSource`). Keeping the guard means
 * the consolidation is behaviour-preserving.
 */
export function englishToHebrew(book: string, chapter: number, verse: number): VerseRef {
  if (book !== 'Daniel') return { book, chapter, verse }
  const mapped = englishToHebrewVerse(book, chapter, verse)
  return { book, chapter: mapped.chapter, verse: mapped.verse }
}

/** The reverse direction, with the same Daniel-only scope as `englishToHebrew`. */
export function hebrewToEnglish(book: string, chapter: number, verse: number): VerseRef {
  if (book !== 'Daniel') return { book, chapter, verse }
  const mapped = hebrewToEnglishVerse(book, chapter, verse)
  return { book, chapter: mapped.chapter, verse: mapped.verse }
}
