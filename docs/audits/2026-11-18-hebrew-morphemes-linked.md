# Extending the Hebrew morpheme split to occurrences that already carry a lemma

**Date:** 2026-11-18
**Scope:** `public.hebrew_occurrence_morphemes`, the linked half of
`public.hebrew_occurrences`, and the three reader paths that attach parts
**Cost:** $0. No model call, no `/api/translation/ai`, no prose written, no
`needsRegeneration` set. This is a data classification.

---

## 1. The answer

The classification **is** tractable, and it is now applied to the slice worth
having: **Genesis 1–3 and the whole Psalter — 2,910 linked occurrences, 5,962
child rows** — with **zero boundary errors** (no part list fails to sum to the
stored form) and **zero changes to the three honest states**.

It is *not* tractable for all 299,556 linked occurrences in the sense of
"classify every one": **54,724 can be classified safely** (113,936 child rows)
and **244,832 must stay deferred**, because the shape of the form does not
determine the part. The deferred count is a property of the source, not of the
budget. §8 costs the remaining work honestly.

The visible consequence the residual named — Genesis 1:1 `בְּ/רֵאשִׁית` showing a
head gloss with no `בְּ` — is closed, in the API and in a browser.

---

## 2. What the classifier keys on, and why it extends to linked rows

The classifier never read `hebrew_word_id`. It reads two other columns of the
same row:

| Input | Column | Present on linked rows? |
| --- | --- | --- |
| the split | `hebrew_occurrences.form` — the source writes `/` at each boundary (`בְּ/רֵאשִׁית`) | yes |
| the part's role | `hebrew_occurrences.morphological_code` — one tag per part (`HR/Ncfsa`) | yes |
| the part's entry | `hebrew_words` / `aramaic_words`, keyed by the led H90xx series or by the parent link | yes |

So `hebrew_word_id` and the morphology are different columns, and the second one
was already there for all 299,556 linked rows. The extension needed no new
source of truth: `scripts/lib/hebrew-morphemes.ts` gained `splitLinkedForm`,
which accepts a shape only when

- the form has at least one `/`, and every leading component is a clitic whose
  consonants strictly match `CLITIC_CONSONANTS` (a `Rd` dagesh-carrying
  preposition folds to `R`, so `בַּ/יּוֹם` still resolves to H9003);
- **exactly one** component is lexical, it is the stem, and it is the same word
  the row is already linked to — the stem gets `hebrew_word_id` and no
  candidate number is derived from surface text;
- no component is a pronominal suffix (`HNcmsc/Sp2ms` is possessive, not the
  object series H9030–H9039) and the vav is not the component immediately
  before the stem (`HC/V…` and `HC/N…` cannot decide H9001 vs H9002 from the
  code alone).

Anything else is `deferred` with a printed reason. `reconstructsForm()` checks
every part list against the stored form by exact slice matching before a row is
planned, and the whole run throws without writing if one row fails.

## 3. Is it safe for the readers?

No component assumed "has children ⇒ has no head word". The only thing that
assumed anything was the **fetch gate**: all three readers only asked for child
rows when `hebrew_word_id === null`, so a linked row's children — even if they
existed — were never read. That gate became the shape of the form:

| File | Change |
| --- | --- |
| `lib/services/chapter-lexicon.ts` | `needsMorphemes` = `form.includes('/') \|\| hebrew_word_id === null` (chapter panel) |
| `lib/services/verse-unit.ts` | same, guarded by `withMorphemes` (reader source line + hover card) |
| `lib/services/bible-data-service.ts` | `loadMorphemes` collects ids on the same rule (research original-language route) |
| `lib/services/hebrew-morphemes.ts` | docstring only; the read itself never filtered on the link |

A single unbroken linked form still issues no query, so nothing was made more
expensive for the 244,832 rows that have no children.

The renderers needed no change: `components/chapter-lexicon.tsx` renders
`word.gloss` and `word.morphemes` independently, and
`components/word-meaning-popover.tsx` renders the head record and the parts
independently. Both are proven below in a browser, with the head gloss and the
parts visible at the same time, which is exactly the case the old gate hid.

Regression tests added: `tests/services/chapter-lexicon.test.ts`
(*"attaches the split to an occurrence that is already linked, keeping the head
gloss"*), `tests/services/verse-unit-detail-gloss.test.ts`
(*"carries the stored parts for a linked occurrence, beside its gloss"*), and
`tests/corpus/hebrew-morphemes.test.ts` for `splitLinkedForm` /
`reconstructsForm`. `npx vitest run` = **200 files / 2,924 tests, all passing**
(baseline 200 / 2,911; +13). `npx tsc --noEmit` clean.

## 4. Phase 1 — dry run

Bounded sample, first 500 linked occurrences by id (`--limit=500`):

```
linked occurrences classified: 500
  by split kind:  deferred 415, clitic_stem 85
  morpheme_linked 85
  child rows to write: 178
  boundary failures: 0
```

Whole linked corpus, nothing written:

```
linked occurrences classified: 299556
  by source language: hebrew 294825, aramaic 4731
  by split kind:      deferred 244832, clitic_stem 54724
  morpheme_linked 54724
  child rows to write: 113936
  stem consonants equal the linked lemma: 38628
  stem consonants differ from the linked lemma: 16096
  boundary failures: 0
```

There is no `no_lexicon_entry` or `unresolved` in the writable class, and that
is by construction rather than by luck: the lexical stem *is* the linked word, so
its entry is the one the row already resolves to. The two named absences remain
the property of the **unlinked** chains (§7), where the part may be a clitic
with no `hebrew_words` row (all Aramaic clitics) or a ketiv with no number.

The top deferred shapes, corpus-wide:

| Reason | Occurrences |
| --- | ---: |
| no bound prefix before the stem in `HNp` | 26,237 |
| pronominal suffix `Sp3ms` (possessive series) | 11,878 |
| no bound prefix before the stem in `HNcmsc` | 11,418 |
| no lexical stem in `HR` (the head word is itself a bound component) | 10,715 |
| no bound prefix before the stem in `HNcmsa` | 10,214 |
| pronominal suffix `Sp1cs` | 7,316 |
| vav directly before the stem in `HC/Vqw3ms` | 7,054 |
| no lexical stem in `HTo` | 7,053 |
| pronominal suffix `Sp2ms` | 6,008 |
| pronominal suffix `Sp3mp` | 5,996 |
| no lexical stem in `HC` | 5,767 |

The `16,096` stem-vs-lemma differences are inflections and spelling variants
(`יְסֻפַּר` vs `סָפַר`, `מְּאֹרֹת` vs `מָאוֹר`, `דְגַת` vs `דָּגָה`). The
boundary is still exact, so they are recorded as a count, not rejected. A
genuine mislink belongs to the lexicon repair, not to this pass; none was
retargeted here.

## 5. Phase 2 — what was applied

| Slice | Occurrences | Child rows |
| --- | ---: | ---: |
| Genesis 1 | 111 | 240 |
| Genesis 2–3 | 168 | 348 |
| Psalms (whole book) | 2,631 | 5,374 |
| **Total** | **2,910** | **5,962** |

Coverage: **2,910 / 299,556 linked occurrences = 0.97 %**, and 100 % of the two
slices that every reader and every demo opens. Row states, measured in
`hebrew_occurrence_morphemes` after the writes:

| state | role | rows |
| --- | --- | ---: |
| `linked` | lexical | 2,910 |
| `linked` | preposition | 2,322 |
| `linked` | article | 549 |
| `linked` | conjunction | 133 |
| `linked` | particle | 48 |

Every covered occurrence has exactly one lexical part and at least one clitic
part; no linked row was given a `no_lexicon_entry` or `unresolved` part.

Integrity, measured after the writes: `duplicate_indexes = 0` on
`(occurrence_id, morpheme_index)`, `orphan_rows = 0`, and
`linked_without_entry = 0` (no `state='linked'` row lacks its `hebrew_word_id`).
`created_at` splits the table exactly in two: 11,996 rows at
`2026-11-13 01:xx` (the unlinked backfill) and 5,962 at `2026-11-17 14:xx` (this
pass).

Idempotency: re-running
`npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Genesis --chapter=1 --apply`
wrote `240/240 child rows` and `verifyWritten` passed; the table still holds
**5,962 rows over 2,910 occurrences** — rewrites, not inserts. The script also
re-reads every planned occurrence immediately before writing and refuses the run
if a row changed shape or link since classification.

## 6. Phase 3 — the reader sees it

### Before and after, same route, same database

`getChapterLexicon('Genesis', 1, null)`, HEAD's service against the working
tree's service (no other variable changed):

**Before** — word 1 of Genesis 1:1:

```json
{
  "form": "בְּ/רֵאשִׁ֖ית",
  "strongsNumber": "H7225",
  "lemma": "רֵאשִׁית",
  "gloss": "first: beginning",
  "hasMorphemesKey": false,
  "morphemes": null
}
```

**After**:

```json
{
  "form": "בְּ/רֵאשִׁ֖ית",
  "strongsNumber": "H7225",
  "lemma": "רֵאשִׁית",
  "gloss": "first: beginning",
  "hasMorphemesKey": true,
  "morphemes": [
    { "index": 1, "surface": "בְּ", "morphCode": "HR", "role": "preposition",
      "candidateStrongs": "H9003", "state": "linked", "strongsNumber": "H9003",
      "lemma": "/ב",
      "definition": "in/on/with\n\nPrefix beth: in, among, with, Variants: - H9003 = ⇒ H9003" },
    { "index": 2, "surface": "רֵאשִׁ֖ית", "morphCode": "Ncfsa", "role": "lexical",
      "candidateStrongs": null, "state": "linked", "strongsNumber": "H7225",
      "lemma": "רֵאשִׁית", "definition": "first: beginning; first: best …" }
  ]
}
```

`/api/bible/verse-unit?reference=Genesis 1:1` (the hover card's own route)
carries the same two parts on `unit.source.tokens[0]`, and
`/api/bible/chapter-lexicon?book=Genesis&chapter=1` carries them on
`chapter.verses[0].words[0]`.

### Browser, production build, interlinear on

`next build` at `HEAD` + working tree, served with `next start`, page
`/word/read?book=Genesis&chapter=1`, interlinear toggled on. The chapter panel
renders:

```
Genesis 1:1  Westminster Leningrad Codex (MT)
  בְּ/רֵאשִׁ֖ית   /reshit/   first: beginning
      בְּ        in/on/with  Prefix beth: in, among
      רֵאשִׁ֖ית  first: beginning; first: best : beginning
  בָּרָ֣א  /bara/  to create
  הַ/שָּׁמַ֖יִם  /shamayim/  heaven
      הַ        [the] Prefix hé article: "the" for a subject, not object
      שָּׁמַ֖יִם  heaven
```

Hovering/focusing the first token opens the word card, whose text is:

```
בְּ/רֵאשִׁ֖ית
LEMMA רֵאשִׁית   /reshit/   H7225   HR/Ncfsa   HEBREW   GENESIS 1:1
Sign in to save this word

first: beginning

בְּ
in/on/with Prefix beth: in, among
רֵאשִׁ֖ית
first: beginning; first: best : beginning

Lexicon record only; no machine-generated text.
stored gloss, six-word chapter scope
Open the full lexicon entry →
```

The head gloss (`first: beginning`) and the parts are on the card **at the same
time** — the previous gate could only ever produce one or the other.

Screenshot: `page-2026-11-17T14-37-13-389Z.png` (word card open on Genesis 1:1).

**Deployment:** the data is live in the shared database, but the *fetch gate* is
code, so the public site still serves the old behaviour until this commit
deploys. Measured on 2026-11-18 from
`https://www.veritasapp.au/api/bible/chapter-lexicon?book=Genesis&chapter=1`:
`form` `בְּ/רֵאשִׁ֖ית`, `strongsNumber` `H7225`, `hasMorphemes` **false**. The
proof above is a production build of this tree (`next build` + `next start`), not
the deployed bundle.

### The three honest states, re-verified in the same browser session

| Row | Payload | Card text |
| --- | --- | --- |
| Daniel 2:9 `לִ֔/י` (Aramaic, unlinked) | `AR` + `Sp1cs`, both `no_lexicon_entry` | *"No single lexicon entry is recorded for this fused form. The stored components are shown below … לִ֔ **no lexicon entry** / י **no lexicon entry**"* |
| 2 Chronicles 25:17 `לך` (ketiv, unlinked) | one `HVqv2ms` part, `unresolved` | *"… לך **reading undetermined**"* |
| Genesis 1:1 `בְּ/רֵאשִׁ֖ית` (linked, new) | `H9003` + `H7225`, both `linked` | head gloss **and** two glossed parts |

Screenshot of the undetermined state: `page-2026-11-17T14-38-43-339Z.png`.

## 7. What was deliberately not done

- **The pronoun-suffix series** (`Sp1cs`…`Sp3mp`, 45,183 occurrences of the
  deferred set). `HNcmsc/Sp2ms` is a possessive suffix on a noun; H9030–H9039 are
  the *object* pronoun series. Choosing one from the tag alone would put a
  wrong part in front of a reader, so these stay deferred until the noun/verb
  context decides it.
- **Vav before a stem** (`HC/V…`, `HC/N…`). H9001 (consecutive) vs H9002
  (conjunctive) is a discourse decision, not a morphology lookup.
- **`HNp`, `HNcmsc`, `HNcmsa`, `HR`, `HTo`, `HC` heads with no leading clitic.**
  Several are one-word records where the "prefix" *is* the head word's own
  first letter, not a boundary; writing a part there would invent a split the
  source did not write.
- **`hebrew_words` rows and any lemma.** One oddity was found in the stem-vs-
  lemma comparison and is reported, not edited: `2 Kings 10:27 מחראות` is
  linked to the lemma `מַחֲרָאָה` (a spelling variant of the same word). No
  clean-sample mislink was found beyond inflections.

## 8. Cost and benefit of finishing the remaining 296,646

The remaining work is **not** 296,646 rows of effort; it is 51,814 occurrences
(108,974 child rows — the whole-corpus figure of 113,936 minus the 5,962
already written), and it is mechanical:

| | |
| --- | --- |
| write time | one `--apply --all` run of the existing script: ~35 s to classify, plus ~2,000 batched upserts. Measured: 5,962 rows at 2,910 occurrences took ~3 s on a single chapter; the whole corpus is bounded by network round-trips, not by compute. |
| risk | the same zero-boundary-error contract: `reconstructsForm` on every row, `driftedOccurrences` before every write, `verifyWritten` after. A failure aborts the run with nothing written. |
| what it buys | the `בְּ`, `הַ`, `וְ`, `לְ` and `כְּ` of every prefixed Hebrew word in the canon: 54,724 occurrences, of which 38,628 stems match their lemma byte-for-byte and 16,096 are inflections that still reconstruct exactly. |
| what it costs the reader | nothing per request: the read is one batched query per chapter/verse, already gated by `form.includes('/')`. Chapter payloads grow by the parts of the words that have them. |
| what stays undone | 244,832 occurrences (81.7 %). They are deferred for linguistic reasons, not budget. The suffix series alone is 45,183 of them and needs a noun/verb decision, i.e. a *different* classifier, not a bigger run. |

Recommendation: running `--apply --all` is defensible now — the safety contract
is proven on two slices and the census is exact. It should be a separate,
deliberate step because it changes every prefixed word in the canon at once;
the honest alternative, deliberately chosen here, was to prove the contract on
Genesis 1–3 and the Psalter and leave the rest as a bounded, reproducible run.

## 9. Reproduction

```
# whole linked corpus, nothing written (expect 54,724 / 244,832 / 0 boundary failures)
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked

# the applied slice, idempotent
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Genesis --apply
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Psalms --apply

# the whole remaining set (not run; see §8)
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --apply --all
```

Read side: `/api/bible/chapter-lexicon?book=Genesis&chapter=1` and
`/api/bible/verse-unit?reference=Genesis%201:1&version=ESV`.
