-- Build Aramaic authorial fingerprints from the full Aramaic verse union.
--
-- THE DEFECT
--
-- get_authorial_fingerprints built aramaic_base from aramaic_occurrences alone.
-- That table is a deliberate partial derivative of hebrew_occurrences: the
-- importer (`scripts/populate-aramaic-occurrences.ts`) only writes a row when
-- the lexeme resolves in the 674-row aramaic_words catalog, so 200 of the 268
-- verses it covers are missing at least one positioned word - 525 positions in
-- total. It also still holds 7 unpositioned legacy rows (Daniel 2:4, 2:37,
-- 3:25, 7:13 and Ezra 4:8), which this query counted as if they were words.
-- Measured against the live database, the Aramaic tokenCount was 4312 instead
-- of 4830, and uniqueLemmas, hapaxCount, lexicalDensity and the annotation
-- distributions were correspondingly short or skewed.
--
-- THE FIX
--
-- Aramaic is now built from the union of aramaic_occurrences and
-- hebrew_occurrences, keyed by (book, chapter, verse, word_index):
--
--   * an Aramaic row wins wherever both tables have the position, because it
--     carries the aramaic_words lexicon link;
--   * a Hebrew row fills only a position the Aramaic table lacks, and resolves
--     its lexeme through hebrew_words - the same rule the runtime union uses
--     in lib/services/occurrence-merge.ts;
--   * rows with word_index IS NULL are dropped on both sides, so the 7 legacy
--     Aramaic rows cannot be counted and cannot fabricate a position.
--
-- The union is restricted to verses that already have a positioned
-- aramaic_occurrences row. Without that restriction every Hebrew verse in
-- Daniel, Ezra and Jeremiah would be pulled into the Aramaic profile. It also
-- settles Genesis 31:47: that verse has Aramaic-morphology words (indices 4 and
-- 5 of 9) but zero aramaic_occurrences rows, and lib/bible/verse-language.ts
-- classifies it as Hebrew, so it stays out of the Aramaic profile. The expected
-- tokenCount in this migration is the 268-verse Aramaic table population:
-- 4305 positioned rows + 525 backfilled positions = 4830.
--
-- The clauseDomains, clauseDomainDistribution, phraseFunctions and semanticTags
-- subqueries used to read aramaic_occurrences directly for the same reason;
-- they now unnest the union CTE, so the 525 backfilled words contribute their
-- Hebrew annotation instead of disappearing from the profile.
--
-- WHAT IS NOT CHANGED
--
-- The Hebrew and Greek branches are copied verbatim from
-- 20261021170000_fingerprint_hebrew_positioned_only.sql, which is already
-- applied (the live Genesis tokenCount is 20612, the positioned count, not the
-- 20616 unfiltered count). Only the Aramaic branch changes.
--
-- STATUS
--
-- This file is NOT applied to the hosted database. The pooler credential in
-- this checkout fails at TLS (SELF_SIGNED_CERT_IN_CHAIN) and then at password
-- authentication; the service-role REST key cannot execute DDL. To apply it,
-- run this file in the Supabase SQL editor (or with a working
-- POSTGRES_URL_NON_POOLING), then re-call:
--
--   select * from get_authorial_fingerprints(
--     array['Daniel', 'Ezra', 'Jeremiah']
--   );
--
-- Expected after apply: Aramaic Daniel 3603 tokens, Ezra 1212, Jeremiah 15,
-- __combined__ 4830. Measured before apply: 3271, 1028, 13, 4312.
--
-- INVARIANT FOR FUTURE EDITORS
--
-- Aramaic must never be counted from aramaic_occurrences alone. Every Aramaic
-- token read in this function goes through aramaic_base, which is the union
-- above. The guard test tests/migrations/authorial-fingerprints-aramaic.test.ts
-- fails if a later migration redefines this function with a direct
-- aramaic_occurrences read outside that union.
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
  aramaic_union as (
    select
      ao.book,
      ao.chapter,
      ao.verse,
      ao.word_index,
      coalesce(aw.strongs_number, aw.lemma, ao.form) as lemma,
      ao.bhsa_clause_domains,
      ao.bhsa_phrase_functions,
      ao.semantic_tags
    from aramaic_occurrences ao
    left join aramaic_words aw on aw.id = ao.aramaic_word_id
    where ao.book = any(book_list)
      and ao.word_index is not null
    union all
    select
      ho.book,
      ho.chapter,
      ho.verse,
      ho.word_index,
      coalesce(hw.strongs_number, hw.lemma, ho.form) as lemma,
      ho.bhsa_clause_domains,
      ho.bhsa_phrase_functions,
      ho.semantic_tags
    from hebrew_occurrences ho
    left join hebrew_words hw on hw.id = ho.hebrew_word_id
    where ho.book = any(book_list)
      and ho.word_index is not null
      -- Only verses the Aramaic table already covers. This keeps the Hebrew
      -- portions of Daniel and Ezra (and every pure Hebrew verse) out of the
      -- Aramaic profile, and excludes Genesis 31:47, which has Aramaic
      -- morphology but no aramaic_occurrences row.
      and exists (
        select 1
        from aramaic_occurrences ao2
        where ao2.book = ho.book
          and ao2.chapter = ho.chapter
          and ao2.verse = ho.verse
          and ao2.word_index is not null
      )
      -- The Aramaic row wins at a shared position because it carries the
      -- aramaic_words join; the Hebrew row only backfills the gaps.
      and not exists (
        select 1
        from aramaic_occurrences ao3
        where ao3.book = ho.book
          and ao3.chapter = ho.chapter
          and ao3.verse = ho.verse
          and ao3.word_index = ho.word_index
      )
  ),
  aramaic_base as (
    select
      au.book,
      au.lemma,
      0::numeric as significance_score,
      count(*) over (partition by au.book, au.lemma) as lemma_freq,
      au.bhsa_clause_domains,
      au.bhsa_phrase_functions,
      au.semantic_tags
    from aramaic_union au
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_clause_domains) domain
              where ab2.book = ab.book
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_clause_domains) domain
              where ab2.book = ab.book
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_phrase_functions) function_role
              where ab2.book = ab.book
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
              from aramaic_base ab2,
              lateral unnest(ab2.semantic_tags) tag
              where ab2.book = ab.book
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_clause_domains) domain
              where ab2.book = any(book_list)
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_clause_domains) domain
              where ab2.book = any(book_list)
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
              from aramaic_base ab2,
              lateral unnest(ab2.bhsa_phrase_functions) function_role
              where ab2.book = any(book_list)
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
              from aramaic_base ab2,
              lateral unnest(ab2.semantic_tags) tag
              where ab2.book = any(book_list)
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

-- The function comment is replaced by every CREATE OR REPLACE, so it has to be
-- stated here as well: the Hebrew filter from 20261021170000 stays, and the
-- Aramaic side now counts the union instead of the partial table.
comment on function get_authorial_fingerprints(text[]) is
  'Authorial style metrics. Hebrew tokenCount counts positioned hebrew_occurrences rows only (word_index IS NOT NULL). Aramaic tokenCount is the union of positioned aramaic_occurrences rows and the positioned hebrew_occurrences rows that backfill missing aramaic positions; the Aramaic row wins at a shared position and the backfill resolves its lexeme through hebrew_words. Unpositioned legacy rows are never counted.';
