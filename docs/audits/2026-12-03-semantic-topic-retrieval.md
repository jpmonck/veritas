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



