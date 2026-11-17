# `aiv-15`: two regressions fixed, a quote policy that stops over-stating, and the residue

- **Scope:** `VERIFIER_VERSION` (was `aiv-14`), `lib/verification/**`, the six
  new `lexicon_form_filings` rows, and the 9,741 stale reports rewritten under
  the new stamp.
- **Mechanism:** `scripts/aiv-12-regrade.ts` through `origin: 'cache-recheck'`
  and `public.regrade_cached_translation`. No model call, no prose rewrite.
- **Spend:** $0. 0 model requests attempted; the script's fetch rail (which
  throws on any model host) was active for every run.
- **Result:** both citation-binder regressions are `verified` again;
  **83** over-stated contradictions become `partially_verified`, **7** rows
  reach `verified`, **0** rows lose a badge, **0** fresh contradictions.

Record: `docs/audits/2026-11-17-aiv-15-regrade.json`.

## 0. The answers first

**Did both regressions get fixed?** Yes, on evidence and not by reverting A4.

| Reference | Before | After | Evidence the verifier now reads |
| --- | --- | --- | --- |
| Matthew 11:30 | partially_verified | **verified** | `φορτία βαρέα` occurs verbatim at **Matthew 23:4**, a citation printed in the same word study: *"quotation occurs verbatim at Matthew 23:4, a citation printed with it; the words are where the prose puts them"* |
| Romans 3:22 | partially_verified | **verified** | `δικαιοσύνη θεοῦ` occurs verbatim at **Romans 3:21**, i.e. inside the cited range **3:21–26**: *"quotation occurs verbatim at Romans 3:21, inside the cited range Romans 3:21–26; the range is the citation"* |

**Does Ephesians 3:20 still fail?** Yes. `ἐκ` is not in the elidable set and is
not allowed by the order rule; the invariant is asserted directly
(`tests/verification/aiv-14-frames.test.ts:593`, Job 2):

```ts
expect(elisionOnlyGaps(['εκ'], 'greek')).toBe(false)
expect(reorderedOverElisions(['υπερ', 'παντα', 'εκ', 'ποιησαι'], ephesians, 'greek')).toBeNull()
```

The row's grade is unchanged (`partially_verified` → `partially_verified`) and
its `quote-occurrence` claim for that enumeration is still `unresolved`, so the
verse still does not pass. The other four non-negotiables (ἀγαπάω/ἀγάπῃ,
λέγω/λόγος, τελώνης/τελώνιον, τίθειται/τέθειται) still contradict; they are
asserted in the same file and the whole suite is green.

## 1. Job 1 — a citation is honoured on the evidence

**What was wrong.** The A4 rule (`aiv-13`) is a *binding* rule: it decides which
verse a quotation belongs to, and it deliberately refuses to let a following
cross-reference drag a study-verse quotation onto a neighbouring verse. That
decision was also being used as the *evidence* decision, and the verifier only
ever asked the bound verse. So a quotation that the prose explicitly attributes
to a citation — "the 'heavy burdens' (φορτία βαρέα) the Pharisees lay on others
**(Matthew 23:4)**", "In **Romans 3:21–26**, Paul presents δικαιοσύνη θεοῦ" —
was searched in the study verse, not found, and reported as "possibly belonging
to an uncited passage" about a verse the prose had named.

**The fix.** Binding is untouched; evidence is asked separately.

- `lib/verification/extract.ts:645` carries the *other* citations printed beside
  a quotation (`candidateRefs`, deduplicated, capped at 8) and the last verse of
  a cited range (`endVerse`) onto the `QuoteClaim`. Both are new optional fields
  in `lib/verification/types.ts:98`.
- `lib/verification/verify.ts:723` (`citationEvidence`) searches the rest of a
  cited range first, then every candidate citation (and its range, if it has
  one), for the same contiguous match the bound verse got.
- `lib/verification/verify.ts:871` consults it only when the bound verse did not
  produce a contiguous match, and returns `supported` with the citation in the
  evidence line. A quotation that occurs nowhere it was cited falls through to
  the old path and is still contradicted or unresolved.

**Row effect:** 7 rows reach `verified`, every one of them with the citation
printed in the prose and the quoted span verbatim in it:

| Reference | Citation honoured | Claim |
| --- | --- | --- |
| Matthew 11:30 | Matthew 23:4 (printed citation) | φορτία βαρέα |
| Romans 3:22 | Romans 3:21 (inside 3:21–26) | δικαιοσύνη θεοῦ |
| 2 Kings 6:28 | 2 Kings 6:28 (inside 6:25–29) | מַה־לָּךְ |
| Acts 14:10 | Acts 14:10 (inside 14:9–10) | ἥλατο καὶ περιεπάτει |
| Acts 8:4 | Acts 6:7 (printed citation) | ὁ λόγος |
| John 8:23 | John 8:58 (printed citation) | ἐγώ εἰμί |
| Revelation 2:12 | Revelation 1:16 (printed citation) | ῥομφαία δίστομος |

No row was bound differently; `stripped`, `blocked` and the prose are unchanged.

## 2. Job 2 — a particle elided or an order normalised is not a contradiction

**What was wrong.** The quote policy had two narrow escapes for this phenomenon
— `isCompressedReference` for spans of three tokens or fewer, and an explicit
ellipsis marker — and nothing general. A six-word quotation that prints the
verse's own words while leaving out one postpositive particle was literal
"contradicted" and **stripped**, which is the harshest verdict the ledger has,
for a quotation that is substantially right.

**The fix — a named check with a closed boundary** (`lib/verification/quote.ts`
and `lib/verification/verify.ts:773`, `elisionVerdict`):

- `ELIDABLE_GREEK` (`quote.ts:398`) is the boundary, and it is a closed list:
  postpositives (`δέ`, `γάρ`, `οὖν`, `τε`, `μέν`, `γε`, `δή`, `ἄρα`, `καί`),
  the copulas, the articles, and the pronouns (including possessive and
  reflexive forms). Nothing else.
- `elisionOnlyGaps` (`quote.ts:495`) accepts a `dropped` analysis only when
  *every* skipped verse word is in that set. One content word — Matthew 8:17's
  `ἔτι`, Revelation 15:1's `ἐν τῷ οὐρανῷ` — fails the test and the contradiction
  stands.
- `reorderedOverElisions` (`quote.ts:513`) accepts a `scrambled` analysis only
  when the quotation's own tokens occur in one verse window with nothing but
  elidable tokens between them (John 8:7's `τὸν λίθον βαλέτω` against the
  verse's `τὸν βαλέτω λίθον`). Greek only: Hebrew word order carries meaning
  this rule cannot see.
- The verdict is `unresolved`, `check: 'weak'`, `action: 'keep'`
  (`verify.ts:1028` occurrences path, `verify.ts:1127` supplied path). It never
  returns `supported` — a normalised order is not evidence, it is the absence of
  a contradiction.

`multisetContainment` was not touched.

**Row effect:** 83 rows move `contradicted` → `partially_verified`, each with
the elided tokens or the intervening token named in the evidence line.

Of the 19 rows `docs/audits/2026-11-17-aiv-14-version-bump.md` adjudicated
`unresolved_is_right`, **14 now grade `partially_verified`** (1 Peter 3:14,
Acts 2:33, Acts 20:10, Acts 27:37, Hebrews 12:2, John 8:7, Luke 21:26, Luke 9:51,
Luke 9:56, Luke 9:58, Matthew 14:3, Matthew 5:35, Matthew 8:20, Revelation 7:17)
and the two regressions from that table are `verified`.

**Five of the 19 stay `contradicted`, deliberately:**

| Reference | Why it is not this rule |
| --- | --- |
| Mark 8:17 | The elided word is `ἔτι` ("not **yet** understand") — an adverb of time, not a particle. Dropping it changes the assertion. |
| Revelation 15:1 | The elided span is `ἐν τῷ οὐρανῷ`, a content prepositional phrase — the same class as Ephesians 3:20's `ἐκ`. |
| 1 Corinthians 6:9 | `εἰδωλολατρία` / `μοιχεία` are concept nouns; the verse writes εἰδωλολάτραι / μοιχοί. That is a different word, not an elision. |
| 1 Peter 1:15 | `καθώς` belongs to the next clause (v16). Not a form of v15. |
| Ephesians 6:20 | `παρρησία` names the concept; the verse has the verb παρρησιάσωμαι. |

The first two are the boundary the mission set (content words stay outside the
elidable set, exactly as `ἐκ` does). The last three are not elision cases at all
— they are lexical-concept glosses, a separate policy question that this pass
does not decide.

## 3. Job 3 — the residue where a code fix is provable

**3a. Ketiv/qere carrier** (`lib/verification/verify.ts:1365`,
`writtenFormCarrier`, called at `verify.ts:1464`). 2 Kings 12:21 prints
`יוֹזָבָד`; the stored text writes `וְ/יוֹזָבָ֣ד`, but the occurrence row
lemmatises the *read* form, the qere `יוֹזָכָר` (H3108). Comparing Strong's and
lemma can only report a mismatch. The written form is now consulted when the
index has entries but the study verse does not carry them, and a token that
*writes* the asserted letters yields `unresolved` (`weak`), never `supported`.
The evidence line says what the index cannot: whether the read lemma is the same
word (a ketiv/qere pair) or a homograph that shares the letters. It fires on 5
rows: 2 Kings 12:21, Job 3:14, Job 28:6, Song Of Songs 4:2 and
Song Of Songs 8:10.

**3b. Short forms** (`lib/verification/quote.ts:310`). `weakSegmentMatch`
returned `null` before it ever tested equality, because the equality test sat
below the "skeleton is under three characters" floor. Exactness is the strongest
identity test, not a weak one, so the equality loop now runs first, for every
length: the whole written word with the morpheme slashes removed, then each
segment. Nahum 2:7's `הֻצַּב` against `הַ/צַּ֖ב` now resolves, as do the short
consonantal skeletons the corpus splits (Psalms 122:3, Psalms 34:5, 2 Kings
25:14, Ezekiel 30:9, Psalms 83:17, Song Of Songs 2:12, Song Of Songs 2:14).
**The floor is not lowered**: the skeleton-containment path still requires three
characters, so stem matching is unchanged.

**3c. Unindexed citation forms.**
`supabase/migrations/20261117235500_lexicon_form_filings_aiv15.sql` files six
audited forms the occurrence index cannot resolve: `הוֹרָה` (H3384), `יֹרוּהוּ`
(H3384), `הַקִּיפוּהָ` (H5362), `מִשְׁבָּרִים` (H4867), `תֻּמִּי` (H8537),
`φοβέομαι` (G5399). A filing is evidence, not an override: `lexicon_forms_for`
unions it with the index, so two answers make the form ambiguous (`unresolved`),
never a pass.

The Psalms 7:8 entry is taken **verbatim from the payload** by the migration
(`regexp_match(insights->>1, '\((ת[^)]*)\)')`) rather than transcribed: the
pointed form is six code points, and the first application of this migration
filed a seven-code-point variant that matched nothing. The live row was
corrected in place; the file now derives what the verifier reads.

**Row effect:** 2 Kings 12:21, 2 Kings 12:2, Psalms 48:12, Psalms 64:4,
Psalms 42:7 and Ephesians 5:33 all move out of `contradicted` on the filing or
the written-form path. Psalms 7:8 moved `contradicted` → `partially_verified`
once the key was right.

**Not fixed, and why:**

- **Luke 2:37** — `ἐλάτρευεν` in the prose against the verse's `λατρεύουσα` is a
  genuine transcription slip. Correctly contradicted; untouched.
- **Psalms 7:8 still carries five `contradicted` transliteration claims**
  (`amim`, `shofetni`, `ketsidqi`, `ukhetummi`, `alai` against the indexed
  `am/ammim`, `saphteni`, `ksidqi`, `uktummi`, `alay`). That is the
  transliteration-scheme question the concurrent transliteration audit owns, not
  a form-index defect; this pass leaves it alone.
- **Ephesians 5:33 stays `contradicted`** on its second insight, which glosses
  the wife's "fear" with the noun **φόβος** where the verse has the verb
  φοβῆται. Different Strong's entry, and the verifier cannot model derivation.
  Its `φοβέομαι` claim (the one the filing fixes) is now `unresolved`.

## 4. `VERIFIER_VERSION`

Was `aiv-14`, now **`aiv-15`** (`lib/verification/index.ts:232`), with the three
changes and their boundaries recorded in the doc comment above the constant.
Grading behaviour changed in three places, so every stored report is stale and
must be restamped; `reportIsCurrent` compares the constant and nothing else.

The read-time consequence is unchanged from `aiv-14`: a stale report falls
through to `verifyAivTranslation` with `origin: 'cache-recheck'`, which reads
`cached_translations` and the occurrence tables through `createSupabaseOracle`
and reaches no provider; `persistVerifiedCache` writes `metadata` only.

## 5. The dry run, then the write

Full-table dry run (`--dry --all`, 9,751 reported rows; 10 Textus-Receptus-only
verses have no critical-text occurrence rows and cannot be computed):

| | before | after |
| --- | ---: | ---: |
| `verified` | 5,257 | 5,264 |
| `partially_verified` | 4,165 | 4,241 |
| `contradicted` | 302 | 219 |
| **degradations** | — | **0** |
| **fresh contradictions** | — | **0** |

The 27 `unverifiable` rows in the dry run are the 17 already-unverified rows
plus the 10 unservable ones; none of them is computable, so the after-state is
17 computable plus those 10 still stamped `aiv-14`.

Transitions: `contradicted → partially_verified` 83,
`partially_verified → verified` 7, everything else unchanged.

The write ran over the 9,741 computable ids (`--ids-file`), so the 10 unservable
rows are not restamped — they remain `aiv-14`, are `unservable: true`, and are
never served, exactly as the `aiv-14` pass left them.

| | before | after |
| --- | ---: | ---: |
| rows | 31,429 | 31,429 |
| `verified` | 5,257 | 5,264 |
| `partially_verified` | 4,165 | 4,241 |
| `contradicted` | 302 | 219 |
| `unverified` | 17 | 17 |
| reports written | — | 9,741 |
| prose digest | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` |
| metadata digest | `6b3ae6c6e139a3df6be9bc2af6bb13f901ad40e7449fd3c043a5ecf0e7616ef6` | `68685ff98f4450b8b74befe1cf8ad83d07e6dad199de02bfbf3cb3c07631449a` |
| prose moved | — | **0** |
| metadata moved outside the written set | — | **0** |
| metadata keys other than `verification` moved on a written row | — | **0** |
| `needsRegeneration` cleared | — | **0** |
| rows created / deleted | — | 0 / 0 |
| model requests attempted | — | **0** |

`6b3ae6c6…` is the `aiv-14` pass's *after* digest, so no other writer moved
metadata between the two passes. The rows were stamped between 12:51:04Z and
12:54:40Z.

### Provenance

- every written report is `origin: 'cache-recheck'`;
- no `sourceTextHash` was added or replaced (the write merges
  `metadata || {verification}`, and the read-back key check found 0 other keys
  moved);
- no `promptVersion` was rewritten;
- no English was regenerated — the prose digest is identical;
- 0 model requests were attempted in either run.

The record's per-row lists are stored as counts plus SHA-256 over sorted ids
(`81e15326…505` for both the changed set and the written set, which are the same
9,741 rows) so the file stays small.

## 6. Verification

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **197 files / 2,864 tests passed**. The stated baseline was
  197 / 2,855; the delta is the new `aiv-15` cases in
  `tests/verification/aiv-14-frames.test.ts` (Job 1 at :471, Job 2 at :548,
  Job 3 at :616).
- `npm run build` — passed.
- Negative invariants: Ephesians 3:20's `ἐκ` (unit + row), ἀγαπάω/ἀγάπῃ,
  λέγω/λόγος, τελώνης/τελώνιον, τίθειται/τέθειται, Revelation 15:1's
  `ἐν τῷ οὐρανῷ`, Matthew 8:17's `ἔτι` — all still contradicted.

## 7. Deployment and the live spot check

Commit `a224291` built as production deployment
`dpl_J36M74kuEMNHjNY2YsEmLYZhQbh8` (READY, aliased to `www.veritasapp.au`).
`POST https://www.veritasapp.au/api/translation/ai` with
`{"passage": "<reference>", "sourceLanguage": "hebrew"|"greek",
"translationStyle": "theological", "mode": "auto"}`:

| reference | HTTP | `cached` | `verification.grade` | served English (identical to the stored column) |
| --- | --- | --- | --- | --- |
| Genesis 1:1 | 200 | true | partially_verified | In the beginning, God created the heavens and the earth—the LORD God. |
| Psalms 23:1 | 200 | true | partially_verified | A psalm of David. The LORD is my shepherd; I shall not lack. |
| John 1:1 | 200 | true | verified | In the beginning was the Word, and the Word was with God, and the Word was God. |

All three rows are stamped `aiv-15`; the served English is byte-identical to
`cached_translations.translation` for each, so the regrade wrote no prose.

## 8. What was deliberately not done

- **A4 was not reverted and no identity was loosened.** The binder still refuses
  to move a quotation onto a following citation; the verifier now asks the cited
  text for evidence instead. `multisetContainment`, `formsMatch` and the
  consonantal skeleton floor are untouched.
- **`Luke 2:37` was not "fixed"** — it is a transcription slip in the prose.
- **The three concept-gloss rows were not re-graded** (1 Corinthians 6:9,
  1 Peter 1:15, Ephesians 6:20). Whether naming a concept in the abstract is a
  `contradicted` claim is a policy question of its own; this pass changes quote
  handling, not lexical-concept handling.
- **Transliteration-scheme contradictions were not touched** (including the five
  that keep Psalms 7:8 `partially_verified`).
- **The 10 unservable rows were not restamped.** They cannot be computed and are
  never served.
- **No prose column was written and no report was regenerated.**
