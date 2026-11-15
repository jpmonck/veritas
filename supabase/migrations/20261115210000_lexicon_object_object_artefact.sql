-- The Hebrew and Aramaic lexicon carry a literal `[object Object]` in
-- `definition`, where a real source string belonged.
--
-- Cause: `scripts/import-hebrew-curated.ts` built the definition with
-- `Source: ${entry.source}` on a node that is an object in the source XML, and
-- `cleanHtml` joined array/object children with `join(' ')`, which stringifies
-- an object the same way. The real source text was never stored for those rows,
-- so the field is omitted rather than reconstructed — the rule is "print the
-- real source string or omit the field", never `[object Object]`.
--
-- Measured before this migration (2026-11-15):
--   hebrew_words   6,947 rows with `Source: [object Object]`,
--                    44 rows with `Usage: [object Object],...`,
--                 159,781 removable characters in total (8,724 rows).
--   aramaic_words    611 rows, 14,053 removable characters (674 rows).
--   greek_words        0 rows.
--
-- The readers were already showing it (`app/words/[strongs_number]`,
-- `components/lexicon-entry.tsx`) and the AIV prompt printed it verbatim.
--
-- Code fixes that keep it from coming back:
--   * the importer recurses instead of joining object nodes;
--   * `stripLexiconArtefacts` in `lib/aiv/prompt.ts` strips it at render time,
--     so an un-migrated database cannot inject it into a paid prompt.
--
-- Idempotent: the WHERE clause matches only rows that still carry the artefact,
-- so a re-run updates nothing.

update public.hebrew_words
set definition = btrim(
      regexp_replace(
        regexp_replace(definition, '\s*Source:\s*\[object Object\]', '', 'g'),
        '\[object Object\]\s*,?\s*',
        '',
        'g'
      )
    )
where definition like '%[object Object]%';

update public.aramaic_words
set definition = btrim(
      regexp_replace(
        regexp_replace(definition, '\s*Source:\s*\[object Object\]', '', 'g'),
        '\[object Object\]\s*,?\s*',
        '',
        'g'
      )
    )
where definition like '%[object Object]%';
