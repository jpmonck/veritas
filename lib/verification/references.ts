/**
 * Citation extraction from prose.
 *
 * §3.3 of the design allows regex extraction for citations only, "because book
 * names are finite". It also warns that `lib/utils/verse-parser.ts:31` is fuzzy
 * enough to accept non-books (`book.length >= 2` is the whole test), so this
 * module uses `parseReference`'s canonical alias map instead and then checks
 * the resolved name against the canon. A phrase that is not a book is not a
 * claim; a phrase within two edits of a book is treated as a misspelled book
 * and annotated, never stripped.
 */
import { BOOK_NAMES, canonicalBook } from '@/scripts/lib/scripture-reference'

export interface CitationSpan {
  /** The citation as written, e.g. "Isaiah 53:6". */
  raw: string
  start: number
  end: number
  book: string
  chapter: number
  verse: number
  endVerse?: number
  /** False when the book name is a near miss; `book` then names the closest. */
  knownBook: boolean
  /** The book as written (e.g. "Isiah"), before near-miss resolution. */
  assertedBook: string
  /** The resolved canonical book for a near miss, for the diagnostic. */
  nearBook?: string
}

const CANONICAL_BOOKS = new Set(Object.values(BOOK_NAMES))

/**
 * `aiv-13`. A language label can sit in the citation position and name a
 * textual tradition rather than a book: "as in Hebrew 60:7" means the Hebrew
 * Psalter's Psalm 60:7, the source of Psalm 108:8. `nearBookName` read it as a
 * one-edit misspelling of Hebrews and contradicted a correct note. A label is
 * dropped, not resolved: the tradition's numbering is not the canon's, so
 * there is no verse here to check. `Hebrews` itself is a canonical book and is
 * never dropped (it is not in this set).
 */
const LANGUAGE_LABEL = /^(?:hebrew|greek|aramaic|latin|syriac|vulgate|lxx|septuagint)$/i

/**
 * `aiv-16`. Works outside the biblical canon that prose cites by chapter and
 * verse.
 *
 * The insight prose of the 2026-11-18 warm cites Second Temple and rabbinic
 * literature as historical background: "2 Baruch 21:23", "2 Macc 9:9",
 * "4 Ezra 7:77", "Avot 3:5". These are real citations of real books, and the
 * oracle holds only the biblical canon, so the verifier cannot check them. The
 * `bookUnknown` branch treated every such citation as a false one and
 * contradicted eight rows of correct prose.
 *
 * The list is closed and matched against the asserted title, not the nearest
 * canonical book: a genuine typo ("Isiah") still resolves through
 * `nearBookName` and is still contradicted. Nothing here is a book the
 * occurrence tables carry, and a numbered form ("4 Ezra") is listed separately
 * from the canonical book that shares its name ("Ezra").
 */
const EXTRA_CANONICAL_WORKS = new Set([
  '1 macc',
  '2 macc',
  '3 macc',
  '4 macc',
  '1 maccabees',
  '2 maccabees',
  '3 maccabees',
  '4 maccabees',
  '1 esdras',
  '2 esdras',
  '2 baruch',
  '3 baruch',
  '4 ezra',
  '1 enoch',
  '2 enoch',
  '3 enoch',
  'jubilees',
  'avot',
  'pirkei avot',
  'mishnah',
  'talmud',
  'bavli',
  'tosefta',
  'midrash',
  'sirach',
  'ecclesiasticus',
  '1 clement',
  '2 clement',
  'didache',
  'barnabas',
  'shepherd of hermas',
  'psalms of solomon',
  'assumption of moses',
])

/** Does the prose cite a work the canon index cannot hold? */
export function isExtraCanonicalWork(assertedBook: string | undefined): boolean {
  if (!assertedBook) return false
  const normalized = assertedBook
    .replace(/\./g, '')
    .replace(/[’']s$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
  return EXTRA_CANONICAL_WORKS.has(normalized)
}

/**
 * A book-shaped phrase followed by chapter:verse. The phrase may be up to three
 * capitalised words to admit "Song of Songs"; the leading words are trimmed
 * until a real book is found, so "See Isaiah 53:5" resolves to Isaiah.
 */
const CITATION_PATTERN =
  /((?:[1-3]\s*)?[A-Z][A-Za-z]+(?:\s+(?:of\s+)?[A-Z][A-Za-z]+){0,2})\s+(\d{1,3}):(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g

function levenshtein(a: string, b: string): number {
  const rows = a.length + 1
  const cols = b.length + 1
  const grid: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0))
  for (let i = 0; i < rows; i += 1) grid[i][0] = i
  for (let j = 0; j < cols; j += 1) grid[0][j] = j
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      grid[i][j] = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1, grid[i - 1][j - 1] + cost)
    }
  }
  return grid[rows - 1][cols - 1]
}

function nearBookName(candidate: string): string | null {
  const text = candidate.trim().toLowerCase()
  if (text.length < 4) return null
  let best: { name: string; distance: number } | null = null
  for (const name of CANONICAL_BOOKS) {
    if (Math.abs(name.length - text.length) > 2) continue
    const distance = levenshtein(text, name.toLowerCase())
    if (distance <= 2 && (!best || distance < best.distance)) best = { name, distance }
  }
  return best?.name ?? null
}

/**
 * Citations named in a prose field, in order. Resolution is deliberately
 * conservative: an unknown book name is dropped unless it is a near miss,
 * because "Session 2:4" must never become a fabricated-citation failure.
 */
export function extractCitations(text: string): CitationSpan[] {
  const out: CitationSpan[] = []
  for (const match of text.matchAll(CITATION_PATTERN)) {
    const full = match[0]
    const phrase = match[1]
    const chapter = Number(match[2])
    const verse = Number(match[3])
    const endVerse = match[4] ? Number(match[4]) : undefined
    if (!Number.isInteger(chapter) || !Number.isInteger(verse)) continue
    if (chapter < 1 || verse < 1) continue
    const phraseStart = match.index ?? 0
    const words = phrase.split(/\s+/)
    // `aiv-9`: a book number outside the citation phrase. The pattern admits
    // 1–3 before a book, so "4 Ezra 7:77" matches only "Ezra 7:77" and "Ezra 7"
    // really does end at verse 28 — the verifier then contradicted a verse the
    // model never cited. A numeral immediately before the phrase makes the
    // citation a book that is not in the canon, and the assertion has to keep
    // the numeral.
    const before = text.slice(Math.max(0, phraseStart - 4), phraseStart)
    const leadingNumber = before.match(/(?:^|[^\p{L}\p{N}])([1-4])\s*$/u)?.[1]
    let resolved: { book: string; consumed: string } | null = null
    // Trim leading words: "See Isaiah" -> "Isaiah"; "Song of Songs" stays whole.
    for (let drop = 0; drop < words.length; drop += 1) {
      const candidate = words.slice(drop).join(' ')
      const canonical = canonicalBook(candidate)
      if (CANONICAL_BOOKS.has(canonical)) {
        // A dropped prefix that is a book number ("2" in "2 Macc") or a number
        // outside the match ("4" before "Ezra") means the numbered book is the
        // asserted one, and it is not in this canon.
        const droppedNumber = drop > 0 && /^(?:[1-4]|1st|2nd|3rd|4th)$/.test(words[drop - 1] ?? '')
        if (leadingNumber || droppedNumber) break
        resolved = { book: canonical, consumed: candidate }
        break
      }
    }
    if (!resolved) {
      // A language label is a tradition, not a book (see `LANGUAGE_LABEL`).
      const assertedWord = words[words.length - 1] ?? ''
      if (LANGUAGE_LABEL.test(assertedWord) && !CANONICAL_BOOKS.has(canonicalBook(assertedWord))) continue
      const near = nearBookName(words[words.length - 1])
      if (!near) continue
      const raw = full
      // Keep a book number the citation wrote, whether the pattern carried it
      // ("2 Macc") or it sat immediately before the match ("4 Ezra"); drop the
      // prose word that led the phrase ("See Isiah" asserts "Isiah").
      const leadingWord = words.length > 1 && /^(?:[1-4]|1st|2nd|3rd|4th)$/.test(words[0] ?? '') ? words[0] : null
      out.push({
        raw,
        start: phraseStart,
        end: phraseStart + full.length,
        book: near,
        assertedBook: [leadingNumber ?? leadingWord, words[words.length - 1]].filter(Boolean).join(' '),
        chapter,
        verse,
        ...(endVerse ? { endVerse } : {}),
        knownBook: false,
        nearBook: near,
      })
      continue
    }
    const offset = phraseStart + (phrase.length - resolved.consumed.length)
    out.push({
      raw: full,
      start: offset,
      end: phraseStart + full.length,
      book: resolved.book,
      assertedBook: resolved.consumed,
      chapter,
      verse,
      ...(endVerse ? { endVerse } : {}),
      knownBook: true,
    })
  }
  return out
}

const WORD_ORDINALS: Record<string, string> = {
  '1st': '1',
  '2nd': '2',
  '3rd': '3',
  first: '1',
  second: '2',
  third: '3',
}

/** "1 Corinthians" / "I Corinthians" / "First Corinthians" -> a canonical book. */
export function resolveSpokenBook(name: string): string | null {
  const trimmed = name.trim().replace(/\./g, '')
  const ordinal = trimmed.match(/^(1st|2nd|3rd|first|second|third)\s+(.+)$/i)
  const candidate = ordinal
    ? `${WORD_ORDINALS[ordinal[1].toLowerCase()]} ${ordinal[2]}`
    : trimmed
  const canonical = canonicalBook(candidate)
  return CANONICAL_BOOKS.has(canonical) ? canonical : null
}
