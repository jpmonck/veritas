# Greek `cached_translations.original_text`: inventory, root cause, repair

Measured and applied 2026-11-15 against project `quxkresmbyfgfzaemadj`
(`veritas`). Reproduce with `scripts/repair-greek-original-text.ts`.

## What was wrong

`cached_translations.original_text` on English Greek AIV rows is not always the
verse. It is missing repeated words, and what remains is out of order:

```
John 10:23  stored   καὶ Ἰησοῦς ἐν στοᾷ ἱερῷ περιεπάτει Σολομῶνος ⸀τοῦ   (8)
            oracle   καὶ περιεπάτει ὁ Ἰησοῦς ἐν τῷ ἱερῷ ἐν τῇ στοᾷ τοῦ Σολομῶνος   (12)

2 Cor 1:7   stored   κοινωνοί βεβαία ἐλπὶς παθημάτων ⸀ὑμῶν παρακλήσεως ἡμῶν οὕτως
                    ὑπὲρ ὅτι καὶ ἐστε ⸀ὡς τῆς   (14)
            oracle   καὶ ἡ ἐλπὶς ἡμῶν βεβαία ὑπὲρ ὑμῶν εἰδότες ὅτι ὡς κοινωνοί ἐστε
                    τῶν παθημάτων οὕτως καὶ τῆς παρακλήσεως.¶   (18)
```

John 10:23 also shows the truncation's other face: `ὁ`, `τῷ`, `ἐν` (second) and `τοῦ`
survive once each instead of four separate articles/prepositions.

## Root cause

Two defects in the same read path, both since fixed in the schema but never
backfilled into the cache.

1. **One row per Strong's number per verse.** `20250108000000_greek_occurrences.sql`
   deleted duplicates and then added
   `greek_occurrences_strongs_book_chapter_verse_key`. The migration that removed
   it states the consequence in its own header
   (`20261018090000_greek_occurrence_tokens.sql`): *"The previous key kept a
   single Strong's number per verse, so a repeated article or conjunction was
   discarded."* That is the truncation: 6,096 of 6,522 repairable rows are strict
   subsets of the verse.
2. **The sort did not order those rows.** The write path already asked for
   `.order('position', { ascending: true })`, yet only **11 of 6,522** stored
   texts are in position order, so the sort was inert for them — the signature
   of `position` being NULL (NULLs sort equal, last, and PostgREST then returns
   heap order). The column was only added by
   `20250105000000_add_grammatical_analysis.sql`, and it is filled by the
   `scripts/load-stepbible-greek.ts` import; rows written outside that import
   carry no position. Against today's corpus, **3,103** of the 6,522 stored
   texts have exactly as many tokens as their verse has distinct Strong's
   numbers, and **904** are precisely the first occurrence of each — the old
   key's shape is still legible in the data.

Caveat: the corpus was re-imported from TAGNT on 2026-10-21, so today's per-verse
Strong's census is not guaranteed to equal the one the old rows were deduplicated
against. The 904 exact matches and the 11-in-6,522 ordering figure are the hard
measurements; the mechanism is the repository's own migration header, not an
inference from those counts.

Hebrew never had the per-Strong's key: `hebrew_occurrences` was keyed by
`word_index` from WLC, which is why only Greek rows carry this defect.

## Impact

- **No AIV output is affected.** The generation prompt never reads
  `original_text`. `fetchOriginalText` → `fetchWordsFromSupabase` rebuilds the
  verse from `greek_occurrences` ordered by `position`
  (`app/api/translation/ai/route.ts`), so every cached `translation` was
  produced from correct Greek.
- Affected surfaces: the reader's source-text panel, and the cached-path verifier,
  which receives `original_text` as `suppliedText`.

## Repair

Re-derived from `greek_occurrences where text_base = 'na'` ordered by `position`
via `storedOccurrenceVerses()` (the same coordinate mapping used at generation
time). 500-row batches, `is distinct from` guard, returned-count check.

| | |
| --- | --- |
| English Greek rows | 7,579 |
| Repaired | 6,522 |
| Left alone | 1,057 |
| Translation checksum before/after | `636a27bf…40a0674` (identical) |

Left alone, deliberately:

| Class | Rows | Why |
| --- | --- | --- |
| `identical` | 58 | already correct |
| `foreign-tokens` | 916 | stored token is not in the oracle verse — reported, never rewritten |
| `oracle-incomplete` | 34 | coordinate has no NA27/28 rows (versification only) |
| `mapped-display` | 32 | multi-verse join; one stored string cannot be one verse |
| `faithful-variant` | 17 | longer than the oracle but every token is in it |

Safety rules from `lib/verification/original-text.ts` are enforced: never
shorten, never invent, require a complete 1..N position run.

## Verification

- Applied state re-read from the backup: **6,522/6,522** rows now equal their
  derived text; **0** rows left old.
- `transliteration` **0** changed, `metadata` untouched, `translation` checksum
  byte-identical over the same 6,522 ids.
- Repeat run stages 0 rows and the update affects **0** rows (idempotent).
- Interaction guard: of 66 rows carrying a stored verification report, 8 were in
  the repair set; **0** change grade. No cached translation was produced from
  the faulty text, so nothing can be invalidated by the corrected `suppliedText`.
- Row counts unchanged: 29,386 total, 29,372 English; `auth.users` 5;
  `word_study_entries` 1.

## Known gap, not repaired here

`transliteration` on the 6,522 rows is still the transliteration of the *old*
scrambled text — it has one word per old token, so it no longer aligns with the
corrected Greek (John 10:23: 8 transliterated words against 12 Greek tokens).
Writing only `original_text` was a hard constraint of this repair; the pre-repair
values are preserved in `2026-11-15-greek-original-text-backup.json` (which
carries `transliteration`) so a follow-up can re-derive it from the oracle
without re-reading history.

## Artefacts

- `2026-11-15-greek-original-text-inventory.json` — all 7,579 rows, classified,
  with stored vs derived tokens. 5.2 MB.
- `2026-11-15-greek-original-text-backup.json` — the 6,522 pre-repair rows
  (`original_text`, `transliteration`, `derived`). 4.2 MB. Restore with a
  per-id `update … set original_text, transliteration`.
