-- Retire public.get_recommended_content: the idea moves to prose, not the guard.
--
-- WHAT THIS DROPS
--
-- `public.get_recommended_content(user_id uuid, limit_count integer default 5)`
-- returning `TABLE (content_type text, reference text, reason text,
-- relevance_score numeric)`. It was created by
-- `20250104000000_performance_optimizations_and_imports.sql` and last rewritten
-- by `20261114010000_get_recommended_content_security_definer.sql`.
--
-- WHY IT IS BEING DROPPED
--
-- It has no caller. `rg -n get_recommended_content` over `app/`, `components/`,
-- `lib/`, `scripts/` and `tests/` returns nothing (measured 2026-11-25), and it
-- has had none since the profile table was locked down.
--
-- It is a thematic lookup, not a recommender. Its only inputs are
-- `user_learning_patterns.theological_interests` and `.comprehension_level`;
-- nothing reads what a reader opened, searched or read. More traffic could not
-- improve it, because no behavioural signal is accumulated. Measured live on
-- 2026-11-25: `user_learning_patterns` holds 0 rows and no interest-capture
-- path exists, so the personal branch is unreachable by design. The candidate
-- pool is 118 rows in `lightning_search` / `enhanced_biblical_texts` against a
-- corpus of ~31,000 verses, hand-tagged with a 15-tag vocabulary. With no
-- profile the function substitutes `grace, faith, love, salvation`, and the
-- returned `reason` then tells the reader "Matches your interest in grace and
-- faith and love and salvation" — a claim about the reader it cannot know.
--
-- THE 2026-11-14 GUARD WAS CORRECT AND THIS DROP DOES NOT UNDO IT
--
-- `user_id` was caller-supplied, so a SECURITY DEFINER body would have read any
-- stranger's profile and echoed `theological_interests` back through `reason`
-- and `relevance_score`: an interest-disclosure oracle. The guard honoured the
-- argument only when `auth.uid()` equalled it, or when a service-role request
-- had no JWT subject, and every other caller took the public branch. That was
-- the right fix and the lesson stands: a definer function never trusts its
-- arguments for identity.
--
-- WHAT IS NOT DROPPED
--
-- `user_learning_patterns` keeps RLS, zero policies and no client grant.
-- Dropping the definer function removes the last reader of that table, not its
-- protection; the verification below re-asserts that it is still closed.
-- `lightning_search` and `enhanced_biblical_texts` are untouched. They are not
-- orphaned: they still serve `get_verse`, `explore_theme`,
-- `semantic_bible_search` (called from `lib/services/semantic-bible-search.ts`),
-- `contextual_bible_search`, `cross_reference_semantic_search`,
-- `refresh_lightning_search` (called from `scripts/import-phase1-data.ts`) and
-- the `popular_thematic_searches` materialised view.
--
-- The product idea is recorded in
-- `docs/research/2026-11-25-reader-recommendations-idea.md`; it is not
-- implemented and this migration does not propose to implement it.
--
-- Grants need no separate revoke. A function's ACL lives on its own `pg_proc`
-- row, so dropping the function drops EXECUTE for `anon`, `authenticated`,
-- `service_role` and PUBLIC with it. The verification asserts there is no row
-- left to carry a grant.
--
-- Idempotent: `drop function if exists` is a no-op on a second run, and the
-- verification only asserts absence plus the survival of the three relations.
begin;

drop function if exists public.get_recommended_content(uuid, integer);

do $$
declare
  leftover text;
  problems text := '';
  role_name text;
begin
  select string_agg(p.oid::regprocedure::text, ', ')
    into leftover
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.proname = 'get_recommended_content';

  if leftover is not null then
    problems := problems || format('function still present: %s; ', leftover);
  end if;

  if to_regclass('public.lightning_search') is null then
    problems := problems || 'lightning_search was dropped; ';
  end if;

  if to_regclass('public.enhanced_biblical_texts') is null then
    problems := problems || 'enhanced_biblical_texts was dropped; ';
  end if;

  if to_regclass('public.user_learning_patterns') is null then
    problems := problems || 'user_learning_patterns was dropped; ';
  else
    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name)
         and has_table_privilege(
               role_name, 'public.user_learning_patterns', 'SELECT') then
        problems := problems || format(
          'user_learning_patterns became readable by %s; ', role_name);
      end if;
    end loop;

    if exists (
      select 1 from pg_policies
       where schemaname = 'public'
         and tablename = 'user_learning_patterns'
    ) then
      problems := problems || 'user_learning_patterns gained a policy; ';
    end if;
  end if;

  if problems <> '' then
    raise exception 'get_recommended_content retirement failed: %', problems
      using hint = 'Nothing was committed. Fix the drop and re-run the migration.';
  end if;

  raise notice 'verified: get_recommended_content is gone; lightning_search, enhanced_biblical_texts and user_learning_patterns survive, and the profile table is still closed';
end $$;

commit;
