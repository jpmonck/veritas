-- Attestation, compact: one row instead of a row per Strong's number.
--
-- The defect this replaces
-- ------------------------
-- `lexicon_occurrence_counts` returned one row per catalogue entry (5,699 for
-- Greek, 8,724 for Hebrew). PostgREST caps a response at its `max-rows`
-- setting — 1,000 on this project — so the client received the first 1,000
-- numbers in whatever order the aggregate produced and silently treated every
-- other entry as **unmeasured**. Measured through the deployed route: `en arche
-- en ho logos` still resolved `en` to the ghost G2258 and returned zero,
-- because G2258 was one of the 4,699 rows that never arrived.
--
-- What changed
-- ------------
-- The function returns a single `jsonb` object (`{"G2258": 0, …}`), so the row
-- cap cannot truncate the measurement. The application reads one row and gets
-- every number in it. Nothing else changes: same tables, same SECURITY
-- INVOKER, same definition of a count (linked occurrence rows, not the
-- `frequency` column).
--
-- `lexicon_form_owners` keeps its shape. It is called with the lemmas of
-- measured ghosts only (a handful), and its result is bounded by that list, so
-- the row cap cannot reach it in practice.

drop function if exists public.lexicon_occurrence_counts(text);

create function public.lexicon_occurrence_counts(p_language text)
returns table (counts jsonb)
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if p_language = 'greek' then
    return query
      select coalesce(jsonb_object_agg(c.strongs_number, c.occurrences), '{}'::jsonb)
      from (
        select gw.strongs_number, count(go.id) as occurrences
        from public.greek_words gw
        left join public.greek_occurrences go on go.greek_word_id = gw.id
        group by gw.strongs_number
      ) c;
  elsif p_language = 'hebrew' then
    -- Legacy phase-1 rows (word_index IS NULL) duplicate a positioned word, so
    -- they are excluded from every count, exactly as `positioned()` does in the
    -- catalogue service.
    return query
      select coalesce(jsonb_object_agg(c.strongs_number, c.occurrences), '{}'::jsonb)
      from (
        select hw.strongs_number, count(ho.id) as occurrences
        from public.hebrew_words hw
        left join public.hebrew_occurrences ho
          on ho.hebrew_word_id = hw.id and ho.word_index is not null
        group by hw.strongs_number
      ) c;
  elsif p_language = 'aramaic' then
    return query
      select coalesce(jsonb_object_agg(c.strongs_number, c.occurrences), '{}'::jsonb)
      from (
        select aw.strongs_number, count(ao.id) as occurrences
        from public.aramaic_words aw
        left join public.aramaic_occurrences ao
          on ao.aramaic_word_id = aw.id and ao.word_index is not null
        group by aw.strongs_number
      ) c;
  else
    raise exception 'unknown lexicon language: %', p_language;
  end if;
end;
$$;

comment on function public.lexicon_occurrence_counts(text) is
  'Linked occurrence count per Strong''s number, measured from the occurrence tables (not the frequency column), returned as ONE jsonb object so a PostgREST row cap cannot truncate it. A number absent from the object was not measured. SECURITY INVOKER.';
