# Hebrew and Aramaic AIV audit — 2026-11-16

Read-only audit of every Hebrew (21,776) and Aramaic (2) row in
`cached_translations` against the occurrence oracle. Nothing was written to the
table; every figure below was produced by `scripts/audit-hebrew-aiv.ts`
(`--sample=0`) and is reproducible from the bundled inventory. The inventory
itself is 22 MB of per-row evidence and is generated, not committed.

Oracle: `hebrew_occurrences` rows with a non-null `word_index`, ordered by it,
joined by a space; Aramaic rows merged from `aramaic_occurrences` by
`word_index`. Comparison uses the verifier's own fold
(`lib/verification/original-text.ts`), which drops niqqud, cantillation, maqaf
and the `/` bound-prefix marker. Book names are matched case-insensitively:
the oracle spells `Song of Songs`, the cache spells `Song Of Songs`.

## 1. Source-text integrity

| class | rows | % of 21,778 |
| --- | --- | --- |
| identical (byte-identical to the oracle) | 16,736 | 76.8% |
| fragment | 4,406 | 20.2% |
| foreign-tokens | 494 | 2.3% |
| oracle-incomplete (no oracle at that coordinate) | 135 | 0.6% |
| mapped-display (combined English verse) | 7 | 0.03% |

The 135 oracle-incomplete rows include the 2 `box:` cache rows, which are not
passage coordinates at all (see below). The five classes sum to 21,778.

Naively "materially wrong" is 4,900 rows (22.5%). That number is not a damage
count. Attribution of every mismatch:

| attribution | rows | what it is |
| --- | --- | --- |
| oracle minus only the 5,951 unlinked-morpheme rows | 4,400 | clitic/suffix elision, not corruption |
| stored text matches the same-numbered Hebrew verse | 339 | versification offset (English number used as a Hebrew coordinate) |
| no other coordinate matches | 49 | genuine token-level scrambling/duplication |
| stored text is Greek | 112 | 1 Corinthians in a Hebrew row |
| no oracle at that coordinate | 135 | unverifiable (65 Song of Songs grid, 66 Psalms overflow, Nehemiah 7:68, Daniel 6:29, 2 box rows) |

**Morpheme elision (4,400).** Every missing token is a word that
`hebrew_occurrences` stores with `hebrew_word_id is null` — the 5,951
occurrences whose pronominal suffix / preposition was backfilled into
`hebrew_occurrence_morphemes` after the cache was generated. The stored verses
are the pre-backfill reading. Examples: `לו`, `לך`, `לי`, `להם`, `בם`. This is
the documented design (`AGENTS.md`), not a defect in the oracle; it is still a
visible omission in `original_text` (`מִמֶּנִּי` present, the following suffix
token absent).

**Versification offset (339).** For books where English and Hebrew numbering
differ (Psalms 158, Deuteronomy 27, Daniel 23, Hosea 17, 2 Chronicles 13,
2 Samuel 13, …), the stored text is the Hebrew verse with the *same number* as
the English reference, not the mapped verse. Example: English `Psalms 61:4`
stores Hebrew 61:4 (`כי היית מחסה`), while the mapped coordinate is Hebrew
61:5 (`אגורה באהלך עולמים`). The row is internally consistent, so it reads as a
correct AIV of the wrong verse.

**Genuine scrambling (49).** Tokens are reordered and plain-form duplicates are
appended. `Genesis 22:12` drops `לוֹ` and appends an unpointed `יְרֵא`;
`Exodus 34:6` starts with the verse's last word and ends with an unpointed
`וֶאֱמֶת רַחוּם`. 20 of the 49 are Genesis, 7 Isaiah. These need re-derivation
from the oracle; the AIV prose built on them is prose about a different
sentence.

**Song of Songs is 1 Corinthians (177 rows).** Every row labelled
`Song Of Songs` — chapters 1–8, verse counts 31/16/23/21/13/20/40/13 — carries
Greek 1 Corinthians text (31/16/23/21/13/20/40/13 are 1 Cor 1–8) and an English
translation of 1 Corinthians. `Song Of Songs 1:1` reads "Paul, an apostle of
Jesus Christ…". 112 rows fall inside the real SoS verse grid and classify as
foreign-tokens; the other 65 coordinates do not exist in the Hebrew book and
classify as oracle-incomplete. The whole book is unusable; the cache has no
correct SoS row at all (oracle: 1,251 occurrences across Song of Songs).

**Unverifiable (135).** 66 Psalms rows are English verses beyond the Hebrew
chapter's last verse (e.g. Psalm 53:7; the Hebrew chapter ends at 53:6) and
almost certainly repeat the previous verse's text. Nehemiah 7:68 and
Daniel 6:29 are the same class. The 2 `box:` rows are not passage coordinates
at all and should not be in a verse cache.

## 2. Verification state

| state | rows |
| --- | --- |
| no report at all | 21,777 |
| `aiv-4` / `partial` / `partially_verified` | 1 |

The single report is `Psalms 23:1`; it predates `aiv-3` (`promptVersion` null)
and `aiv-4` is stale against the current verifier `aiv-10` (HEAD `8702426`).
**1 row needs re-grading.** Grade distribution over the
Hebrew table is therefore "none" on 99.995% of rows — which the reader-facing
ledger renders as "Verification could not run for this verse", not as a
verified badge. No re-grade was triggered.

No Hebrew or Aramaic row carries `metadata.verification.stripped`, so the
destructive-stripping class that damaged Greek cannot have damaged Hebrew.

## 3. Transliteration integrity

| class | rows | % |
| --- | --- | --- |
| current (matches the lexicon exactly) | 20,550 | 94.4% |
| cosmetic (same letters; word boundary, dot or case only) | 600 | 2.8% |
| count (word count differs) | 441 | 2.0% |
| content (same count, different words) | 45 | 0.2% |
| unavailable (no lexicon transliteration for any token) | 142 | 0.7% |

The Greek column was desynchronised independently of its source. Hebrew's is
not: **every** `count` and `content` row already has a source-text defect
(440/441 are foreign-tokens, 104 of those the Song of Songs block; the rest
follow the 339 offsets). The 600 cosmetic rows are mostly one lexicon entry
written with an internal space (`bet hal.lach.mi`), so a word count differs by
spacing alone. There is no separate transliteration repair to scope.

## 4. Prose defect families

Scanned all 21,778 rows — `translation`, every string in `insights`, every
string in `word_studies`:

| family | rows |
| --- | --- |
| raw JSON envelope | 0 |
| `[verifier:]` tag | 0 |
| emptied brackets `()` / `[]` / `{}` | 0 |
| dangling `+` (nothing after it) | 0 |
| object where prose belongs | 0 |
| badged verified but contradicted | 0 |

A first pass reported 183 dangling `+`; all were legitimate stylistic notes
("imperative + object + possessive pronoun"), so the rule now requires the plus
to have nothing after it. Hebrew prose was never run through the Greek
stripper; the defect families do not exist here.

## 5. Prioritised scoping list

Cost uses the measured Greek average **$0.00154/row** for a full AIV
regeneration (`docs/audits/2026-11-16-greek-transliteration-and-regeneration.md`).
A source-text rewrite alone costs $0 in model spend.

| # | problem | rows | fix | effort | model spend |
| --- | --- | --- | --- | --- | --- |
| 1 | `Song Of Songs` is 1 Corinthians | 177 (117 real verses) | delete the 177 rows, fix the book-name spelling, generate the 117 Hebrew verses | 3–4 h incl. QA | $0.18–0.27 |
| 2 | scrambled/duplicated source text | 49 | re-derive `original_text` (and transliteration) from the oracle, regenerate prose | 1 h + run | $0.08 |
| 3 | versification offset | 339 | re-derive at the mapped Hebrew coordinate, regenerate prose | 2 h + run | $0.52 |
| 4 | morpheme-elided source text | 4,400 | re-derive with `hebrew_occurrence_morphemes` joined, regenerate prose | 3–4 h + run | $6.78 |
| 5 | unverifiable coordinates | 68 | editorial: confirm duplicate-of-previous and drop, or add oracle rows | 1–2 h | $0.10 |
| 6 | `box:` rows in a verse cache | 2 | delete (non-passage) | minutes | $0 |
| 7 | stale report | 1 | re-grade `Psalms 23:1` under the current verifier | minutes | $0 |
| — | transliteration | 0 independent | repaired by #2–#4 | — | — |
| — | prose defects | 0 | none | — | — |
| — | combined-verse display rows | 7 | benign | — | — |

Full repair: **~$7.7–$8.6** including retry overhead, 1–2 days of engineering
and one unattended regeneration run. Item 1 is the only reader-visible
catastrophe; items 2–3 are wrong-verse prose on 388 rows; item 4 is a systematic
omission that changes the source text of 20% of the Hebrew corpus.

Ownership: `original_text` and `transliteration` belong to another worker, and
`insights`/`word_studies`/verification metadata to another. This audit proposes
the statements; it ran none of them.
