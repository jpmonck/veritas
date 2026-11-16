# Greek transliteration repair, source fingerprint, and regeneration (2026-11-16)

Runs on top of the Greek source-text repair (`1107e4b`). HEAD at start: `d99fd56`.
Project `quxkresmbyfgfzaemadj`, table `public.cached_translations`.

## 1. Transliteration disagreement, before the repair of that column

Measured over the 7,579 English/Greek rows with the derived transliteration from
`greek_occurrences` (joined to `greek_words.transliteration`) ordered by
`position`, i.e. the same oracle the source-text repair used.

| class | rows | meaning |
| --- | --- | --- |
| `repair-count` | 6,094 | word count differed because the source repair added/removed tokens |
| `repair-content` | 426 | same token count, words in the wrong order (stale fragment) |
| `preexisting-count` | 2 | mismatched before the repair too (Luke 24:7, Luke 9:27) |
| `current` | 1,056 | already equal to the derived value |
| `out-of-scope` | 1 | Luke 22:20, `foreign-tokens`, not aligned by design |

Stale because of the source repair: 6,520. Pre-existing: 2 (plus the 1
out-of-scope row that was never in the repair set).

## 2. Transliteration write

Staged like the source-text repair: `_greek_translit_plan` (6,522 rows
upserted over REST with a 30 s abort per request), then one

```sql
update public.cached_translations c
   set transliteration = p.derived_transliteration
  from public._greek_translit_plan p
 where c.id = p.id
   and c.transliteration is distinct from p.derived_transliteration
```

First on 10 rows (`_greek_translit_proof`), then the remaining 6,512.

- Rows updated: exactly 6,522 (10 + 6,512). Re-running the same update: 0 rows.
- `other_columns_sha256` recorded per row before the write; 0 rows changed any
  other column, including `updated_at` and `metadata`.
- `translation` sha256 over the 7,579 rows before and after:
  `ca2f4ffc185b72bc885d78f888b4e4661a73783e6a14e37759fdca7f01467987`
  (identical, computed in SQL as `bytea` concatenation because `chr(0)` is not
  a legal text character in `digest`).
- `original_text` sha256 over the 6,522 rows before and after:
  `4e2c53cb6f53c081d5556555f0c65a79ff094af29284eb6bb95319e8f10343cb`
  (identical).
- Snapshot for exact restoration: `2026-11-16-greek-transliteration-backup.json`
  (pre-write values + derived values + per-row other-column hash),
  `2026-11-16-greek-transliteration-inventory.json` (full 7,579-row measurement).
- `updated_at` was never used as a liveness signal; every result was read back.

Residual word-count differences after the write (3 rows, all explained):
Acts 17:19 and Acts 17:22 have G697 Ἄρειος Πάγος transliterated as
`Areios Pagos` (two words for one lemma, twice in 17:19); Luke 22:20 is the
`foreign-tokens` row, untouched.

## 3. `metadata.sourceTextHash`

`lib/aiv/source-text.ts`:

- `sourceTextHash(text)` — sha256 over the exact `original_text` string sent to
  the model (hex, 64 chars).
- `aivSourceTextStamp(originalText)` — the `{ sourceTextHash }` fragment written
  into `metadata`, next to `aivPromptStamp(...)`.
- `aivSourceTextProvenance(metadata, storedOriginalText)` — the single reader
  used by tests and the regeneration runner:
  - `current` — stamp present and equal to the hash of the stored text;
  - `superseded` — stamp present, text changed afterwards (e.g. this repair);
  - `legacy` — no stamp, or malformed (never an error).
    The 29,372 older English rows read as `legacy`, by design; nothing was
    backfilled.

The write path stamps it in `saveCachedTranslation` in
`app/api/translation/ai/route.ts`; the row is written once, so the stamp always
describes the text that produced the translation. Tests:
`tests/services/aiv-source-text.test.ts` and the route tests in
`tests/api/translation-ai-route.test.ts`.

## 4. Regeneration

Every row went through `app/api/translation/ai/route.ts` in-process, exactly as
the reader calls it, with `x-aiv-regenerate: $AIV_REGENERATE_SECRET` (timing-safe
compare) so the cached row is rebuilt instead of served. Prompt, verifier and
cache writer are unchanged; AIV remains English-only.

Resumability: `public._aiv_regen_target` (6,522 ids) and
`public._aiv_regen_progress` (one row per id: `done`/`failed`, attempts,
tokens, grade before/after, error). A single-writer lock file
(`/tmp/aiv-regen.lock`, pid-checked) refuses a second concurrent run — it fired
once, when an identical invocation was started twice.

- Regenerated: 6,520 of 6,522.
- Failed: 2 — Acts 20:4 and Revelation 18:12, `502 AI response was not a usable
  translation` on 3 attempts. Left un-regenerated (legacy metadata) rather than
  writing partial output.
- Every regenerated row: `metadata.sourceTextHash` current for its stored
  `original_text` (6,520/6,520), `metadata.promptVersion = aiv-3`, and a fresh
  `metadata.verification` report with `origin: generated` and
  `reportIsCurrent` true.

Grade distribution over the 6,522 target rows:

| grade | before | after |
| --- | --- | --- |
| `verified` | 3 | 3,155 |
| `partially_verified` | 3 | 2,170 |
| `contradicted` | 2 | 1,184 |
| `unverified` | 0 | 11 |
| `none` (no report) | 6,514 | 2 |

The 916 `foreign-tokens` rows were **not** regenerated. Their `original_text`
is still cross-verse contaminated (Mark 12:31 carries 1 Corinthians 12:31
vocabulary), so a regeneration would spend money translating the wrong text and
overwrite the evidence that it is wrong. All 1,057 excluded English/Greek rows
show 0 rows stamped and 0 rows whose `updated_at` moved.

Spend: 10,271,575 prompt + 6,597,700 completion tokens = **$10.03** at the
documented DeepSeek list prices ($0.27/M in, $1.10/M out). Measured average
$0.00154/row.
