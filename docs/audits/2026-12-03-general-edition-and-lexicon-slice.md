# Four Ask defects: edition display, lexicon slice, badge name, disconnect

2026-12-03. Base `62aa31c` on `main`; the fixes are committed locally only.
A production browser regression on the deployed base confirmed streaming,
`/study/<uuid>`, the verification line and the packet path's ESV display, and
found the four defects below.

## 1. General mode displayed and cited AIV under an ESV picker

**Found.** `search_scripture` ranked `cached_translations`, which holds the AIV
renderings, and returned those rows as both payload text and verifier evidence
labelled `AIV`. The packet path had been fixed on 2026-12-03 (`f088372` +
`beb98a7`) by re-reading the ranked references in the reader's edition; general
mode still skipped that second read, so an ESV turn quoted AIV and said so.

**Mechanism.** `displaySearchHits` (`lib/services/general-tools.ts`) now re-reads
the selected hits with one batched `BibleDataService.getVerses(references,
version)` call, which goes through `lib/services/edition-verse-cache.ts`. Each
displayed verse carries the version that served it; a verse the edition cannot
supply keeps its AIV text and is listed in `aivFallbackVerses`; `mixedVersion`
marks a list with both; a returned edition that does not name the requested one
is refused rather than relabelled (`namesRequestedEdition`). The payload also
carries `requestedVersion` when it is not AIV. Evidence items now use the
displayed text and its source, so the verifier's haystack is exactly what the
reader sees. `toolDefinitions(version)` and one extra system message tell the
model the edition and that an AIV-marked verse is AIV, not the picker's edition.
At `AIV` no second read is issued, no extra message is added, and the payload's
shape is the old one.

**Measurement.** Six live `POST /api/chat` general turns on a local production
build, one per version per question.

| question | version | verification | labels AIV/ESV | sources |
| --- | --- | --- | ---: | --- |
| I am grieving the loss of my father | AIV | verified, 6 refs / 7 quotes / 0 unverified | 3/0 | `["AIV"]` |
| I am grieving the loss of my father | ESV | verified, 10 refs / 9 quotes / 0 unverified | 0/10 | `["ESV"]` |
| I feel anxious all the time | AIV | partial, 4 refs / 6 quotes / 2 unverified | 4/0 | `["AIV"]` |
| I feel anxious all the time | ESV | verified, 8 refs / 7 quotes / 0 unverified | 0/7 | `["ESV"]` |
| Why does God allow suffering? | AIV | verified, 4 refs / 4 quotes / 0 unverified | 0/0 | `["AIV"]` |
| Why does God allow suffering? | ESV | verified, 3 refs / 3 quotes / 0 unverified | 0/3 | `["ESV"]` |

Every ESV turn's quotations are `matched` against the displayed ESV text (0
unverified) and no ESV turn carries an AIV label; every AIV turn's evidence
source is `AIV`. The AIV interface is structurally unchanged (same tool
description, same prompt, no re-read), so its behaviour is the pre-fix path.
The partial AIV turn is the existing verifier annotation, not a new one.

## 2. A topic packet's word slice led with function words

**Found.** `lexiconForChapters` (`lib/services/study-context.ts`) read the top
three context chapters' lexicons and ranked by frequency. The source lexicons
already carry `part_of_speech`, but the chapter reader discarded it, so the
32-word cap was spent on pronouns, conjunctions, particles and the copula:
`How should I pray?` opened `προσεύχομαι, προσευχή, θυσία, σύ, δέ, μέ, εἰμί,
μή, ὅτι, γάρ, …`.

**Mechanism.** `lib/services/chapter-lexicon.ts` now selects and carries
`part_of_speech` (for Aramaic, from `aramaic_words` beside the pronunciation,
because the union view does not expose it). The topic slice only — not a named
chapter and not `language` mode — drops entries whose part of speech is a
pronoun (including the Hebrew `indp` independent pronoun), conjunction,
particle, preposition, article, negation, interrogative, relative, conditional,
interjection (`intj`/`interjection`), punctuation, or a pronominal-suffix code.
The two classes the POS column cannot name are added by Strong's number: the
copulas (`G1510`, `H1961`, `H1934`) and the lexical negations stored as
adverbs/adjectives (`G3756`, `G3780`, `G3762`, `G3367`, `G3768`, `H3808`,
`H408`, `H3809`, `H409`). The source is the lexicons' own classification, not
a new stop list.

**Measurement.** `buildStudyPacket(..., 'AIV', '', { mode: 'study' })`, before
(the two files stashed) and after.

| question | words before | words after | removed | added | references |
| --- | ---: | ---: | --- | --- | --- |
| How should I pray? | 32 | 32 | 16 (`σύ`, `δέ`, `μέ`, `εἰμί`, `μή`, `ὅτι`, `γάρ`, `τίς`, `οὖν`, `ἀμήν`, `ἤ`, `ὅπως`, `ἀλλά`, `ἐγώ`, `ἐπί`, `μετά`) | 16 content words | unchanged |
| Tell me about Jesus | 32 | 32 | 20 (the same closed classes) | 20 content words | unchanged |
| I feel anxious all the time | 32 | 32 | 8 (`ὅς`, `κατά`, `ὅτι`, `δέ`, `μή`, `εἰμί`, `σύ`, `ἀλλά`) | 8 content words | unchanged |

The count stays 32 because the cap refills with the next-ranked content words.
`How should I pray?` still holds `θυσία`/sacrifice: it is a content noun in the
same context chapters, not a closed-class entry, so this pass does not drop it.

`language` mode is untouched and still answers `dianoia` → `G1271`,
`reshit` → `H7225`, `hesed` → `H2617`.

**The ten ranking guards.** Each question in its own process (the packet path
degrades under load), before and after, on `reference`, passage-text hash,
cross-reference count/hash and lexicon hash. **0 of 10 references moved**;
guards 1–6 moved only their lexicon hash, guards 7–9 (lexical) and 10 (John
1:14) are byte-identical:

| # | question | references | text / cross-refs | lexicon |
| ---: | --- | --- | --- | --- |
| 1 | Why does God allow suffering in the world? | unchanged | unchanged | moved |
| 2 | I feel anxious all the time | unchanged | unchanged | moved |
| 3 | Tell me about Jesus | unchanged | unchanged | moved |
| 4 | How can I find rest? | unchanged | unchanged | moved |
| 5 | the Holy Spirit | unchanged | unchanged | moved |
| 6 | burnt offering | unchanged | unchanged | moved |
| 7 | What does dianoia mean? | unchanged | unchanged | unchanged |
| 8 | What does reshit mean? | unchanged | unchanged | unchanged |
| 9 | What does hesed mean? | unchanged | unchanged | unchanged |
| 10 | What does John 1:14 say about the Word becoming flesh? | unchanged | unchanged | unchanged |

One live `study` and one live `prepare` turn on `How should I pray?` both
returned `verified` (9/6 and 8/6 references/quotations, 0 unverified), with the
same eight references.

## 3. The `unverified` badge description was not announced

**Found.** Both badges in `components/study-chat.tsx` put
`aria-label="not traced to what was read"` on a plain `<span>`. A generic span
has no role and no accessible name, so assistive technology read the visible
`unverified` and the reference as one word.

**Mechanism.** The description is now a visually hidden `<span className="sr-only">`
inside the same span as the visible word, with a real space between them, so it
is part of the enclosing button's/citation's text name. This was chosen over
`aria-describedby` because the description belongs to the name the reader hears
at the citation itself, and `aria-describedby` would require an id per badge and
would announce the text separately after focus.

**Test.** `tests/components/core-flows-accessibility.test.ts` asserts the source
no longer carries the span `aria-label`, that `unverified{' '}` is followed by
the `sr-only` description, and that the understood chip's description is the same
hidden text. (The component is client-side; this suite's established bound is
the source contract, as its header states.)

## 4. A dropped connection does not stop the write on Vercel

**Found.** `AGENTS.md` said a mid-stream disconnect persists nothing. Production
observed the opposite: a reload 2.7 s into generation left a clean page, and a
complete `verified` row was stored 2.85 s later.

**Local measurement.** On a local production build (`next start`), a streamed
general turn aborted with `AbortController` at its first delta (16.4 s in)
answered `aborted=true` in the route, threw, deleted the conversation created
for the turn, and wrote no row. The abort reached `req.signal` and the handler
honoured it. A control turn on the same build stored normally.

**Conclusion.** The handler is correct where the runtime fires the abort. The
production outcome means Vercel did not fire it: the invocation ran to
completion and stored the finished turn. The platform, not this route, decides
whether a client disconnect cancels a serverless invocation, and a platform
documented as completing the work must be described that way.

**Change.** `AGENTS.md` now states the conditional abort path and carries a
dated correction that says plainly that a Vercel disconnect does not stop the
write, keeps the guarantee that actually holds everywhere — a stored assistant
row is the complete, verified text and `deltas === stored` by construction,
never a partial row — and forbids restating the cancellation claim without
re-measuring the platform. No application code changed.

## Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,439 tests in 293 files** (base
4,431 in 292; +8 tests, +1 file: 4 in the new
`tests/services/general-tools-edition.test.ts`, 1 in
`tests/services/study-topic-passage.test.ts`, 2 in
`tests/services/chapter-lexicon.test.ts`, 1 in
`tests/components/core-flows-accessibility.test.ts`); `npm run lint` **61
errors / 257 warnings**, none in a changed file; `npx vitest run tests/seo/`
**138 tests in 16 files**. Live `POST /api/chat`: general × 6 (three questions,
AIV and ESV), study × 1 and prepare × 1.
