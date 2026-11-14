-- Private per-user word study: one row per (user, word).
--
-- This is deliberately NOT the same thing as public.personal_lexicon_entries.
-- That table is a display overlay that changes what a user sees in the reader;
-- this table is the user's own study record (a star and/or a note) and is never
-- read by the lexicon, the reader, or any shared surface. The two are separate
-- so a private note can never be rendered as a lexicon statement.
--
-- Identity: `word_key` is a namespaced, deterministic key built by the app
-- (lib/word-study/identity.ts):
--
--   lex:hebrew:H2617               a Strong's-linked word
--   form:hebrew:<normalized form>  a word whose occurrence has no Strong's number
--   fused:hebrew:<form>:<parts>    a fused form with no entry of its own
--
-- Language is inside the key because Aramaic is filed under Hebrew numbering:
-- Hebrew H4430 and Aramaic H4430 are different words. Display fields are a
-- snapshot (`surface_form`, `lemma`, `transliteration`, `gloss_snapshot`) so
-- the study list can render without depending on a live lexicon read, and so a
-- later lexicon edit cannot silently rewrite what the user saved.
--
-- One row, two nullable facets: `favourited_at` and `note_body`. This was chosen
-- over separate favourites/notes tables because they are two facets of the same
-- study entry. Unstarring keeps a note; clearing a note keeps a star; a row is
-- deleted only when both are gone (enforced by word_study_entries_has_content).

create table if not exists public.word_study_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- The identity. Never a foreign key: a word with no lexicon entry and a fused
  -- form both need to be savable, and the core corpus is immutable anyway.
  word_key text not null,
  kind text not null,
  language text not null,
  strongs_number text,
  normalized_form text not null default '',
  surface_form text,
  lemma text,
  transliteration text,
  -- A reference-work gloss captured when the word was starred. Never user text:
  -- the user's own words live in note_body.
  gloss_snapshot text,
  components jsonb not null default '[]'::jsonb,
  -- Folded transliteration used for the app's alphabetical order. Stored rather
  -- than computed per request so the sort is identical in the API, the export
  -- and the tests.
  sort_key text not null default '',

  favourited_at timestamptz,
  note_body text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint word_study_entries_word_key_check
    check (char_length(word_key) between 1 and 400),
  constraint word_study_entries_kind_check
    check (kind in ('strongs', 'form', 'fused')),
  constraint word_study_entries_language_check
    check (language in ('greek', 'hebrew', 'aramaic', 'latin')),
  constraint word_study_entries_strongs_check
    check (strongs_number is null or char_length(strongs_number) between 2 and 32),
  constraint word_study_entries_components_check
    check (jsonb_typeof(components) = 'array'),
  constraint word_study_entries_note_length_check
    check (note_body is null or char_length(note_body) <= 20000),
  constraint word_study_entries_note_not_blank_check
    check (note_body is null or btrim(note_body) <> ''),
  -- An empty row must not exist. The service deletes the row instead of
  -- writing one with neither facet, so this catches a bug rather than a user.
  constraint word_study_entries_has_content
    check (favourited_at is not null or note_body is not null)
);

-- The idempotency contract. lib/word-study/service.ts names exactly these two
-- columns, in this order, as WORD_STUDY_CONFLICT_TARGET.
create unique index if not exists word_study_entries_natural_key
  on public.word_study_entries (user_id, word_key);

-- One index per supported order, all scoped to the owning user first. The
-- alphabetical index carries the same tiebreak as sortWordStudyEntries so a
-- future paginated read can keep the ordering in SQL.
create index if not exists idx_word_study_user_alphabetical
  on public.word_study_entries (user_id, sort_key, language, word_key);

create index if not exists idx_word_study_user_added
  on public.word_study_entries (user_id, created_at desc);

create index if not exists idx_word_study_user_updated
  on public.word_study_entries (user_id, updated_at desc);

create index if not exists idx_word_study_user_favourited
  on public.word_study_entries (user_id, favourited_at desc)
  where favourited_at is not null;

create or replace function public.word_study_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.word_study_touch_updated_at() from public, anon, authenticated;

drop trigger if exists word_study_entries_touch_updated_at
  on public.word_study_entries;

create trigger word_study_entries_touch_updated_at
  before update on public.word_study_entries
  for each row execute function public.word_study_touch_updated_at();

alter table public.word_study_entries enable row level security;

-- Every policy is bound to auth.uid(). There is no public read, no anon policy,
-- no service path in the app that bypasses the check, and no view or aggregate
-- that selects from this table. A note is reachable only by its owner's
-- authenticated session.
drop policy if exists "Users read own word study" on public.word_study_entries;
create policy "Users read own word study"
  on public.word_study_entries for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own word study" on public.word_study_entries;
create policy "Users insert own word study"
  on public.word_study_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own word study" on public.word_study_entries;
create policy "Users update own word study"
  on public.word_study_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own word study" on public.word_study_entries;
create policy "Users delete own word study"
  on public.word_study_entries for delete
  using (auth.uid() = user_id);

-- Belt and braces on top of RLS: the anon role has no table privilege at all,
-- so a signed-out query fails at the grant layer even before a policy is
-- evaluated. The authenticated role is reduced to the four DML privileges the
-- app uses — TRUNCATE in particular would bypass RLS and must not be held by a
-- signed-in user.
revoke all on table public.word_study_entries from anon, authenticated;
grant select, insert, update, delete on table public.word_study_entries to authenticated;

comment on table public.word_study_entries is
  'Private per-user starred words and notes. RLS: owner-only for every operation; no public read.';
comment on column public.word_study_entries.word_key is
  'Namespaced stable identity (lex:/form:/fused:) built by lib/word-study/identity.ts.';
comment on column public.word_study_entries.gloss_snapshot is
  'Reference-work gloss captured at save time; never the user''s note.';
comment on column public.word_study_entries.note_body is
  'The user''s private free text. Owner-only through RLS; NULL when the entry is only starred.';
comment on column public.word_study_entries.favourited_at is
  'When the word was starred. NULL on a note-only entry; the row keeps the original date when re-starred.';
