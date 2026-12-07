# A book named without a chapter is searched as an English word

Measured 2026-12-07 at `44d8cfa`, AIV, one question per process.

## The defect

`buildStudyPacket` has two shapes for a question that names a book: the
named-passage path when a chapter is given (`Acts 2` → the chapter), and a
fallback note when the book is named alone and nothing was retrieved:

```
What does the Bible say about Genesis?
  reference: NONE
  note: "Genesis is long; name a chapter and this question can be answered
         from that chapter."
```

That note is correct and honest. It fires only when the *topic* branch found no
passage, because the branch that writes it is guarded on `!passage`
(`lib/services/study-context.ts`, the `!passage && books.some(…)` arm of the
note chain). So the note's reach depends on whether the book's name happens to
be an English word the corpus prints. For `Genesis`, `genesis` prints in no
stored row, nothing is retrieved, and the reader is told to name a chapter.

For `Acts` the name is a common verb, the topic branch matches it, and the book
never reaches the note:

| question | reference | note |
| --- | --- | --- |
| `What does the Bible say about Acts?` | Numbers 15:29; Exodus 21:14; Deuteronomy 17:12; Deuteronomy 25:16; Ezekiel 23:29; Psalms 31:23; Revelation 15:4; 1 Chronicles 29:29 | `…that match for acts.` |
| `What happens in Acts?` | Numbers 15:30; 2 Chronicles 33:18; Exodus 21:14; Numbers 15:29; Psalms 71:16; 1 Chronicles 29:29; Acts 9:36; 1 Kings 11:41 | `…that match for acts.` |
| `Tell me about Acts` | Numbers 15:30; 2 Chronicles 33:18; Exodus 21:14; Numbers 15:29; Psalms 71:16; 1 Chronicles 29:29; Acts 9:36; 1 Kings 11:41 | `…that match for acts.` |
| `What does the Bible say about the book of Hebrews?` | 1 Samuel 4:9; Exodus 3:18; Genesis 40:15; 1 Samuel 13:7; 1 Samuel 14:21; 2 Corinthians 11:22; Acts 6:1; Hebrews 13:25 | `…that match for hebrews.` |
| `What does the Bible say about John?` | Matthew 11:11; John 1:42; Luke 9:19; Luke 7:28; Matthew 21:25; Acts 1:5; Mark 6:14; Galatians 2:9 | `…that match for john.` |

Every one of those packets is scattered across eight different books. The
`Acts` rows are the sharpest: an explicit `the book of Acts` is answered with
Numbers 15:29 (“the stranger who acts presumptuously”) and not one word of Acts.
`Acts 9:36` reaches the third and fourth packets only incidentally, as one of
eight keyword hits.

The naming is deliberate: the reader did name the subject, the corpus holds the
whole book (28 chapters, read through the assembler `getChapterRead` now
provides), and the answer is about something else. This is the `off-topic`
class in `docs/audits/2026-12-03-ask-question-battery.md`, reached without any
model error.

`What does the Bible say about Acts 2?` is unaffected — `reference: Acts 2`, note
`The passage is the full text of Acts 2.` The defect is exactly the
chapter-less mention.

## What makes it a design task, not a one-line fix

The honest treatment is not one rule, because a bare book name is not one kind
of thing:

- **Unambiguous, and a common word.** `Acts`, `Hebrews`, `Romans`, `Numbers`,
  `Kings`, `Job`, `Mark`, `Ruth`, `Esther`. A bare mention is the book; the
  English-word reading is an accident of spelling. `acts of kindness` is the
  counter-case the selector already handles correctly (`kindness` becomes the
  head, and the packet is about kindness).
- **A person's name as well as a book.** `John`, `Luke`, `Matthew`, `Mark`,
  `James`, `Jude`, `Titus`, `Timothy`, `Philemon`, `Peter`. “What does the Bible
  say about John?” is genuinely ambiguous, and the current keyword packet
  (verses that print `John`) is a defensible reading rather than a wrong one.
- **A book too large for a packet.** Even the unambiguous reading cannot serve a
  whole book: Acts is **1,004** stored AIV rows across 28 chapters (measured
  2026-12-07 in `cached_translations`; the English versification counts 1,007,
  the corpus omits a few). The existing `Genesis is long; name a
  chapter` note is the precedent for the honest answer, so the likely fix is to
  let that note fire for a book named alone *ahead of* a keyword hit on the
  book's own name — not to invent a whole-book summary.

So the fix needs a curated list of unambiguous book words (the same class of
judgement as `lib/services/pastoral-index.ts` and the story-name index) plus a
precedence decision between “the book” and “the word”, and it should say so for
the ambiguous names rather than picking silently.

## Not attempted here

`lib/services/study-context.ts` was being edited by a concurrent change (the
story-name index) when this was measured, and this defect's fix lives in the
same file's topic and note chain. Recording it is the step that survives the
collision; a fix built on a moving file would have had to be re-measured from
scratch anyway.

## How to verify a fix

- The five questions above: each should either serve the named book's own text
  or say the book is too long and name-chapter guidance is needed, and none
  should return a packet of eight other books.
- `What does the Bible say about acts of kindness?` must keep its kindness
  packet (`Proverbs 14:31; Acts 28:2; Hosea 11:4; Romans 2:4; 2 Corinthians 6:6;
  Galatians 5:22; Job 6:14; Romans 11:22`).
- `What does the Bible say about Acts 2?` must stay `Acts 2` / `the full text`.
- The ten ranking guards in `AGENTS.md` must stay byte-identical, one question
  per process.
