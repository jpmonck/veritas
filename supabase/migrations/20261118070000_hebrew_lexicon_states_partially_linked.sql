-- Name the state the Aramaic clitic rows are actually in.
--
-- `hebrew_occurrence_lexicon_states` had four buckets for an unlinked row:
-- morpheme_linked (every component resolves), no_lexicon_entry (no component
-- does), unresolved (a possible import gap) and unclassified (backfill not run).
-- A mix of the first two collapsed into `unresolved`, because "the view cannot
-- tell" was safer than claiming either end.
--
-- The Aramaic chapters in `hebrew_occurrences` now resolve their bound parts
-- against `hebrew_words` — the table their own `hebrew_word_id` points at, and
-- the only place the H90xx bound-morpheme series lives — so 91 of the 97 rows
-- became `morpheme_linked` and 6 did not: they carry the Aramaic direct-object
-- marker (ל), which this lexicon does not number for that language (it numbers
-- the Aramaic accusative under H3487, whose lemma is יָת, not ל). Those 6 are
-- one linked part plus one known absence, and calling them `unresolved` reports
-- a known absence as a suspected import gap. They are `partially_linked`.
--
-- The rest of the view is unchanged, including the two fail-closed branches: a
-- partially written split (fewer child rows than the form's own `/` slices) and
-- any `unresolved` component still report `unresolved`, never a resolved state.
-- Re-runnable: `create or replace view` with the identical column list.
begin;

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
    -- At least one component resolves and the rest are morphemes the series
    -- has no row for by design. The word reads through its parts; one part
    -- carries a named absence. This is not "every component resolves" and it
    -- is not a possible import gap, so it gets its own state.
    when m.linked_morpheme_count > 0 and m.no_entry_morpheme_count > 0
      then 'partially_linked'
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
  'One lexicon state per hebrew_occurrences row. linked = hebrew_word_id resolves; morpheme_linked = every component of a fused form has a child row and every child row resolves in hebrew_words; partially_linked = at least one component resolves and the rest are bound morphemes the series has no row for by design (the Aramaic direct-object marker), so the word reads through its parts with one named absence; no_lexicon_entry = every component is bound morphology with no numbered lexicon entry; unresolved = a possible import gap (a lexical form with no lemma number, a form/morphology mismatch, or a partially written split) and must not be shown as "no entry"; unclassified = the backfill has not run yet. A partial write is reported as unresolved, never as morpheme_linked, because the view compares the child-row count with the number of `/` slices in the stored form.';

-- The view was created with grants on three roles; `create or replace` keeps
-- them, but a database where the base view was created without those roles
-- must not fail here, so the grants are re-asserted in the same guarded shape.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'veritas_audit_ro') then
    execute 'grant select on public.hebrew_occurrence_lexicon_states to veritas_audit_ro';
  end if;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant select on public.hebrew_occurrence_lexicon_states to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.hebrew_occurrence_lexicon_states to authenticated';
  end if;
end $$;

-- Fail rather than commit a view whose new state contradicts its own counts.
do $$
declare
  misreported integer;
begin
  select count(*) into misreported
  from public.hebrew_occurrence_lexicon_states
  where lexicon_status = 'partially_linked'
    and (linked_morpheme_count = 0 or morpheme_count = linked_morpheme_count);

  if misreported > 0 then
    raise exception
      'hebrew_occurrence_lexicon_states reports % row(s) as partially_linked without both a linked and an absent component',
      misreported;
  end if;
end $$;

commit;
