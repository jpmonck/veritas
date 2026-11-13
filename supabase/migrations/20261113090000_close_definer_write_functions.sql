-- Close the SECURITY DEFINER write bypass on public.biblical_places, and make
-- three definer views honour the caller's RLS.
--
-- WHY THIS MIGRATION EXISTS
--
-- `public.insert_biblical_place`, `public.update_biblical_place` and
-- `public.update_biblical_place_coordinates` are `SECURITY DEFINER` and their
-- bodies INSERT/UPDATE `public.biblical_places`. Measured live 2026-11-13: all
-- three had `prosecdef = true`, `proconfig = null` (a mutable `search_path`) and
-- an ACL containing `=X/postgres`, i.e. EXECUTE granted to PUBLIC, plus explicit
-- grants to `anon` and `authenticated`. An anonymous PostgREST caller could
-- therefore call `/rest/v1/rpc/insert_biblical_place` and write the corpus even
-- if RLS were enabled on the table, because a definer function runs as its
-- owner and RLS is evaluated for that owner.
--
-- Nothing in `app/` or `components/` calls these functions. The only callers are
-- trusted import scripts, all of which build their client from
-- `SUPABASE_SERVICE_ROLE_KEY`:
--   scripts/import-biblical-places.ts
--   scripts/import-comprehensive-biblical-data.ts
--   scripts/update-biblical-place-coordinates.ts
--   scripts/update-biblical-places-coordinates.ts
-- They therefore keep working through the `service_role` grant below.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Revokes EXECUTE from PUBLIC and from the two client roles, and grants it
--      back only to `service_role`. Revoking PUBLIC is what actually removes the
--      implicit `=X/postgres` grant; the per-role revokes remove the explicit
--      entries the original migrations added.
--   2. Pins `search_path = public, pg_temp` on each function so the unqualified
--      table references cannot be redirected by a caller-controlled path.
--   3. Flips `commentary_feedback_summary`, `hebrew_unpositioned_occurrences` and
--      `hebrew_verse_word_gaps` to `security_invoker = true`. The first
--      aggregates `commentary_feedback`; once that table is locked down in
--      20261113100000_user_data_rls.sql, a definer view would still expose the
--      aggregate to any role that can select the view. The other two read
--      `hebrew_occurrences`, which is not locked yet but must not become a
--      permanent bypass when it is. No application code reads any of the three
--      (verified by repo search 2026-11-13: only a comment in
--      scripts/apply-drift-fix.sql mentions the summary view).
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not enable RLS on `biblical_places`; that is a separate batch with its
-- own read-path review. It does not touch any other SECURITY DEFINER function or
-- any other view.
--
-- Re-runnable: revoke/grant are idempotent, `alter function ... set` and
-- `alter view ... set` converge, and the verification block raises (rolling the
-- whole transaction back) rather than committing a half-applied state.

begin;

revoke execute on function public.insert_biblical_place(
  text, double precision, double precision, text[], text, text, text[], text,
  integer, integer, jsonb, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.insert_biblical_place(
  text, double precision, double precision, text[], text, text, text[], text,
  integer, integer, jsonb, text, text, text, jsonb
) to service_role;
alter function public.insert_biblical_place(
  text, double precision, double precision, text[], text, text, text[], text,
  integer, integer, jsonb, text, text, text, jsonb
) set search_path = public, pg_temp;

revoke execute on function public.update_biblical_place(
  uuid, text, double precision, double precision, text[], text, text, text[],
  text, integer, integer, jsonb, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.update_biblical_place(
  uuid, text, double precision, double precision, text[], text, text, text[],
  text, integer, integer, jsonb, text, text, text, jsonb
) to service_role;
alter function public.update_biblical_place(
  uuid, text, double precision, double precision, text[], text, text, text[],
  text, integer, integer, jsonb, text, text, text, jsonb
) set search_path = public, pg_temp;

revoke execute on function public.update_biblical_place_coordinates(
  uuid, double precision, double precision
) from public, anon, authenticated;
grant execute on function public.update_biblical_place_coordinates(
  uuid, double precision, double precision
) to service_role;
alter function public.update_biblical_place_coordinates(
  uuid, double precision, double precision
) set search_path = public, pg_temp;

alter view public.commentary_feedback_summary set (security_invoker = true);
alter view public.hebrew_unpositioned_occurrences set (security_invoker = true);
alter view public.hebrew_verse_word_gaps set (security_invoker = true);

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- function that is still callable by a client role, or a view still running as
-- its owner, is never committed.
do $$
declare
  problems text[] := array[]::text[];
  targets text[] := array[
    'public.insert_biblical_place(text,double precision,double precision,text[],text,text,text[],text,integer,integer,jsonb,text,text,text,jsonb)',
    'public.update_biblical_place(uuid,text,double precision,double precision,text[],text,text,text[],text,integer,integer,jsonb,text,text,text,jsonb)',
    'public.update_biblical_place_coordinates(uuid,double precision,double precision)'
  ];
  target text;
  proc oid;
  config text[];
  view_name text;
  options text[];
begin
  foreach target in array targets loop
    proc := to_regprocedure(target);
    if proc is null then
      problems := problems || format('%s does not exist', target);
      continue;
    end if;

    if exists (select 1 from pg_roles where rolname = 'anon')
       and has_function_privilege('anon', proc, 'EXECUTE') then
      problems := problems || format('anon still holds EXECUTE on %s', target);
    end if;

    if exists (select 1 from pg_roles where rolname = 'authenticated')
       and has_function_privilege('authenticated', proc, 'EXECUTE') then
      problems := problems || format('authenticated still holds EXECUTE on %s', target);
    end if;

    if not exists (select 1 from pg_roles where rolname = 'service_role') then
      problems := problems || 'service_role does not exist; the RPCs would be unusable';
    elsif not has_function_privilege('service_role', proc, 'EXECUTE') then
      problems := problems || format('service_role lost EXECUTE on %s', target);
    end if;

    -- EXECUTE granted to PUBLIC is the bypass this migration exists to remove.
    if exists (
      select 1
        from pg_proc p,
             aclexplode(coalesce(p.proacl, '{}'::aclitem[])) a
       where p.oid = proc
         and a.grantee = 0
         and a.privilege_type = 'EXECUTE'
    ) then
      problems := problems || format('PUBLIC still holds EXECUTE on %s', target);
    end if;

    select p.proconfig into config from pg_proc p where p.oid = proc;
    if config is null
       or not exists (
         select 1 from unnest(config) item where item like 'search_path=%'
       ) then
      problems := problems || format('%s has no pinned search_path', target);
    end if;
  end loop;

  foreach view_name in array array[
    'commentary_feedback_summary',
    'hebrew_unpositioned_occurrences',
    'hebrew_verse_word_gaps'
  ] loop
    select c.reloptions
      into options
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relname = view_name;

    if options is null or not ('security_invoker=true' = any (options)) then
      problems := problems || format('%s is not security_invoker', view_name);
    end if;
  end loop;

  if cardinality(problems) > 0 then
    raise exception 'definer write-function verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the grants or the view option and re-run the migration.';
  end if;

  raise notice 'verified: 3 definer functions are service_role-only with a pinned search_path; 3 views are security_invoker';
end $$;

commit;
