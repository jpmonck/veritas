# Empty references: pre-warming the 233 slots the repair vacated

> **Superseded by the 2026-11-19 reconciliation:** the "306 homes still answer" discussion below is moot — the canonical gap is 0 of 31,086 references (measured 2026-11-18; the 2026-11-19 work changed metadata only, not row count).

2026-11-18. Script `scripts/warm-empty-references.ts`. State
`docs/audits/2026-11-18-empty-reference-prewarm.json`. Production evidence
`docs/audits/2026-11-18-empty-reference-prewarm-production.json`.

## Headline

| | |
|---|---:|
| references warmed / attempted | **233 / 233** |
| generation failures | **0** |
| spend (usage journal, 233 calls) | **$0.5497** (cap $0.60) |
| rows added | **233** (31,121 → **31,354**) |
| existing rows whose prose moved | **0** |
| canonical references with no row after | **0** of 31,086 |

233 calls produced 233 rows: no retry was billed. The average, $0.00236/row, is
in line with the $0.0022 estimate and the prior warm's $0.00217.

## 1. Pre-warming the audited 193

`docs/audits/2026-11-18-neighbouring-verse-verification.json` lists exactly 193
references under `empty`: they had no cache row of their own because the row at
their key carried a neighbour's verse and was correctly deleted. They are cache
misses — the route generates the right verse on first read — but that first read
was cold, which is the latency this batch exists to remove.

The script copies `scripts/warm-canon-cache.ts`'s conventions rather than
changing that script's default behaviour:

- **`sourceLanguage: "hebrew"` is named explicitly.** The reader sends `hebrew`
  for the whole Old Testament, and every Daniel/Ezra row in the table carries
  `source_language = hebrew` even where the text is Aramaic. An `auto` request
  looks up a different key, misses, and pays for a row of the wrong shape.
- **`x-hot-passage-warm: 1`** on every request, so the hot-passage seeder cannot
  fire. No `x-aiv-regenerate`: these are empty slots, not replacements.
- **Watchdog.** Each attempt races a 240 s timer; the timer is cleared in
  `finally`, and `process.exit(0)` ends the process. An uncleared handle keeps
  the Node event loop open and hangs the batch — the bug that bit the canon warm
  twice.
- **Resume by state, never by a progress marker.** Every outcome is written to
  the committed state file after the row; live state is re-read immediately
  before every call, so a concurrent insert is adopted instead of re-paid.
- **Spend is journaled per provider reply** (`scripts/lib/aiv-usage`) and the
  pre-call gate checks the journal, not a running counter.
- **Run in the foreground**, one deliberate `--limit=1` smoke row first, then
  the remaining 192 at concurrency 4.

| run | targets | generated | failed | rows | digest after |
|---|---:|---:|---:|---:|---|
| smoke | 1 | 1 | 0 | 31,122 | `c8109e55…0a020a` |
| batch | 192 | 192 | 0 | 31,314 | `f06c31fb…91b02f0` |

## 2. The left-join found 40 more vacated labels

Part 2's independent audit is not the verification JSON's `empty` list: it
rebuilds the canonical English reference list the app actually serves —
`englishCanon` in `warm-canon-cache.ts` (the WEB chapter map from
`expectedVerseCount`, filtered to references whose stored verse exists through
`englishToHebrewVerse` / `englishToGreekVerse`) — and left-joins
`cached_translations` on `reference` alone, every style, section type and
language. Canonical references: **31,086** (23,144 Hebrew + 7,942 Greek).

After the 193 were warmed, that join still reported **40** canonical references
with no row at all. They are not a new defect and they are not wrong text. They
are the same cold-read class one step outside the repair's own proof: each was
vacated by a delete or a move recorded in
`2026-11-18-neighbouring-verse-repair.json`, and each such operation is one of
the triage's `assignments` — the 82 rows the audit declared it could not
adjudicate — not one of the 293 rows in `triage.plan` that the verifier
enumerated. The repair's "306 distinct homes still answer" statement is true of
the *homes the content belongs to*; it does not claim that every label the
assignment class vacated still answers, and 40 did not.

Examples, taken straight from the ledger:

| vacated reference | repair operation | operation's target |
|---|---|---|
| `1 Chronicles 6:39`, `6:40`, `6:52` | delete — duplicate | the stored verse's correct home already answered |
| `Job 41:3` | delete — duplicate | `Job 41:11` still answers |
| `1 Kings 5:18` | move | `1 Kings 5:4` |
| `Daniel 4:15`, `4:29`, `4:30`, `4:6` | move | `Daniel 4:18`, `4:32`, `4:33`, `4:9` |
| `Psalms 52:2` | delete — superscription | the row held the unnumbered heading; English 52:2 is a real verse |

The full 40, from the first canonical-gap measurement:

`1 Chronicles 6:39, 6:40, 6:52`, `1 Kings 5:18`, `Daniel 4:4, 4:5, 4:6, 4:13,
4:15, 4:22, 4:23, 4:28, 4:29, 4:30`, `Exodus 8:5, 8:17`, `Ezekiel 21:3, 21:5,
21:15, 21:24, 21:28, 21:32`, `Job 41:3, 41:20`, `Leviticus 6:2, 6:5, 6:11,
6:21`, `Nehemiah 4:1, 4:2, 4:6, 4:9, 4:14, 4:16`, `Numbers 17:5`,
`Psalms 52:2`, `Zechariah 2:2, 2:7, 2:9, 2:12`.

Because these are the same reader-facing cold slot as the audited 193 and the
whole task stayed under the single approved $0.60 ceiling, they were adopted into
the same batch (`--include-gaps`) rather than left cold. That expanded the
target from 193 to 233; it is recorded in the state file (`canonical_gap_before`)
and here, not buried.

The canonical join is now **0**:

| | before this task | after the 193 | after the 233 |
|---|---:|---:|---:|
| canonical references | 31,086 | 31,086 | 31,086 |
| with no row at any style/language/mode | **233** | **40** | **0** |

The 17 `no-oracle` references the builder excludes are not gaps: they are the
critical-text omissions (`Acts 8:37`, `John 5:4`, …, which the route refuses by
design) plus `Nehemiah 7:68`, which has no Hebrew verse.

## Verification of every warmed row

Read-only (`--verify`), for all 233, against `SupabaseClaimOracle` at the
reference's own English coordinates:

| check | result |
|---|---|
| `original_text` token sequence is a subsequence of the oracle | **233 / 233** |
| source class | **233 `exact`** — byte-for-byte after folding, no `short`, `long`, `mismatch` or `no-oracle` |
| `sourceTextHash` current | 233 |
| `promptVersion = aiv-3` | 233 |
| verification report current, `origin: generated` | 233 |
| `needsRegeneration` | 0 |
| one reader-key row answers the reference | 233 |

The "English renders vocabulary the oracle lacks" check is the same
discriminative test the neighbouring-verse verifier uses: two or more words
unique to the adjacent verse's lexicon glosses, at a higher rate than the verse's
own unique vocabulary. It is applied to the previous **and** next verse.

One row tripped the heuristic, and it is a false positive, not a bad generation:

| reference | flag | adjudication |
|---|---|---|
| `2 Samuel 19:39` | `2/251` words unique to 19:40 (`places`, `returned`) vs `1/134` own | source is `exact` (13/13 tokens); the English is 19:39: "Then all the people crossed over the Jordan… the king kissed Barzillai and blessed him, and he returned to his own place." Both hits render the verse's own `וַיָּשָׁב` ("returned") and `לִמְקֹמוֹ` ("to his place"); 19:40's unique content (Gilgal, Chimham, Judah, Israel) is absent. The lexicon entries for the own tokens gloss them "turn back"/"standing place", so the exact English words appear only in the neighbour's vocabulary. |

Three gloss-floor warnings are the documented short-word artefact, not failures:
`2 Kings 12:15` (0.235), `Deuteronomy 23:15` (0.300), `Numbers 30:15` (0.333).
Their English reads exactly right ("did not require an accounting… for they dealt
faithfully"; "You shall not hand over to his master a slave who has escaped…";
"then he shall bear her guilt"), and each source is `exact`.

No prose was written or patched by hand.

## Digest and blast radius

Canonical prose digest (identity + `original_text`, `transliteration`,
`translation`, `insights`, `word_studies`), measured before the first call and
after the last:

| point | rows | prose digest |
|---|---:|---|
| before (inherited from `4a0952b`) | 31,121 | `4f40163d2d9e24715c80f560df2ca60cea7a5abd5b508c35159882542dee692f` |
| after the 193 | 31,314 | `f06c31fb2a256583c21d8e466c16464eb7f3cb2ba5f9435f41dc17a6e91b02f0` |
| after the 233 | **31,354** | **`1a89950cc7e5b943c305e8d34e39935eaba19bdd7f22e99f5d937e73d7c560d7`** |

Each run compared the full pre-run `id → prose digest` map with the post-run map:
**0 existing ids moved, 0 deleted**, and the added ids were exactly the targets
(`unexpected_added: []` in all three runs). The digest moved only because rows
were appended; every pre-existing row's prose is byte-identical. The production
probes after the batch (below) also left the prose digest unchanged, since cache
hits write only usage/last-accessed/metadata.

## 3. Production spot-check of relabelled verses

Method: `POST https://www.veritasapp.au/api/translation/ai` with
`sourceLanguage: "hebrew"` named, `translationStyle: "theological"`,
`mode: "auto"`, `uiLanguage: "en"`, and `x-hot-passage-warm: 1`. Every
reference was first checked in the database to have exactly one reader-key row,
not `unservable` and not a stored fallback; the probe loop aborts on the first
`cached !== true`. Result: **23 / 23 HTTP 200, `cached: true`**, served English
**byte-identical to the stored `translation`** in every case, **$0** spend.

| reference | served English (identical to stored) | verdict |
|---|---|---|
| `Psalms 41:7` | All who hate me whisper together against me; against me they devise evil. | English 41:7 |
| `Psalms 41:8` | The word of Belial is firmly established, and he who lies down will not rise again. | English 41:8 |
| `Psalms 41:9` | Even my close friend, in whom I trusted, who ate my bread, has lifted up his heel against me. | English 41:9 |
| `Psalms 30:10` | Hear, O LORD, and be gracious to me; O LORD, be my helper. | English 30:10 |
| `Psalms 30:11` | You have turned my mourning into dancing; you have loosed my sackcloth and girded me with joy. | English 30:11 |
| `Psalms 30:12` | So that my glory may sing praise to You and not be silent; O LORD my God, I will give thanks to You forever. | English 30:12 |
| `Job 41:3` | Will he multiply supplications to you? Will he speak soft words to you? | English 41:3 |
| `1 Samuel 24:12` | May the LORD judge between me and you, and may the LORD avenge me on you; but my hand shall not be against you. | English 24:12 |
| `1 Samuel 24:13` | As the ancient proverb says: 'From the wicked comes forth wickedness,' but my hand shall not be against you. | English 24:13 |
| `Micah 5:1` | Now, O daughter of troops, gather yourself in troops! A siege has been set against us. With a rod they strike the judge of Israel on the cheek. | English 5:1 (from MT 4:14) |
| `Jonah 2:10` | And the LORD commanded the fish, and it vomited Jonah out onto the dry land. | English 2:10 (from MT 2:11) |
| `Genesis 32:32` | Therefore, the children of Israel do not eat the sinew of the thigh-vein which is upon the hollow of the thigh, unto this day; because he touched the hollow of Jacob's thigh in the sinew of the thigh-vein. | English 32:32 (from MT 32:33) |
| `Exodus 22:1` | If a man steals an ox or a sheep and slaughters it or sells it, he shall pay five cattle in place of the ox and four sheep in place of the sheep. | English 22:1 (from MT 21:37) |
| `Psalms 108:13` | Through God we shall do valiantly, and He will trample down our enemies. | English 108:13 (from MT 60:14) |
| `Psalms 22:8` | Roll your burden upon the LORD, and He will deliver him; He will rescue him, for He delights in him. | English 22:8 |
| `Numbers 30:12` | But if her husband indeed annuls them on the day he hears them, then every utterance of her lips concerning her vows and her binding obligations of self-denial shall not stand; her husband has annulled them, and the LORD will forgive her. | English 30:12 |
| `Deuteronomy 29:22` | Then the generation to come, your children who will rise up after you, and the foreigner who comes from a distant land, will see the plagues of that land and the diseases with which the LORD has afflicted it. | English 29:22 |
| `Psalms 68:20` | God is the God of deliverances; and to the Lord YHWH belong escapes from death. | English 68:20 |
| `Psalms 5:11` | But let all who take refuge in You rejoice forever; may You shelter them, and let those who love Your name exult in You. | English 5:11 |
| `Daniel 6:3` | Then this Daniel distinguished himself above the chief ministers and satraps because an extraordinary spirit was in him, and the king intended to establish him over the whole kingdom. | English 6:3 |
| `Hosea 2:15` | And I will give her vineyards from there, and the Valley of Achor as a door of hope; and she shall respond there as in the days of her youth, and as in the day when she came up out of the land of Egypt. | English 2:15 |
| `2 Samuel 19:7` | Now therefore, arise and go out, and speak to the heart of your servants; for I swear by the LORD that if you do not go out, not one man will stay with you this night, and this will be worse for you than all the evil that has come upon you from your youth until now. | English 19:7 |
| `Ecclesiastes 5:18` | Behold, what I have seen as good and beautiful is this: to eat and to drink and to see good in all one's labor with which he toils under the sun during the few days of his life that God has given him, for this is his portion. | English 5:18 |

The chains resolve in dependency order and read correctly at every link:

- **`Psalms 41:8 → 41:7` and `41:9 → 41:8`**: 41:7 is the enemies' whisper,
  41:8 is the "thing of Belial… he will not rise again" taunt, and 41:9 is "Even
  my close friend… has lifted up his heel against me." All three are the verses
  English prints at those numbers (MT 41:8, 41:9 and 41:10).
- **`Psalms 30:10 / 30:11 / 30:12`**: petition, "mourning into dancing",
  "my glory may sing praise" — the three consecutive English verses, in order.
- **`1 Samuel 24:12 / 24:13`**: "May the LORD judge…" then "from the wicked
  comes forth wickedness"; the slot at 24:12 was filled by the chained move of
  24:13's row after 24:13 received its own.
- The five reclaimed references serve the verse their English number names:
  `Micah 5:1` "daughter of troops…", `Jonah 2:10` "commanded the fish…",
  `Genesis 32:32` "do not eat the sinew…", `Exodus 22:1` "If a man steals an ox…",
  `Psalms 108:13` "Through God we shall do valiantly…".

`Job 41:3` is a warmed empty slot, not a relabel: the deleted duplicate left it
empty, and it now answers English 41:3 ("Will he multiply supplications…") rather
than the neighbour's 41:11 it used to serve.

**No further key defect was found.** The probes were all hits; none had to be
aborted, and no reference served a neighbour's verse.

## What this cost, and what it did not touch

| | |
|---|---:|
| calls | 233 (1 per row, no retry) |
| prompt tokens | 1,033,337 |
| completion tokens | 246,099 |
| spend at $0.27 / $1.10 per M | **$0.54971** |
| approved cap | $0.60 |

No row was deleted or relabelled. No metadata was read-modify-written: rows were
created by the route's `save_cached_translation` path, and cache-hit probes write
only usage/last-accessed through the route's existing `touchCachedTranslation`.
`hebrew_words`, `greek_words`, `aramaic_words`, `docs/audits/2026-11-17-*`,
`docs/audits/2026-11-18-neighbouring-verse-*`, `docs/audits/2026-11-18-appended-source-text*`,
`lib/verification/**`, `lib/seo/**`, `app/lexicon/**`, `components/**`,
`locales/**`, `lib/rate-limit/**` and `scripts/tmp/` were not modified.

## Open, and deliberately not changed

- **The repair's coverage proof is narrower than it reads.** It enumerates the
  293 `triage.plan` rows and the 306 homes content moved to; the 82
  `assignments` rows were repaired by the same run but not re-enumerated, so 40
  labels they vacated were invisible to the verifier's `empty` list. The cache
  consequence is fixed here; the sentence in the repair audit should be read as
  "every move *target* answers", not "every label still answers". This is a
  documentation precision issue, not a text defect.
- **The one heuristic flag** (`2 Samuel 19:39`) is recorded, with its hit words,
  in the state file's `verification` section. It is not marked
  `needsRegeneration`, because the row is source-exact and the English renders
  its own verse.
- **The three gloss warnings** are the known short-word artefact and are recorded
  as warnings, not failures.

## Reproduction

```bash
# targets + book census (read-only)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/warm-empty-references.ts --measure

# the audited 193 (paid, capped, locked)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/warm-empty-references.ts --run --concurrency=4

# the 40 canonical gaps found by part 2's left-join (paid, same cap)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/warm-empty-references.ts --run --include-gaps --concurrency=4

# verification and the independent canonical gap (read-only)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/warm-empty-references.ts --verify
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/warm-empty-references.ts --canonical-gap

# suite
npx tsc --noEmit
npx vitest run   # 201 files / 2,966 tests
```

## Files

- `scripts/warm-empty-references.ts` — scoped warm, verification and
  canonical-gap audit (new).
- `docs/audits/2026-11-18-empty-reference-prewarm.json` — per-reference
  outcomes, run records, spend, digests, the 233-row verification and the
  before/after canonical gap (new).
- `docs/audits/2026-11-18-empty-reference-prewarm-production.json` — the 23
  production probes, served and stored English side by side (new).
- `docs/audits/2026-11-18-empty-reference-prewarm.md` — this document.
