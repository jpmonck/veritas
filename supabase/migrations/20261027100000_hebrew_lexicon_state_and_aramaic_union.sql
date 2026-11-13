-- Hebrew lexicon state + canonical Aramaic verse union.
--
-- WHY THIS MIGRATION EXISTS
--
-- Two measured data-quality defects, both reported by
-- `npm run audit:occurrences -- --lexicon --scope=database` on 2026-10-27:
--
--   1. 5,951 `hebrew_occurrences` rows (4,802 verses) have
--      `hebrew_word_id IS NULL`. They are not unimported rows: 5,853 of them
--      are fused bound forms such as `ל֖/וֹ` (lamed + 3ms suffix) and
--      `וְ֝/ל֗/וֹ` (conjunctive vav + lamed + suffix). WLC writes the split in
--      the surface form (`/`) and in `morphological_code` (`HR/Sp3ms`), and
--      `hebrew_words` already carries the H90xx entries those morphemes name
--      (H9002 conjunctive vav, H9003 beth, H9004 kaph, H9005 lamed, H9006 mem,
--      H9008 interrogative he, H9030-H9039 object suffixes). The remaining 98
--      are 97 Aramaic bound forms with no numbered entry in `aramaic_words`
--      (that lexicon has no H90xx series) and one lexical ketiv verb form
--      (`2 Chronicles 25:17`, word 15, `HVqv2ms`, written `לך`) whose row
--      carries no lemma number. Resolving that one would require the ketiv/qere
--      reading, not a morphological rule, so it is recorded as `unresolved`
--      rather than guessed.
--
--      These counts are measured, not assumed: they are what
--      `scripts/lib/hebrew-morphemes.ts` produces over the live 5,951 rows
--      using only the stored form and morphology, and they are reproduced by
--      `npm run audit:occurrences -- --lexicon --scope=database`.
--
--      NOTE: `hebrew_word_id` on the occurrence row stays NULL for all 5,951,
--      by design. A single foreign key cannot represent a multi-morpheme form,
--      so "linked" is not what this migration claims for those rows. It claims
--      they are *classifiable*: the child table records the source's own split
--      and each component's real lexicon row, and the view states which kind of
--      absence (if any) remains.
--
--      `hebrew_occurrence_morphemes` records the source's own split for those
--      rows. It does not update the occurrence row, so no word_index moves and
--      no positioned word is duplicated. `hebrew_occurrence_lexicon_states`
--      turns the child rows into one explicit status per occurrence:
--      `linked`, `morpheme_linked`, `no_lexicon_entry`, `unresolved` or
--      `unclassified` (migration applied but backfill not yet run). The
--      difference between `no_lexicon_entry` and `unresolved` is the whole
--      point: the first is a real absence in the lexicon, the second is a
--      possible import gap and must not be presented as an absence.
--
--   2. 193 of 268 `aramaic_occurrences` verses are non-contiguous. Measured
--      against the Hebrew companion: 525 positions are absent, of which 424
--      are Aramaic words whose Strong's number has no `aramaic_words` row
--      (proper names and אֱלָהּ are stored only in the Hebrew lexicon), 97 are
--      the Aramaic bound forms above, and 4 are the Hebrew opening of
--      Daniel 2:4 (a real language switch). The union of the two tables is
--      contiguous for all 268 verses (4,830 rows, zero gaps). Completing the
--      standalone table would require inventing 521 lexicon links and storing
--      four Hebrew words in an Aramaic table, so the union is declared the
--      canonical source of truth here instead.
--
--      `aramaic_occurrences` holds 4,305 rows and none of them is unpositioned
--      (the 7 legacy unpositioned rows named in 20261025090000 are gone). The
--      view drops unpositioned rows on both sides anyway, so a future stray row
--      cannot fabricate a position.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not change what the application serves. The runtime union already
-- lives in `lib/services/occurrence-merge.ts` and is used by the chapter
-- reader; `get_authorial_fingerprints` already counts the union (live Aramaic
-- tokenCount 4,830). These views make that same rule queryable and auditable in
-- SQL, and the comments below stop the standalone table being read as a whole
-- verse. No application code selects from these views yet, so applying this
-- migration is safe before any deploy and changes no rendered text.
--
-- ORDER OF OPERATIONS
--
--   1. Run this migration by hand (this repo does not apply migrations
--      automatically).
--   2. Run `npx tsx scripts/backfill-hebrew-morphemes.ts --dry-run` to see the
--      split, then `--apply --limit=N` (or `--apply --all` for the full 5,951).
--      Until then every unlinked row reports `unclassified`, which is explicit
--      rather than blank.
--   3. Re-run `npm run audit:occurrences -- --lexicon --scope=database`.
--      Add `--lexicon-table=hebrew_occurrences --lexicon-limit=5000` for a
--      one-second check of the first 5,000 rows; a capped run prints PARTIAL.
--
-- Every statement below is re-runnable. The verification block raises, so a
-- half-applied state is rolled back instead of committed.

begin;

create table if not exists public.hebrew_occurrence_morphemes (
  id bigint generated always as identity primary key,
  occurrence_id uuid not null references public.hebrew_occurrences(id) on delete cascade,
  morpheme_index smallint not null check (morpheme_index between 1 and 32),
  surface text not null,
  morph_code text not null default '',
  role text not null check (
    role in (
      'conjunction',
      'preposition',
      'article',
      'particle',
      'suffix_pronoun',
      'object_marker',
      'lexical',
      'unparsed'
    )
  ),
  candidate_strongs text check (candidate_strongs is null or candidate_strongs ~ '^[A-Z][0-9]+'),
  hebrew_word_id uuid references public.hebrew_words(id) on delete restrict,
  state text not null check (state in ('linked', 'no_lexicon_entry', 'unresolved')),
  created_at timestamptz not null default now(),
  constraint hebrew_occurrence_morphemes_occurrence_index_key unique (occurrence_id, morpheme_index)
);

-- The unique constraint above is the idempotency key the backfill upserts
-- against. Add it by name if an earlier partial run created the table without
-- it; a failed add is loud rather than silently leaving duplicates possible.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'hebrew_occurrence_morphemes_occurrence_index_key'
      and conrelid = 'public.hebrew_occurrence_morphemes'::regclass
  ) then
    alter table public.hebrew_occurrence_morphemes
      add constraint hebrew_occurrence_morphemes_occurrence_index_key
      unique (occurrence_id, morpheme_index);
  end if;
end $$;

create index if not exists hebrew_occurrence_morphemes_word_id_idx
  on public.hebrew_occurrence_morphemes (hebrew_word_id)
  where hebrew_word_id is not null;

comment on table public.hebrew_occurrence_morphemes is
  'The source''s own morpheme split for an occurrence whose single hebrew_word_id cannot carry the whole form. A child row never changes the occurrence''s word_index or surface form. state=linked means this component resolved to a real hebrew_words row; no_lexicon_entry means the lexicon has no numbered entry for the component; unresolved means the source shape looks lexical but could not be resolved and must be treated as a possible import gap.';

-- One explicit status per occurrence. `unclassified` only exists between this
-- migration and the backfill run; it is never silently reported as "no entry".
create or replace view public.hebrew_occurrence_lexicon_states
with (security_invoker = true)
as
select
  ho.id as occurrence_id,
  ho.book,
  ho.chapter,
  ho.verse,
  ho.word_index,
  ho.form,
  ho.morphological_code,
  ho.hebrew_word_id,
  coalesce(m.morpheme_count, 0)::integer as morpheme_count,
  coalesce(m.linked_morpheme_count, 0)::integer as linked_morpheme_count,
  case
    when ho.hebrew_word_id is not null then 'linked'
    when m.occurrence_id is null then 'unclassified'
    -- A partially written plan (fewer child rows than the source's own `/`
    -- slices) is not a linked row: the missing components would otherwise be
    -- reported as absent from the lexicon instead of absent from the write.
    when m.morpheme_count < coalesce(array_length(string_to_array(ho.form, '/'), 1), 1)
      then 'unresolved'
    when m.unresolved_morpheme_count > 0 then 'unresolved'
    when m.linked_morpheme_count = m.morpheme_count then 'morpheme_linked'
    when m.no_entry_morpheme_count = m.morpheme_count then 'no_lexicon_entry'
    -- A mix of linked and absent components is neither "every component
    -- resolves" nor "the lexicon has nothing for this form", so it fails closed.
    else 'unresolved'
  end as lexicon_status
from public.hebrew_occurrences ho
left join (
  select
    occurrence_id,
    count(*)::integer as morpheme_count,
    count(*) filter (where state = 'linked')::integer as linked_morpheme_count,
    count(*) filter (where state = 'no_lexicon_entry')::integer as no_entry_morpheme_count,
    count(*) filter (where state = 'unresolved')::integer as unresolved_morpheme_count
  from public.hebrew_occurrence_morphemes
  group by occurrence_id
) m on m.occurrence_id = ho.id;

comment on view public.hebrew_occurrence_lexicon_states is
  'One lexicon state per hebrew_occurrences row. linked = hebrew_word_id resolves; morpheme_linked = every component of a fused form has a child row and every child row resolves in hebrew_words; no_lexicon_entry = every component is bound morphology with no numbered lexicon entry (the Aramaic-clitic case); unresolved = a possible import gap (a lexical form with no lemma number, a form/morphology mismatch, a partially written split, or a mix of linked and absent components) and must not be shown as "no entry"; unclassified = the backfill has not run yet. A partial write is reported as unresolved, never as morpheme_linked, because the view compares the child-row count with the number of `/` slices in the stored form.';

-- The canonical Aramaic verse: an Aramaic row wins at a shared position, and
-- the Hebrew row fills only positions the Aramaic table lacks. This is the SQL
-- form of `mergeOccurrenceRows` / `mergeAramaicVerseRows`; the app and the
-- authorial-fingerprint function already use the same rule.
create or replace view public.aramaic_occurrence_union
with (security_invoker = true)
as
with aramaic_verses as (
  select distinct book, chapter, verse
  from public.aramaic_occurrences
  where word_index is not null
),
aramaic_rows as (
  select
    ao.book,
    ao.chapter,
    ao.verse,
    ao.word_index,
    ao.id as occurrence_id,
    'aramaic_occurrences'::text as source_table,
    'primary'::text as origin,
    ao.passage,
    ao.form,
    ao.morphological_code,
    ao.context_window,
    aw.strongs_number,
    aw.lemma,
    aw.definition
  from public.aramaic_occurrences ao
  join aramaic_verses av
    on av.book = ao.book and av.chapter = ao.chapter and av.verse = ao.verse
  left join public.aramaic_words aw on aw.id = ao.aramaic_word_id
  where ao.word_index is not null
),
backfill_rows as (
  select
    ho.book,
    ho.chapter,
    ho.verse,
    ho.word_index,
    ho.id as occurrence_id,
    'hebrew_occurrences'::text as source_table,
    'backfill'::text as origin,
    ho.passage,
    ho.form,
    ho.morphological_code,
    ho.context_window,
    hw.strongs_number,
    hw.lemma,
    hw.definition
  from public.hebrew_occurrences ho
  join aramaic_verses av
    on av.book = ho.book and av.chapter = ho.chapter and av.verse = ho.verse
  left join public.hebrew_words hw on hw.id = ho.hebrew_word_id
  where ho.word_index is not null
    and not exists (
      select 1
      from public.aramaic_occurrences ao
      where ao.book = ho.book
        and ao.chapter = ho.chapter
        and ao.verse = ho.verse
        and ao.word_index = ho.word_index
    )
)
select * from aramaic_rows
union all
select * from backfill_rows;

comment on view public.aramaic_occurrence_union is
  'The canonical Aramaic verse: aramaic_occurrences rows (origin=primary) plus the hebrew_occurrences rows that fill positions the Aramaic table lacks (origin=backfill). Both tables share Leningrad/MT word_index numbering. Unpositioned legacy rows are dropped on both sides. Row count for the 268 Aramaic verses is 4,830, with no 1..N gap. Do not read aramaic_occurrences alone as a whole verse.';

comment on table public.aramaic_occurrences is
  'PARTIAL DERIVATIVE of hebrew_occurrences, not a complete Aramaic text. The importer writes a row only when the WLC word has Aramaic morphology AND its Strong''s number resolves in aramaic_words. Measured 2026-10-27: 4,305 rows, 193 of 268 verses non-contiguous, 525 positions absent from the standalone table (424 Aramaic words whose Strong''s number is only in hebrew_words, 97 Aramaic bound morphemes with no numbered entry, 4 Hebrew words at the start of Daniel 2:4). Read public.aramaic_occurrence_union for the whole verse.';

-- Read-only access for the same roles that can already read the corpus. The
-- role may not exist in a database built without 20261025150000; grant only
-- when it does.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'veritas_audit_ro') then
    execute 'grant select on public.hebrew_occurrence_morphemes to veritas_audit_ro';
    execute 'grant select on public.hebrew_occurrence_lexicon_states to veritas_audit_ro';
    execute 'grant select on public.aramaic_occurrence_union to veritas_audit_ro';
  end if;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant select on public.hebrew_occurrence_morphemes to anon';
    execute 'grant select on public.hebrew_occurrence_lexicon_states to anon';
    execute 'grant select on public.aramaic_occurrence_union to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.hebrew_occurrence_morphemes to authenticated';
    execute 'grant select on public.hebrew_occurrence_lexicon_states to authenticated';
    execute 'grant select on public.aramaic_occurrence_union to authenticated';
  end if;
end $$;

-- VERIFICATION. Nothing below is advisory: a failure raises and the enclosing
-- transaction rolls back, so a schema that cannot answer the two questions is
-- never committed.
do $$
declare
  problems text[] := array[]::text[];
  duplicate_positions text;
  non_contiguous text;
  union_rows bigint;
  standalone_rows bigint;
begin
  if to_regclass('public.hebrew_occurrence_morphemes') is null then
    problems := problems || 'hebrew_occurrence_morphemes was not created';
  end if;
  if to_regclass('public.hebrew_occurrence_lexicon_states') is null then
    problems := problems || 'hebrew_occurrence_lexicon_states was not created';
  end if;
  if to_regclass('public.aramaic_occurrence_union') is null then
    problems := problems || 'aramaic_occurrence_union was not created';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'hebrew_occurrence_morphemes_occurrence_index_key'
      and conrelid = 'public.hebrew_occurrence_morphemes'::regclass
  ) then
    problems := problems || 'morpheme (occurrence_id, morpheme_index) uniqueness is not enforced';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'hebrew_occurrence_morphemes_state_check'
      and conrelid = 'public.hebrew_occurrence_morphemes'::regclass
  ) then
    problems := problems || 'morpheme state check constraint is missing';
  end if;

  if cardinality(problems) > 0 then
    raise exception 'lexicon-state migration verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the schema problem and re-run the migration.';
  end if;

  select count(*) into standalone_rows
  from public.aramaic_occurrences
  where word_index is not null;

  select count(*) into union_rows
  from public.aramaic_occurrence_union;

  if union_rows < standalone_rows then
    raise exception
      'aramaic_occurrence_union returned % row(s), fewer than the % positioned aramaic_occurrences rows',
      union_rows, standalone_rows
      using hint = 'The union must never lose an Aramaic row; fix the view before committing.';
  end if;

  select string_agg(
           format('%s %s:%s word_index %s (%s rows)', book, chapter, verse, word_index, n),
           '; ' order by book, chapter, verse, word_index
         )
    into duplicate_positions
    from (
      select book, chapter, verse, word_index, count(*) as n
      from public.aramaic_occurrence_union
      group by book, chapter, verse, word_index
      having count(*) > 1
      order by book, chapter, verse, word_index
      limit 5
    ) duplicates;

  if duplicate_positions is not null then
    raise exception
      'aramaic_occurrence_union has duplicate positions: %', duplicate_positions
      using hint = 'The Aramaic row must win and the Hebrew row must fill only absent positions. A duplicate means the union is wrong.';
  end if;

  -- The union is what readers will treat as the whole verse. If it is not a
  -- contiguous 1..N run, the view would present a short text as complete, which
  -- is the exact failure the union is meant to end. Refuse to commit it.
  select string_agg(
           format('%s %s:%s stored %s, last word_index %s', book, chapter, verse, stored, last_index),
           '; ' order by book, chapter, verse
         )
    into non_contiguous
    from (
      select book, chapter, verse, count(*) as stored, max(word_index) as last_index
      from public.aramaic_occurrence_union
      group by book, chapter, verse
      having min(word_index) <> 1 or max(word_index) <> count(*)
      order by book, chapter, verse
      limit 10
    ) gaps;

  if non_contiguous is not null then
    raise exception
      'aramaic_occurrence_union is not a contiguous 1..N run: %', non_contiguous
      using hint = 'The union is declared canonical, so a hole in it is a real data loss. Do not commit a view that would serve a short verse as complete.';
  end if;

  raise notice
    'verified: % morpheme rows, % occurrence states, % canonical Aramaic rows across all covered verses',
    (select count(*) from public.hebrew_occurrence_morphemes),
    (select count(*) from public.hebrew_occurrence_lexicon_states),
    union_rows;
end $$;

commit;
