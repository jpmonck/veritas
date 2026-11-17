# Contradiction triage: the 116 rows from the 2026-11-17 full-canon warm

- **Scope:** the 2,023 rows written by the full-canon AIV warm (`33e19f8`,
  `docs/audits/2026-11-17-full-canon-warm.md`): 574 `verified`, 1,330
  `partially_verified`, **116 `contradicted`**, 3 `unverified`.
- **Question:** for each of the 116, is the *prose* wrong, or is the extractor
  wrong about the prose?
- **Cost of this audit: $0.** No model call, no prose rewrite, no stored report
  overwritten, no migration.
- **Headline:** **3 of the 116 are genuinely wrong prose** (all three are
  character-level transcription slips with a correct transliteration and gloss).
  **109 need no prose change at all**: 101 are extractor/frame gaps and 8 are
  lexicon or source-text defects. **4 need editorial judgement**, not a model.

## Bottom line

| Bucket | Rows | Repair |
| --- | ---: | --- |
| (a) Extractor gap — code only | 101 | `lib/verification/extract.ts` / `verify.ts` / `quote.ts` |
| (a) Index or source-text defect — data only | 8 | lexicon filing / stored `original_text` |
| (b) Genuine prose defect | 3 | prose (or a $0 manual typo fix) |
| (c) Editorial judgement | 4 | a decision, then possibly 4 prose fixes |
| **Total** | **116** | |

**Projected repair spend at $0.0022/row:**

- genuine-defect set: **3 rows × $0.0022 = $0.0066** (two-thirds of a cent);
- worst case if all four editorial rows are judged prose defects:
  **7 rows × $0.0022 = $0.0154**.

Regenerating the 101 code-fix rows would be wasted money: after the extractor
change they re-grade from the stored payload at $0, because `aiv-12`'s
re-grade is a cache re-check, not a generation.

## Method, and what was deliberately not run

1. Read `lib/verification/extract.ts`, `verify.ts`, `ledger.ts`, `quote.ts`,
   `references.ts`, and `docs/audits/2026-11-17-aiv-12-grades.md`.
2. Re-ran the stored payloads through the *current* extractor and verifier with
   `scripts/aiv-contradiction-triage.ts` (untracked, read-only): it reads
   `cached_translations` through the anon key, re-extracts claims from
   `metadata`, and re-verifies against the occurrence oracle. It writes only
   `/tmp/aiv-contradiction-triage.json`, never the database. It issued **0**
   requests to a model host.
3. Cross-checked the claim distribution with the Supabase MCP `execute_sql`
   (`project_id: quxkresmbyfgfzaemadj`). `POSTGRES_URL` was not used.
4. **Did not run** `scripts/aiv-12-regrade.ts` or `scripts/regrade-aiv-reports.ts`.
   Both write `metadata.verification` back to `cached_translations`, and
   `aiv-12-regrade.ts` has no `--dry` flag (only `--limit`, `--concurrency`,
   `--json`). Their code path is model-free — `aiv-12-regrade.ts` installs a
   `fetch` rail that throws on any model host — but running either without a
   dry mode violates the "read-only on the database" rule for this task.
   A dry mode should be added before those scripts are used for the repair.
5. `npx tsc --noEmit` / `npx vitest run` were not needed: no application code
   was modified.

Working tree note: when this audit started, the tree was **not** clean as the
brief described — `git status` showed modified `app/api/translate/route.ts`,
`app/api/translate/text/route.ts`, `lib/rate-limit/limiter.ts`,
`lib/translate-box/rate-limit.ts`, `proxy.ts`, and an untracked
`tests/security/rate-limit-degrade.test.ts`. Those changes were committed
during the audit as `7be08f9` ("Restore the durable rate limiter on the proxy
path"). None of them are mine and none were touched. After that commit the only
untracked entries are `.cursor/`, `scripts/aiv-contradiction-triage.ts`, and
this document.

## Cluster table

| Cluster | Cause | Rows | Fix | Prose spend |
| --- | --- | ---: | --- | ---: |
| A1 | Hebrew clitic / morpheme / acrostic letter read as a word | 16 | code | $0 |
| A2 | Absolute or dictionary form of a word the verse carries bound/inflected | 43 | code (policy choice) | $0 |
| A3 | Denial / variant / absence / cognate / comparison frame missed | 22 | code | $0 |
| A4 | Quotation bound to a comparison citation, or own-verse reorder/compress | 19 | code | $0 |
| A5 | Citation parser reads "Hebrew 60:7" as a book | 1 | code | $0 |
| D1 | Lexicon form→entry mis-filing (homograph, ketiv/qere, lemma surface absent) | 7 | data | $0 |
| D2 | Stored `original_text` is missing a letter | 1 | data | $0 |
| B1 | Word-study/insight cites a form the verse does not spell | 3 | prose (or manual) | $0.0066 |
| C | Concept gloss / translation variant | 4 | editorial | $0–$0.0088 |

All 116 references, grouped and in canonical order, are in the sections below.

## A1 — 16 rows: a clitic, suffix, or acrostic letter is read as a word

**Shape.** Hebrew prose naturally names a morpheme rather than a word: "the
preposition בְּ ('in')", "the suffix 'his' (‑ו)", "the infinitive construct with
ל (lamed)", "this line begins with ב (beth)", or the model's own morpheme
notation `וְ/שַׁלּוּם`. `scriptSpans()` returns the bare morpheme as a
one-token span, so `quoteClaims()` emits a lexical claim for it
(`lib/verification/extract.ts:510-540`). There is no "is this actually a word?"
test in that branch, and `namesDeniedOrElsewhere()`
(`lib/verification/extract.ts:343-358`) has no morpheme predicate.

The word-study header has a second, sharper bug. `wordStudyClaims()` splits a
`word` field on `/` and treats each side as an independent alternative
(`lib/verification/extract.ts:691-704`):

```ts
const alternatives = form
  .split(/\s*\/\s*/)
  .map((alternative) => alternative.trim())
  .filter((alternative) => alternative.length > 0)
```

That is right for `δεδόξασται / δεδοξασμένον` (two spellings of one verb) and
wrong for `סְבָבוּ/נִי` (verb + pronominal suffix) and `כַ/כָּחֶלֶב`
(preposition + noun), which are morpheme boundaries, not alternatives.

**Rows and evidence.**

- `וְ`: 1 Chronicles 6:13, 1 Chronicles 6:23, 1 Chronicles 12:26
  ("the repetitive 'X fathered Y' formula (וְ/שַׁלּוּם …)").
- `בְּ`: Jeremiah 9:23, Hosea 2:19, Psalms 9:2, Psalms 56:4 ("the preposition
  בְּ ('in')").
- `מִן`: Psalms 18:17, Psalms 52:3.
- `ל`: Psalms 49:9 ("the infinitive construct with ל (lamed)").
- `ב`: Psalms 34:2 ("this line begins with ב (beth)").
- `ו`: Psalms 89:40 ("the suffix 'his' (‑ו)").
- `ָם`: Psalms 89:11 ("the direct object suffix 'them' (ָם)").
- `וֹ`: Exodus 22:23.
- `נִי` (twice): Psalms 18:5, from `word: "סְבָבוּ/נִי"` and
  `word: "קִדְּמוּ/נִי"`.
- `כַ`, `וִ`: Psalms 59:14, from `word: "כַ/כָּחֶלֶב"` and
  `word: "וִ/יסֹבְבוּ"`.

Exact list: Exodus 22:23 · 1 Chronicles 6:13 · 1 Chronicles 6:23 ·
1 Chronicles 12:26 · Psalms 9:2 · Psalms 18:5 · Psalms 18:17 · Psalms 34:2 ·
Psalms 49:9 · Psalms 52:3 · Psalms 56:4 · Psalms 59:14 · Psalms 89:11 ·
Psalms 89:40 · Jeremiah 9:23 · Hosea 2:19.

**Fix (code).** Skip a Hebrew span whose normalised length is 1, or that is in a
closed clitic/suffix set (`ו`, `ב`, `ל`, `מ`, `כ`, `ה`, `א`, `ש`, `נִי`, `ם`,
`ָם`, `וֹ`, `וִ`, `כַ`, …), when it is adjacent to `/` or `-`, or when the
sentence names it as a preposition, suffix, prefix, or letter. Split a
`wordStudies[].word` on `/` only when both sides are ≥2 consonants and the
right side is not a pronominal suffix. No prose change.

## A2 — 43 rows: the absolute/dictionary form of a word the verse carries bound

**Shape.** The prose writes the unbound citation form and the verse prints the
same lexeme with a prefix, a suffix, or a different inflection:

| Reference | Asserted | Verse has |
| --- | --- | --- |
| Psalms 22:28 / 44:14 / 46:10 | גּוֹיִם | בַּגּוֹיִם |
| Psalms 51:11 / 83:16 | פָּנִים | פָּנֶיךָ / פְנֵיהֶם |
| Psalms 142:2 | צָרָה | צָרָתִי |
| Joel 3:13 | רָעָה | רָעָתָם |
| Psalms 34:19 | מִכֻּלָּם | וּמִכֻּלָּם |
| Psalms 42:7 | מִשְׁבָּרִים, גַּלִּים | מִשְׁבָּרֶיךָ, גַּלֶּיךָ |
| Psalms 89:9 | נָשָׂא | בְּשׂוֹא |
| Luke 5:27 | τελῶναι | τελώνην |
| Luke 4:43 | πόλεις | πόλεσιν |
| 1 Kings 5:5 | הִנְנִי | וְהִנְנִי |

The whole list: Exodus 8:18 · Exodus 8:25 · Numbers 17:7 · Deuteronomy 23:19 ·
1 Kings 5:5 · 2 Kings 12:2 · 1 Chronicles 6:3 · Nehemiah 4:4 · Psalms 7:8 ·
Psalms 18:15 · Psalms 22:28 · Psalms 30:7 · Psalms 30:10 · Psalms 34:5 ·
Psalms 34:19 · Psalms 40:11 · Psalms 42:7 · Psalms 44:14 · Psalms 46:10 ·
Psalms 48:12 · Psalms 51:11 · Psalms 51:15 · Psalms 59:1 · Psalms 64:4 ·
Psalms 69:3 · Psalms 80:2 · Psalms 81:11 · Psalms 83:16 · Psalms 83:17 ·
Psalms 85:9 · Psalms 88:15 · Psalms 89:9 · Psalms 92:14 · Psalms 142:2 ·
Daniel 4:27 · Joel 3:13 · Jonah 2:1 · Nahum 2:7 · Mark 12:42 · Luke 4:43 ·
Luke 5:21 · Luke 5:27 · Luke 6:26.

**Two code causes.**

1. **The claim is bound to the comparison verse, not the study verse.**
   `inStudyVerse` is an exact-surface test (`extract.ts:522-526`):

   ```ts
   const inStudyVerse =
     options.singleTokenRef !== null &&
     options.studyForms.some((form) => formsMatch(span.script, form, span.text))
   ```

   When the asserted form differs from the verse's written form by a clitic,
   this is false. `bindCitation()` (`extract.ts:384-396`) then attaches the
   nearest citation within 120 characters after the span or 240 before it — and
   in these sentences the nearest citation is the one the prose is *comparing*
   with: `(cf. Psalm 1:3)` (Psalms 92:14), `(Deut 23:20)` (Deuteronomy 23:19),
   `(Ps 69:2)` (Psalms 42:7). The claim is then contradicted at the wrong verse.
   Psalms 44:14 is checked twice, against Deuteronomy 28:37 and against itself.
   The same mechanism is behind Ephesians 4:24 (Galatians 6:15) and
   Mark 14:67 (John 18:18) in A3.

2. **The weak-match floor excludes short Hebrew nouns.** When the verse *is*
   right, the form path calls `weakSegmentMatch()` before contradicting
   (`verify.ts:1066-1077`). That helper returns `null` whenever the Hebrew
   skeleton — the form with `י`, `ה`, `ו` removed — is shorter than 3
   characters (`quote.ts:310-318`):

   ```ts
   const targetSkeleton = skeleton(form)
   if (targetSkeleton.length < 3) return null
   ```

   That excludes precisely the two- and three-consonant nouns in this cluster:
   גוים → גמ, פנים → פנמ, צרה → צר, רעה → ר, קול → קל, פי → פי, נהר → נר,
   אימה → מכ. The same floor is why `נָהָרוּ` (Psalms 34:5) and `אֵימֶיךָ`
   (Psalms 88:15) fall through.

**Fix (code, with one policy choice).** Resolve a failed single-token `form`
claim through the same `corpusLexeme` machinery the lexeme branch already uses
(`verify.ts:1133-1173`): if the asserted form resolves to an entry that the
verse carries, record `unresolved` / `check: 'weak'` instead of `contradicted`.
Do **not** mark it supported. Make `inStudyVerse` use the same resolution so the
claim is scoped to the verse under study. This is a policy decision because
`aiv-12` deliberately defined an unframed bare form as a written-form claim
(`extract.ts:529`, "a bare word in prose is still a presence claim about the
written form"); the recommendation keeps that claim but grades a bound form as
unresolved rather than false. Cost: $0; no prose regeneration.

## A3 — 22 rows: a denial, variant, absence, cognate, or comparison frame is missed

`namesDeniedOrElsewhere()` (`extract.ts:343-358`) is only consulted in the
*single-token* branch (`extract.ts:510-520`). Its frames are narrow,
adjacency-window regexes. Representative sentences for these shapes were fed
back through `extractAivClaims()` and the word was extracted in every case,
confirming the frame is the miss rather than a different failure.

| Shape in the prose | Rows | Frame gap |
| --- | --- | --- |
| "some ancient versions read X" | Psalms 22:16 | `VARIANT_BEFORE` (`extract.ts:146-148`) only knows "some manuscripts read" / "textual variant". |
| "textual variant between X and Y" | Luke 4:44 | The 40-character window cannot reach the second variant name. |
| "the Greek text omits the word X" | Luke 3:35 | `ABSENCE_BEFORE` / `ABSENCE_AFTER` (`extract.ts:149-152`) have no "omits". |
| "not explicit in the Greek text" | Luke 2:49 | `declaresAbsence` (`extract.ts:669-672`) only matches `not (directly) in this verse`. |
| "[X implied]" | Ephesians 4:32 | `IMPLIED_AFTER` (`extract.ts:156`) needs "implied in/by" or "is implied"; the bracket form misses. |
| "rather than the more common X" | Ephesians 4:26, Nehemiah 9:38 | `CONTRAST_GLOSS_FRAME` (`extract.ts:120-128`) caps the English gap at two words. |
| "not merely 'clock time' (X)" | Mark 13:33 | Same two-word cap. |
| "from X" | Ephesians 4:31, 4:32; Hosea 14:2 (`from פְּרִי`) | `DERIVATION_FRAME` (`extract.ts:172-190`) requires "derived from", "compound of", "cognate", "root of". |
| "a diminutive of X" | Luke 5:19 | Same frame. |
| "rooted in X" | Luke 7:42 | Same frame. |
| "built on X" | Mark 12:39 | Same frame. |
| "X denotes …" (cognate adjective/noun for the verse's word) | Luke 1:75, Ephesians 5:33 (`φόβος`); Mark 14:56 (`μαρτυρέω/μαρτυρία`) | No lexical-category marker; `LEXEME_FRAME` (`extract.ts:196-210`) requires "the verb/noun/…" immediately before the word. |
| "the LXX's … (X)" | Luke 5:39 | No Septuagint frame. |
| "the Masoretic pointing … with the vowels of X" | Psalms 140:7 | No qere/vowel frame. |
| "in the parallel accounts" | Mark 14:67 | `OTHER_VERSE_BEFORE` (`extract.ts:155-157`) only knows "in v.N" / "the preceding verse". |
| Explicit contrast: "rather than mere recency (contrast νέος, neos)" | Ephesians 4:24 | The code comment (`extract.ts:89-93`) deliberately refuses to treat the bare word "contrast" as a denial. This one is a policy call inside the code fix. |
| A denied **multi-token** quotation: "rather than the more common ὁ θεὸς εἷς ἐστιν" | Mark 12:32 | `namesDeniedOrElsewhere()` is never called for multi-token spans. |

Exact list: Nehemiah 9:38 · Psalms 22:16 · Psalms 140:7 · Hosea 14:2 ·
Mark 12:32 · Mark 12:39 · Mark 13:33 · Mark 14:56 · Mark 14:67 · Luke 1:75 ·
Luke 2:31 · Luke 2:49 · Luke 3:35 · Luke 4:44 · Luke 5:19 · Luke 5:39 ·
Luke 7:42 · Ephesians 4:24 · Ephesians 4:26 · Ephesians 4:31 · Ephesians 4:32 ·
Ephesians 5:33.

**Fix (code).** Add the markers above, widen the contrast gloss cap for
"the more common"/"merely", add the Septuagint/qere/parallel-account frames,
and consult denial/absence frames for multi-token quotations as well. No prose
change.

## A4 — 19 rows: quotation bound to the wrong citation, or own-verse reorder/compress

### A4a — 12 rows bound to the comparison citation

The insight quotes the *study* verse and then names a parallel ("echoes the
language of Joshua 3:15", "cf. 1 Sam 8:20", "cf. Ps 18:13"). `bindCitation()`
takes the nearest citation (`extract.ts:384-396`), so the words are checked
against the parallel. The cross-verse rescue in `checkQuote()`
(`verify.ts:719-751`) only accepts an **exact contiguous** match in the study
verse; when the study verse writes the same words with a clitic, a different
case, or a different inflection, the rescue fails and the claim is contradicted.

- 1 Chronicles 12:15 — `מְמַלֵּא עַל־כָּל־גְּדֹתָיו` vs Joshua 3:15; the study
  verse carries the phrase, but the stored text writes `גְּדֹתָיו` with a
  variant spelling.
- Daniel 6:10 — `וְזִמְנִין תְּלָתָא בְיוֹמָא` vs Psalms 55:17.
- Joel 3:5 — `מַחֲמַדַּי הַטֹּבִים` vs Haggai 2:7 ("the same root … is used in
  Haggai 2:7").
- Leviticus 6:9 — `אֵשׁ הַמִּזְבֵּחַ תּוּקַד בּוֹ` vs Leviticus 9:24.
- Luke 7:49 — `ἀφίησιν ἁμαρτίας` vs Luke 5:21; the study verse has the same two
  words in the opposite order.
- Mark 9:10 — `ὁ λόγος` vs Mark 9:9; the verse has `τὸν λόγον` (different case).
- Psalms 108:11 — `יָצָא ... בְּצִבְאֹתֵינוּ` vs 1 Samuel 8:20; the verse has
  `תֵּצֵא`, the model cites the lemma.
- Psalms 48:7 — `רוּחַ קָדִים` vs Exodus 14:21.
- Psalms 68:33 — `שְׁמֵי שְׁמֵי` vs Isaiah 19:1, and `נָתַן ... קוֹל` vs
  Psalms 18:13.
- Psalms 75:1 — `קָרוֹב שְׁמֶךָ` vs Deuteronomy 12:5.
- Psalms 84:9 — `הַבֵּט פְּנֵי` vs Numbers 6:24.
- Zechariah 2:5 — `לְכָבוֹד ... בְתוֹכָהּ` vs Exodus 40:34.

### A4b — 7 rows: the study verse's own words, reordered/compressed, or a phrase header

`checkQuote()` contradicts a `scrambled` or `dropped` quotation
(`verify.ts:780-792` and `verify.ts:859-869`) unless `isCompressedReference()`
(words all present, in order) or `isConstructionLabel()` (all runs one token,
ellipsis present) applies. Multi-token runs and plain reorderings fall through.

- 2 Samuel 19:42 — `נָשֹׂא נִשָּׂא`; the verse has `נִשֵּׂאת נִשָּׂא`, and the
  model quotes the infinitive absolute as a construction label.
- Luke 4:40 — `ἐπιτιθεὶς τὰς χεῖρας` and `ἑνὶ ἑκάστῳ... ἐπιτιθεὶς τὰς χεῖρας`;
  the verse has `χεῖρας ἐπιτιθεὶς` (reordered, runs longer than one token).
- Mark 9:47 — `καλόν ἐστιν... ἢ` (reordered, multi-token run).
- Numbers 30:10 — `אָסַר אִסָּר` (construction, reordered).
- Psalms 7:7 — `שׁוּבָה לַמָּרוֹם` (reordered).
- Hosea 1:11 — the word-study header `בְּנֵי יִשְׂרָאֵל`; the verse reads
  `בְּנֵי יְהוּדָה וּבְנֵי יִשְׂרָאֵל`. The header is a citation form, not a
  contiguous quotation, but a multi-token `word` becomes a quote claim
  (`extract.ts:709-722`).
- Luke 2:25 — the word-study phrase `πνεῦμα ἅγιον`; the verse reads
  `πνεῦμα ἦν ἅγιον`.

Exact list: Leviticus 6:9 · Numbers 30:10 · 2 Samuel 19:42 · 1 Chronicles 12:15 ·
Psalms 7:7 · Psalms 48:7 · Psalms 68:33 · Psalms 75:1 · Psalms 84:9 ·
Psalms 108:11 · Daniel 6:10 · Hosea 1:11 · Joel 3:5 · Zechariah 2:5 ·
Mark 9:10 · Mark 9:47 · Luke 2:25 · Luke 4:40 · Luke 7:49.

**Fix (code).** (i) Bind a quotation to a *following* citation only when
`quotationFrame()` is true — the binder currently ignores the `framed` result.
(ii) Allow the cross-verse rescue to test token containment (not contiguity)
when the quotation is unframed, and return `unresolved`, never supported.
(iii) Extend `isConstructionLabel()` to multi-token runs when every token
occurs and an ellipsis is present. (iv) Check a multi-token
`wordStudies[].word` as a citation form (containment), not a contiguous
quotation. No prose change.

## A5 — 1 row: the citation parser reads "Hebrew" as a book

- Psalms 108:8, insight: "… as in Hebrew 60:7". The claim is a
  `citation-existence` claim, and the verifier answers
  `"Hebrew" is not a canonical book name (closest: Hebrews)`
  (`verify.ts:519-526`; resolution in `references.ts`). The prose means the
  Hebrew Psalter's Psalm 60:7, the source of Psalm 108:8, not the book of
  Hebrews.

**Fix (code).** Treat `Hebrew <psalm>` (and `Heb.` before a psalm number) as the
Hebrew Psalter, or suppress a citation-existence claim whose asserted book is a
language label. No prose change.

## D1 — 7 rows: the lexicon files the form under the wrong entry

These are prose-correct word studies whose header cannot be resolved because
the corpus's form→entry index picks a homograph, files the qere where the text
writes the ketiv, or has no entry at all.

| Reference | Header | Corpus filing | Verse actual |
| --- | --- | --- | --- |
| Ezekiel 20:46 | הַטֵּף "preach, drip, prophesy" | טַף (H2945) "children" | H5197 נטף |
| Psalms 39:5 | חֶלְדִּי "my lifetime" | חֶלְדַּי (H2469) | H2465 חֶלֶד |
| Psalms 88:6 | מְצֹלוֹת "depths" | מְצִלָּה (H4698) "bell" | H4688 מְצוֹלָה |
| 2 Kings 12:21 | יוֹזָבָד "Jozabad/Jozacar" | the token's lemma is יוֹזָכָר (H3108), the qere | the written text is וְ/יוֹזָבָד |
| Luke 2:37 | ἐλάτρευεν "she served" | no entry for the lemma surface | λατρεύουσα (G3000) |
| Mark 13:14 | νοέω "understand" | no entry for the lemma surface | νοείτω (G3539) |
| Mark 13:34 | γρηγορέω "watch" | no entry for the lemma surface | γρηγορεῖτε (G1127) |

The lexeme branch can only resolve a form the corpus indexes
(`corpusLexeme`, `verify.ts:1159-1184`); when it cannot, it falls to
`contradicted` at `verify.ts:1234-1241` instead of the conservative
`unresolved` branch. The theologically loaded Ezekiel 20:46 row is a good
illustration: the prose says "preach, drip, prophesy", the corpus says
"children", and the row is graded contradicted for the corpus's mistake.
2 Kings 12:21 adds a different failure in the same branch: the carrier test
(`verify.ts:1160-1166`) compares Strong's and lemma only, so a token whose
*written* form is the asserted ketiv but whose lemma is the qere is not counted
as carrying the word.

**Fix (data).** Correct the three homograph filings, accept a ketiv whose qere
lemma differs as a carrier (clitic-insensitive written-form test), and resolve a
lemma through the entry's `lemma` field rather than the written-form index. No
prose change.

## D2 — 1 row: the stored `original_text` is missing a letter

- Psalms 6:3. The row's `original_text` reads `… ו/את יְהוָה עַד מָתָי` — the
  `ה` of `וְאַתָּה` is absent — while the translation ("but you, O LORD—how
  long?") and the insight both cite `וְאַתָּה`. The claim is right and the
  stored text is damaged.

**Fix (data).** Restore `וְאַתָּה` in `original_text` (the same class of repair
as the 2026-11-17 clitic restamp). No prose change.

## B1 — 3 rows: genuine prose defects (the only rows worth spending on)

| Reference | Field | What the English says | What the verse says |
| --- | --- | --- | --- |
| Mark 9:31 | `insights[0]` | "The present tense of **παραδίδωται** ("is being delivered") …" | Mark 9:31 reads **παραδίδοται** (SBLGNT). The tense claim is true; the transcribed form is not. |
| Ephesians 1:18 | `wordStudies[3].word` | header **εἰδῆσαι**, definition "to see … to know", transliteration `eidēnai` | Ephesians 1:18 reads **εἰδέναι** (τὸ εἰδέναι ὑμᾶς). The transliteration and gloss match the verse; the Greek header is misspelled. |
| Daniel 4:12 | `wordStudies[6].word` | header **טַטְלֵל** "to have shade", transliteration `tattelal` | Daniel 4:12 reads **תַּטְלֵל** (H2927). Initial ט for ת; the transliteration matches the verse. |

All three are character-level transcription slips; none changes a theological
claim, and each row's own transliteration spells the verse's word correctly.
Regeneration at $0.0022/row costs **$0.0066**. A manual correction of the three
forms is **$0** and is the better repair; if the intent is to prove the
pipeline, regenerate them, but do not spend on the other 113.

## C — 4 rows that need editorial judgement

| Reference | The English | The question |
| --- | --- | --- |
| Ephesians 4:25 | "the church as a body (**σῶμα**)" | The verse has **μέλη** ("members"); σῶμα is the concept from 4:15–16, not a word in 4:25. Is a Greek parenthetical naming the *concept* a presence claim, or a legitimate gloss? If a gloss, add a concept-label frame; if a claim, rewrite to μέλη. |
| Leviticus 6:29 | "the sin offering (**חַטָּאת**) was eaten by the priests" | חַטָּאת is the offering named in the preceding verse (6:25), not in 6:29. Is an anaphoric label for the passage's subject a claim about *this* verse? If not, the extractor needs a "the offering under discussion" scope rule. |
| Psalms 38:11 | "covenant loyalty (**חֶסֶד**) expected from kin … has collapsed" | The verse contains no חסד; the word is the interpreter's theological category. Is a term supplied as an interpretive category (not quoted from the text) a claim? If not, prose should mark it as a concept, or the frame should read "covenant loyalty" without the Hebrew. |
| Luke 8:26 | Word study on **Γεργεσηνῶν** ("Gergesenes") | The provided critical text reads **Γερασηνῶν** (Gerasenes); the English translation follows the Byzantine "Gergesenes". Should a word-study header follow the supplied critical text or the translation's variant? If the translation's variant is allowed, the header needs a variant frame. |

Projected cost if all four are judged prose defects: 4 × $0.0022 = **$0.0088**.
If none are, $0.

## Is `contradicted` a distinct population? (grade-boundary check)

Yes, cleanly.

- SQL over the warm's rows, grouping live annotations by status and check
  strength:

  | status | check | annotations | distinct rows |
  | --- | --- | ---: | ---: |
  | contradicted | sound | 130 | 116 |
  | contradicted | weak | 160 | 60 |
  | partial | weak | 2,951 | 1,074 |
  | partial | **sound** | **0** | **0** |

  Every sound annotation in the run sits on a contradicted row, and no
  `partially_verified` row carries one. `ledger.ts`'s rule
  (`contradicted` iff `blocked || activeRemovals > 0 || annotated > 0`, with
  `annotated` counting sound annotations in a valid ledger category,
  `ledger.ts:272-277`) is behaving exactly as written.
- Status and ledger grade are 1:1 for all 2,023 rows: 574/574 verified,
  1,330/1,330 partial, 116/116 contradicted, 3/3 unverified.
- Ten-row `partially_verified` spot check:

  | Reference | Failing claims | Check |
  | --- | --- | --- |
  | 1 Chronicles 12:12 | 3 × lexical-transliteration | weak |
  | 2 Chronicles 14:1 | 4 × lexical-transliteration | weak |
  | Isaiah 9:21 | 1 × lexical-transliteration | weak |
  | Nehemiah 7:70 | 3 × lexical-transliteration | weak |
  | Psalms 22:13 | 4 × lexical-transliteration | weak |
  | Psalms 45:1 | 1 × lexical-transliteration | weak |
  | Psalms 6:8 | 2 × lexical-transliteration | weak |
  | Psalms 8:2 | 3 × lexical-transliteration | weak |
  | Ephesians 1:22 | none | — |
  | Luke 5:16 | none | — |

  The eight with failures fail only on `lexical-transliteration`, which
  `CATEGORY_STRENGTH` classifies as `weak`; a weak annotation can keep a row
  partial but can never make it contradicted. The two with no failing claims
  are partial because some claims are `unresolved`, not contradicted — worth
  knowing, because "partial" does not mean "has a contradiction".
- The three `unverified` rows are Ephesians 2:14, Ephesians 2:15 and
  Romans 16:25 (no checkable claims in the payload). They are a different
  population and are out of scope here.

## Recommended order of work

1. **A5** — one-line citation-parser fix (Psalms 108:8), lowest risk.
2. **A1** — skip bare clitics/letters and fix the word-study `/` splitter
   (16 rows), no policy change.
3. **A3** — add the missed frames and evaluate denials for multi-token spans
   (22 rows). Re-run the extractor test cases in this document first.
4. **A4** — bind quotations through `quotationFrame`, allow a containment
   rescue, and extend construction labels (19 rows).
5. **A2** — decide the form-vs-lexeme policy (43 rows). This is the only
   cluster that changes what a downgrade means; it should be a deliberate
   decision, and it can clear all 43 without touching prose.
6. **D1/D2** — correct the seven lexicon filings and the Psalms 6:3 source text
   (8 rows).
7. **C** — answer the four editorial questions; only then decide whether any
   prose changes.
8. **B1** — correct three forms manually ($0) or regenerate three rows
   ($0.0066).

Do not regenerate any of the 101 code-fix rows. Do not bulk-regrade until a
`--dry` mode exists and the output has been diffed against this triage.
