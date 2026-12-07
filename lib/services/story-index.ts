/**
 * The story index: a reader's name for a well-known Bible story, mapped to the
 * verse range that tells it.
 *
 * Why this exists. Topic retrieval is lexical: `loadTopicPassage` searches the
 * words a question prints. That works when the question names what Scripture
 * names (`shepherd`, `anxiety`, `the Holy Spirit`) and fails when a reader
 * names a story the corpus never prints as a word. `Help me prepare a short
 * sermon on the prodigal son.` plans `["prodigal"]`, and `prodigal` is in none
 * of the 31,236 stored AIV rows: Luke 15 says "a certain man had two sons" and
 * never the adjective. The reply is honest — no passage rather than a bad one —
 * but a reader asking about a famous story gets no verses at all.
 *
 * A curated range is the answer, not a synonym. The topic plan cannot reach
 * Luke 15 from the word "prodigal", and adding a generic word list would be a
 * different design with different failures. Each entry here is a hand-checked
 * name, a range inside one chapter, and a distinctive line of the stored AIV
 * text that proves the range tells that story. `scripts/verify-story-index.ts`
 * re-reads every entry through the same chapter read the packet uses and fails
 * on a range the corpus no longer serves, a missing verse, or an evidence line
 * the stored text no longer prints. Re-run it after a corpus import.
 *
 * The gate is the load-bearing part, and it is deliberately not "the question
 * contains one of these words":
 *
 * - A name is matched as a **whole phrase** against the reader's question.
 *   `prodigal son` and `good samaritan` are two-word names; a bare `son` or
 *   `samaritan` must never match, or every "Son of God" question would become
 *   Luke 15 and every question about Samaritans would become the parable.
 *   Matching the topic plan's selected terms would be worse still: the plan
 *   drops `son` for its length and folds `loving` to `love`, so the name would
 *   be reassembled from words the reader did not use.
 * - A story name is only the **subject** when every selected term is either
 *   one of the name's own words or a word about reading a story (`parable`,
 *   `story`, `teach`, `mean`, `learn`). Add another subject — `anxiety`,
 *   `forgiveness`, `grace` — and the lexical path keeps the question. A
 *   lexical hit on a name's own component ("samaritan", "sheep", "virgins")
 *   is not a passage about the story, so it does not win; a lexical hit on a
 *   word outside the name does.
 * - A bare one-word cue (`prodigal`) is weaker evidence than a two-word name
 *   and is refused when the question is a word lookup ("What does prodigal
 *   mean?"). `matchStoryEntry` reports which kind matched; the caller owns the
 *   `hasLexicalCue` test because that test lives with the selector.
 *
 * The entries are chosen, not enumerated. A name is included only when its
 * extent is unambiguous and the stored AIV corpus serves the whole range; a
 * name with two divergent tellings (the talents, the sower, the mustard seed,
 * the wedding banquet) is deliberately absent, and so is `the good shepherd`,
 * which is a discourse in John 10 rather than a story. Eight to fifteen
 * defensible entries beat sixty shaky ones.
 */

export interface StoryEntry {
  /** Stable id, used by the tests and the verification script. */
  id: string
  /**
   * The reader-facing description of what the range is, used only in the
   * packet note: `The passage is the parable of the prodigal son in …`. It
   * names the story; it does not describe the retrieval.
   */
  note: string
  book: string
  chapter: number
  /** First verse of the range, in the corpus's English numbering. */
  from: number
  /** Last verse of the range, inclusive. */
  to: number
  /**
   * Whole-name reader shapes. Each is tested against the question as written,
   * never against the selector's terms, so the two-word names stay whole.
   */
  cues: readonly RegExp[]
  /**
   * Distinctive single-word names (`prodigal`). They may fire only when the
   * question is not a word lookup; the caller applies that gate.
   */
  weakCues?: readonly RegExp[]
  /**
   * Every content word the name is made of, including the forms the cues
   * spell. The subject gate needs these to answer "does anything else in the
   * question name a subject?"; they are never used to find the story.
   */
  words: readonly string[]
  /**
   * A line the stored AIV text prints inside the range. It is evidence that
   * the range tells this story, checked by `scripts/verify-story-index.ts`,
   * not a display string.
   */
  evidence: string
}

/**
 * The reader's language for reading a story rather than for studying a word.
 * These are not subjects: `the parable of the prodigal son` and `what can we
 * learn from the prodigal son` are both about the story. The list applies
 * only when a story name has already matched, so it cannot change a question
 * that names no story.
 */
export const STORY_FRAME_WORDS: ReadonlySet<string> = new Set([
  'parable', 'parables', 'story', 'stories', 'account', 'accounts',
  'narrative', 'narratives', 'lesson', 'lessons',
  'learn', 'learns', 'learning', 'learnt', 'learned',
  'teach', 'teaches', 'teaching', 'taught',
  'preach', 'preaches', 'preached', 'preaching',
  'mean', 'means', 'meant', 'meaning', 'meanings',
  'explain', 'explains', 'explained', 'explaining', 'explanation', 'explanations',
  'understand', 'understanding', 'significance', 'message', 'messages',
  'read', 'reads', 'reading', 'readings',
  'hear', 'hears', 'heard', 'hearing', 'listen', 'listens', 'listening',
  'study', 'studies', 'studying', 'studied',
  'point', 'points', 'summary', 'summaries',
  'summarize', 'summarizes', 'summarized', 'summarise', 'summarises', 'summarised',
  'discuss', 'discusses', 'discussed', 'discussing', 'discussion', 'discussions',
  'overview', 'overviews', 'review', 'reviews',
  'reflect', 'reflects', 'reflected', 'reflecting', 'reflection', 'reflections',
  'apply', 'applies', 'applied', 'applying', 'application', 'applications',
  'relevance', 'relevant', 'today',
])

/**
 * The map, in match order. A longer matched phrase wins over a shorter one, so
 * the order is a tie-break rather than the rule. Ranges are the story's own
 * extent, not a chapter label: Luke 15:11-32 is the prodigal son, while the
 * lost sheep (15:3-7) and the lost coin (15:8-10) are the two parables that
 * precede it in the same chapter.
 */
export const STORY_ENTRIES: readonly StoryEntry[] = [
  {
    id: 'prodigal-son',
    note: 'the parable of the prodigal son',
    book: 'Luke',
    chapter: 15,
    from: 11,
    to: 32,
    cues: [
      /\b(?:the\s+)?prodigal\s+son\b/i,
      /\b(?:the\s+)?lost\s+son\b/i,
    ],
    weakCues: [/\bprodigal\b/i],
    words: ['prodigal', 'lost', 'son'],
    evidence: 'A certain man had two sons',
  },
  {
    id: 'good-samaritan',
    note: 'the parable of the good Samaritan',
    book: 'Luke',
    chapter: 10,
    from: 25,
    to: 37,
    cues: [/\b(?:the\s+)?good\s+samaritan\b/i],
    words: ['good', 'samaritan'],
    evidence: 'A certain man was going down from Jerusalem to Jericho',
  },
  {
    id: 'rich-fool',
    note: 'the parable of the rich fool',
    book: 'Luke',
    chapter: 12,
    from: 13,
    to: 21,
    cues: [/\b(?:the\s+)?rich\s+fool\b/i],
    words: ['rich', 'fool'],
    evidence: 'The land of a certain rich man produced abundantly',
  },
  {
    id: 'lost-sheep',
    note: 'the parable of the lost sheep',
    book: 'Luke',
    chapter: 15,
    from: 3,
    to: 7,
    cues: [/\b(?:the\s+)?lost\s+sheep\b/i],
    words: ['lost', 'sheep'],
    evidence: 'having a hundred sheep and having lost one of them',
  },
  {
    id: 'lost-coin',
    note: 'the parable of the lost coin',
    book: 'Luke',
    chapter: 15,
    from: 8,
    to: 10,
    cues: [/\b(?:the\s+)?lost\s+coin\b/i],
    words: ['lost', 'coin'],
    evidence: 'who has ten drachma coins',
  },
  {
    id: 'unforgiving-servant',
    note: 'the parable of the unforgiving servant',
    book: 'Matthew',
    chapter: 18,
    from: 21,
    to: 35,
    cues: [
      /\b(?:the\s+)?unforgiving\s+servant\b/i,
      /\b(?:the\s+)?unmerciful\s+servant\b/i,
    ],
    words: ['unforgiving', 'unmerciful', 'servant'],
    evidence: 'ten thousand talents',
  },
  {
    id: 'laborers-in-the-vineyard',
    note: 'the parable of the laborers in the vineyard',
    book: 'Matthew',
    chapter: 20,
    from: 1,
    to: 16,
    cues: [
      /\blabou?rers?\s+in\s+the\s+vineyard\b/i,
      /\bworkers?\s+in\s+the\s+vineyard\b/i,
      /\bvineyard\s+workers?\b/i,
    ],
    words: ['labourer', 'labourers', 'laborer', 'laborers', 'worker', 'workers', 'vineyard'],
    evidence: 'a landowner who went out early in the morning to hire workers for his vineyard',
  },
  {
    id: 'ten-virgins',
    note: 'the parable of the ten virgins',
    book: 'Matthew',
    chapter: 25,
    from: 1,
    to: 13,
    cues: [
      /\b(?:the\s+)?ten\s+virgins\b/i,
      /\b(?:the\s+)?wise\s+and\s+foolish\s+virgins\b/i,
    ],
    words: ['ten', 'virgin', 'virgins', 'wise', 'foolish'],
    evidence: 'ten virgins who, having taken their lamps',
  },
  {
    id: 'rich-man-and-lazarus',
    note: 'the account of the rich man and Lazarus',
    book: 'Luke',
    chapter: 16,
    from: 19,
    to: 31,
    cues: [
      /\b(?:the\s+)?rich\s+man\s+and\s+lazarus\b/i,
      /\blazarus\s+and\s+the\s+rich\s+man\b/i,
    ],
    words: ['rich', 'man', 'lazarus'],
    evidence: 'a certain beggar named Lazarus',
  },
  {
    id: 'pharisee-and-tax-collector',
    note: 'the parable of the Pharisee and the tax collector',
    book: 'Luke',
    chapter: 18,
    from: 9,
    to: 14,
    cues: [
      /\b(?:the\s+)?pharisee\s+and\s+(?:the\s+)?(?:tax\s+collector|publican)\b/i,
      /\b(?:the\s+)?(?:tax\s+collector|publican)\s+and\s+(?:the\s+)?pharisee\b/i,
    ],
    words: ['pharisee', 'tax', 'collector', 'publican'],
    evidence: 'one a Pharisee and the other a tax collector',
  },
  {
    id: 'persistent-widow',
    note: 'the parable of the persistent widow',
    book: 'Luke',
    chapter: 18,
    from: 1,
    to: 8,
    cues: [
      /\b(?:the\s+)?persistent\s+widow\b/i,
      /\b(?:the\s+)?importunate\s+widow\b/i,
      /\b(?:the\s+)?widow\s+and\s+the\s+unjust\s+judge\b/i,
    ],
    words: ['persistent', 'importunate', 'widow', 'unjust', 'judge'],
    evidence: 'there was a widow in that city',
  },
  {
    id: 'wheat-and-tares',
    note: 'the parable of the wheat and the tares',
    book: 'Matthew',
    chapter: 13,
    from: 24,
    to: 30,
    cues: [
      /\b(?:the\s+)?wheat\s+and\s+(?:the\s+)?tares\b/i,
      /\b(?:the\s+)?wheat\s+and\s+(?:the\s+)?weeds\b/i,
    ],
    words: ['wheat', 'tares', 'weeds'],
    evidence: 'sowed weeds among the wheat',
  },
  {
    id: 'sheep-and-goats',
    note: 'the account of the sheep and the goats',
    book: 'Matthew',
    chapter: 25,
    from: 31,
    to: 46,
    cues: [/\b(?:the\s+)?sheep\s+and\s+(?:the\s+)?goats\b/i],
    words: ['sheep', 'goats'],
    evidence: 'separates the sheep from the goats',
  },
]

export interface StoryMatch {
  entry: StoryEntry
  /** The exact words the reader used, so the lexicon slice can drop them. */
  matched: string
  /** True when only a bare one-word cue matched (`prodigal`). */
  weak: boolean
}

/**
 * The story a question names, if any.
 *
 * Whole-name cues are tried first, across every entry, and the longest matched
 * phrase wins; only when no name matches are the weak one-word cues tried. A
 * name is never assembled from the selector's terms, so a bare `son` cannot
 * reach Luke 15 and a bare `samaritan` cannot reach the parable.
 */
export function matchStoryEntry(question: string): StoryMatch | null {
  let best: StoryMatch | null = null
  for (const entry of STORY_ENTRIES) {
    for (const cue of entry.cues) {
      const found = cue.exec(question)
      if (!found) continue
      if (!best || found[0].length > best.matched.length) {
        best = { entry, matched: found[0], weak: false }
      }
    }
  }
  if (best) return best
  for (const entry of STORY_ENTRIES) {
    for (const cue of entry.weakCues ?? []) {
      const found = cue.exec(question)
      if (!found) continue
      if (!best || found[0].length > best.matched.length) {
        best = { entry, matched: found[0], weak: true }
      }
    }
  }
  return best
}

/** The range as the packet prints it: `Luke 15:11-32`, `Matthew 13:44`. */
export function storyReference(story: StoryEntry): string {
  const verses = story.from === story.to ? `${story.from}` : `${story.from}-${story.to}`
  return `${story.book} ${story.chapter}:${verses}`
}

/**
 * The packet note. It is reader-facing furniture, not model guidance: it says
 * in plain words what was read, so the reader is not told that verses were
 * "selected", "gathered" or "matched". `components/study-chat.tsx` prints any
 * note that does not begin `These are the verses in `, which this does not.
 */
export function storyNote(story: StoryEntry): string {
  return `The passage is ${story.note} in ${storyReference(story)}.`
}
