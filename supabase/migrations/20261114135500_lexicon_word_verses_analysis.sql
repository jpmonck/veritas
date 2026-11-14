-- Verse-level word presence, materialised, and the analysis functions rebuilt
-- over it.
--
-- `lexicon_corpus_tokens` is a view: two joins plus a UNION ALL. Every
-- corpus-wide aggregate over it (collocates, outliers, cluster vocabulary, the
-- co-occurrence matrix) re-ran those joins over the whole corpus, and the
-- collocation call exceeded the statement timeout. This materialised view holds
-- one row per (language, number, verse) with the token count in that verse. It
-- is derived, not sourced: it can be rebuilt at any time with
--
--   refresh materialized view public.lexicon_word_verses;
--
-- The functions below are still pure queries. Materialising the presence rows
-- changes only the cost, not the answer, and every function's body is still
-- printed beside its result in the UI.

create materialized view if not exists public.lexicon_word_verses as
select
  language,
  strongs_number,
  book,
  chapter,
  verse,
  count(*)::int as tokens
from public.lexicon_corpus_tokens
group by language, strongs_number, book, chapter, verse;

comment on materialized view public.lexicon_word_verses is
  'One row per (language, Strong''s number, verse) with the token count in that verse. Derived from lexicon_corpus_tokens; refresh after a corpus import.';

create unique index if not exists lexicon_word_verses_key
  on public.lexicon_word_verses (language, strongs_number, book, chapter, verse);

create index if not exists lexicon_word_verses_verse_idx
  on public.lexicon_word_verses (language, book, chapter, verse);

revoke all on public.lexicon_word_verses from public, anon, authenticated;
grant select on public.lexicon_word_verses to service_role;

-- ---------------------------------------------------------------------------
-- Verse denominators
-- ---------------------------------------------------------------------------

create or replace function public.lexicon_corpus_verses(p_language text)
returns integer
language sql
stable
security invoker
set search_path = public
as $$
  select count(*)::int
  from (
    select distinct book, chapter, verse
    from public.lexicon_word_verses
    where language = p_language
  ) v;
$$;

comment on function public.lexicon_corpus_verses(text) is
  'Distinct verses containing at least one token in the given language. Denominator for verse-level PMI.';

-- ---------------------------------------------------------------------------
-- Collocations (PMI + cosine, verse-level)
-- ---------------------------------------------------------------------------

create or replace function public.lexicon_collocations(
  p_strongs text,
  p_language text,
  p_min_joint integer default 5,
  p_limit integer default 25
)
returns table (
  collocate text,
  joint integer,
  target_verses integer,
  collocate_verses integer,
  corpus_verses integer,
  pmi double precision,
  cosine double precision
)
language sql
stable
security invoker
set search_path = public
as $$
  with corpus as (
    select public.lexicon_corpus_verses(p_language) as n
  ),
  target as (
    select book, chapter, verse
    from public.lexicon_word_verses
    where strongs_number = p_strongs and language = p_language
  ),
  ns as (select count(*)::int as n from target),
  joint as (
    select v.strongs_number, count(*)::int as nsw
    from public.lexicon_word_verses v
    join target g on g.book = v.book and g.chapter = v.chapter and g.verse = v.verse
    where v.language = p_language and v.strongs_number <> p_strongs
    group by v.strongs_number
  ),
  counts as (
    select v.strongs_number, count(*)::int as nw
    from public.lexicon_word_verses v
    join joint j on j.strongs_number = v.strongs_number
    where v.language = p_language
    group by v.strongs_number
  )
  select
    j.strongs_number,
    j.nsw,
    ns.n,
    c.nw,
    corpus.n,
    log(2, (j.nsw::numeric * corpus.n) / (ns.n::numeric * c.nw))::double precision,
    (j.nsw::numeric / sqrt(ns.n::numeric * c.nw))::double precision
  from joint j
  join counts c on c.strongs_number = j.strongs_number
  cross join ns
  cross join corpus
  where ns.n > 0
    and corpus.n > 0
    and j.nsw >= p_min_joint
    and c.nw >= p_min_joint
  order by 6 desc nulls last, 2 desc, 1
  limit greatest(1, least(p_limit, 200));
$$;

comment on function public.lexicon_collocations(text, text, integer, integer) is
  'Verse-level collocates of one Strong''s number within one language, with PMI and cosine. Minimum joint support is mandatory and applied to both the pair and the collocate. Pure arithmetic over lexicon_word_verses.';

-- ---------------------------------------------------------------------------
-- Concentration
-- ---------------------------------------------------------------------------

create or replace function public.lexicon_concentration(p_strongs text)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select book, tokens
    from public.lexicon_word_verses
    where strongs_number = p_strongs
  ),
  books as (
    select book, sum(tokens)::int as tokens, count(*)::int as verses
    from t group by book
  ),
  tot as (
    select coalesce(sum(tokens), 0)::int as tokens, count(*)::int as verses from t
  ),
  top as (
    select book, tokens from books order by tokens desc, book limit 1
  ),
  ent as (
    select -sum((b.tokens::numeric / nullif(tot.tokens, 0)) * log(2, b.tokens::numeric / nullif(tot.tokens, 0))) as bits
    from books b cross join tot
    where tot.tokens > 0
  )
  select jsonb_build_object(
    'totalTokens', (select tokens from tot),
    'totalVerses', (select verses from tot),
    'books', (select count(*)::int from books),
    'topBook', (select book from top),
    'topBookTokens', coalesce((select tokens from top), 0),
    'topBookShare', coalesce(
      (select top.tokens::numeric / nullif(tot.tokens, 0) from top cross join tot), 0
    )::double precision,
    'entropyBits', coalesce((select bits from ent), 0)::double precision,
    'maxEntropyBits', (select case when count(*) > 1 then log(2, count(*)::numeric) else 0 end::double precision from books)
  );
$$;

comment on function public.lexicon_concentration(text) is
  'Book distribution of one Strong''s number: token/verse totals, top-book share, and Shannon entropy over books. A concentration description, not a claim about meaning.';

create or replace function public.lexicon_concentration_outliers(
  p_language text,
  p_min_tokens integer default 30,
  p_max_books integer default 3,
  p_limit integer default 25
)
returns table (
  strongs_number text,
  tokens integer,
  verses integer,
  books integer,
  top_book text,
  top_book_tokens integer,
  top_book_share double precision,
  entropy_bits double precision
)
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select strongs_number, book, tokens
    from public.lexicon_word_verses
    where language = p_language
  ),
  w as (
    select strongs_number,
           sum(tokens)::int as tokens,
           count(*)::int as verses,
           count(distinct book)::int as books
    from t group by strongs_number
  ),
  b as (
    select strongs_number, book, sum(tokens)::int as n
    from t group by strongs_number, book
  ),
  top as (
    select distinct on (strongs_number) strongs_number, book, n
    from b
    order by strongs_number, n desc, book
  ),
  ent as (
    select b.strongs_number,
           -sum((b.n::numeric / w.tokens) * log(2, b.n::numeric / w.tokens)) as bits
    from b join w on w.strongs_number = b.strongs_number
    group by b.strongs_number
  )
  select w.strongs_number, w.tokens, w.verses, w.books,
         top.book, top.n,
         (top.n::numeric / w.tokens)::double precision,
         ent.bits::double precision
  from w
  join top on top.strongs_number = w.strongs_number
  join ent on ent.strongs_number = w.strongs_number
  where w.tokens >= p_min_tokens
    and w.books <= p_max_books
  order by (top.n::numeric / w.tokens) desc, w.tokens desc, w.strongs_number
  limit greatest(1, least(p_limit, 100));
$$;

comment on function public.lexicon_concentration_outliers(text, integer, integer, integer) is
  'Words in one language whose stored tokens are confined to few books, above a mandatory minimum token count. Descriptive only.';

-- ---------------------------------------------------------------------------
-- Cluster vocabulary and co-occurrence matrix
-- ---------------------------------------------------------------------------

create or replace function public.lexicon_cluster_seeds(
  p_language text,
  p_min_tokens integer default 30,
  p_limit integer default 250
)
returns table (strongs_number text, tokens integer, verses integer)
language sql
stable
security invoker
set search_path = public
as $$
  select t.strongs_number,
         sum(t.tokens)::int as tokens,
         count(*)::int as verses
  from public.lexicon_word_verses t
  where t.language = p_language
  group by t.strongs_number
  having sum(t.tokens) >= p_min_tokens
  order by 2 desc, 1
  limit greatest(1, least(p_limit, 500));
$$;

comment on function public.lexicon_cluster_seeds(text, integer, integer) is
  'Deterministic vocabulary for distributional clustering: the most frequent numbers in one language above a minimum token count.';

create or replace function public.lexicon_cooccurrence_pairs(
  p_language text,
  p_min_tokens integer default 30,
  p_top integer default 250,
  p_min_joint integer default 2
)
returns table (a text, b text, joint integer, na integer, nb integer)
language sql
stable
security invoker
set search_path = public
as $$
  with w as (
    select t.strongs_number,
           sum(t.tokens)::int as tokens,
           count(*)::int as verses
    from public.lexicon_word_verses t
    where t.language = p_language
    group by t.strongs_number
    having sum(t.tokens) >= p_min_tokens
    order by 2 desc, 1
    limit greatest(1, least(p_top, 500))
  ),
  v as (
    select t.strongs_number, t.book, t.chapter, t.verse
    from public.lexicon_word_verses t
    join w on w.strongs_number = t.strongs_number
    where t.language = p_language
  )
  select va.strongs_number, vb.strongs_number, count(*)::int,
         wa.verses, wb.verses
  from v va
  join v vb
    on va.book = vb.book and va.chapter = vb.chapter and va.verse = vb.verse
   and va.strongs_number < vb.strongs_number
  join w wa on wa.strongs_number = va.strongs_number
  join w wb on wb.strongs_number = vb.strongs_number
  group by va.strongs_number, vb.strongs_number, wa.verses, wb.verses
  having count(*) >= p_min_joint;
$$;

comment on function public.lexicon_cooccurrence_pairs(text, integer, integer, integer) is
  'Sparse verse co-occurrence matrix over the cluster vocabulary. Input to the published deterministic clustering; carries verse counts for cosine.';

create or replace function public.lexicon_cooccurrence_matrix(
  p_language text,
  p_min_tokens integer default 30,
  p_top integer default 120,
  p_min_joint integer default 2
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(
    jsonb_agg(jsonb_build_array(a, b, joint, na, nb) order by a, b),
    '[]'::jsonb
  )
  from public.lexicon_cooccurrence_pairs(p_language, p_min_tokens, p_top, p_min_joint);
$$;

comment on function public.lexicon_cooccurrence_matrix(text, integer, integer, integer) is
  'Sparse verse co-occurrence matrix as one jsonb array of [a, b, jointVerses, aVerses, bVerses], ordered by (a, b). Published input to the deterministic clustering; no clustering is done in SQL.';
