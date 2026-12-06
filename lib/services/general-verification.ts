/**
 * The server-side check on a general-mode reply.
 *
 * The prompt forbids inventing references and quotations, but a prompt is not
 * a guarantee. After generation this module extracts every scriptural
 * reference and every quoted phrase the reply asserts, and asks one question
 * of each: was this in what the turn actually retrieved? A reference is
 * `retrieved` when a passage (whole chapter or verse) was read, `linked` when
 * it is a cross-reference lead that was returned without text, and
 * `not_retrieved` otherwise. A quotation is `matched` when its words appear in
 * retrieved text, `reader` when they quote the reader's own question, and
 * `unmatched` otherwise.
 *
 * The result is a structured annotation, never a silent deletion: the reply is
 * stored as written, with the unverified claims named beside it. A claim the
 * caps kept from examination is counted, not silently dropped, because
 * `verified` must mean everything asserted was examined and clean. That is the
 * repository's preference and it keeps the evidence for the next reader, who
 * can see exactly which sentence the check could not stand behind.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import type { GeneralEvidence } from '@/lib/services/general-tools'
import { normaliseReference, verseKeys } from '@/lib/services/general-tools'

export interface VerifiedReference {
  reference: string
  status: 'retrieved' | 'linked' | 'not_retrieved'
}

export interface VerifiedQuotation {
  text: string
  status: 'matched' | 'reader' | 'unmatched'
}

export interface GeneralVerification {
  status: 'verified' | 'partial'
  references: VerifiedReference[]
  quotations: VerifiedQuotation[]
  unverified: Array<{ kind: 'reference' | 'quotation'; text: string }>
  checked: { references: number; quotations: number }
  /**
   * Claims the caps kept the verifier from examining. `verified` means every
   * extracted claim was examined and clean, not that the first ones were:
   * a non-zero count forces `partial`, so a reply cannot buy `verified` by
   * asserting more than the caps read.
   */
  unchecked: { references: number; quotations: number }
}

interface EvidenceIndex {
  texts: string[]
  verses: Set<string>
  chapters: Set<string>
  links: Set<string>
  /** Lowercased citations the evidence named, so a read work is not flagged. */
  names: Set<string>
}

/**
 * The one folding rule a quotation match uses: lowercase, compatibility
 * normalisation, tags and footnote markers removed, punctuation and whitespace
 * stripped. Exported because the historical-timeline verifier asks the same
 * question of a different corpus (`historical_texts`); it is the same rule, not
 * a second one.
 */
export function normaliseProse(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    // A chapter read carries `[6]` verse markers and may carry footnote
    // markers; neither is part of the words, and leaving them in splits a
    // quotation that spans two verses.
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[\d+\]/g, ' ')
    .replace(/\[[a-z]\]/gi, ' ')
    .replace(/[^a-z0-9]+/g, '')
}

/**
 * The packet's passage text prefixes every line with its own citation
 * ("John 3:14 And as Moses…"), and a whole-verse passage opens with it too.
 * The address is not a word of the verse: leaving it in the haystack makes a
 * quotation that legitimately spans two consecutive verses ("… lifted up,
 * that whoever believes …") fail to match, because "John 3:15" sits where the
 * punctuation was. Only a line-leading citation is removed, so a reference the
 * reply itself writes inside a sentence is untouched.
 */
const LINE_LEADING_CITATION =
  /(?:^|\n)\s*(?:\d\s+)?[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)*\s+\d{1,3}:\d{1,3}(?:\s*[-–—]\s*\d{1,3})?\s+/g

function normalisePassage(value: string): string {
  return normaliseProse(value.replace(LINE_LEADING_CITATION, '\n'))
}

function indexEvidence(evidence: readonly GeneralEvidence[]): EvidenceIndex {
  const index: EvidenceIndex = {
    texts: [],
    verses: new Set(),
    chapters: new Set(),
    links: new Set(),
    names: new Set(),
  }
  for (const item of evidence) {
    if (item.text) index.texts.push(normalisePassage(item.text))
    if (item.reference) index.names.add(normaliseProse(item.reference))
    for (const reference of item.verses ?? []) index.verses.add(reference)
    for (const chapter of item.chapters ?? []) index.chapters.add(chapter)
    for (const link of item.links ?? []) {
      const parsed = normaliseReference(link)
      if (!parsed) continue
      if (parsed.verse === null) index.links.add(`${parsed.book} ${parsed.chapter}`)
      else for (const key of verseKeys(parsed)) index.links.add(key)
    }
  }
  return index
}

// Full book names are the shape the prompt asks for. Abbreviations are
// accepted only with a chapter and verse, so a stray "Ex" in prose cannot
// become a reference.
const FULL_FORMS = [...new Set([...BIBLE_BOOKS.map((book) => book.name), 'Psalm', 'Song of Songs'])]
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'))

const ABBREVIATIONS: Record<string, string> = {
  gen: 'Genesis',
  ex: 'Exodus',
  exod: 'Exodus',
  lev: 'Leviticus',
  num: 'Numbers',
  deut: 'Deuteronomy',
  josh: 'Joshua',
  judg: 'Judges',
  ps: 'Psalms',
  psa: 'Psalms',
  prov: 'Proverbs',
  eccl: 'Ecclesiastes',
  song: 'Song of Songs',
  isa: 'Isaiah',
  jer: 'Jeremiah',
  lam: 'Lamentations',
  ezek: 'Ezekiel',
  dan: 'Daniel',
  hos: 'Hosea',
  obad: 'Obadiah',
  jonah: 'Jonah',
  mic: 'Micah',
  nah: 'Nahum',
  hab: 'Habakkuk',
  zeph: 'Zephaniah',
  hag: 'Haggai',
  zech: 'Zechariah',
  mal: 'Malachi',
  matt: 'Matthew',
  mt: 'Matthew',
  mark: 'Mark',
  mk: 'Mark',
  luke: 'Luke',
  lk: 'Luke',
  jn: 'John',
  jhn: 'John',
  acts: 'Acts',
  rom: 'Romans',
  '1 cor': '1 Corinthians',
  '2 cor': '2 Corinthians',
  gal: 'Galatians',
  eph: 'Ephesians',
  phil: 'Philippians',
  col: 'Colossians',
  '1 thess': '1 Thessalonians',
  '2 thess': '2 Thessalonians',
  '1 tim': '1 Timothy',
  '2 tim': '2 Timothy',
  titus: 'Titus',
  phlm: 'Philemon',
  heb: 'Hebrews',
  jas: 'James',
  '1 pet': '1 Peter',
  '2 pet': '2 Peter',
  '1 john': '1 John',
  '2 john': '2 John',
  '3 john': '3 John',
  jude: 'Jude',
  rev: 'Revelation',
  '1 sam': '1 Samuel',
  '2 sam': '2 Samuel',
  '1 kgs': '1 Kings',
  '2 kgs': '2 Kings',
  '1 chr': '1 Chronicles',
  '2 chr': '2 Chronicles',
}

const ABBREVIATION_FORMS = Object.keys(ABBREVIATIONS)
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/ /g, '\\s+'))

const FULL_REFERENCE = new RegExp(
  `\\b(${FULL_FORMS.join('|')})\\s+(\\d{1,3})(?::(\\d{1,3})(?:\\s*[-–—]\\s*(\\d{1,3}))?)?\\b`,
  'gi',
)
const ABBREVIATED_REFERENCE = new RegExp(
  `\\b(${ABBREVIATION_FORMS.join('|')})\\s+(\\d{1,3}):(\\d{1,3})(?:\\s*[-–—]\\s*(\\d{1,3}))?\\b`,
  'gi',
)

/**
 * A `Name chapter:verse` claim naming something the corpus does not resolve.
 *
 * `FULL_REFERENCE` and `ABBREVIATED_REFERENCE` both require a book the corpus
 * holds, so a reply citing a text outside it was not extracted at all and was
 * certified against the rest of its evidence. Measured 2026-12-06: "As Nephi
 * 3:14 says, the Word became flesh (John 1:14, ESV)" returned `verified` with
 * one checked reference and no unverified claims — as did "Hezekiah 4:9",
 * "Melchizedek 12:1" and "Gospel of Thomas 12:3". A green badge on a book that
 * does not exist is the failure this verifier exists to prevent, so the shape
 * is caught rather than assumed absent.
 *
 * The direction is the safe one. An unknown name becomes `not_retrieved` —
 * "could not be traced" — never a match, and it is never deleted from the
 * reply. A false positive costs a reader a caution line; a false negative
 * certifies an invention. Two guards keep it from crying wolf: a name the
 * evidence actually carried is not flagged (a patristic citation the turn read
 * is not an invention), and `NON_BOOK_HEADS` keeps document furniture out.
 */
const UNKNOWN_REFERENCE = new RegExp(
  String.raw`(?<![A-Za-z0-9’'’])(` +
    // An expanded canonical title: "the Gospel of John", "the Book of
    // Isaiah", "the Acts of the Apostles", "the First Epistle to the
    // Corinthians". These name a book the corpus holds, so they must resolve
    // rather than be reported as inventions — a faithful reply that spells a
    // title out is not a false claim.
    String.raw`(?:[Tt]he\s+)?(?:(?:[Ff]irst|[Ss]econd|[Tt]hird|1st|2nd|3rd|[123]|III|II|I)\s+)?` +
    String.raw`(?:[Gg]ospel|[Bb]ook|[Ll]etter|[Ee]pistle|[Aa]cts)\b(?:\s+(?:[Aa]ccording\s+[Tt]o|[Oo]f|[Tt]o))?(?:\s+[Tt]he)?\s+(?:[A-Z][A-Za-z’'’-]+\s*){1,3}` +
    String.raw`|` +
    // A bare name, with an ordinal so "1 John 4:8" is 1 John and not the
    // Gospel of John. Optionally joined through `of`/`the`, so "Gospel of
    // Thomas" is one name. Not a greedy run of capitals: "As Nephi 3:14" must
    // yield "Nephi", not "As Nephi".
    String.raw`(?:(?:[123]|III|II|I)\s+)?[A-Z][A-Za-z’'’-]+(?:\s+(?:of|the)\s+[A-Z][A-Za-z’'’-]+)?` +
    String.raw`)\s+(\d{1,3}):(\d{1,3})(?![0-9A-Za-z])`,
  'g',
)

const ORDINAL_VALUES: Record<string, string> = {
  first: '1', '1st': '1', i: '1', '1': '1',
  second: '2', '2nd': '2', ii: '2', '2': '2',
  third: '3', '3rd': '3', iii: '3', '3': '3',
}

/**
 * The book an expanded canonical title names, or null.
 *
 * "the Gospel of John" is John, so a claim written that way is the same claim
 * as the bare form and must be checked under the canonical reference. Without
 * this, "the Gospel of John 3:16" was reported as an untraceable citation even
 * when John 3:16 had been read — a caution line on a faithful reply, which is
 * the one failure this detector must not have.
 */
function bookFromTitle(name: string): string | null {
  // "Acts of the Apostles" is the one expanded title whose remainder does not
  // name the book, so it is resolved before the framework strips.
  if (/^(?:the\s+)?acts\s+of\s+(?:the\s+)?apostles$/i.test(name.trim())) return 'Acts'

  let rest = name.trim()
  for (let pass = 0; pass < 3; pass += 1) {
    const before = rest
    // "the First Epistle to the Corinthians" is 1 Corinthians, so the ordinal
    // is kept and re-attached rather than dropped.
    const ordinal = rest.match(
      /^(?:the\s+)?(first|second|third|1st|2nd|3rd|i{1,3}|[123])\s+(?:book|letter|epistle)\s+(?:to|of)\s+(?:the\s+)?/i,
    )
    if (ordinal) {
      const value = ORDINAL_VALUES[(ordinal[1] ?? '').toLowerCase()] ?? ''
      rest = `${value} ${rest.slice(ordinal[0].length)}`.trim()
    } else {
      rest = rest
        .replace(/^the\s+/i, '')
        .replace(/^gospel\s+(?:according\s+to|of)\s+/i, '')
        .replace(/^acts\s+of\s+/i, '')
        .replace(/^(?:book|letter|epistle)\s+(?:to|of)\s+/i, '')
    }
    if (rest === before) break
  }

  if (!rest) return null
  // A book needs a chapter, and chapter 1 exists in every book, so a probe at
  // 1:1 answers whether the remainder names a book at all.
  return normaliseReference(`${rest} 1:1`)?.book ?? null
}

/** Words that precede `chapter:verse` in ordinary prose and name no book. */
const NON_BOOK_HEADS = new Set([
  'table', 'section', 'figure', 'chapter', 'verse', 'page', 'step', 'line',
  'rule', 'part', 'model', 'version', 'exhibit', 'appendix', 'column', 'row',
  'note', 'item', 'article', 'form', 'chart', 'diagram', 'box', 'panel',
  'clause', 'paragraph', 'question', 'answer', 'point', 'scene', 'volume',
  'movement', 'stanza', 'slide', 'video', 'act', 'the', 'a', 'an', 'this',
  'that', 'these', 'those', 'it', 'we', 'you', 'they', 'he', 'she', 'i',
  'see', 'read', 'compare', 'consider', 'notice', 'both', 'each', 'every',
  'all', 'some', 'many', 'most', 'first', 'second', 'third', 'next', 'last',
  'also', 'then', 'thus', 'here', 'there', 'now', 'today', 'and', 'but', 'or',
  'so', 'in', 'on', 'at', 'by', 'for', 'from', 'with', 'as', 'if', 'when',
  'while', 'after', 'before', 'yes', 'no', 'not', 'only', 'even', 'just',
  // A language labels a textual tradition, not a book: "Hebrew 7:1 is English
  // 6:13" is a statement about versification, and `Hebrews` (a real book) is
  // never dropped because the bare branch resolves it first. The same rule is
  // already load-bearing in `lib/verification/references.ts` (`LANGUAGE_LABEL`),
  // which measured that reading "Hebrew 60:7" as a misspelling of Hebrews
  // contradicted a correct note.
  'hebrew', 'greek', 'aramaic', 'latin', 'syriac', 'vulgate', 'lxx',
  'septuagint', 'english', 'kjv', 'esv', 'niv', 'nasb', 'web',
])

/** True when `name` is shaped like a book rather than a word before a number. */
function looksLikeBookName(name: string): boolean {
  const trimmed = name.trim()
  if (!/[a-z]/.test(trimmed)) return false // an acronym or a roman numeral
  // A leading article is article, not the name: "the Gospel of Thomas" is
  // judged on "Gospel", not on "the".
  const head = trimmed.replace(/^the\s+/i, '').split(/\s+/)[0].toLowerCase()
  return !NON_BOOK_HEADS.has(head)
}

/**
 * The book named by the longest resolvable tail of `name`, or null.
 *
 * A phrase can end in a book it cites: "the Septuagint of Genesis 1:1" is a
 * claim about Genesis 1:1, and "Song of Songs" is the book its own name ends
 * with. Probing tails longest-first credits that claim instead of reporting the
 * phrase as an invention, and a name whose every tail fails ("Gospel of
 * Thomas", "Book of Mormon", "Nephi") stays unknown.
 */
function bookFromTail(name: string): string | null {
  const words = name.trim().split(/\s+/)
  for (let start = 0; start < words.length; start += 1) {
    const candidate = words.slice(start).join(' ')
    const book = normaliseReference(`${candidate} 1:1`)?.book
    if (book) return book
  }
  return null
}

interface ExtractedReference {
  raw: string
  reference: string | null
}

// "Read Matthew 18:21–35" recommends a passage; it does not assert that the
// turn drew on it. A recommendation is not a citation, so it is left out of
// the check rather than annotated as unverified.
function isReadingInstruction(text: string, start: number): boolean {
  const before = text.slice(Math.max(0, start - 120), start)
  // "read Matthew 18:21–35" names the next step immediately.
  if (/(?:^|[.!?:;,—–-]\s*)read\s*$/i.test(before)) return true
  // "read the verses just before it — 1 Timothy 6:6–10 — where Paul …" does
  // the same at a distance. A citation cue ("we read", "says") means the
  // reference is being asserted rather than recommended, so that stays.
  return /\b(?:read|open|turn to|look at|sit with)\b[^.!?]{0,90}$/i.test(before) && !CITATION_CUE.test(before)
}

function extractReferences(text: string): ExtractedReference[] {
  const found: ExtractedReference[] = []
  const seen = new Set<string>()
  // Character ranges already credited by a canonical match. A name the corpus
  // holds can span several words ("Song Of Songs 1:18"), and the bare branch
  // would otherwise re-read its last word as a book of its own ("Songs
  // 1:18"), reporting a faithful citation as an invention.
  const credited: Array<{ start: number; end: number }> = []

  const remember = (raw: string, at: number) => {
    if (isReadingInstruction(text, at)) return
    const key = raw.toLowerCase().replace(/\s+/g, ' ').trim()
    if (seen.has(key)) return
    seen.add(key)
    const parsed = normaliseReference(raw)
    found.push({ raw: raw.trim(), reference: parsed?.reference ?? null })
  }

  for (const match of text.matchAll(FULL_REFERENCE)) {
    const book = match[1] ?? ''
    const chapter = match[2] ?? ''
    const verse = match[3]
    const end = match[4]
    const raw = `${book} ${chapter}${verse ? `:${verse}${end ? `-${end}` : ''}` : ''}`
    const at = match.index ?? 0
    credited.push({ start: at, end: at + match[0].length })
    remember(raw, at)
  }

  for (const match of text.matchAll(ABBREVIATED_REFERENCE)) {
    const book = ABBREVIATIONS[(match[1] ?? '').toLowerCase().replace(/\s+/g, ' ')]
    if (!book) continue
    const at = match.index ?? 0
    credited.push({ start: at, end: at + match[0].length })
    remember(`${book} ${match[2]}:${match[3]}${match[4] ? `-${match[4]}` : ''}`, at)
  }

  for (const match of text.matchAll(UNKNOWN_REFERENCE)) {
    const name = (match[1] ?? '').trim()
    const chapter = match[2] ?? ''
    const verse = match[3] ?? ''
    const at = match.index ?? 0
    const end = at + match[0].length

    // Inside a claim the canonical loops already read: not a second claim.
    if (credited.some((span) => span.start <= at && span.end >= end)) continue

    // An expanded title names a book the corpus holds, so the claim is
    // checked under the canonical reference and recorded once. The bare form
    // may already be in `found` from the loop above. A phrase that merely ends
    // in a book ("the Septuagint of Genesis 1:1") resolves the same way.
    const book = bookFromTitle(name) ?? bookFromTail(name)
    if (book) {
      const parsed = normaliseReference(`${book} ${chapter}:${verse}`)
      if (parsed) {
        if (isReadingInstruction(text, at)) continue
        // A roman numeral is not in the book list, so the loop above read
        // "I John 4:8" as the Gospel of John. The ordinal title proves the
        // intended book, so that misread is removed rather than kept as a
        // second claim about the wrong book.
        if (/^(?:III|II|I)\s+/i.test(name)) {
          const bare = parsed.book.replace(/^[123]\s+/, '')
          for (let i = found.length - 1; i >= 0; i -= 1) {
            const other = found[i]
            const misread = other?.reference ? normaliseReference(other.reference) : null
            if (!misread) continue
            if (misread.book !== bare) continue
            if (misread.chapter !== parsed.chapter || misread.verse !== parsed.verse) continue
            found.splice(i, 1)
          }
        }
        if (!found.some((entry) => entry.reference === parsed.reference)) {
          found.push({ raw: `${book} ${chapter}:${verse}`, reference: parsed.reference })
        }
        continue
      }
    }

    if (!looksLikeBookName(name)) continue
    const raw = `${name} ${chapter}:${verse}`
    // A name the corpus resolves is a canonical book or one of its
    // abbreviations; those two loops already recorded it.
    if (normaliseReference(raw)) continue
    remember(raw, at)
  }

  return found
}

// `{0,900}` rather than `{8,900}`: a minimum length makes the engine skip a
// short pair like "guard" and pair its closing quote with the next opening
// quote, swallowing the prose between them. Short pairs are filtered later.
const QUOTE_PATTERNS = [/\u201C([^\u201D]{0,900})\u201D/g, /"([^"]{0,900})"/g]

// A quoted phrase is only a scriptural claim when the reply presents it as
// one: a citation cue in front of it ("says", "wrote", "it is written") or a
// reference just after it. Without this, a suggested prayer or a phrase the
// writer puts in quotes ("I hand this to you, Lord") reads as an invented
// verse and the annotation cries wolf.
const CITATION_CUE =
  /\b(?:says|said|wrote|written|we read|declares?|testifies|scripture|verse|passage|word of god)\b/i
// A prayer the reply suggests, or a phrase it is about to paraphrase, is not
// a quotation of Scripture even when a reference sits nearby.
const NON_CITATION_CUE =
  /\b(?:pray|prayer|something like|for example|in other words|say(?:ing)? to (?:god|him|her|them))\b/i

/**
 * A nearby reference licenses a quotation only when it asserts a source. A
 * reference inside a reading instruction — "read Romans 8 slowly this week" —
 * recommends the passage; it does not claim the quoted words came from it, and
 * `extractReferences` already refuses to treat it as a citation of the
 * reference itself. Applying the same rule here is one convention, not a
 * second one: without it, a reply that ends "read John 14–16 slowly" made every
 * rhetorical phrase in its last paragraph look like a claim about John.
 */
function citesReference(text: string, from: number, to: number): boolean {
  const start = Math.max(0, from)
  const window = text.slice(start, to)
  for (const pattern of [FULL_REFERENCE, ABBREVIATED_REFERENCE]) {
    const scanner = new RegExp(pattern.source, 'gi')
    for (const match of window.matchAll(scanner)) {
      if (!isReadingInstruction(text, start + (match.index ?? 0))) return true
    }
  }
  return false
}

function looksLikeCitation(text: string, start: number, end: number): boolean {
  const before = text.slice(Math.max(0, start - 90), start)
  // "It does not say 'try harder'" quotes a phrase in order to reject it;
  // that is not an assertion of Scripture.
  if (NON_CITATION_CUE.test(before.slice(-60)) || /\bnot\s*$/i.test(before.slice(-20))) return false
  return (
    CITATION_CUE.test(before) ||
    // "from 1 Timothy 6:10: '...'" names the source before the quotation, and
    // a reply that introduces a quote with a reference is asserting Scripture
    // just as plainly as one that writes "Paul says".
    citesReference(text, start - 90, start) ||
    citesReference(text, end, end + 70)
  )
}

function extractQuotations(text: string): Array<{ text: string; start: number; end: number }> {
  const quotes: Array<{ text: string; start: number; end: number }> = []
  const seen = new Set<string>()
  for (const pattern of QUOTE_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const quote = (match[1] ?? '').replace(/\s+/g, ' ').trim()
      if (!quote || seen.has(quote)) continue
      seen.add(quote)
      const start = match.index ?? 0
      quotes.push({ text: quote, start, end: start + (match[0]?.length ?? quote.length) })
    }
  }
  return quotes
}

function referenceStatus(parsed: NonNullable<ReturnType<typeof normaliseReference>>, index: EvidenceIndex): VerifiedReference['status'] {
  const chapterKey = `${parsed.book} ${parsed.chapter}`
  const keys = verseKeys(parsed)

  if (keys.length > 0) {
    if (keys.every((key) => index.chapters.has(chapterKey) || index.verses.has(key))) {
      return 'retrieved'
    }
    if (keys.every((key) => index.links.has(key) || index.links.has(chapterKey))) {
      return 'linked'
    }
    return 'not_retrieved'
  }

  if (
    index.chapters.has(chapterKey) ||
    [...index.verses].some((key) => key.startsWith(`${chapterKey}:`))
  ) {
    return 'retrieved'
  }
  if (
    index.links.has(chapterKey) ||
    [...index.links].some((key) => key.startsWith(`${chapterKey}:`))
  ) {
    return 'linked'
  }
  return 'not_retrieved'
}

// A cost bound, not a truncation policy. Extraction always runs over the whole
// reply; a claim beyond these caps is counted in `unchecked` and makes the turn
// `partial`. Raising the numbers would only move the silent hole.
const REFERENCE_CAP = 24
const QUOTATION_CAP = 16

/**
 * True when the work a `Name chapter:verse` claim names was read this turn.
 *
 * A patristic citation ("Confessions 3:14") is not a canonical book, so it does
 * not resolve; but if the turn retrieved that work, calling it an invention
 * would be false. Its coordinates cannot be checked against a Scripture index,
 * so the claim is `linked` rather than `retrieved`: something read backs it,
 * and the exact verse split is not verified.
 */
function workWasRead(raw: string, index: EvidenceIndex): boolean {
  const name = normaliseProse(raw.replace(/\s+\d{1,3}:\d{1,3}[\s\S]*$/, ''))
  if (!name) return false
  for (const known of index.names) if (known.includes(name)) return true
  return index.texts.some((text) => text.includes(name))
}

/**
 * Verify one reply against the evidence the turn retrieved. `question` is
 * allowed as a quotation source because a reply may quote the reader back to
 * them; that is not a scriptural claim and must not be flagged.
 */
export function verifyGeneralAnswer(
  answer: string,
  evidence: readonly GeneralEvidence[],
  question = '',
): GeneralVerification {
  const index = indexEvidence(evidence)
  const questionText = normaliseProse(question)

  const extractedReferences = extractReferences(answer)
  const examinedReferences = extractedReferences.slice(0, REFERENCE_CAP)

  const references: VerifiedReference[] = []
  const unverified: GeneralVerification['unverified'] = []

  for (const extracted of examinedReferences) {
    if (!extracted.reference) {
      // The corpus does not resolve the name. It is either an invention or a
      // work the turn really read but cannot index by verse; the evidence
      // answers which, and an unbacked one is named rather than certified.
      const linked = workWasRead(extracted.raw, index)
      references.push({ reference: extracted.raw, status: linked ? 'linked' : 'not_retrieved' })
      if (!linked) unverified.push({ kind: 'reference', text: extracted.raw })
      continue
    }
    const parsed = normaliseReference(extracted.reference)
    const status = parsed ? referenceStatus(parsed, index) : 'not_retrieved'
    references.push({ reference: extracted.reference, status })
    if (status === 'not_retrieved') {
      unverified.push({ kind: 'reference', text: extracted.reference })
    }
  }

  const quotations: VerifiedQuotation[] = []
  // Filter before the cap: a phrase the reply does not present as Scripture is
  // not a claim, so it must neither consume a cap slot nor count as unexamined.
  const citedQuotations = extractQuotations(answer).filter((quote) =>
    looksLikeCitation(answer, quote.start, quote.end),
  )
  const examinedQuotations = citedQuotations.slice(0, QUOTATION_CAP)
  for (const quote of examinedQuotations) {
    // An ellipsis marks omitted words, not a different quotation: each side
    // must be found in the retrieved text, so "a... b" is checked as two
    // phrases rather than as one impossible concatenation.
    const needles = quote.text
      .split(/\.{3,}|\u2026/)
      .map((segment) => normaliseProse(segment))
      .filter((segment) => segment.length >= 12)
    if (needles.length === 0) continue
    const needle = normaliseProse(quote.text)
    if (needles.every((segment) => index.texts.some((text) => text.includes(segment)))) {
      quotations.push({ text: quote.text, status: 'matched' })
    } else if (questionText && questionText.includes(needle)) {
      quotations.push({ text: quote.text, status: 'reader' })
    } else {
      quotations.push({ text: quote.text, status: 'unmatched' })
      unverified.push({ kind: 'quotation', text: quote.text })
    }
  }

  const unchecked = {
    references: extractedReferences.length - examinedReferences.length,
    quotations: citedQuotations.length - examinedQuotations.length,
  }

  return {
    status:
      unverified.length === 0 && unchecked.references === 0 && unchecked.quotations === 0
        ? 'verified'
        : 'partial',
    references,
    quotations,
    unverified,
    checked: { references: references.length, quotations: quotations.length },
    unchecked,
  }
}
