# Five Song of Songs verses served, and six Luke rows given real provenance

Date: 2026-11-17. Project `quxkresmbyfgfzaemadj` (`veritas`). Head at task
start `073a43b` ("Merge cache metadata on generated-translation writes").
Provider list price used for the ledger: $0.27/M input, $1.10/M output.

Two gaps were left open by the 2026-11-16 repair batches. This run closes
both through the ordinary AIV route, and records a third finding as
verification only.

## 1. Song of Songs 2:17, 5:14, 5:15, 5:16, 8:14 — absent, now served

### Before

English Song of Songs has **117** verses (`lib/bible/chapter-verse-counts.ts`:
`17, 17, 11, 16, 16, 13, 13, 14`). The cache held **112** real rows plus the
65 quarantined phantoms. The five missing references were verified absent
before any write:

```sql
select count(*) from public.cached_translations
where reference in ('Song Of Songs 2:17','Song Of Songs 5:14',
                    'Song Of Songs 5:15','Song Of Songs 5:16','Song Of Songs 8:14');
-- 0
```

Each is a canon verse and each has a complete contiguous oracle. The check
mapped the English coordinate through `englishToHebrewVerse` (chapters 2, 5
and 8 do not move; only 6:13/7:1–13 do) and required positions
`1..n` with no gap or duplicate:

| reference | stored coordinate | tokens | positions |
| --- | --- | --- | --- |
| Song Of Songs 2:17 | 2:17 | 16 | 1–16 |
| Song Of Songs 5:14 | 5:14 | 10 | 1–10 |
| Song Of Songs 5:15 | 5:15 | 11 | 1–11 |
| Song Of Songs 5:16 | 5:16 | 10 | 1–10 |
| Song Of Songs 8:14 | 8:14 | 11 | 1–11 |

No oracle was missing, so no verse was left unserved and no text was invented.

### Generation

`scripts/fill-aiv-provenance-gaps.ts --song` calls
`app/api/translation/ai/route.ts` in-process with `x-aiv-regenerate`, exactly
as `scripts/repair-song-of-songs.ts --regenerate` did. The write goes through
`save_cached_translation`, so `original_text`, transliteration, English,
insights, word studies, `promptVersion`, `sourceTextHash` and the
`aiv-12` verification report all come from the one write path. The mode is
INSERT-only: it refuses to start if any target already has a row.

**Spend: $0.0126** (5 provider calls, 20,396 prompt + 6,419 completion
tokens; journal at `/tmp/aiv-provenance-gaps-usage.jsonl`). The $1 cap was not
approached.

### After

Every row is `provenance=current`, `promptVersion=aiv-3`, verification
`origin=generated`, and carries three insights and 6–10 word studies.

| reference | id | sourceTextHash | grade | checked/matched |
| --- | --- | --- | --- | --- |
| 2:17 | `f2a3e659-13e8-4816-8cca-e0cd8120c85d` | `20ac92818834e850021c6fc84d46dd9c4357e1b8a57e72694b85df76558e175d` | partially_verified | 22/20 |
| 5:14 | `06016ccb-bdf7-4a6c-9d8a-e24223494e2f` | `fc1c629f8c3d0f7543e54ad3e40dfb819f270fa096a78848d2cbb35a1813d5ec` | partially_verified | 31/27 |
| 5:15 | `46fbfc91-0744-49ff-b8d1-9123f6cfe3f6` | `610d8b339ea36be9ef2a588bcee5e3d04e85b7db9fbed28861ffd270dffd54c0` | partially_verified | 19/14 |
| 5:16 | `eeafd615-f542-4ab9-8e26-d35ec2699ac8` | `a8dd44843504096401cd1752c6428162a93fdeddab2b6865f3779100c638d025` | partially_verified | 16/15 |
| 8:14 | `7230a98c-6d27-4e2f-af93-58cf89d26579` | `adfe77aca14358abdf51a7c7236fdda46de4fcc5d04ea40af3c6470c764413d4` | partially_verified | 24/18 |

- **2:17** — `עַ֤ד שֶׁ/יָּפ֨וּחַ֙ הַ/יּ֔וֹם וְ/נָ֖סוּ הַ/צְּלָלִ֑ים סֹב֩ דְּמֵה לְ/ךָ֨ דוֹדִ֜/י לִ/צְבִ֗י א֛וֹ לְ/עֹ֥פֶר הָ/אַיָּלִ֖ים עַל הָ֥רֵי בָֽתֶר`
  - transliteration `ad pu.ach yom nus tse.lel sa.vav da.mah dod tse.vi o o.pher ay.yal al har be.ter`
  - "Until the day breathes and the shadows flee, turn, my beloved, be like a gazelle or a young stag on the mountains of Bether."
- **5:14** — `יָדָי/ו֙ גְּלִילֵ֣י זָהָ֔ב מְמֻלָּאִ֖ים בַּ/תַּרְשִׁ֑ישׁ מֵעָי/ו֙ עֶ֣שֶׁת שֵׁ֔ן מְעֻלֶּ֖פֶת סַפִּירִֽים`
  - transliteration `yad ga.lil za.hav ma.le tar.shish me.eh e.shet shen a.laph sap.pir`
  - "His hands are rods of gold set with beryl; his belly is a plate of ivory encrusted with sapphires."
- **5:15** — `שׁוֹקָי/ו֙ עַמּ֣וּדֵי שֵׁ֔שׁ מְיֻסָּדִ֖ים עַל אַדְנֵי פָ֑ז מַרְאֵ֨/הוּ֙ כַּ/לְּבָנ֔וֹן בָּח֖וּר כָּ/אֲרָזִֽים`
  - transliteration `shoq am.mud shesh ya.sad al e.den paz mar.eh le.va.non ba.char e.rez`
  - "His legs are pillars of marble set on bases of pure gold; his appearance is like Lebanon, choice as the cedars."
- **5:16** — `חִכּ/וֹ֙ מַֽמְתַקִּ֔ים וְ/כֻלּ֖/וֹ מַחֲּמַדִּ֑ים זֶ֤ה דוֹדִ/י֙ וְ/זֶ֣ה רֵעִ֔/י בְּנ֖וֹת יְרוּשָׁלִָֽם`
  - transliteration `chekh mam.taq kol mach.mad zeh dod zeh re.a bat ye.ru.sha.laim`
  - "His mouth is sweetness itself, and he is altogether desirable. This is my beloved, and this is my friend, O daughters of Jerusalem."
- **8:14** — `בְּרַ֣ח דּוֹדִ֗/י וּֽ/דְמֵה לְ/ךָ֤ לִ/צְבִי֙ א֚וֹ לְ/עֹ֣פֶר הָֽ/אַיָּלִ֔ים עַ֖ל הָרֵ֥י בְשָׂמִֽים`
  - transliteration `barach dod da.mah tse.vi o o.pher ay.yal al har be.sem`
  - "Flee, my beloved, and be like a gazelle or a young stag upon the mountains of spices."

### Count change, and proof no existing row moved

The five INSERTs took the table from **29,393 → 29,398** rows (the run
recorded `count_before: 29393`, `count_after: 29398`). The five are the only
rows the run created; each has a new id and `inserted: true` in
`docs/audits/2026-11-17-aiv-provenance-gaps-song.json`.

Before writing, a digest of **identity + prose** was taken for every
pre-existing row (`id, reference, source_language, ui_language,
translation_style, generation_mode, original_text, transliteration,
translation, insights::text, word_studies::text`) into
`public._aiv_song_gap_baseline`. Read back immediately after the run:

```
before_rows 29393 | matched 29393 | changed_existing 0 | new_rows 5
before_table_digest e136d9d30caf5db52b24ad79e13438bd
after_existing_digest e136d9d30caf5db52b24ad79e13438bd
```

`changed_existing = 0` and the two aggregate digests are byte-identical: no
pre-existing row's identity or prose was touched by the Song run. Only INSERTs
occurred.

(After that measurement the deliberate work in sections 2 and 3 changed
exactly six Luke rows and two read-path rows; a sibling
`scripts/warm-canon-cache.ts` worker also inserted unrelated missing canon
rows concurrently — for example 1 Chronicles 12:10–12:23. Those are not this
run's writes: a later re-diff of the same baseline reports exactly the six
Luke rows plus Ezra 6:7 and 2 Chronicles 25:17, and no other pre-existing row.)

### Quarantine re-check

- Rows with `metadata.unservable = true`: **65**, unchanged.
- `Song Of Songs 1:18` through the route: **404** —
  "Song Of Songs 1 only has 17 verses. Song Of Songs 1:18 does not exist."
- The five new rows serve on the cache path: `200`, `cached: true`, each with
  a verification ledger.

## 2. Luke 8:14–8:19 — regenerated, so the hash is genuine

### The gap

Six Greek rows written `2026-11-16T06:44` carry `promptVersion: "aiv-3"`,
`promptFingerprint` and `originalTextDerivation.verdict: "generated"`, but no
`metadata.sourceTextHash`. `aivSourceTextProvenance` therefore reads them as
`legacy`, and their stored verification reports were `origin:
"cache-recheck"` (a re-check, not the generation that wrote the prose).

Every stored `original_text` is byte-identical to the current
`greek_occurrences` join for its verse, so the source had not moved. That
does **not** license a backfilled hash: it proves the oracle matches today,
not which string the model saw on 2026-11-16. A hash can only be honest when
it is written by the generation that saw the text.

### Decision: (a) regenerate all six

The six English verses were accurate readings of the Greek — a regenerate
that changed nothing meaningful would buy only a stamp. But the cohort was
not merely unstamped: `Luke 8:17` read `contradicted` because an earlier
verifier had removed a quotation from `insights[1]` (`strippedBy: aiv-4`),
and every row's report was an origin `cache-recheck`. Regeneration is the only
way to get a genuine `sourceTextHash` *and* a generation-origin report, and
at $0.009 it is cheaper than carrying six un-attributable rows.

**Spend: $0.0090** (6 calls; journal was reset per run id, totals recorded in
`docs/audits/2026-11-17-aiv-provenance-gaps-luke.json`).

### Old vs new

Meaning did **not** change in any of the six. The differences are wording,
tense and punctuation:

| ref | old English | new English | meaning changed? |
| --- | --- | --- | --- |
| 8:14 | "…these are the ones who **hear**…" | "…these are the ones who **have heard**…" | no — aspect only |
| 8:15 | "…bear fruit with **patient endurance**." | "…bear fruit with **perseverance**." | no — same sense of ὑπομονή |
| 8:16 | identical | identical | no |
| 8:17 | "…nor is anything **secret**…come to **light**." | "…nor is anything **concealed**…come into the **open**." | no — synonym pair |
| 8:18 | "**Therefore take heed how you hear. For** whoever has…" | "**Take heed, therefore, how you hear; for** whoever has…" | no — punctuation |
| 8:19 | "his mother and **his** brothers" | "his mother and brothers" | no — the possessive is implied by αὐτοῦ |

The English was therefore not wrong, and no correction is being claimed. What
changed is provenance and grading: all six now read `provenance=current` with
a real hash and `origin=generated`, and `Luke 8:17` moved from `contradicted`
to `partially_verified` (24/24) with a fresh report. Hashes:

| reference | sourceTextHash | grade |
| --- | --- | --- |
| Luke 8:14 | `1150ac244c347616f74b5fdc29686af3ab8c3aeae9cc9254c273c070b449a2f5` | partially_verified |
| Luke 8:15 | `52687408051594e71a0581ce85a5941a3dd6cf1127c178bfb646468363a1dfe7` | verified |
| Luke 8:16 | `6005f9f3610cc58bd08d0967f0110bc5216e990e4a340c4666cfc4afec7373cd` | verified |
| Luke 8:17 | `9e10411480629df1be747b105dcce0fc99b57bd6f65e4b00e3e11c49ac2b0e80` | partially_verified |
| Luke 8:18 | `701a41345e91291fd9682ccc158d936d2b20f452e59604f31dfbc02b3b58cd7b` | verified |
| Luke 8:19 | `cfcdfeb453c00b9038798c4ba25bcd38c3b11b42efbac0a64b907add3089f2e2` | verified |

The row count did not move during this run (`count_before: 29400`,
`count_after: 29400`): regeneration updates the six existing rows and inserts
nothing.

## 3. Ezra 6:7 and 2 Chronicles 25:17 — `needsRegeneration` (verified)

Read through the route after `073a43b`; both are cache hits
(`cached: true`, `origin: cache-recheck`, no model call):

| reference | needsRegeneration | sourceTextHash | derivation verdict | original_text rewritten |
| --- | --- | --- | --- | --- |
| Ezra 6:7 | `true` | **absent** | `restored` (oracle 15 vs stored 11) | yes, on the first read |
| 2 Chronicles 25:17 | `true` | **absent** | `restored` (oracle 17 vs stored 16) | yes, on the first read |

Verdict: **verified, not a bug.** The read path records the regeneration
request without claiming a source the English was not built from. The second
read found the derivation marker current, rewrote nothing, and kept the flag.
The `translation` column was unchanged on both.

## Tests and build

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **192 files, 2,782 tests passed** — the pinned baseline.
- `npm run build`: **succeeded on the first invocation** (exit 0); no advisory
  retry was needed.

Re-run after the docs-only follow-up: `tsc` exit 0, the same 192 files and
2,782 tests, and `npm run build` exit 0 on the first invocation.

## Live verification

Deployment `dpl_DsguWFaoPRWjZiwZt52rb7bSu8Xd` (production, commit
`ae3fbfce27bc33ad83be93ae47ccd0755ca9df26`, state READY) was polled until
`READY` after the push. The check is the response body, not the build badge:
`POST https://www.veritasapp.au/api/translation/ai` with
`{"passage": "<reference>", "sourceLanguage": "hebrew",
"translationStyle": "theological", "mode": "auto"}` (`passage` is the field
the route reads; the stored `reference` is passed in it):

| reference | HTTP | `cached` | grade | served English |
| --- | --- | --- | --- | --- |
| 2:17 | 200 | true | partially_verified | Until the day breathes and the shadows flee, turn, my beloved, be like a gazelle or a young stag on the mountains of Bether. |
| 5:14 | 200 | true | partially_verified | His hands are rods of gold set with beryl; his belly is a plate of ivory encrusted with sapphires. |
| 5:15 | 200 | true | partially_verified | His legs are pillars of marble set on bases of pure gold; his appearance is like Lebanon, choice as the cedars. |
| 5:16 | 200 | true | partially_verified | His mouth is sweetness itself, and he is altogether desirable. This is my beloved, and this is my friend, O daughters of Jerusalem. |
| 8:14 | 200 | true | partially_verified | Flee, my beloved, and be like a gazelle or a young stag upon the mountains of spices. |

`Song Of Songs 1:18` on the same deployment: **404**, body
`{"success":false,"error":"Verse out of range","message":"Song Of Songs 1 only has 17 verses. Song Of Songs 1:18 does not exist."}`.

The docs-only follow-up commit `876f74b` built as
`dpl_FUPPP4RL7drMKAxtyG4HKcTNxgPA` (production, READY). The same six requests
were replayed against the alias on that deployment: the five references again
answered `200` with `cached: true` and `partially_verified`, and 1:18 again
answered `404`. The asset hashes are unchanged between the two deployments
because only this document differs.

The scratch digest table `public._aiv_song_gap_baseline` was dropped after the
final comparison; the numbers above are its recorded result.

The sibling `scripts/warm-canon-cache.ts` run that warmed the remaining 2,023
canon verses is recorded in `docs/audits/2026-11-17-full-canon-warm.md`.
