# Genesis 1:1 served foreign prose; the `unverifiable` verdict is no longer terminal

**Date:** 2026-11-18
**Scope:** `app/api/translation/ai/route.ts`, `lib/verification/original-text.ts`,
two `cached_translations` rows, three stale markers.
**Records:** `docs/audits/2026-11-18-unverifiable-source-regeneration.json`,
`docs/audits/2026-11-18-stale-marker-reaudit.json`

## What was served

`GET /api/translation/ai` (Genesis 1:1, hebrew, theological, auto) answered:

> In the beginning, God created the heavens and the earth—the LORD God.

"The LORD God" is Genesis 2:4. The row held the seven oracle tokens of Genesis
1:1 plus `אֱלֹהִים אֱלֹהִים`, a transliteration ending `YHWH elohim`, and a
fourth word study on `יְהֹוָה`. `metadata.originalTextDerivation` recorded
`unverifiable, storedTokens 9, oracleTokens 7` — the verifier had compared the
text, found a count it could not explain, and the read path logged
"not classifiable" and served the row.

## Was the oracle clean? Yes — there was no duplication in the write path

`hebrew_occurrences` for Genesis 1:1 holds exactly seven rows, `word_index`
1..7, one row per position. `fetchWordsFromSupabase` reads that table filtered
on `word_index is not null`, ordered, with no join that could fan out, and
`hebrew_occurrence_morphemes` is a separate table. The duplication was in the
stored cache field, not in the source read: no live code path appends tokens to
a generated source. The `generated` rows (9,668) are unaffected — the census
shows zero token mismatches against the oracle across all of them.

## The code gap

`unverifiable` was terminal. In `rederiveOriginalText`, a stored text longer
than the oracle is normally left alone (rule 1: the oracle may have lost rows, or
the English prints a joined verse). That rule is right, but it was applied to a
case it does not describe: seven of the nine stored tokens were the oracle's own
words, and the two extras were a second copy of one of them. No oracle omission
produces a duplicate of a word it did return.

The fix is a `mismatch` verdict:

- it is reached only when the stored text is longer **and** every surplus token
  is a word the oracle already returned, **and** the oracle run is contiguous
  1..N;
- it corrects `original_text` to the oracle sequence and writes the marker
  `verdict: 'mismatch'`;
- the read path already flags any `changed` source with `needsRegeneration:
  true` and no `sourceTextHash`, which is the established convention.

A surplus token the oracle never returned keeps the old `unverifiable` outcome,
so the joined-verse and short-oracle cases are untouched. The 3,930 `restored`
rows are unaffected by construction: their oracle is *longer* than the stored
text, so the mismatch branch is unreachable from them.

## A second gap: a marker could outlive the text it described

Three of the five `unverifiable` rows had already been repaired by earlier work
(their stored text matched the oracle byte-for-byte) but still carried the old
marker, `storedTokens 9 / oracleTokens 13`. Because the read path skipped the
oracle whenever the marker *version* matched, those rows were never re-audited.
A "could not decide" verdict therefore became permanent.

`originalTextDerivationDescribesText` now also checks the marker against the
text beside it, for free (no oracle lookup):

| verdict | tokens expected on disk |
| --- | --- |
| `restored`, `reordered`, `mismatch` | `oracleTokens` (the verdict wrote the oracle sequence) |
| `match`, `generated`, `unavailable`, `unverifiable` | `storedTokens` (the verdict wrote nothing) |

Measured table-wide before the change: all 13,675 marked rows satisfy this
except the three stale `unverifiable` rows — including all 3,930 `restored`
rows, whose count equals `oracleTokens`.

## The five rows, adjudicated

| row | stored vs oracle | adjudication | action |
| --- | --- | --- | --- |
| Genesis 1:1 | 9 / 7, two duplicated tokens | stored source genuinely wrong; English asserted Genesis 2:4 | regenerated |
| Deuteronomy 6:4 | 6 / 6, `שְׁמַ֖` and `אֶחָֽ` truncated | source damaged, English correct | regenerated |
| 1 Corinthians 10:2 | 13 / 13 after repair | benign: already repaired, stale marker | re-audited → `match` |
| 1 Corinthians 10:5 | 14 / 14 after repair | benign: already repaired, stale marker | re-audited → `match` |
| John 1:34 | 11 / 11 after repair | benign: already repaired, stale marker | re-audited → `match` |

Result: **zero `unverifiable` rows remain**, and the class can no longer recur.

## After

- Genesis 1:1 source: `בְּ/רֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַ/שָּׁמַ֖יִם וְ/אֵ֥ת הָ/אָֽרֶץ` (7 tokens)
- Genesis 1:1 English: *In the beginning God created the heavens and the earth.*
- Genesis 1:1 provenance: real `sourceTextHash` (`e72cc226…`), `promptVersion`
  `aiv-3`, `aiv-15` report, marker `generated (7/7)`, `needsRegeneration`
  cleared, every pre-existing metadata key intact.
- Deuteronomy 6:4 source: `שְׁמַ֖ע יִשְׂרָאֵ֑ל יְהוָ֥ה אֱלֹהֵ֖י/נוּ יְהוָ֥ה אֶחָֽד`;
  English unchanged (it was already correct); `sourceTextHash` `b1249f41…`.

## Blast radius

| | rows | prose digest |
| --- | --- | --- |
| before | 31,429 | `897b1790…` |
| after regeneration | 31,429 | `d7cee55c…` |
| after marker re-audit | 31,429 | `d7cee55c…` (unchanged) |

The prose digest moved exactly once, for exactly two rows — the two
regenerated ones (`aedf7e20…` Genesis 1:1, `a8804854…` Deuteronomy 6:4) — and
no others: `prose_moved` lists those two ids and nothing else. The three
marker re-audits moved metadata only.

## Spend

$0.00339 measured — 2,277/916 prompt/completion tokens for Genesis 1:1 and
3,280/802 for Deuteronomy 6:4, priced at the documented `deepseek-chat` list
rates. Cap was $0.10.
