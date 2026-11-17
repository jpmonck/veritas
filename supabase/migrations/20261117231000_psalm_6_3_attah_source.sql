-- D2 of the 2026-11-17 contradiction triage: the source text lost a letter.
--
-- Psalms 6:3 (the English numbering; the corpus stores Leningrad 6:4) reads
-- וְ/אַתָּה יְהוָה עַד מָתָי. Two stores carry it, and both are damaged:
--
--   · `hebrew_occurrences` word 4 holds `ו/את` — the final ה of אַתָּה is
--     missing and the points are absent. That row is the app's only source of
--     the verse's Hebrew: `biblical_texts` and `enhanced_biblical_texts` have
--     no Psalms 6 rows, and the verifier assembles a verse from exactly these
--     token forms.
--   · `cached_translations.original_text` for Psalms 6:3 was written from that
--     row, so it repeats the defect (`… מְאֹד ו/את יְהוָה עַד מָתָי`). The
--     English ("but you, O LORD—how long?") and the insight are right; only the
--     stored source is wrong.
--
-- Repairing either store alone would not hold: a regeneration triggered by
-- `needsRegeneration` re-derives the source from the occurrence rows, so the
-- corpus token has to be corrected first. The form is restored exactly as this
-- corpus spells the same token in its one bare occurrence (`וְ/אַתָּה`), and
-- the occurrence's own `context_window` is corrected with it.
--
-- The cached row keeps every metadata key: the flag is added with a jsonb
-- merge (`metadata || …`), never a read-modify-write. No `sourceTextHash` is
-- stamped, because the English was generated from the defective source and a
-- hash of the corrected text would claim it was not. The generation-time hash
-- the row already carries is left untouched, matching
-- `persistSourceTextAudit` in `app/api/translation/ai/route.ts`.
--
-- Idempotent: both statements are guarded on the damaged value, so a re-run
-- matches zero rows.
--
-- Not repaired here (same damaged spelling, outside the audited row; recorded
-- for the next sweep):
--   1 Samuel 24:19 — H859, the same missing ה
--   2 Kings 16:17  — H853, the points are missing but the letters are right

-- Selected by the tables' own keys, not by a generated id: the occurrence by
-- its (book, chapter, verse, word_index) unique key, the cached row by the
-- tuple `save_cached_translation` upserts on.

update public.hebrew_occurrences
set form = replace(form, 'ו/את', 'וְ/אַתָּה'),
    context_window = case
      when context_window is null then null
      else replace(context_window, 'ו/את', 'וְ/אַתָּה')
    end
where book = 'Psalms'
  and chapter = 6
  and verse = 4
  and word_index = 4
  and form = 'ו/את';

update public.cached_translations
set original_text = replace(original_text, 'ו/את', 'וְ/אַתָּה'),
    metadata = metadata || '{"needsRegeneration": true}'::jsonb,
    updated_at = now()
where reference = 'Psalms 6:3'
  and source_language = 'hebrew'
  and ui_language = 'en'
  and translation_style = 'theological'
  and generation_mode = 'auto'
  and original_text like '%ו/את%';
