-- Read-only Postgres role for the scheduled database-integrity workflow.
--
-- WHY A ROLE AND NOT THE SERVICE-ROLE KEY
--
-- .github/workflows/database-integrity.yml needs to read the production
-- database. The alternative is SUPABASE_SERVICE_ROLE_KEY over the REST API,
-- and that key bypasses row-level security and can write. A scheduled job
-- should not hold a write-capable credential, so the workflow uses a Postgres
-- connection string for the role created here instead. This role can SELECT
-- from the three occurrence tables and the migration ledger, and nothing else.
--
-- WHAT THE AUDITS READ
--
--   greek_occurrences, hebrew_occurrences, aramaic_occurrences
--     npm run audit:occurrences -- --scope=database  (the only blocking
--     live-database gate; it groups by (book, chapter, verse) and counts every
--     positioned row, so it reads both text_base = 'na' and text_base = 'tr'
--     without filtering either)
--   information_schema.tables / information_schema.columns
--     npm run check:fidelity's optional database half (the role sees only the
--     tables it has SELECT on, which is exactly the two it checks)
--   pg_catalog.*
--     npm run migrations:ledger-run, whose probes are all pg_catalog lookups
--   supabase_migrations.schema_migrations
--     the ledger's own recorded versions, printed next to the catalog
--     classification so a ledger that is not a record of what ran is visible
--
-- It deliberately has no grant on auth, storage, or any business table. If a
-- future check needs another table, add one SELECT line; do not replace this
-- with a broader role.
--
-- WHY THE ESCALATION ATTRIBUTES ARE ASSERTED, NOT ALTERED
--
-- `create role` already yields the safe defaults: NOSUPERUSER, NOCREATEDB,
-- NOCREATEROLE, NOREPLICATION and NOBYPASSRLS. The obvious next line is
--
--   alter role veritas_audit_ro with nosuperuser ...;
--
-- and on Supabase it does not run. PostgreSQL gates the SUPERUSER, REPLICATION
-- and BYPASSRLS keywords on superuser, not on CREATEROLE, even when the value
-- being set is NO, and Supabase's `postgres` role is deliberately not a
-- superuser:
--   https://supabase.com/docs/guides/database/postgres/roles-superuser
-- The editor rejects the block with
--   ERROR: must be superuser to alter superuser roles or change superuser attribute
-- Deleting just `nosuperuser` is not enough: `noreplication` fails with "must
-- be superuser to alter replication roles or change replication attribute"
-- and `nobypassrls` with "must be superuser to change bypassrls attribute".
-- (`nocreatedb` and `nocreaterole` are accepted for a CREATEROLE role, but
-- `create role` already left both off, so altering them would only restate the
-- default.)
--
-- This file therefore alters only what a CREATEROLE non-superuser may alter:
-- LOGIN (CREATE ROLE defaults to NOLOGIN), NOINHERIT (it defaults to INHERIT)
-- and the two per-role GUC defaults. It then reads pg_catalog.pg_roles back in
-- a DO block that raises if any escalation attribute is on or if LOGIN did not
-- take. That is stronger than the ALTER it replaces: an accepted ALTER proves
-- only that a request was made, while reading the catalog proves the state the
-- grants below are about to rest on. It also fails loudly if the role already
-- existed from an earlier manual attempt with attributes this file cannot fix.
--
-- HOW TO APPLY IT (there is no `supabase db push` flow in this repo)
--
-- The author cannot run DDL: the repo's committed Postgres password is stale
-- (28P01) and the service-role key cannot execute DDL. Run this file once in
-- the Supabase SQL editor, then set a password for the role there, and never
-- commit it:
--
--   alter role veritas_audit_ro with login password '<long random secret>';
--
-- Then add the connection string as a repository secret. Use the session
-- pooler (port 5432) or the direct host; a transaction pooler works for reads
-- but adds no value here. pg follows libpq's sslmode=require as "verify", and
-- Node does not trust Supabase's private root, so either append
-- `uselibpqcompat=true` or pin PGSSLROOTCERT to Supabase's CA:
--
--   postgresql://veritas_audit_ro:<secret>@<host>:5432/postgres?sslmode=require&uselibpqcompat=true
--
--   gh secret set AUDIT_DATABASE_URL
--
-- IDEMPOTENT: every statement is guarded or safe to repeat. Re-running the
-- file does not reset the password, does not widen the grants, and re-passes
-- the assertion. If the assertion raises, its hint says what to do: the role
-- predates this file with attributes a non-superuser cannot clear, so drop and
-- recreate it (or have a superuser clear them) and run the file again.
--
-- NOT PART OF A DEPLOY. No application code reads this role; it exists only for
-- the scheduled workflow and for a human running the same audits by hand.

do $$
begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'veritas_audit_ro') then
    create role veritas_audit_ro;
  end if;
end
$$;

-- Least privilege: login is needed, every session starts read-only even if a
-- caller forgets the audit's own READ ONLY transaction, and NOINHERIT prevents
-- this role from acquiring privileges through any membership it is later
-- granted. The escalation attributes cannot be altered here (see the header),
-- so the block below asserts them instead.
alter role veritas_audit_ro with
  login
  noinherit;
alter role veritas_audit_ro set default_transaction_read_only = on;
alter role veritas_audit_ro set statement_timeout = '300s';

-- Fail closed. `create role` supplies the safe attribute defaults and this file
-- cannot restate them as a non-superuser, so prove the values the grants are
-- about to rest on instead of trusting a default that a pre-existing role may
-- not have.
do $$
declare
  role_state record;
  unsafe text[] := '{}';
begin
  select rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls, rolcanlogin
    into role_state
    from pg_catalog.pg_roles
   where rolname = 'veritas_audit_ro';

  if not found then
    raise exception 'veritas_audit_ro does not exist after the guarded create'
      using hint = 'Run this file as a role with CREATEROLE so the create block above can take effect.';
  end if;

  if role_state.rolsuper then unsafe := array_append(unsafe, 'SUPERUSER'); end if;
  if role_state.rolcreatedb then unsafe := array_append(unsafe, 'CREATEDB'); end if;
  if role_state.rolcreaterole then unsafe := array_append(unsafe, 'CREATEROLE'); end if;
  if role_state.rolreplication then unsafe := array_append(unsafe, 'REPLICATION'); end if;
  if role_state.rolbypassrls then unsafe := array_append(unsafe, 'BYPASSRLS'); end if;

  if cardinality(unsafe) > 0 then
    raise exception 'veritas_audit_ro has escalation attributes: %', array_to_string(unsafe, ', ')
      using hint = 'The role pre-existed with unsafe attributes. Drop and recreate it (drop role veritas_audit_ro;) and run this file again, or have a superuser clear them with: alter role veritas_audit_ro with nosuperuser nocreatedb nocreaterole noreplication nobypassrls;';
  end if;

  if not role_state.rolcanlogin then
    raise exception 'veritas_audit_ro cannot log in after this migration'
      using hint = 'Re-run: alter role veritas_audit_ro with login; then run this file again.';
  end if;
end
$$;

-- CONNECT on whatever database this actually is, rather than hard-coding the
-- Supabase default name.
do $$
begin
  execute format('grant connect on database %I to veritas_audit_ro', current_database());
end
$$;

grant usage on schema public to veritas_audit_ro;

-- The occurrence tables the coverage gate judges. Greek stores its position in
-- `position`; Hebrew and Aramaic use `word_index`; all three are read whole.
grant select on table public.greek_occurrences to veritas_audit_ro;
grant select on table public.hebrew_occurrences to veritas_audit_ro;
grant select on table public.aramaic_occurrences to veritas_audit_ro;

-- The migration ledger, for the reconciliation report. The catalog probes do
-- not need this, but the report prints how many versions the ledger records
-- beside what the catalog proves, which is the defect the tool exists for.
grant usage on schema supabase_migrations to veritas_audit_ro;
grant select on table supabase_migrations.schema_migrations to veritas_audit_ro;

comment on role veritas_audit_ro is
  'SELECT-only role for .github/workflows/database-integrity.yml. Grants: usage on public, select on greek_occurrences/hebrew_occurrences/aramaic_occurrences, usage on supabase_migrations, select on schema_migrations. No write access.';
