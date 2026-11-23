# Migration template — a table that is safe by construction

Veritas migrations run as `postgres` against the live Supabase project. Since
`20261124120000_privilege_hardening.sql` the schema's **default privileges** no
longer grant anything on a new `public` table to `anon` or `authenticated`:

| object | default ACL after the fix (grantor `postgres`) |
| --- | --- |
| tables / views | `postgres=arwdDxtm`, `service_role=arwdDxtm` |
| sequences | `postgres=rwU`, `service_role=rwU` |
| functions | `postgres=X`, `service_role=X`, plus the built-in `PUBLIC=X` |

So a new table starts unreadable and unwritable for the browser roles. That is
deliberate: access is granted because a migration said so, not because the table
was created. Copy the skeleton below and change only the marked parts.

**A function is the exception.** PostgreSQL's built-in default is
`EXECUTE` to `PUBLIC` for every function, and `ALTER DEFAULT PRIVILEGES ...
REVOKE` cannot remove it (measured 2026-11-23). `anon` and `authenticated`
inherit `PUBLIC`, so a new function is callable by anonymous users until the
migration revokes it. Every function needs the explicit
`revoke ... from public` / `grant ...` pair in the skeleton — much more so if it
is `SECURITY DEFINER`.

## Skeleton

```sql
-- <what this table is for, in one sentence>.
--
-- <why the table exists, what writes it, and who reads it. If a column or a
-- state is fail-closed, say which branch fails. If a number is measured, say
-- when and give it.
--
-- Idempotent: <how re-running converges, e.g. `create table if not exists`,
-- `create or replace`, `on conflict`>.
begin;

create table if not exists public.example_rows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

comment on table public.example_rows is
  'Owner: <person or area>. One row per <unit>. Written by <path>; read by <path>.';

-- 1. RLS on, always, in the same migration that creates the table.
alter table public.example_rows enable row level security;

-- 2. Revoke the inherited grants of any role that should not have them. The
--    table has none today, but this keeps the file correct if the default
--    privileges are ever widened again, and documents the intent.
revoke all on table public.example_rows from anon, authenticated;

-- 3. Grant exactly what the policies below let through. Nothing more: a
--    privilege no policy exercises is a second, silent grant.
grant select, insert, update, delete on table public.example_rows to authenticated;
-- Public read? `grant select ... to anon;` and give the policy `to anon,
-- authenticated`. Server-only? Grant to `service_role` only and skip the
-- policy -- service_role bypasses RLS.

-- 4. Policies. `to authenticated` (not `to public`) and `auth.uid()` directly;
--    name the policy after the rule it enforces.
drop policy if exists "Owners read their own example rows" on public.example_rows;
create policy "Owners read their own example rows"
  on public.example_rows for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Owners write their own example rows" on public.example_rows;
create policy "Owners write their own example rows"
  on public.example_rows for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners update their own example rows" on public.example_rows;
create policy "Owners update their own example rows"
  on public.example_rows for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. A function, if the migration needs one. `revoke ... from public` is not
--    optional -- see the note above. A SECURITY DEFINER function must pin
--    search_path; a SECURITY INVOKER one should pin it too.
create or replace function public.example_row_count()
returns bigint
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select count(*) from public.example_rows;
$$;

revoke all on function public.example_row_count() from public;
grant execute on function public.example_row_count() to anon, authenticated, service_role;

commit;
```

## Rules the template encodes

1. **One transaction, idempotent.** `begin;` … `commit;`. `if not exists`,
   `create or replace`, `drop policy if exists`, `on conflict do nothing`.
   The migration ledger and the directory are not 1:1, so every file has to be
   safe to re-run.
2. **RLS in the creating migration.** Never a follow-up migration: a later
   `enable row level security` cannot undo the window in which the table was
   writable.
3. **Grant what the policies allow.** The grant and the policy set are the same
   decision written twice; if they differ, one of them is wrong.
4. **`to authenticated`, not `to public`,** unless anonymous reading is the
   product requirement. `to public` includes `anon`.
5. **`revoke all on function ... from public` on every function**, then grant
   explicitly.
6. **`set search_path = public, pg_temp`** on every function, mandatory for
   `SECURITY DEFINER`.
7. **`comment on table` names the owner**, so the next reader knows who to ask
   before changing it.
8. **`service_role` is the server role.** Imports, background jobs and routes
   that hold the service key write as `service_role`; they need a grant, not a
   policy.

## Verifying

After `apply_migration` (and `list_migrations` immediately before it):

```sql
-- No client grant on the new table:
select c.relname, c.relacl::text
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'example_rows';

-- The policy set and the grant agree:
select policyname, cmd, roles::text from pg_policies
where schemaname = 'public' and tablename = 'example_rows';
```

Then read the surface the app uses as `anon` (or as a signed-in user) before
calling the migration done.
