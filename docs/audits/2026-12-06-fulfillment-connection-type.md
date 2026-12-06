# The generated `fulfillment` connection type

Measured 2026-12-06 against the live project `quxkresmbyfgfzaemadj` (the id in
`.env.local`; the brief's `quxkresmfybgfzaemadj` transposes two letters) and the
tree at `64c486d`, in an isolated worktree.

## 1. What the corpus held

Exact counts, `select id, count('exact'), head: true`, not a `.select()` that
PostgREST caps at 1,000 rows:

| `connection_type` | rows |
| --- | ---: |
| `thematic` | 341,040 |
| `parallel` | 13 |
| `allusion` | 3 |
| `fulfillment` | 6 |
| `direct-quote` | 0 |
| **total** | **341,062** |

`verified = true`: **0** rows of any type, including fulfilment. The type has
never carried a checked row.

## 2. The six rows, and why each is mistyped

All six are `source = 'api_generated'`, `verified = false`, and were written in
two batches on 2026-12-06 (not one, as the brief said): John 3:16 at
**06:28:07 UTC**, Psalms 23:1 at **06:52:23 UTC**.

| id | source → target | strength | verdict |
| --- | --- | --- | --- |
| `be62e3fc-b71f-4689-a96d-5493dfa5f92d` | John 3:16 → Revelation 21:4 | weak | shared theme (God's love / the final wiping of tears), not a prediction |
| `20dfc0b0-0338-40d0-863e-8111277d7252` | Psalms 23:1 → John 10:11 | strong | shared shepherd imagery; duplicates an OpenBible `thematic` row |
| `190624ac-2a5a-4122-91fe-917db98063a4` | Psalms 23:1 → John 10:14 | strong | same; duplicates an OpenBible `thematic` row |
| `49d40721-a699-4d1f-bcdb-7bd0b124934a` | Psalms 23:1 → 1 Peter 2:25 | strong | same; duplicates an OpenBible `thematic` row |
| `73bdb1ad-5022-4ebd-8a67-ee579337a552` | Psalms 23:1 → Hebrews 13:20 | strong | same; duplicates an OpenBible `thematic` row |
| `f5e0e4f3-74c7-4147-98c0-fe18f1ecbaca` | Psalms 23:1 → Revelation 7:17 | strong | same; duplicates an OpenBible `thematic` row |

"The LORD is my shepherd" makes no claim about a future shepherd. John 10:11,
10:14, Hebrews 13:20, 1 Peter 2:25 and Revelation 7:17 all reuse the image; none
reports a prediction coming true. John 3:16 does not predict Revelation 21:4
either.

## 3. Can a machine tell a prediction from shared imagery? No.

Two facts settle it:

1. **The code has no check.** `mapConnectionType` was a substring matcher:
   anything containing `fulfill` or `prophecy` became `fulfillment`, with no
   requirement that one side be a prediction. The prompt offered the type with
   no definition of it. The save path records `verified = false` and nothing
   ever regrades it (0 verified rows in 341,062).
2. **The obvious structural test is wrong.** Psalms 23:1 is Old Testament and
   John 10:14 is New, so "OT source, NT target" would bless all five shepherd
   rows. The type needs the first text read *as* a prediction, which is a claim
   about authorial intent, not a property of the two references. The model
   demonstrably cannot make that distinction: six out of six emissions in one
   day were shared imagery.

## 4. Decision: option 1, with the curated block kept

`fulfillment` is removed from the generated vocabulary. The prompt offers only
`direct-quote`, `allusion`, `thematic` and `parallel`
(`GENERATED_CONNECTION_TYPES`); a model that still emits `fulfill*` or
`prophecy` is stored as `thematic` and the model's claim and reason are written
to `cross_references.notes` (`mapGeneratedConnectionType`,
`demotedConnectionTypeNote`). The type stays valid in the schema and the
database because the curated block holds real pairs: Isaiah 53:5 → 1 Peter 2:24
and Matthew 8:17, and Revelation 21:4 → Isaiah 25:8.

Option 2 (keep the type behind a prediction/fulfilment shape gate) was refused:
a shape check validates that the model named two fields, not that the claim is
true. It would have passed "prediction: The LORD is my shepherd; fulfilment:
I am the good shepherd" without noticing the category error, and there is no
verifier for cross-references to catch it afterwards.

The same error was in the curated block: Psalm 23:1 → John 10:11 was typed
`fulfillment` there too, and is now `thematic`. A curated row is not
automatically right, and the type is only useful if the rows that keep it are.

Reserving the type for curated rows only works if a curated row is identifiable.
It was not: `saveCrossReferenceRows` stamped every insert `source = 'api_generated'`,
so the curated pair Isaiah 53:5 → 1 Peter 2:24 would have looked like model
output and the reclassification check would have flagged it. The curated block's
rows now carry `curated: true` (validated by `CrossReferenceSchema`) and the save
path writes `source = 'curated'` for them, which the column comment already
names. A row with `connection_type = 'fulfillment'` and `source != 'curated'`
is now a precise defect, not a judgement call.

## 5. Clearing the six rows

The proposal is `docs/sql/2026-12-06-reclassify-fulfillment-cross-references.sql`.
`scripts/check-mistyped-cross-references.ts` reports the count and prints the
statements with the live ids.

**Applied 2026-12-06** through
`scripts/apply-fulfillment-reclassification.ts`, which performs the same steps
over PostgREST: there is no psql or DDL channel in this environment
(`POSTGRES_URL` and `POSTGRES_URL_NON_POOLING` both fail with `28P01`, and no
Supabase MCP is mounted), and the change is row-level DML, so the service role
is sufficient. The script dry-runs by default and takes `--apply`.

Measured, before → after:

| measure | before | after |
| --- | ---: | ---: |
| `cross_references` rows | 341,062 | **341,057** |
| `connection_type = 'fulfillment'` | 6 | **0** |
| `thematic` | 341,040 | **341,041** |
| generated rows typed `fulfillment` | 6 | **0** |

Five rows were retired and one reclassified. No link was lost: all five
surviving OpenBible `thematic` rows carry the generated `target_text` that had
been stored only on the duplicate (measured after the write — `John 10:11`,
`John 10:14`, `1 Peter 2:25`, `Hebrews 13:20` and `Revelation 7:17` all read
`text: YES`), and the reclassified `John 3:16 → Revelation 21:4` keeps its own.
A second `--apply` reports `nothing to do: no fulfilment rows remain`, so the
script is idempotent.

**The type is now vacant, and that is the correct state rather than a gap.**
Measured after the write: `connection_type = 'fulfillment'` is **0** rows and
`source = 'curated'` is **0** rows. The curated block's genuine fulfilments are
held in code, not in the table, and the connections themselves are present under
`thematic`: `Isaiah 53:5 → 1 Peter 2:24-25` and `Revelation 21:4 → Isaiah 25:8`
both read `openbible/thematic`. So nothing a reader can see was lost, and the
type is empty because no curated row has ever been persisted — which the
read-no-longer-writes change keeps true, since a request may not write. An
operator wanting `fulfillment` populated must write the curated pairs through an
explicit, authenticated path (`source = 'curated'`), not expect the generator to
produce them.

One row (John 3:16 → Revelation 21:4) has no `thematic` counterpart and is
reclassified in place. The other five cannot be: `cross_references` has
`UNIQUE (source_reference, target_reference, connection_type)`, and each pair
already has a correctly typed `thematic` row imported from OpenBible. An
`UPDATE` would collide with it. Those rows are duplicates of a link that
already exists, so the proposal copies their `target_text` into the surviving
row and deletes the duplicate. No link is lost: the same source and target stay
connected, under the same type, with better provenance.

Why reclassify rather than delete at all: a shared-image link is still a useful
link; the defect is the label, not the connection. Delete is used only where
reclassification is impossible and the correct row already exists.

## 6. Found, not fixed here: a read writes to the corpus (fixed the same day; see the correction)

`getCrossReferences` always runs the AI generator on a cache miss and saves the
result (`source = 'api_generated'`, `verified = false`) in step 4, regardless of
whether the database already holds rows for the reference. There is no explicit
"generate" action and no auth gate.

- `POST /api/research` runs the research orchestrator, whose
  `get_cross_references` tool calls `getCrossReferences`. A normal user search
  that reaches the tool writes rows.
- `/search?q=<verse>&tab=crossrefs` mounts `CrossReferenceGraphEnhanced` inside
  `<TabsContent value="crossrefs">`; its `useEffect` posts to
  `/api/research/crossrefs`, which calls `getCrossReferences`. A plain page view
  of the Cross-Refs tab on a detected verse writes rows (Radix mounts the
  active tab, and `defaultValue` comes from the URL).
- The in-process cache is 24 hours (`CROSSREF_TTL`), so a repeat within one
  instance is free, but every fresh instance or 24-hour window regenerates.

Measured: five probes on 2026-12-06 wrote **50** `api_generated` rows —
`1 Corinthians 13:4-7` 20, `John 3:16` 13, `Psalms 23:1` 17 — between 06:14:49
and 06:52:23 UTC. Automated crawling of the app would mutate the corpus.

This is recorded, not fixed here. A fix needs a decision about whether a read
may write at all, and it should not be smuggled into a taxonomy change.

**Dated correction, 2026-12-06 (same day).** It was fixed, by a separate commit
that made exactly the decision this section deferred: `8a45e5e` (merged as
`25875b1`) stops `getCrossReferences` persisting anything — the generator still
runs so the reader sees the same rows in the same order, but it returns them
only. The write is now a distinct named method, `persistGeneratedCrossReferences`,
behind `POST /api/admin/cross-references/regenerate`, which fails closed (503
when `AIV_REGENERATE_SECRET` is unset, else 401). It is a separate method rather
than a flag, so a display caller cannot turn a read into a write by passing one.
The 50-row measurement above, the "crawl would mutate the corpus" statement and
the present-tense claims about `/search?tab=crossrefs` and `/api/research` are
therefore **historical**: they describe the tree this section was measured on, not
the current one. Do not restate them as live behaviour. The taxonomy change and
the read/write split stayed separate commits, which is what this section asked
for. Evidence: `tests/services/cross-reference-read-no-write.test.ts` (a read
performs zero upserts) and the `8a45e5e` row in `docs/OPEN_TASKS.md`.

## 7. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,777 passed / 7 skipped in 319 files**, against a
  baseline of 4,752 / 7 in 318 files (+25 tests, the new file).
- `npm run lint`: see the branch report.
- `npx vitest run tests/seo/`: see the branch report.
- Sitemap: no route or sitemap source changed; still 29,151.
