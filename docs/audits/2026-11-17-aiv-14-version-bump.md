# `aiv-14`: the version bump, and the 22 rows that lose a badge

- **Scope:** `VERIFIER_VERSION` (was `aiv-12`), the 22 stored reports the
  full-table dry run of 2026-11-17 named as degradation candidates, and the
  9,741 stale reports written with them.
- **Mechanism:** `scripts/aiv-12-regrade.ts` through `origin: 'cache-recheck'`
  and `public.regrade_cached_translation`. No model call, no prose rewrite.
- **Spend:** $0. 0 model requests attempted; the script's fetch rail (which
  throws on any model host) was active for every run.
- **Result:** 9,741 reports rewritten; the 22 downgrades are **written**, not
  left hanging. **Two of them are regressions in tonight's citation binder**;
  the other 20 are honest `unresolved` grades that the current quote rule
  over-states as `contradicted`.

Record: `docs/audits/2026-11-17-aiv-14-regrade.json`.

## 0. The two regressions, first

The earlier stop finding said the 22 "reproduce identically on the pre-fix
verifier (`f4d00af`)". That check used the wrong commit: `f4d00af` is a
**child** of the fix (it only touches `components/navigation.tsx`, the
lexicon-browser copy and locales), so it carries `4661b83`'s verifier. At the
true pre-fix verifier — `7cead1a`, the parent of `4661b83` — **all 22 rows keep
their stored grade** (19 partial, 3 verified; re-run in a detached worktree,
0 model requests). The 22 are therefore **caused by `4661b83`**, not by an
"earlier code state".

The cause is A4, the citation-binding change, and it is an improvement in 20 of
the 22: a quotation the prose asserts of the study verse ("The phrase … is a
Semitic-influenced construction … likely echoing Isaiah 8:12") was previously
bound to the *echoed* OT verse and came back `unresolved` only because the
oracle holds no Greek text for Isaiah. Binding it to the study verse — where
the words actually are — is right. The stop finding's old `partial` was an
accident of that wrong binding.

Two rows are genuinely wrong under the new binder:

| Reference | Why it is a regression |
| --- | --- |
| **Matthew 11:30** | The word study says: "Contrasts with the 'heavy burdens' (φορτία βαρέα) the Pharisees lay on others **(Matthew 23:4)**". The phrase is verbatim in Matthew 23:4 and is absent from 11:30. `bindCitation` now rejects a following citation unless the gap is punctuation-only, so the quote is rebound to 11:30 and reported `unresolved` ("it may belong to an uncited passage") — a false statement about an explicitly cited verse. Pre-fix this was correctly `supported` at Matthew 23:4. |
| **Romans 3:22** | The insight says "The phrase 'righteousness of God' (δικαιοσύνη θεοῦ) … In **Romans 3:21–26**, Paul presents…". The citation range follows the quote, is rejected by the same rule, and the claim is rebound to 3:22, where `δὲ` sits between the two words; it becomes a "compressed reference" and `unresolved`. The phrase is verbatim at 3:21 inside the cited range, and pre-fix this was `supported`. `unresolved` is defensible for the study verse alone, so this one is the weaker of the two, but it is the same binder defect. |

No identity was loosened. The negative invariants still fail as required —
`tests/verification/aiv-14-frames.test.ts` rejects ἀγαπάω against ἀγάπῃ,
τίθειται against τέθειται, and `weakSegmentMatch('greek', 'τίθειται',
['τέθειται'])` is null; λέγω/λόγος, τελώνης/τελώνιον and Ephesians 3:20's ἐκ
continue to contradict. Both regressions are binding/grade errors, not identity
errors.

## 1. Verdict on all 22

`partial` means `partially_verified`. Classification follows the mission's
three labels; `unresolved_is_right` means the new *binding* is correct (the
words are the study verse's own) but the contradiction over-states the finding.

| # | Reference | Transition | Classification | Evidence |
| ---: | --- | --- | --- | --- |
| 1 | 1 Corinthians 6:9 | partial → contradicted | unresolved_is_right | `εἰδωλολατρία` / `μοιχεία` are the abstract nouns the prose names ("the pairing … with εἰδωλολατρία and μοιχεία echoes the Decalogue"); the verse writes εἰδωλολάτραι / μοιχοί. A concept, not a written form. |
| 2 | 1 Peter 1:15 | partial → contradicted | unresolved_is_right | `καθώς` is the comparative of the *next* clause (v16's καθὼς γέγραπται); the prose names it as a construction, "preserves the comparative structure (καθὼς… καὶ αὐτοί)". Not a form of v15. |
| 3 | 1 Peter 3:14 | partial → contradicted | unresolved_is_right | "τὸν φόβον αὐτῶν μὴ φοβηθῆτε" vs the verse's τὸν **δὲ** φόβον…; every quoted word is the verse's own, one postpositive particle elided. |
| 4 | Acts 2:33 | partial → contradicted | unresolved_is_right | "τῇ δεξιᾷ τοῦ θεοῦ" vs τῇ δεξιᾷ **οὖν** τοῦ θεοῦ; one postpositive elided. |
| 5 | Acts 20:10 | partial → contradicted | unresolved_is_right | "ἡ ψυχὴ αὐτοῦ ἐν αὐτῷ ἐστιν" vs ἡ **γὰρ** ψυχή…; one postpositive elided. |
| 6 | Acts 27:37 | partial → contradicted | unresolved_is_right | "πᾶσαι αἱ ψυχαί" vs the verse's **αἱ πᾶσαι** ψυχαί; all three words present, article order differs. |
| 7 | Acts 8:4 | verified → partial | unresolved_is_right | `ὁ λόγος` is the nominative headword in a word-study significance ("'the word' (ὁ λόγος) is a technical term"); the verse has τὸν λόγον. The old `supported` was bound to Acts 6:7, not to this row's verse. |
| 8 | Ephesians 6:20 | partial → contradicted | unresolved_is_right | `παρρησία` names the concept; the verse has the verb παρρησιάσωμαι (and the noun is in 6:19). The prose glosses "the boldness (παρρησία)", it does not assert the noun is written here. |
| 9 | Hebrews 12:2 | partial → contradicted | unresolved_is_right | "ἐν δεξιᾷ τοῦ θρόνου τοῦ θεοῦ" vs the verse's …**τε** τοῦ θρόνου…; one particle elided. (The `hupemeinen` transliteration claim was already contradicted pre-fix, so only the new quote contradiction changes the grade.) |
| 10 | John 8:7 | partial → contradicted | unresolved_is_right | "πρῶτος ἐπ' αὐτὴν τὸν λίθον βαλέτω" vs the verse's τὸν **βαλέτω λίθον**; the words are the verse's own, the model normalised its hyperbaton. |
| 11 | Luke 21:26 | partial → contradicted | unresolved_is_right | "αἱ δυνάμεις τῶν οὐρανῶν σαλευθήσονται" vs αἱ **γὰρ** δυνάμεις…; one postpositive elided. |
| 12 | Luke 9:51 | partial → contradicted | unresolved_is_right | "ἐστήρισεν τὸ πρόσωπον" vs τὸ πρόσωπον **αὐτοῦ** ἐστήρισεν; order differs and αὐτοῦ is elided, every quoted word is present. |
| 13 | Luke 9:56 | partial → contradicted | unresolved_is_right | "ὁ υἱὸς τοῦ ἀνθρώπου" vs ὁ **γὰρ** υἱός…; one postpositive elided. |
| 14 | Luke 9:58 | partial → contradicted | unresolved_is_right | "ὁ υἱὸς τοῦ ἀνθρώπου" vs ὁ **δὲ** υἱός…; one postpositive elided. |
| 15 | Mark 8:17 | partial → contradicted | unresolved_is_right | The threefold question quote omits the interior **ἔτι** (and the verse's final ὑμῶν); every printed word is the verse's own, in order. |
| 16 | Matthew 11:30 | verified → partial | **regression** | "φορτία βαρέα" is verbatim at the cited Matthew 23:4; the new binder refuses the citation and calls it "an uncited passage". |
| 17 | Matthew 14:3 | partial → contradicted | unresolved_is_right | "ἀπέθετο ἐν φυλακῇ" vs **ἐν τῇ φυλακῇ** ἀπέθετο; order and the article differ, all words present. |
| 18 | Matthew 5:35 | partial → contradicted | unresolved_is_right | "πόλις τοῦ μεγάλου βασιλέως" vs πόλις **ἐστὶν** τοῦ μεγάλου βασιλέως; the copula is elided. |
| 19 | Matthew 8:20 | partial → contradicted | unresolved_is_right | "ὁ υἱὸς τοῦ ἀνθρώπου" vs ὁ **δὲ** υἱός…; one postpositive elided. |
| 20 | Revelation 15:1 | partial → contradicted | unresolved_is_right | "σημεῖον μέγα καὶ θαυμαστόν" vs σημεῖον **ἐν τῷ οὐρανῷ** μέγα καὶ θαυμαστόν; a three-word interior phrase elided from a quoted sub-phrase. |
| 21 | Revelation 7:17 | partial → contradicted | unresolved_is_right | "πηγὰς ὑδάτων ζωῆς" vs ἐπὶ **ζωῆς πηγὰς ὑδάτων**; all three words present, order differs. |
| 22 | Romans 3:22 | verified → partial | **regression** | "δικαιοσύνη θεοῦ" is verbatim at Romans 3:21 inside the cited range 3:21–26; the range citation is refused and the claim is rebound to 3:22, where δέ intervenes. |

Tally: **0 `correct_stricter`, 20 `unresolved_is_right`, 2 `regression`.**
None of the 19 contradictions is a case where the prose asserts something
false. The verifier's own rules make the same elision `unresolved` when the
span is three tokens or shorter (`isCompressedReference`) or when the model
marks the gap with an ellipsis (`isConstructionLabel`,
`isDiscontinuousCompression`); a six-word phrase with one particle dropped is
the same phenomenon and should be `unresolved` too. That is a pre-existing
quote-policy defect the corrected binding has exposed, not a new one.

## 2. `VERIFIER_VERSION`

Was `aiv-12`; now **`aiv-14`**.

`4661b83` added both the `aiv-13` (extractor/frame, citation binding) and
`aiv-14` (form index, `weakSegmentMatch`, `lexicon_form_filings`) rule sets in
one commit and left the constant at `aiv-12`. Reports stamped `aiv-12` were
therefore produced by at least two different code states — the pre-fix one and
the post-fix one — and `reportIsCurrent` could not tell them apart:

```ts
export function reportIsCurrent(report: unknown): report is VerificationReport {
  if (!report || typeof report !== 'object') return false
  const candidate = report as Partial<VerificationReport>
  return candidate.verifierVersion === VERIFIER_VERSION && candidate.surface === 'aiv'
}
```

The comparison itself is correct; the constant was the lie. `aiv-13` would
understate the code (no report was ever produced by aiv-13 alone); `aiv-14` is
the first honest stamp for this ruleset.

`aivSourceTextProvenance` does **not** compare the verifier version, and should
not: it answers a different question — whether the stored English was built
from the `original_text` beside it — by hashing the text and comparing to
`metadata.sourceTextHash`. The bump neither changes nor invalidates it.

### Read-time consequence: a re-check, never a regeneration

The cached branch in `app/api/translation/ai/route.ts`:

```ts
if (input.origin === 'cache' && reportIsCurrent(input.storedReport)) {
  // A cached row written before the ledger existed still has the same
  // verifier version … derive its ledger from those stored fields
  return { payload: input.payload, report, blocked: !!report.blocked }
}
…
const evidence = await loadVerificationEvidence(input.reference, input.language, input.words)
const origin: VerificationReport['origin'] =
  input.origin === 'cache' ? 'cache-recheck' : 'generated'
const outcome = await verifyAivTranslation({ …, origin })
```

A stale report therefore falls through to `verifyAivTranslation` with
`origin: 'cache-recheck'`. That path reads `cached_translations` and the
occurrence tables through `createSupabaseOracle`; it reaches no provider.
`persistVerifiedCache` writes only `metadata` (and the source audit when the
source changed); prose columns are not in the UPDATE. The only generation
trigger on the route is `regenerationRequested(request)`, an explicit
`x-aiv-regenerate` header, and the cache-miss branch — neither is reached by a
version mismatch. `needsRegeneration` is never set or cleared by verification.
`tests/verification/claim-scope.test.ts` pins this with a fetch stub that fails
the test on any request at all.

**Consequence: the bump is model-free at read time, so it was taken.** Without
a bulk write the first read of each of the 9,751 rows would pay one oracle
lookup and a metadata write; nothing would be generated.

## 3. The write

| | before | after |
| --- | ---: | ---: |
| reported rows | 9,751 | 9,751 |
| computable (graded) rows | 9,741 | 9,741 |
| written by this pass | — | 9,741 |
| `verified` | 4,895 | 5,257 |
| `partially_verified` | 4,399 | 4,165 |
| `contradicted` | 430 | 302 |
| `unverified` | 17 | 17 |

All 9,741 computable stale reports were rewritten, not only the 22: the bump
makes every one of them stale, and the cost of writing them ($0) is lower than
9,741 first-read oracle lookups. The 10 rows the dry run could not compute are
Textus-Receptus-only verses with no critical-text occurrence rows
(`Luke 23:17`, `Mark 15:28`, `Matthew 23:14`, `Matthew 18:11`, `Acts 15:34`,
`Mark 7:16`, `Romans 16:24`, `Mark 11:26`, `Matthew 17:21`, `John 5:4`). They
are `unservable: true`, `unverified`, short-circuited by `isUnservableRow`
before verification, and remain stamped `aiv-12` — recorded here rather than
silently restamped.

`--allow-degradations` is new and opt-in. The default still stops on the first
degradation; the flag records `allow_degradations: true` in the JSON, and the
22 rows are still listed under `degradations`. It exists so this pass did not
have to delete the rail or hand-write the downgrades with ad-hoc SQL.

### Digest proof

Same definition as the previous regrade (identity + `original_text`,
`transliteration`, `translation`, `insights::text`, `word_studies::text`,
SHA-256 per row, one hash over sorted `id:hash` lines):

| | before | after |
| --- | --- | --- |
| rows | 31,429 | 31,429 |
| prose digest | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` |
| metadata digest | `64b48704eb36615552bf65fcef249a715f35b987e62d023aa9992733a3a56738` | `6b3ae6c6e139a3df6be9bc2af6bb13f901ad40e7449fd3c043a5ecf0e7616ef6` |
| prose moved | — | **0** |
| metadata moved | — | **9,741** |
| metadata moved **outside** the written set | — | **0** |
| rows created / deleted | — | 0 / 0 |
| metadata keys other than `verification` moved on a written row | — | **0** |
| `needsRegeneration` cleared | — | **0** |

`64b48704…` is the previous pass's *after* digest, so no other writer moved
metadata in between.

The record's per-row id lists (the written set, the changed set, the timestamps,
the moved-metadata list) are stored as counts plus SHA-256 over the sorted ids —
`81e15326…505` for the written set — so the file is 8 KB rather than 3 MB. The
run stamped 9,741 rows between 12:14:07Z and 12:18:15Z.

### Provenance

- every written report is `origin: 'cache-recheck'`;
- no `sourceTextHash` was added or replaced: the write merges
  `metadata || {verification}`, and the read-back key check found 0 other keys
  moved. The 22 rows still carry their pre-existing generation-time stamps;
- no `promptVersion` was rewritten (the 22 still read `aiv-3`);
- no row's English was regenerated — the prose digest proves it;
- 0 model requests were attempted in both the dry and the write run.

## 4. Verification

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **197 files / 2,855 tests passed**. The stated baseline was
  196 / 2,846; the delta is a concurrent worker's untracked
  `tests/seo/lexicon-index.test.ts` (8 tests) plus the one opt-in test added
  here (`tests/scripts/aiv-regrade-dry.test.ts`).
- Targeted: `tests/verification`, `tests/scripts/aiv-regrade-dry.test.ts`,
  `tests/api/translation-ai-route.test.ts` — 18 files / 376 tests passed,
  including the cost-guard test and the negative identity invariants.

## 5. What was deliberately not done

- **The quote policy was not changed.** The 19 over-strict contradictions are
  written as the current rules produce them; fixing the policy (treat a span
  whose every word is the study verse's, with only particles/copulas elided, as
  `unresolved`) would change grades table-wide and needs its own dry run and
  adjudication. It is the correct next job, not a side effect of a version
  bump.
- **The two binder regressions were not patched.** The fix is to honour a
  following citation when the quoted span occurs *verbatim* in it (evidence,
  not a frame heuristic), which is safe but is another grading change; doing it
  here would have meant a third unadjudicated table-wide shift in one night.
  Both rows are named above with their evidence.
- **The 10 unservable rows were not restamped.** They cannot be computed and
  are never served.
