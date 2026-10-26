# Remaining Tasks

Last measured 2026-10-26. Earlier versions of this file carried figures that were
never measured; treat any number here as dated unless it names its command.

## Measured state of the corpus

From `npm run audit:occurrences -- --lexicon --scope=database` (live, read-only):

| Corpus | Rows | Strong's | Definition | Positioned | Non-contiguous verses |
| --- | --- | --- | --- | --- | --- |
| Greek | 142,096 | 100% | 100% | 100% | 0 of 7,958 |
| Hebrew | 305,507 | 98.1% | 98.1% | 100% | 0 of 23,213 |
| Aramaic | 4,305 | 100% | 100% | 100% | 193 of 268 (known partial table) |

Lexicon tables: `greek_words` 5,699; `hebrew_words` 8,724; `aramaic_words` 674 —
each with a Strong's number and a real definition.

**The old "only 30% of lexicon data complete" claim is false.** The real gap is
5,951 Hebrew occurrence rows (1.9%) with no `hebrew_word_id`, mostly fused
preposition + pronominal forms, which therefore carry no Strong's number or
gloss. Position-only audits do not see this. Word-based cross-references were
deferred on a statistic that did not exist; the deferral is re-evaluated below.

## Done

1. Mistral embeddings — semantic search functional.
2. Transliteration — Greek/Hebrew/Aramaic.
3. Cross-references database.
4. Systematic agent.
5. Historical agent (data path now repaired, see below).
6. ElevenLabs voice with voice toggle and audio player; audio caching hardened
   2026-10-26 (key includes output format and resolved voice, RLS tightened to
   service-role only, re-runnable migration).
7. Textus Receptus provenance — 16 KJV-only verses served from Scrivener 1894
   with `text_base`, fail-closed guard, and reader-facing base-text badges.
8. Read-only integrity audit role (`veritas_audit_ro`) plus a daily GitHub
   Actions workflow.
9. Per-edition versification: the 16 critical-text omissions are derived from
   TAGNT's own edition columns rather than a hardcoded list.

## Remaining

### 1. Hebrew occurrence lexicon links 🟡
5,951 rows across 4,802 verses have no `hebrew_word_id`. Fused forms need
splitting or an explicit "no lexicon entry" state so they are distinguishable
from unimported data. Until then, gloss-dependent features silently render
nothing for those words.

### 2. Aramaic standalone contiguity 🟡
193 of 268 verses are non-contiguous in `aramaic_occurrences`; the served union
masks this with 525 backfilled Hebrew words. Either complete the table or make
the union the documented source of truth and stop presenting the standalone
table as authoritative.

### 3. CCEL historical texts 🟢 (unblocked, run by hand)
The importer is rewritten (idempotent `import_key`, provenance on every row,
fail-closed parsing, resume, dry-run). **12 works are importable today**; before
2026-10-26 the catalog advertised 17 while only 5 URLs served real text — the
rest were "Work info" landing pages, dead links, or (for three Gutenberg IDs)
an entirely different book. The importer now refuses all three classes instead
of storing them.

Run `supabase/migrations/20261026110000_historical_texts_provenance.sql` and
`supabase/migrations/20261026150000_purge_wrong_book_historical_rows.sql`
(the latter deletes 50 already-stored bad rows), then
`npm run import:ccel -- --batch --dry-run`. See `docs/guides/CCEL_IMPORT_GUIDE.md`.
Do not run `scripts/cleanup-duplicate-historical-texts.ts`.

Still unresolved (each needs a standalone edition found and validated, not a
pattern guess): On the Trinity, Homilies on John, Proslogion, Grace Abounding,
Sinners in the Hands of an Angry God. Three more have whole-work downloads that
are the wrong *scope* — the combined Confessions+Enchiridion volume, NPNF1-14
(John + Hebrews), and Anselm's four-work collection.

### 4. Word-based cross-references 🟡 (unblocked)
Now justified: Greek is complete and Hebrew is 98.1% linked, so the earlier
"wait for 70%" gate is satisfied. Remaining constraint is the 5,951 unlinked
Hebrew rows, which will simply produce no candidates.

### 5. Personal lexicon 🟡 (phase 1 landed)
Per-user glosses and suppressions with personal-first display, core as fallback,
layer attribution on every sense. Remaining: `override` (sparse field overrides)
and `split` (multi-sense with lineage and revisions). See
`docs/planning/personal-lexicon-and-voice-capture.md`.

### 6. Voice capture 🟢 (designed, not built)
Phonetic capture plus user annotation. Not ASR transcription: general speech
models fabricate fluent text from non-speech, so the canonical record must be
the sound layer and the user's own glosses. See the planning doc.

### 7. API spend controls 🟡 (enforced in code; migration pending)
A `proxy.ts` guard now applies a durable Postgres fixed-window quota to every
paid route (voice, content, research, theologian, translation, devotional,
embeddings), with a shared anonymous daily ceiling per policy so an IP pool
cannot mint fresh quota. Read-only corpus routes stay public and skip the auth
round trip. Voice generation now requires a signed-in owner; translation-cache
admin routes require an `ADMIN_USER_IDS` allowlist that fails closed; commentary
feedback is body- and field-bounded.

Still required from the operator:
- apply `20261026130000_api_rate_limits.sql` (until then the limiter runs in
  per-instance fallback, which is a speed bump, not a quota);
- set `RATE_LIMIT_HASH_SALT` and `ADMIN_USER_IDS`;
- schedule `select public.prune_api_rate_limits();` daily;
- open signup has no CAPTCHA, so per-user quotas remain self-service.

## Pending migrations (run by hand, in order)

All are re-runnable. `20261026130000` and `20261026140000` are required for the
security work to be real rather than advisory.

```
20261026100000_audio_cache_hardening.sql
20261026110000_historical_texts_provenance.sql
20261026120000_personal_lexicon.sql
20261026130000_api_rate_limits.sql
20261026140000_sermon_runs_rls_and_audio_bucket.sql
```

## Re-evaluated priorities

Word-based cross-references rise, because the blocking statistic was wrong.
Aramaic contiguity and Hebrew lexicon links are data-quality work that no
feature flag can hide. API spend control outranks all feature work.
