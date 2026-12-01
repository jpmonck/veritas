# The packet reply stops sounding like a report

Measured 2026-12-02 on a dev server at `http://localhost:3000` against the
live project `quxkresmbyfgfzaemadj`, baseline `15e772f`. Ten live turns through
`POST /api/chat` (`scripts/tmp/capture-chat.mjs`, the
`scripts/tmp/chat-probe.mjs` account and cookie jar): five questions × `study`
and `prepare`. The questions are one topic, one verse, one word, one pastoral
and one doctrine:

| kind | question |
| --- | --- |
| topic | `What does the Bible say about suffering?` |
| verse | `What does John 1:14 say about the Word becoming flesh?` |
| word | `What does hesed mean?` |
| pastoral | `What happens when I die?` |
| doctrine | `Can I lose my salvation?` |

## 1. The defect

`prepare` was told to fill in five numbered sections, and its first section is
an inventory of what was retrieved. A live reply (2026-12-01, production,
`prepare`, `What happens when I die?`) opened:

> **1. Passage, with version**
>
> These are the verses that match for *resurrection*, in the AIV: 2 Timothy
> 2:18; Acts 17:32; John 11:25; …

The same wording leaked into `study`, which has no template, because the packet
`note` is written for the model ("These are the verses in Scripture that match
for resurrection.") and the model paraphrased it. General mode (`9b6ea25`)
already spoke to the reader in prose; the packet modes did not.

## 2. What changed

`lib/services/study-chat.ts` only. The packet builder, `renderPacketForModel`,
`packetEvidence` and the verifier are untouched, so retrieval and the
citation-honesty contract are the same code.

- A new `VOICE_RULES` block is inserted into `studySystemPrompt` for every
  packet mode. It is the general prompt's posture, spelled out as obligations:
  address the reader; open with the question, the passage's claim, or the
  comfort/demand it carries; **no numbered sections or template headings**; do
  not list or count the retrieved verses or say they were "gathered",
  "matched", "selected" or "returned"; **never quote, summarise or paraphrase
  the packet's `note`** (it is guidance for the model, not text for the
  reader); cite chapter and verse inline in the sentence whose claim rests on
  them; use quotation marks only for words the passage prints, word for word,
  in the version it states; say where the text stops and inference begins.
- `MODE_INSTRUCTIONS.study` keeps every exegetical obligation (cite book,
  chapter, verse and version for every scriptural claim; Strong's number,
  lemma and language for every lexical claim; treat the note's verses as the
  passage and never imply a chapter was read whole) and drops nothing but the
  report register.
- `MODE_INSTRUCTIONS.prepare` replaces the five numbered sections with a
  prose scaffold: what the passage says, the words that repay attention, one
  honest frame chosen from the question, short enough for one sitting, closing
  in prose by naming what the minister should not claim. It is still a
  scaffold, not a manuscript.
- `MODE_INSTRUCTIONS.language` keeps a technical shape, deliberately. Its
  answer *is* the word entry: language, form/lemma, Strong's number,
  transliteration and gloss are the substance, not apparatus. It gains only
  the shared voice rules (running prose, no note echo, quotation discipline),
  and a sentence saying so.

The quote-discipline line is load-bearing, not decoration. The first
post-change measurement produced two `partial` turns: a `prepare` reply put its
own label `"suffering as consequence"` in quotation marks, and another quoted
Revelation 7:10 in remembered KJV wording while the packet prints AIV
("Salvation belongs to our God … they cry out with a loud voice, saying"). Both
are honest mistakes of a model writing verse text from memory; the verifier
correctly flagged them. With the line added, both re-measured `verified`.

## 3. Verification, before → after

The verifier is unchanged (`verifyGeneralAnswer` over `packetEvidence`). All
ten after-replies are `verified`, `unverified: []`.

| mode | question | before | after | after refs | after quotes |
| --- | --- | --- | --- | --- | --- |
| study | suffering | verified, 14 refs / 8 quotes | **verified** | 10 (10 retrieved) | 8 matched |
| prepare | suffering | verified, 17 / 14 | **verified** | 10 (10 retrieved) | 9 matched |
| study | John 1:14 | verified, 8 / 2 | **verified** | 3 (1 retrieved, 2 linked) | 3 matched |
| prepare | John 1:14 | verified, 8 / 3 | **verified** | 3 (2 retrieved, 1 linked) | 2 matched |
| study | hesed | verified, 0 / 0 | **verified** | 0 | 0 |
| prepare | hesed | verified, 0 / 0 | **verified** | 0 | 0 |
| study | when I die | verified, 14 / 9 | **verified** | 8 (8 retrieved) | 7 matched |
| prepare | when I die | verified, 16 / 10 | **verified** | 10 (10 retrieved) | 10 matched |
| study | lose salvation | verified, 9 / 8 | **verified** | 9 (8 retrieved, 1 linked) | 9 matched |
| prepare | lose salvation | verified, 14 / 12 | **verified** | 9 (9 retrieved) | 7 matched |

Counts are lower on most turns, and the reason is the change itself: the old
`prepare` first section listed the passage and a "where to go next" paragraph
listed the cross-reference leads, so the before-reply asserted more references
than its prose needed. The after-reply asserts only what its sentences rest on.
Every asserted reference is still `retrieved` or `linked`; no `not_retrieved`
and no `unmatched` appears. The packet's own claim set did not shrink — the
packet JSON is identical (§4) — the reply simply stops reciting it.

Three retrieved verses are no longer named in their replies: `Psalms 3:2`
(both salvation turns), `Mark 16:8` (`prepare` salvation) and `2 Timothy 2:18`
(`prepare` `when I die` in the earlier sample). They are carried by the packet
and simply not asserted. That is a deliberate content choice, not a dropped
claim: the verifier checks what the reply says, and it says nothing it cannot
source. It is recorded so no future reader mistakes the shorter citation list
for a retrieval regression.

## 4. The packet is unchanged

One question per process (the documented caveat: under load a packet can
degrade quietly on either tree), five questions × `study`/`prepare`, baseline
worktree at `15e772f` versus this tree:

- 10 of 10 packets **byte-identical** after re-running one `prepare` packet
  that differed on the first pass. The difference was a single lexicon row
  (`G3165 μέ` present on the baseline, `G1510 εἰμί` present here) — the
  known transient partial lexicon read, not this change. Re-measured
  sequentially, that packet is identical (11,513 bytes both).

## 5. The voice, visibly

Opening 300 characters of each after-reply (final prompt):

> **study · suffering** — "The Bible's answer to suffering, in these verses, is not one answer but several held together. Suffering is something Christ entered first, something his people share, something the prophets modelled, and something God finally answers with rescue and glory. Start with Jesus. Hebrews 2:9 (AIV) says …"

> **prepare · suffering** — "These verses say several distinct things about suffering, and it helps to keep them apart before you say anything from them. Some suffering is the cost of following Christ. James 5:10 tells the church to "take the prophets who spoke in the name of the Lord as an example of suffering hardship and of …"

> **study · John 1:14** — "John 1:14 opens with the sentence that carries the whole claim: "And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of grace and truth" (ESV). The subject is "the Word" — in the Greek, λόγος (logos, G3056), whose entry gives the s…"

> **prepare · John 1:14** — "John 1:14 makes a single, startling claim and then unfolds it: "And the Word became flesh and dwelt among us…" (ESV). The subject is "the Word" — λόγος (G3056), which the lexicon glosses as "something said …"

> **study · hesed** — "The word you're asking about is ḥesed (חֶסֶד, Strong's H2617), and the gloss given for it gathers several English attempts at once: "lovingkindness, mercy, steadfast love, covenant loyalty, faithfulness." That cluster is itself the answer in miniature …"

> **prepare · hesed** — "The word you're asking about is Hebrew חֶסֶד (Strong's H2617), transliterated chesed — the spelling you'll also see as hesed. The lexicon entry gives its gloss as "lovingkindness, mercy, steadfast love, covenant loyalty, faithfulness," and counts 248 occurrences…"

> **study · when I die** — "The verses before you answer this in one direction, and they answer it with a person rather than a timetable. Jesus says to Martha, "I am the resurrection and the life. The one who believes in me, even if he dies, will live" (John 11:25, AIV)…"

> **prepare · when I die** — "What happens when you die is a question the New Testament answers most directly in the words of Jesus himself. In John 11:25 he says to Martha, "I am the resurrection and the life…" Notice the shape of that sentence…"

> **study · lose salvation** — "Your question is one of the oldest and most personal a believer can ask, and I want to answer it from the verses in front of us rather than from a system. What these passages show is that salvation is spoken of as God's action, God's possession, and God's gift …"

> **prepare · lose salvation** — "The question you're carrying is a real one, and it deserves a better answer than a slogan. These verses don't settle the systematic question of whether a believer can forfeit salvation — none of them addresses it directly. But they do show you what salvation is, and who it belongs to…"

Zero numbered or `##` apparatus headings in all ten (the before `prepare`
replies had five each); "these are the verses that match for" appears in none.

## 6. End to end, required probe

`node --env-file=.env.local scripts/tmp/chat-probe.mjs prepare "What happens when I die?"`
— `200` in 7,707 ms, `verified`, 12 quotations and 10 references checked,
0 unverified. Reply opens:

> The plainest answer these verses give is not a description of an intermediate
> state but a person and a promise. Jesus says to Martha, "I am the
> resurrection and the life. The one who believes in me, even if he dies, will
> live" (John 11:25, AIV). Death is real in that sentence — "even if he dies" —
> …

`… study "What happens when I die?"` — `200` in 7,383 ms, `verified`, 9
quotations / 8 references, 0 unverified.

## 7. Suite, lint, SEO

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,330 tests in 278 files**, 0 failures (baseline 4,326;
  +4 in `tests/services/study-chat-prompts.test.ts`, new describe `the packet
  modes answer in the general mode voice`).
- `npm run lint` — **61 errors / 257 warnings**, the unchanged baseline, none
  in the touched file or test.
- `npx vitest run tests/seo/` — **122 tests in 12 files**, 0 failures.

## 8. Limits, recorded

- The general prompt asks for a practical next step; the packet prompt does
  not, because its pointers are the closed `directions` list. Voice now
  matches; the closing shape does not have to.
- A few replies still open "These verses say/don't say …". That is a sentence
  about the text, not an inventory of retrieval, and it was left alone;
  regex-pinning an opening word would risk the model contorting later
  sentences.
- `language` mode keeps the technical shape by design (§2); its render is not
  measured against a prose target.
- Counts are not preserved turn-for-turn (§3). The contract preserved is that
  nothing unretrieved or unmatched is presented as sourced; the audit states
  each verse that went uncited.

## Files changed

- `lib/services/study-chat.ts` — `VOICE_RULES`; rewritten `study`, `prepare`
  and `language` mode instructions; `studySystemPrompt` includes the voice.
- `tests/services/study-chat-prompts.test.ts` — four new tests (voice in both
  answering modes, prepare's template removed, exegetical obligations kept,
  language's technical shape kept).
- `scripts/tmp/capture-chat.mjs`, `scripts/tmp/packet-one.ts` — measurement
  helpers (untracked scratch under the existing `scripts/tmp/` convention;
  they are not imported by the app).

## 9. Follow-up, 2026-12-02: quotation marks on the model's own words

§2's quotation rule was necessary but not sufficient. Measured during the
Stage 2 turn-by-turn probes, `study`, `Can I lose my salvation?`, five runs on
the new packet: three came back `partial`, and every unmatched quotation was
the model's own sentence, not a verse —

- `"am I held by that name, or by something else?"` (its own question),
- `"is that name enough?"` (its own question),
- `"once saved, always saved"` and `"eternal security."` (its own labels).

The verifier was right each time: none of those strings is in the passage, and
quotation marks around them read as a citation. The prompt's existing line
covered "your own paraphrase, a doctrinal label, or another translation's
wording", and the model still produced them, because the failure is not a
classification the model makes about its own words — it is a habit of setting
off a stock phrase. The rule now names the artefact and gives a mechanical
check:

> The same rule covers your own questions and slogans: write a slogan such as
> once saved, always saved, or a question such as whether that name is enough,
> as your own sentence without quotation marks. Quotation marks around
> something the passage did not print read to the reader as a citation. Before
> you send, check every pair of quotation marks: if the words inside are not a
> run of the passage's printed text, remove the quotation marks.

Measured after: two consecutive `study` turns on the same question are
`verified`, `unverified: []` (5 quotations / 6 references, then 4 / 5), in
7,033 ms and 6,073 ms. `prepare` on the same question is `verified` (8
quotations / 10 references, 7,785 ms). No packet field, no `renderPacketForModel`
output and no verifier code changed: this is `VOICE_RULES` in
`lib/services/study-chat.ts`, one sentence pair. `git diff --name-only 15e772f
-- lib/services/study-context.ts lib/services/general-tools.ts
app/api/chat` is empty, so the packet is still the same bytes as §4 measured.

A test pins the sentence in both answering modes
(`tests/services/study-chat-prompts.test.ts`, "forbids quotation marks on the
model's own slogans and summaries"), and the file now runs 53 tests. All other
gates are unchanged: `npx tsc --noEmit` clean, `npx vitest run` **4,339 tests
in 278 files**, `npm run lint` **61 errors / 257 warnings**,
`npx vitest run tests/seo/` **122 tests in 12 files**.

### Language mode, measured once

The third packet mode is `language`. `node --env-file=.env.local
scripts/tmp/chat-probe.mjs language "What does hesed mean?"` — `200` in 3,306 ms,
`verified`, 0 references and 0 quotations checked, `unverified: []`. It keeps
the technical substance as prose rather than apparatus:

> The word you are asking about is Hebrew, and the lexicon spells it חֶסֶד,
> Strong's H2617, transliterated chesed (the spelling hesed reflects the same
> letters). Its gloss runs: lovingkindness, mercy, steadfast love, covenant
> loyalty, faithfulness. The lexicon gives its frequency as 248.

No headings, no note echo, and the Strong's number, lemma, transliteration and
gloss are all present — the shape the §2 decision intended.

## 10. Follow-up, 2026-12-02: a quotation across a verse label

`study`, `What does John 3 mean?` came back `partial` on a pre-existing packet:
24 references, all `retrieved`, 12 quotations, one `unmatched` —

> "as Moses lifted up the serpent in the wilderness, so must the Son of Man be
> lifted up, that whoever believes in him may have eternal life"

The verifier was reporting that it could not find a string that is exactly what
the packet prints. The packet's passage is the whole of John 3, one verse per
line, each line prefixed with its own citation:

> John 3:14 And as Moses lifted up the serpent in the wilderness, so must the
> Son of Man be lifted up,
> John 3:15 that whoever believes in him may have eternal life.

The quote is those two verses verbatim, with the address removed. The defect is
in the evidence normalisation, not in the reply: `normaliseProse` strips the
general reader's `[6]` verse markers but not the packet's `Book chapter:verse`
line labels, so the haystack reads `…liftedupjohn315thatwhoever…` while the
needle reads `…liftedupthatwhoever…`. This is (b) in the terms the pass set out —
a normalisation gap for a legitimate quotation across consecutive verses, not
(a) a stitching habit — and the evidence is the two lines above: a voice rule
forbidding two verses in one pair of quotation marks would forbid a faithful
quote of the printed text.

The fix is one function and one call site in `lib/services/general-verification.ts`.
`normalisePassage` removes a citation only when it begins a line (the packet's
shape, and the whole-verse passage's opening), leaving a reference the reply
writes inside a sentence untouched; `indexEvidence` normalises passage text
through it. No score, reference check, policy or prompt changed, and the
verifier's acceptance rule — the words inside the quotation marks must be a run
of the printed text — is unchanged.

A test pins the exact shape (`matches a quotation that spans two verses labelled
with their own citations`, `tests/services/general-chat.test.ts`, now 16 tests).
Measured live after the change:

| mode | question | ms | verification | refs | quotes |
| --- | --- | ---: | --- | ---: | ---: |
| study | What does John 3 mean? | 11,468 | **verified** | 24 | 16 |
| prepare | What does John 3 mean? | 10,222 | **verified** | 24 | 14 |
| general | What does John 3 mean? | 7,573 | **verified** | 11 | 9 |

Both `unverified: []`. The before-turn's 12 quotations and 24 references are the
same packet; only the label normalisation changed.

Gates after the change: `npx tsc --noEmit` clean; `npx vitest run` **4,340 tests
in 278 files**, 0 failures (baseline 4,339 + the one new test); `npm run lint`
**61 errors / 257 warnings**, unchanged and none in either changed file;
`npx vitest run tests/seo/` **122 tests in 12 files**, 0 failures.

