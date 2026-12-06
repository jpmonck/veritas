-- Exegete (evidence-list) mode for the Ask surface.
--
-- The chat's stored modes were `general`, `study`, `prepare` and `language`.
-- Exegete is a fifth mode: it returns an evidence table whose every text cell
-- was read back from the corpus, beside a short prose lead and closing. The
-- mode's depth (`standard` or `deep`) lives in `study_messages.metadata`,
-- alongside the table itself (`metadata.exegesis`), because `study_messages`
-- has no mode column.
--
-- Idempotent: the constraint is dropped and re-added only when its definition
-- does not already name `exegete`. The comment is replaced with the current
-- shape of the annotation.
--
-- Apply order matters only in one direction: the application code can run
-- before this migration. It attempts the `exegete` mode, falls back to storing
-- the conversation as `general` on the mode CHECK, and records that fact in
-- `metadata.exegesis.storage`; see `lib/services/study-mode-storage.ts`.
begin;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'study_conversations_mode_check'
      and conrelid = 'public.study_conversations'::regclass
      and pg_get_constraintdef(oid) not like '%''exegete''%'
  ) then
    alter table public.study_conversations
      drop constraint study_conversations_mode_check;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'study_conversations_mode_check'
      and conrelid = 'public.study_conversations'::regclass
  ) then
    alter table public.study_conversations
      add constraint study_conversations_mode_check
      check (mode = any (array['general', 'study', 'prepare', 'language', 'exegete']));
  end if;
end
$$;

comment on column public.study_messages.metadata is
  'Per-turn annotation written beside the reply: general-mode verification of references and quotations, the retrieved evidence index and next steps, and for the exegete mode the structured evidence table under `exegesis` with its per-row verification. Owner: Ask chat.';

commit;
