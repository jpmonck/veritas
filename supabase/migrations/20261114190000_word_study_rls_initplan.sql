-- Performance-only rewrite of the four word_study_entries policies.
--
-- Supabase's `auth_rls_initplan` advisor flags every policy below because it
-- calls `auth.uid()` directly. Postgres can treat that call as non-constant and
-- re-evaluate it per row instead of once per statement. Wrapping it in a
-- scalar subquery — `(select auth.uid())` — makes it an InitPlan, evaluated
-- once, with the same value.
--
-- SECURITY SEMANTICS ARE UNCHANGED. The predicate is still exactly
-- "the row's user_id equals the caller's uid", the policy names, commands and
-- roles are unchanged, and there is still no public/anon path. `auth.uid()`
-- returning NULL (no JWT) still evaluates to unknown, which denies, and the
-- anon role still has no table grant at all.
--
-- Applied as a new migration rather than editing 20261114150000: that file is
-- already in the ledger, and rewriting applied history would make the ledger
-- and the files disagree.

drop policy if exists "Users read own word study" on public.word_study_entries;
create policy "Users read own word study"
  on public.word_study_entries for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own word study" on public.word_study_entries;
create policy "Users insert own word study"
  on public.word_study_entries for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own word study" on public.word_study_entries;
create policy "Users update own word study"
  on public.word_study_entries for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own word study" on public.word_study_entries;
create policy "Users delete own word study"
  on public.word_study_entries for delete
  using ((select auth.uid()) = user_id);
