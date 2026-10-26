-- Per-user personal lexicon overlay.
--
-- The core lexicons (greek_words, hebrew_words, aramaic_words, their
-- occurrences, and the Latin catalog) are immutable and authoritative. This
-- table is a *display overlay* for one user: a row may add the user's own
-- gloss, or suppress an authoritative core sense. It never writes to a core
-- table and holds no foreign key to one, so a personal row cannot mutate or
-- orphan the corpus.
--
-- Natural key: (user_id, normalized_form, language_key, strongs_key,
-- lemma_key, row_kind, suppressed_key), enforced by
-- personal_lexicon_entries_natural_key.
--
-- Why it is stable:
--   * normalized_form is derived by the app from surface_form (Unicode NFD,
--     combining marks / Hebrew points removed, case-folded, punctuation and
--     repeated whitespace collapsed). Re-submitting "Chesed", "chesed " or
--     "CHESED" therefore targets the same row; "ḥesed" folds its accent to
--     "hesed", which is honestly a different consonant.
--   * language_key, strongs_key, lemma_key and suppressed_key are generated
--     from nullable columns, so a NULL ("no language", "no core link", "whole
--     entry suppression") compares equal across re-adds. PostgreSQL's default
--     NULLS DISTINCT would otherwise make every retry insert a duplicate.
--   * row_kind keeps an added gloss separate from a suppression, so a user may
--     both add their own gloss and suppress a core sense for the same form.
--   * language_key is in the key, so a Hebrew H4430 and an Aramaic H4430
--     (Aramaic is filed under Hebrew numbering) never collide as one entry.
--   * suppressed_key distinguishes suppressing one core sense from suppressing
--     the whole core entry.
--
-- Tiebreak: the app upserts on the natural key, so re-adding an identical entry
-- updates that row instead of creating a second one. When several personal
-- glosses legitimately target the same core entry (different languages or
-- spellings), resolution orders them by created_at asc, then id asc — oldest
-- first, UUID as the deterministic tiebreak. See lib/services/personal-lexicon.ts.

create table if not exists public.personal_lexicon_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- The form exactly as the user wrote it, and the matching key the app derives
  -- from it. Both are kept so display never has to re-normalize user text.
  surface_form text not null,
  normalized_form text not null,
  -- soundKey() of the surface form. Empty means the form is not Latin script
  -- (soundKey keeps a-z only), so phonetic matching is unavailable for it.
  phonetic_key text not null default '',

  -- Attribution, and a discriminator for the core link when it names one of
  -- greek/hebrew/aramaic/latin. Aramaic is filed under Hebrew numbering, so
  -- Hebrew H4430 and Aramaic H4430 must not stand in for each other.
  -- english/other/NULL are attribution-only; an English gloss for a Greek word
  -- is legitimate. The unique index includes language_key, so the two sides of
  -- a shared H-number can coexist.
  language text,

  -- Optional link into the core corpus. TEXT, not a foreign key: the core
  -- tables are immutable and this row must not be able to write to them. The
  -- app canonicalises strongs_number with normalizeStrongsId() before writing.
  strongs_number text,
  lemma text,

  -- The user's own gloss. Required for row_kind = 'gloss', NULL for a
  -- suppression (a suppression records a target, not replacement text).
  gloss text,

  row_kind text not null default 'gloss',

  -- Which authoritative sense to hide for row_kind = 'suppression'.
  -- NULL suppresses every sense of the linked core entry; a value suppresses
  -- the core sense whose text matches it case-insensitively.
  suppressed_gloss text,

  -- Generated key components. They exist so the unique index treats NULL as a
  -- real value ("none") and a re-add is idempotent.
  language_key text generated always as (coalesce(language, '')) stored,
  strongs_key text generated always as (coalesce(nullif(upper(btrim(strongs_number)), ''), '')) stored,
  lemma_key text generated always as (coalesce(nullif(lower(btrim(lemma)), ''), '')) stored,
  suppressed_key text generated always as (
    coalesce(nullif(lower(btrim(suppressed_gloss)), ''), '')
  ) stored,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint personal_lexicon_entries_surface_form_check
    check (char_length(btrim(surface_form)) between 1 and 160),
  constraint personal_lexicon_entries_normalized_form_check
    check (char_length(btrim(normalized_form)) between 1 and 160),
  constraint personal_lexicon_entries_language_check
    check (language is null or language in ('greek', 'hebrew', 'aramaic', 'latin', 'english', 'other')),
  constraint personal_lexicon_entries_row_kind_check
    check (row_kind in ('gloss', 'suppression')),
  constraint personal_lexicon_entries_gloss_required
    check (row_kind <> 'gloss' or (gloss is not null and char_length(btrim(gloss)) > 0)),
  constraint personal_lexicon_entries_suppression_has_target
    check (row_kind <> 'suppression' or strongs_number is not null or lemma is not null)
);

-- Re-runnable guard for a partially applied table: the constraints above are
-- named, so this block adds only the ones a previous run failed to create.
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'personal_lexicon_entries_gloss_required'
      and conrelid = 'public.personal_lexicon_entries'::regclass
  ) then
    alter table public.personal_lexicon_entries
      add constraint personal_lexicon_entries_gloss_required
      check (row_kind <> 'gloss' or (gloss is not null and char_length(btrim(gloss)) > 0));
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'personal_lexicon_entries_suppression_has_target'
      and conrelid = 'public.personal_lexicon_entries'::regclass
  ) then
    alter table public.personal_lexicon_entries
      add constraint personal_lexicon_entries_suppression_has_target
      check (row_kind <> 'suppression' or strongs_number is not null or lemma is not null);
  end if;
end;
$$;

-- The idempotency contract. The app's PERSONAL_LEXICON_CONFLICT_TARGET names
-- exactly these columns in exactly this order.
create unique index if not exists personal_lexicon_entries_natural_key
  on public.personal_lexicon_entries (
    user_id,
    normalized_form,
    language_key,
    strongs_key,
    lemma_key,
    row_kind,
    suppressed_key
  );

-- Resolver lookups: all personal rows for one user are read together.
create index if not exists idx_personal_lexicon_user_form
  on public.personal_lexicon_entries (user_id, normalized_form);

create index if not exists idx_personal_lexicon_user_strongs
  on public.personal_lexicon_entries (user_id, strongs_key);

create index if not exists idx_personal_lexicon_user_lemma
  on public.personal_lexicon_entries (user_id, lemma_key);

-- Fuzzy matching is only meaningful for rows that produced a sound key.
create index if not exists idx_personal_lexicon_user_phonetic
  on public.personal_lexicon_entries (user_id, phonetic_key)
  where phonetic_key <> '';

create or replace function public.personal_lexicon_touch_updated_at()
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

revoke all on function public.personal_lexicon_touch_updated_at() from public, anon, authenticated;

drop trigger if exists personal_lexicon_entries_touch_updated_at
  on public.personal_lexicon_entries;

create trigger personal_lexicon_entries_touch_updated_at
  before update on public.personal_lexicon_entries
  for each row execute function public.personal_lexicon_touch_updated_at();

alter table public.personal_lexicon_entries enable row level security;

-- Every policy is bound to auth.uid(). A signed-in user can read and write
-- only rows whose user_id is their own; there is no public read and no service
-- path that bypasses the check inside the app.
drop policy if exists "Users read own personal lexicon" on public.personal_lexicon_entries;
create policy "Users read own personal lexicon"
  on public.personal_lexicon_entries for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own personal lexicon" on public.personal_lexicon_entries;
create policy "Users insert own personal lexicon"
  on public.personal_lexicon_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own personal lexicon" on public.personal_lexicon_entries;
create policy "Users update own personal lexicon"
  on public.personal_lexicon_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own personal lexicon" on public.personal_lexicon_entries;
create policy "Users delete own personal lexicon"
  on public.personal_lexicon_entries for delete
  using (auth.uid() = user_id);

comment on table public.personal_lexicon_entries is
  'Per-user display overlay on the immutable core lexicons. Adds a gloss or suppresses a core sense; never writes to a core table.';

comment on column public.personal_lexicon_entries.row_kind is
  'gloss = the user''s own gloss; suppression = hide a core sense for this user.';

comment on column public.personal_lexicon_entries.strongs_number is
  'Canonical core link (normalizeStrongsId), deliberately not a foreign key: the core corpus is immutable.';

comment on column public.personal_lexicon_entries.suppressed_gloss is
  'For suppression rows: the core sense to hide. NULL hides the whole linked core entry.';

comment on index public.personal_lexicon_entries_natural_key is
  'Idempotent re-add key. NULL key parts are stored as empty generated keys so retries conflict instead of duplicating.';
