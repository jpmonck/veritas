-- The phrase total counts VERSES, not match rows.
--
-- `20261115180000_phrase_search_total_and_offset.sql` added `count(*) over ()`
-- as `total`, and the UI prints it as “N verses contain this phrase”. But the
-- match set is one row per occurrence of the phrase, and a verse can carry the
-- same phrase twice. Measured 2026-11-15 on H3068 + H430: 903 rows, **828**
-- distinct verses (book, chapter, verse). So the heading overstated the count
-- by 75 for the commonest pair — a number the reader would take as a verse
-- count and that was really an occurrence count.
--
-- The fix is in the same statement, not a second query: the matched rows are
-- deduplicated to one row per verse (keeping the leftmost occurrence, which is
-- the one whose token order the citation shows) and the window count runs over
-- the deduplicated set, before OFFSET/LIMIT. `p_offset` / `p_limit` therefore
-- page a list of verses, and `total` is the length of that list.
--
-- Everything else is unchanged: same components, same adjacency joins, same
-- anchor tokens, same signature, same `total` key on each row.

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

  -- `distinct on` keeps the leftmost occurrence of the phrase in each verse;
  -- the outer window counts those rows, so `total` is a count of verses. The
  -- deduplicated inner sort is by book text, and the outer one is canonical
  -- (`array_position`), so page boundaries stay in reading order.
  sql := format(
    'with matched as (select t%s.book as book, t%s.chapter as chapter, t%s.verse as verse, '
    || 't%s.%I as pos, jsonb_build_array(%s) as tokens %s where %s), '
    || 'one_per_verse as (select distinct on (book, chapter, verse) book, chapter, verse, pos, tokens '
    || 'from matched order by book, chapter, verse, pos) '
    || 'select jsonb_build_object(''book'', book, ''chapter'', chapter, ''verse'', verse, '
    || '''tokens'', tokens, ''total'', count(*) over ()) from one_per_verse '
    || 'order by array_position($1::text[], book), chapter, verse, pos offset %s limit %s',
    anchor, anchor, anchor, anchor, pos_col,
    array_to_string(select_parts, ', '),
    from_sql,
    array_to_string(where_parts, ' and '),
    off, lim
  );

  return query execute sql using p_book_order;
end;
$$;

comment on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer, integer) is
  'Adjacent-token phrase search over hebrew_occurrences / greek_occurrences. Components are candidate Strong''s-number lists resolved by the caller; the function finds consecutive positions, keeps one row per verse (the leftmost occurrence) and returns the matched tokens plus `total`, a window count of distinct verses over the whole set, before offset/limit. Aramaic verses are reachable through hebrew_occurrences, whose positions are contiguous for all 23,213 verses. SECURITY INVOKER: the caller''s RLS applies.';
