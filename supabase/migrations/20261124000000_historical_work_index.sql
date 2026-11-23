-- The library index needs one row per work, not one per section. The reader
-- used to page through every readable historical_texts row (about 9,400 rows,
-- ten PostgREST round trips) and group in JavaScript. This function performs
-- the same grouping in one statement and returns the same five columns the
-- index displays, plus the section count.
--
-- The predicates mirror app/scholar/historical-texts/data.ts:
--   import_key is not null        -- pre-provenance duplicates are not works
--   prose_length is null or > 0   -- stored appendix/furniture rows are not sections
--
-- Idempotent: safe to re-apply.
create or replace function public.historical_work_index()
returns table (
  author text,
  work_title text,
  era text,
  century integer,
  author_dates text,
  sections bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    h.author,
    h.work_title,
    h.era,
    h.century,
    h.author_dates,
    count(*)::bigint as sections
  from public.historical_texts h
  where h.import_key is not null
    and (h.prose_length is null or h.prose_length > 0)
  group by h.author, h.work_title, h.era, h.century, h.author_dates
  order by h.author, h.work_title;
$$;

revoke all on function public.historical_work_index() from public;
grant execute on function public.historical_work_index() to anon, authenticated, service_role;
