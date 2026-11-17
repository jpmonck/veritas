-- `aiv-12`: the corpus lexicon's own reading of a written form.
--
-- The AIV verifier could already settle "is this written form in the verse"
-- from the occurrence rows it has in hand. It could not settle the neighbouring
-- assertion — "this verse's text is a form of the lexeme <dictionary form>" —
-- because the model cites the lexicon's citation form (ἅγιοι, μαμωνᾶς, ναός)
-- while the verse prints an inflected one (ἁγίους, μαμωνᾷ, ναοῦ). The
-- occurrence index knows that both spellings belong to one entry; nothing
-- exposed that reading as a lookup.
--
-- What this adds is a *form → entry* index over the corpus's own occurrence
-- rows, so the verifier asks the corpus a question it can answer rather than
-- comparing stems. Two properties matter:
--
--   · It is evidence, not a heuristic. A hit means the corpus files that exact
--     written form under that Strong's number. `ἀγαπάω` is filed under G25 and
--     `ἀγάπη` under G26, so "the noun is in this verse" cannot be answered by
--     the verb; `λέγω` (G3004) is not `λόγος` (G3056); `τελώνης` (G5057) is not
--     `τελώνιον` (G5058). A misspelling (`τίθειται` for `τέθειται`) is filed
--     under nothing, which is why it cannot be resolved at all.
--   · The key is normalised the way the app normalises surface text: NFD,
--     combining marks dropped, lowercased, final sigma folded, quoting
--     punctuation and morpheme separators removed. Without that, the corpus's
--     own spellings (`ἁγίου` in decomposed form, `μαμωνᾷ.¶` carrying a
--     paragraph mark) would never equal a model's string.
--
-- Idempotent: safe to re-run.

create or replace function public.lexicon_normalize(p_language text, p_form text)
returns text
language sql
immutable
parallel safe
as $$
  select case
    when p_form is null or btrim(p_form) = '' then null
    when p_language = 'greek' then
      nullif(
        replace(
          regexp_replace(
            regexp_replace(
              normalize(lower(p_form), NFD),
              -- combining marks, plus the spacing diacritics (koronis, psili,
              -- dasia) that survive NFD as spacing characters
              U&'[\0300-\036f\1fbd\1fbf\1fcd-\1fcf\1fdd-\1fdf\1fed-\1fef\1ffd\1ffe]',
              '', 'g'
            ),
            -- keep Greek letters only: drops "¶", ";", commas, spaces
            U&'[^\0370-\03ff\1f00-\1fff]', '', 'g'
          ),
          'ς', 'σ'
        ),
        ''
      )
    else
      nullif(
        regexp_replace(
          regexp_replace(
            replace(normalize(p_form, NFD), '/', ''),
            U&'[\0300-\036f\0591-\05c7]', '', 'g'
          ),
          U&'[^\05d0-\05ea\05f0-\05f2\fb1d-\fb4f]', '', 'g'
        ),
        ''
      )
  end
$$;

comment on function public.lexicon_normalize(text, text) is
  'Surface key for a Greek/Hebrew/Aramaic form: NFD, marks dropped, lowercased, final sigma folded, non-letters removed. The SQL twin of scripts/lib/scripture-normalize.ts.';

create or replace function public.lexicon_forms_for(p_language text, p_forms text[])
returns table (
  asserted text,
  normalized_form text,
  strongs_number text,
  lemma text,
  occurrences integer
)
language sql
stable
parallel safe
as $$
  with asked as (
    select f as asserted, public.lexicon_normalize(p_language, f) as normalized_form
    from unnest(p_forms) as f
  ),
  greek as (
    select a.asserted, a.normalized_form,
           coalesce(w.strongs_number, o.strongs_number) as strongs_number,
           w.lemma,
           count(*)::integer as occurrences
    from asked a
    join public.greek_occurrences o
      on public.lexicon_normalize('greek', o.form) = a.normalized_form
    left join public.greek_words w on w.id = o.greek_word_id
    where p_language = 'greek' and a.normalized_form is not null
    group by 1, 2, 3, 4
  ),
  hebrew as (
    -- `hebrew_occurrences` carries no number of its own: the row is linked to
    -- its entry through `hebrew_word_id`, and the Strong's number lives on the
    -- word row. (The Greek table has both, so it coalesces.)
    select a.asserted, a.normalized_form,
           w.strongs_number,
           w.lemma,
           count(*)::integer as occurrences
    from asked a
    join public.hebrew_occurrences o
      on public.lexicon_normalize('hebrew', o.form) = a.normalized_form
    left join public.hebrew_words w on w.id = o.hebrew_word_id
    where p_language in ('hebrew', 'aramaic') and a.normalized_form is not null
    group by 1, 2, 3, 4
  )
  select * from greek
  union all
  select * from hebrew;
$$;

comment on function public.lexicon_forms_for(text, text[]) is
  'aiv-12: for each asserted written form, the Strong''s entry and lemma the corpus occurrence index files it under. A form filed under more than one entry is ambiguous and the verifier refuses to resolve it.';

-- The lookup is an equality on the normalised key; without these it is a
-- sequential scan of both occurrence tables on every lexeme claim.
create index if not exists greek_occurrences_form_norm_idx
  on public.greek_occurrences (public.lexicon_normalize('greek', form));

create index if not exists hebrew_occurrences_form_norm_idx
  on public.hebrew_occurrences (public.lexicon_normalize('hebrew', form));

grant execute on function public.lexicon_normalize(text, text) to anon, authenticated, service_role;
grant execute on function public.lexicon_forms_for(text, text[]) to anon, authenticated, service_role;
