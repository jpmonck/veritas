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
-- IDEMPOTENT: every statement is guarded or a no-op when repeated. Re-running
-- the file does not reset the password and does not widen the grants.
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

-- Least privilege: login is needed, everything that can write or escalate is
-- explicitly off, and every session starts read-only even if a caller forgets
-- the audit's own READ ONLY transaction.
alter role veritas_audit_ro with
  login
  nosuperuser
  nocreatedb
  nocreaterole
  noinherit
  noreplication
  nobypassrls;
alter role veritas_audit_ro set default_transaction_read_only = on;
alter role veritas_audit_ro set statement_timeout = '300s';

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
