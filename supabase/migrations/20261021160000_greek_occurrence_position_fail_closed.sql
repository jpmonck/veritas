-- Enforce Greek position uniqueness, and refuse to report success without it.
--
-- 20261018090000_greek_occurrence_tokens.sql creates
-- greek_occurrences_verse_position_key, but only after checking for duplicates:
--
--   if not exists (select 1 from greek_occurrences
--                  where position is not null
--                  group by book, chapter, verse, position
--                  having count(*) > 1) then
--     create unique index if not exists ...
--   end if;
--
-- That is fail-open. When duplicates exist the migration does nothing: the
-- command succeeds, no index is built, and the invariant every position-based
-- read depends on - one row per token, positions 1..N with no repeats - stays
-- unenforced with no signal. The only way to discover the gap later is an
-- audit that already went wrong. 20261021120000_hebrew_occurrence_keys.sql
-- names this pattern and refuses to repeat it; this migration brings the Greek
-- side in line with that decision.
--
-- The offending positions are named in the exception, because a bare "duplicate
-- key" during index creation does not say which verse needs renumbering. The
-- scan uses GROUP BY, which counts NULLs as equal, while the index does not:
-- rows with position IS NULL are excluded explicitly, so a verse that still has
-- unpositioned legacy rows cannot make this scan report a phantom conflict.
--
-- Idempotent: on a healthy database the scan finds nothing and
-- CREATE UNIQUE INDEX IF NOT EXISTS is a no-op. On a database where the index
-- was skipped, re-running this migration raises until the duplicates are
-- resolved - it never silently skips again.
do $$
declare
  duplicate_positions text;
begin
  select string_agg(
           format('%s %s:%s position %s (%s rows)', book, chapter, verse, position, n),
           '; ' order by book, chapter, verse, position
         )
    into duplicate_positions
    from (
      select book, chapter, verse, position, count(*) as n
      from greek_occurrences
      where position is not null
      group by book, chapter, verse, position
      having count(*) > 1
      order by book, chapter, verse, position
      limit 10
    ) duplicates;

  if duplicate_positions is not null then
    raise exception
      'greek_occurrences has rows claiming the same word position: %',
      duplicate_positions
      using hint = 'Each (book, chapter, verse, position) must be unique and each verse must be a contiguous 1..N run. Remove or renumber the surplus rows, then re-run this migration. Skipping the index is not an option: it would silently leave position uniqueness unenforced.';
  end if;

  create unique index if not exists greek_occurrences_verse_position_key
    on greek_occurrences (book, chapter, verse, position);
end $$;
