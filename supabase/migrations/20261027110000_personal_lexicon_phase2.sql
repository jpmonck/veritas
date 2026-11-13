-- Personal lexicon, phase 2: sparse field overrides and multi-sense splits.
--
-- Phase 1 (20261026120000_personal_lexicon.sql) landed one overlay table with
-- row_kind in ('gloss','suppression'). This migration adds the two row kinds
-- the plan describes, additively, without rewriting the phase-1 shape:
--
--   * `override` — a sparse projection of ONE core entry's display fields.
--     `overridden_fields` lists exactly the fields the user set; each value
--     lives in its own column and every other field still comes from core.
--     A NULL column therefore means "no opinion", which is why a value is
--     never copied from core into this table: the core row remains the only
--     copy of core text and stays retrievable and unmodified.
--
--   * `split` — one core entry replaced by the user's own ordered senses,
--     stored in `personal_lexicon_split_senses` with an explicit `position`
--     and a lineage link (`core_sense_index`, `core_sense_text`) back to the
--     core sense each one derives from.
--
--   * `personal_lexicon_revisions` — append-only history. A trigger snapshots
--     the row (and its senses) before every UPDATE, so an edit never destroys
--     the previous gloss text or the previous split.
--
-- NATURAL KEYS
--
--   gloss / suppression keep the phase-1 key unchanged:
--     (user_id, normalized_form, language_key, strongs_key, lemma_key,
--      row_kind, suppressed_key)
--
--   override / split are TARGETED rows: they must name a core entry by its
--   canonical key, and two of them are the same entry exactly when the user,
--   the row kind, the core language and the canonical core key match. Their
--   key is `(user_id, target_key)`, a non-partial unique index so PostgREST's
--   `on_conflict=user_id,target_key` can infer it. `target_key` is a stored
--   generated column that is NULL for gloss/suppression rows; PostgreSQL's
--   default NULLS DISTINCT leaves those rows unconstrained by it, so phase 1
--   is untouched. The spelling the user typed is deliberately NOT part of a
--   targeted key: a different transliteration is not a different core entry.
--
-- RLS is `auth.uid() = user_id` on all three tables; child rows additionally
-- require the parent entry to belong to the caller, so a guessed entry id can
-- never be used to attach senses or history to someone else's row.
--
-- Re-runnable and transactional: every DDL statement is guarded, and the
-- verification block at the end RAISES (aborting the transaction) rather than
-- letting a half-applied schema commit.

begin;

-- ---------------------------------------------------------------------------
-- 1. Phase-2 columns on the entries table.
-- ---------------------------------------------------------------------------

alter table public.personal_lexicon_entries
  add column if not exists overridden_fields text[] not null default '{}'::text[],
  add column if not exists override_transliteration text,
  add column if not exists override_part_of_speech text;

-- The canonical target of an override/split, as one comparable string:
--   <row kind>:<core language>:S:<STRONGS>   or   <row kind>:<core language>:L:<lemma>
-- The row kind is part of it because an override of G3056 and a split of G3056
-- are different entries that a user may want at the same time: fixing the
-- transliteration must not turn into replacing the senses.
-- NULL for gloss/suppression rows, which are keyed by the phase-1 natural key.
-- The expression uses only immutable functions so it can be a stored generated
-- column (`concat()` is stable, not immutable, hence `||`).
alter table public.personal_lexicon_entries
  add column if not exists target_key text generated always as (
    case
      when row_kind in ('override', 'split') then
        row_kind || ':' || coalesce(language, '') || ':' ||
        case
          when nullif(btrim(coalesce(strongs_number, '')), '') is not null
            then 'S:' || upper(btrim(strongs_number))
          else 'L:' || lower(btrim(coalesce(lemma, '')))
        end
      else null
    end
  ) stored;

-- ---------------------------------------------------------------------------
-- 2. Constraints. All named, all dropped-then-added, so a re-run converges.
-- ---------------------------------------------------------------------------

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_row_kind_check;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_row_kind_check
  check (row_kind in ('gloss', 'suppression', 'override', 'split'));

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_gloss_required;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_gloss_required
  check (
    case
      -- An added gloss must have text.
      when row_kind = 'gloss' then gloss is not null and btrim(gloss) <> ''
      -- An override only carries the gloss column when it names that field.
      when 'gloss' = any (overridden_fields) then gloss is not null and btrim(gloss) <> ''
      -- Nothing else stores a gloss: a split's text lives in its senses, and a
      -- suppression records a target, not replacement text.
      else gloss is null
    end
  );

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_suppression_has_target;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_suppression_has_target
  check (row_kind <> 'suppression' or strongs_number is not null or lemma is not null);

-- Only the three display fields are overridable. Lemma and the Strong's/Veritas
-- key are identity, not display: overriding them would silently retarget the
-- row at a different core entry.
alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_override_fields_check;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_override_fields_check
  check (
    overridden_fields <@ array['transliteration', 'part_of_speech', 'gloss']::text[]
  );

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_override_required;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_override_required
  check (row_kind <> 'override' or cardinality(overridden_fields) > 0);

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_override_only;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_override_only
  check (row_kind = 'override' or cardinality(overridden_fields) = 0);

-- A declared field must carry a value, and an undeclared field must be empty:
-- otherwise the row would claim to inherit core for a field it actually holds
-- text for. `gloss` is covered by personal_lexicon_entries_gloss_required.
alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_override_transliteration_check;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_override_transliteration_check
  check (
    ('transliteration' = any (overridden_fields))
      = (override_transliteration is not null and btrim(override_transliteration) <> '')
  );

alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_override_part_of_speech_check;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_override_part_of_speech_check
  check (
    ('part_of_speech' = any (overridden_fields))
      = (override_part_of_speech is not null and btrim(override_part_of_speech) <> '')
  );

-- A targeted row must name a real core language and a canonical core key; a
-- spelling cannot identify a core entry, and Hebrew H4430 is not Aramaic H4430.
alter table public.personal_lexicon_entries
  drop constraint if exists personal_lexicon_entries_targeted_core_key;
alter table public.personal_lexicon_entries
  add constraint personal_lexicon_entries_targeted_core_key
  check (
    row_kind not in ('override', 'split')
    or (
      strongs_number is not null
      and language in ('greek', 'hebrew', 'aramaic', 'latin')
    )
  );

-- ---------------------------------------------------------------------------
-- 3. The targeted natural key.
-- ---------------------------------------------------------------------------

-- Non-partial on purpose: PostgREST's `on_conflict=user_id,target_key` cannot
-- infer a partial index (PostgreSQL needs the statement's WHERE clause to match
-- the predicate). NULLS DISTINCT keeps gloss/suppression rows, whose
-- target_key is NULL, unconstrained by it.
create unique index if not exists personal_lexicon_entries_target_key
  on public.personal_lexicon_entries (user_id, target_key);

comment on column public.personal_lexicon_entries.target_key is
  'Canonical target of an override/split: <row kind>:<language>:S:<strongs> or <row kind>:<language>:L:<lemma>. NULL for gloss/suppression rows.';

comment on column public.personal_lexicon_entries.overridden_fields is
  'Sparse override: exactly the display fields this row replaces. Empty for every other row kind.';

comment on column public.personal_lexicon_entries.row_kind is
  'gloss = own gloss; suppression = hide a core sense; override = sparse field projection; split = own ordered senses.';

-- ---------------------------------------------------------------------------
-- 4. Split senses: one row per sense, ordered by the user.
-- ---------------------------------------------------------------------------

create table if not exists public.personal_lexicon_split_senses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id uuid not null references public.personal_lexicon_entries(id) on delete cascade,

  -- The user's order, explicit and stable. Never row-insertion order.
  position integer not null,

  gloss text not null,

  -- Lineage back to the core sense this came from. Both nullable: a user may
  -- split the whole entry without naming a sense. `core_sense_text` is the core
  -- sense as it read at write time, kept as a citation even if core changes.
  core_sense_index integer,
  core_sense_text text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint personal_lexicon_split_senses_position_check
    check (position >= 0 and position < 24),
  constraint personal_lexicon_split_senses_gloss_check
    check (char_length(btrim(gloss)) between 1 and 2000),
  constraint personal_lexicon_split_senses_core_index_check
    check (core_sense_index is null or core_sense_index >= 0),
  constraint personal_lexicon_split_senses_core_text_check
    check (core_sense_text is null or char_length(core_sense_text) <= 500)
);

-- One sense per position: a split's order is a key, not a hint.
create unique index if not exists personal_lexicon_split_senses_position
  on public.personal_lexicon_split_senses (entry_id, position);

create index if not exists idx_personal_lexicon_split_senses_owner
  on public.personal_lexicon_split_senses (user_id, entry_id);

alter table public.personal_lexicon_split_senses enable row level security;

drop policy if exists "Users read own split senses" on public.personal_lexicon_split_senses;
create policy "Users read own split senses"
  on public.personal_lexicon_split_senses for select
  using (auth.uid() = user_id);

-- Every write additionally proves the parent entry is the caller's, so a
-- guessed entry id cannot attach senses to someone else's split.
drop policy if exists "Users insert own split senses" on public.personal_lexicon_split_senses;
create policy "Users insert own split senses"
  on public.personal_lexicon_split_senses for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.personal_lexicon_entries entry
      where entry.id = entry_id and entry.user_id = auth.uid()
    )
  );

drop policy if exists "Users update own split senses" on public.personal_lexicon_split_senses;
create policy "Users update own split senses"
  on public.personal_lexicon_split_senses for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.personal_lexicon_entries entry
      where entry.id = entry_id and entry.user_id = auth.uid()
    )
  );

drop policy if exists "Users delete own split senses" on public.personal_lexicon_split_senses;
create policy "Users delete own split senses"
  on public.personal_lexicon_split_senses for delete
  using (auth.uid() = user_id);

drop trigger if exists personal_lexicon_split_senses_touch_updated_at
  on public.personal_lexicon_split_senses;
create trigger personal_lexicon_split_senses_touch_updated_at
  before update on public.personal_lexicon_split_senses
  for each row execute function public.personal_lexicon_touch_updated_at();

comment on table public.personal_lexicon_split_senses is
  'The ordered senses of one personal split. Each row cites the core sense it derives from, so lineage survives edits.';
comment on column public.personal_lexicon_split_senses.position is
  'Display order inside the split, 0-based and user-controlled. Unique per entry.';

-- ---------------------------------------------------------------------------
-- 5. Revisions: append-only history of what the row used to say.
-- ---------------------------------------------------------------------------

create table if not exists public.personal_lexicon_revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id uuid not null references public.personal_lexicon_entries(id) on delete cascade,

  revision integer not null,
  change_kind text not null default 'edit',

  -- The gloss text as it was before the edit, copied out of the snapshot so a
  -- history list does not have to parse JSON to show it.
  gloss text,

  -- The prior row plus its prior split senses, as JSON. The core entry is not
  -- copied: it is immutable and is re-read from core when needed.
  snapshot jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),

  constraint personal_lexicon_revisions_revision_check
    check (revision >= 1),
  constraint personal_lexicon_revisions_change_kind_check
    check (change_kind in (
      'create', 'edit', 'override', 'suppress', 'unsuppress',
      'split', 'merge', 'archive', 'restore', 'link', 'unlink'
    ))
);

create unique index if not exists personal_lexicon_revisions_natural_key
  on public.personal_lexicon_revisions (entry_id, revision);

create index if not exists idx_personal_lexicon_revisions_owner
  on public.personal_lexicon_revisions (user_id, entry_id, revision desc);

alter table public.personal_lexicon_revisions enable row level security;

drop policy if exists "Users read own personal lexicon revisions" on public.personal_lexicon_revisions;
create policy "Users read own personal lexicon revisions"
  on public.personal_lexicon_revisions for select
  using (auth.uid() = user_id);

drop policy if exists "Users append own personal lexicon revisions" on public.personal_lexicon_revisions;
create policy "Users append own personal lexicon revisions"
  on public.personal_lexicon_revisions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.personal_lexicon_entries entry
      where entry.id = entry_id and entry.user_id = auth.uid()
    )
  );

-- No update or delete policy: this table is append-only. Removing the entry
-- removes its history by cascade, which is the documented "delete erases
-- history" behaviour; there is no half-forgotten revision.

comment on table public.personal_lexicon_revisions is
  'Append-only history for personal lexicon entries. Written by trigger before every UPDATE; never updated or deleted except by the entry cascade.';

-- Snapshot the previous state before an edit lands.
--
-- `revision` is max+1 per entry. Concurrent updates of the same row serialise on
-- the row lock, and each trigger statement takes a fresh READ COMMITTED
-- snapshot, so the second update sees the first revision rather than colliding
-- on personal_lexicon_revisions_natural_key.
create or replace function public.personal_lexicon_record_revision()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  next_revision integer;
  prior_senses jsonb;
begin
  select coalesce(max(revision), 0) + 1
    into next_revision
  from public.personal_lexicon_revisions
  where entry_id = new.id;

  select coalesce(jsonb_agg(to_jsonb(sense) order by sense.position), '[]'::jsonb)
    into prior_senses
  from public.personal_lexicon_split_senses sense
  where sense.entry_id = new.id;

  insert into public.personal_lexicon_revisions (
    user_id, entry_id, revision, change_kind, gloss, snapshot
  ) values (
    new.user_id,
    new.id,
    next_revision,
    case
      when new.row_kind = 'split' then 'split'
      when new.row_kind = 'override' then 'override'
      else 'edit'
    end,
    old.gloss,
    jsonb_build_object(
      'entry', to_jsonb(old),
      'split_senses', prior_senses
    )
  );

  return new;
end;
$$;

revoke all on function public.personal_lexicon_record_revision() from public, anon, authenticated;

drop trigger if exists personal_lexicon_entries_record_revision
  on public.personal_lexicon_entries;
create trigger personal_lexicon_entries_record_revision
  after update on public.personal_lexicon_entries
  for each row execute function public.personal_lexicon_record_revision();

-- ---------------------------------------------------------------------------
-- 6. Atomic split replacement.
-- ---------------------------------------------------------------------------

-- Replacing a split's senses touches two tables and must not half-apply, and a
-- client must not be able to write senses onto someone else's entry even with a
-- guessed id. One function, one transaction, ownership re-asserted in SQL.
create or replace function public.personal_lexicon_replace_split_senses(
  p_entry_id uuid,
  p_senses jsonb
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  owner_id uuid := auth.uid();
  target_kind text;
  item record;
  written integer := 0;
begin
  if owner_id is null then
    raise exception 'A signed-in user is required to replace split senses.'
      using errcode = '28000';
  end if;

  if p_senses is null or jsonb_typeof(p_senses) <> 'array' then
    raise exception 'Split senses must be a JSON array.' using errcode = '22023';
  end if;

  if jsonb_array_length(p_senses) < 1 or jsonb_array_length(p_senses) > 24 then
    raise exception 'A split needs between 1 and 24 senses.' using errcode = '22023';
  end if;

  select entry.row_kind
    into target_kind
  from public.personal_lexicon_entries entry
  where entry.id = p_entry_id and entry.user_id = owner_id;

  if target_kind is null then
    raise exception 'That personal lexicon entry is not yours or does not exist.'
      using errcode = '42501';
  end if;

  if target_kind <> 'split' then
    raise exception 'Only a split entry can carry senses.' using errcode = '22023';
  end if;

  -- Touch the parent first: the revision trigger then snapshots the previous
  -- senses (and gloss) before they are replaced.
  update public.personal_lexicon_entries
  set updated_at = now()
  where id = p_entry_id and user_id = owner_id;

  delete from public.personal_lexicon_split_senses
  where entry_id = p_entry_id and user_id = owner_id;

  for item in
    select element.value, (element.ordinality - 1)::integer as position
    from jsonb_array_elements(p_senses) with ordinality as element(value, ordinality)
  loop
    if item.value->>'gloss' is null or btrim(item.value->>'gloss') = '' then
      raise exception 'Sense % needs gloss text.', item.position + 1
        using errcode = '22023';
    end if;

    insert into public.personal_lexicon_split_senses (
      user_id, entry_id, position, gloss, core_sense_index, core_sense_text
    ) values (
      owner_id,
      p_entry_id,
      item.position,
      btrim(item.value->>'gloss'),
      nullif(item.value->>'core_sense_index', '')::integer,
      nullif(btrim(coalesce(item.value->>'core_sense_text', '')), '')
    );

    written := written + 1;
  end loop;

  return written;
end;
$$;

revoke all on function public.personal_lexicon_replace_split_senses(uuid, jsonb)
  from public, anon;
grant execute on function public.personal_lexicon_replace_split_senses(uuid, jsonb)
  to authenticated;

comment on function public.personal_lexicon_replace_split_senses(uuid, jsonb) is
  'Replace one split entry''s ordered senses atomically. Re-asserts auth.uid() ownership; refuses a foreign or non-split entry.';

-- ---------------------------------------------------------------------------
-- 7. Verification. A half-applied migration must not commit.
-- ---------------------------------------------------------------------------

do $$
declare
  missing text[] := array[]::text[];
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'personal_lexicon_entries'
      and column_name = 'overridden_fields'
  ) then
    missing := array_append(missing, 'column personal_lexicon_entries.overridden_fields');
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'personal_lexicon_entries'
      and column_name = 'target_key'
  ) then
    missing := array_append(missing, 'column personal_lexicon_entries.target_key');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'personal_lexicon_entries_row_kind_check'
      and conrelid = 'public.personal_lexicon_entries'::regclass
      and pg_get_constraintdef(oid) like '%split%'
  ) then
    missing := array_append(missing, 'constraint personal_lexicon_entries_row_kind_check (override/split)');
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname = 'public'
      and indexname = 'personal_lexicon_entries_target_key'
  ) then
    missing := array_append(missing, 'index personal_lexicon_entries_target_key');
  end if;

  if not exists (
    select 1 from pg_class
    where relname = 'personal_lexicon_split_senses'
      and relkind = 'r'
      and relrowsecurity
  ) then
    missing := array_append(missing, 'table personal_lexicon_split_senses (with RLS)');
  end if;

  if not exists (
    select 1 from pg_class
    where relname = 'personal_lexicon_revisions'
      and relkind = 'r'
      and relrowsecurity
  ) then
    missing := array_append(missing, 'table personal_lexicon_revisions (with RLS)');
  end if;

  if not exists (
    select 1 from pg_policy
    where polname = 'Users read own split senses'
      and polrelid = 'public.personal_lexicon_split_senses'::regclass
  ) then
    missing := array_append(missing, 'policy Users read own split senses');
  end if;

  if not exists (
    select 1 from pg_policy
    where polname = 'Users read own personal lexicon revisions'
      and polrelid = 'public.personal_lexicon_revisions'::regclass
  ) then
    missing := array_append(missing, 'policy Users read own personal lexicon revisions');
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'personal_lexicon_entries_record_revision'
      and tgrelid = 'public.personal_lexicon_entries'::regclass
  ) then
    missing := array_append(missing, 'trigger personal_lexicon_entries_record_revision');
  end if;

  if to_regprocedure(
    'public.personal_lexicon_replace_split_senses(uuid, jsonb)'
  ) is null then
    missing := array_append(missing, 'function personal_lexicon_replace_split_senses(uuid, jsonb)');
  end if;

  if array_length(missing, 1) > 0 then
    raise exception
      'personal lexicon phase 2 is half-applied; missing: %',
      array_to_string(missing, ', ');
  end if;
end;
$$;

commit;
