# The 97 Hebrew rows: composed from their parts

**2026-11-18.** The question was "So there is no way to capture the 97 Hebrew
rows?" — the last rows in `hebrew_occurrences` whose hover card could not name a
gloss. Answer: **all 97 now render a gloss. The blank count is 0.**

| Measure (`scripts/audit-gloss-coverage.ts`) | Before | After |
| --- | --- | --- |
| Hebrew `rowsWithoutGloss` | **97** | **0** |
| Hebrew `formsWithoutGloss` | **46** | **0** |
| `morpheme-gloss` rows | 5,854 | 5,945 |
| `morpheme-composed` rows | — (not a state) | 6 |
| `morpheme-marker` rows | 97 | 0 |

Two mechanisms, in this order. Both were already-evidenced work; nothing was
authored.

## 1. The 97 were resolved against the wrong table (link repair, $0)

Every row of `hebrew_occurrences` — Hebrew and Aramaic alike — links its
`hebrew_word_id` into **`hebrew_words`**, which carries the Hebrew-and-Chaldee
lexicon and the whole H90xx bound-morpheme series (60 rows: H9001–H9019 for
particles and punctuation, H9020–H9029 possessive suffixes, H9030–H9039 object
suffixes, H9040–H9049 subject suffixes).

`scripts/lib/hebrew-morphemes.ts` had a special case: if the row's morphology
code began with `A`, resolve its components against **`aramaic_words`** and, when
that failed, record all of them as `no_lexicon_entry`. `aramaic_words` is a
second, partial lexicon (674 rows) that `hebrew_occurrences` never links into and
that has **zero** H90xx rows — so the branch could never succeed. Removing it is
the repair: an `A`-coded row resolves against the same table its own parent link
uses.

The candidates are the same because the functions are the same, and the series is
keyed by **feature**, not by a spelling:

| Component | Source code | Number | Stored gloss |
| --- | --- | --- | --- |
| conjunctive vav | `AC` | H9002 | and |
| inseparable beth | `AR` (surface ב) | H9003 | in/on/with |
| inseparable lamed | `AR` (surface ל) | H9005 | to/for |
| 1cs object suffix | `Sp1cs` | H9030 | me |
| 2ms object suffix | `Sp2ms` | H9031 | you |
| 3ms object suffix | `Sp3ms` | H9033 | him |
| 3fs object suffix | `Sp3fs` | H9034 | her |
| 1cp object suffix | `Sp1cp` | H9035 | us |
| 2mp object suffix | `Sp2mp` | H9036 | you |
| 3mp object suffix | `Sp3mp` | H9038 | them |

What is deliberately **not** borrowed is any number whose Aramaic exponent is a
different morpheme: the Hebrew article ה (H9009), relative ש (H9007),
interrogative ה (H9008) and direct-object marker אֵת (H853). Biblical Aramaic
marks the article with a suffix א (H9010) and the relative with דִּי (H1768), and
it marks the accusative with the preposition ל — not אֵת. The classifier therefore
gives an `A`-coded row no candidate for those four types.

Result: 193 of the 199 components resolved (91 of the 97 occurrences now have
every part linked). Data applied with the repository's own tool,
`scripts/backfill-hebrew-morphemes.ts`, scoped to the three books that hold these
rows, which re-reads each occurrence before writing and verifies the child rows
after:

```
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/backfill-hebrew-morphemes.ts --scope=unlinked --book=Daniel   --apply
                                                                       --book=Ezra
                                                                       --book=Jeremiah
```

## 2. The gloss is a composition of the parts (code)

`lib/services/chapter-lexicon.ts` gains `composeMorphemeGloss` (and its guard
`morphemesCarryGloss`). It reads the parts the source named, in order, and joins
their stored glosses:

- every part known → `to/for me` (`לִ/י` = H9005 + H9030);
- a part with no entry → an em dash: `to/for —`. The line names *which* piece is
  missing instead of claiming the whole word is unknown. This is the case the
  reader-facing audit used to count as a blank;
- no part glossed → the composition is gaps only, and `morphemesCarryGloss`
  returns false, so the caller publishes no gloss (a line of dashes is a stated
  absence, not a meaning).

It is wired into `toWord` (the chapter panel payload), into `loadHebrewRows` in
`lib/services/verse-unit.ts` (the reader's source line and the hover card's
detail path), and into the audit, so all three report the same rule. No
`components/**` file changed: the chip and the hover card already render
`gloss`, and every word in that gloss is a stored field of a component.

## 3. The residual: six components, and why they stay

The six rows that are `partially_linked` rather than fully linked carry the
Aramaic **direct-object marker** ל:

| Where | Form | Source code | Composed gloss |
| --- | --- | --- | --- |
| Daniel 4:22#1 | `וְ/לָ֣/ךְ` | `AC/To/Sp2ms` | `and — you` |
| Daniel 4:22#16 | `לָ֣/ךְ` | `AR/To` | `to/for —` |
| Daniel 4:29#3 | `לָ֨/ךְ` | `ATo/Sp2ms` | `— you` |
| Daniel 6:17#18 | `לֵ/הּ֙` | `ATo/Sp3ms` | `— him` |
| Daniel 6:21#19 | `לֵ/הּ֙` | `ATo/Sp3ms` | `— him` |
| Ezra 5:2#20 | `לְ/הֽוֹן` | `ATo/Sp3mp` | `— them` |

The lexicon **does** number an Aramaic accusative: **H3487**, definition "whom —
(mark of the direct object or the accusative and not translated) Aramaic of et
(אֵת …)", lemma יָת. The tokens here are written ל. Linking a written ל to a row
whose lemma is יָת is exactly the lemma/form mismatch that was withdrawn for
Gesenius on 2026-11-14 (H5083 "gift" → נָדַן "sheath"), so the marker keeps no
number. Daniel 4:22#16 additionally has a source-morphology quirk — its code is
`AR/To`, putting the `To` tag on the suffix `ךְ` rather than on the ל — which is
why its composition reads `to/for —` and not `to/for you`. Both are stated here
rather than patched over.

## Can a bound clitic have a Strong's number?

Precisely, and this is the correction to the common shorthand "no":

- **In the classical Strong's list**, no: the suffixes and the inseparable
  prepositions are not numbered lexemes, and a form like `לִ/י` has no entry to
  point at.
- **In this corpus's own numbering**, yes for the *function*: the H90xx series is
  a Strong's-shaped series assigned to bound morphemes by the source's
  morphology, and `hebrew_words` stores those numbers with definitions. That is
  why the link repair is a link repair and not an invention.

So the honest statement is: the *form* has no number, the *function* does, and
where the number exists the gloss must come from the row (as here); where it does
not — the Aramaic accusative particle — the only honest route is composition with
a named gap.

## Measured before and after

```
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/audit-gloss-coverage.ts --json=docs/audits/2026-11-18-lexicon-clitic-composition-after.json
```

Before (`...-before.json`):

```
greek:   rows 142096, noGloss 0, forms 20620 (no gloss 0)
hebrew:  rows 305507, noGloss 97, forms 112727 (no gloss 46), outcomes
         {"gloss":298649,"morpheme-gloss":5854,"fragment-no-reference":907,"morpheme-marker":97}
aramaic: rows 4305, noGloss 0, forms 2796 (no gloss 0)
```

After:

```
greek:   rows 142096, noGloss 0, forms 20620 (no gloss 0)
hebrew:  rows 305507, noGloss 0, forms 112727 (no gloss 0), outcomes
         {"gloss":298649,"morpheme-gloss":5945,"fragment-no-reference":907,"morpheme-composed":6}
aramaic: rows 4305, noGloss 0, forms 2796 (no gloss 0)
```

The 907 `fragment-no-reference` rows are unchanged and are **not** blanks: the
stored head is a fragment (H638, H637, H1571) and TBESG has no entry for the
number, so the fragment itself is published.

Database census, re-measured after the repair:

| Object | Before | After |
| --- | --- | --- |
| `hebrew_occurrence_morphemes` rows / occurrences | 125,932 / 60,675 | 125,932 / 60,675 |
| — `linked` | 125,733 | **125,926** |
| — `no_lexicon_entry` | 199 | **6** |
| — `unresolved` | 0 | 0 |
| `hebrew_occurrence_lexicon_states` `linked` | 299,556 | 299,556 |
| — `morpheme_linked` | 5,854 | **5,945** |
| — `partially_linked` | — (reported as `unresolved`) | **6** |
| — `no_lexicon_entry` | 97 | **0** |
| — `unresolved` | 0 | 0 |

`hebrew_occurrences.hebrew_word_id` is still NULL on all 5,951 fused rows by
design; the parent invariant is unchanged.

## Tests

`tests/services/chapter-lexicon.test.ts`

- `composeMorphemeGloss › reads a fully known chain as its parts in order`
- `composeMorphemeGloss › names the gap in a half-known chain instead of dropping the part`
- `composeMorphemeGloss › composes an all-unknown chain to gaps, never to an empty string`
- `getChapterLexicon Hebrew morphemes › attaches the stored split to an occurrence with no hebrew_word_id` (now asserts the composed `in beginning`)
- `getChapterLexicon Hebrew morphemes › leaves an honest absence exactly as stored` (now asserts `to/for —`)
- `getChapterLexicon Hebrew morphemes › composes a chain whose every component has no entry into gaps, not a blank claim`

`tests/corpus/hebrew-morphemes.test.ts`

- `splitFusedForm › numbers an Aramaic bound form by the function the source names`
- `splitFusedForm › gives an Aramaic component no number whose Hebrew exponent it does not spell`
- `classifySplit › links an Aramaic chain when every function it names has a row`
- `classifySplit › records an explicit no-entry state for an Aramaic morpheme the series does not number`
- `classifySplit › calls a chain of one linked part and one known absence partially linked`
- `classifySplit › still reports a missing Aramaic row as an import gap, not an absence`

`tests/corpus/migration-apply.test.ts`

- `names a mixed plan partially_linked once the newer view replaces the old one`
  (applies `20261118070000_hebrew_lexicon_states_partially_linked.sql` to a real
  throwaway Postgres, proves the mixed plan read `unresolved` before and
  `partially_linked` after, and that the file is re-runnable)

## Files changed

- `scripts/lib/hebrew-morphemes.ts` — one lexicon map for both languages; four
  Hebrew-only exponents still refused; `partially_linked` occurrence state.
- `scripts/backfill-hebrew-morphemes.ts` — loads only `hebrew_words`.
- `lib/services/chapter-lexicon.ts` — `composeMorphemeGloss`,
  `morphemesCarryGloss`, and the composition in `toWord`.
- `lib/services/verse-unit.ts` — the same composition for the detail payload.
- `scripts/audit-gloss-coverage.ts` — composes from parts; new
  `morpheme-composed` outcome.
- `scripts/lib/lexicon-completeness.ts`, `scripts/audit-occurrence-counts.ts` —
  report `partially_linked` separately from `unresolved`.
- `supabase/migrations/20261118070000_hebrew_lexicon_states_partially_linked.sql`
  — the view branch and its comment.
- `AGENTS.md`, `docs/REMAINING_TASKS.md` — census re-measured.
- Data: 1,130 child rows rewritten for Daniel, Ezra and Jeremiah (248 + 90 +
  792; the non-Aramaic rows are re-written identically), verified against the
  plan after writing.

No model call, no `/api/translation/ai`, no `cached_translations` write: the
prose digest is unchanged at `0d2b9a50…2fb29` over 31,354 rows.
