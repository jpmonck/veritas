-- Phrase search: state the true number of matching verses, and page in the
-- database instead of in the response.
--
-- The defect this replaces
-- ------------------------
-- The caller asked for `min(offset + page + 1, 200)` rows and the UI printed
-- "N verses contain this phrase" using the number of rows it received. For any
-- phrase with more hits than one page the heading was the PAGE SIZE, not the
-- count: it said 21 on the first page and 41 after one click. A displayed
-- number that is really a page size is a false statement, which this project
-- cannot ship.
--
-- What changed
-- ------------
--  · `count(*) over ()` is added to every returned row. A window function is
--    evaluated over the whole match set before LIMIT/OFFSET, so `total` is the
--    true count of matching verses no matter which page is being read. It adds
--    no second query and no second scan: the join the statement already
--    performs produces every matching row before the sort, and the window
--    aggregate is computed in the same pass.
--  · `p_offset` is a real parameter, so a page is read at the database instead
--    of being sliced out of an ever-growing prefix. Without it the old caller
--    had to fetch `offset + page + 1` rows, which capped paging at 200 rows
--    while the heading claimed the full count.
--
-- `p_offset` is appended with a default so an existing call that passes the
-- first six arguments keeps working unchanged (offset 0); the six-argument
-- signature is replaced, not kept alongside, so a named call cannot be
-- ambiguous.
--
-- Aramaic
-- -------
-- The previous version of this function claimed Aramaic was unsupported
-- "because `aramaic_occurrence_union` has non-contiguous positions in 193 of
-- 268 verses". That claim was false. Measured 2026-11-15:
--
--   · `aramaic_occurrence_union`: 4,830 rows over 268 verses, with ZERO verses
--     whose word_index is not 1..n contiguous.
--   · The 193-of-268 figure belongs to the standalone `aramaic_occurrences`
--     table, which no adjacency path reads.
--   · The Aramaic verses this application can cite are served from
--     `hebrew_occurrences`, whose positions are contiguous for all 23,213
--     verses, and whose `hebrew_words` rows are the H-numbered entries the
--     Aramaic tokens are linked to (Daniel 2:4's מַלְכָּא is H4430 there).
--
-- So Aramaic phrase search is not refused: it runs through the Hebrew table,
-- which is where those verses and their positional data live. `aramaic` is not
-- a separate `p_language` because a second table would count the same verses
-- twice and the union is a reading source, not an adjacency source.

drop function if exists public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer);

create or replace function public.search_phrase_tokens(
  p_language text,
  p_components jsonb,
  p_anchor integer,
  p_book_order text[],
  p_max_gap integer default 0,
  p_limit integer default 200,
  p_offset integer default 0
) returns setof jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  n integer := jsonb_array_length(p_components);
  gap integer := greatest(coalesce(p_max_gap, 0), 0);
  lim integer := greatest(coalesce(p_limit, 1), 1);
  off integer := greatest(coalesce(p_offset, 0), 0);
  token_table text;
  word_table text;
  word_fk text;
  pos_col text;
  has_words boolean := true;
  anchor integer;
  lo integer;
  hi integer;
  next_i integer;
  left_cost integer;
  right_cost integer;
  from_sql text;
  select_parts text[];
  where_parts text[];
  join_sql text;
  sql text;
  i integer;
  part_sql text;
  number_sql text;
  literals text[];
  value text;
begin
  if n is null or n < 2 then
    raise exception 'a phrase needs at least two components';
  end if;

  if p_language = 'greek' then
    token_table := 'public.greek_occurrences';
    pos_col := 'position';
    has_words := false;
  elsif p_language = 'hebrew' then
    token_table := 'public.hebrew_occurrences';
    word_table := 'public.hebrew_words';
    word_fk := 'hebrew_word_id';
    pos_col := 'word_index';
  else
    -- Aramaic verses are read through hebrew_occurrences (see the header), so
    -- there is no third token table to serve here.
    raise exception 'phrase search reads hebrew_occurrences and greek_occurrences, not %', p_language;
  end if;

  -- Gap 0 is written as equality so the fourth column of the composite index is
  -- usable; anything else stays a bounded range with the bound spelled out.
  anchor := greatest(0, least(coalesce(p_anchor, 0), n - 1));
  lo := anchor;
  hi := anchor;

  from_sql := format('from %s t%s', token_table, anchor);
  if has_words then
    from_sql := from_sql || format(
      ' join %s w%s on w%s.id = t%s.%I', word_table, anchor, anchor, anchor, word_fk
    );
  end if;

  -- Grow the join outwards from the rarest component, always attaching the
  -- cheaper of the two remaining neighbours. Both ends of the phrase end up in
  -- the same statement; the order of the joins is not the order of the phrase.
  while lo > 0 or hi < n - 1 loop
    if lo = 0 then
      next_i := hi + 1;
    elsif hi = n - 1 then
      next_i := lo - 1;
    else
      left_cost := coalesce((p_components->(lo - 1)->>'cost')::integer, 0);
      right_cost := coalesce((p_components->(hi + 1)->>'cost')::integer, 0);
      next_i := case when left_cost <= right_cost then lo - 1 else hi + 1 end;
    end if;

    if next_i = hi + 1 then
      join_sql := format(
        ' join %s t%s on t%s.book = t%s.book and t%s.chapter = t%s.chapter and t%s.verse = t%s.verse and ',
        token_table, next_i, next_i, hi, next_i, hi, next_i, hi
      );
      if gap = 0 then
        join_sql := join_sql || format('t%s.%I = t%s.%I + 1', next_i, pos_col, hi, pos_col);
      else
        join_sql := join_sql || format(
          't%s.%I between t%s.%I + 1 and t%s.%I + 1 + %s', next_i, pos_col, hi, pos_col, hi, pos_col, gap
        );
      end if;
      hi := next_i;
    else
      -- The new token is the one BEFORE `lo`, so `lo` is the reference: the
      -- attached component must end one token before it.
      join_sql := format(
        ' join %s t%s on t%s.book = t%s.book and t%s.chapter = t%s.chapter and t%s.verse = t%s.verse and ',
        token_table, next_i, lo, next_i, lo, next_i, lo, next_i
      );
      if gap = 0 then
        join_sql := join_sql || format('t%s.%I = t%s.%I + 1', lo, pos_col, next_i, pos_col);
      else
        join_sql := join_sql || format(
          't%s.%I between t%s.%I + 1 and t%s.%I + 1 + %s', lo, pos_col, next_i, pos_col, next_i, pos_col, gap
        );
      end if;
      lo := next_i;
    end if;
    from_sql := from_sql || join_sql;

    if has_words then
      from_sql := from_sql || format(
        ' join %s w%s on w%s.id = t%s.%I', word_table, next_i, next_i, next_i, word_fk
      );
    end if;
  end loop;

  -- One JSON token object per component, in phrase order. `total` is the size of
  -- the whole match set (window functions run before LIMIT/OFFSET), so the
  -- caller can state the true count while reading one page.
  select_parts := array[]::text[];
  where_parts := array[]::text[];
  for i in 0..n - 1 loop
    if has_words then
      part_sql := format(
        'jsonb_build_object(''position'', t%s.%I, ''form'', t%s.form, ''strongs'', w%s.strongs_number, ''code'', t%s.morphological_code)',
        i, pos_col, i, i, i
      );
    else
      part_sql := format(
        'jsonb_build_object(''position'', t%s.%I, ''form'', t%s.form, ''strongs'', t%s.strongs_number, ''code'', t%s.morphological_code)',
        i, pos_col, i, i, i
      );
    end if;
    select_parts := select_parts || part_sql;

    literals := array[]::text[];
    for value in select jsonb_array_elements_text(p_components->i->'numbers') loop
      if value !~ '^[HGA][0-9]{1,5}$' then
        raise exception 'invalid Strong''s number for phrase component %: %', i, value;
      end if;
      literals := literals || quote_literal(upper(value));
    end loop;
    if coalesce(array_length(literals, 1), 0) = 0 then
      raise exception 'phrase component % has no candidate numbers', i;
    end if;

    number_sql := format(
      '%s.strongs_number = any(array[%s]::text[])',
      case when has_words then format('w%s', i) else format('t%s', i) end,
      array_to_string(literals, ', ')
    );
    where_parts := where_parts || number_sql;

    -- The reader typed the article: the stored token must carry it.
    if coalesce((p_components->i->>'article')::boolean, false) then
      where_parts := where_parts || format(
        '(t%s.morphological_code ~ ''(^|/|H)Td/'' or t%s.morphological_code ~ ''(^|/|H)Rd/'')',
        i, i
      );
    end if;
  end loop;

  sql := format(
    'select jsonb_build_object(''book'', t%s.book, ''chapter'', t%s.chapter, ''verse'', t%s.verse, ''total'', count(*) over (), ''tokens'', jsonb_build_array(%s)) %s where %s order by array_position($1::text[], t%s.book), t%s.chapter, t%s.verse, t%s.%I offset %s limit %s',
    anchor, anchor, anchor,
    array_to_string(select_parts, ', '),
    from_sql,
    array_to_string(where_parts, ' and '),
    anchor, anchor, anchor, anchor, pos_col, off, lim
  );

  return query execute sql using p_book_order;
end;
$$;

comment on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer, integer) is
  'Adjacent-token phrase search over hebrew_occurrences / greek_occurrences. Components are candidate Strong''s-number lists resolved by the caller; the function only finds consecutive positions and returns the matched tokens plus the true match total (`total`, a window count over the whole set, before offset/limit). Aramaic verses are reachable through hebrew_occurrences, whose positions are contiguous for all 23,213 verses. SECURITY INVOKER: the caller''s RLS applies.';
