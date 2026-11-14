-- ---------------------------------------------------------------------------
-- 4. Corpus-wide synthesis
-- ---------------------------------------------------------------------------

-- Verses in one language. Co-occurrence is verse-level: a pair counts once per
-- verse, however many times either token occurs in it.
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
    from public.lexicon_corpus_tokens
    where language = p_language
  ) v;
$$;

comment on function public.lexicon_corpus_verses(text) is
  'Distinct verses containing at least one token in the given language. Denominator for verse-level PMI.';

-- Collocates of one number. `pmi` is log2 of observed/expected verse
-- co-occurrence; `cosine` is the verse-presence cosine. Both are arithmetic.
-- `p_min_joint` is the minimum support: a pair seen in fewer verses than this
-- is never returned, so the caller cannot present noise as a finding.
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
    select distinct book, chapter, verse
    from public.lexicon_corpus_tokens
    where strongs_number = p_strongs and language = p_language
  ),
  ns as (select count(*)::int as n from target),
  counts as (
    select t.strongs_number,
           count(distinct (t.book, t.chapter, t.verse))::int as nw
    from public.lexicon_corpus_tokens t
    where t.language = p_language
    group by t.strongs_number
  ),
  joint as (
    select t.strongs_number,
           count(distinct (t.book, t.chapter, t.verse))::int as nsw
    from public.lexicon_corpus_tokens t
    join target g
      on g.book = t.book and g.chapter = t.chapter and g.verse = t.verse
    where t.language = p_language and t.strongs_number <> p_strongs
    group by t.strongs_number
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
  'Verse-level collocates of one Strong''s number within one language, with PMI and cosine. Minimum joint support is mandatory and applied to both the pair and the collocate. Pure arithmetic over lexicon_corpus_tokens.';

-- Distribution of one number across books. `entropyBits` is the Shannon
-- entropy of the book distribution; `maxEntropyBits` is log2(books), so the
-- two can be compared without the UI doing any arithmetic.
create or replace function public.lexicon_concentration(p_strongs text)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select book, chapter, verse
    from public.lexicon_corpus_tokens
    where strongs_number = p_strongs
  ),
  books as (
    select book, count(*)::int as tokens,
           count(distinct (chapter, verse))::int as verses
    from t group by book
  ),
  tot as (
    select count(*)::int as tokens,
           count(distinct (book, chapter, verse))::int as verses
    from t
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

-- Corpus-wide concentration outliers: words whose tokens sit in very few
-- books. Minimum token support and a maximum book count are both mandatory.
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
    select strongs_number, book, chapter, verse
    from public.lexicon_corpus_tokens
    where language = p_language
  ),
  w as (
    select strongs_number,
           count(*)::int as tokens,
           count(distinct (book, chapter, verse))::int as verses,
           count(distinct book)::int as books
    from t group by strongs_number
  ),
  b as (
    select strongs_number, book, count(*)::int as n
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

-- The candidate vocabulary for distributional clustering, in a deterministic
-- order (tokens desc, then Strong''s number). The caller passes the same
-- p_min_tokens and p_top that it displays in the UI.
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
         count(*)::int as tokens,
         count(distinct (t.book, t.chapter, t.verse))::int as verses
  from public.lexicon_corpus_tokens t
  where t.language = p_language
  group by t.strongs_number
  having count(*) >= p_min_tokens
  order by 2 desc, 1
  limit greatest(1, least(p_limit, 500));
$$;

comment on function public.lexicon_cluster_seeds(text, integer, integer) is
  'Deterministic vocabulary for distributional clustering: the most frequent numbers in one language above a minimum token count.';

-- Sparse verse co-occurrence pairs for the cluster vocabulary. `na`/`nb` are
-- verse counts (presence), not token counts, so the caller can compute cosine
-- over verse-presence vectors. Self-pairs are excluded.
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
           count(*)::int as tokens,
           count(distinct (t.book, t.chapter, t.verse))::int as verses
    from public.lexicon_corpus_tokens t
    where t.language = p_language
    group by t.strongs_number
    having count(*) >= p_min_tokens
    order by count(*) desc, t.strongs_number
    limit greatest(1, least(p_top, 500))
  ),
  v as (
    select distinct t.strongs_number, t.book, t.chapter, t.verse
    from public.lexicon_corpus_tokens t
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

-- Verses that contain both Hebrew- and Aramaic-coded tokens. Language comes
-- from the morphology prefix, the same rule as everywhere else.
create or replace function public.lexicon_mixed_language_verses()
returns table (book text, chapter integer, verse integer)
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select book, chapter, verse,
           count(*) filter (
             where upper(left(trim(coalesce(morphological_code, '')), 1)) = 'A'
           ) as a,
           count(*) filter (
             where upper(left(trim(coalesce(morphological_code, '')), 1)) = 'H'
           ) as h
    from public.hebrew_occurrences
    group by book, chapter, verse
  )
  select t.book, t.chapter, t.verse
  from t
  where a > 0 and h > 0
  order by t.book, t.chapter, t.verse;
$$;

comment on function public.lexicon_mixed_language_verses() is
  'Verses containing at least one H-coded and one A-coded token. There are two: Daniel 2:4 and Genesis 31:47. Descriptive, not a pattern claim.';

-- The ordered tokens of one verse, including tokens with no Strong's link.
-- Unlinked bound forms are exactly the tokens most likely to sit at a
-- language switch, so this function reads hebrew_occurrences directly rather
-- than the linked-only census view.
create or replace function public.lexicon_verse_tokens(
  p_book text,
  p_chapter integer,
  p_verse integer
)
returns table (
  word_index integer,
  form text,
  language text,
  morphological_code text,
  strongs_number text
)
language sql
stable
security invoker
set search_path = public
as $$
  select ho.word_index,
         ho.form,
         case
           when upper(left(trim(coalesce(ho.morphological_code, '')), 1)) = 'A' then 'aramaic'
           else 'hebrew'
         end,
         ho.morphological_code,
         hw.strongs_number
  from public.hebrew_occurrences ho
  left join public.hebrew_words hw on hw.id = ho.hebrew_word_id
  where ho.book = p_book and ho.chapter = p_chapter and ho.verse = p_verse
  order by ho.word_index;
$$;

comment on function public.lexicon_verse_tokens(text, integer, integer) is
  'Ordered stored tokens of one verse with morphology-derived language and the linked Strong''s number when one exists. Used for Hebrew/Aramaic boundary inspection.';

-- Corpus-level counts for the Aramaic power warning. Returns the denominators
-- the page prints, so the warning is not a hand-written number.
create or replace function public.lexicon_aramaic_summary()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select book, chapter, verse,
           case
             when upper(left(trim(coalesce(morphological_code, '')), 1)) = 'A' then 'aramaic'
             else 'hebrew'
           end as language
    from public.hebrew_occurrences
  ),
  v as (
    select book, chapter, verse,
           count(*) filter (where language = 'aramaic') as a,
           count(*) filter (where language = 'hebrew') as h
    from t group by book, chapter, verse
  )
  select jsonb_build_object(
    'hebrewTokens', (select count(*)::int from t where language = 'hebrew'),
    'aramaicTokens', (select count(*)::int from t where language = 'aramaic'),
    'aramaicVerses', (select count(*)::int from v where a > 0),
    'mixedVerses', (select count(*)::int from v where a > 0 and h > 0),
    'corpusVerses', (select count(*)::int from v)
  );
$$;

comment on function public.lexicon_aramaic_summary() is
  'Token and verse denominators for the Aramaic corpus, so the UI can state the statistical-power limit from the database rather than a constant.';

revoke all on function public.lexicon_corpus_verses(text) from public, anon, authenticated;
revoke all on function public.lexicon_collocations(text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.lexicon_concentration(text) from public, anon, authenticated;
revoke all on function public.lexicon_concentration_outliers(text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.lexicon_cluster_seeds(text, integer, integer) from public, anon, authenticated;
revoke all on function public.lexicon_cooccurrence_pairs(text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.lexicon_mixed_language_verses() from public, anon, authenticated;
revoke all on function public.lexicon_verse_tokens(text, integer, integer) from public, anon, authenticated;
revoke all on function public.lexicon_aramaic_summary() from public, anon, authenticated;

grant execute on function public.lexicon_corpus_verses(text) to service_role;
grant execute on function public.lexicon_collocations(text, text, integer, integer) to service_role;
grant execute on function public.lexicon_concentration(text) to service_role;
grant execute on function public.lexicon_concentration_outliers(text, integer, integer, integer) to service_role;
grant execute on function public.lexicon_cluster_seeds(text, integer, integer) to service_role;
grant execute on function public.lexicon_cooccurrence_pairs(text, integer, integer, integer) to service_role;
grant execute on function public.lexicon_mixed_language_verses() to service_role;
grant execute on function public.lexicon_verse_tokens(text, integer, integer) to service_role;
grant execute on function public.lexicon_aramaic_summary() to service_role;
