/**
 * The bare book-name index: the book titles a reader can use as a whole
 * subject, and the honest answer when they do.
 *
 * Why this exists. `loadTopicPassage` searches the words a question prints, and
 * a book name is usually an ordinary English word as well. `Tell me about Acts`
 * planned `["acts"]` and answered with Numbers 15:30 ("the stranger who acts
 * presumptuously"), Exodus 21:14 and six more verses from other books — a
 * packet of eight different books that never reaches Acts. The same happened
 * for `romans` ("Roman citizens" in Acts), `numbers`, `kings`, `judges`,
 * `proverbs`, `psalms` and `lamentations`. `Tell me about Genesis` worked only
 * by accident: `genesis` prints in none of the stored AIV rows, so the lexical
 * plan found nothing and the chapter-pointer note fired.
 *
 * The fix is a curated list, not a rule, because a bare book name is not one
 * kind of thing:
 *
 * - **An ordinary word as well as a book.** `acts`, `romans`, `numbers`,
 *   `judges`, `proverbs`, `psalms`, `lamentations`, `exodus`, `revelation`,
 *   `song` (of Songs). A bare mention can only sensibly mean the book, so the
 *   lexical reading is an accident of spelling. These are the entries below.
 * - **A word the corpus never prints.** `genesis`, `leviticus`,
 *   `deuteronomy`, `ecclesiastes`. There is no lexical reading at all, so the
 *   name is unambiguous for the same reason.
 * - **A person's name.** `John`, `Mark`, `Luke`, `Matthew`, `James`, `Peter`,
 *   `Timothy`, `Titus`, `Jude`, `Ruth`, `Esther`, `Daniel` and the prophets.
 *   `Tell me about John` genuinely may mean the man, and the lexical packet it
 *   returns today is a defensible reading rather than a wrong one, so none of
 *   these is curated.
 * - **A people-group title.** `Galatians`, `Ephesians`, `Philippians`,
 *   `Colossians`, `Corinthians`, `Thessalonians`. The letter is named for the
 *   people it addresses, so `Tell me about the Galatians` is a real question
 *   about people. They are not curated, and a bare `Tell me about Galatians`
 *   keeps the lexical packet it has today. `Romans` is the one people-group
 *   title that is curated: its six standalone rows are the adjective ("Roman
 *   citizens", Acts 25:16), not the letter's addressees, and a bare `Romans`
 *   in a Bible app is the letter.
 *
 * The gate that uses this list lives beside the selector it reuses
 * (`bareBookSubject` in `study-context.ts`), because the question "is the book
 * name the whole subject?" is asked with the same terms that build the query.
 * That gate also refuses a **concept** frame (`psalms for when I am sad`,
 * `what numbers mean in Scripture`), where the title is the word the reader
 * used rather than the subject: the list below is a curatorial judgement and
 * cannot decide that, so no entry is added or removed for it.
 * This module is only the curatorial judgement, the chapter count that chooses
 * the sentence, and the sentence.
 *
 * The cohort was measured, not assumed. Every entry below was checked against
 * `mentionedBooks` first — a name that detector cannot resolve is not a
 * candidate at all, which is why `Kings` is the one entry that carries its own
 * two books — and then counted in the stored AIV corpus
 * (`cached_translations`: `ui_language = 'en'`, `translation_style =
 * 'theological'`, `generation_mode = 'auto'`, Postgres `\m…\M` word
 * boundaries) on 2026-12-07:
 *
 * | book | standalone rows |
 * | --- | ---: |
 * | Acts | 72 |
 * | Romans | 6 |
 * | Hebrews | 20 |
 * | Numbers | 10 |
 * | Judges | 66 |
 * | Proverbs | 7 |
 * | Psalms | 7 |
 * | Lamentations | 2 |
 * | Exodus | 2 |
 * | Revelation | 16 |
 * | Song of Songs | 67 (`song`) |
 * | Leviticus | 0 |
 * | Deuteronomy | 0 |
 * | Genesis | 0 |
 * | Job | 53 |
 * | Ecclesiastes | 0 |
 *
 * `Job` is the one entry whose behaviour does not change: `job` is three
 * letters and the selector drops it, so the packet already returns no passage
 * and the chapter note already fires. It is listed so the behaviour is stated
 * rather than accidental, and the note it produces is byte-identical.
 * `Ecclesiastes` is the one entry outside the brief's minimum list, added
 * because it is the same class (a title with no other English sense, which
 * prints in no stored row) and because its 12 chapters fall under the
 * wide-book arm's `> 16` predicate, so today it reaches the false
 * AIV-unavailable note rather than the chapter pointer.
 *
 * What is deliberately not fixed here is recorded in
 * `docs/audits/2026-12-07-bare-book-and-event-names.md`: the numbered books
 * (`2 John`, `1 Corinthians`) are unambiguous for a different reason (the
 * numeral); `Kings` is a collection of two books, so its sentence asks for a
 * book as well as a chapter; the people-group titles above; a bare `Song` does
 * not resolve to the book and is not curated; and `the acts of the apostles`
 * still falls through because `apostles` is a second subject the gate cannot
 * tell from a second topic.
 */
export interface BareBookEntry {
  /** Stable id, used by the tests and the verification script. */
  id: string
  /** The title as the reader writes it and as the note prints it. */
  book: string
  /**
   * The canonical book names this title names. `Kings` names two, because the
   * corpus's canon holds `1 Kings` and `2 Kings` and the detector cannot
   * resolve the collective title to either.
   */
  books: readonly string[]
  /**
   * Chapter count of the longest book the title names. It only chooses the
   * sentence's shape (`is long` above 16 chapters, `is a whole book` at or
   * below), never a retrieval bound.
   */
  chapters: number
  /**
   * Row count of the standalone word in the stored AIV corpus, measured
   * 2026-12-07. It is evidence for the judgement, not a display string: a
   * higher count is the reason the lexical packet went somewhere else.
   */
  standalone: number
  /**
   * Whole-title reader shapes. Each is tested against the question as written,
   * so a longer spelling wins over a shorter one and `songs` never matches
   * `song`.
   */
  cues: readonly RegExp[]
  /**
   * Every content word the title is made of. The subject gate needs these to
   * answer "does anything else in the question name a subject?"; they are
   * never used to find the book.
   */
  words: readonly string[]
  /** Why a bare mention can only sensibly mean the book. */
  rationale: string
  /**
   * The sentence for a title that is more than one book. Absent for every
   * single-book title, which uses the shared chapter-pointer wording.
   */
  pointer?: string
}

export const BARE_BOOK_ENTRIES: readonly BareBookEntry[] = [
  {
    id: 'acts',
    book: 'Acts',
    books: ['Acts'],
    chapters: 28,
    standalone: 72,
    cues: [/\bacts\b/i],
    words: ['acts'],
    rationale: '`acts` is a verb and a plural noun ("the stranger who acts"); the book is the only reading of a bare mention.',
  },
  {
    id: 'romans',
    book: 'Romans',
    books: ['Romans'],
    chapters: 16,
    standalone: 6,
    cues: [/\bromans\b/i],
    words: ['romans'],
    rationale: '`romans` is the plural noun for Roman citizens; the book is the only reading of a bare mention.',
  },
  {
    id: 'hebrews',
    book: 'Hebrews',
    books: ['Hebrews'],
    chapters: 13,
    standalone: 20,
    cues: [/\bhebrews\b/i],
    words: ['hebrews'],
    rationale: '`hebrews` is the plural noun for the Hebrew people; the book is the only reading of a bare mention.',
  },
  {
    id: 'numbers',
    book: 'Numbers',
    books: ['Numbers'],
    chapters: 36,
    standalone: 10,
    cues: [/\bnumbers\b/i],
    words: ['numbers'],
    rationale: '`numbers` is an ordinary plural noun; the book is the only reading of a bare mention.',
  },
  {
    id: 'kings',
    book: 'Kings',
    books: ['1 Kings', '2 Kings'],
    chapters: 25,
    standalone: 304,
    cues: [/\bkings\b/i],
    words: ['kings'],
    rationale: '`kings` is an ordinary plural noun, and the only book reading is the two books of Kings; the detector cannot resolve the collective title, so the entry names both books.',
    pointer: 'Kings is two books; name a book and a chapter and this question can be answered from that chapter.',
  },
  {
    id: 'judges',
    book: 'Judges',
    books: ['Judges'],
    chapters: 21,
    standalone: 66,
    cues: [/\bjudges\b/i],
    words: ['judges'],
    rationale: '`judges` is an ordinary plural noun and a verb form; the book is the only reading of a bare mention.',
  },
  {
    id: 'proverbs',
    book: 'Proverbs',
    books: ['Proverbs'],
    chapters: 31,
    standalone: 7,
    cues: [/\bproverbs\b/i],
    words: ['proverbs'],
    rationale: '`proverbs` is an ordinary plural noun; the book is the only reading of a bare mention.',
  },
  {
    id: 'psalms',
    book: 'Psalms',
    books: ['Psalms'],
    chapters: 150,
    standalone: 7,
    cues: [/\bpsalms\b/i],
    words: ['psalms'],
    rationale: '`psalms` is an ordinary plural noun; the psalter is the only reading of a bare mention.',
  },
  {
    id: 'lamentations',
    book: 'Lamentations',
    books: ['Lamentations'],
    chapters: 5,
    standalone: 2,
    cues: [/\blamentations\b/i],
    words: ['lamentations'],
    rationale: '`lamentations` is the plural noun for laments; the book is the only reading of a bare mention.',
  },
  {
    id: 'exodus',
    book: 'Exodus',
    books: ['Exodus'],
    chapters: 40,
    standalone: 2,
    cues: [/\bexodus\b/i],
    words: ['exodus'],
    rationale: '`exodus` is the noun for a departure; in this corpus it names the book.',
  },
  {
    id: 'revelation',
    book: 'Revelation',
    books: ['Revelation'],
    chapters: 22,
    standalone: 16,
    cues: [/\brevelation\b/i],
    words: ['revelation'],
    rationale: '`revelation` is the noun for a disclosure; the book is the only reading of a bare mention that names it.',
  },
  {
    id: 'song-of-songs',
    book: 'Song of Songs',
    books: ['Song of Songs'],
    chapters: 8,
    standalone: 67,
    // The whole title only: a bare `Song` is an ordinary noun and does not
    // resolve to the book, so it is not a cue.
    cues: [/\bsong\s+of\s+songs\b/i],
    words: ['song', 'songs'],
    rationale: 'Only the whole title is curated: a bare `Song` does not resolve to the book, and `song` on its own is an ordinary noun.',
  },
  {
    id: 'leviticus',
    book: 'Leviticus',
    books: ['Leviticus'],
    chapters: 27,
    standalone: 0,
    cues: [/\bleviticus\b/i],
    words: ['leviticus'],
    rationale: 'The word prints in no stored row; the book is the only possible reading.',
  },
  {
    id: 'deuteronomy',
    book: 'Deuteronomy',
    books: ['Deuteronomy'],
    chapters: 34,
    standalone: 0,
    cues: [/\bdeuteronomy\b/i],
    words: ['deuteronomy'],
    rationale: 'The word prints in no stored row; the book is the only possible reading.',
  },
  {
    id: 'genesis',
    book: 'Genesis',
    books: ['Genesis'],
    chapters: 50,
    standalone: 0,
    cues: [/\bgenesis\b/i],
    words: ['genesis'],
    rationale: 'The word prints in no stored row; the book is the only possible reading, which is why this case already worked by accident.',
  },
  {
    id: 'job',
    book: 'Job',
    books: ['Job'],
    chapters: 42,
    standalone: 53,
    cues: [/\bjob\b/i],
    words: ['job'],
    rationale: '`job` is an ordinary noun, but it is three letters and the selector already drops it, so this entry changes nothing; it states the behaviour instead of leaving it to the length rule.',
  },
  {
    id: 'ecclesiastes',
    book: 'Ecclesiastes',
    books: ['Ecclesiastes'],
    chapters: 12,
    standalone: 0,
    cues: [/\becclesiastes\b/i],
    words: ['ecclesiastes'],
    rationale: 'A title with no other English sense that prints in no stored row, and whose 12 chapters fall under the `> 16` wide-book predicate.',
  },
]

export interface BareBookMatch {
  entry: BareBookEntry
  /** The exact title the reader used, so a caller can drop it if it needs to. */
  matched: string
}

/** The bare-book title a question prints, if any. The longest match wins. */
export function matchBareBookEntry(question: string): BareBookMatch | null {
  let best: BareBookMatch | null = null
  for (const entry of BARE_BOOK_ENTRIES) {
    for (const cue of entry.cues) {
      const found = cue.exec(question)
      if (!found) continue
      if (!best || found[0].length > best.matched.length) {
        best = { entry, matched: found[0] }
      }
    }
  }
  return best
}

const BARE_BOOK_BY_NAME = new Map(BARE_BOOK_ENTRIES.map((entry) => [entry.book, entry]))

/** The curated entry for a book name, or `null` when the name is not curated. */
export function bareBookEntry(book: string): BareBookEntry | null {
  return BARE_BOOK_BY_NAME.get(book) ?? null
}

/** True when a bare mention of this book is treated as the book. */
export function isBareBookName(book: string): boolean {
  return BARE_BOOK_BY_NAME.has(book)
}

/**
 * The sentence the reader is shown when they name a book and no chapter.
 *
 * Two shapes, and the split is not cosmetic. `is long; name a chapter` is the
 * wording the wide-book arm has used since the Genesis fix, and it stays for
 * every book over 16 chapters so the existing packets and audits stay
 * comparable. A book of 16 chapters or fewer never reached that arm before this
 * pass — Romans (16), Hebrews (13), Lamentations (5), Song of Songs (8) and
 * Ecclesiastes (12) fell through to the AIV-unavailable note — so the shorter
 * books get the same instruction in the reader's own terms: the book is whole,
 * and a chapter is what can be answered.
 *
 * A collection title overrides both with its own sentence. `Kings` is 47
 * chapters across two books, so "name a chapter" alone is not an address; the
 * reader also has to say which book. That is the one place the wording departs
 * from the wide-book shape, and it is because the wide-book sentence would be
 * false there.
 *
 * Every sentence is reader-facing furniture, not model guidance. None says
 * "the text is unavailable" (it is not) and none describes the retrieval, which
 * is the rule `components/study-chat.tsx` relies on: it prints any note that
 * does not begin `These are the verses in `.
 */
export function chapterPointerNote(entry: BareBookEntry): string {
  if (entry.pointer) return entry.pointer
  const tail = 'name a chapter and this question can be answered from that chapter.'
  return entry.chapters > 16
    ? `${entry.book} is long; ${tail}`
    : `${entry.book} is a whole book; ${tail}`
}
