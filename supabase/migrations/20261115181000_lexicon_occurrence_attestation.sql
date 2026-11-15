-- Does the corpus carry a lexicon entry, and which entry carries a written form?
--
-- Why this exists
-- ---------------
-- Resolution used to trust the catalogue row alone. `ēn` reached G2258 ἦν — a
-- row with ZERO linked occurrences — while the verse the reader was looking
-- for (John 1:1) files that same written form under G1510 εἰμί. A component
-- that resolves to an entry the corpus never carries can only produce a false
-- negative, and the phrase engine then reported "no verse has these words next
-- to each other" about a phrase that is in the text.
--
-- Two measured facts make a resolution-time rule possible:
--
--  1. Which entries the corpus actually carries. This is a real count, not the
--     `frequency` column: 25 Greek rows have `frequency = 0` and DO occur (a
--     hapax import wrote no frequency), and 92 Hebrew rows have no linked
--     occurrence at all. `frequency` is therefore not a safe proxy and is not
--     used here.
--
--  2. Which number the corpus files a written form under. `greek_occurrences`
--     stores the token's own written `form` beside the number it was linked to,
--     so the corpus itself answers "who carries ἦν?" (G1510, 317 tokens). No
--     derivation prose is parsed and no lexicon row is edited: this is a lookup
--     over what the text already says.
--
-- The application uses these to prefer an occurring entry, to replace a ghost
-- row with the entry that carries its written form, and — when neither exists —
-- to say a word could not be resolved instead of saying the phrase is absent.
--
-- Both functions are SECURITY INVOKER, so the caller's RLS applies exactly as
-- it does to the occurrence tables read directly.

create or replace function public.lexicon_occurrence_counts(p_language text)
returns table (strongs_number text, occurrences bigint)
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if p_language = 'greek' then
    return query
      select gw.strongs_number, count(go.id)
      from public.greek_words gw
      left join public.greek_occurrences go on go.greek_word_id = gw.id
      group by gw.strongs_number;
  elsif p_language = 'hebrew' then
    -- Legacy phase-1 rows (word_index IS NULL) duplicate a positioned word, so
    -- they are excluded from every count, exactly as `positioned()` does in the
    -- catalogue service.
    return query
      select hw.strongs_number, count(ho.id)
      from public.hebrew_words hw
      left join public.hebrew_occurrences ho
        on ho.hebrew_word_id = hw.id and ho.word_index is not null
      group by hw.strongs_number;
  elsif p_language = 'aramaic' then
    return query
      select aw.strongs_number, count(ao.id)
      from public.aramaic_words aw
      left join public.aramaic_occurrences ao
        on ao.aramaic_word_id = aw.id and ao.word_index is not null
      group by aw.strongs_number;
  else
    raise exception 'unknown lexicon language: %', p_language;
  end if;
end;
$$;

comment on function public.lexicon_occurrence_counts(text) is
  'Linked occurrence count per Strong''s number, measured from the occurrence tables (not the frequency column). A number absent from the result has zero occurrences. SECURITY INVOKER.';

create or replace function public.lexicon_form_owners(p_language text, p_forms text[])
returns table (form text, strongs_number text, occurrences bigint)
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if p_language = 'greek' then
    return query
      select l.form, go.strongs_number, count(*)
      from unnest(p_forms) as l(form)
      join public.greek_occurrences go on trim(go.form) = trim(l.form)
      where go.strongs_number is not null
      group by l.form, go.strongs_number;
  elsif p_language = 'hebrew' then
    return query
      select l.form, hw.strongs_number, count(*)
      from unnest(p_forms) as l(form)
      join public.hebrew_occurrences ho
        on trim(ho.form) = trim(l.form) and ho.word_index is not null
      join public.hebrew_words hw on hw.id = ho.hebrew_word_id
      group by l.form, hw.strongs_number;
  elsif p_language = 'aramaic' then
    return query
      select l.form, aw.strongs_number, count(*)
      from unnest(p_forms) as l(form)
      join public.aramaic_occurrences ao
        on trim(ao.form) = trim(l.form) and ao.word_index is not null
      join public.aramaic_words aw on aw.id = ao.aramaic_word_id
      group by l.form, aw.strongs_number;
  else
    raise exception 'unknown lexicon language: %', p_language;
  end if;
end;
$$;

comment on function public.lexicon_form_owners(text, text[]) is
  'For each supplied written form, the Strong''s numbers the corpus actually links that exact form to, with token counts. Used to replace a zero-occurrence lexicon row with the entry the text files its form under. Exact written-form match only: no accent folding, no stemming, no guessing. SECURITY INVOKER.';
