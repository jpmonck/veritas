-- Count only positioned Hebrew tokens in the authorial fingerprint metrics.
--
-- WHAT THIS CHANGES
--
-- get_authorial_fingerprints builds hebrew_base from hebrew_occurrences with no
-- word_index filter. The table still holds legacy rows from the phase-1
-- import_hebrew_occurrences RPC, which wrote neither word_index nor wlc_id:
-- ten rows today (Genesis 6:18, Genesis 18:11, Isaiah 6:3, Isaiah 55:7,
-- Leviticus 16:21), and more before 20261021140000/20261021150000 reconciled
-- the rest. Each one is a surplus copy of a token that already has a
-- positioned row, so count(*) in the metrics counts the same word twice and
-- tokenCount is inflated for its book - Genesis, Isaiah and Leviticus today,
-- historically Exodus and Deuteronomy too.
--
-- The fix is one predicate, `and ho.word_index is not null`, in hebrew_base.
-- hebrew_total selects from hebrew_base, so the per-book rows and the
-- '__combined__' row both inherit it; there is no second copy of the filter to
-- forget.
--
-- WHAT IS NOT CLAIMED
--
-- tokenCount is the verified part: it is a direct count of rows that should
-- not be there. uniqueLemmas is expected to be unchanged because each legacy
-- row duplicates a lemma that already appears on a positioned row, but that is
-- an expectation, not something this offline work could measure. hapaxCount is
-- NOT verified either: the same count(*) over (partition by ...) supplies
-- lemma_freq, so excluding a duplicate can move a lemma from frequency 2 to 1
-- and make it a hapax. The direction of the old error is therefore not known
-- for hapaxCount, and this migration does not claim to have fixed an
-- inflation that nobody measured. The BHSA-domain/tag subqueries read
-- hebrew_occurrences directly and are deliberately left alone: they aggregate
-- distinct annotation rather than counting tokens, and changing them would make
-- this migration about more than the overcount.
--
-- WHY A NEW MIGRATION
--
-- 20250210000004_authorial_fingerprints.sql is already applied, so it is not
-- edited. This file reproduces it exactly - same signature, return columns,
-- LANGUAGE SQL, STABLE, no SECURITY DEFINER, no explicit grants (the default
-- PUBLIC EXECUTE remains in place) - with only the predicate added. CREATE OR
-- REPLACE keeps the function's OID, so the comment added by 20261021150000
-- survives; it is replaced below because it described the gap this migration
-- closes. Re-running is a no-op.
create or replace function get_authorial_fingerprints(book_list text[])
returns table (
  book text,
  language text,
  metrics jsonb
)
language sql
stable
as $$
  with
  hebrew_base as (
    select
      ho.book,
      coalesce(hw.strongs_number, hw.lemma, ho.form) as lemma,
      0::numeric as significance_score,
      count(*) over (
        partition by ho.book, coalesce(hw.strongs_number, hw.lemma, ho.form)
      ) as lemma_freq
    from hebrew_occurrences ho
    left join hebrew_words hw on hw.id = ho.hebrew_word_id
    where ho.book = any(book_list)
      and ho.word_index is not null
  ),
  hebrew_metrics as (
    select
      hb.book,
      'hebrew'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct hb.lemma)::bigint,
        'hapaxCount', count(distinct hb.lemma) filter (where hb.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct hb.lemma)::numeric / count(*)::numeric), 4) end,
        'clauseDomains', coalesce(
          (
            select array_agg(domain)
            from (
              select distinct domain
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_clause_domains) domain
              where ho.book = hb.book
                and domain is not null
            ) cd
          ),
          '{}'::text[]
        ),
        'clauseDomainDistribution', coalesce(
          (
            select jsonb_object_agg(domain, domain_count)
            from (
              select domain, count(*)::bigint as domain_count
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_clause_domains) domain
              where ho.book = hb.book
                and domain is not null
              group by domain
            ) dist
          ),
          '{}'::jsonb
        ),
        'phraseFunctions', coalesce(
          (
            select array_agg(function_role)
            from (
              select distinct function_role
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_phrase_functions) function_role
              where ho.book = hb.book
                and function_role is not null
            ) pf
          ),
          '{}'::text[]
        ),
        'semanticTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct tag
              from hebrew_occurrences ho,
              lateral unnest(ho.semantic_tags) tag
              where ho.book = hb.book
                and tag is not null
            ) st
          ),
          '{}'::text[]
        )
      ) as metrics
    from hebrew_base hb
    group by hb.book
  ),
  hebrew_total as (
    select
      '__combined__'::text as book,
      'hebrew'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct hb.lemma)::bigint,
        'hapaxCount', count(distinct hb.lemma) filter (where hb.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct hb.lemma)::numeric / count(*)::numeric), 4) end,
        'clauseDomains', coalesce(
          (
            select array_agg(domain)
            from (
              select distinct domain
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_clause_domains) domain
              where ho.book = any(book_list)
                and domain is not null
            ) cd
          ),
          '{}'::text[]
        ),
        'clauseDomainDistribution', coalesce(
          (
            select jsonb_object_agg(domain, domain_count)
            from (
              select domain, count(*)::bigint as domain_count
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_clause_domains) domain
              where ho.book = any(book_list)
                and domain is not null
              group by domain
            ) dist
          ),
          '{}'::jsonb
        ),
        'phraseFunctions', coalesce(
          (
            select array_agg(function_role)
            from (
              select distinct function_role
              from hebrew_occurrences ho,
              lateral unnest(ho.bhsa_phrase_functions) function_role
              where ho.book = any(book_list)
                and function_role is not null
            ) pf
          ),
          '{}'::text[]
        ),
        'semanticTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct tag
              from hebrew_occurrences ho,
              lateral unnest(ho.semantic_tags) tag
              where ho.book = any(book_list)
                and tag is not null
            ) st
          ),
          '{}'::text[]
        )
      ) as metrics
    from hebrew_base hb
  ),
  aramaic_base as (
    select
      ao.book,
      coalesce(aw.strongs_number, aw.lemma, ao.form) as lemma,
      0::numeric as significance_score,
      count(*) over (
        partition by ao.book, coalesce(aw.strongs_number, aw.lemma, ao.form)
      ) as lemma_freq
    from aramaic_occurrences ao
    left join aramaic_words aw on aw.id = ao.aramaic_word_id
    where ao.book = any(book_list)
  ),
  aramaic_metrics as (
    select
      ab.book,
      'aramaic'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct ab.lemma)::bigint,
        'hapaxCount', count(distinct ab.lemma) filter (where ab.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct ab.lemma)::numeric / count(*)::numeric), 4) end,
        'clauseDomains', coalesce(
          (
            select array_agg(domain)
            from (
              select distinct domain
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_clause_domains) domain
              where ao.book = ab.book
                and domain is not null
            ) cd
          ),
          '{}'::text[]
        ),
        'clauseDomainDistribution', coalesce(
          (
            select jsonb_object_agg(domain, domain_count)
            from (
              select domain, count(*)::bigint as domain_count
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_clause_domains) domain
              where ao.book = ab.book
                and domain is not null
              group by domain
            ) dist
          ),
          '{}'::jsonb
        ),
        'phraseFunctions', coalesce(
          (
            select array_agg(function_role)
            from (
              select distinct function_role
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_phrase_functions) function_role
              where ao.book = ab.book
                and function_role is not null
            ) pf
          ),
          '{}'::text[]
        ),
        'semanticTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct tag
              from aramaic_occurrences ao,
              lateral unnest(ao.semantic_tags) tag
              where ao.book = ab.book
                and tag is not null
            ) st
          ),
          '{}'::text[]
        )
      ) as metrics
    from aramaic_base ab
    group by ab.book
  ),
  aramaic_total as (
    select
      '__combined__'::text as book,
      'aramaic'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct ab.lemma)::bigint,
        'hapaxCount', count(distinct ab.lemma) filter (where ab.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct ab.lemma)::numeric / count(*)::numeric), 4) end,
        'clauseDomains', coalesce(
          (
            select array_agg(domain)
            from (
              select distinct domain
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_clause_domains) domain
              where ao.book = any(book_list)
                and domain is not null
            ) cd
          ),
          '{}'::text[]
        ),
        'clauseDomainDistribution', coalesce(
          (
            select jsonb_object_agg(domain, domain_count)
            from (
              select domain, count(*)::bigint as domain_count
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_clause_domains) domain
              where ao.book = any(book_list)
                and domain is not null
              group by domain
            ) dist
          ),
          '{}'::jsonb
        ),
        'phraseFunctions', coalesce(
          (
            select array_agg(function_role)
            from (
              select distinct function_role
              from aramaic_occurrences ao,
              lateral unnest(ao.bhsa_phrase_functions) function_role
              where ao.book = any(book_list)
                and function_role is not null
            ) pf
          ),
          '{}'::text[]
        ),
        'semanticTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct tag
              from aramaic_occurrences ao,
              lateral unnest(ao.semantic_tags) tag
              where ao.book = any(book_list)
                and tag is not null
            ) st
          ),
          '{}'::text[]
        )
      ) as metrics
    from aramaic_base ab
  ),
  greek_base as (
    select
      go.book,
      coalesce(gw.strongs_number, gw.lemma, go.form) as lemma,
      0::numeric as significance_score,
      go.morphological_code,
      count(*) over (partition by go.book, coalesce(gw.strongs_number, gw.lemma, go.form)) as lemma_freq
    from greek_occurrences go
    left join greek_words gw on gw.id = go.greek_word_id
    where go.book = any(book_list)
  ),
  greek_metrics as (
    select
      gb.book,
      'greek'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct gb.lemma)::bigint,
        'hapaxCount', count(distinct gb.lemma) filter (where gb.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct gb.lemma)::numeric / count(*)::numeric), 4) end,
        'contextTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct jsonb_array_elements_text(go2.context_tags) as tag
              from greek_occurrences go2
              where go2.book = gb.book
                and go2.context_tags is not null
            ) ct
          ),
          '{}'::text[]
        ),
        'contextTagDistribution', coalesce(
          (
            select jsonb_object_agg(tag, tag_count)
            from (
              select jsonb_array_elements_text(go2.context_tags) as tag, count(*)::bigint as tag_count
              from greek_occurrences go2
              where go2.book = gb.book
                and go2.context_tags is not null
              group by jsonb_array_elements_text(go2.context_tags)
            ) dist
          ),
          '{}'::jsonb
        ),
        'morphCodes', coalesce(
          (
            select array_agg(distinct go2.morphological_code)
            from greek_occurrences go2
            where go2.book = gb.book
              and go2.morphological_code is not null
          ),
          '{}'::text[]
        ),
        'morphCodeDistribution', coalesce(
          (
            select jsonb_object_agg(code, code_count)
            from (
              select go2.morphological_code as code, count(*)::bigint as code_count
              from greek_occurrences go2
              where go2.book = gb.book
                and go2.morphological_code is not null
              group by go2.morphological_code
            ) dist
          ),
          '{}'::jsonb
        )
      ) as metrics
    from greek_base gb
    group by gb.book
  ),
  greek_total as (
    select
      '__combined__'::text as book,
      'greek'::text as language,
      jsonb_build_object(
        'tokenCount', count(*)::bigint,
        'uniqueLemmas', count(distinct gb.lemma)::bigint,
        'hapaxCount', count(distinct gb.lemma) filter (where gb.lemma_freq = 1)::bigint,
        'averageSignificance', 0,
        'lexicalDensity', case when count(*) = 0 then 0 else round((count(distinct gb.lemma)::numeric / count(*)::numeric), 4) end,
        'contextTags', coalesce(
          (
            select array_agg(tag)
            from (
              select distinct jsonb_array_elements_text(go2.context_tags) as tag
              from greek_occurrences go2
              where go2.book = any(book_list)
                and go2.context_tags is not null
            ) ct
          ),
          '{}'::text[]
        ),
        'contextTagDistribution', coalesce(
          (
            select jsonb_object_agg(tag, tag_count)
            from (
              select jsonb_array_elements_text(go2.context_tags) as tag, count(*)::bigint as tag_count
              from greek_occurrences go2
              where go2.book = any(book_list)
                and go2.context_tags is not null
              group by jsonb_array_elements_text(go2.context_tags)
            ) dist
          ),
          '{}'::jsonb
        ),
        'morphCodes', coalesce(
          (
            select array_agg(distinct go2.morphological_code)
            from greek_occurrences go2
            where go2.book = any(book_list)
              and go2.morphological_code is not null
          ),
          '{}'::text[]
        ),
        'morphCodeDistribution', coalesce(
          (
            select jsonb_object_agg(code, code_count)
            from (
              select go2.morphological_code as code, count(*)::bigint as code_count
              from greek_occurrences go2
              where go2.book = any(book_list)
                and go2.morphological_code is not null
              group by go2.morphological_code
            ) dist
          ),
          '{}'::jsonb
        )
      ) as metrics
    from greek_base gb
  )
  select * from hebrew_metrics
  union all
  select * from hebrew_total
  union all
  select * from aramaic_metrics
  union all
  select * from aramaic_total
  union all
  select * from greek_metrics
  union all
  select * from greek_total;
$$;

-- Replace the stale note installed by 20261021150000, which described this gap
-- as open. CREATE OR REPLACE preserves the OID, so the comment has to be
-- updated explicitly or it would keep telling the next reader to fix something
-- that is already fixed.
comment on function get_authorial_fingerprints(text[]) is
  'Authorial style metrics. Hebrew tokenCount is computed from positioned hebrew_occurrences rows only (word_index IS NOT NULL), so the legacy phase-1 rows cannot count the same token twice. uniqueLemmas and hapaxCount use the same filter; whether their historical values were inflated was not verified.';


