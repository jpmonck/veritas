# Greek foreign-source repair — 2026-11-16

Project: `quxkresmbyfgfzaemadj` (`veritas`) · Repo HEAD `14484e9` · Work done 2026-11-16.

Scope: `cached_translations.original_text` and `transliteration` on the 916 English
Greek rows excluded from the 2026-11-15 source repair (`1107e4b`). No LLM calls,
no translation regeneration, no writes to `insights`, `word_studies`, `metadata`,
or any Hebrew/Aramaic row.

## 1. Population and classes (measured, not assumed)

Current table counts (before and after the repair, identical):

| measure | count |
| --- | ---: |
| `cached_translations` total | 29,392 |
| `ui_language = 'en'` | 29,378 |
| English Greek | 7,585 |
| `auth.users` | 5 |
| `word_study_entries` | 1 |
| English Greek rows with `metadata.sourceTextHash` | 6,520 |
| English Greek rows without it (`legacy`) | 1,065 |

Class breakdown of the 7,585 English Greek rows (the 2026-11-16 inventory):

| class | rows |
| --- | ---: |
| `identical` | 6,586 |
| `foreign-tokens` | 916 |
| `oracle-incomplete` | 34 |
| `mapped-display` | 32 |
| `faithful-variant` | 17 |

The three disputed classes are **mutually exclusive**: no row is in more than one
of `foreign-tokens`, `oracle-incomplete`, `mapped-display`. The 34 and the 32 do
not overlap the 916. The 916 all carry **no** `metadata.sourceTextHash`; none of
the 6,520 stamped rows is in the set.

### The 916 are not one phenomenon

The prior classifier called all 916 `foreign-tokens` because it required the
stored token sequence to match the verse's oracle exactly after folding. That
label conflates four different data states. Re-measured against all 7,942 Greek
verses:

| state | rows | what the stored text actually is |
| --- | ---: | --- |
| same chapter:verse, another book | 526 | tokens of another book at the **same** chapter and verse (524 × 1 Corinthians, 2 × Acts) |
| own verse, reordered / deduplicated | 379 | only this verse's own tokens, but out of order and with at least one spelling/elision variant (e.g. `ἀλλά` vs `ἀλλ᾽`) |
| other book (parallel or fragment) | 7 | a synoptic parallel, a greeting, or a single-token fragment |
| raw/unmapped coordinate (versification) | 3 | the text at the raw English coordinate, which the English edition numbers differently |
| same chapter, other verse | 1 | Ephesians 1:3 holding Ephesians 1:2 |

**True cross-verse contamination: 537 rows (526 + 7 + 3 + 1), 58.6% of the 916.**
The other **379 (41.4%) are not cross-verse at all**: they contain the right
verse's vocabulary in the wrong order. This is the same "reordered subset" defect
`docs/occurrence-data-audit.md` §5.2 already measured at 6,171 Greek rows; the
2026-11-15 classifier caught 379 of them only because one token differed by
elision or accent.

Every one of the 916 stored texts is a **subset of a single verse** — there is no
concatenation and no mixture of two verses. 491 rows match their best verse with
coverage 1.0; the other 425 cover 0.5–0.99 (one token short). 37 rows are exact
sequence copies; 89 are exact after deduplicating repeated tokens; the rest are
truncated/permuted subsets.

Created-at dates: 5 on 2025-11-07, 3 on 2025-11-08, 211 on 2025-11-11, 249 on
2025-11-12, 45 on 2025-11-14, 403 on 2025-11-16. The 403 written on 2025-11-16
include 274 of the 526 cross-book rows, so the defect was still live in the
seeding pipeline after the `ef0d282` "parallel seeding" commit (2025-11-14).

## 2. Mechanism, evidenced

### 2.1 Same chapter:verse in another book (526 rows)

The stored token multiset equals another book's verse **at the same chapter and
verse**. That is the signature of a lookup whose key was `chapter:verse` without
the book, or of a long-lived cache whose key omitted the book: the value left in
that key came from a 1 Corinthians pass. 524/526 are 1 Corinthians; the other two
are Matthew 26:15 ← Acts 26:15 and Luke 17:1 ← Acts 17:1.

This rules out:

- **versification offset** — the chapter and verse are identical, not shifted;
- **synoptic parallel retrieval** — a parallel is chosen for shared content, and
  the chance of 524 of them also sharing chapter:verse is nil;
- **neighbouring verse** — that would be `verse ± 1`, not the same verse in
  another book.

It does not identify the exact code line. `docs/occurrence-data-audit.md` §5.2
already records that "the exact historical writer is not in this checkout", and
the current route correctly filters by book (`fetchWordsFromSupabase`,
`app/api/translation/ai/route.ts:1782`), so this is a historical writer, not the
current one. The key-collision explanation is the only one consistent with the
observed 524:2 concentration.

The order is also wrong. Example, Mark 12:31:

- stored (before): `καὶ χαρίσματα καθ’ ἔτι δὲ ὑμῖν ζηλοῦτε ὁδὸν ⸀μείζονα τὰ ὑπερβολὴν`
- 1 Corinthians 12:31 oracle: `ζηλοῦτε δὲ τὰ χαρίσματα τὰ μείζονα.¶ Καὶ ἔτι καθ᾽ ὑπερβολὴν ὁδὸν ὑμῖν δείκνυμι.¶`
- the stored tokens map to source positions `7, 4, 9, 8, 2, 12, 1, 11, 6, 3, 10` — an arbitrary permutation, with the repeated `τὰ` deduplicated and `δείκνυμι` dropped.

No fixed offset, alphabetical sort, Strong's-number sort, or md5/sha1/sha256 sort
reproduces the order. The pattern is consistent with an unordered accumulation
(a `Set`/`Map` filled by concurrent work, or an SQL aggregate without
`ORDER BY position`), not with a stable transform.

### 2.2 Own verse, reordered / deduplicated (379 rows)

All stored tokens belong to the right verse. The order is arbitrary, repeated
tokens are dropped, and one token usually differs by elision/accent. Example,
1 Corinthians 7:10:

- stored (before): `ἐγὼ γυναῖκα δὲ ἀνδρὸς ἀλλὰ παραγγέλλω χωρισθῆναι— ὁ ἀπὸ κύριος οὐκ γεγαμηκόσιν μὴ`
- oracle: `Τοῖς δὲ γεγαμηκόσιν παραγγέλλω οὐκ ἐγὼ ἀλλ᾽ ὁ κύριος γυναῖκα ἀπὸ ἀνδρὸς μὴ χωρισθῆναι`

The first oracle token `Τοῖς` is missing, `ἀλλὰ` vs `ἀλλ᾽` does not fold, and the
rest is out of order. This is the deduplicating/unsorted writer described in
`lib/verification/original-text.ts` ("Same tokens, wrong order: the stored text
was deduplicated or unsorted") and measured at 6,171 Greek rows in
`docs/occurrence-data-audit.md` §5.2.

### 2.3 Other book: parallels and fragments (7 rows)

| target | stored source | kind |
| --- | --- | --- |
| Luke 16:13 | Matthew 6:24 | synoptic parallel (same saying) |
| Matthew 14:34 | Mark 6:53 | synoptic parallel (same event) |
| Matthew 20:26 | Mark 10:43 | synoptic parallel (same saying) |
| Luke 1:3 | Ephesians 1:2 | greeting |
| Jude 1:3 | Ephesians 1:2 | greeting |
| Ephesians 2:2 | Hebrews 6:5 | single token `αἰῶνος` |
| Ephesians 1:17 | 2 Timothy 3:7 | single token `ἐπίγνωσιν` |

The three synoptic parallels are the only foreign sources whose English
translation remains semantically correct for the target verse. The two greetings
are wrong for their targets; the two single-token fragments are incomplete but
not contradictory.

### 2.4 Versification (3 rows)

| target | stored text is | why it is wrong |
| --- | --- | --- |
| 2 Corinthians 13:13 | the grace benediction | the English 13:13 is "All the saints greet you"; the grace benediction is English 13:14 |
| Philippians 1:16 | `οἱ μὲν ἐξ ἀγάπης…` | English/WEB 1:16 is the selfish-ambition clause; the love clause is 1:17 |
| Philippians 1:17 | `οἱ δὲ ἐξ ἐριθείας…` | English/WEB 1:17 is the love clause; the selfish-ambition clause is 1:16 |

The stored text is at the raw NA coordinate, not the coordinate the English
edition prints. `storedOccurrenceVerses` maps it correctly; the repair used the
mapped coordinate.

### 2.5 One-verse offset (1 row)

Ephesians 1:3 stored Ephesians 1:2's greeting verbatim. A single `verse - 1`
offset, not a book collision.

## 3. Why they were unmappable

The read path's `rederiveOriginalText` (`lib/verification/original-text.ts`)
refuses a row unless **every stored token is in the oracle verse's multiset**
(rule 2) and the oracle positions form a contiguous `1..N` run (rule 3). The
2026-11-15 repair used the same rule and classified any row with a stored token
outside its own derived verse as `foreign-tokens`, then reported it without
rewriting (`REPAIRABLE = permutation | fragment | longer`).

- The **537 cross-verse rows** fail rule 2 by definition: their tokens are not in
  the target verse, so no target-coordinate oracle can prove what they are.
  The derivation only searched the target's mapped coordinate; it did not search
  other books or neighbouring verses. Hence "unmappable".
- The **379 own-verse rows** pass the multiset test but fail the strict fold on
  one token (`ἀλλά` vs `ἀλλ᾽`, `αὐτόν` vs `αὐτοῦ`, etc.), so the 2026-11-15
  classifier saw `missing > 0` and called them `foreign-tokens` too. They were
  repairable all along; the fold, not the data, blocked them.
- The **3 versification rows** failed against the raw coordinate because the
  derivation compared the stored text to the raw oracle before applying the
  English→NA map. The repair applied `storedOccurrenceVerses` and derived them
  correctly.

## 4. Repairable vs not, and recommendation

**All 916 source fields were repairable.** Each has a complete `1..N` oracle run
at its mapped coordinate, and the target text was derived unambiguously. There
were no unresolved coordinates and no empty derived values.

**All 916 were repaired** (see §5). No row was quarantined or deleted. The
snapshot is the exact reverse.

The split that matters is the **English translation**, which was not in this
task's write scope:

| state | rows | translation status |
| --- | ---: | --- |
| cross-verse, translation is about the foreign verse | 532 | wrong; must be regenerated |
| cross-verse synoptic parallel | 3 | semantically correct; can stay |
| cross-verse fragment | 2 | incomplete but not contradictory; review |
| own-verse reorder | 379 | correct content; can stay |

The 532 are the rows whose English was demonstrably generated from the wrong
Greek. Examples:

- Mark 12:31 translation: "And yet you are earnestly desiring the greater
  spiritual gifts…" — that is 1 Corinthians 12:31, not "love your neighbour".
- Mark 16:18 translation: "They have rested my own, for indeed you recognize
  your spirit therefore." — 1 Corinthians 16:18.
- Jude 1:14 translation: "I give thanks that I baptized Crispus, and that Gaius
  is not one of you." — 1 Corinthians 1:14.

Recommendation: **regenerate the 532 translations from the corrected source**,
then stamp `metadata.sourceTextHash` (the sibling worker owns metadata). Do not
bulk-overwrite the prose in SQL; use the normal route with the regeneration
secret so provenance, verification and caching all apply.

Cost estimate: 532 generations on `deepseek-chat`. At roughly 3–6k prompt tokens
and 0.6–1.2k completion tokens per row, that is ~1.6–3.2M input and ~0.3–0.6M
output. At DeepSeek V3 list prices that is on the order of **US$1–$5**, not
hundreds. Confirm current provider pricing before running. **No spend was made in
this task.**

### Quarantine (recommended, not implemented — out of scope)

The read path serves a cached row after `verifyAivPayload`
(`app/api/translation/ai/route.ts:640-747`). The verifier checks citations,
quotations and lexical claims for contradictions; it does **not** measure whether
a fluent English sentence is a translation of the Greek it sits beside. A
wrong-verse translation with no names, numbers or Greek quotations passes. So the
532 will continue to be served with correct Greek and wrong English unless they
are regenerated or explicitly withheld.

A proper quarantine needs one of:

1. the `metadata.sourceTextHash` stamp on the 532 (sibling scope) and a route
   guard that refuses a `superseded`/unattributable source; or
2. a route-level check that a cached row's `original_text` changed after its
   translation was generated, and a fallback to the published edition instead of
   the AIV row.

This task could not implement either: `metadata` is owned by a sibling, and
`app/api/translation/ai/route.ts` / `lib/verification/*` carry foreign
uncommitted changes and were explicitly out of bounds. **Recommendation: have the
metadata owner stamp the 532 as needing regeneration, and the route owner add the
guard, before the next reader traffic.**

## 5. What was done

1. Snapshot to `docs/audits/2026-11-16-greek-foreign-source-backup.json`:
   916 rows, each with the old `original_text`, `transliteration`, the derived
   replacement, token counts, and a sha256 of the other 16 columns. Taken
   2026-11-16T08:58:28Z. Verified: exactly 916 rows; id set equals the diagnosis
   id set (0 missing, 0 extra); no empty derived value.
2. Created `public._greek_foreign_source_plan (id, derived_text,
   derived_transliteration)` with RLS enabled and all grants revoked.
3. Staged the 916 rows with `scripts/repair-greek-foreign-source.ts --stage`.
   Validation: 916 plan rows, 916 join to English Greek, 916 to change, 0 orphans.
4. One statement:

```sql
update public.cached_translations c
   set original_text = p.derived_text,
       transliteration = p.derived_transliteration
  from public._greek_foreign_source_plan p
 where c.id = p.id
   and (c.original_text is distinct from p.derived_text
        or c.transliteration is distinct from p.derived_transliteration);
```

   Affected: **916**. Re-run of the identical statement: **0**.
5. Verified by reading values back (not `updated_at`): 916/916
   `original_text = derived`, 916/916 `transliteration = derived`, 0 still old,
   0 other columns changed.
6. Dropped `public._greek_foreign_source_plan`.
7. Re-ran the verification after the drop: same result.

`updated_at` was not touched by the update (the table has no `updated_at`
trigger), and it is not used as evidence anywhere above.

### Before/after, three rows in full

#### Mark 12:31 (same-chapter:verse, 1 Corinthians 12:31)

| field | before | after |
| --- | --- | --- |
| `original_text` | `καὶ χαρίσματα καθ’ ἔτι δὲ ὑμῖν ζηλοῦτε ὁδὸν ⸀μείζονα τὰ ὑπερβολὴν` | `καὶ δευτέρα ὁμοία αὕτη ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν μείζων τούτων ἄλλη ἐντολὴ οὐκ ἔστιν` |
| `transliteration` | `kai charisma kata eti de sy zēloō hodos megas ho huperbolē` | `kai deuteros homoios houtos agapaō ho plēsion sy hōs sy megas houtos allos entolē ou eimi` |
| `translation` (untouched) | `And yet you are earnestly desiring the greater spiritual gifts, but I will show you a way that surpasses them all.` | same |

#### Mark 16:18 (same-chapter:verse, 1 Corinthians 16:18)

| field | before | after |
| --- | --- | --- |
| `original_text` | `ἀνέπαυσαν τοὺς ἐμὸν καὶ γὰρ ἐπιγινώσκετε πνεῦμα ὑμῶν οὖν` | `καὶ ἐν ταῖς χερσὶν ὄφεις ἀροῦσιν κἂν θανάσιμόν τι πίωσιν οὐ μὴ αὐτοὺς βλάψει ἐπὶ ἀρρώστους χεῖρας ἐπιθήσουσιν καὶ καλῶς ἕξουσιν.¶` |
| `transliteration` | `anapauō ho emos kai gar epiginōskō pneuma sy oun` | `kai en ho cheir ophis airō ean thanasimos tis pinō ou mē autos blaptō epi arrhōstos cheir epitithēmi kai kalōs echō` |
| `translation` (untouched) | `They have rested my own, for indeed you recognize your spirit therefore.` | same |

#### Jude 1:14 (same-chapter:verse, 1 Corinthians 1:14)

| field | before | after |
| --- | --- | --- |
| `original_text` | `Κρίσπον ⸀εὐχαριστῶ ἐβάπτισα καὶ ὅτι Γάϊον οὐδένα ὑμῶν μὴ εἰ` | `προεφήτευσεν δὲ καὶ τούτοις ἕβδομος ἀπὸ Ἀδὰμ Ἑνὼχ λέγων ἰδοὺ ἦλθεν κύριος ἐν ἁγίαις μυριάσιν αὐτοῦ` |
| `transliteration` | `Krispos eucharisteō baptizō kai hoti Gaios oudeis sy mē ei` | `prophēteuō de kai houtos hebdomos apo Adam Enōch legō idou erchomai kyrios en hagios myrias autos` |
| `translation` (untouched) | `I give thanks that I baptized Crispus, and that Gaius is not one of you.` | same |

#### 2 Corinthians 13:13 (versification)

| field | before | after |
| --- | --- | --- |
| `original_text` | `ἀγάπη πάντων κυρίου κοινωνία καὶ πνεύματος Ἰησοῦ τοῦ Χριστοῦ θεοῦ ἁγίου μετὰ ⸀ὑμῶν χάρις` | `Ἀσπάσασθε ἀλλήλους ἐν ἁγίῳ φιλήματι Ἀσπάζονται ὑμᾶς οἱ ἅγιοι πάντες.¶` |
| `transliteration` | `agapē pas kyrios koinōnia kai pneuma Iēsous ho Christos theos hagios meta sy charis` | `aspazomai allēlōn en hagios philēma aspazomai sy ho hagios pas` |
| `translation` (untouched) | the grace benediction (English 13:14) | same |

## 6. Proof of untouched columns and unchanged counts

| check | before | after |
| --- | --- | --- |
| sha256 over the other 16 columns, 916 rows | `e69e94766aa9793c55f8b17c0bddbd2bd8304da3a74eb7031fb522621e2772bb` | `e69e94766aa9793c55f8b17c0bddbd2bd8304da3a74eb7031fb522621e2772bb` |
| sha256 over the other 16 columns, all 7,585 English Greek | `784c14d2a67c7aaad94a23889b12d489a5d578b4b8fe6870451ed420e8ffaa15` | `784c14d2a67c7aaad94a23889b12d489a5d578b4b8fe6870451ed420e8ffaa15` |
| total rows | 29,392 | 29,392 |
| English rows | 29,378 | 29,378 |
| English Greek rows | 7,585 | 7,585 |
| `auth.users` | 5 | 5 |
| `word_study_entries` | 1 | 1 |
| English Greek with `sourceTextHash` | 6,520 | 6,520 |
| English Greek without it | 1,065 | 1,065 |

The checksum covers `id, reference, source_language, ui_language,
translation_style, generation_mode, translation, insights, word_studies,
confidence, confidence_breakdown, metadata, usage_count, last_accessed,
created_at, updated_at`. It is identical, so the sibling-owned columns
(`translation`, `insights`, `word_studies`, `metadata`) and every trust field did
not move. The 6,520 stamped rows were not in the staging table and their metadata
is byte-identical.

## 7. Verification

| check | result |
| --- | --- |
| `node node_modules/typescript/bin/tsc --noEmit` | pass |
| `node node_modules/vitest/vitest.mjs run` | 186/187 files, 2,688/2,689 tests; one sibling failure (below) |
| `TAILWIND_DISABLE_LIGHTNINGCSS=1 node node_modules/next/dist/bin/next build` | pass |

The one test failure is **not this work**: `tests/verification/claim-scope.test.ts`
expects `verifierVersion` `aiv-9` and receives `aiv-10`. The working tree already
contains a sibling's uncommitted `lib/verification/*` bump to `aiv-10`; the test
fixture was not updated. No file in this task touches `lib/verification`.

## 8. Unresolved

1. **532 English translations are still wrong.** The Greek is repaired; the prose
   is not. Regeneration is required, with the cost estimate above. No spend was
   made.
2. **No quarantine is in place.** The verifier will not reliably block a fluent
   translation of the wrong verse. Either the 532 must be stamped as
   needing-regeneration (metadata owner) or the route must refuse them. Neither is
   in this task's write scope.
3. **The historical writer is not identified.** The data proves a book-blind
   `chapter:verse` selection for 526 rows; the exact code is not in this checkout,
   consistent with `docs/occurrence-data-audit.md` §5.2. The current route filters
   by book and orders by `position`, so it should not reproduce the defect, but a
   future seeding run should be checked for a module-level cache keyed without the
   book.
4. **The 379 "foreign-tokens" label was too broad.** Future inventories should
   classify own-verse reorderings separately from cross-verse substitution, or the
   reported contamination count will be inflated by ~70%.

## Appendix — 34-row diagnostic sample

Selected across 12 books and all five relations. "Stored" is the pre-repair text.
"Oracle" is the correct text for the English verse from `greek_occurrences`
(`text_base = 'na'`), after the English→stored coordinate map. Strong's lists are
aligned token-by-token; `—` means the stored surface form has no exact folded
match in that verse (an elision/accent variant). The contaminating source is the
verse the stored tokens actually belong to.

| # | Reference | Relation | Stored `original_text` (before) | Strong's behind stored | Oracle text for the target verse | Strong's behind oracle | Contaminating source |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | Mark 16:18 | same-chapter-verse-other-book | ἀνέπαυσαν τοὺς ἐμὸν καὶ γὰρ ἐπιγινώσκετε πνεῦμα ὑμῶν οὖν | G373 G3588 G1473 G2532 G1063 G1921 G4151 G4771 G3767 | καὶ ἐν ταῖς χερσὶν ὄφεις ἀροῦσιν κἂν θανάσιμόν τι πίωσιν οὐ μὴ αὐτοὺς βλάψει ἐπὶ ἀρρώστους χεῖρας ἐπιθήσουσιν καὶ καλῶς ἕξουσιν.¶ | G2532 G1722 G3588 G5495 G3789 G142 G1437 G2286 G5100 G4095 G3756 G3361 G846 G984 G1909 G732 G5495 G2007 G2532 G2573 G2192 | 1 Corinthians\|16\|18 |
| 2 | Luke 4:9 | same-chapter-verse-other-book | τῷ θέατρον ἀπέδειξεν ⸀γάρ ὅτι ἡμᾶς δοκῶ ἐπιθανατίους ἀποστόλους καὶ ἐσχάτους ἀγγέλοις ὡς ἀνθρώποις κόσμῳ θεὸς ἐγενήθημεν | G3588 G2302 G584 G1063 G3754 G3165 G1380 G1935 G652 G2532 G2078 G32 G5613 G444 G2889 G2316 G1096 | Καὶ Ἤγαγεν δὲ αὐτὸν εἰς Ἰερουσαλὴμ καὶ ἔστησεν αὐτὸν ἐπὶ τὸ πτερύγιον τοῦ ἱεροῦ καὶ εἶπεν αὐτῷ εἰ ὁ υἱὸς εἶ τοῦ θεοῦ βάλε σεαυτὸν ἐντεῦθεν κάτω | G2532 G71 G1161 G846 G1519 G2419 G2532 G2476 G846 G1909 G3588 G4419 G3588 G2411 G2532 G2036 G846 G1487 G3588 G5207 G1510 G3588 G2316 G906 G4771 G1782 G2736 | 1 Corinthians\|4\|9 |
| 3 | Ephesians 5:1 | same-chapter-verse-other-book | ἥτις ὑμῖν Ὅλως τοῦ ἐν γυναῖκά οὐδὲ ἀκούεται ⸀ἔθνεσιν καὶ ἔχειν πορνεία πατρὸς | G3748 G4771 G3654 G3588 G1722 G1135 G3761 G191 G1484 G2532 G2192 G4202 G3962 | Γίνεσθε οὖν μιμηταὶ τοῦ θεοῦ ὡς τέκνα ἀγαπητὰ | G1096 G3767 G3402 G3588 G2316 G5613 G5043 G27 | 1 Corinthians\|5\|1 |
| 4 | Jude 1:14 | same-chapter-verse-other-book | Κρίσπον ⸀εὐχαριστῶ ἐβάπτισα καὶ ὅτι Γάϊον οὐδένα ὑμῶν μὴ εἰ | G2921 G2168 G907 G2532 G3754 G1050 G3762 G4771 G3361 G1487 | προεφήτευσεν δὲ καὶ τούτοις ἕβδομος ἀπὸ Ἀδὰμ Ἑνὼχ λέγων ἰδοὺ ἦλθεν κύριος ἐν ἁγίαις μυριάσιν αὐτοῦ | G4395 G1161 G2532 G3778 G1442 G575 G76 G1802 G3004 G2400 G2064 G2962 G1722 G40 G3461 G846 | 1 Corinthians\|1\|14 |
| 5 | John 8:10 | same-chapter-verse-other-book | τὰ ἀσθενοῦς ἔχοντα ὄντος ἐν εἰς ἐὰν οὐχὶ ἐσθίειν σὲ αὐτοῦ γνῶσιν οἰκοδομηθήσεται γάρ ἴδῃ συνείδησις εἰδωλείῳ κατακείμενον | G3588 G772 G2192 G1510 G1722 G1519 G1437 G3780 G2068 G4771 G846 G1108 G3618 G1063 G1492 G4893 G1493 G2621 | ἀνακύψας δὲ ὁ Ἰησοῦς καὶ μηδένα θεασάμενος πλὴν τὴς γυναικός εἶπεν αὐτῇ ἡ γυνή ποῦ εἰσιν ἐκεῖνοι οἱ κατήγοροί σου οὐδείς σε κατέκρινεν; | G352 G1161 G3588 G2424 G2532 G3367 G2300 G4133 G3588 G1135 G2036 G846 G3588 G1135 G4226 G1510 G1565 G3588 G2725 G4771 G3762 G4771 G2632 | 1 Corinthians\|8\|10 |
| 6 | Acts 7:1 | same-chapter-verse-other-book | μὴ ἅπτεσθαι Περὶ ἀνθρώπῳ ὧν καλὸν γυναικὸς ⸀ἐγράψατε δὲ | G3361 G681 G4012 G444 G3739 G2570 G1135 G1125 G1161 | Εἶπεν δὲ ὁ ἀρχιερεύς εἰ ἄρα ταῦτα οὕτως ἔχει; | G2036 G1161 G3588 G749 G1487 G686 G3778 G3779 G2192 | 1 Corinthians\|7\|1 |
| 7 | Romans 2:9 | same-chapter-verse-other-book | καθὼς ὀφθαλμὸς ἀνθρώπου οὐκ οὖς ἡτοίμασεν καὶ ⸀ὅσα τοῖς γέγραπται ἐπὶ ἀγαπῶσιν εἶδεν ἀνέβη ἀλλὰ ἤκουσεν θεὸς Ἃ καρδίαν αὐτόν | G2531 G3788 G444 G3756 G3775 G2090 G2532 — G3588 G1125 G1909 G25 G1492 G305 G235 G191 G2316 G3739 G2588 G846 | θλῖψις καὶ στενοχωρία ἐπὶ πᾶσαν ψυχὴν ἀνθρώπου τοῦ κατεργαζομένου τὸ κακόν Ἰουδαίου τε πρῶτον καὶ Ἕλληνος | G2347 G2532 G4730 G1909 G3956 G5590 G444 G3588 G2716 G3588 G2556 G2453 G5037 G4413 G2532 G1672 | 1 Corinthians\|2\|9 |
| 8 | Matthew 26:15 | same-chapter-verse-other-book | διώκεις Ἐγώ εἶπεν εἰμι Ἰησοῦς ⸀κύριος ὃν ὁ σὺ δὲ | G1377 G1473 G2036 G1510 G2424 G2962 G3739 G3588 G4771 G1161 | εἶπεν τί θέλετέ μοι δοῦναι κἀγὼ ὑμῖν παραδώσω αὐτόν;¶ Οἱ δὲ ἔστησαν αὐτῷ τριάκοντα ἀργύρια | G2036 G5101 G2309 G3165 G1325 G2532 G4771 G3860 G846 G3588 G1161 G2476 G846 G5144 G694 | Acts\|26\|15 |
| 9 | Mark 12:31 | same-chapter-verse-other-book | καὶ χαρίσματα καθ’ ἔτι δὲ ὑμῖν ζηλοῦτε ὁδὸν ⸀μείζονα τὰ ὑπερβολὴν | G2532 G5486 G2596 G2089 G1161 G4771 G2206 G3598 G3173 G3588 G5236 | καὶ δευτέρα ὁμοία αὕτη ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν μείζων τούτων ἄλλη ἐντολὴ οὐκ ἔστιν | G2532 G1208 G3664 G3778 G25 G3588 G4139 G4771 G5613 G4771 G3173 G3778 G243 G1785 G3756 G1510 | 1 Corinthians\|12\|31 |
| 10 | Luke 7:4 | same-chapter-verse-other-book | ἡ ὁμοίως ἀλλὰ σώματος ἐξουσιάζει γυνή δὲ οὐκ ἰδίου ἀνὴρ καὶ | G3588 G3668 — G4983 G1850 G1135 G1161 G3756 G2398 G435 G2532 | οἱ δὲ παραγενόμενοι πρὸς τὸν Ἰησοῦν παρεκάλουν αὐτὸν σπουδαίως λέγοντες ὅτι ἄξιός ἐστιν ᾧ παρέξῃ τοῦτο | G3588 G1161 G3854 G4314 G3588 G2424 G3870 G846 G4709 G3004 G3754 G514 G1510 G3739 G3930 G3778 | 1 Corinthians\|7\|4 |
| 11 | Ephesians 3:11 | same-chapter-verse-other-book | δύναται κείμενον τὸν γὰρ οὐδεὶς θεμέλιον Ἰησοῦς ἐστιν ἄλλον παρὰ ὅς Χριστός | G1410 G2749 G3588 G1063 G3762 G2310 G2424 G1510 G243 G3844 G3739 G5547 | κατὰ πρόθεσιν τῶν αἰώνων ἣν ἐποίησεν ἐν τῷ Χριστῷ Ἰησοῦ τῷ κυρίῳ ἡμῶν | G2596 G4286 G3588 G165 G3739 G4160 G1722 G3588 G5547 G2424 G3588 G2962 G3165 | 1 Corinthians\|3\|11 |
| 12 | Jude 1:4 | same-chapter-verse-other-book | χάριτι ἐπὶ Ἰησοῦ Εὐχαριστῶ ⸀μου ὑμῖν δοθείσῃ Χριστῷ τῇ πάντοτε θεοῦ περὶ ἐν | G5485 G1909 G2424 G2168 G3165 G4771 G1325 G5547 G3588 G3842 G2316 G4012 G1722 | παρεισέδυσαν γάρ τινες ἄνθρωποι οἱ πάλαι προγεγραμμένοι εἰς τοῦτο τὸ κρίμα ἀσεβεῖς τὴν τοῦ θεοῦ ἡμῶν χάριτα μετατιθέντες εἰς ἀσέλγειαν καὶ τὸν μόνον δεσπότην θεόν καὶ κύριον ἡμῶν Ἰησοῦν Χριστὸν ἀρνούμενοι.¶ | G3921 G1063 G5100 G444 G3588 G3819 G4270 G1519 G3778 G3588 G2917 G765 G3588 G3588 G2316 G3165 G5485 G3346 G1519 G766 G2532 G3588 G3441 G1203 G2316 G2532 G2962 G3165 G2424 G5547 G720 | 1 Corinthians\|1\|4 |
| 13 | John 8:1 | same-chapter-verse-other-book | γνῶσιν ὅτι οἰκοδομεῖ ἔχομεν φυσιοῖ Περὶ γνῶσις δὲ ἡ ἀγάπη πάντες | G1108 G3754 G3618 G2192 G5448 G4012 G1108 G1161 G3588 G26 G3956 | Ἰησοῦς δὲ ἐπορεύθη εἰς τὸ ὄρος τῶν ἐλαιῶν | G2424 G1161 G4198 G1519 G3588 G3735 G3588 G1638 | 1 Corinthians\|8\|1 |
| 14 | Mark 12:12 | same-chapter-verse-other-book | καὶ γὰρ δὲ οὕτως μέλη ὁ ἕν Χριστός πολλὰ Καθάπερ πάντα σῶμα ἐστιν ἔχει⸃ | G2532 G1063 G1161 G3779 G3196 G3588 G1520 G5547 G4183 G2509 G3956 G4983 G1510 G2192 | καὶ ἐζήτουν αὐτὸν κρατῆσαι καὶ ἐφοβήθησαν τὸν ὄχλον ἔγνωσαν γὰρ ὅτι πρὸς αὐτοὺς τὴν παραβολὴν εἶπεν καὶ ἀφέντες αὐτὸν ἀπῆλθον.¶ | G2532 G2212 G846 G2902 G2532 G5399 G3588 G3793 G1097 G1063 G3754 G4314 G846 G3588 G3850 G2036 G2532 G863 G846 G565 | 1 Corinthians\|12\|12 |
| 15 | Luke 4:12 | same-chapter-verse-other-book | καὶ ἐργαζόμενοι διωκόμενοι ἰδίαις χερσίν εὐλογοῦμεν ταῖς κοπιῶμεν λοιδορούμενοι | G2532 G2038 G1377 G2398 G5495 G2127 G3588 G2872 G3058 | Καὶ ἀποκριθεὶς εἶπεν αὐτῷ ὁ Ἰησοῦς ὅτι εἴρηται οὐκ ἐκπειράσεις κύριον τὸν θεόν σου | G2532 G611 G2036 G846 G3588 G2424 G3754 G2046 G3756 G1598 G2962 G3588 G2316 G4771 | 1 Corinthians\|4\|12 |
| 16 | Ephesians 1:13 | same-chapter-verse-other-book | μεμέρισται ὄνομα μὴ ἢ τὸ Παύλου Χριστός ἐβαπτίσθητε ὑπὲρ ὑμῶν εἰς | G3307 G3686 G3361 G2228 G3588 G3972 G5547 G907 G5228 G4771 G1519 | ἐν ᾧ καὶ ὑμεῖς ἀκούσαντες τὸν λόγον τῆς ἀληθείας τὸ εὐαγγέλιον τῆς σωτηρίας ὑμῶν ἐν ᾧ καὶ πιστεύσαντες ἐσφραγίσθητε τῷ πνεύματι τῆς ἐπαγγελίας τῷ ἁγίῳ | G1722 G3739 G2532 G4771 G191 G3588 G3056 G3588 G225 G3588 G2098 G3588 G4991 G4771 G1722 G3739 G2532 G4100 G4972 G3588 G4151 G3588 G1860 G3588 G40 | 1 Corinthians\|1\|13 |
| 17 | Jude 1:16 | same-chapter-verse-other-book | εἴ δὲ οἶκον ἄλλον καὶ ἐβάπτισα τὸν Στεφανᾶ οὐκ λοιπὸν | G1487 G1161 G3624 G243 G2532 G907 G3588 G4734 G3756 G3063 | οὗτοί εἰσιν γογγυσταὶ μεμψίμοιροι κατὰ τὰς ἐπιθυμίας ἑαυτῶν πορευόμενοι καὶ τὸ στόμα αὐτῶν λαλεῖ ὑπέρογκα θαυμάζοντες πρόσωπα ὠφελείας χάριν.¶ | G3778 G1510 G1113 G3202 G2596 G3588 G1939 G1438 G4198 G2532 G3588 G4750 G846 G2980 G5246 G2296 G4383 G5622 G5484 | 1 Corinthians\|1\|16 |
| 18 | John 8:3 | same-chapter-verse-other-book | οὗτος ἔγνωσται αὐτοῦ δέ θεόν ὑπ’ ἀγαπᾷ τὸν εἰ | G3778 G1097 G846 G1161 G2316 G5259 G25 G3588 G1487 | ἄγουσιν δὲ οἱ γραμματεῖς καὶ οἱ Φαρισαῖοι πρὸς αὐτὸν γυναῖκα ἐν μοιχείᾳ κατειλημμένην καὶ στήσαντες αὐτὴν ἐν μέσῳ | G71 G1161 G3588 G1122 G2532 G3588 G5330 G4314 G846 G1135 G1722 G3430 G2638 G2532 G2476 G846 G1722 G3319 | 1 Corinthians\|8\|3 |
| 19 | Luke 16:13 | other-book | ἢ δύνασθε οὐ ἑνὸς δουλεύειν οἰκέτης καὶ καταφρονήσει οὐδεὶς μισήσει γὰρ ἀνθέξεται τοῦ κυρίοις ἀγαπήσει θεῷ δυσὶ ἑτέρου | G2228 G1410 G3756 G1520 G1398 — G2532 G2706 G3762 G3404 G1063 G472 G3588 G2962 G25 G2316 G1417 G2087 | Οὐδεὶς οἰκέτης δύναται δυσὶν κυρίοις δουλεύειν ἢ γὰρ τὸν ἕνα μισήσει καὶ τὸν ἕτερον ἀγαπήσει ἢ ἑνὸς ἀνθέξεται καὶ τοῦ ἑτέρου καταφρονήσει οὐ δύνασθε θεῷ δουλεύειν καὶ μαμωνᾷ.¶ | G3762 G3610 G1410 G1417 G2962 G1398 G2228 G1063 G3588 G1520 G3404 G2532 G3588 G2087 G25 G2228 G1520 G472 G2532 G3588 G2087 G2706 G3756 G1410 G2316 G1398 G2532 G3126 | Matthew\|6\|24 |
| 20 | Matthew 14:34 | other-book | ⸂ἐπὶ εἰς⸃ Γεννησαρέτ διαπεράσαντες ἦλθον τὴν γῆν Καὶ | G1909 G1519 G1082 G1276 G2064 G3588 G1093 G2532 | καὶ διαπεράσαντες ἦλθον εἰς τὴν γῆν εἰς Γεννησαρέτ | G2532 G1276 G2064 G1519 G3588 G1093 G1519 G1082 | Mark\|6\|53 |
| 21 | Ephesians 2:2 | other-book | αἰῶνος | G165 | ἐν αἷς ποτε περιεπατήσατε κατὰ τὸν αἰῶνα τοῦ κόσμου τούτου κατὰ τὸν ἄρχοντα τῆς ἐξουσίας τοῦ ἀέρος τοῦ πνεύματος τοῦ νῦν ἐνεργοῦντος ἐν τοῖς υἱοῖς τῆς ἀπειθείας | G1722 G3739 G4218 G4043 G2596 G3588 G165 G3588 G2889 G3778 G2596 G3588 G758 G3588 G1849 G3588 G109 G3588 G4151 G3588 G3568 G1754 G1722 G3588 G5207 G3588 G543 | Hebrews\|6\|5 |
| 22 | Luke 1:3 | other-book | ὑμῖν Χριστοῦ κυρίου καὶ θεοῦ εἰρήνη πατρὸς χάρις Ἰησοῦ ἀπὸ ἡμῶν | G4771 G5547 G2962 G2532 G2316 G1515 G3962 G5485 G2424 G575 G3165 | ἔδοξεν κἀμοὶ παρηκολουθηκότι ἄνωθεν πᾶσιν ἀκριβῶς καθεξῆς σοι γράψαι κράτιστε Θεόφιλε | G1380 G2532 G3877 G509 G3956 G199 G2517 G4771 G1125 G2903 G2321 | Ephesians\|1\|2 |
| 23 | Jude 1:3 | other-book | ὑμῖν Χριστοῦ κυρίου καὶ θεοῦ εἰρήνη πατρὸς χάρις Ἰησοῦ ἀπὸ ἡμῶν | G4771 G5547 G2962 G2532 G2316 G1515 G3962 G5485 G2424 G575 G3165 | Ἀγαπητοί πᾶσαν σπουδὴν ποιούμενος γράφειν ὑμῖν περὶ τῆς κοινῆς ἡμῶν σωτηρίας ἀνάγκην ἔσχον γράψαι ὑμῖν παρακαλῶν ἐπαγωνίζεσθαι τῇ ἅπαξ παραδοθείσῃ τοῖς ἁγίοις πίστει | G27 G3956 G4710 G4160 G1125 G4771 G4012 G3588 G2839 G3165 G4991 G318 G2192 G1125 G4771 G3870 G1864 G3588 G530 G3860 G3588 G40 G4102 | Ephesians\|1\|2 |
| 24 | Matthew 20:26 | other-book | ἔσται γενέσθαι ἐν οὐχ ὑμῶν οὕτως μέγας ὃς ἀλλ’ διάκονος ⸀ἂν θέλῃ | G1510 G1096 G1722 G3756 G4771 G3779 G3173 G3739 G235 G1249 G302 G2309 | οὐχ οὕτως δέ ἔσται ἐν ὑμῖν ἀλλ᾽ ὃς ἐὰν θέλῃ ἐν ὑμῖν μέγας γενέσθαι ἔσται ὑμῶν διάκονος | G3756 G3779 G1161 G1510 G1722 G4771 G235 G3739 G1437 G2309 G1722 G4771 G3173 G1096 G1510 G4771 G1249 | Mark\|10\|43 |
| 25 | Ephesians 1:17 | other-book | ἐπίγνωσιν | G1922 | ἵνα ὁ θεὸς τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ ὁ πατὴρ τῆς δόξης δώῃ ὑμῖν πνεῦμα σοφίας καὶ ἀποκαλύψεως ἐν ἐπιγνώσει αὐτοῦ | G2443 G3588 G2316 G3588 G2962 G3165 G2424 G5547 G3588 G3962 G3588 G1391 G1325 G4771 G4151 G4678 G2532 G602 G1722 G1922 G846 | 2 Timothy\|3\|7 |
| 26 | Philippians 1:16 | raw-unmapped-coordinate | μὲν ἐξ ὅτι ἀπολογίαν ⸂ἀγάπης εὐαγγελίου εἰς κεῖμαι⸃ τοῦ | G3303 G1537 G3754 G627 G26 G2098 G1519 G2749 G3588 | οἱ δὲ ἐξ ἐριθείας τὸν Χριστὸν καταγγέλλουσιν οὐχ ἁγνῶς οἰόμενοι θλῖψιν ἐγείρειν τοῖς δεσμοῖς μου | G3588 G1161 G1537 G2052 G3588 G5547 G2605 G3756 G55 G3633 G2347 G1453 G3588 G1199 G3165 | Philippians\|1\|16 |
| 27 | 2 Corinthians 13:13 | raw-unmapped-coordinate | ἀγάπη πάντων κυρίου κοινωνία καὶ πνεύματος Ἰησοῦ τοῦ Χριστοῦ θεοῦ ἁγίου μετὰ ⸀ὑμῶν χάρις | G26 G3956 G2962 G2842 G2532 G4151 G2424 G3588 G5547 G2316 G40 G3326 G4771 G5485 | Ἀσπάσασθε ἀλλήλους ἐν ἁγίῳ φιλήματι Ἀσπάζονται ὑμᾶς οἱ ἅγιοι πάντες.¶ | G782 G240 G1722 G40 G5370 G782 G4771 G3588 G40 G3956 | 2 Corinthians\|13\|13 |
| 28 | Philippians 1:17 | raw-unmapped-coordinate | δὲ ἐξ δεσμοῖς καταγγέλλουσιν ⸂ἐριθείας μου⸃ ἁγνῶς Χριστὸν θλῖψιν οὐχ τοῖς ἐγείρειν | G1161 G1537 G1199 G2605 G2052 G3165 G55 G5547 G2347 G3756 G3588 G1453 | οἱ μὲν ἐξ ἀγάπης εἰδότες ὅτι εἰς ἀπολογίαν τοῦ εὐαγγελίου κεῖμαι | G3588 G3303 G1537 G26 G1492 G3754 G1519 G627 G3588 G2098 G2749 | Philippians\|1\|17 |
| 29 | Ephesians 1:3 | same-chapter-other-verse | ὑμῖν Χριστοῦ κυρίου καὶ θεοῦ εἰρήνη πατρὸς χάρις Ἰησοῦ ἀπὸ ἡμῶν | G4771 G5547 G2962 G2532 G2316 G1515 G3962 G5485 G2424 G575 G3165 | Εὐλογητὸς ὁ θεὸς καὶ πατὴρ τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ ὁ εὐλογήσας ἡμᾶς ἐν πάσῃ εὐλογίᾳ πνευματικῇ ἐν τοῖς ἐπουρανίοις ἐν Χριστῷ | G2128 G3588 G2316 G2532 G3962 G3588 G2962 G3165 G2424 G5547 G3588 G2127 G3165 G1722 G3956 G2129 G4152 G1722 G3588 G2032 G1722 G5547 | Ephesians\|1\|2 |
| 30 | Matthew 13:40 | mapped-own-verse | ⸀καίεται ἔσται ὥσπερ ἐν οὖν συλλέγεται συντελείᾳ τοῦ ζιζάνια ⸀αἰῶνος καὶ πυρὶ οὕτως | — G1510 G5618 G1722 G3767 G4816 G4930 G3588 G2215 G165 G2532 G4442 G3779 | ὥσπερ οὖν συλλέγεται τὰ ζιζάνια καὶ πυρὶ κατακαίεται οὕτως ἔσται ἐν τῇ συντελείᾳ τοῦ αἰῶνος τούτου | G5618 G3767 G4816 G3588 G2215 G2532 G4442 G2618 G3779 G1510 G1722 G3588 G4930 G3588 G165 G3778 | Matthew\|13\|40 |
| 31 | 1 Corinthians 7:10 | mapped-own-verse | ἐγὼ γυναῖκα δὲ ἀνδρὸς ἀλλὰ παραγγέλλω χωρισθῆναι— ὁ ἀπὸ κύριος οὐκ γεγαμηκόσιν μὴ | G1473 G1135 G1161 G435 — G3853 G5563 G3588 G575 G2962 G3756 G1060 G3361 | Τοῖς δὲ γεγαμηκόσιν παραγγέλλω οὐκ ἐγὼ ἀλλ᾽ ὁ κύριος γυναῖκα ἀπὸ ἀνδρὸς μὴ χωρισθῆναι | G3588 G1161 G1060 G3853 G3756 G1473 G235 G3588 G2962 G1135 G575 G435 G3361 G5563 | 1 Corinthians\|7\|10 |
| 32 | Luke 23:2 | mapped-own-verse | ἤρξαντο δὲ κατηγορεῖν αὐτοῦ λέγοντα Τοῦτον εὕραμεν διαστρέφοντα τὸ ἔθνος ⸀ἡμῶν ⸀καὶ κωλύοντα ⸂φόρους Καίσαρι⸃ διδόναι ⸀αὑτὸν χριστὸν βασιλέα εἶναι | G757 G1161 G2723 G846 G3004 G3778 G2147 G1294 G3588 G1484 G3165 G2532 G2967 G5411 G2541 G1325 — G5547 G935 G1511 | Ἤρξαντο δὲ κατηγορεῖν αὐτοῦ λέγοντες τοῦτον εὕραμεν διαστρέφοντα τὸ ἔθνος ἡμῶν καὶ κωλύοντα φόρους Καίσαρι διδόναι καὶ λέγοντα ἑαυτὸν χριστὸν βασιλέα εἶναι.¶ | G757 G1161 G2723 G846 G3004 G3778 G2147 G1294 G3588 G1484 G3165 G2532 G2967 G5411 G2541 G1325 G2532 G3004 G1438 G5547 G935 G1511 | Luke\|23\|2 |
| 33 | Acts 20:5 | mapped-own-verse | ⸀δὲ ἡμᾶς ⸀προσελθόντες ἔμενον οὗτοι ἐν | G1161 G3165 — G3306 G3778 G1722 | οὗτοι δὲ προελθόντες ἔμενον ἡμᾶς ἐν Τρῳάδι | G3778 G1161 G4281 G3306 G3165 G1722 G5174 | Acts\|20\|5 |
| 34 | 1 John 4:8 | mapped-own-verse | ἀγάπη μὴ ἐστίν ἀγαπῶν οὐκ ἔγνω ἀγάπη θεὸς ὅτι ὁ | G26 G3361 G1510 G25 G3756 G1097 — G2316 G3754 G3588 | ὁ μὴ ἀγαπῶν οὐκ ἔγνω τὸν θεόν ὅτι ὁ θεὸς ἀγάπη ἐστίν | G3588 G3361 G25 G3756 G1097 G3588 G2316 G3754 G3588 G2316 G26 G1510 | 1 John\|4\|8 |

## Files

- `docs/audits/2026-11-16-greek-foreign-tokens-diagnosis.json` — full 916-row
  diagnosis: stored text, own oracle, best foreign match, relation, token deltas.
- `docs/audits/2026-11-16-greek-foreign-source-backup.json` — exact pre-repair
  snapshot and per-row other-column hash.
- `scripts/diagnose-greek-foreign-tokens.ts` — read-only classifier.
- `scripts/repair-greek-foreign-source.ts` — snapshot/stage/verify driver.
