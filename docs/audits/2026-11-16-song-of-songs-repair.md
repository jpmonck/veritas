# Song of Songs: 1 Corinthians text under a Hebrew label — diagnosis and repair

Date: 2026-11-16. Project `quxkresmbyfgfzaemadj` (`veritas`). Head at task start
`cbac01b`; the repairs below were committed on top of `741874b`.

## What was wrong

All 177 `cached_translations` rows whose reference is `Song Of Songs%` held
Paul's First Epistle to the Corinthians, labelled `source_language = 'hebrew'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`, with no
verification report (`metadata = {model, fallback}` only). The references
reproduce 1 Corinthians 1:1–8:13 chapter for chapter, verse for verse:

| cache chapter | rows | 1 Corinthians chapter | verses |
| --- | --- | --- | --- |
| 1 | 31 | 1 | 31 |
| 2 | 16 | 2 | 16 |
| 3 | 23 | 3 | 23 |
| 4 | 21 | 4 | 21 |
| 5 | 13 | 5 | 13 |
| 6 | 20 | 6 | 20 |
| 7 | 40 | 7 | 40 |
| 8 | 13 | 8 | 13 |

A reader opening Song of Songs 1 got `Παῦλος … ἀπόστολος` and
"Paul, an apostle of Jesus Christ…"; Song 1:11 rendered 1 Corinthians 1:11
("Chloe's household"), Song 1:12 rendered 1 Corinthians 1:12 ("Apollos",
"Cephas").

## Root cause

Language inference resolved the book by exact string match. The reader and
`BIBLE_BOOKS` spell it `Song of Songs`; `normalizeBookName` title-cases that to
`Song Of Songs`, which is the cache key; `HEBREW_BOOKS` contained only
`Song of Solomon`, and `isSongFamily` did not exist. `isHebrewBook('Song Of
Songs')` therefore returned **false**, the ingest path classified the book as
Greek, and the AIV fallback resolved a Greek source. `hebrew_occurrences`
stores the book as **`Song of Songs`** (269 verses), so the Hebrew oracle was
reachable but never asked for under the cache spelling.

The same class of miss hit every Song lookup: `getAllPossibleBookNames` emitted
no `Song of Songs`/`Canticles` variant, `englishToHebrewVerse` did not
recognise the title-cased spelling of the book whose versification genuinely
shifts (English 6:13 = Hebrew 7:1; English 7:1–13 = Hebrew 7:2–14), and
`englishVerseRangeViolation` keyed `'song of solomon'` only.

## Step 1 — diagnosis (all 177 ids are in the appendix)

- `hebrew_occurrences.book` value discovered: **`Song of Songs`** (not
  `Canticles`, `SoS` or `Song Of Songs`). The cache key is `Song Of Songs`.
- **112** rows have a complete oracle verse: every English Song verse the cache
  covers, including the six/seven chapter shift (projected through
  `englishToHebrewVerse`).
- **65** rows do not, and cannot: the references are past the end of the real
  chapter. They exist only because 1 Corinthians' chapters are longer than
  Song's:

  | chapter | English Song verses | longest 1 Cor verse | phantom refs |
  | --- | --- | --- | --- |
  | 1 | 17 | 31 | 1:18–1:31 (14) |
  | 3 | 11 | 23 | 3:12–3:23 (12) |
  | 4 | 16 | 21 | 4:17–4:21 (5) |
  | 6 | 13 | 20 | 6:14–6:20 (7) |
  | 7 | 13 | 40 | 7:14–7:40 (27) |

  No source edition has these verses, so there is nothing to recover and
  nothing to translate. They are not a versification discrepancy: they are
  references that only exist in the book whose text was copied in.
- **5 real Song verses have no cache row at all** — `2:17`, `5:14`, `5:15`,
  `5:16`, `8:14` — because 1 Corinthians 2, 5 and 8 are shorter than Song's
  chapters at those points. They are out of scope for this repair (adding rows
  would change the table counts the task pins) and are listed under unresolved.
- Whole-table Greek-under-hebrew scan before the repair:
  `source_language IN ('hebrew','aramaic') AND original_text ~ '[Α-ω]'`
  returned **exactly the 177 Song rows and nothing else**. Both Aramaic rows
  (`Daniel 7:13` and the `box:` row) are clean.

## Step 2 — repair

### (a) Source text: 112 rows, one atomic statement

Derived `original_text` and `transliteration` from `hebrew_occurrences` ordered
by position and the linked lexicon, staged 112 rows into
`public._aiv_song_stage`, then applied a single
`UPDATE … FROM … WHERE … IS DISTINCT FROM`. **112 rows updated**; the same
statement run again updated **0** (idempotent). Read-back: 112/112 Hebrew
script, 0 Greek characters. Staging table dropped afterwards.

### (b) Translation: 112 rows through the existing AIV route

Regenerated through `app/api/translation/ai/route.ts` with
`x-aiv-regenerate`, in-process, so verification, caching and provenance all
applied. The prompt was not changed. Every repaired row now carries
`metadata.sourceTextHash` (112/112) and `metadata.promptVersion = "aiv-3"`
(112/112), plus a `metadata.verification` ledger.

**Spend: $0.3050 actual, 137 calls, 517,526 prompt + 150,265 completion
tokens** (list price $0.27/M input, $1.10/M output). 25 of those calls were
duplicate work from an overlapping process; the unique work is $0.2490. The
$2 cap was never approached.

### (c) Phantom rows: quarantined, not invented, not deleted

The read path decides serving at `POST /api/translation/ai`
(`app/api/translation/ai/route.ts`). The 65 rows were flagged
`metadata.unservable = true` with `metadata.unservableReason` naming the
missing verse, and the route now treats such a row as a cache miss
(`isUnservableRow`). Generation then refuses the out-of-range reference with
the same 404 any non-existent verse gets. The rows keep their bytes: the
contamination remains inspectable and reversible.

### What a reader sees now

- **Real Song verses (112)**: correct Hebrew (with the corpus's morpheme
  `/` separators), transliteration, and an English rendering of the Song. Live
  route check: 200, `cached: true`, verification ledger present.
- **Phantom references (65)**: `404` — "Song Of Songs 1 only has 17 verses.
  Song Of Songs 1:18 does not exist.", identical to John 3:37. Previously
  these served 1 Corinthians prose. No published edition has these verses, so
  there is no edition to fall back to; the honest answer is that the verse does
  not exist.
- **The 5 verses with no row** (`2:17`, `5:14`, `5:15`, `5:16`, `8:14`): the
  AIV layer returns nothing and the reader uses its published edition as
  before.

## Before / after

### Song Of Songs 1:1

Before (`Παῦλος…`, 1 Corinthians 1:1):

- original_text: `Παῦλος ὁ Ἰησοῦ⸃ ἀπόστολος διὰ κλητὸς καὶ ἀδελφὸς θελήματος Σωσθένης ⸂Χριστοῦ θεοῦ`
- transliteration: `Paulos ho Iēsous apostolos dia klētos kai adelphos thelēma Sōsthenēs Christos theos`
- translation: "Paul, an apostle of Jesus Christ through the calling and will of God, and Sosthenes our brother in Christ."
- confidence 0.43, metadata `{model, fallback}` only.

After (Hebrew oracle, `שִׁ֥יר הַ/שִּׁירִ֖ים אֲשֶׁ֥ר לִ/שְׁלֹמֹֽה`):

- original_text: `שִׁ֥יר הַ/שִּׁירִ֖ים אֲשֶׁ֥ר לִ/שְׁלֹמֹֽה`
- transliteration: `shir shir a.sher she.lo.moh`
- translation: "The Song of Songs, which is Solomon's."
- verification: `verified` (11/11 checked; originalText 7/7).

### Song Of Songs 1:11

Before (1 Corinthians 1:11, Chloe):

- original_text: `ἀδελφοί τῶν μου ἐν Χλόης ὑπὸ ἐδηλώθη ὅτι γάρ ἔριδες ὑμῖν εἰσιν περὶ`
- translation: "For it has been made known to me by those of Chloe's household that there are contentions among you."

After (`תּוֹרֵ֤י זָהָב֙ נַעֲשֶׂה לָּ֔/ךְ עִ֖ם נְקֻדּ֥וֹת הַ/כָּֽסֶף`):

- original_text: `תּוֹרֵ֤י זָהָב֙ נַעֲשֶׂה לָּ֔/ךְ עִ֖ם נְקֻדּ֥וֹת הַ/כָּֽסֶף`
- transliteration: `tor za.hav asah im ne.qud.dah ke.seph`
- translation: "We will make for you ornaments of gold with studs of silver."
- verification: `partially_verified` (14/15; transliteration 4/5 — the only miss).

### Song Of Songs 1:12

Before (1 Corinthians 1:12, Apollos/Cephas):

- original_text: `λέγει Παύλου ὅτι Ἀπολλῶ Ἐγὼ δὲ ἕκαστος τοῦτο ὑμῶν Κηφᾶ εἰμι Χριστοῦ μέν`
- translation: "Paul says that while Apollos is one thing, I am another; each of you is Cephas, but I am of Christ."

After (`עַד שֶׁ֤/הַ/מֶּ֨לֶךְ֙ בִּ/מְסִבּ֔/וֹ נִרְדִּ֖/י נָתַ֥ן רֵיחֽ/וֹ`):

- original_text: `עַד שֶׁ֤/הַ/מֶּ֨לֶךְ֙ בִּ/מְסִבּ֔/וֹ נִרְדִּ֖/י נָתַ֥ן רֵיחֽ/וֹ`
- transliteration: `ad melek me.sav ne.red natan re.ach`
- translation: "While the king was at his table, my nard gave forth its fragrance."
- verification: `verified` (14/14; originalText 8/8).

## Proof

- Table counts after the repair: **29,392 total / 29,378 English / 7,585
  English Greek / 21,776 Hebrew / 2 Aramaic**; `auth.users` **5**;
  `word_study_entries` **1**. Unchanged.
- Idempotency: the source-text `UPDATE` updates **0** rows on a second run; the
  quarantine statement matches **0** already-flagged rows.
- Identity columns unchanged on all 177 rows (`id`, `reference`,
  `source_language`, `ui_language`, `translation_style`, `generation_mode`,
  `created_at`): verified by re-reading the 177 and diffing against the
  pre-write snapshot. Derived columns changed only on the 112 regenerated rows
  (`insights`, `word_studies`, `confidence`, `confidence_breakdown`,
  `last_accessed`; `usage_count` on the 4 rows that were also read back).
- No row outside the 177 was written: every write is scoped by explicit id
  list (`112` source, `112` regeneration, `65` quarantine).
- The English Greek cohort was not touched: it stood at 6,520/6,665 hashed rows
  when the sibling worker's regeneration finished and now reports **7,037**
  hashed Greek rows — the sibling's ~515 completed regenerations, not this
  repair (this repair adds 112 `sourceTextHash` values, all Hebrew).
- `tsc --noEmit`: clean. `vitest run`: **190 files, 2,740 tests passed**.
  `next build`: succeeded.

## Recurrence

The miss is fixed at the three layers that each independently failed:

1. `utils/book-helpers.ts`: `isSongFamily()` + both spellings in
   `HEBREW_BOOKS`; `isHebrewBook` accepts any Song alias; every corpus
   spelling is added to `getAllPossibleBookNames`.
2. `lib/bible/hebrew-versification.ts`: both spellings canonicalise to
   `Song of Solomon` for the chapter/verse shift.
3. `lib/bible/occurrence-coordinates.ts`: `englishVerseRangeViolation`
   resolves `song of songs` against the `song of solomon` verse counts, so a
   phantom reference is refused before generation.

A new test (`tests/bible/song-of-songs.test.ts`) pins all of it and adds a
canon-wide guard: every `BIBLE_BOOKS` Old Testament book must resolve Hebrew
and every New Testament book Greek. That guard is what would have failed
before this repair, and it fails if a future book spelling misses an
exact-match list.

Two serve-time guards also make a repeat non-reader-visible: the route
re-derives the source text before serving a cached row
(`rederiveCachedOriginalText`), and an out-of-range reference is refused with
404 before any generation.

## Unresolved

- **21 of 112 repaired rows carry the `contradicted` verification grade**
  (72 `partially_verified`, 19 `verified`). Every contradicted annotation is in
  a secondary word-study field — `wordStudies[n].word` forms and
  transliterations — never in the displayed `translation`. The annotations show
  the verifier comparing the model's unslashed form (`לְחָיַיִ`) against the
  corpus's clitic-slashed form (`לְחָיַ֨יִ/ךְ֙`). This is a verifier/tokenisation
  limitation around WLC clitics, not a wrong translation, but the reader may
  see a contradiction badge on those verses. Worth a separate fix in
  `lib/verification`.
- `confidence` is now `null` on all 112 (it was the stale 1 Corinthians
  0.43). That is what the route currently writes for fresh rows: 6,863 of the
  6,865 Greek rows regenerated today are also null. Not introduced here.
- The 65 phantom rows still hold their Greek text in the database by design
  (evidence). They are unservable, but a whole-table scan still reports 65
  `source_language='hebrew'` rows with Greek script.
- Five real Song verses have no row (`2:17`, `5:14`, `5:15`, `5:16`, `8:14`).
  They need five new `cached_translations` rows, which changes the counts this
  task requires unchanged. Left for a follow-up.
- The cache key remains `Song Of Songs` while the corpus stores
  `Song of Songs`. The translation layer now handles both; the two spellings
  are still two keys in principle if anything ever writes the corpus spelling.

## Artefacts

- `docs/audits/2026-11-16-song-of-songs-before.json` — full pre-write snapshot
  of all 177 rows with SHA-256 digests over the columns the repair does not own.
- `docs/audits/2026-11-16-song-of-songs-diagnosis.json` — per-row oracle
  classification (112 repairable / 65 phantom) with the measured versification.
- `docs/audits/2026-11-16-song-of-songs-stage.json` — the 112 staged source rows.
- `docs/audits/2026-11-16-song-of-songs-repair.json` — regeneration record
  (done/failed/spend).
- `docs/audits/2026-11-16-song-of-songs-after.json` — post-repair snapshot of
  all 177 rows (112 repaired, 65 quarantined).
- `scripts/audit-song-of-songs.ts` — read-only diagnosis/snapshot.
- `scripts/repair-song-of-songs.ts` — `--stage`, `--regenerate`, `--verify`.

### Reversing the repair

```sql
-- source text and translation: restore from the before snapshot by id
-- quarantine: remove only the three added metadata keys
update public.cached_translations
set metadata = metadata - 'unservable' - 'unservableReason' - 'quarantinedAt'
where reference like 'Song Of Songs%' and metadata->>'unservable' = 'true';
```

## Appendix — all 177 rows and oracle availability

`oracle = yes` means the English reference maps to a stored Hebrew verse and
was repaired; `oracle = no` means the reference does not exist in English Song
of Songs and the row was quarantined.

| # | id | reference | oracle |
| --- | --- | --- | --- |
| 1 | `f989506b-5c8e-4d38-a9d2-c656ec41a2a0` | Song Of Songs 1:1 | yes |
| 2 | `b7e77a61-56c8-4de7-a9ed-d6c532e2d1d3` | Song Of Songs 1:2 | yes |
| 3 | `595ad406-b7c4-4b9a-b06e-5f1551b1ee20` | Song Of Songs 1:3 | yes |
| 4 | `bf53313e-f154-4bfc-bc83-927d8cffcfcb` | Song Of Songs 1:4 | yes |
| 5 | `a8cddd48-b926-432f-ba19-9cfe95f64616` | Song Of Songs 1:5 | yes |
| 6 | `33599402-d519-4593-a144-e537138174da` | Song Of Songs 1:6 | yes |
| 7 | `f19c134f-2814-4d81-ba10-75a68bd568c6` | Song Of Songs 1:7 | yes |
| 8 | `e8a1a00c-87ae-45e4-958e-e1f06d382b93` | Song Of Songs 1:8 | yes |
| 9 | `139dc623-c522-40d6-81ae-f2f2b3e52c31` | Song Of Songs 1:9 | yes |
| 10 | `4a05e387-4075-4890-9ffe-b4b0f3a4a955` | Song Of Songs 1:10 | yes |
| 11 | `611b8ced-5ee4-4033-8f4a-a6d37bc97f23` | Song Of Songs 1:11 | yes |
| 12 | `71d1cf0a-61e9-47d3-9817-a1272f1bdb35` | Song Of Songs 1:12 | yes |
| 13 | `bc91a10b-8608-45e1-8928-638a0eda1d52` | Song Of Songs 1:13 | yes |
| 14 | `88e6fc76-0403-4942-ab8d-ef5bedbcabc1` | Song Of Songs 1:14 | yes |
| 15 | `7c3a9c16-00e2-4d76-a5d2-d8ca95267727` | Song Of Songs 1:15 | yes |
| 16 | `ddd68c9d-3e17-444e-86a1-4cbb51bd6022` | Song Of Songs 1:16 | yes |
| 17 | `c4ef2057-71d9-4baa-be6f-7fe091b338c1` | Song Of Songs 1:17 | yes |
| 18 | `ed2d12ee-4424-407e-8c0c-a2eaa90f5bd2` | Song Of Songs 1:18 | no |
| 19 | `522dabe2-95a4-4f82-990b-d99394849974` | Song Of Songs 1:19 | no |
| 20 | `d8a9ffc6-a6ae-450a-b3d0-ff7eee57a80a` | Song Of Songs 1:20 | no |
| 21 | `63237f4e-57d5-44fe-ae51-62c7b64eb4e0` | Song Of Songs 1:21 | no |
| 22 | `52836711-292b-4831-92c9-b69d231e78e1` | Song Of Songs 1:22 | no |
| 23 | `bc6bba4f-9d67-4915-b518-3c4e395b8e6a` | Song Of Songs 1:23 | no |
| 24 | `012d5aa5-394b-49d1-bdc0-c041203f98a5` | Song Of Songs 1:24 | no |
| 25 | `89da00bc-e918-4e55-9953-ce8b0faec13b` | Song Of Songs 1:25 | no |
| 26 | `992d72ad-88c2-4100-a68f-abee68b61e3a` | Song Of Songs 1:26 | no |
| 27 | `1181ae00-3fce-4c2a-b9d8-e90c24710ed6` | Song Of Songs 1:27 | no |
| 28 | `64ea3732-a4be-4380-94d0-e68a992d42ab` | Song Of Songs 1:28 | no |
| 29 | `615bdb81-30ad-4ec0-8be9-a10544d8f898` | Song Of Songs 1:29 | no |
| 30 | `501ee259-84ee-449d-9774-f00fc5e38a1f` | Song Of Songs 1:30 | no |
| 31 | `ebbdd6ef-cd20-40f1-a5d8-568fb7c11d6d` | Song Of Songs 1:31 | no |
| 32 | `03233453-b76a-4974-847c-fa5b0f23a538` | Song Of Songs 2:1 | yes |
| 33 | `b8711015-785e-4a7d-b0fd-9ca647709f85` | Song Of Songs 2:2 | yes |
| 34 | `07b6cefe-530b-47bd-8c59-22ca192c2a01` | Song Of Songs 2:3 | yes |
| 35 | `57554cbb-5411-4c4b-b898-9307f8a8398e` | Song Of Songs 2:4 | yes |
| 36 | `fe03757e-5130-4725-88a2-793e8d239430` | Song Of Songs 2:5 | yes |
| 37 | `9497b61c-2a3e-4c13-af41-d7f8e8e86269` | Song Of Songs 2:6 | yes |
| 38 | `668e6346-01e9-4668-93c4-7cf1f222c72e` | Song Of Songs 2:7 | yes |
| 39 | `2f66f001-72cd-44ae-8034-80e55eba6d64` | Song Of Songs 2:8 | yes |
| 40 | `06bd1f4f-c0c9-42b4-a1d1-faf0398c43dc` | Song Of Songs 2:9 | yes |
| 41 | `61071a7c-cd74-4636-99b9-bd1f5ef80c7b` | Song Of Songs 2:10 | yes |
| 42 | `d85076e0-cddd-49bf-913b-fbd159a59c64` | Song Of Songs 2:11 | yes |
| 43 | `fc234788-2864-46e5-831a-3ac878479fd0` | Song Of Songs 2:12 | yes |
| 44 | `ab7a09a4-fcf7-4273-af5b-34efb0d0d0d9` | Song Of Songs 2:13 | yes |
| 45 | `0a9d0e84-f54b-467e-8266-81fc18116f8e` | Song Of Songs 2:14 | yes |
| 46 | `344fa8eb-7477-4fd0-81cc-8ceac622c154` | Song Of Songs 2:15 | yes |
| 47 | `ce2ecc9b-8352-49b8-98d4-f7d1e94219e9` | Song Of Songs 2:16 | yes |
| 48 | `b2be588d-a037-43ca-80c8-d4c0a1177a70` | Song Of Songs 3:1 | yes |
| 49 | `0c47a536-24b8-4fb7-bb80-19a676747305` | Song Of Songs 3:2 | yes |
| 50 | `4707cb80-d9a3-4640-8c26-e87090ae4aa0` | Song Of Songs 3:3 | yes |
| 51 | `17a2a4e5-3efe-4968-bc2e-acc4c701f8ea` | Song Of Songs 3:4 | yes |
| 52 | `d562da32-6db1-4b99-867b-742ede0ae545` | Song Of Songs 3:5 | yes |
| 53 | `19dac4e9-3cdc-48b1-906e-416075c08962` | Song Of Songs 3:6 | yes |
| 54 | `3424a5cc-1341-4a74-aa25-4850980b7a07` | Song Of Songs 3:7 | yes |
| 55 | `47dcad1a-3df8-4dd2-a276-28989c6c8d7c` | Song Of Songs 3:8 | yes |
| 56 | `623eac1e-db45-429b-9cd8-8a5bb20e41ee` | Song Of Songs 3:9 | yes |
| 57 | `e5584ebf-5181-4d08-b117-c804b850361d` | Song Of Songs 3:10 | yes |
| 58 | `0e4dca6f-d2c2-4953-b8bf-f0341342364e` | Song Of Songs 3:11 | yes |
| 59 | `7e197d12-ed23-4a85-b3db-42b4dd0b24a6` | Song Of Songs 3:12 | no |
| 60 | `951ddfb2-8bd1-4d56-9e7a-61ec90df4e69` | Song Of Songs 3:13 | no |
| 61 | `6ee0b5b7-97d9-45c2-b80d-8af837f2de1d` | Song Of Songs 3:14 | no |
| 62 | `b5b45e2a-a7c5-44bf-8852-6e9a883e81cb` | Song Of Songs 3:15 | no |
| 63 | `b7bedadc-6e11-49ba-bb32-1ef62407497a` | Song Of Songs 3:16 | no |
| 64 | `99827562-41dc-49b9-a1b4-556df2a78447` | Song Of Songs 3:17 | no |
| 65 | `1a79210e-785f-43bd-933a-5400e4ba0397` | Song Of Songs 3:18 | no |
| 66 | `7f84802d-14c1-486f-b5e3-b5b2ece64192` | Song Of Songs 3:19 | no |
| 67 | `29e91d2b-9ceb-4a76-aaef-435cab6feaac` | Song Of Songs 3:20 | no |
| 68 | `5bf68978-0de0-4da8-88e2-7676fbebb180` | Song Of Songs 3:21 | no |
| 69 | `a8e4bcc8-240a-4404-a1d9-47c347a85f55` | Song Of Songs 3:22 | no |
| 70 | `a16a5ecd-7adb-4f57-b77a-d848bffd32f0` | Song Of Songs 3:23 | no |
| 71 | `bf55c5ad-7892-4617-abe4-7261357287ad` | Song Of Songs 4:1 | yes |
| 72 | `5fa048e9-8bf4-440e-a110-41dc09574ea5` | Song Of Songs 4:2 | yes |
| 73 | `94e77f5b-71ac-4912-8bd3-ddf2c3bc5d55` | Song Of Songs 4:3 | yes |
| 74 | `505f1507-e39c-4735-a1a8-a93b108d71ae` | Song Of Songs 4:4 | yes |
| 75 | `ea183078-c293-4280-be69-542f05d09aaf` | Song Of Songs 4:5 | yes |
| 76 | `613a1590-9ad6-4cec-a322-4c15013185de` | Song Of Songs 4:6 | yes |
| 77 | `9dd630e5-f18e-4391-b877-87302ec7b216` | Song Of Songs 4:7 | yes |
| 78 | `a981949b-9f9f-46e1-a25e-a92ec5c668cc` | Song Of Songs 4:8 | yes |
| 79 | `8980cd75-9c80-4e86-9b50-634fd04f0f55` | Song Of Songs 4:9 | yes |
| 80 | `68d55c67-f328-4a84-8989-8966ef0e84ef` | Song Of Songs 4:10 | yes |
| 81 | `b88fadc6-90aa-40da-a329-0b8e12297085` | Song Of Songs 4:11 | yes |
| 82 | `784a3e52-0579-4d20-a4df-46a4c47c2cdf` | Song Of Songs 4:12 | yes |
| 83 | `ad671c53-fc24-49d6-893b-538a1cf651fd` | Song Of Songs 4:13 | yes |
| 84 | `33175686-787d-4047-b9cc-8e896c09bd82` | Song Of Songs 4:14 | yes |
| 85 | `4d6645ff-3b20-4046-b139-09af707c7d5a` | Song Of Songs 4:15 | yes |
| 86 | `55ca1dd8-fd58-45f4-b763-c2bff67e111a` | Song Of Songs 4:16 | yes |
| 87 | `0d3a832f-9a32-493e-be72-9a60672bab21` | Song Of Songs 4:17 | no |
| 88 | `5003a78a-6951-42ac-9874-dd858b86a636` | Song Of Songs 4:18 | no |
| 89 | `613751b7-aa27-414b-99f4-155eae381ab0` | Song Of Songs 4:19 | no |
| 90 | `fdc1cacc-6f93-4efc-9254-b9e47bcf8793` | Song Of Songs 4:20 | no |
| 91 | `4cd47e06-70cb-4127-b286-a53943de3298` | Song Of Songs 4:21 | no |
| 92 | `0466a87d-fac4-4727-852d-331ad569b9ac` | Song Of Songs 5:1 | yes |
| 93 | `f964b1af-14a3-4b59-bcb1-fba6214fe859` | Song Of Songs 5:2 | yes |
| 94 | `8d435b62-4974-48b7-b5ea-639b1a8ed356` | Song Of Songs 5:3 | yes |
| 95 | `86778ac7-b3a4-4d8c-91d2-39bbb0e2870b` | Song Of Songs 5:4 | yes |
| 96 | `3a05376b-d5a1-4085-b030-f7d90ee4881d` | Song Of Songs 5:5 | yes |
| 97 | `272fcf1f-b90f-4d64-b7ab-7f839b1d0ed4` | Song Of Songs 5:6 | yes |
| 98 | `197eb561-71a1-47ef-81fe-eed463984e43` | Song Of Songs 5:7 | yes |
| 99 | `ba8fbb00-e597-4a85-938d-1a13dbd97d1e` | Song Of Songs 5:8 | yes |
| 100 | `b186808a-ed4a-45f4-836b-c198dc355768` | Song Of Songs 5:9 | yes |
| 101 | `25248693-a906-40da-8a0f-7ce1a8946fa4` | Song Of Songs 5:10 | yes |
| 102 | `f0a06d06-247f-4752-9ec8-ba270f3c20fa` | Song Of Songs 5:11 | yes |
| 103 | `53edac02-1bfc-4ddf-a93d-71294a2c8772` | Song Of Songs 5:12 | yes |
| 104 | `e6d28f5b-05d7-4588-b6a0-5819782aecbc` | Song Of Songs 5:13 | yes |
| 105 | `e96573b6-186e-4f4f-befd-14a2919a69ac` | Song Of Songs 6:1 | yes |
| 106 | `89e95c02-8623-4c7c-b1b0-86d3a47afde0` | Song Of Songs 6:2 | yes |
| 107 | `0239abde-3bf6-4ca8-b000-d0d525a97bc1` | Song Of Songs 6:3 | yes |
| 108 | `8e4c1b30-9fdf-4210-b079-2203e8a47330` | Song Of Songs 6:4 | yes |
| 109 | `24e29ec7-5a42-4036-83ff-1782c90ae189` | Song Of Songs 6:5 | yes |
| 110 | `47816803-1315-442c-a6bc-c2b43d5078d8` | Song Of Songs 6:6 | yes |
| 111 | `b7be7b66-1bc4-4bd3-b1fb-9882469cea50` | Song Of Songs 6:7 | yes |
| 112 | `0e15d40e-7a05-4745-a9e2-6fd122c4052c` | Song Of Songs 6:8 | yes |
| 113 | `0d2a262f-b3e2-4737-a18f-99505e5d4e1c` | Song Of Songs 6:9 | yes |
| 114 | `3cb37f3d-e029-4c1e-aa64-87ab44b4fdc6` | Song Of Songs 6:10 | yes |
| 115 | `d88500c6-9649-4fc8-873d-36f2a531d112` | Song Of Songs 6:11 | yes |
| 116 | `8dede5b7-bd4b-4b26-afce-1339460ba4ae` | Song Of Songs 6:12 | yes |
| 117 | `c09a1dfe-d81a-41a0-9616-48d31bab0e6b` | Song Of Songs 6:13 | yes |
| 118 | `30b86f31-0802-43c9-a16e-28f40784a1d2` | Song Of Songs 6:14 | no |
| 119 | `5807cc9f-e44f-4079-8295-958313e2bade` | Song Of Songs 6:15 | no |
| 120 | `4f54bdea-0406-4426-88a0-9d271aeee567` | Song Of Songs 6:16 | no |
| 121 | `45f6b72e-1e75-48ff-bd59-cc19e4b94af6` | Song Of Songs 6:17 | no |
| 122 | `50129e6e-e522-4425-a7b8-77bcc63af1e8` | Song Of Songs 6:18 | no |
| 123 | `8a269953-f536-402e-ad8c-2c0d8b214099` | Song Of Songs 6:19 | no |
| 124 | `1fa254e9-43c3-4972-8d90-26256699d3c2` | Song Of Songs 6:20 | no |
| 125 | `484c209a-b7a6-47a3-82f5-4145f65310c5` | Song Of Songs 7:1 | yes |
| 126 | `2979a7f2-751c-4c72-8a95-9a8fd631ee9c` | Song Of Songs 7:2 | yes |
| 127 | `9eb46a10-e737-4fe9-9682-fefd1a0092e8` | Song Of Songs 7:3 | yes |
| 128 | `ef477cd7-3d89-4ef2-98f7-91d6431d89fc` | Song Of Songs 7:4 | yes |
| 129 | `cc96cb1a-9828-4c94-b896-a3eebe2cf25f` | Song Of Songs 7:5 | yes |
| 130 | `3843af56-5e5d-4ba2-8270-fa878dfe7cdb` | Song Of Songs 7:6 | yes |
| 131 | `9f406ea1-fb56-4b4f-bf2a-cbdaa63fc1b9` | Song Of Songs 7:7 | yes |
| 132 | `3ca92ada-1ff9-4522-af6b-f67e5dde14a8` | Song Of Songs 7:8 | yes |
| 133 | `2aa0a1f8-146e-4504-b97f-237172a97a4e` | Song Of Songs 7:9 | yes |
| 134 | `88fe0f9a-f067-4308-ba24-4acef856c5bf` | Song Of Songs 7:10 | yes |
| 135 | `6ed399ce-c20c-437f-bdf1-dfd7eba30e49` | Song Of Songs 7:11 | yes |
| 136 | `6b1224ab-5c1c-4e88-88b8-789d571aa360` | Song Of Songs 7:12 | yes |
| 137 | `3f34d15c-c38c-45fc-a115-215af10d4817` | Song Of Songs 7:13 | yes |
| 138 | `b7b5e905-115e-4f5c-9e27-5119fee2aa30` | Song Of Songs 7:14 | no |
| 139 | `de1abc7f-6181-4124-bb9b-c5d862eb59aa` | Song Of Songs 7:15 | no |
| 140 | `41167e6f-0095-48f2-997e-badecc28c1a4` | Song Of Songs 7:16 | no |
| 141 | `138acbc7-cb40-4073-9a8c-7c4fd360d4f2` | Song Of Songs 7:17 | no |
| 142 | `0170702c-9734-444d-8c14-d546042d318a` | Song Of Songs 7:18 | no |
| 143 | `f577e47d-57c7-42dc-85b8-9c9c0eb99b05` | Song Of Songs 7:19 | no |
| 144 | `98541cfc-aa4e-4c04-820e-33b9f4c429fd` | Song Of Songs 7:20 | no |
| 145 | `1bf7e741-38ca-46fb-ad08-5faf253a1bdc` | Song Of Songs 7:21 | no |
| 146 | `30a861a5-2287-492d-9dd2-e3500fbf4f3e` | Song Of Songs 7:22 | no |
| 147 | `ac0ed4bf-1524-4936-a26a-6be1e958f7d2` | Song Of Songs 7:23 | no |
| 148 | `ea4a1c23-9876-4459-b973-d09ba1573268` | Song Of Songs 7:24 | no |
| 149 | `b47bf83a-b3b7-453c-81e0-14ed74be36ca` | Song Of Songs 7:25 | no |
| 150 | `964d35ba-7af8-41b3-96cf-e8fe1a65b9b4` | Song Of Songs 7:26 | no |
| 151 | `0adac1ee-9b37-474e-ac57-ad558940223c` | Song Of Songs 7:27 | no |
| 152 | `c5824b4e-7e73-4f07-98a0-1b550b3c2855` | Song Of Songs 7:28 | no |
| 153 | `3e5b3a42-95f5-4387-b38e-c18baf74035a` | Song Of Songs 7:29 | no |
| 154 | `efcc0888-809b-4830-a117-7ce4e14e0d65` | Song Of Songs 7:30 | no |
| 155 | `56d3fd96-0167-4bb2-a068-df4bb7ef94c0` | Song Of Songs 7:31 | no |
| 156 | `ee2bf390-9f45-42f2-aa29-801f125cd877` | Song Of Songs 7:32 | no |
| 157 | `9f239b13-46f4-49f7-8d5a-4fd62d942e2a` | Song Of Songs 7:33 | no |
| 158 | `78d277aa-6a35-475e-ab7b-46ffa848aeb5` | Song Of Songs 7:34 | no |
| 159 | `eb450700-7bb2-4a53-84e6-8df7c2b42ebb` | Song Of Songs 7:35 | no |
| 160 | `767666fd-97b1-4d0a-a3fd-77a62bb4eb06` | Song Of Songs 7:36 | no |
| 161 | `f8e0b38c-056c-44db-9f03-0f1ad7341272` | Song Of Songs 7:37 | no |
| 162 | `219874ae-c0c5-4be5-8c6d-75bf80cf8f12` | Song Of Songs 7:38 | no |
| 163 | `2aa59480-5d63-4de9-b369-6fd389e306ad` | Song Of Songs 7:39 | no |
| 164 | `8db99c6f-7934-485c-bb2f-90b197f8f3c9` | Song Of Songs 7:40 | no |
| 165 | `6c3f063c-b805-4de1-b217-d811cb37f2cd` | Song Of Songs 8:1 | yes |
| 166 | `c7822d87-9490-42e9-9f30-2806ddf0b306` | Song Of Songs 8:2 | yes |
| 167 | `1d6b6cc8-3a11-4598-b55e-e6592f301b91` | Song Of Songs 8:3 | yes |
| 168 | `e003c80a-0fb3-406e-aad1-e61790455ef2` | Song Of Songs 8:4 | yes |
| 169 | `59bf7ace-bf2e-4a3b-95d5-7105cad6fdd1` | Song Of Songs 8:5 | yes |
| 170 | `c4e34882-a2e6-4975-944d-4547c069b2fd` | Song Of Songs 8:6 | yes |
| 171 | `2d22e964-0664-4e17-b783-d286b469bf23` | Song Of Songs 8:7 | yes |
| 172 | `7f537254-9004-48e7-bf0e-76088481f2bf` | Song Of Songs 8:8 | yes |
| 173 | `72c2de69-2766-4ead-850d-4dd631dc7ca6` | Song Of Songs 8:9 | yes |
| 174 | `b74f14a2-47af-40b2-bc63-e5578d42bd80` | Song Of Songs 8:10 | yes |
| 175 | `1be2a4e0-6bdd-4c96-a996-4534b736e797` | Song Of Songs 8:11 | yes |
| 176 | `9c5c5e7a-ae83-4dac-8fb9-5dbbf606bb2e` | Song Of Songs 8:12 | yes |
| 177 | `24733741-e70b-4dfe-8ba1-7926490e71a1` | Song Of Songs 8:13 | yes |
