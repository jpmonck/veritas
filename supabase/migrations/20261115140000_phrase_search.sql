-- Multi-word phrase search over the biblical corpus.
--
-- A phrase is a sequence of CONSECUTIVE tokens in `hebrew_occurrences` /
-- `greek_occurrences`. Nothing here maps a festival name to a verse: the
-- function only knows about token positions and the Strong's numbers the caller
-- resolved from the lexicon. If the two tokens are not adjacent in the text,
-- there is no row.
--
-- Why a function and not a PostgREST read
-- ---------------------------------------
-- PostgREST cannot join an occurrence table to itself on
-- (book, chapter, verse, position): there is no foreign key for it, and the
-- alternative — read the first word's verses, then one request per verse for
-- the neighbour — is an N+1 that a common word turns into thousands of round
-- trips. This function is one statement, built from the caller's component
-- count, and it starts from the RAREST component so the join is a handful of
-- index probes rather than a scan of the commonest word.
--
-- Indexes it relies on (all pre-existing):
--   hebrew_occurrences_word_canonical_idx (hebrew_word_id, book, chapter, verse, word_index)
--   hebrew_occurrences_verse_word_index_key (book, chapter, verse, word_index)
--   greek_occurrences_strongs_canonical_idx (strongs_number, book, chapter, verse, position)
--   greek_occurrences_verse_position_key (book, chapter, verse, position)
--   hebrew_words_strongs_number_key / greek_words_strongs_number_key
--
-- No new index is added: the anchor is chosen by frequency, and the two
-- composite indexes above already cover both halves of each join. Measured
-- plans (EXPLAIN ANALYZE, 2026-11-15): ~1.4 ms for `el shaddai` (anchor H7706,
-- 48 occurrences) and ~1.6 ms for `yom kippur` (anchor H3725, 7); the worst
-- case, both components among the ten most frequent words, is ~33 ms. See
-- docs/REMAINING_TASKS.md.
--
-- Adjacency, ordering and gaps
-- ----------------------------
-- `p_max_gap = 0` (the default and the only value the application requests)
-- means the next component starts at `position + 1`: exact adjacency. A gap is
-- only ever applied when a caller explicitly asks for it and labels the result
-- as near adjacency; a phrase claim with a hole is not the same claim.
--
-- Fused tokens
-- ------------
-- Hebrew writes the definite article and prepositions fused to the following
-- word (`הַ/כִּפֻּרִים`, `בְּ/אֵל`). A component is matched against the TOKEN's
-- lexical core, so a prefixed token still matches a bare component. When the
-- reader typed the article themselves (`yom hakippurim`), the caller sets
-- `article: true` on that component and this function additionally requires the
-- token's morphological code to carry `Td` (article) or `Rd` (preposition with
-- the article contracted into it). The stored code prefixes the whole word with
-- its language (`HTd/Ncmpa`), so the article marker is matched at a segment
-- boundary that is either the start of the code, a `/`, or the language letter
-- `H`/`A` — `ANcmsd/Td` is the Aramaic article written *after* the noun and
-- must not satisfy a prefixed article claim, which is why the marker is
-- required to be followed by `/`.
--
-- Return shape
-- ------------
-- `setof jsonb`, one object per matched verse:
--   { "book", "chapter", "verse",
--     "tokens": [ { "position", "form", "strongs", "code" }, ... ] }
-- `tokens` is the matched phrase in phrase order, one entry per component. The
-- caller turns the stored coordinate into the reader's versification
-- (`hebrew-citation.ts` / `greek-citation.ts`) and never prints `passage`.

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
    -- `aramaic_occurrences` table, which no adjacency path reads; the union and
    -- `hebrew_occurrences` both have zero holes, and Aramaic verses are served
    -- contiguously from `hebrew_occurrences`. Aramaic phrase search is not
    -- refused for non-contiguity, and the function no longer mentions it (see
    -- 20261115180000_phrase_search_total_and_offset.sql). `p_language` is
    -- still only hebrew/greek because a second table would count the same
    -- verses twice, not because Aramaic is unavailable.
    raise exception 'phrase search supports hebrew and greek, not %', p_language;
  end if;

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
        ' join %s t%s on t%s.book = t%s.book and t%s.chapter = t%s.chapter and t%s.verse = t%s.verse and t%s.%I between t%s.%I + 1 and t%s.%I + 1 + $3',
        token_table, next_i, next_i, hi, next_i, hi, next_i, hi, next_i, pos_col, hi, pos_col, hi, pos_col
      );
      hi := next_i;
    else
      join_sql := format(
        ' join %s t%s on t%s.book = t%s.book and t%s.chapter = t%s.chapter and t%s.verse = t%s.verse and t%s.%I between t%s.%I + 1 and t%s.%I + 1 + $3',
        token_table, next_i, lo, next_i, lo, next_i, lo, next_i, lo, pos_col, next_i, pos_col, next_i, pos_col
      );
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
      where_parts := where_parts || format(
        'w%s.strongs_number = any(array(select jsonb_array_elements_text($2->%s->''numbers'')))',
        i, i
      );
    else
      part_sql := format(
        'jsonb_build_object(''position'', t%s.%I, ''form'', t%s.form, ''strongs'', t%s.strongs_number, ''code'', t%s.morphological_code)',
        i, pos_col, i, i, i
      );
      where_parts := where_parts || format(
        't%s.strongs_number = any(array(select jsonb_array_elements_text($2->%s->''numbers'')))',
        i, i
      );
    end if;
    select_parts := select_parts || part_sql;

    -- The reader typed the article: the stored token must carry it.
    if coalesce((p_components->i->>'article')::boolean, false) then
      where_parts := where_parts || format(
        '(t%s.morphological_code ~ ''(^|/|H)Td/'' or t%s.morphological_code ~ ''(^|/|H)Rd/'')',
        i, i
      );
    end if;
  end loop;

  sql := format(
    'select jsonb_build_object(''book'', t%s.book, ''chapter'', t%s.chapter, ''verse'', t%s.verse, ''tokens'', jsonb_build_array(%s)) %s where %s order by array_position($1::text[], t%s.book), t%s.chapter, t%s.verse, t%s.%I limit $4',
    anchor, anchor, anchor,
    array_to_string(select_parts, ', '),
    from_sql,
    array_to_string(where_parts, ' and '),
    anchor, anchor, anchor, anchor, pos_col
  );

  return query execute sql using p_book_order, p_components, greatest(p_max_gap, 0), greatest(p_limit, 1);
end;
$$;

comment on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer) is
  'Adjacent-token phrase search over hebrew_occurrences / greek_occurrences. Components are candidate Strong''s-number lists resolved by the caller; the function only finds consecutive positions and returns the matched tokens. SECURITY INVOKER: the caller''s RLS applies.';

revoke all on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer) from public;
grant execute on function public.search_phrase_tokens(text, jsonb, integer, text[], integer, integer)
  to anon, authenticated, service_role;
