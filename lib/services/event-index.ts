/**
 * The event index: a reader's name for a theological event, mapped to the
 * telling that the passage read serves.
 *
 * Why this exists. `loadTopicPassage` searches the words a question prints, and
 * the central events of the Christian story are named in church vocabulary
 * rather than in Scripture's own words. Counted in the stored AIV corpus on
 * 2026-12-07 (`cached_translations`, `ui_language = 'en'`,
 * `translation_style = 'theological'`, `generation_mode = 'auto'`, `\m…\M`
 * boundaries): `crucifixion` **0** rows, `transfiguration` **0**,
 * `nativity` **0** — while `crucified` prints 37, because the text narrates
 * what happened and never uses the noun. So `What does the Bible say about the
 * crucifixion?` retrieved nothing at all, and the note that followed claimed a
 * text was unavailable for a reference that did not exist.
 *
 * The map is the same shape as `story-index.ts` and for the same reason: the
 * corpus has no row to reach from the noun, so the missing knowledge is the
 * reader's name for the event, and that is curatorial rather than lexical.
 * `scripts/verify-event-index.ts` re-reads every range through the packet's own
 * chapter read and fails on a range the corpus cannot print whole.
 *
 * **A multi-account event needs an explicit telling.** The crucifixion,
 * transfiguration and nativity are each told more than once, and a single range
 * is a choice of which account the reader gets. The story index refuses the
 * talents, the sower and the wedding banquet for exactly this reason; here the
 * event is too central to refuse, so the choice is made and stated in the note
 * ("Luke's account of the crucifixion"), never implied. The measurements:
 *
 * | event | telling | range | verses | AIV chars | verdict |
 * | --- | --- | --- | ---: | ---: | --- |
 * | crucifixion | Luke | 23:33-49 | 17 | 1,878 | **chosen** — shortest complete account |
 * | crucifixion | Matthew | 27:33-56 | 24 | 2,652 | complete, longer |
 * | crucifixion | John | 19:17-37 | 21 | 2,783 | complete, longer |
 * | crucifixion | Mark | 15:22-41 | 20 | 2,037 | refused: 15:28 prints no text |
 * | transfiguration | Matthew | 17:1-9 | 9 | 1,038 | **chosen** — shortest of the three |
 * | transfiguration | Mark | 9:2-10 | 9 | 1,042 | complete |
 * | transfiguration | Luke | 9:28-36 | 9 | 1,148 | complete |
 * | nativity | Luke | 2:1-20 | 20 | 2,209 | **chosen** — the birth scene itself |
 * | nativity | Matthew | 1:18-25 | 8 | 1,100 | Joseph's dream, not the birth scene |
 *
 * The rule for a multi-account event is stated once and applied twice: **the
 * shortest complete account that carries the event's own scene.** For the
 * crucifixion that is Luke 23:33-49, which runs from Golgotha ("there they
 * crucified him") to the death and the witnesses, and is the telling the
 * corpus's own cross-citations use ("Father, forgive them"; "today you will be
 * with me in paradise"). For the transfiguration it is Matthew 17:1-9, one
 * character shorter than Mark's and carrying the voice from the cloud and the
 * descent. For the nativity, length is the wrong test: Matthew 1:18-25 is
 * shorter but tells Joseph's dream, so it is not the scene the reader names.
 * Mark is refused on corpus grounds, not taste — 15:28 has no stored AIV text,
 * so a whole-range read refuses it, and a shortened range would be a false
 * reading of the account.
 *
 * Each entry is a range **inside one chapter**, so it is read as one continuous
 * passage with no cross-chapter stitching. An event that spans chapters (the
 * exodus, the passion as a whole) is out of scope for the same reason the story
 * map excludes Noah's ark.
 */
export interface EventEntry {
  /** Stable id, used by the tests and the verification script. */
  id: string
  /**
   * The reader-facing description of what the range is, used only in the
   * packet note: `The passage is Luke's account of the crucifixion in …`.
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
   * never against the selector's terms. The noun only: `crucified` prints in
   * 37 stored rows and is not a name for the event, so it is not a cue.
   */
  cues: readonly RegExp[]
  /**
   * Every content word the name is made of. The subject gate needs these to
   * answer "does anything else in the question name a subject?"; they are
   * never used to find the event.
   */
  words: readonly string[]
  /**
   * A line the stored AIV text prints inside the range. It is evidence that
   * the range tells this event, checked by `scripts/verify-event-index.ts`,
   * not a display string.
   */
  evidence: string
}

export const EVENT_ENTRIES: readonly EventEntry[] = [
  {
    id: 'crucifixion',
    note: "Luke's account of the crucifixion",
    book: 'Luke',
    chapter: 23,
    from: 33,
    to: 49,
    cues: [/\b(?:the\s+)?crucifixion\b/i],
    words: ['crucifixion'],
    evidence: 'there they crucified him',
  },
  {
    id: 'transfiguration',
    note: "Matthew's account of the transfiguration",
    book: 'Matthew',
    chapter: 17,
    from: 1,
    to: 9,
    cues: [/\b(?:the\s+)?transfiguration\b/i],
    words: ['transfiguration'],
    evidence: 'He was transfigured before them',
  },
  {
    id: 'nativity',
    note: "Luke's account of the nativity",
    book: 'Luke',
    chapter: 2,
    from: 1,
    to: 20,
    cues: [/\b(?:the\s+)?nativity\b/i],
    words: ['nativity'],
    evidence: 'she gave birth to her firstborn son',
  },
]

export interface EventMatch {
  entry: EventEntry
  /** The exact words the reader used, so the lexicon slice can drop them. */
  matched: string
}

/**
 * The event a question names, if any. Whole-name cues only: unlike a story,
 * an event has no weak one-word shape a bare adjective could stand in for.
 * The longest matched phrase wins, so a future two-word name would not lose to
 * one of its parts.
 */
export function matchEventEntry(question: string): EventMatch | null {
  let best: EventMatch | null = null
  for (const entry of EVENT_ENTRIES) {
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

/** The range as the packet prints it: `Luke 23:33-49`, `Matthew 17:1-9`. */
export function eventReference(event: EventEntry): string {
  const verses = event.from === event.to ? `${event.from}` : `${event.from}-${event.to}`
  return `${event.book} ${event.chapter}:${verses}`
}

/**
 * The packet note. Reader-facing furniture, not model guidance: it says which
 * telling was read, so the reader is never left to guess why the words differ
 * from the account they had in mind.
 */
export function eventNote(event: EventEntry): string {
  return `The passage is ${event.note} in ${eventReference(event)}.`
}
