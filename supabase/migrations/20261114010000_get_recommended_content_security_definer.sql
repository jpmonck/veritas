-- Fix the 42501 on public.get_recommended_content without turning it into a
-- cross-user privacy leak.
--
-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-14: the function is SECURITY INVOKER
-- (`prosecdef = false`, `proconfig = null`) and its first statement reads
-- `public.user_learning_patterns` to load `theological_interests` and
-- `comprehension_level`. `20261113100000_user_data_rls.sql` made that table
-- service-role-only (RLS on, zero policies, all client grants revoked), so an
-- `anon` call now dies with `42501: permission denied for table
-- user_learning_patterns`. The existing fallback only covers "row absent or
-- interests empty"; it never runs, because the SELECT raises first.
--
-- `docs/REMAINING_TASKS.md` records that this RPC has no application caller:
-- it was deliberately left broken when the table was locked down. Making it
-- work for anonymous readers needs a SECURITY DEFINER body, because the table
-- must stay closed.
--
-- WHY `SECURITY DEFINER` ALONE WOULD CREATE A WORSE BUG
--
-- `user_id` is a **caller-supplied argument**, not session state. A definer
-- body would read the profile of whatever uuid is passed, and the returned
-- `reason` (`'Matches your interest in ' || array_to_string(...)`) plus
-- `relevance_score` echo `theological_interests` and `comprehension_level`
-- back to the caller. Any anonymous PostgREST caller could enumerate
-- strangers' interests by passing their uuid. Fixing 42501 alone would convert
-- a broken function into an oracle.
--
-- THE GUARD
--
-- Identity comes from the request JWT, never from the argument alone:
--
--   * the argument is honoured only when `auth.uid()` is not null **and**
--     equals the argument (a signed-in reader asking for themselves);
--   * a service-role request is honoured when `auth.uid()` is null and
--     `auth.role()` is `'service_role'`. That claim is set by PostgREST from
--     the verified JWT, so a browser cannot forge it; and it grants no
--     capability, because `service_role` already holds SELECT on
--     `user_learning_patterns` and bypasses RLS;
--   * every other call — anon, authenticated-but-different-uuid, null uuid, or
--     a direct SQL session with no JWT GUCs — takes the general path
--     (`grace/faith/love/salvation`, level 3). That is the strictly safe
--     branch: an unverifiable caller gets public recommendations, never
--     another reader's profile.
--
-- `auth.uid()` and `auth.role()` still resolve from `request.jwt.*` inside a
-- definer function; they read request GUCs, not the function owner.
--
-- READ PATHS
--
-- The other two relations are unchanged capability-wise. `anon` and
-- `authenticated` already hold SELECT on `public.enhanced_biblical_texts`
-- (`anon=r` plus the `using (true)` policy from 20261113140000) and on
-- `public.lightning_search` (`anon=arwdDxtm`; it is a materialized view, so it
-- cannot carry RLS). Reading them as the definer owner therefore discloses
-- nothing a client could not already select directly.
--
-- WHAT THIS MIGRATION DOES
--
--   * Recreates the function with the identical signature and the identical
--     `RETURNS TABLE (content_type text, reference text, reason text,
--     relevance_score numeric)` list, so PostgREST and direct SQL callers keep
--     working.
--   * Marks it SECURITY DEFINER and pins `search_path = public, pg_temp`.
--     Pinning is mandatory on a definer function; `pg_temp` is last so a
--     caller cannot shadow a public table with a temporary one.
--   * Gates all profile access behind the `auth.uid()` / `auth.role()` guard
--     above, and falls back to general recommendations for every untrusted
--     caller.
--   * Leaves `public.user_learning_patterns` closed: no policy, no grant, no
--     change to that table.
--
-- Grants are untouched: the live ACL already carries EXECUTE for `anon`,
-- `authenticated`, `service_role` and PUBLIC (`=X`). The verification below
-- asserts those grants survive rather than re-granting them.
--
-- Re-runnable: `create or replace` converges on the same signature, and the
-- verification block raises (rolling the whole transaction back) rather than
-- committing a body that lost its definer/settings or re-opened the profile
-- table.

begin;

create or replace function public.get_recommended_content(
  user_id uuid,
  limit_count integer default 5
)
returns table (
  content_type text,
  reference text,
  reason text,
  relevance_score numeric
)
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  caller_id uuid := auth.uid();
  trusted boolean;
  user_interests text[];
  user_level integer;
begin
  -- The argument is a lookup key for the caller's own profile, or for a
  -- service-role request. It is never trusted on its own: a definer function
  -- that honoured an arbitrary uuid would leak that user's interests through
  -- the reason string.
  trusted := (caller_id is not null
              and get_recommended_content.user_id = caller_id)
             or (caller_id is null
                 and auth.role() = 'service_role');

  if trusted then
    select
      ulp.theological_interests,
      ulp.comprehension_level
    into user_interests, user_level
    from public.user_learning_patterns ulp
    where ulp.user_id = get_recommended_content.user_id;
  end if;

  -- No readable own profile (or an untrusted caller): public recommendations
  -- only. This is the branch anon always takes.
  if user_interests is null or array_length(user_interests, 1) = 0 then
    user_interests := array['grace', 'faith', 'love', 'salvation'];
    user_level := 3;
  end if;

  return query
  select
    'verse'::text as content_type,
    ls.reference,
    'Matches your interest in ' || array_to_string(user_interests, ' and ') as reason,
    (
      -- Score based on matching themes
      (select count(*) from unnest(ls.thematic_tags) as tag
       where tag = any(user_interests)) * 10.0 +
      -- Boost higher semantic weight for deeper learners
      (select coalesce(semantic_weight, 1)
         from public.enhanced_biblical_texts
        where passage = ls.reference) *
      case when user_level >= 7 then 2.0 else 1.0 end
    ) as relevance_score
  from public.lightning_search ls
  left join public.enhanced_biblical_texts ebt on ls.reference = ebt.passage
  where ls.thematic_tags && user_interests
     or ls.text_search @@ to_tsquery('english', array_to_string(user_interests, ' | '))
  order by relevance_score desc
  limit limit_count;
end;
$function$;

do $$
declare
  proc oid := 'public.get_recommended_content(uuid,integer)'::regprocedure;
  problems text := '';
  role_name text;
begin
  if proc is null then
    problems := problems || 'function is missing; ';
  else
    if not (select p.prosecdef from pg_proc p where p.oid = proc) then
      problems := problems || 'function is not SECURITY DEFINER; ';
    end if;

    if not exists (
      select 1 from pg_proc p
       where p.oid = proc
         and p.proconfig @> array['search_path=public, pg_temp']
    ) then
      problems := problems || 'search_path is not pinned to public, pg_temp; ';
    end if;

    if pg_get_function_identity_arguments(proc)
         <> 'user_id uuid, limit_count integer' then
      problems := problems || format(
        'signature changed: %s', pg_get_function_identity_arguments(proc));
    end if;

    if pg_get_function_result(proc)
         <> 'TABLE(content_type text, reference text, reason text, relevance_score numeric)' then
      problems := problems || format(
        'return shape changed: %s', pg_get_function_result(proc));
    end if;

    if pg_get_functiondef(proc) not like '%auth.uid()%' then
      problems := problems || 'auth.uid() guard is gone; ';
    end if;

    foreach role_name in array array['anon', 'authenticated', 'service_role'] loop
      if exists (select 1 from pg_roles where rolname = role_name)
         and not has_function_privilege(role_name, proc, 'EXECUTE') then
        problems := problems || format('%s lost EXECUTE; ', role_name);
      end if;
    end loop;
  end if;

  -- The profile table must stay closed. A grant or a policy here would make
  -- the guard irrelevant, so fail the migration rather than commit behind it.
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name)
       and has_table_privilege(
             role_name, 'public.user_learning_patterns', 'SELECT') then
      problems := problems || format(
        'user_learning_patterns is readable by %s; ', role_name);
    end if;
  end loop;

  if exists (
    select 1 from pg_policies
     where schemaname = 'public'
       and tablename = 'user_learning_patterns'
  ) then
    problems := problems || 'user_learning_patterns gained a policy; ';
  end if;

  if problems <> '' then
    raise exception 'get_recommended_content verification failed: %', problems
      using hint = 'Nothing was committed. Fix the function and re-run the migration.';
  end if;

  raise notice 'verified: get_recommended_content is SECURITY DEFINER with a pinned search_path, keeps its signature/return shape and grants, and user_learning_patterns is still closed';
end $$;

commit;
