-- Least privilege for the private word-study table.
--
-- The table creation migration granted the four DML privileges but Supabase's
-- default privileges had also left TRUNCATE, REFERENCES and TRIGGER on the
-- authenticated role. TRUNCATE bypasses row-level security: a signed-in user
-- holding it could empty every user's study rows through any SQL surface that
-- exposes TRUNCATE. PostgREST does not expose it today, but the privacy
-- boundary should not depend on that. Revoke everything and grant back only
-- SELECT/INSERT/UPDATE/DELETE, which the app actually uses and which RLS
-- filters per row.
--
-- The table-creation migration carries the same final statement; this file is
-- the applied correction for a database that ran the earlier revision.

revoke all on table public.word_study_entries from anon, authenticated;

grant select, insert, update, delete on table public.word_study_entries to authenticated;
