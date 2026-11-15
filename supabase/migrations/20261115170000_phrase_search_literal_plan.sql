-- Phrase search: build the adjacency statement from literals, not parameters.
--
-- The first version (`20261115140000_phrase_search.sql`) passed the gap,
-- the limit and the candidate numbers to `EXECUTE ... USING`. That is correct
-- SQL, but it cost an order of magnitude: with `word_index between prev + 1 and
-- prev + 1 + $3` as a parameter comparison the planner cannot turn the join into
-- an equality on the fourth column of
-- `hebrew_occurrences_verse_word_index_key (book, chapter, verse, word_index)`,
-- and the number filters could not be folded into the index conditions either.
-- The same statement with the values written out ran in ~170 ms against
-- ~1.7 s (and one 9.5 s outlier) for the worst pair of very common words.
--
-- So the generated statement now carries no parameters but the book order:
--   * gap 0 (the only value the application asks for) is emitted as
--     `next.pos = prev.pos + 1`, an equality the composite index can use;
--   * a non-zero gap is emitted as `between prev + 1 and prev + 1 + <gap>` with
--     the gap as an integer literal, so near adjacency stays available and is
--     still planned with a constant;
--   * candidate numbers are emitted as `array['H3117','H3118']::text[]` after
--     each is checked against `^[HGA][0-9]{1,5}$` — the only values that can
--     reach here are the ones the lexicon catalogue produced, and the check
--     makes that a guarantee rather than an assumption.
--
-- Nothing about the answer changes: same components, same adjacency, same
-- article requirement, same columns, same signature. This is a plan fix.

create or replace function public.search_phrase_tokens(
  p_language text,
  p_components jsonb,
  p_anchor integer,
  p_book_order text[],
  p_max_gap integer default 0,
  p_limit integer default 200
) returns setof jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  n integer := jsonb_array_length(p_components);
  gap integer := greatest(coalesce(p_max_gap, 0), 0);
  lim integer := greatest(coalesce(p_limit, 1), 1);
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
    -- CORRECTION (2026-11-15): the reason first written here — “Aramaic is
    -- served from a union view whose positions are not contiguous for 193 of
    -- 268 verses” — was false. The 193 figure belongs to the standalone
    -- `aramaic_occurrences` table, which no adjacency path reads; the union has
    -- zero holes, and Aramaic verses are served contiguously from
    -- `hebrew_occurrences` (23,213 verses, none non-contiguous). Aramaic
    -- phrase search therefore works through the Hebrew table and is not
    -- refused for non-contiguity. See
    -- 20261115180000_phrase_search_total_and_offset.sql and
    -- docs/REMAINING_TASKS.md (“Aramaic phrase search”).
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

  -- One JSON token object per component, in phrase order.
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
    'select jsonb_build_object(''book'', t%s.book, ''chapter'', t%s.chapter, ''verse'', t%s.verse, ''tokens'', jsonb_build_array(%s)) %s where %s order by array_position($1::text[], t%s.book), t%s.chapter, t%s.verse, t%s.%I limit %s',
    anchor, anchor, anchor,
    array_to_string(select_parts, ', '),
    from_sql,
    array_to_string(where_parts, ' and '),
    anchor, anchor, anchor, anchor, pos_col, lim
  );

  return query execute sql using p_book_order;
end;
$$;

comment on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer) is
  'Adjacent-token phrase search over hebrew_occurrences / greek_occurrences. Components are candidate Strong''s-number lists resolved by the caller; the function only finds consecutive positions and returns the matched tokens. SECURITY INVOKER: the caller''s RLS applies.';
