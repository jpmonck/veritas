-- Fix the ambiguous `term` reference that makes public.semantic_bible_search
-- fail for every role.
--
-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-13: `POST /rest/v1/rpc/semantic_bible_search` returns
-- 400 for both `anon` and `service_role` with PostgreSQL error
-- `42702: column reference "term" is ambiguous`. It is not a permissions or RLS
-- problem: the function is SECURITY INVOKER (`prosecdef = false`, verified) and
-- fails identically with the service key, which bypasses RLS.
--
-- The cause is the theme-mapping block of the body:
--
--     from unnest(query_terms) as term
--     join thematic_dictionary td on (
--       lower(td.term) = term
--       ...
--
-- `as term` renames the unnested column to `term`, and the joined
-- `thematic_dictionary` also has a column named `term`, so `lower(td.term) =
-- term` on the right-hand side is ambiguous between the two. `td.term` on the
-- left is already qualified; only the unnest alias is not.
--
-- This matters because it is the browser semantic-search path. The caller in
-- `lib/services/semantic-bible-search.ts` logs the error and silently falls back
-- to embedding search, and the UI then shows "No results found" -- a confident
-- empty answer rather than an error.
--
-- A SECOND PRE-EXISTING DEFECT, ONLY REACHABLE ONCE THE FIRST IS FIXED
--
-- The same join condition carried a second fault that the 42702 error hid,
-- because PostgreSQL never type-checked past the ambiguous reference:
--
--     or query_term = any(select array_agg(lower(synonym))
--                         from unnest(td.synonyms) as synonym)
--
-- `= any (subquery)` compares the left operand with each *row* of the subquery,
-- not with the elements of an array, so this compared `text` with the single
-- `text[]` row that `array_agg` returns and raised
-- `42883: operator does not exist: text = text[]`. Measured live 2026-11-13:
-- with only the alias renamed, every call failed this way instead.
--
-- The intent is plain -- a query term matches a theme when it equals the theme
-- or one of its synonyms -- so it is expressed directly as an `exists` over the
-- unnested synonyms, with the same matching and no array construction.
--
-- WHAT THIS MIGRATION DOES
--
--   * Recreates the function with the unnest alias renamed to `query_term` and
--     `td.term` kept qualified, so the join condition has one meaning.
--   * Replaces the `array_agg` subquery with that `exists`, which is the only
--     other line of the theme-mapping block that changes. No scoring, filter,
--     limit or result-shape expression is touched.
--   * States `security invoker` explicitly. The live definition had no
--     SECURITY clause, which already meant invoker (`prosecdef = false`);
--     spelling it out makes the RLS posture visible in the source.
--   * Preserves the signature, the RETURNS TABLE list, `LANGUAGE plpgsql`,
--     volatility, parallel safety, the (absent) `search_path` setting, and the
--     existing ACL -- `create or replace` keeps `anon`, `authenticated`,
--     `service_role` and PUBLIC EXECUTE exactly as they are.
--   * Raises and rolls back if the recreated function is SECURITY DEFINER,
--     changes signature, lost a client EXECUTE grant, still contains the
--     ambiguous alias, or still compares a scalar with `array_agg`. A definer
--     function here would silently bypass the RLS that
--     20261113140000_corpus_tables_rls.sql just put on
--     `enhanced_biblical_texts` and `thematic_dictionary`.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not rewrite the scoring, the filters or the result shape, does not
-- touch any table or policy, and does not change the callers. It does not add a
-- pinned `search_path`: the live function has `proconfig = null`, and pinning it
-- is a separate hardening decision.
--
-- The three other `unnest(query_terms) as term` aliases in the body are left
-- alone on purpose: they are not joined against `thematic_dictionary` and
-- `enhanced_biblical_texts` has no `term` column, so they resolve cleanly. Only
-- the collision is fixed.
--
-- Re-runnable: `create or replace function` converges on the same signature, and
-- the verification block raises (rolling the whole transaction back) rather than
-- committing a body that still fails at call time.

begin;

create or replace function public.semantic_bible_search(
  search_query text,
  search_mode text default 'thematic',
  max_results integer default 20
)
returns table (
  passage text,
  text_content text,
  translation text,
  book text,
  chapter integer,
  verse integer,
  relevance_score numeric,
  matching_themes text[],
  explanation text
)
language plpgsql
security invoker
as $function$
declare
  query_terms text[];
  thematic_terms text[];
begin
  -- Extract key terms from search query (remove punctuation, split on spaces)
  query_terms := string_to_array(lower(regexp_replace(search_query, '[^a-zA-Z0-9\s]', '', 'g')), ' ');

  -- Map query terms to theological themes using thematic dictionary
  -- (`query_term`, not `term`: `thematic_dictionary.term` made the old alias
  -- ambiguous and the function raised 42702 for every caller.)
  thematic_terms := array(
    select distinct td.term
    from unnest(query_terms) as query_term
    join thematic_dictionary td on (
      lower(td.term) = query_term
      or exists (
        select 1
        from unnest(td.synonyms) as synonym
        where lower(synonym) = query_term
      )
    )
  );

  -- If no thematic matches, use original query terms
  if array_length(thematic_terms, 1) is null then
    thematic_terms := query_terms;
  end if;

  return query
  select
    ebt.passage,
    ebt.text_content,
    ebt.translation,
    ebt.book,
    ebt.chapter,
    ebt.verse,
    -- Calculate relevance score based on multiple factors
    (
      -- Theme matches (highest weight)
      (select count(*) from unnest(ebt.thematic_tags) as tag
       where tag = any(thematic_terms)) * 10.0 +

      -- Linguistic feature matches
      (select count(*) from unnest(ebt.linguistic_features) as feature
       where feature ilike any(select '%' || term || '%' from unnest(query_terms) as term)) * 5.0 +

      -- Theological concept matches
      (select count(*) from unnest(ebt.theological_concepts) as concept
       where concept = any(thematic_terms)) * 8.0 +

      -- Word proximity in text content
      (select count(*) from unnest(query_terms) as term
       where ebt.text_content ilike '%' || term || '%') * 2.0 +

      -- Semantic weight bonus
      ebt.semantic_weight * 0.5
    ) as relevance_score,

    -- Show which themes matched
    array(
      select distinct tag from unnest(ebt.thematic_tags) as tag
      where tag = any(thematic_terms)
    ) as matching_themes,

    -- Generate explanation
    case
      when array_length(thematic_terms, 1) > 0 then
        'Matches ' || array_to_string(thematic_terms, ', ') || ' themes'
      else
        'Contains search terms: ' || array_to_string(query_terms, ', ')
    end as explanation

  from enhanced_biblical_texts ebt
  where
    -- Broad matching conditions
    ebt.thematic_tags && thematic_terms
    or ebt.linguistic_features && array(select feature from unnest(ebt.linguistic_features) as feature
                                        where feature ilike any(select '%' || term || '%' from unnest(query_terms) as term))
    or ebt.theological_concepts && thematic_terms
    or ebt.text_content ilike any(array(select '%' || term || '%' from unnest(query_terms) as term))

  order by relevance_score desc
  limit max_results;
end;
$function$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- function that is still definer, still ambiguous, or no longer callable from
-- the browser is never committed.
do $$
declare
  problems text[] := array[]::text[];
  target constant text := 'public.semantic_bible_search(text,text,integer)';
  proc oid;
  def text;
  role_name text;
begin
  proc := to_regprocedure(target);
  if proc is null then
    raise exception 'semantic_bible_search does not exist after create or replace'
      using hint = 'Nothing was committed.';
  end if;

  -- The whole point of the migration: the alias collision must be gone, and the
  -- collision site must not reappear by an unqualified `term` in the join.
  select pg_get_functiondef(proc) into def;
  if def ~* 'unnest\s*\(\s*query_terms\s*\)\s+as\s+term\b' then
    problems := problems || format('the body still aliases unnest(query_terms) as term');
  end if;
  if def ~* 'join\s+thematic_dictionary' and def !~* 'unnest\s*\(\s*query_terms\s*\)\s+as\s+query_term' then
    problems := problems || format('the theme-mapping join does not use the query_term alias');
  end if;
  if def !~* 'lower\s*\(\s*td\.term\s*\)\s*=\s*query_term' then
    problems := problems || format('the theme-mapping join no longer compares lower(td.term) with query_term');
  end if;
  if def ~* 'array_agg\s*\(\s*lower\s*\(\s*synonym' then
    problems := problems || format('the theme-mapping join still compares a scalar with array_agg');
  end if;
  if def !~* 'lower\s*\(\s*synonym\s*\)\s*=\s*query_term' then
    problems := problems || format('the synonym match no longer compares lower(synonym) with query_term');
  end if;

  -- A definer function would run as its owner and bypass the RLS on
  -- enhanced_biblical_texts and thematic_dictionary.
  if (select p.prosecdef from pg_proc p where p.oid = proc) is distinct from false then
    problems := problems || format('semantic_bible_search is SECURITY DEFINER');
  end if;
  if (select p.prolang from pg_proc p where p.oid = proc)
     is distinct from (select l.oid from pg_language l where l.lanname = 'plpgsql') then
    problems := problems || format('semantic_bible_search is no longer LANGUAGE plpgsql');
  end if;

  -- `search_path` was null before; this migration must not have changed it.
  if (select p.proconfig from pg_proc p where p.oid = proc) is not null then
    problems := problems || format('semantic_bible_search gained a proconfig it did not have');
  end if;

  -- The browser path calls as anon, the fallback path as service_role. Losing
  -- either grant turns the fix into a different 42501.
  foreach role_name in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select 1 from pg_roles where rolname = role_name)
       and not has_function_privilege(role_name, proc, 'EXECUTE') then
      problems := problems || format('%s lost EXECUTE on %s', role_name, target);
    end if;
  end loop;

  if cardinality(problems) > 0 then
    raise exception 'semantic_bible_search verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the function body and re-run the migration.';
  end if;

  raise notice 'verified: semantic_bible_search is SECURITY INVOKER, keeps its signature and grants, and the unnest alias no longer collides with thematic_dictionary.term';
end $$;

commit;
