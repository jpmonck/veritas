-- 20261122120000_historical_texts_prose_length.sql
--
-- Purpose
--   CCEL volumes end with auto-generated navigation furniture: an "Indexes"
--   heading, an "Index of Scripture References", a "Visible links" list, a
--   "References" list of file:/// URLs, a "FOOTNOTES" block. The original
--   chunked importer stored the whole volume, appendix included, so the
--   historical-text reader rendered those rows as if they were text.
--
--   `prose_length` records how much of `full_text` is the work's own prose:
--     NULL  -> the whole row is prose (the normal case, and the default for
--              every row not touched below)
--     0     -> the row is entirely appendix/navigation furniture; it is not a
--              reading unit and the reader must not count or open it
--     n > 0 -> render full_text[1..n] and ignore the rest (a chunk whose tail
--              is an appendix; the real prose before it is preserved)
--
--   This is deliberately reversible: `update historical_texts set prose_length
--   = null where ...` restores the raw stored text. No row is deleted and no
--   `full_text` byte is rewritten.
--
--   The column is additive and idempotent. The data backfill targets the works
--   measured on 2026-11-22 and derives each boundary from the source's own
--   marker, so re-running changes nothing. Counts and evidence:
--   docs/audits/2026-11-22-index-appendix-quarantine.md.

alter table public.historical_texts
  add column if not exists prose_length integer;

comment on column public.historical_texts.prose_length is
  'Characters of full_text that are the work''s own prose. NULL = whole row is prose; 0 = entirely appendix furniture (excluded by the reader); n > 0 = truncate at n. Reversible: set back to NULL to restore the raw text.';

-- 1. Wholly-appendix rows. These ranges are the contiguous tails measured on
--    2026-11-22: the row after the boundary through the end of each work.
update public.historical_texts
set prose_length = 0
where import_key is not null
  and prose_length is null
  and (
    (work_title = 'Summa Theologica' and book_number between 754 and 819)
    or (work_title = 'Commentary on Romans' and book_number between 75 and 93)
    or (work_title = 'Summa Contra Gentiles' and book_number between 89 and 104)
    or (work_title = 'Enchiridion' and book_number between 11 and 13)
    or (work_title = 'On Christian Doctrine' and book_number = 21)
    or (work_title = 'Institutes of the Christian Religion' and book_number between 101 and 102)
  );

-- 2. Boundary rows: a chunk that begins with the work's prose and ends in the
--    appendix. Keep the prose prefix, trimming the separator rule and the
--    whitespace that precedes the heading. Each marker is the source's own
--    heading; the condition is false on an unrelated row, so this is a no-op
--    anywhere the source shape differs.

-- Summa Theologica book 753: "...common law." then the Indexes heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('Indexes' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Summa Theologica' and book_number = 753
  and position('Indexes' in full_text) > 0;

-- Commentary on Romans book 74: the subscription ("Sent to the Romans ...")
-- then "END OF THE NEW TRANSLATION", the separator and the Indexes heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('END OF THE NEW TRANSLATION' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Commentary on Romans' and book_number = 74
  and position('END OF THE NEW TRANSLATION' in full_text) > 0;

-- Summa Contra Gentiles book 88: the translator's closing essay "...Development
-- of Doctrine." then the Indexes heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('Indexes' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Summa Contra Gentiles' and book_number = 88
  and position('Indexes' in full_text) > 0;

-- Enchiridion book 10: chapter 122 ("...on Faith, Hope, and Love.") then the
-- Indexes heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('Indexes' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Enchiridion' and book_number = 10
  and position('Indexes' in full_text) > 0;

-- On Christian Doctrine book 20: "...End of - On Christian Doctrine" then the
-- Indexes heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('Indexes' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'On Christian Doctrine' and book_number = 20
  and position('Indexes' in full_text) > 0;

-- On the Incarnation book 8: the work ends at "Amen."; the separator is
-- followed by the endnote citations [68]-[71] and then the Indexes heading, so
-- the cut is at the separator, not at "Indexes".
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('________' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'On the Incarnation' and book_number = 8
  and position('________' in full_text) > 0;

-- Table Talk book 40: "...let us not abolish it." / "THE END" then the Indexes
-- heading.
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('Indexes' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Table Talk' and book_number = 40
  and position('Indexes' in full_text) > 0;

-- Institutes of the Christian Religion book 100: the work ends "...what we need
-- from Christ." then the FOOTNOTES block (an endnote list, no URLs).
update public.historical_texts
set prose_length = length(regexp_replace(
  substr(full_text, 1, position('FOOTNOTES' in full_text) - 1), '[\s_]+$', ''
))
where import_key is not null and prose_length is null
  and work_title = 'Institutes of the Christian Religion' and book_number = 100
  and position('FOOTNOTES' in full_text) > 0;
