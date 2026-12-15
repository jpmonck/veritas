# Exegete implementation — 2026-12-06

The design is `docs/research/2026-12-06-exegete-mode.md`. This note records what
was built against it, the one place the database could not be changed, and the
measurements taken while checking the result.

Tree: `/private/tmp/veritas-exegete`, branch `exegete-mode`, base HEAD `57ae2c9`.
No migration was applied and nothing was pushed or merged.

**Dated update, 2026-12-15:** `supabase/migrations/20261206120000_exegete_mode.sql`
was applied to the live project `quxkresmbyfgfzaemadj` through the Supabase
Management API and ledgered as `version 20261215071211`, `name
20261206120000_exegete_mode`. Re-read live: `study_conversations_mode_check`
lists `'exegete'` and the `study_messages.metadata` comment is updated. The
`study-mode-storage.ts` fallback remains as defence in depth for any environment
where the migration is absent.

## What was built

| File | Purpose |
| --- | --- |
| `lib/services/exegesis-index.ts` | The 17 curated standard rows, lifted from `scripts/exegete-checklist-probe.ts`; the virgin-conception row deliberately has `eventHint: null`. |
| `lib/services/exegesis.ts` | Propose (one model call) → canonicalise → expand ranges → batch read → resolve place/time → compose (one model call). Standard is 2 calls; deep adds a second proposal round (3 calls). |
| `lib/services/exegesis-verification.ts` | `verifyEvidenceTable(rows, evidence)`, per row and with no cap; recomputes `pairing`/`linkStrength`, checks each text cell against the read record, and resolves place/time provenance. |
| `lib/services/study-mode-storage.ts` | The `exegete` → `general` storage fallback and the `metadata.exegesis.storage` annotation. |
| `components/exegete-evidence-table.tsx` | The table, the pairing label, per-cell provenance, the dropped rows and the repaired cells. |
| `components/study-chat.tsx` | The Exegete mode entry, a `Table depth` control, and the table rendered beside the prose. |
| `app/api/chat/route.ts` | `depth` in the request schema, the `exegete` branch beside `general`, and the storage annotation. |
| `lib/services/study-context.ts`, `lib/services/study-conversation.ts` | `STUDY_MODES` gains `exegete`; `metadata.exegesis` gains a typed shape. |
| `supabase/migrations/20261206120000_exegete_mode.sql` | Idempotent CHECK alteration. |
| `scripts/verify-exegesis-index.ts` | Re-reads all 34 references, checks 17/17 texts, the join for each row and the three event hints. |
| Tests | `tests/services/exegesis.test.ts` (14), `tests/services/exegesis-verification.test.ts` (11), `tests/services/study-mode-storage.test.ts` (7), `tests/components/exegete-evidence-table.test.ts` (8), plus the updated `tests/services/study-chat-prompts.test.ts`. |

## The guards, as implemented

- The proposal payload supplies categories and candidate references only.
  `proposalRowsFromPayload` canonicalises with `normaliseReference`; a reference
  that does not normalise is dropped and reported. The evidence read is one
  `readStoredVersesByReference` call, and every rendered text cell is copied
  from that record by `cellFor`. A reference the corpus did not return, or a
  text that does not match what was read, drops the row (`unread-reference`,
  `missing-text`) and it is listed under "Not shown", never rendered.
- `computePairing` compares the two sides through `verseKeys`, so a stored
  `Matthew 21:4-9` joins the checklist's `Matthew 21:5`. `quotation` requires
  the normalised fulfilment text to contain the normalised promise text;
  otherwise a joining edge is `cross-reference` with its strength; otherwise
  `curated`.
- `EXEGESIS_CURATED_ONLY_PAIRS` pins `2 Samuel 7:12 -> Romans 1:3` to
  `curated` even though the corpus stores the reverse range
  (`Romans 1:3 -> 2 Samuel 7:12-16`), which the verifier script reports as
  `corpusJoins: true`. The row is a curated arrangement, not a corpus link.
- Place/time is per cell and is resolved by `resolvePlaceTime`. An `event` cell
  must be the curated row's own hint (or, for an uncurated row, the event the
  model named); a curated row may not borrow a different event. The conception
  row's hint is `null`, so a model-proposed birth event is refused and the row
  keeps its `reader`-labelled Nazareth/at-his-conception values. This fired in
  the live run below and was recorded under "Adjusted by the check".
- The table never enters `content`. `verifyGeneralAnswer` keeps its 24/16 caps
  and runs only on the lead and closing; the table is checked by
  `verifyEvidenceTable`, which has no cap. `exegesisTurnAnnotation` stores both
  verdicts.

## The persistence constraint

`study_conversations.mode` still has
`CHECK (mode = ANY (ARRAY['general','study','prepare','language']))`; no DDL
channel was available, so the migration exists unapplied.

Chosen behaviour: attempt the real mode, fall back only on SQLSTATE `23514`
naming `study_conversations_mode_check`, and write exactly what happened into
`study_messages.metadata.exegesis.storage`
(`{ requestedMode: 'exegete', storedMode, fallback, reason }`). A new thread is
created as `general`; an existing thread is re-filed to `general` only when the
mode update is rejected, and its assistant row carries the same annotation.
The table renders a one-line explanation when `storage.fallback` is true.

Why not the alternatives: silently writing `general` without a record is a lie
in storage; refusing the turn makes the feature unusable until an operator runs
DDL. The turn is answerable, and the stored row is auditable. Once
`20261206120000_exegete_mode.sql` is applied, the first branch succeeds and the
annotation says `fallback: false`.

## Measured end-to-end (standard, owner's question)

The measured run used a scratch probe (since removed) that called
`askExegete` with the owner's exact question
("what are all of the qualifications of the Christ, where and when did he do
them?") at `AIV`, no history and no streaming. Three consecutive runs:
**3.96 s, 5.12 s and 3.95 s**, each **2 model calls** (one proposal, one
compose). The model proposed **15 rows** (the standard cap); all 15 survived,
0 were dropped, and 1 cell was repaired by the conception guard:

```
Born of a virgin | Isaiah 7:14 -> Matthew 1:22-23 | cross-reference/strong
  place=reader:Nazareth, time=reader:at his conception
  (proposed event "The birth of Jesus" refused; reported as event-not-allowed)
```

Other event-resolved rows in that run: Bethlehem (`event`, c. -5),
Crucifixion (`event`, Jerusalem, c. 30), Resurrection (`event`, Jerusalem,
c. 30) and Pentecost (`event`, Jerusalem, c. 30). Prose: 641 characters,
`verifyGeneralAnswer` **verified** (2 references checked, 0 unchecked). Table
status **partial** because of the one recorded repair, not because a row was
unread; `checked` was 15 rows / 30 references / 30 texts / 15 pairings.

The table is *not* the curated 17-row fallback: the model chose 15 valid
categories, and the fallback only answers a failed proposal on a messianic
question. The curated checklist was measured separately by
`scripts/verify-exegesis-index.ts`: **17 rows, 34 references read, 17/17 with
both texts, 0 failures**, 3 event hints resolved, and the pinned pair reported
`curated` with `corpusJoins: true` in the reverse direction.

The 2-call count is the design's `standard` budget. `deep` is code-shaped as
three calls (propose, gap-fill, compose) and was not exercised end to end.

## Gates (measured on the merged tree at `5820f04` + the route tests)

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,844 passed** in 327 files (the branch's own measurement
  on its base was 4,825 in 322 with 7 skipped for the gitignored TAGNT corpus;
  the merge added the handler-level `exegete` route tests,
  `tests/api/chat-route-exegete.test.ts`, which are 5 of the difference).
- `npx vitest run tests/seo/`: **154 passed** in 16 files.
- `npm run lint`: **58 errors, 243 warnings** across the tree (the stated
  parent baseline is 60/248). **0** problems in any file changed here; the
  changed files were linted individually and reported no output.
- Sitemap is not touched. The SEO suite still passes, including the
  query-string and `noindex` assertions; no new URL is emitted by this mode.

## What was not tested

- **The migration was not applied.** The CHECK fallback path is unit-tested
  through `study-mode-storage.ts` and at the route boundary, not against
  PostgREST/Supabase. Because the mode is live (see the addendum), whether a
  reader has since used it is unknown rather than known to be zero.
- **No authenticated `POST /api/chat` was made against a live database.** The
  handler's `exegete` branch is now covered offline
  (`tests/api/chat-route-exegete.test.ts`, 5 tests): `mode: 'exegete'` reaches
  `askExegete` with the requested depth, the stored assistant row carries
  `metadata.exegesis`, a `23514` on the conversation insert falls back to
  `general` with the fallback annotated and the table still stored, and an
  unrelated insert error is **not** swallowed as a fallback. What is still
  untested is the live database, the real PostgREST error shape, and the
  browser.
- **`deep` was not run end to end**, and no `deep` latency or token number is
  claimed.
- **The compose and proposal prompts were measured on one model run shape.**
  A different model response can produce different categories; the guards are
  structural, but the 15-row coverage is not deterministic.
- **Streamed prose was not fetched over SSE.** The sink used is the existing
  `createAnswerSink`, whose equality property is already tested; the new path
  reuses it but no HTTP stream was recorded.
- **The owner's question was not asked through the UI**, so the rendered table
  was checked only through server-side component tests.
- **No live Exegete turn was observed.** This session has no SQL channel, so
  whether a reader has used the live mode since the deploy is **not known**
  rather than known to be zero. Do not read the absence of evidence here as an
  empty table. *(Measured later the same day — see the second addendum below;
  this paragraph is superseded.)*

## Addendum, 2026-12-06: the mode is live in production

The mode is **deployed**. Measured from `https://www.veritasapp.au/` on
2026-12-06 (main `bd53388`), the served HTML contains the server-rendered
choice:

```html
<input type="radio" aria-labelledby="answer-style-exegete" …  value="exegete"/>
…<span id="answer-style-exegete" …>Evidence table</span>
```

and the sample prompt the mode offers is the owner's own question: *"What are
all of the qualifications the Christ had to fulfil to be proven as the Messiah —
and where and when did he do each one?"* The `Table depth` control is **not** in
the served HTML, which is correct: it renders only after `exegete` is selected,
and the selection is client state.

This also settles what the neighbouring fixes are doing in production, because
a deployment is a build of one commit and `5820f04` is a descendant of both:

- `git merge-base --is-ancestor 25875b1 5820f04` → true, so production serves
  the **read-never-writes** split: a page view of `/search?tab=crossrefs` no
  longer inserts generated rows, and the six mistyped `fulfillment` rows cannot
  be recreated by crawling.
- `git merge-base --is-ancestor 7c4068d 5820f04` → true, so production's
  `verifyGeneralAnswer` counts claims past its 24/16 caps in `unchecked` and
  cannot certify an unchecked tail.

That is inference from the deployed commit's contents, not a database read: no
row count was re-measured here, because the session has no DDL or SQL channel.
The claim it supports is narrow and checkable — the *code* serving
`www.veritasapp.au` contains those fixes — and it does not claim the corpus is
free of generated rows written before the deploy. What still cannot be claimed
is that an Exegete turn has ever succeeded for a signed-in reader: that needs
the migration applied and a live session, and neither happened here.

## Second addendum, 2026-12-07: the live corpus can be read after all

The paragraphs above twice say the session has no SQL channel. It does not have
a DDL channel, and `POSTGRES_URL` is stale, but `SUPABASE_SERVICE_ROLE_KEY` with
`SUPABASE_URL` in `.env.local` answers PostgREST reads, which is how the
fulfillment reclassification was applied and re-measured. So the open question —
has a reader ever used the live mode — is answerable, and the answer is **no**:

| read | count |
| --- | ---: |
| `study_conversations` total | 492 |
| … `mode = 'general'` | 204 |
| … `mode = 'study'` | 158 |
| … `mode = 'prepare'` | 114 |
| … `mode = 'language'` | 16 |
| … **`mode = 'exegete'`** | **0** |
| `study_messages` total | 1,040 |
| … with `metadata->exegesis` non-null | **0** |

The zero on `metadata.exegesis` is the stronger of the two, because the storage
fallback writes that key on every Exegete turn whether or not the migration is
applied: a stored turn that fell back to `mode = 'general'` would still carry
`metadata.exegesis` and appear in that count. No turn has completed, so the
mode is *live and unexercised*, not *live and working*. That is a different
claim from "the feature works in production", and it is the one the numbers
support.

Two consequences worth stating plainly:

- **The migration is still worth applying** (see the operator row in
  `docs/OPEN_TASKS.md`), but nothing is failing in the meantime — there is no
  live turn whose stored mode is wrong, because there is no live turn.
- **A browser session is still the only remaining end-to-end check.** Neither
  this addendum nor the first closes the authenticated UI path; they close the
  question of whether it has been used, which is a prerequisite for wondering
  whether it works.

Read on 2026-12-07 at `bf4a854` (production `2754da4` plus docs). The read used
`{ count: 'exact', head: true }` for the totals and `not('metadata->exegesis',
'is', null)` for the last row; no row was written, and no DDL was attempted.

## Branch disposition, 2026-12-07

The implementation reported as committed on `exegete-mode` at `8a7d8b8` and
"not merged, not pushed" is **fully merged**. Proof, not inference: every
Exegete file present on that branch is byte-identical on `main` —
`git diff --stat main 8a7d8b8 --` over the eleven code and test files prints
nothing (997 lines of `exegesis.ts` on both sides), and the only differing path
is this document, where `main` carries the later corrections. `git branch -d`
accepted it, which it refuses for unmerged work.

Three branches were deleted as absorbed (each had **zero** commits not on
`main`): `exegete-mode`, `fix/crossref-read-no-write` (`8a45e5e`) and
`fix/fulfillment-connection-type` (`18cb173`). They were not merely redundant:
leaving `exegete-mode` around is what produced the earlier add/add conflict,
because it holds an older copy of this document that still says "No live row
has `mode = 'exegete'`" — a claim superseded twice over below.

`exegete/ask-mode` is **kept**, deliberately. Its two commits (`219b687`,
`367f117`) are a stale research variant: 144 lines shorter in
`docs/research/2026-12-06-exegete-mode.md`, and its `scripts/exegete-checklist-probe.ts`
is the 200-line single-verse `sameReference` version that `9de60bd` replaced
with the `verseKeys` range matcher (244 lines on `main`). Do not merge it; the
only correct action if its numbers are wanted is to re-measure on `main`.
