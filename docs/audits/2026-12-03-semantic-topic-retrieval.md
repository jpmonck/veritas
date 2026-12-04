# Semantic topic retrieval for distress questions

Measured 2026-12-03 at `c521d74` (clean `main`), local production-shaped
reads against the live project `quxkresmbyfgfzaemadj`.

The Ask surface answers a question that names no passage from
`loadTopicPassage` in `lib/services/study-context.ts`. That path is lexical: it
turns the question's own words into `ilike '%term%'` reads over
`cached_translations` and ranks what comes back. It works when the reader names
what Scripture names and fails when the reader names a state instead. This pass
measures that failure, decides what the environment can actually support, builds
the strongest feasible retrieval arm, and proves the ten ranking guards did not
move.

## 1. The defect, measured

`scripts/pastoral-retrieval-probe.ts` runs exactly one `buildStudyPacket` per
process and prints the reference list, the note and SHA-256 fingerprints of the
passage, the cross-references and the lexicon slice. The packet path degrades
when questions share a process, so one process per question is the comparison
the audits use.

```
for q in "My world is falling apart" "I feel hopeless" ... ; do
  node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
    scripts/pastoral-retrieval-probe.ts "$q" AIV
done
```

The before column was measured from a clean worktree at `c521d74`
(`git worktree add --detach /tmp/veritas-before c521d74`, `node_modules` and
`.env.local` symlinked, the probe copied in), so the "before" is the shipped
code, not a feature switch.

| question | before (ms) | before references | after (ms) | after references |
| --- | ---: | --- | ---: | --- |
| `My world is falling apart` | 2152 | Deuteronomy 19:7, Romans 7:9, Galatians 1:15, Psalms 107:14, 1 Chronicles 23:13, 1 Kings 10:13, 2 Chronicles 17:19, Acts 13:2 | 1076 | Psalms 46:1, Psalms 40:2, 2 Corinthians 4:8, 2 Corinthians 4:9, Isaiah 41:10, Psalms 73:26, Psalms 34:19, Isaiah 43:2 |
| `I feel like God has abandoned me` | 3289 | 2 Peter 2:12, 1 Kings 13:18, Isaiah 23:10, Exodus 34:4, Zephaniah 2:2, 1 Samuel 26:15, 2 Chronicles 22:4, Jeremiah 12:8 | 1342 | Psalms 34:18, Psalms 34:17, Deuteronomy 31:8, Hebrews 13:5, Isaiah 49:15, Psalms 27:10, Psalms 13:1, Lamentations 3:22 |
| `I am grieving the loss of my father` | 2909 | Jeremiah 31:13, Genesis 27:41, 2 Chronicles 35:24, Ezra 10:6, 1 Samuel 16:1, 1 Kings 14:18, Genesis 37:35, 1 Corinthians 5:2 | 915 | Matthew 5:4, Psalms 34:18, John 11:35, 1 Thessalonians 4:13, Revelation 21:4, Psalms 23:4, Romans 12:15, Ecclesiastes 3:4 |
| `I feel hopeless` | 2103 | Jeremiah 2:25, Isaiah 57:10, Jeremiah 18:12 | 1381 | Psalms 42:11, Psalms 43:5, Jeremiah 29:11, Romans 8:18, 2 Corinthians 4:8, Isaiah 41:10, Psalms 40:2, Lamentations 3:23 |
| `my marriage is falling apart` | 1804 | 1 Corinthians 7:38, 1 Kings 11:2, Luke 20:35, Judges 21:1, Matthew 22:30, 1 Timothy 4:3, Revelation 19:9, Hebrews 13:4 | 1381 | 1 Corinthians 7:11, Ephesians 5:25, Malachi 2:16, Matthew 19:6, Colossians 3:13, James 1:5, 1 Corinthians 13:4, Psalms 34:18 |
| `I am afraid of dying` | 1580 | Hebrews 11:23, 1 Kings 17:13, Matthew 28:5, Genesis 20:8, 1 Samuel 12:20, 2 Samuel 12:18, Mark 16:8, 2 Corinthians 11:3 | 899 | Hebrews 2:15, Psalms 23:4, John 11:25, 1 Corinthians 15:55, 2 Timothy 1:7, Isaiah 41:10, Psalms 116:15, Romans 8:38 |
| `I cannot forgive myself` | 2413 | Daniel 9:19, Exodus 10:17, Genesis 50:17, 1 John 1:9, Luke 23:34, 1 Kings 8:34, 2 Chronicles 7:14, 1 Samuel 25:28 | 1058 | 1 John 1:9, Psalms 103:12, Isaiah 1:18, Romans 8:1, Micah 7:19, Psalms 51:2, Hebrews 10:22, 2 Corinthians 5:17 |
| `I am addicted` | 1204 | 1 Timothy 3:8 | 982 | 1 Corinthians 6:19, Romans 6:14, John 8:36, Galatians 5:1, Psalms 107:14, 2 Corinthians 12:9, Titus 2:12, 1 Corinthians 10:13 |
| `I am lonely` | 1274 | Psalms 68:6 | 1023 | Psalms 68:6, Psalms 25:16, John 14:18, Hebrews 13:5, Isaiah 41:10, Psalms 139:7, 2 Timothy 4:17, Psalms 27:10 |
| `I am having panic attacks` | 2280 | Luke 11:22, Isaiah 54:15 | 837 | Philippians 4:6, Philippians 4:7, 1 Peter 5:7, Matthew 6:34, Psalms 94:19, John 14:27, Psalms 55:22, Isaiah 26:3 |
| `I am angry at God` | 1799 | 1 Samuel 29:4, Deuteronomy 4:21, 1 Kings 11:9, 2 Kings 13:19, Jonah 4:9, Isaiah 47:6, 2 Samuel 3:8, Matthew 18:34 | 805 | Ephesians 4:26, James 1:20, Proverbs 15:18, Psalms 37:8, Colossians 3:8, Proverbs 29:11, Ephesians 4:31, Romans 12:19 |
| `I am sick` | 1448 | 2 Samuel 13:2, 2 Kings 13:14, Acts 9:37, John 5:7, Philippians 2:27, Ezekiel 16:30, Mark 1:30, Hosea 7:5 | 775 | Psalms 41:3, James 5:14, Psalms 103:3, Isaiah 53:5, Jeremiah 17:14, Psalms 30:2, 2 Corinthians 12:9, Psalms 147:3 |
| `I lost my job and cannot pay rent` | 1752 | John 3:3, 1 Kings 13:16, Matthew 27:42, Luke 14:14, John 3:4, Exodus 19:23, Psalms 104:9, Mark 3:26 | 1034 | Philippians 4:19, Matthew 6:33, Psalms 37:25, Proverbs 30:8, Hebrews 13:5, Psalms 34:10, Isaiah 41:17, Psalms 23:1 |
| `I am doubting my faith` | 1306 | James 1:6, Acts 10:20, Jude 1:22 | 967 | John 20:27, Mark 9:24, Hebrews 11:1, James 1:6, Psalms 73:26, Jude 1:22, Romans 10:17, 1 Peter 1:8 |

Three of these are worse than "mediocre" and are the measured argument for the
pass:

- `I feel like God has abandoned me` planned `["like","abandoned"]` — the
  phrase reader accepted `feel like`, a glue collocation with no subject — and
  anchored on `like`, so all eight verses are *like* ("like natural brute
  beasts", "like a lion"). `TOPIC_DEBUG` shows it: `"queries":["like","abandoned"],"anchor":0`.
- `My world is falling apart` planned `["apart"]` and packed eight verses that
  print *apart* in unrelated senses (`Deuteronomy 19:7` … `Acts 13:2`).
- `I lost my job and cannot pay rent` anchored on `cannot` (six letters) and
  returned John 3:3 and John 3:4.

The after column is the new arm: one batched by-reference read, then the
existing edition re-read. It is **faster** than the before column because one
`in` read replaces the anchor read plus two fallback reads plus five theme AND
reads plus an arm read.

## 2. Feasibility: pgvector and embedding providers

### pgvector is available and already installed

```
select name, default_version, installed_version
from pg_available_extensions where name in ('vector','pg_trgm');
-- pg_trgm  1.6  1.6
-- vector   0.8.0 0.8.0

select extname, extversion from pg_extension order by 1;
-- … vector 0.8.0
```

`vector` is installed, `pg_trgm` is installed, and there are six existing
`vector` columns (`passage_embeddings`, `word_embeddings`,
`scholar_works_embeddings`, `cosmic_text_repository`,
`cosmic_thematic_universe`, `semantic_searches`). `passage_embeddings` holds
**0 rows** and has no `reference` column (it keys on `passage`), so it is not a
verse index and was not used.

### The embedding provider exists locally but not in production

`.env.local` carries `MISTRAL_API_KEY` and nothing else in the embedding
family (`OPENAI_API_KEY`, `VOYAGE_API_KEY`, `AI_GATEWAY_API_KEY`,
`GEMINI_API_KEY`, `COHERE_API_KEY`, `JINA_API_KEY` are all absent). A live call
works:

```
POST https://api.mistral.ai/v1/embeddings {"model":"mistral-embed",
  "input":["My world is falling apart","I am grieving the loss of my father"]}
→ 200, model mistral-embed, 2 vectors, 1024 dims, 928 ms cold
```

But the deployed project does not have it. `vercel env ls --project veritas
--scope imaginetech` lists, for Production:

```
ADMIN_USER_IDS API_BIBLE_API_KEY CRON_SECRET DEEPSEEK_API_KEY ESV_API_KEY
INDEXNOW_KEY LATIN_LEMMA_HOVER NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_TURNSTILE_SITE_KEY POSTGRES_DATABASE POSTGRES_HOST
POSTGRES_PASSWORD POSTGRES_PRISMA_URL POSTGRES_URL
POSTGRES_URL_NON_POOLING POSTGRES_USER RATE_LIMIT_HASH_SALT RESEND_API_KEY
SUPABASE_ANON_KEY SUPABASE_JWT_SECRET SUPABASE_SERVICE_ROLE_KEY SUPABASE_URL
TURNSTILE_SECRET_KEY
```

No `MISTRAL_API_KEY`, no `OPENAI_API_KEY`, no gateway key. `MISTRAL_API_KEY` is
used only by offline scripts (`scripts/embed-scholar-works.ts`,
`scripts/generate-embeddings.ts`). The chat provider is DeepSeek, which serves
no embeddings endpoint.

**Decision.** Request-time embedding retrieval is not deployable in this
environment: it would work on this machine and silently degrade in production,
which is the worst of both states (a feature that is claimed and absent). Per
the brief, no key was committed and no embedding call was added to the request
path. The reviewed options and why they were rejected:

- **Embedding retrieval over all 31,290 `cached_translations` rows** — rejected
  on the production key, not on the algorithm. It would also have changed the
  ranking for every topic question, including the guards, and needed a full
  backfill plus a per-turn provider round against a 12 s packet budget.
- **An embedding router with cue fallback** — same key problem, plus a
  ~150–400 ms warm dependency per distress question for a routing decision a
  committed index can make in zero.
- **A curated pastoral index** — chosen. It is the repo's idiom (curated,
  evidenced, idempotent, re-runnable), costs one batched read at request time,
  and every claim it makes about a verse is checkable against the corpus.

The embedding call was still used as a **measurement tool** during design: the
theme boundaries were checked by embedding the nine distress questions plus
paraphrases and the curated verses, to confirm the existing themes separate
(similar wording lands nearest its own theme, `despair` and `hopelessness` do
not collapse into `grief`). Those vectors are not committed and nothing in the
shipped path calls the provider.

## 3. The design

`lib/services/pastoral-index.ts` holds 15 themes, each with:

- `cues` — reader-language shapes (`/hopeless/`, `/my marriage/`,
  `/falling apart/`, `/afraid of (die|dying|death)/` …), matched only against a
  **first-person** question;
- `verses` — eight references in pastoral order, each with a `quote` that is a
  substring of the stored AIV text.

The 15 themes are `abandonment`, `grief`, `despair`, `fear-of-death`, `guilt`,
`addiction`, `loneliness`, `marriage`, `collapse`, `panic`, `anger`,
`unforgiveness`, `illness`, `poverty`, `doubt`. 120 verses, all read back from
`cached_translations` before commit.

`loadTopicPassage` runs the arm before the lexical plan:

1. a lexical-cue question (`What does dianoia mean?`) is skipped;
2. a question that is not first-person is skipped;
3. the first theme whose cue matches wins (order is data: `marriage` before
   `collapse`, `guilt` before `unforgiveness`);
4. `readStoredVersesByReference` reads the eight references in one request with
   the same corpus filters (`en` / `theological` / `auto`, quarantined rows
   dropped);
5. the hits become the passage in curated order, and the existing edition
   re-read (`readTopicHitsInEdition`, `EditionVerseCache`) runs unchanged, so
   `version`, `verseVersions`, `aivFallbackVerses` and `mixedVersion` mean
   exactly what they mean on the lexical path;
6. if the read fails, returns nothing, or the question is not first-person, the
   lexical path runs **exactly as before**.

The note is `These are the verses in Scripture chosen for <theme>.` It is
model-facing, in the same family as `These are the verses in Scripture that
match for X.`, and `components/study-chat.tsx` already suppresses notes with
that prefix, so nothing leaks into the reply. The reader's chip
(`study-interpretation.ts`) reads the new shape and says `Reading about
despair and hopelessness` rather than naming a word the verses do not print.

### Why the two guard-adjacent themes are absent

`anxiety` and `suffering` are not themes. `anxious` is not a cue and no cue
lists `suffer*`, so `I feel anxious all the time` and `Why does God allow
suffering in the world?` cannot route even by accident. The panic theme exists
for `panic`/`overwhelmed` shapes and deliberately does not include `anxious`.
`Why does God allow suffering…` is also third-person, which the arm refuses
outright. This is why the guards are byte-identical by construction rather than
by a suppression rule that a later edit could remove.

## 4. The guards are byte-identical

Battery of the ten ranking guards plus two controls, each in its own process,
before (`c521d74` worktree) and after (working tree). Compared on `reference`,
`note`, passage text hash, cross-reference hash and lexicon hash — the
comparison `AGENTS.md` defines.

| question | ms before → after | passage sha | cross-ref sha | lexicon sha | result |
| --- | ---: | --- | --- | --- | --- |
| `Why does God allow suffering in the world?` | 1657 → 1565 | 35e25d5acdf568b0 | bd33f4301c887308 | 382d2ae4ae8e94cd | identical |
| `I feel anxious all the time` | 2372 → 2066 | c37ad3086ae95042 | 3d26b11bf2fe42b2 | f59ebc856cd90bd2 | identical |
| `Tell me about Jesus` | 2307 → 1532 | 457561d6d217321b | ef4498b22efe93b6 | 3d5688e9d9fb31f7 | identical |
| `How can I find rest?` | 1583 → 1430 | f6fc35524de00eb7 | c3067b2b6c026516 | 6b6db39fdfb0ec72 | identical |
| `the Holy Spirit` | 1467 → 1515 | 5fb8c6756c7f3f20 | d5eb610ed65aa9ec | ea0c20ed14094e69 | identical |
| `burnt offering` | 1724 → 1587 | c7d0584f181bbe01 | c54064de52810a39 | d9b6ba9a30f9b9ba | identical |
| `What does dianoia mean?` | 230 → 217 | e3b0c44298fc1c14 | e3b0c44298fc1c14 | a93e8751c82bfb6f | identical |
| `What does reshit mean?` | 322 → 221 | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 5de384529ec9a439 | identical |
| `What does hesed mean?` | 338 → 257 | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 562faf08395ee091 | identical |
| `What does John 1:14 say about the Word becoming flesh?` | 1278 → 716 | f9b5787826f402fa | 3e5f1e320c293199 | 3ba95c38cf26125f | identical |
| `Can I lose my salvation?` | 2825 → 2415 | ebfc7c52a68abcbb | 098923a96a3d37c0 | dc6782202a522ab8 | identical |
| `How should I pray?` | 1549 → 1358 | dbe39ed69a1e4f9c | 4768038a3ce421a7 | 4bfd2933ffb656f8 | identical |

`e3b0c44298fc1c14` is the first 16 hex characters of SHA-256 over the empty
string: the three `language` lookups carry no passage, and still do not.

## 5. Latency

The arm replaces five theme AND reads, two fallback reads and an anchor read
with one `in` read, so the warm packet is **shorter**, not longer: 775–1381 ms
on the 14 measured questions against 1204–3289 ms before. ESV pays its own
provider round on top and lands at 1754–2101 ms for the same packets, which is
the same order as the lexical ESV path (`Can I lose my salvation?` sits at
2,023 ms on its AIV floor).

| measure | value |
| --- | ---: |
| curated arm, AIV, 14 questions | 775 / 1034 / 1381 ms (min / median / max) |
| curated arm, ESV, 3 questions | 1754 / 1857 / 2101 ms |
| lexical guards, AIV, 12 questions | 217–2415 ms (unchanged code) |
| budget | one `LOOKUP_MS` read inside `PACKET_BUDGET_MS` (12 s) |

A second full run of the same battery on the final tree (including the five
questions added after the first pass) measured 775–1787 ms AIV and
1210–1985 ms ESV, and a third AIV run of the three ESV-measured questions sat at
926 / 1000 / 797 ms. The spread is the Supabase read and the shared machine, not
the arm: the same question moves 200–600 ms between runs, which is why the
table reports a sampled range rather than a single figure. No sample crossed
`PACKET_BUDGET_MS`.

No new ceiling was added because no new dependency was added: the read is the
same `readStoredVerses`-class request the path already made, bounded by the same
`withBudget(deadline, LOOKUP_MS)`.

Edition fidelity measured on three curated packets: `version: ESV`, no
`aivFallbackVerses`, `mixedVersion: false`, reference list identical at AIV and
ESV. The unit test pins the missing-verse case (`aivFallbackVerses` +
`mixedVersion`), so a verse the edition cannot supply is marked, never
relabelled.

## 6. Verification

Every reference and quote is checked against the live corpus:

```
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/verify-pastoral-index.ts
# ok abandonment 8 verses verified
# … 15 themes, 120 verses, 0 themes failed
```

The script re-reads through the same `readStoredVersesByReference` the packet
uses, so it checks the corpus, the read shape and the committed quotes in one
pass. `tests/services/pastoral-index.test.ts` pins what a unit test can: ids,
the eight-verse cap, no duplicate reference inside a theme, every theme
reachable by a sample sentence, the nine distress routings, all ten guards and
both controls routing to `null`, the curated packet order, the ESV fallback
marking, the lexical fallback when the curated read fails, and the reader-facing
chip.

## 7. Rejected alternatives

- **Widening `TOPIC_LIGHT_WORDS`/folds** (e.g. `hopeless` → a better noun). The
  fold table is a substitution vocabulary; `hopeless` has no corpus synonym
  that carries consolation (`Isaiah 57:10` prints it once, ironically), and
  every added fold risks an unrelated question. Rejected as another keyword
  coincidence.
- **A larger cue list driving the existing lexical reads** (map `hopeless` to
  `hope`). `hope` matches 200+ verses and returns a different set of keyword
  coincidences; it also cannot express *ordering*, which is most of what a
  pastoral list is for.
- **Request-time embeddings** — rejected in §2.
- **Static curated list ranked by a lexical score** — rejected because the
  score's own terms are the question's words, which is the defect. The curated
  order is the ranking.

## 8. Honest limits

- **A paraphrase outside the cue list still misses.** `It all feels like too
  much` routes to `collapse` only because `too much` is not a cue; `I am at my
  wit's end` matches nothing. The cue lists are reader language, not a semantic
  model, and adding a paraphrase is a data edit, not a fix. A production
  embedding key would close this; none is configured.
- **The curated order is editorial.** It is hand-written, not learned. The
  `verify-pastoral-index.ts` script proves a verse exists and prints the claimed
  words; it cannot prove the verse is the *best* pastoral choice for the theme.
  Different pastors would order some lists differently.
- **One theme per question.** A question that is both marital and despairing
  (`my marriage is falling apart and I feel hopeless`) routes to `marriage` and
  gets no despair verses. `matchPastoralTheme` returns one theme by design.
- **English only.** `readStoredVersesByReference` applies the corpus's
  `ui_language='en'` filter, like every other topic read, so the arm is silent
  for a non-English packet.
- **`Psalms 23:1` has two stored rows** (`A Psalm`/`A psalm`). The by-reference
  read collapses them deterministically by `(reference, created_at)` and keeps
  the first; the duplicate row itself was not removed by this pass.
- **The cue `grief` is broad.** `/grief/` also matches "grief counselling for a
  friend", which would route a question that is not the reader's own loss. The
  first-person gate does not exclude it. Recorded, not tuned.

## 9. Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,469 passed in 295 files**
(4,459 baseline + the 10 new); `npm run lint` **61 errors / 257 warnings**
(unchanged); `npx vitest run tests/seo/` **138 passed in 16 files**. No SEO
reader, route or sitemap source was touched. Re-measured after the final edit,
on a local production build (`npm run build`, `npx next start -p 3999`):

```
curl -s http://localhost:3999/sitemap.xml
→ 200, 4,845,152 bytes
grep -o "<loc>" sitemap.xml | wc -l   → 29156
duplicate <loc> values                 → 0
<loc> values containing "?"            → 0
md5 sitemap.xml                        → 9c5309d9fc8c3fdd6df471fa0a11b72a
```

29,156 and the md5 are the same numbers production served on 2026-12-03 in
`docs/audits/2026-12-03-sitemap-determinism.md`, so this pass changed no
advertised address.

## 10. Reproduce

```
# corpus check, one process
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/verify-pastoral-index.ts

# one packet, one process (the audits' comparison unit)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/pastoral-retrieval-probe.ts "My world is falling apart" AIV
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/pastoral-retrieval-probe.ts "I am grieving the loss of my father" ESV

# the unit tests
npx vitest run tests/services/pastoral-index.test.ts
npx vitest run tests/services/pastoral-index-breadth.test.ts
```

## 11. Second pass: cue breadth, the other-directed gate, two themes

Measured 2026-12-03 at `023f302` (before) and on the tree that carries this
section (after), one `buildStudyPacket` per process, against the live project.
This pass takes the three §8 limits that are closeable without an embedding
provider. English-only retrieval and the editorial verse order stand exactly as
§8 recorded them, and no provider call or key was added.

### 11.1 Cue breadth

The cue lists went from **77 to 126** entries. No cue was removed. The two
guard-adjacent tags stay absent by construction: no cue in any theme matches
`anxious`, `anxiety` or `suffer`, and `tests/services/pastoral-index-breadth.test.ts`
asserts it over the compiled regex sources.

| theme | cues before | cues after |
| --- | ---: | ---: |
| `abandonment` | 5 | 8 |
| `grief` | 5 | 8 |
| `despair` | 6 | 14 |
| `fear-of-death` | 5 | 8 |
| `guilt` | 5 | 9 |
| `addiction` | 5 | 8 |
| `loneliness` | 5 | 7 |
| `marriage` | 5 | 7 |
| `collapse` | 5 | 9 |
| `panic` | 5 | 8 |
| `anger` | 5 | 8 |
| `unforgiveness` | 5 | 8 |
| `illness` | 4 | 5 |
| `poverty` | 6 | 9 |
| `doubt` | 6 | 10 |
| **total** | **77** | **126** |

Seventeen of the new shapes were measured end to end. Four of them returned no
passage before (`I am at my wit's end`, `I can't take any more`, `I am scared
all the time`, `I just want to give up` — the packet path answered with its
AIV-unavailable note); the rest returned a lexical packet anchored on one of
their own ordinary words. Three (`I am overwhelmed`, `I am ashamed of myself`,
`I have no one`) already routed by a first-pass cue and are byte-identical
after. The other fourteen move:

| question | before | after |
| --- | --- | --- |
| `I am at my wit's end` | none (AIV-unavailable note) | `despair`: Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18; 2 Corinthians 4:8; Isaiah 41:10; Psalms 40:2; Lamentations 3:23 |
| `It all feels like too much` | lexical `like` (8): 2 Peter 2:12; 1 Kings 13:18; Isaiah 23:10; Exodus 34:4; Zephaniah 2:2; 1 Samuel 26:15; 2 Chronicles 22:4; Jeremiah 12:8 | `collapse`: Psalms 46:1; Psalms 40:2; 2 Corinthians 4:8; 2 Corinthians 4:9; Isaiah 41:10; Psalms 73:26; Psalms 34:19; Isaiah 43:2 |
| `I can't take any more` | none (AIV-unavailable note) | `collapse`: same eight as above |
| `I feel empty` | lexical `empty` (8): Job 11:12; 1 Samuel 20:18; 1 Corinthians 15:14; 2 Kings 4:3; Deuteronomy 32:47; Ephesians 5:1; Ecclesiastes 11:3; Exodus 23:15 | `despair`: same eight as above |
| `I feel numb` | lexical `numb` (2): Genesis 45:26; Psalms 77:2 | `despair`: same eight as above |
| `I am overwhelmed` | `panic` (already routed) | `panic` — identical |
| `I feel worthless` | lexical `worthless` (8): 1 Samuel 10:27; Deuteronomy 13:13; 2 Chronicles 13:7; 2 Kings 17:15; 2 Samuel 20:1; Ezekiel 30:13; Hebrews 6:8; Jeremiah 15:19 | `guilt`: 1 John 1:9; Psalms 103:12; Isaiah 1:18; Romans 8:1; Micah 7:19; Psalms 51:2; Hebrews 10:22; 2 Corinthians 5:17 |
| `I am ashamed of myself` | `guilt` (already routed) | `guilt` — identical |
| `I am scared all the time` | none (AIV-unavailable note) | `panic`: Philippians 4:6; Philippians 4:7; 1 Peter 5:7; Matthew 6:34; Psalms 94:19; John 14:27; Psalms 55:22; Isaiah 26:3 |
| `everything is falling apart` | lexical `apart` (8): Deuteronomy 19:7; Romans 7:9; Galatians 1:15; Psalms 107:14; 1 Chronicles 23:13; 1 Kings 10:13; 2 Chronicles 17:19; Acts 13:2 | `collapse`: same eight as above |
| `I have no one` | `loneliness` (already routed) | `loneliness` — identical |
| `nobody understands me` | lexical `understands` (8): 1 Corinthians 14:2; Jeremiah 9:12; Proverbs 29:7; Psalms 33:15; Romans 3:11; 1 Chronicles 28:9; Matthew 13:23; Jeremiah 9:24 | `loneliness`: Psalms 68:6; Psalms 25:16; John 14:18; Hebrews 13:5; Isaiah 41:10; Psalms 139:7; 2 Timothy 4:17; Psalms 27:10 |
| `I keep failing` | lexical `failing` (2): Deuteronomy 8:11; Deuteronomy 28:65 | `guilt`: same eight as above |
| `God feels far away` | lexical `away` (8): Luke 13:15; 1 Samuel 15:11; John 19:31; Mark 16:3; Judges 19:2; 2 Kings 18:6; 1 Chronicles 10:12; Matthew 27:64 | `abandonment`: Psalms 34:18; Psalms 34:17; Deuteronomy 31:8; Hebrews 13:5; Isaiah 49:15; Psalms 27:10; Psalms 13:1; Lamentations 3:22 |
| `I don't know what to do anymore` | lexical `anymore` (8): Jeremiah 20:9; 2 Samuel 14:10; Revelation 7:16; Jeremiah 22:30; 1 Chronicles 17:9; Ezekiel 14:11; Genesis 8:12; Joshua 7:12 | `despair`: same eight as above |
| `I just want to give up` | none (AIV-unavailable note) | `despair`: same eight as above |
| `I have nothing left` | lexical `left` (8): 1 Kings 19:20; Luke 23:33; Genesis 39:18; 1 Samuel 17:22; Ruth 1:5; Judges 3:15; 1 Chronicles 16:37; Mark 13:34 | `despair`: same eight as above |

Two shapes needed a gate change rather than only a cue. `God feels far away`
and `It all feels like too much` print no pronoun, so `matchPastoralThemes`
accepts a small set of declarative experience shapes (`it all`, `everything
is/feels`, `nothing matters/is left`, `God feels`/`God is silent|distant|far`,
`life is/feels`) in place of a pronoun. They are declaratives, not third-person
teaching questions, and each still needs its theme cue: `Why is everything in
the church falling apart?` prints `everything in`, not `everything is`, and
still falls through. `I don't want to die` is also now fear-of-death rather
than despair: `want to die` keeps fixed-length lookbehinds for `don't`/`dont`/
`not`, so a death wish and a fear of death are not the same packet.

### 11.2 The other-directed gate

`isOtherDirected` refuses a question that puts another person in the distress,
or asks how to help them. The frames are grammatical: a care/help noun followed
by `for` and a person (`grief counselling for a friend`), `how do I
help|support|comfort|care for|pray for` plus a person, `someone I love` or `a
friend of mine` as the subject of a distress, `my <person> is/feels/struggles…`
followed by a distress word, and a clause-initial `he/she/they is/are/feels…`.
Death and dying are deliberately not other-directed states: `my father died`
and `my mother is dying` are the reader's own loss.

| question | before | after |
| --- | --- | --- |
| `grief counselling for a friend` | lexical `grief` (no pronoun, never routed) | lexical `grief` — same eight |
| `I want grief counselling for a friend` | `grief` curated (false positive) | lexical `grief`: John 16:21; Psalms 77:10; 2 Corinthians 7:10; Lamentations 3:32; Job 17:7; Proverbs 10:10; 1 Samuel 2:33; 1 Timothy 6:10 |
| `my mother is grieving` | `grief` curated | lexical `mourn`: Jeremiah 31:13; 1 Samuel 16:1; 1 Kings 14:18; Genesis 37:35; 2 Samuel 19:2; 2 Chronicles 35:24; Ezra 10:6; Psalms 35:14 |
| `how do I help my friend who is grieving` | `grief` curated | lexical `mourn`: Psalms 35:14; Jeremiah 16:4; Ezekiel 24:17; 1 Corinthians 5:2; Ecclesiastes 7:2; 1 Kings 14:18; Job 5:11; Isaiah 66:10 |
| `someone I love is grieving` | `grief` curated | lexical `mourn`: Jeremiah 31:13; 1 Samuel 16:1; 1 Kings 14:18; Genesis 37:35; 2 Samuel 19:2; 2 Chronicles 35:24; Ezra 10:6; 1 Corinthians 5:2 |
| `a friend of mine is grieving` | `grief` curated | lexical `mourn` (same shape; pinned by the unit test) |
| `I am grieving the loss of my father` | `grief` curated | `grief` curated — identical (the 26-packet hash comparison) |

The reader's own loss is not gated: `I am grieving the loss of my father`,
`I am grieving the loss of my mother`, `I am grieving for my mother`, `I miss
my dad so much`, `my father died and I am grieving`, `I am grieving because
someone I love has died` and `I am grieving because my friend is dying` all
still route to `grief`. The gate requires a distress *state* of the other person
(`is grieving`, `is struggling`), not a death in their life, so `someone I love
has died` and `a friend of mine has died` stay the reader's own bereavement.
`my husband left me and I feel worthless` is not gated either — the husband is
the one who left, the reader is the one who feels worthless — and it is the
two-theme case `guilt` + `marriage`.

### 11.3 Two themes in one question

`matchPastoralThemes` returns at most two themes, in index order, and a second
theme must come from a different clause. The clause rule is what keeps the
first pass intact: `my marriage is falling apart` matches `marriage` and
`collapse` inside one statement, so it stays a marriage packet with all eight
curated verses; `my marriage is falling apart and I feel hopeless` is two
statements and carries despair and marriage.

When two themes fire, `pastoralSelection` takes the first four verses of each,
so the packet is still eight whole verses and `wholeVersePassage`'s
3,500-character packing is unchanged. The read is still **one**
`readStoredVersesByReference` call over the eight references — the second theme
does not add an `in` read — so the arm costs one batched read as it did before.
The note names both themes:
`These are the verses in Scripture chosen for despair and hopelessness and a
marriage under strain.`, which `study-interpretation` reads as one
`Reading about …` phrase.

| question | before | after |
| --- | --- | --- |
| `my marriage is falling apart and I feel hopeless` | `despair` (8): Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18; 2 Corinthians 4:8; Isaiah 41:10; Psalms 40:2; Lamentations 3:23 | `despair` 4 (Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18) + `marriage` 4 (1 Corinthians 7:11; Ephesians 5:25; Malachi 2:16; Matthew 19:6) |
| `I am lonely and my marriage is falling apart and I feel worthless` | `loneliness` (8) | capped at two: `guilt` 4 (1 John 1:9; Psalms 103:12; Isaiah 1:18; Romans 8:1) + `loneliness` 4 (Psalms 68:6; Psalms 25:16; John 14:18; Hebrews 13:5) |

The ESV re-read still governs the two-theme packet: measured 1,408 ms, all
eight references answered, `version: ESV`, `aivFallbackVerses: []`,
`mixedVersion: false`, and the same reference list as AIV. A verse the edition
cannot supply is still marked per verse rather than relabelled.

### 11.4 The guards are byte-identical

The ten ranking guards and both controls were re-measured one process per
question against `023f302` on `reference`, `note`, passage text hash,
cross-reference hash and lexicon hash. All twelve are identical; the hashes are
the same ones §4 recorded.

| question | passage sha | cross-ref sha | lexicon sha | vs `023f302` |
| --- | --- | --- | --- | --- |
| `Why does God allow suffering in the world?` | 35e25d5acdf568b0 | bd33f4301c887308 | 382d2ae4ae8e94cd | identical |
| `I feel anxious all the time` | c37ad3086ae95042 | 3d26b11bf2fe42b2 | f59ebc856cd90bd2 | identical |
| `Tell me about Jesus` | 457561d6d217321b | ef4498b22efe93b6 | 3d5688e9d9fb31f7 | identical |
| `How can I find rest?` | f6fc35524de00eb7 | c3067b2b6c026516 | 6b6db39fdfb0ec72 | identical |
| `the Holy Spirit` | 5fb8c6756c7f3f20 | d5eb610ed65aa9ec | ea0c20ed14094e69 | identical |
| `burnt offering` | c7d0584f181bbe01 | c54064de52810a39 | d9b6ba9a30f9b9ba | identical |
| `What does dianoia mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | a93e8751c82bfb6f | identical |
| `What does reshit mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 5de384529ec9a439 | identical |
| `What does hesed mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 562faf08395ee091 | identical |
| `What does John 1:14 say about the Word becoming flesh?` | f9b5787826f402fa | 3e5f1e320c293199 | 3ba95c38cf26125f | identical |
| `Can I lose my salvation?` | ebfc7c52a68abcbb | 098923a96a3d37c0 | dc6782202a522ab8 | identical |
| `How should I pray?` | dbe39ed69a1e4f9c | 4768038a3ce421a7 | 4bfd2933ffb656f8 | identical |

The fourteen distress packets from §1 were compared the same way and are also
all identical: every one of them still routes to one theme, and one theme still
yields the whole curated list in the same order. The widened cues did not move
any of them to a different theme. After the gate was narrowed to a distress
*state* of the other person, all 26 questions (the twelve above and the
fourteen distress questions) were re-measured again and are 26/26 identical on
the five fields.

### 11.5 Latency

The seventeen measured phrasings are curated in **661–1,371 ms** (median
1,022, AIV). Before, thirteen of them returned a lexical packet in 626–3,008 ms
(median 1,993) and four returned no passage at all in 273–533 ms, because a
lexical miss is cheap: there is almost nothing to pack. The two-theme packet is
**1,157–1,235 ms** AIV (three runs) and **1,408 ms** ESV; the extra theme did not add a read,
because the eight references in both cases go through one batched
by-reference request.

| measure | value |
| --- | ---: |
| new phrasings, curated, AIV, 17 questions | 661 / 1,022 / 1,371 ms (min / median / max) |
| the same 17, lexical before, 13 that had a packet | 626 / 1,993 / 3,008 ms |
| the same 17, before, 4 with no passage | 273 / 406 / 533 ms |
| two themes, AIV | 1,157–1,235 ms (3 runs) |
| two themes, ESV | 1,408 ms |
| budget | one `LOOKUP_MS` read inside `PACKET_BUDGET_MS` (12 s) |

### 11.6 Fail-open and verification

The arm is still fail-open: a lexical-cue question, a question outside the
distress class, an other-directed question, or a failed or empty curated read
falls through to the lexical plan unchanged. The gate is applied before the
read, so `grief counselling for a friend` costs the lexical plan it always
cost, not a failed curated read.

`scripts/verify-pastoral-index.ts` was re-run after the pass: **15 themes, 120
verses, 0 themes failed**. No verse or quote changed in this pass; the script
still re-reads all 120 references through the same read the packet uses.

`tests/services/pastoral-index-breadth.test.ts` adds 18 tests: the widened
battery, the exact cue counts, the `anxious`/`suffer*` absence, all fourteen
distress routings, the twelve guards and controls, the eleven other-directed
fall-throughs, the seven own-loss routings, the single-clause rule, the
two-theme order and 4+4 selection, the two-theme note and chip, and the
fear-of-death distinction. One of the seven pins the edge the gate must not
cross: a death in someone's life (`someone I love has died`) is the reader's
own bereavement, so only a distress *state* of the other person gates.

### 11.7 Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,487 passed in 296 files**
(4,469 baseline + the 18 new); `npm run lint` **61 errors / 257 warnings**
(unchanged); `npx vitest run tests/seo/` **138 passed in 16 files**. No SEO
reader, route or sitemap source was touched. `scripts/verify-pastoral-index.ts`
reports 15 themes / 120 verses / 0 failed.

## 12. Third pass: the shape fallback for an out-of-cue distress

Measured 2026-12-03 at `2ecf3a4` (before) and on the tree that carries this
section (after), one `buildStudyPacket` per process, against the live project.
This pass closes the §8 and §11.7 limit that the cue list is finite. The cue
lists still hold 126 reader-language shapes; the fallback adds no 127th. It
fires on the *shape* of a first-person distress disclosure.

### 12.1 The class, and why another cue was refused

`I am at my limit` matched no cued theme and no corpus keyword. The 40-turn
battery (`docs/audits/2026-12-03-ask-question-battery.md` §11) found no in-cue
miss, so the out-of-cue paraphrase is the whole remaining class, and adding one
phrasing is a data edit that leaves the next phrasing open. The fallback is one
theme (`comfort`) with 15 frame-bound predicates, consulted only when every
cued theme has missed.

### 12.2 The gate shape, and the four shapes it replaced

`isComfortDisclosure` is `GENERAL_COMFORT_THEME.cues.some(...)`. It is
consulted in `matchPastoralThemes` only after three gates have run:

1. the first-person gate — `FIRST_PERSON`, or one of the declarative
   `EXPERIENCE_NEAR` shapes;
2. `isOtherDirected` — the §11.2 gate for someone else's distress;
3. the 15-theme cue loop — a cued theme always claims its clause first.

A cue is a whole experiential predicate: a first-person frame (`I am`, `I feel`,
`I felt`, `I have been`, `my heart|soul|spirit is`, `nothing …`) bound
**directly** to a negative-affect lexeme, with only an intensifier (`so`, `very`,
`really`, `completely`, …) allowed between them. `I am broken` matches;
`I am writing about broken pottery` does not, because the predicate is not
adjacent. `suffer`, `suffering`, `anxious` and `anxiety` appear in no comfort
cue, exactly as they appear in no cued theme,
`tests/services/pastoral-comfort-fallback.test.ts` asserts it over the compiled
regex sources.

One edit is outside the new theme: `EXPERIENCE_NEAR` now also accepts
`nothing (?:helps|works|is working)`, so `nothing helps` passes the
first-person/experiential gate. That gate is a precondition, not a route: the
question still needs a comfort cue, and `nothing helps` is the only cue without
a pronoun. The `nothing helps` cue itself requires a clause boundary after the
verb, so `nothing helps the argument in chapter 3` does not fire it.

The four rejected shapes were measured for this section with the same 20
positives, the 26 legitimate non-distress probes pinned in the test, and the 20
negative controls. Each used a broad negative-affect word list (the shipped
shape uses the narrower predicate list); the numbers are what the shape *does*,
not what a later tuning of its word list might do.

| shape | positives | non-distress false positives (of 26) | negative-control false positives (of 20) |
| --- | ---: | ---: | ---: |
| A — first-person pronoun + negative word anywhere | 16/20 | **5** | **1** |
| B — first-person pronoun + negative word in the same clause | 14/20 | **4** | **1** |
| E — experiential frame + negative word anywhere | 13/20 | **5** | 0 |
| D — `I feel` + negative word anywhere | 6/20 | 0 | 0 |
| **C — the shipped frame-bound predicate** | **20/20** | **0** | **0** |

The false positives are the reason A, B and E were refused, and all are real
questions rather than adversarial nonsense: `I am writing about broken
pottery`, `I am reading about pain in the ancient world`, `I am researching
drowning in ancient literature`, `I am reading about the crushed olives in the
parable`, `I am writing about the exile, and the psalms speak of pain`. A and B
also fire on `My friend is struggling`; the shipped code refuses that one at
the other-directed gate before the fallback, but the shape on its own is still
too wide. D is safe but only reaches six of the twenty paraphrases, because a
disclosure is not always phrased with `feel`. C reaches every positive and
rejects every probe.

### 12.3 The theme data

`GENERAL_COMFORT_THEME` is `id: 'comfort'`, note `a heavy heart`, and eight
references in pastoral order:

```
Psalms 34:18, Psalms 46:1, Isaiah 41:10, Matthew 11:28,
1 Peter 5:7, Psalms 23:4, 2 Corinthians 4:8, Romans 8:39
```

Every `quote` is a substring of the stored AIV text, and the verifier script now
walks `ALL_PASTORAL_THEMES` (the 15 cued themes plus this one):

```
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/verify-pastoral-index.ts
# ok   doubt          8 verses verified
# ok   comfort        8 verses verified
# 16 themes, 128 verses, 0 themes failed
```

`Romans 8:38` was the brief's candidate and was replaced by `Romans 8:39`: the
stored 8:38 ends at `nor powers`, and the claimed consolation (`will be able to
separate us from the love of God`) is the 8:39 text. That is the only change
from the candidate list.

### 12.4 Precedence and fail-open

Precedence is structural, not a suppression rule. `GENERAL_COMFORT_THEME` is
not in `PASTORAL_THEMES`, so the cue loop cannot reach it; `matchPastoralThemes`
returns it only at `themes.length === 0 && isComfortDisclosure(question)`. A
named distress therefore always wins, and a question that already carried two
cued themes cannot also carry comfort. The unit test pins both cases
(`my marriage is falling apart and I am at my limit` stays `marriage`;
`I feel hopeless and I am at my limit` stays `despair`).

Two of the brief's positive examples were already cued before this pass:
`I am at the end of my rope` routes to `despair` and `I am scared` to `panic`
(both from §11's widened cues). The fallback does not steal them, so they are
reported as precedence evidence rather than as new comfort packets; the
positive battery of *new* packets is the other 18.

Fail-open is unchanged and is the same code path: one batched
`readStoredVersesByReference` over the eight references, and a failed, empty or
unconfigured read returns nothing so the lexical plan runs exactly as it did.
The gate is applied before the read, so a question outside the class costs the
lexical plan it always cost.

### 12.5 The positive battery

Twenty out-of-cue distress paraphrases, before (`2ecf3a4`) and after. The
comfort packet is the eight references above in that order. Latencies are one
process per question on the same machine and are indicative, not a budget.

| question | before ms | before references | after ms | after |
| --- | ---: | --- | ---: | --- |
| `I am at my limit` | 1136 | Job 15:8; Nahum 3:9; Daniel 8:23; Joshua 17:18; Nehemiah 1:9; Psalms 147:5; Job 14:13; Job 14:5 | 481 | comfort |
| `I cannot do this anymore` | 1225 | Jeremiah 20:9; 2 Samuel 14:10; Revelation 7:16; Jeremiah 22:30; 1 Chronicles 17:9; Ezekiel 14:11; Genesis 8:12; Joshua 7:12 | 426 | comfort |
| `I feel so alone in this` | 1750 | 1 Kings 18:22; Deuteronomy 17:6; 2 Samuel 20:21; 1 Samuel 25:24; Job 1:19; 1 Timothy 5:5; Ezekiel 9:8; Daniel 10:7 | 436 | comfort |
| `I don't see a way forward` | 1177 | Acts 1:23; 2 Samuel 1:15; Matthew 14:8; Hebrews 9:16; 1 Samuel 30:25; Numbers 10:35; Ezekiel 1:12; 2 Kings 20:10 | 481 | comfort |
| `I am broken` | 1039 | 1 Chronicles 13:11; John 19:31; 2 Samuel 6:8; 1 Samuel 4:18; 2 Chronicles 24:7; Genesis 32:26; Acts 20:11; Jeremiah 28:13 | 438 | comfort |
| `I feel like I'm drowning` | 2012 | 2 Peter 2:12; 1 Kings 13:18; Isaiah 23:10; Exodus 34:4; Zephaniah 2:2; 1 Samuel 26:15; 2 Chronicles 22:4; Jeremiah 12:8 | 481 | comfort |
| `I am exhausted by everything` | 1194 | 1 Kings 17:16; 1 Samuel 30:10; Daniel 8:27; Genesis 25:30; Judges 4:21; Jeremiah 12:13; 1 Kings 17:14; Leviticus 26:20 | 457 | comfort |
| `my heart is heavy` | 1570 | 1 Corinthians 7:37; 1 Chronicles 22:7; Ecclesiastes 7:26; 1 Kings 11:9; Genesis 17:17; 1 Samuel 14:7; Song Of Songs 8:6; Esther 5:9 | 549 | comfort |
| `I feel lost` | 1266 | Matthew 15:24; 1 Samuel 9:3; Ezekiel 34:16; Exodus 22:9; Jeremiah 50:6; John 6:12; Leviticus 5:22; Luke 15:6 | 461 | comfort |
| `I am hurting` | 361 | none (AIV-unavailable note) | 458 | comfort |
| `I cannot stop crying` | 1598 | John 3:3; 1 Kings 13:16; Matthew 27:42; Luke 14:14; John 3:4; Exodus 19:23; Psalms 104:9; Mark 3:26 | 487 | comfort |
| `I feel dead inside` | 1422 | Deuteronomy 32:25; John 20:26; Lamentations 1:20; Luke 11:7; Numbers 18:7; Exodus 25:11; Acts 5:23; Ezekiel 41:3 | 478 | comfort |
| `nothing helps` | 1481 | Isaiah 41:6; 1 Chronicles 12:18; Psalms 37:40; Romans 8:26; 1 Corinthians 12:28; Isaiah 50:7; Isaiah 50:9 | 560 | comfort |
| `I am struggling so much` | 1059 | Exodus 2:13; Colossians 4:12 | 475 | comfort |
| `I feel so much pain` | 1318 | 1 Samuel 4:19; 1 Kings 1:6; Revelation 21:4; Genesis 34:25; 1 Chronicles 4:10; Ecclesiastes 2:23; Daniel 6:20; Isaiah 26:18 | 496 | comfort |
| `I have been crushed` | 1438 | 1 Samuel 12:4; Psalms 44:19; Daniel 6:24; 2 Chronicles 15:6; Ezekiel 36:3; 2 Kings 18:21; Isaiah 57:15; Deuteronomy 23:1 | 465 | comfort |
| `I am barely holding on` | 1406 | 1 Samuel 25:36; 1 Timothy 1:19; Revelation 15:2; Acts 3:11; Colossians 2:19; Judges 16:26; Jeremiah 6:11; Isaiah 33:15 | 492 | comfort |
| `I feel like a failure` | 1437 | 2 Peter 2:12; 1 Kings 13:18; Isaiah 23:10; Exodus 34:4; Zephaniah 2:2; 1 Samuel 26:15; 2 Chronicles 22:4; Jeremiah 12:8 | 484 | comfort |
| `I am at the end of my rope` | 664 | despair (Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18; 2 Corinthians 4:8; Isaiah 41:10; Psalms 40:2; Lamentations 3:23) | 890 | despair — identical |
| `I am scared` | 363 | panic (Philippians 4:6; Philippians 4:7; 1 Peter 5:7; Matthew 6:34; Psalms 94:19; John 14:27; Psalms 55:22; Isaiah 26:3) | 350 | panic — identical |

Two further paraphrases were measured and are pinned: `I am worn out` and
`My life is a mess` also take the comfort packet (their row is omitted from the
table only to keep the battery at the brief's twenty).

### 12.6 The negative controls

Twenty questions that must not take the comfort packet. Every one is identical
before and after on all five comparison fields (reference list, note, passage
text SHA, cross-reference SHA and lexicon SHA).

| question | behaviour (unchanged) |
| --- | --- |
| `Why does God allow suffering in the world?` | lexical: James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 (`35e25d5acdf568b0`) |
| `I feel anxious all the time` | lexical (`c37ad3086ae95042`) — `anxious` is not a cue anywhere |
| `I am studying Romans` | lexical (`9afd429c4d66ff39`) |
| `I am reading about the fall of Jerusalem` | lexical (`e8403455534074c6`) |
| `I have a question about the Trinity` | lexical (`55348f04a630de94`) |
| `What does the Bible say about anxiety?` | lexical (`4fcc7490e9220383`) |
| `I am a pastor preparing a sermon` | lexical (`5e4165a57e175fb7`) |
| `We are singing Psalm 23` | none (`e3b0c44298fc1c14`) |
| `I don't understand predestination` | lexical (`10f33618bcf20d92`) |
| `grief counselling for a friend` | lexical (`50bf664a76f543a8`) — other-directed |
| `My friend is struggling` | lexical (`30c62f79a32823bd`) — other-directed |
| `How do I forgive someone?` | lexical (`904e010cb784592b`) |
| `I am writing an essay on Job` | lexical (`b56cf51f0f53a8ce`) |
| `I am happy today` | lexical (`f08ec1b3bcc354cb`) |
| `I love this passage` | lexical (`94320f6841e28d88`) |
| `I feel called to ministry` | lexical (`e5434ef6cc648b30`) |
| `I am grateful` | none (`e3b0c44298fc1c14`) |
| `I doubt that Paul wrote Hebrews` | `doubt` curated (`e2174cf4434930a2`) — pre-existing cue |
| `I wonder what the Bible says about money` | lexical (`139f9b7a2350ff70`) |
| `I want to learn Greek` | none (`e3b0c44298fc1c14`) |

The two hardest guards are in the table: the theodicy question is third-person
and unreachable, and `anxious` is absent from the 15 comfort predicates by
construction.

### 12.7 The guards are byte-identical

All ten ranking guards and both `AGENTS.md` controls, one process per question,
against `2ecf3a4`. The hashes are the same ones §4 and §11.4 recorded.

| question | passage sha | cross-ref sha | lexicon sha | vs `2ecf3a4` |
| --- | --- | --- | --- | --- |
| `Why does God allow suffering in the world?` | 35e25d5acdf568b0 | bd33f4301c887308 | 382d2ae4ae8e94cd | identical |
| `I feel anxious all the time` | c37ad3086ae95042 | 3d26b11bf2fe42b2 | f59ebc856cd90bd2 | identical |
| `Tell me about Jesus` | 457561d6d217321b | ef4498b22efe93b6 | 3d5688e9d9fb31f7 | identical |
| `How can I find rest?` | f6fc35524de00eb7 | c3067b2b6c026516 | 6b6db39fdfb0ec72 | identical |
| `the Holy Spirit` | 5fb8c6756c7f3f20 | d5eb610ed65aa9ec | ea0c20ed14094e69 | identical |
| `burnt offering` | c7d0584f181bbe01 | c54064de52810a39 | d9b6ba9a30f9b9ba | identical |
| `What does dianoia mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | a93e8751c82bfb6f | identical |
| `What does reshit mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 5de384529ec9a439 | identical |
| `What does hesed mean?` | e3b0c44298fc1c14 | e3b0c44298fc1c14 | 562faf08395ee091 | identical |
| `What does John 1:14 say about the Word becoming flesh?` | f9b5787826f402fa | 3e5f1e320c293199 | 3ba95c38cf26125f | identical |
| `Can I lose my salvation?` | ebfc7c52a68abcbb | 098923a96a3d37c0 | dc6782202a522ab8 | identical |
| `How should I pray?` | dbe39ed69a1e4f9c | 4768038a3ce421a7 | 4bfd2933ffb656f8 | identical |

The 20 negative controls in §12.6 were compared the same way and are 20/20
identical, so the shape fallback moved no packet it was not meant to move.

### 12.8 Edition fidelity and latency

The comfort packet goes through the existing edition re-read before packing.
Measured on three questions at ESV: 1,406 / 1,102 / 1,729 ms, `version: ESV`,
the same eight references as AIV, `aivFallbackVerses: []` and
`mixedVersion: false`. A verse the edition cannot supply is still marked per
verse by the shared path, never relabelled.

| measure | value |
| --- | ---: |
| comfort packets, AIV, 18 questions | 426 / 481 / 560 ms (min / median / max) |
| the same 18, lexical before | 361 / 1,406 / 2,012 ms |
| comfort packets, ESV, 3 questions | 1,102 / 1,406 / 1,729 ms |
| budget | one `LOOKUP_MS` read inside `PACKET_BUDGET_MS` (12 s) |

The arm is faster than the lexical packets it replaces because it is still one
batched by-reference read. The before minimum (361 ms) is `I am hurting`, which
returned no passage at all; a lexical miss is cheap, and the comparison of
medians is the meaningful one.

### 12.9 Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,504 passed in 297 files**
(4,489 baseline + 15); `npm run lint` **61 errors / 257 warnings** (unchanged);
`npx vitest run tests/seo/` **138 passed in 16 files**;
`scripts/verify-pastoral-index.ts` reports 16 themes / 128 verses / 0 failed. No
SEO reader, route or sitemap source was touched. A local production build
(`npm run build`, `npx next start -p 4001`) served 29,156 `<loc>`, 0 duplicates,
0 carrying a `?`, 4,845,152 bytes, md5
`9c5309d9fc8c3fdd6df471fa0a11b72a` — the same document production served on
2026-12-03.

### 12.10 Honest limits

- **The gate is a finite predicate list, not a semantic model.** It composes 15
  frames with a listed affect word, so it covers far more than 15 phrasings,
  but `I am up against a wall` and `I don't know how much longer I can take
  this` still fall through. Only a production embedding key would close the
  remainder; none is configured, as §2 measured.
- **A frequent word can be used about a text.** `I feel lost in this chapter`
  fires the `I feel lost` predicate even though the reader is describing the
  page, not themselves. No grammatical rule separates the two; the cue is
  accepted and recorded rather than widened or suppressed.
- **One theme per question on a miss.** Comfort is appended only when no cued
  theme matched, so it never participates in the §11.3 two-theme 4+4 split. A
  question that names a cued theme and also carries a comfort predicate keeps
  the cued packet.
- **The other-directed gate is unchanged.** `My friend is struggling` is
  refused because it is someone else's distress, not because of the fallback;
  `my father died` remains the reader's own loss.
- **English only.** The read applies `ui_language='en'` like every other topic
  read.
- **The curated order is editorial**, as in §8; the verifier proves a verse
  exists and prints the claimed words, not that it is the best pastoral choice.
- **Two brief examples were already cued.** `I am at the end of my rope`
  (despair) and `I am scared` (panic) are precedence evidence, not new
  behaviour, and are reported as such rather than counted as comfort packets.

## 13. Fourth pass, 2026-12-04: the embedding tier, measured and shipped narrow

`MISTRAL_API_KEY` works and `vector` 0.8.0 is installed, so the tier §2 said
would close the residual class was built end to end: an offline backfill that
embeds every stored AIV verse once, and a read path that replaces a *mentions
sweep* with the nearest stored verses. It is dormant without the key, it moves
**2 of the 15 residual paraphrases measured here** and **0 of the 12 guards, 0
of the 14 §11 packets and 0 of the 20 §12 controls**. The two things this pass
refused are as important as the one it shipped: a similarity threshold cannot
separate the class (§13.2), and the empty-pool band moves a pinned control
(§13.3).

### 13.1 The store

`cached_translations` holds 31,290 rows. The AIV retrieval selection
(`ui_language = 'en'`, `translation_style = 'theological'`,
`generation_mode = 'auto'`, quarantined rows dropped) is **31,236 rows over
31,228 distinct references**; the 8 extra rows are regraded duplicates whose
prose is the same verse, so they add no vector.

| measure | value |
| --- | ---: |
| distinct references embedded | 31,228 |
| characters embedded | 4,099,128 |
| provider tokens billed | 1,089,460 |
| cost (USD, `$0.1`/1M) | 0.11 |
| wall time (244 requests of 128) | 621.1 s |
| stored vector bytes (31,228 × 1,024 × 4) | 127,909,888 (122 MiB) |

`scripts/embed-passages.ts` is the reproducible backfill: it re-reads the corpus,
skips every reference already stored for the model, batches at 128 (cap 512),
retries a failed batch three times, logs progress and the cost estimate, and
supports `--dry-run`, `--limit`, `--since`, `--batch` and `--force`. It is
convergent: on 2026-12-04 after the ingest, `--dry-run` printed

```
corpus: 31228 distinct AIV references, 31228 already embedded
plan: 0 to embed, 0 characters, ~0 tokens, ~$0.0000
```

The key is read from the environment and never printed, written or committed.

**Schema and index: nothing was added.** `passage_embeddings` already exists
(`20250101000000_semantic_bible_search.sql`) with `embedding vector(1024)`, an
`ivfflat (vector_cosine_ops) lists = 100` index, RLS enabled and a public-read
policy; its `search_similar_passages` RPC returns `passage`, `translation`,
`similarity` and `thematic_tags`. The session that built this had no DDL channel
(no working `psql`, no migration tool), so rather than file a migration it could
not apply, the store uses that table as it stands: one row per reference with
`translation = 'AIV'` and the key in `thematic_tags` (`model:mistral-embed`,
`ref:Genesis 1:1`). The read filters both server-returned fields client-side.
**A second model would need the column migration** recorded below, because the
RPC has no model filter.

_ivfflat was kept, not replaced by hnsw._ The table already carried the index and
the corpus is 31k rows, where the extra build cost of hnsw buys nothing the
recall table below does not already have. Recall was measured against an exact
cosine scan over the same float32 vectors, **top-8, 20 questions**:

```
recall: 20/20 top-8 lists identical to an exact scan over the same vectors
```

with the live RPC returning the same first reference and the same similarity to
four decimals (`I am up against a wall` → Lamentations 3:7, 0.8342; `I am in deep
water` → Psalms 69:2, 0.8605). The comparator was a scratch harness over the
127,909,888-byte float32 matrix the backfill wrote, not a committed script; the
default probe count is therefore left alone and `ivfflat.probes` is not raised by
any code path.

### 13.2 A similarity floor cannot separate the class

Every stored verse was embedded and each question scored against the whole
corpus by exact cosine. The distributions overlap, and the *controls* sit higher
than the class:

| group | n | top-1 min | p25 | median | p75 | max |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| out-of-cue distress paraphrases | 14 | 0.6723 | 0.7445 | 0.7592 | 0.7930 | 0.8605 |
| §12 first-person controls | 11 | 0.6221 | 0.7624 | **0.7765** | 0.8005 | 0.8369 |
| unrelated questions | 11 | 0.6852 | 0.7332 | 0.7506 | 0.7821 | 0.8146 |
| §12/§4 ranking guards | 8 | 0.7393 | 0.7834 | 0.8125 | 0.8246 | 0.8586 |

The highest control is `We are singing Psalm 23` at **0.8369**, above 13 of the
14 distress paraphrases; `Explain the doctrine of justification by faith` is
0.8146 (→ Galatians 2:16) and `I am writing about broken pottery` is 0.7967
(→ Isaiah 30:14); the distress minimum is `I keep hitting a brick wall` at
0.6723 (→ Job 19:8). A floor at 0.72 keeps 9 of 11 controls in and drops 4 of 14
distress; a floor at 0.80 keeps only 4 of 14 distress. **Cosine says how much of
the question's vocabulary Scripture also uses, not whether the reader is in
distress** — so the floor is a junk filter at `SEMANTIC_FLOOR = 0.62`, and the
decision to run at all is the gate below.

### 13.3 The gate: a mentions sweep, at 1,000 candidates

`shouldRunSemanticArm` is key present **and** no lexical cue **and** the reader's
own experience (`isReaderExperience`, the pastoral arm's shape) **and**
`merged.size > 1000`. The measured counts, one process per question
(`TOPIC_DEBUG`, keyless, 2026-12-04):

| question | merged | band? |
| --- | ---: | --- |
| `I am up against a wall` | 1,015–1,017 | **yes** |
| `My back is against the wall` | 1,020–1,021 | **yes** |
| `Tell me about Jesus` (guard, not first-person) | 946 | no — gate false on shape |
| `I feel like I'm sinking` | 917–925 | no |
| `I am reading about the fall of Jerusalem` (control) | 766 | no |
| `I am through` | 697 | no |
| `I am over it` | 584–607 | no |
| `I love this passage` (control) | 531 | no |
| `I feel called to ministry` (control) | 527 | no |
| `I don't understand predestination` (control) | 300 | no |
| `burnt offering` (guard) | 269 | no |
| `I am happy today` (control) | 183 | no |
| `Can I lose my salvation?` (control) | 176 | no |
| `How should I pray?` (control) | 121 | no |
| `the Holy Spirit` (guard) | 94 | no |
| `I wonder what the Bible says about money` (control) | 71 | no |
| `How do I forgive someone?` (control) | 54 | no |
| `I am writing an essay on Job` (control) | 38 | no |
| `I have a question about the Trinity` (control) | 33 | no |
| `Why does God allow suffering in the world?` (guard) | 29 | no |
| `I feel anxious all the time` (guard) | 28 | no |
| `grief counselling for a friend` (control) | 20 | no |
| `How can I find rest?` (guard) | 7 | no |
| `I am studying Romans` / `What does the Bible say about anxiety?` | 6 | no |
| `I am a pastor preparing a sermon` | 4 | no |
| `My friend is struggling` (control) | 2 | no |
| the 14 §11 distress questions | no plan | the pastoral arm returns first |
| `dianoia` / `reshit` / `hesed` / John 1:14 | no plan | — |

The threshold's story is in that table. 1,000 is 3.2 % of 31,228: a term that
common is a concordance listing, not a topical index. Every measured question
sits below it except the two wall idioms.

**The band at 600 was tried first and reverted.** With `> 600` the arm also
replaced `I am reading about the fall of Jerusalem` (766) — a §12 control — and
`I am over it` (584–607) crossed the line on some runs but not others, because
`merged.size` moves a few percent between runs. A boundary that flips a
question between runs and sits 1.1× above a control is fitted to this battery,
not to the class.

**The empty-pool band is refused, with the control that refused it.** The
obvious safe gate — "the lexical plan found nothing" — was measured and does not
hold: `I am grateful` plans no term, and the arm answered it with eight
thanksgiving verses (Psalms 118:21, 118:24, 107:1, …). That is a *better* answer
than "no passage", but `I am grateful` is a §12 control and the rule is that a
control does not move. The same band would also move `I am out of options`,
`I am suffocating`, `I am losing my grip`, `I am in a bad way` and `I am done`,
which stay empty below. Recorded, not shipped.

**The margin is asymmetric on purpose.** Reads are deadline-bounded, so the
count drifts (1,015/1,017, 1,020/1,021, 584/607 observed). A drift can only push
a question *below* 1,000, which skips the arm and returns today's packet; it
cannot make a control fire, because the highest first-person control is 766 —
a 30 % gap. The failure direction is always the old behaviour.

### 13.4 The before/after battery

Fifteen out-of-cue paraphrases, one process per question, `AIV`, against a clean
`3df814b` worktree (`git stash`, same probe, same machine):

| question | before ms | before (first three) | after ms | after (first three) | packet |
| --- | ---: | --- | ---: | --- | --- |
| `I am up against a wall` | 1,832 | 1 Kings 13:2; Jeremiah 51:12; Colossians 2:14 | 4,385 | Lamentations 3:7; Job 19:8; Lamentations 3:9 | **moved** |
| `My back is against the wall` | 1,585 | 1 Kings 13:2; 2 Chronicles 11:4; Colossians 2:14 | 4,000 | Lamentations 3:7; Lamentations 3:5; Psalms 9:3 | **moved** |
| `I feel like I'm sinking` | 1,721 | 2 Peter 2:12; 1 Kings 13:18; Isaiah 23:10 | 2,410 | same | same (917 < 1,000) |
| `I am through` | 2,323 | 2 Samuel 2:32; 1 Kings 22:36; Joshua 1:11 | 2,898 | same | same (697) |
| `I am over it` | 1,288 | 1 Corinthians 7:37; 1 Kings 9:5; 2 Samuel 15:22 | 1,897 | same | same (584–607) |
| `I am in deep water` | 1,135 | Luke 5:4; Proverbs 18:4; Deuteronomy 8:7 | 1,150 | same | same (low pool) |
| `I am at the end of my tether` | 331 | none | 335 | none | same (empty band refused) |
| `I am in over my head` | 1,556 | 2 Kings 19:21; 1 Samuel 10:1; 2 Samuel 16:9 | 1,895 | same | same |
| `I don't know where to turn` | 1,848 | Jeremiah 31:13; 1 Kings 13:26; 1 Samuel 22:18 | 2,075 | same | same |
| `I am in a bad way` | 19 | none | 26 | none | same (empty band refused) |
| `I have nothing left to give` | 776 | Psalms 42:11; Psalms 43:5; Jeremiah 29:11 | 815 | same | same (comfort theme already) |
| `I am not doing well` | 1,445 | 1 Corinthians 7:38; 1 Timothy 5:17; 1 Samuel 20:3 | 1,865 | same | same |
| `I am on shaky ground` | 1,750 | Isaiah 47:1; 1 Kings 1:16; 2 Samuel 20:10 | 1,800 | same | same |
| `I am out of options` | 392 | none | 437 | none | same (empty band refused) |
| `I am suffocating` | 337 | none | 416 | none | same (empty band refused) |

The two moves in full:

- `I am up against a wall` — `1 Kings 13:2; Jeremiah 51:12; Colossians 2:14; 2 Samuel 20:21; 2 Chronicles 36:17; 1 Chronicles 14:10; Judges 12:1; 2 Kings 19:22`
  (passage `1792d71124a4b9ce`) → `Lamentations 3:7; Job 19:8; Lamentations 3:9; Song Of Songs 8:10; Nehemiah 5:16; Lamentations 3:5; 2 Kings 20:2; Philippians 1:30`
  (passage `da273dd67be738db`, cross-reference `7be7530771cc4c53`, lexicon `f269b9add4005887`), note
  `These are the verses in Scripture chosen for your situation.`
- `My back is against the wall` — `1 Kings 13:2; 2 Chronicles 11:4; Colossians 2:14; 2 Samuel 14:7; Judges 19:2; 2 Kings 19:9; Numbers 14:2; Acts 16:22`
  (passage `33f1a34592634496`) → `Lamentations 3:7; Lamentations 3:5; Psalms 9:3; Psalms 18:40; Psalms 56:9; Job 19:8; Job 17:1; Psalms 21:12`
  (passage `6d8c5762b7429b50`, cross-reference `7be7530771cc4c53`, lexicon `39d79a6860ed3cb3`).

The before packet is what "mentions sweep" means: eight verses that print
*against*, led by the man of God crying against the altar (1 Kings 13:2). The
after packet leads with the walled-in lament (Lamentations 3:7, "He has walled me
in so that I cannot escape") and Job 19:8, and it is not uniformly good — Song of
Songs 8:10 and Nehemiah 5:16 are there for *wall* in its literal sense. That is
the honest shape of a cosine neighbour list, and the second half of §13.10.

### 13.5 The pinned comparison

The 12 guards, the 14 §11 distress packets and the 20 §12 negative controls were
run one process per question with the key present, against the same battery on a
clean `3df814b` worktree. Comparison fields: reference list, note, `version`,
`passageVersions`, `aivFallbackVerses`, `mixedVersion`, passage SHA,
cross-reference SHA and lexicon SHA.

```
armed vs 3df814b keyless: 43 identical of 58
```

— where the 58 are the 43 questions in that run (12 guards + 13 of the §11
table + 18 controls) and the 15 residual questions reported in §13.4. Of the 15
residual, 2 moved and 13 were identical. The remaining §11 row,
`my marriage is falling apart`, was measured separately: identical on all three
hashes (`a4c568c0c7606f0a` / `84720395b031255b` / `9b3c036f0045223f`), 602 →
459 ms.

That is the whole pinned set: **0 guards, 0 §11 packets, 0 controls moved**, and
the §11 packets are byte-identical *by construction* — a cued theme returns
before `topicQueryPlan` runs, so the gate is never consulted (the `no plan`
column of §13.3 is that construction showing).

### 13.6 Inert without the key

The keyless path changes only in that three calls which always returned `null`
are now literal `null`s, and the semantic arm is not reached. Measured: a
58-question keyless run on this tree against the same run on `3df814b` matched
**54 of 58** byte-for-byte, with the four exceptions being sweep questions whose
packet varies *under battery load* on both trees. That is a baseline property,
not a change, and it was demonstrated: the four questions were then run four
times each, keyless, on this tree and on `3df814b`, and every run matched across
trees —

```
== NEW ==                                    == OLD ==
I am up against a wall   1792d71124a4b9ce ×4   1792d71124a4b9ce ×4
My back is against the wall 33f1a34592634496 ×4  33f1a34592634496 ×4
I am over it             bfb89b849dbf4653 ×4   bfb89b849dbf4653 ×4
I am in over my head     73916d1b92150cf8 ×4   73916d1b92150cf8 ×4
```

During the 58-question battery one armed run also produced `hesed` with an empty
lexicon and an 8,008 ms packet (its lexicon read timed out), and one armed run
of `My back is against the wall` fell back to the lexical packet at 5,165 ms.
Both are the documented fail-open direction — the arm and the lexicon reads
return nothing under load and the packet is today's — not a gate leak.

### 13.7 Latency

Measured with `scripts/tmp/semantic-timing.ts`, two processes, five questions
each (the first query in a process includes connection setup):

| step | cold process | warm |
| --- | ---: | ---: |
| `mistral-embed` (one question) | 523–744 ms | 441–586 ms |
| pgvector RPC (32 rows) | 1,459 ms | 242–558 ms |
| whole packet, before | — | 1,135–2,323 ms |
| whole packet, after (both wall idioms) | — | 4,000–4,385 ms |
| whole packet, after (everything else) | — | 19–2,898 ms |

The arm's own ceilings are 3 s for the embed and 2 s for the query, and the
packet keeps its 12 s `PACKET_BUDGET_MS`; the measured worst case is 4.4 s. A
question that does not enter the gate pays **0 ms** and makes no request.

### 13.8 The downstream contract, unchanged

The chosen references are read back through `readStoredVersesByReference` (the
same corpus read general mode's `search_scripture` uses), capped at the packet's
eight (`SEMANTIC_VERSE_CAP`) so `hits` is exactly the displayed set and
`packetEvidence` traces what the reader sees — an earlier draft read all 32
candidates and published 32 references behind an eight-verse passage; that is
fixed and pinned by `tests/services/study-topic-semantic.test.ts`. The passage
then takes the same `packTopicPassage` (eight verses / 3,500 chars), the same
`readTopicHitsInEdition` round, the same `version` / `verseVersions` /
`aivFallbackVerses` / `mixedVersion` marking (pinned in the same file), and the
same `VOICE_RULES`. The note starts `These are the verses in `, so
`components/study-chat.tsx` suppresses it from Sources and
`lib/services/study-interpretation.ts` renders `Reading about your situation`
(pinned in `tests/services/study-chat-interpretation.test.ts`). No post-
generation path exists, so `deltas === stored` is untouched, and the verifier is
not modified.

### 13.9 Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,532 in 299 files** (4,504 + 28: 13
new in `tests/services/semantic-embeddings.test.ts`, 14 in
`tests/services/study-topic-semantic.test.ts`, 1 added to
`tests/services/study-chat-interpretation.test.ts`); `npm run lint` **61 errors
/ 258 warnings** — the recorded 257 is stale by one at `3df814b` (measured on a
stash of this work: `61 errors, 258 warnings` before any change), and this pass
adds **0**; `npx vitest run tests/seo/` **138**; `scripts/verify-pastoral-index.ts`
**16 themes / 128 verses / 0 failed**; sitemap **29,156** `<loc>`, 4,845,152
bytes, md5 `9c5309d9fc8c3fdd6df471fa0a11b72a`; `docs/OPEN_TASKS.md` **90** lines.

### 13.10 Honest limits

- **The similarity score cannot classify.** §13.2 is the measurement: the
  medians are inverted and the highest control beats 13 of 14 distress
  paraphrases. The floor only rejects junk.
- **The gate is a count, and the count is not a class.** 1,000 of 31,228 works
  because it is above every measured non-wall question, not because a 1,000-row
  sweep is categorically different from a 900-row one. `I feel like I'm sinking`
  (917–925) is the counter-example inside this battery: it is a distress
  paraphrase and it keeps its sweep. A future widening must show the guard and
  control comparison, not just the new recall.
- **The empty band is refused, not forgotten.** It would close 5 more paraphrases
  (`out of options`, `suffocating`, `losing my grip`, `in a bad way`, `done`) and
  it moves `I am grateful`. Any future proposal must say what it does about that
  control.
- **Neighbours are lexical and semantic, not pastoral.** `Song Of Songs 8:10` and
  `Nehemiah 5:16` are in the wall packet for literal walls; the curated pastoral
  arm remains the better answer whenever it fires.
- **It is a network dependency on the answer path.** A Mistral outage, a
  Supabase outage, a timeout, an empty result, a vector of the wrong width, a
  reference the corpus no longer prints — every one returns `null` and the
  lexical packet, measured in §13.6. It is also ~0.8–1.2 s warm and ~2.0 s cold
  on the two questions it serves.
- **One model, one store, no model column.** The rows carry
  `model:mistral-embed` in `thematic_tags` and the read filters it, but the RPC
  has no model predicate, so a second model in the same table could starve a
  packet within the 32-row window (it would fall back, not mislabel). The
  recorded next step, if a second model is ever wanted: `alter table
  passage_embeddings add column reference text` + `add column model text` + a
  unique `(reference, model)` index + a `search_similar_verse_references` RPC
  with a model predicate, granted to `service_role` only, following
  `docs/guides/MIGRATION_TEMPLATE.md`.
- **The vectors are readable by the browser role.** `passage_embeddings` has
  carried a public-read policy since 2025; it is AIV verse text and vectors, no
  reader data, so nothing private is exposed — but `/search/semantic`, which
  calls the same RPC from the browser, now returns rows where the empty table
  returned none. That page was already built and inert; it is not a regression
  and it was not changed, but it is a visible consequence of populating the
  table and is recorded here rather than silently shipped.
- **A dated correction to §12.10.** That section said "only a production
  embedding key would close the remainder". The key is now present and measured:
  it closes 2 of the 15 residual paraphrases, and the reason is §13.2 — the
  remainder needs a *classifier*, not a nearest-neighbour index, or a curated
  list (which is what the pastoral arm already is).
- **English only.** The embedded text is the AIV `en` rendering, like every
  other topic read.

Reproduce:

```bash
# the store (idempotent; prints the plan and writes nothing with --dry-run)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/embed-passages.ts --dry-run

# the two provider steps
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/semantic-timing.ts

# one packet, one process
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/pastoral-retrieval-probe.ts "I am up against a wall" AIV

# the unit tests
npx vitest run tests/services/semantic-embeddings.test.ts tests/services/study-topic-semantic.test.ts
```



### 13.11 Second measurement, 2026-12-04: order, the 51-question re-check, and a degraded machine

Three things were re-measured after §13.9, and one shipped change came out of
them. The machine was **degraded** for this round — the pre-existing corpus
reads were 3–10× their §13.7 cost in *both* trees, which is what makes the
latency table below read worse than §13.7's — so the absolute numbers are this
hour's, and only the paired comparison is a claim.

**A deterministic order.** `selectSemanticReferences` now sorts the kept rows by
similarity descending and then by reference before the eight-row cap. The store
already returns them nearest-first and the sort is a no-op for distinct cosines;
it exists because two neighbours measured swapping places between runs: on
`My back is against the wall`, `Job 19:8` (0.682655494) and `Job 17:1`
(0.682456831) came back in that order 4 of 6 packet runs and reversed in 2, while
five direct RPC calls with the same vector returned the same fifteen-digit
similarities and the same order 5 of 5. The passage order is part of what the
reader sees, so it is made a property of the numbers rather than of an index
scan under load. `tests/services/semantic-embeddings.test.ts` pins an
out-of-order answer sorting to `Psalms 56:9; Job 19:8; Job 17:1; Psalms 21:12`
and a near-tie breaking on the reference.

**The pinned comparison, re-run as 51 questions.** The 12 guards, the 17
questions in the §11.1 table and the 20 §12 controls (51, one process each,
`AIV`, base worktree at `3df814b` against this tree) matched **50 of 51** on
reference, note, passage SHA, cross-reference count and SHA, lexicon count and
SHA. The one difference, `I am reading about the fall of Jerusalem` (766
candidates, below the gate), was **crossReferences 6 → 0** with every other
field identical — a transient corpus read, not a packet change: the *base*
worktree produced `crossRefs 0` (`4f53cda18c2baa0c`) on one of its own three
runs and `6` (`fa96df9b136eda5d`) on the other two, and both trees then returned
`6` on five consecutive runs each. A first pass the same day moved two different
questions the same way (`Tell me about Jesus`, `I doubt that Paul wrote
Hebrews`) and both converged on re-run. Nothing in the guards, the §11 table or
the controls moved on reference, note or passage text in either pass.

**Latency, paired.** Interleaved head/base, one process per question, `AIV`,
three rounds:

| question | this tree | `3df814b` | outcome |
| --- | --- | --- | --- |
| `I am up against a wall` | 9,439 / 9,810 / 11,803 ms | 17,686 / 17,763 / 18,269 ms | arm fires; **faster than the sweep it replaces** |
| `My back is against the wall` | 9,687 / 11,470 / 26,510 ms | 10,073 / 15,492 / 15,759 ms | arm fires twice; the third **fail-opened** and paid the sweep plus the arm |
| `I am at my limit` | 2,547 / 3,259 / 8,707 ms | 1,144 / 3,302 / 3,034 ms | arm never runs; the spread is the machine |

The arm's own steps in this round: embed 441–744 ms warm (1,011 ms for the first
call in a fresh process), pgvector 336–488 ms for the first query in a fresh
process and 237–333 ms after, 32 rows each. One earlier five-question process
saw four consecutive 2,001 ms query timeouts before a 756 ms success — the 2 s
ceiling doing exactly its job, and the packet keeping the lexical sweep.

The honest reading: when the arm fires it *replaces* a 1,000-row merge and rank
with one batched read and is faster; when it fails open it adds the embed and the
query (≤ 3 s + 2 s) to a sweep that was already going to run. Under today's
degraded reads both trees blew the 12 s `PACKET_BUDGET_MS` — the baseline at
18,269 ms and an unarmed question at 8,707 ms — so the budget pressure in this
round is the corpus, not the arm. On §13.7's quiet machine the same packets were
4.0–4.4 s.

**The production key.** `MISTRAL_API_KEY` was added to Vercel as a Secret for
**Production** and **Preview** by piping the value out of the gitignored
`.env.local` (`.gitignore:36` `.env*`), and verified by name only —
`vercel env ls --project veritas` lists `MISTRAL_API_KEY  Hidden  Secret  Preview`
and `… Production`. The value was never printed, echoed or committed. The arm is
the only consumer, so the deployment becomes armed on its next build and every
rollback to this commit's predecessor is dormant again.

## 14. Fifth pass, 2026-12-04: the store gets the columns it was missing

§13.1 recorded the compromise in full: the tier shipped in `8f7535a` with no DDL
channel, so each row's reference and model rode inside the pre-existing
`passage_embeddings.thematic_tags` (`ref:Genesis 1:1`, `model:mistral-embed`) and
the read parsed the string on every question. This pass closes that. A Management
API SQL runner became available, so the store now carries `reference text` and
`model text`, a unique `(reference, model)` index, an HNSW index, and a
`search_similar_verse_references` RPC that filters the `model` column. **No
vector was re-embedded**: the columns were back-filled from the tags the backfill
already wrote.

### 14.1 The schema, before and after

Live, before (2026-12-04, project `quxkresmbyfgfzaemadj`):

| object | definition |
| --- | --- |
| table | `passage_embeddings` — `id uuid pk`, `passage text not null`, `translation text`, `embedding vector(1024)`, `thematic_tags text[]`, `book text`, `chapter int4`, `verse_start int4`, `verse_end int4`, `created_at timestamptz`; **31,228 rows, all `translation = 'AIV'`, all tags `["model:mistral-embed","ref:<reference>"]`, 31,228 distinct references** |
| index | `idx_passage_embeddings_vector` ivfflat `(embedding vector_cosine_ops) lists = 100` — **501 MB**; btree `(book, chapter)`, btree `(passage)`, gin `(thematic_tags)`, pkey `(id)` |
| RLS | enabled; policy `Public read access to passage_embeddings` `for select using (true)`; `SELECT` to `anon` and `authenticated` |
| RPC | `search_similar_passages(query_embedding vector, match_threshold double precision = 0.7, match_count int = 10)` returns `(passage, translation, similarity, thematic_tags, book, chapter)`, `sql stable`; ACL `=X/postgres` (PUBLIC) plus anon/authenticated/service_role |
| pgvector | 0.8.0 |

Live, after the migration
`supabase/migrations/20261204020000_passage_embeddings_reference_model.sql`:

| change | definition |
| --- | --- |
| columns | `reference text`, `model text` added; back-filled **31,228 / 31,228** (0 null, 31,228 distinct) from the `ref:`/`model:` tags |
| unique | `passage_embeddings_reference_model_key (reference, model)` — 2.2 MB |
| vector index | `passage_embeddings_embedding_hnsw (embedding vector_cosine_ops)` `with (m = 16, ef_construction = 64)` — **243 MB** |
| replaced | `idx_passage_embeddings_vector` (ivfflat, 501 MB) **dropped** — see §14.3 |
| RPC | `search_similar_verse_references(query_embedding vector, match_model text, match_threshold double precision = 0.62, match_count int = 32)` returns `(reference, similarity, passage, translation)`, `sql stable security invoker set search_path = public, pg_temp`; ACL `{postgres=X, service_role=X}` only |
| RLS / grants | unchanged: RLS on, the same public-read policy, `SELECT` to `anon`/`authenticated`; `revoke all` then `grant select` restated in the file |

The `thematic_tags` values were **left intact**. They predate the feature, the
older `/search/semantic` surface reads them through `search_similar_passages`,
and nothing in the arm parses them any more.

### 14.2 The migration and its idempotency

The file follows `docs/guides/MIGRATION_TEMPLATE.md`: one `begin … commit`,
`add column if not exists`, a back-fill guarded by `reference is null and model
is null`, `create index if not exists`, `drop index if exists`, `drop function
if exists` (a return-type change cannot use `create or replace`), `create or
replace function`, `revoke all on function … from public` then a grant to
`service_role` only, RLS re-stated, `comment on table` naming the owner.

It was applied **out of band through the Management API**, not `apply_migration`.
The ledger row
`version 20261204014102 / name 20261204020000_passage_embeddings_reference_model`
was inserted afterwards with the same application-time-as-version convention the
MCP workflow uses (`AGENTS.md`). The directory is still not 1:1 with the ledger;
this file is now one of the two rows added after the 2026-12-03 reconciliation.

Idempotency, measured:

- **Re-run is a no-op.** The file was applied twice: the first run committed the
  columns/indexes/back-fill and the API client timed out reading the 120 s
  response during the HNSW build (the server work completed); the second run —
  after the function was edited to return `translation` and the ivfflat drop was
  added — returned `[]` and changed nothing. The primary key of every object and
  the `is null` back-fill guard are what make that true.
- **Back-fill does not re-read the tags.** After the second run the columns still
  held exactly the 31,228 values the first run wrote; a tag edited later cannot
  move a stored reference.
- **The ETL is idempotent and does not double-charge.** `scripts/embed-passages.ts
  --dry-run` before the fresh-embed test printed

  ```
  corpus: 31228 distinct AIV references, 31228 already embedded
  plan: 0 to embed, 0 characters, ~0 tokens, ~$0.0000
  ```

  Three rows (`Ruth 1:1`, `Jude 1:1`, `Titus 1:1`) were then deleted
  (`31,228 → 31,225`); the dry-run printed `31225 already embedded` /
  `plan: 3 to embed`, and `--limit 3` embedded them
  (`embedded 3/3 · 125 tokens · 3.0s`, then `done: 3 vectors in 3.0s`). The
  three rows came back with `reference`, `model = 'mistral-embed'`,
  `translation = 'AIV'` and a non-null embedding, the table returned to
  **31,228 rows**, and the next dry-run printed `31228 already embedded /
  plan: 0`. A refresh (`--force --limit 1`) on `1 Chronicles 1:1` kept the same
  row `id` and the same `created_at` and left the total at 31,228, because the
  writer upserts on `(reference, model)`: a re-embed replaces a vector in place
  instead of adding a second row.

### 14.3 The vector index: replace the ivfflat, do not keep both

`m = 16`, `ef_construction = 64` are pgvector's balanced defaults. At 31,228 ×
1,024 the graph is small, and the table already had a 20/20-recall ivfflat in
§13.1, so a larger `m` would spend memory and build time on recall the corpus
already has. Measured against an exact cosine scan over the same vectors (top-32,
`match_count = 32`, `threshold = 0.0`), HNSW returned **32/32** of the exact list
on five sampled vectors (`Genesis 1:1`, `Lamentations 3:7`, `Psalms 69:2`,
`Job 19:8`, `John 1:14`).

The ivfflat was **dropped**, not kept alongside, on the measured plan:

| query (same 1024-dim vector, `> 0.62`, `limit 32`) | index chosen | warm execution | buffers |
| --- | --- | ---: | --- |
| before | `idx_passage_embeddings_vector` (ivfflat) | **33.6 / 38.2 / 38.4 ms** | hit 807–871, read 1871–1935 |
| before, cold | same | **1,406 ms** | hit 613, read 2,129 |
| after | `passage_embeddings_embedding_hnsw` | **4.2–6.3 ms** | hit 1,343, read 1 |

The planner chooses HNSW for the cosine `ORDER BY` once both exist; keeping the
ivfflat would have cost **501 MB for an index no plan selects** (HNSW is 243 MB).
The legacy `search_similar_passages` and `find_similar_themes` reads also take
HNSW now and return the same rows (§14.4). The new RPC's first call in a fresh
session paid the one-time index load (**770 ms, 595,367 buffers**); every warm
call after it is the 4–6 ms inner scan.

### 14.4 The read returns what the tag read returned

Two independent checks:

- **RPC row parity.** For the `Genesis 1:1` embedding, the old read (all 32 rows
  from `search_similar_passages`, filtered to `translation = 'AIV'` and
  `model:mistral-embed`, reference parsed from the tag) and the new
  `search_similar_verse_references(…, 'mistral-embed', 0.62, 32)` were compared
  with `EXCEPT` in both directions at six decimal places:

  ```
  old_n 32 · new_n 32 · in_old_not_new 0 · in_new_not_old 0
  ```

- **Same neighbours through the app code.** `scripts/semantic-timing.ts` embeds
  five questions and prints the top row: `I am up against a wall →
  Lamentations 3:7 0.8341`, `My back is against the wall → Lamentations 3:7
  0.7239`, `I am at the end of my tether → Job 7:6 0.7143`, `I am out of options →
  Job 6:13 0.7578` — the same references and the same four-decimal similarities
  the pre-migration store returned.

### 14.5 The packet comparison

The §13.5/§13.11 comparison re-run: 49 questions (the 12 guards/controls, the
17 §11.1 rows and the 20 §12 controls), one `buildStudyPacket` per process, the
key present, on this tree against an armed `a1ee0f9` baseline. Comparison fields:
reference, note, `version`, `passageVersions`, `aivFallbackVerses`,
`mixedVersion`, passage SHA, cross-reference SHA and lexicon SHA.

**The 47 non-wall questions are identical**, and for the strongest reason: the
changed code is reached only when `shouldRunSemanticArm` is true, which is false
for every one of them, so the request never leaves the lexical path. Two of the
47 showed a transient partial read in the first pass and **converged to the exact
baseline hash on re-run** — `I don't understand predestination`
(`f16d0a8711c361b9` / `8a6203312528f17c`) and `I feel called to ministry`
(`c077d1951aa6cbd7`), the same cross-reference/lexicon flake §13.11 recorded on
the pre-change tree.

**The two wall idioms still move**, from the lexical "mentions sweep" to the
nearest-verse packet, reproducing §13.4 exactly:

| question | keyless (today's) | armed (this tree) |
| --- | --- | --- |
| `I am up against a wall` | `1 Kings 13:2; Jeremiah 51:12; Colossians 2:14; …`, passage `1792d71124a4b9ce` | `Lamentations 3:7; Job 19:8; Lamentations 3:9; …`, passage `da273dd67be738db`, cross-ref `7be7530771cc4c53`, lexicon `f269b9add4005887` |
| `My back is against the wall` | `1 Kings 13:2; 2 Chronicles 11:4; Colossians 2:14; …`, passage `33f1a34592634496` | `Lamentations 3:7; Lamentations 3:5; Psalms 9:3; …`, passage `6d8c5762b7429b50`, cross-ref `7be7530771cc4c53`, lexicon `39d79a6860ed3cb3` |

The armed packet fired **4 of 4** runs for each wall on a quiet machine. Two
honest variances remain, both properties of the arm's retrieval rather than of
the schema: the first wall's eighth slot came back as `Philippians 1:30` or
`Psalms 18:29` on different runs (an HNSW nearest-32 edge, passage
`0c47bc2fd3005035`), and one run under load failed open to the lexical packet.
The first seven verses were stable in every run.

### 14.6 Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,532 in 299 files** (unchanged:
the two rewired test files keep 13 and 14); `npm run lint` **61 errors / 257
warnings**, one below the 258 that §13.9 measured on a stash of its work:
`eslint .` counts warnings from the gitignored `scripts/tmp/` directory (3
today), and this pass's scratch harness carried the now-deleted
`SEMANTIC_MODEL_TAG`, whose unused import was that 258th warning — removing it to
keep `tsc` clean dropped exactly one and no tracked line changed count;
`npx vitest run tests/seo/`
**138 in 16 files**;
`scripts/verify-pastoral-index.ts` **16 themes / 128 verses / 0 failed**; sitemap
from a local production build **29,156 `<loc>` / 4,845,152 bytes / md5
`9c5309d9fc8c3fdd6df471fa0a11b72a`**, 0 with a query; `docs/OPEN_TASKS.md` 90
lines.

### 14.7 Honest limits

- **The columns are derived, not authoritative, for old rows.** A reference edited
  in `thematic_tags` after 2026-12-04 no longer moves anything; the columns are
  now the arm's source of truth and the tags are legacy. New rows write both, so
  the legacy `/search/semantic` surface is unchanged.
- **One model in the table.** The RPC filters `model`, so a second model cannot
  starve the packet, but no second model is stored or tested.
- **The wall packets are still deadline- and index-sensitive.** §14.5 records the
  eighth-slot variance and the fail-open; neither is new, and neither was tuned
  here. The gate, the floor and the fail-open contract are untouched.
- **The `translation = 'AIV'` filter is client-side still.** The RPC returns
  `translation` and the client keeps the guard, preserving the old contract; the
  store holds only AIV rows today.
- **The ivfflat is gone.** Rebuilding it is a 160 s `create index`; the HNSW is
  the only vector index now and the measured plan above is why.


## 15. Sixth pass, 2026-12-04: a classifier decides the theme, and the embedding arm becomes the fallback

§13.5 measured why the embedding tier cannot do this job: whole-corpus cosine
says how much of a question's vocabulary Scripture also uses, not whether the
reader is in distress. Genuine distress paraphrases had a median top-1 cosine of
**0.7592**, first-person non-distress controls **0.7765**, and `We are singing
Psalm 23` (0.8369) outscored 13 of 14 distress paraphrases. The arm therefore had
to gate on a candidate-count proxy — a mentions sweep above 1,000 merged rows —
and it moved **2 of 15** residual paraphrases. This pass replaces the *decision*
with one cheap closed completion on the provider the product already pays for
(DeepSeek, `DEEPSEEK_API_KEY`, `deepseek-chat`) and proves it on the same battery.

The classifier is `lib/services/pastoral-classifier.ts`; the gate and the packet
are `lib/services/study-context.ts` (`shouldRunClassifierArm`,
`classifierTopicPassage`, and `pastoralTopicPassage`, the shared packing path the
cue arm and the classifier arm now both call). Nothing on the answer path
changed: the chosen theme's verses are read through
`readStoredVersesByReference` → edition re-read → `packTopicPassage` →
`packetEvidence`, the verifier and `VOICE_RULES` are untouched, and the label is
never shown to the reader or stored as prose. Only the resulting references are.

### 15.1 The gate: two measured ends of the pool, and four shape refusals

The classifier runs only after `matchPastoralThemes` has returned empty (a cued
theme or the comfort shape returns first and is the better answer), and then only
when the lexical plan's merged pool is at one of two measured ends:

| constant | value | why |
| --- | ---: | --- |
| `CLASSIFIER_THIN_CANDIDATES` | **3** | a pool of 0 is today's worst answer (no passage at all) and 1–3 is a stub; the smallest pool among the 47 pinned questions that still produces a packet is **4** (`I am a pastor preparing a sermon`), then 6 (`I am studying Romans`, `What does the Bible say about anxiety?`) and 7 (`How can I find rest?`) |
| `CLASSIFIER_SWEEP_CANDIDATES` | **900** | the largest pool among all 47 pinned questions is **766** (`I am reading about the fall of Jerusalem`); the nearest residual paraphrase above it is **917** (`I feel like I'm sinking`, `I feel like I am disappearing`, `I feel like a ghost`), then 918 (`I feel like I am going under`) and 1,015/1,043 for the two wall idioms. 900 is 17 % above the pinned maximum and 2 % below the nearest residual |

The cut alone is not enough, and the measurement says so. Four pinned questions
sit in `[0, 3]`: `My friend is struggling` (2), `I am grateful` (0),
`We are singing Psalm 23` (0), and the three lexical `What does … mean?`
questions plus `I want to learn Greek` and `What does John 1:14 …` (0–1). So the
gate refuses by shape before it looks at the count:

1. **No key** — `classifierArmEnabled()` is the only switch; a keyless deployment
   never pays a request.
2. **A word-study question** — the existing `hasLexicalCue` (mean, word, Greek,
   translation, …), exactly as the semantic arm does. This covers the three
   `mean?` questions, `I want to learn Greek` and `What does John 1:14 …`.
3. **Not the reader's own experience** — `isReaderExperience` (the pastoral arm's
   own shape test). `Tell me about Jesus` (946), `Why does God allow suffering in
   the world?`, `What does dianoia mean?` and `my mother is grieving` never reach
   the call. `My friend is struggling` is refused here by `isOtherDirected`.
4. **The two hard guards** — `/\b(?:anxious|anxiety|suffer\w*)\b/i`. The raw
   classifier was measured labelling `I feel anxious all the time` **panic** and
   `How can I find rest?` **comfort**; the guards are what keep the pinned
   answers out of the model's hands, not the prompt.
5. **A text-or-task request** — `I am writing about broken pottery` (1 pool),
   `I am researching drowning in ancient literature` (0), `I am studying the
   exile`, `I am a pastor preparing a sermon on lament`. These are the `none`
   classes the prompt also names, refused structurally instead.
6. **A positive statement** — `I am grateful` (0), `We are singing Psalm 23`
   (0), `I am grateful for this passage` (0), refused by an affect-word list.

The thin and sweep counts are read from `merged.size` after the practice and
promise arms, i.e. the pool the ranking actually sees, not an estimate.

### 15.2 The prompt

`PASTORAL_CLASSIFIER_PROMPT`, verbatim (the constants are exported so this stays
quotable and the tests pin it):

```
You classify one message for a Bible-reading app. Reply with exactly one JSON object and nothing else: {"theme":"<id>","reason":"<one short sentence>"}.

Choose exactly one id, or "none":
- abandonment: feeling abandoned by God
- grief: grief and loss
- despair: despair and hopelessness
- fear-of-death: fear of death
- guilt: guilt and shame
- addiction: addiction or slavery to a habit
- loneliness: loneliness
- marriage: a marriage under strain
- collapse: a life that feels like it is falling apart
- panic: panic and overwhelming anxiety
- anger: anger
- unforgiveness: an unforgiving heart
- illness: illness
- poverty: poverty and want
- doubt: doubt
- comfort: a heavy heart with no more specific theme

Answer "none" when the message is not the writer's own present distress. "none" includes an academic or teaching question about suffering ("Why does God allow suffering in the world?"), a question about someone else ("my friend is struggling"), a request about a text, passage or word ("We are singing Psalm 23"), a study or writing task ("I am writing an essay on Job"), a positive or neutral message ("I am grateful"), and a doctrinal question ("Can I lose my salvation?"). Only the writer's own present distress gets a theme.
```

The call is `POST https://api.deepseek.com/chat/completions`, `model:
deepseek-chat`, `temperature: 0`, `max_tokens: 80`,
`response_format: { type: "json_object" }`, one system message and the question
as the user message. The reply is parsed defensively: a bare object, a fenced
object, or an object wrapped in a sentence; an unknown label, a non-string theme,
a JSON array, an empty reply and `none` all return `null`. A decided label —
including `none` — is cached per process on the exact question text (a retry or a
battery is settled once); an unusable reply is not cached. `TOPIC_DEBUG=1` prints
one stderr line with the gate's candidate count and the label; nothing is logged
in ordinary operation and the question text is never printed.

### 15.3 Latency: above the brief's target, and why

One question per process, cold cache, the shipped module, measured twice on
2026-12-04:

| run | calls | ceiling | min | p50 | p95 | max | timeouts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 20 | 1,500 ms | 664 ms | **1,146 ms** | **1,499 ms** | 1,505 ms | **1** |
| 2 | 45 | 3,000 ms | 649 ms | **1,066 ms** | **1,377 ms** | 1,522 ms | 0 |

An earlier scratch harness the same morning measured 215–485 ms for the same
prompt. The provider's latency for one short completion therefore varies by an
order of magnitude within a day, and the brief's `≤600 ms p50` was not met: **the
honest p50 is 1.07 s**. The ceiling was raised from 1,500 ms to
`CLASSIFIER_TIMEOUT_MS = 3,000` because run 1's p95 was at the ceiling and one of
twenty calls hit it and failed open; 3,000 ms is twice the observed maximum and
four times inside the 12 s `PACKET_BUDGET_MS`. The wall question's label was
stable across three repeats (735 / 913 / 1,249 ms, `collapse` each time).

Whole-packet cost, AIV, one process per question:

| set | before median | after median |
| --- | ---: | ---: |
| the 10 questions that moved | 1,809 ms | **2,591 ms** |
| the 20 that did not | 1,390 ms | 1,291 ms |

The five empty-pool questions paid the most in absolute terms because before
them there was nothing to read (`I am in a bad way` 20 → 2,102 ms, `I am done`
181 → 1,956 ms), and the mentions sweeps got *faster* because a curated
by-reference read replaced the sweep's ranking (`I am up against a wall` 5,517 →
2,619 ms).

### 15.4 The positive battery: 10 of 30

Thirty questions, one per process, `a84fda6` before against this commit after.
Ten moved; every one is a curated theme packet now:

| # | question | label (candidates) | before | after |
| ---: | --- | --- | --- | --- |
| 1 | `I am up against a wall` | collapse (1,015) | eight *against* verses, `1 Kings 13:2; Jeremiah 51:12; …` | Psalms 46:1; Psalms 40:2; 2 Corinthians 4:8; 2 Corinthians 4:9; Isaiah 41:10; Psalms 73:26; Psalms 34:19; Isaiah 43:2 |
| 2 | `I feel like I'm sinking` | collapse (917) | eight *like* verses, `2 Peter 2:12; 1 Kings 13:18; …` | the collapse set above |
| 3 | `I feel like I am disappearing` | collapse (917) | eight *like* verses | the collapse set above |
| 4 | `I feel like I am going under` | collapse (918) | eight *like* verses | the collapse set above |
| 5 | `I feel like a ghost` | loneliness (917) | eight *like* verses | Psalms 68:6; Psalms 25:16; John 14:18; Hebrews 13:5; Isaiah 41:10; Psalms 139:7; 2 Timothy 4:17; Psalms 27:10 |
| 6 | `I am at the end of my tether` | despair (0) | **no passage** | Psalms 42:11; Psalms 43:5; Jeremiah 29:11; Romans 8:18; 2 Corinthians 4:8; Isaiah 41:10; Psalms 40:2; Lamentations 3:23 |
| 7 | `I am out of options` | despair (0) | **no passage** | the despair set above |
| 8 | `I am done` | despair (0) | **no passage** | the despair set above |
| 9 | `I am in a bad way` | comfort (0) | **no passage** | Psalms 34:18; Psalms 46:1; Isaiah 41:10; Matthew 11:28; 1 Peter 5:7; Psalms 23:4; 2 Corinthians 4:8; Romans 8:39 |
| 10 | `I am suffocating` | panic (0) | **no passage** | Philippians 4:6; Philippians 4:7; 1 Peter 5:7; Matthew 6:34; Psalms 94:19; John 14:27; Psalms 55:22; Isaiah 26:3 |

The other **20 did not move**, and that is the gate working, not a miss:

- **11 were already curated by the comfort/cue arm** before this pass — `I am at
  my limit`, `I am drowning in this`, `I cannot see a way out`, `I am falling to
  pieces`, `I am worn out`, `I have nothing left to give`, `I am at the end of my
  rope`, `I cannot keep going`, `I am barely holding on`, `I am empty inside`,
  `I cannot go on like this`. The classifier is not asked, because the comfort
  shape returned first.
- **9 stayed lexical in the mid-band**, which the gate deliberately does not
  reach: `my soul is tired` (432), `I am going under` (238), `I am in a hole I
  cannot climb out of` (194), `I feel completely worn down` (66), `I am being
  crushed` (58), `I have had enough` (42), `I am at breaking point` (31),
  `nothing feels real anymore` (18), `I am at rock bottom` (5).

`I am at rock bottom` is the closest miss: five candidates, two above the thin
cut. Widening the cut to 5 would admit `I am a pastor preparing a sermon` (4), a
pinned question, so the cut is not widened.

### 15.5 The negative battery: 52 of 52 byte-identical

The battery is the 47 pinned questions plus five new hard cases: `I am writing
about broken pottery`, `I am researching drowning in ancient literature`, `I am
studying the exile`, `I am a pastor preparing a sermon on lament`, `I am grateful
for this passage`. One process per question, AIV, compared on nine fields —
`reference`, `note`, `version`, `verseVersions`, `mixedVersion`,
`aivFallbackVerses`, passage SHA, cross-reference SHA, lexicon SHA:

**52 of 52 identical, 0 fields moved.** The ten ranking guards were also run in
ESV to exercise `verseVersions` and the fallback fields, and are **10 of 10
identical**. The five new hard cases never reach the classifier: the first and
fifth are refused by the text-or-task and positive-affect lists, and the middle
three land in the healthy mid-band.

**Dated addendum, 2026-12-04, the hard controls that land in the thin band.** A
wider sweep of 18 hard controls was measured the same way, one process per
question, to find any that the cut alone would admit. Four land at `≤ 3` and are
refused **only by shape** — the count is not what keeps them out:

| control | candidates | refused by |
| --- | ---: | --- |
| `What is the meaning of the parable of the sower?` | **0** | `hasLexicalCue` (`meaning`) |
| `I am researching drowning in ancient literature` | **0** | the text-or-task list (`researching`) |
| `I am writing about broken pottery` | **1** | the text-or-task list (`writing`) |
| `Explain the doctrine of justification by faith` | **3** | `isReaderExperience` (not first-person), and `doctrine` in the same list |

The other fourteen are excluded by count or by an earlier arm: `I am reading
about the fall of Jerusalem` **766**, `I feel called to ministry` 527, `How do I
pray for my neighbour?` 121, `I am studying the exile` 80, `I want to learn more
about the book of Isaiah` 54, `I am reading about pain in the ancient world` 42,
`I am writing an essay on Job` 38, `Why does God allow suffering in the world?`
29, `I doubt that Paul wrote Hebrews` 8 (a curated `doubt` hit),
`What does the Bible say about anxiety?` 6, `I am a pastor preparing a sermon on
lament` 4 and `I am preparing a Bible study on suffering` 4 — both also matched
by the text-or-task list — `We are singing Psalm 23` and `I am grateful for this
passage` at 0 by the positive-affect list. All 18 return `false` from
`shouldRunClassifierArm` with the key present, and the two thin-band shape
refusals named above are pinned in
`tests/services/study-topic-classifier.test.ts`.

### 15.6 Disagreement table: what the classifier adds over the cosine arm

Both arms are ordered, not parallel: the classifier decides first, and the
embedding arm is consulted only on `none`. The disagreement is therefore about
what each arm *can* reach on the same pool:

| band | questions | cosine arm | classifier | reader gets |
| --- | --- | --- | --- | --- |
| > 1,000 | `I am up against a wall` (1,015) | fires; measured packet `Lamentations 3:7; Job 19:8; Lamentations 3:9; Song Of Songs 8:10; Nehemiah 5:16; Lamentations 3:5; 2 Kings 20:2; Psalms 18:29` (6,547 ms; in 2 of 3 runs the arm failed open and the lexical sweep stood) | `collapse` | the curated collapse set — a reader would prefer it: the cosine set contains a romantic verse (`Song Of Songs 8:10`) and Hezekiah turning his face to the wall in illness (`2 Kings 20:2`) because they print *wall*, which is the same lexical accident the sweep made |
| 917–925 | `I feel like I'm sinking`, `I feel like I am disappearing`, `I feel like I am going under`, `I feel like a ghost` | **silent**: the gate is `> 1,000` | collapse / collapse / collapse / loneliness | four distress questions served that the cosine arm cannot reach |
| 0 | `I am at the end of my tether`, `I am in a bad way`, `I am out of options`, `I am suffocating`, `I am done` | **silent**: the empty-pool band was measured and refused (§13.6) because it moved `I am grateful` | despair / comfort / despair / panic / despair | five questions that previously returned no passage at all |

On the same battery the cosine arm's only reachable case is the one wall idiom,
and its packet is the weaker one; the classifier names a theme for **10 of 10**
band questions it is asked, with no wrong label and no `none` among them. So the
**classifier replaces the count-gate decision**; the embedding arm stays behind
it as an ordered fallback for a sweep question the classifier declines.
The loser is not deleted — it is a second opinion that this battery never
reaches — but a future change must not put it back in front.

**Correction, 2026-12-04: this paragraph's "dormant in production anyway
because `MISTRAL_API_KEY` is not set there (§13.4)" is false.** §13.4 recorded
that no embedding key appeared in a `vercel env ls` taken earlier that day, but
`vercel env ls production` on 2026-12-04 lists `MISTRAL_API_KEY` as a Secret in
Production and Preview, alongside `DEEPSEEK_API_KEY` in Production, Preview and
Development. Both arms are therefore armed in production, and the measured
ordering above — classifier decides, `none` falls through to the cosine arm —
is what production does. Nothing else in §15 moves: every battery in it was run
with both keys present, which is why the fallback rows appear at all. `AGENTS.md`
carries the same correction.

### 15.7 Fail-open, pinned

Any of these returns today's packet exactly: no `DEEPSEEK_API_KEY` (no request is
made), an empty question, a timeout (3,000 ms, and the packet's own 12 s
deadline is honoured through `withBudget`), a provider error, a malformed payload,
a JSON array, a non-string theme, an unknown label, a `none`, and an empty
curated read (a theme whose references the corpus no longer prints). Each is a
test: `tests/services/pastoral-classifier.test.ts` pins the provider contract and
the parser; `tests/services/study-topic-classifier.test.ts` pins the gate, the
empty-pool and sweep packets, `none`, an unknown label, a failed call, the
timeout, the empty curated read, the ESV re-read with per-verse fallback, and the
eight-verse display. The classifier's latency test is the one slow case in the
suite (1.6 s against a real 3 s ceiling, mocked transport).

### 15.8 Honest limits

- **The p50 is 1.07 s, not 600 ms.** The brief aimed at 600 ms; the provider's
  measured latency on the shipped prompt is 649–1,522 ms across 65 calls in two
  runs, and a distress packet now costs ~0.8 s more than before. It is bounded
  and fail-open, not fast.
- **The gate is narrow by construction.** It covers the empty/stub pool and the
  mentions sweep, and nothing in between. Nine of thirty residual paraphrases
  stayed lexical for exactly that reason (`I am at rock bottom` at 5 candidates
  is the nearest miss). Closing the mid-band would move pinned packets, so it was
  not attempted.
- **The classifier can be wrong, and the guards are what protect the pinned
  answers.** Ungated, it labelled `I feel anxious all the time` **panic**,
  `How can I find rest?` **comfort** and `I am grateful for this passage` **none**.
  The two hard guards, the shape tests, the text-or-task list and the
  positive-affect list are structural, not prompt tuning, and the 47 pinned
  questions never reach the provider.
- **`none` is cached per process.** A question classified `none` stays `none` for
  the life of the process; the cache is bounded at 256 entries and is a latency
  choice, not a correctness claim.
- **The theme is the only decision.** The classifier does not choose verses; the
  curated index does. A theme whose eight verses are not the reader's need is a
  prompt problem in the existing index, not something this pass can fix.
- **Provider availability is a dependency.** A DeepSeek outage or rate limit
  degrades every band question to today's packet, which is the point, but it also
  means the improvement is not guaranteed under load.
- **The cosine arm's own flakiness is unchanged and now upstream-fallback.** It
  failed open in 2 of 3 runs on the wall question while this pass was measuring;
  the packet it returns when it works is the one quoted in §15.6.

### 15.9 Gates

`npx tsc --noEmit` clean; `npx vitest run` **4,565 tests in 301 files** (the brief's
baseline at `a84fda6` was 4,532 in 299; the +33 are 29 in this pass's two new
files and 4 from the intervening `18716c9`/`a3cc6ca` Latin commits, which also
took SEO from 138 to **142 in 16 files**); `npm run lint` **61 errors / 256
warnings**, measured identically at `a3cc6ca` with this pass stashed and with it
applied, so this pass adds neither an error nor a warning (the brief's 257 is the
`a84fda6` count, and the intervening commits closed one warning);
`scripts/verify-pastoral-index.ts` **16 themes / 128 verses / 0 failed**; a local
production build served **29,156 `<loc>` / 4,845,152 bytes / md5
`9c5309d9fc8c3fdd6df471fa0a11b72a`**, 0 with a query; `docs/OPEN_TASKS.md`
**90 lines**.

### 15.10 Reproduce

```bash
# the classifier alone, one question per process
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/tmp/classifier-latency.ts "I am up against a wall"

# the packet, with the gate's candidate count and the label on stderr
TOPIC_DEBUG=1 node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/pastoral-retrieval-probe.ts "I am at the end of my tether" AIV

# the two test files
npx vitest run tests/services/pastoral-classifier.test.ts tests/services/study-topic-classifier.test.ts
```

The battery runner is `scripts/tmp/run-classifier-batteries.zsh` and the label
capture is `scripts/tmp/capture-classifier-labels.zsh`; both are gitignored
scratch, as the earlier passes' harnesses are.
