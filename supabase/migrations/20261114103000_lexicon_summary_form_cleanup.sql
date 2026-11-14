-- Stored forms can carry the source's verse-end marker (¶). It is a
-- paragraph/verse delimiter, not part of the word, so the form distribution
-- groups forms without it. Every other column remains verbatim.
create or replace function public.lexicon_corpus_summary(p_strongs text)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select language, text_base, book, chapter, verse, form
    from public.lexicon_corpus_tokens
    where strongs_number = p_strongs
  ),
  clean as (
    select language, text_base, book, chapter, verse,
           nullif(btrim(regexp_replace(form, '¶', '', 'g')), '') as form
    from t
  )
  select jsonb_build_object(
    'totalTokens', (select count(*)::int from t),
    'totalVerses', (select count(*)::int from (select distinct book, chapter, verse from t) v),
    'languages', coalesce(
      (select jsonb_object_agg(language, n)
       from (select language, count(*)::int as n from t group by language) l),
      '{}'::jsonb
    ),
    'criticalTokens', (select count(*)::int from t where text_base is null or text_base = 'na'),
    'trOnlyTokens', (select count(*)::int from t where text_base = 'tr'),
    'books', coalesce(
      (select jsonb_agg(jsonb_build_object('book', book, 'count', n) order by n desc, book)
       from (select book, count(*)::int as n from t group by book) b),
      '[]'::jsonb
    ),
    'forms', coalesce(
      (select jsonb_agg(jsonb_build_object('form', form, 'count', n) order by n desc, form)
       from (
         select form, count(*)::int as n
         from clean
         where form is not null
         group by form
         order by count(*) desc, form
         limit 12
       ) f),
      '[]'::jsonb
    ),
    'earliest', coalesce(
      (select jsonb_agg(jsonb_build_object(
                'book', book, 'chapter', chapter, 'verse', verse, 'textBase', text_base)
              order by book, chapter, verse)
       from (
         select distinct on (book) book, chapter, verse, text_base
         from t
         order by book, chapter, verse
       ) e),
      '[]'::jsonb
    )
  );
$$;

comment on function public.lexicon_corpus_summary(text) is
  'Aggregate of lexicon_corpus_tokens for one Strong''s number: totals, language split, book distribution, top stored forms (with the source verse-end marker ¶ removed for grouping), and the earliest place in each book. null/na text_base counts as critical; tr counts as Textus-Receptus-only Greek.';

revoke all on function public.lexicon_corpus_summary(text) from public, anon, authenticated;
grant execute on function public.lexicon_corpus_summary(text) to service_role;
