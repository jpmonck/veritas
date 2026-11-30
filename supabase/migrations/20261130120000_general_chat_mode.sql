-- General chat mode for the Ask surface.
--
-- The chat had three evidence-dense modes (`study`, `prepare`, `language`) and
-- every one of them primed the reply with a passage-and-lexicon packet. This
-- migration lets the conversation record the fourth, `general`, which is the
-- ordinary-reader default and retrieves through tool calls instead.
--
-- `study_messages.metadata` carries the per-turn structured annotation the
-- general path writes beside the reply: the verification result for each
-- scriptural reference and quotation, the retrieved evidence index, and the
-- next steps derived from it. The column is additive and nullable-by-default
-- so every stored turn keeps loading unchanged.
--
-- Idempotent: the constraint is dropped and re-added only when its definition
-- does not already name `general`, and the column uses `if not exists`.
begin;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'study_conversations_mode_check'
      and conrelid = 'public.study_conversations'::regclass
      and pg_get_constraintdef(oid) not like '%''general''%'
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
      check (mode = any (array['general', 'study', 'prepare', 'language']));
  end if;
end
$$;

alter table public.study_messages
  add column if not exists metadata jsonb not null default '{}'::jsonb;

comment on column public.study_messages.metadata is
  'Per-turn annotation written beside the reply: general-mode verification of references and quotations, the retrieved evidence index, and next steps. Empty for the packet-primed study modes. Owner: Ask chat.';

commit;
