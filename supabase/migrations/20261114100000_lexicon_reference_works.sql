-- Reference lexica attached to Strong's numbers, with per-source attribution,
-- plus the auditable token census behind the computed corpus statistics.
--
-- WHY THIS EXISTS
--
-- `/lexicon/[strongs]` showed one merged definition per word. Two distinct
-- kinds of addition are made here, and they must never be confused:
--
--   1. ATTESTED reference entries imported from identifiable works, one row
--      per source entry. Nothing is merged or rewritten; each row carries the
--      source that supplied it, the source's own entry reference, and the
--      licence under which it is redistributed.
--   2. COMPUTED corpus statistics derived from our own stored tokens. Those
--      are queries over `lexicon_corpus_tokens`, never claims from a lexicon.
--
-- No generated text belongs in either table. An entry body is the source's
-- text, and a statistic is a count of rows.

create table if not exists public.lexicon_sources (
  id text primary key,
  title text not null,
  short_title text not null,
  author text,
  year integer,
  covers text[] not null,
  licence text not null,
  licence_url text not null,
  attribution text not null,
  source_url text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lexicon_sources_id_check check (id ~ '^[a-z0-9-]+$'),
  constraint lexicon_sources_covers_check check (covers <@ array['hebrew','aramaic','greek']::text[])
);

comment on table public.lexicon_sources is
  'One row per reference work imported into the lexicon. `attribution` and `licence` are the exact notices the UI must show with that work''s text.';

create table if not exists public.lexicon_reference_entries (
  id bigint generated always as identity primary key,
  source_id text not null references public.lexicon_sources(id) on delete cascade,
  strongs_number text not null,
  language text not null,
  headword text,
  transliteration text,
  morphology text,
  gloss text,
  entry_ref text,
  body_raw text not null,
  body_text text not null,
  source_order smallint not null default 0,
  content_hash text not null,
  import_run uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lexicon_reference_entries_strongs_check check (strongs_number ~ '^[GH][0-9]+$'),
  constraint lexicon_reference_entries_language_check check (language in ('hebrew','aramaic','greek')),
  constraint lexicon_reference_entries_source_order_check check (source_order >= 0),
  unique (source_id, strongs_number, source_order)
);

comment on table public.lexicon_reference_entries is
  'Attested lexicon text, one row per source entry. `body_raw` is the imported text verbatim; `body_text` is the same text with markup reduced to readable plain text for rendering. Sense numbering is the source''s own and is not re-segmented.';

create index if not exists idx_lexicon_reference_entries_strongs
  on public.lexicon_reference_entries (strongs_number, language);
create index if not exists idx_lexicon_reference_entries_source
  on public.lexicon_reference_entries (source_id);

-- Public reference data: readable by clients, written only by the service
-- role's import script (RLS on with no write policy).
alter table public.lexicon_sources enable row level security;
alter table public.lexicon_reference_entries enable row level security;

drop policy if exists "Public read access to lexicon_sources" on public.lexicon_sources;
create policy "Public read access to lexicon_sources"
  on public.lexicon_sources for select to anon, authenticated using (true);

drop policy if exists "Public read access to lexicon_reference_entries" on public.lexicon_reference_entries;
create policy "Public read access to lexicon_reference_entries"
  on public.lexicon_reference_entries for select to anon, authenticated using (true);

revoke all on table public.lexicon_sources from anon, authenticated;
revoke all on table public.lexicon_reference_entries from anon, authenticated;
grant select on table public.lexicon_sources to anon, authenticated;
grant select on table public.lexicon_reference_entries to anon, authenticated;

insert into public.lexicon_sources
  (id, title, short_title, author, year, covers, licence, licence_url, attribution, source_url, notes)
values
  (
    'tbesh',
    'TBESH — Translators Brief Lexicon of Extended Strongs for Hebrew',
    'TBESH',
    'STEPBible.org, based on work at Tyndale House Cambridge; senses from Abridged BDB',
    2024,
    array['hebrew','aramaic'],
    'CC BY 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
    'TBESH, Translators Brief lexicon of Extended Strongs for Hebrew. Data created by STEPBible.org based on work at Tyndale House Cambridge, licensed CC BY 4.0. Senses derive from Brown-Driver-Briggs (1906, public domain) in the Abridged BDB edition. Source: https://STEPBible.github.io/STEPBible-Data',
    'https://github.com/STEPBible/STEPBible-Data',
    'The source file asks that permission be sought from Online Bible before the Abridged BDB definitions are applied in a project. BDB itself (1906) is public domain and STEPBible distributes the dataset under CC BY 4.0 at repository level; the request is recorded here so the provenance is visible rather than hidden.'
  ),
  (
    'tbesg',
    'TBESG — Translators Brief Lexicon of Extended Strongs for Greek',
    'TBESG',
    'STEPBible.org, based on work at Tyndale House Cambridge; senses from Abbott-Smith (1922)',
    2024,
    array['greek'],
    'CC BY 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
    'TBESG, Translators Brief lexicon of Extended Strongs for Greek. Data created by STEPBible.org based on work at Tyndale House Cambridge, licensed CC BY 4.0. Senses derive from Abbott-Smith, A Manual Greek Lexicon of the New Testament (1922, public domain), corrected and extended by STEPBible. Source: https://STEPBible.github.io/STEPBible-Data',
    'https://github.com/STEPBible/STEPBible-Data',
    'The source states that a few words lacking an Abbott-Smith definition are supplied from Middle Liddell or a STEPBible gloss.'
  ),
  (
    'strongs-h',
    'Strong''s Hebrew and Chaldee Dictionary',
    'Strong''s H',
    'James Strong',
    1890,
    array['hebrew','aramaic'],
    'Public domain',
    'https://creativecommons.org/publicdomain/mark/1.0/',
    'Strong''s Hebrew and Chaldee Dictionary (1890), public domain. Machine-readable edition from OpenScriptures (https://github.com/openscriptures/HebrewLexicon), which asserts no separate licence over the transcription. Language is the entry''s own xml:lang value.',
    'https://github.com/openscriptures/HebrewLexicon',
    'The OpenScriptures repository publishes no separate licence file; the underlying 1890 dictionary is public domain. Derivation notes are Strong''s own and are shown as such, not as modern etymology.'
  )
 on conflict (id) do update set
  title = excluded.title,
  short_title = excluded.short_title,
  author = excluded.author,
  year = excluded.year,
  covers = excluded.covers,
  licence = excluded.licence,
  licence_url = excluded.licence_url,
  attribution = excluded.attribution,
  source_url = excluded.source_url,
  notes = excluded.notes,
  updated_at = now();

-- The single token census behind every computed statistic.
--
-- Hebrew and Aramaic share `hebrew_occurrences`; `hebrew_words` supplies the
-- Strong's number for both. Language is read from the morphology prefix, which
-- is the same rule as lib/bible/token-language.ts: H = Hebrew, A = Aramaic.
-- It is NOT inferred from the book or from the Strong's number.
--
-- `aramaic_occurrences` is deliberately absent. Every positioned row there has
-- a twin in `hebrew_occurrences` at the same book/chapter/verse/word_index
-- (verified 2026-11-14: 0 rows without a Hebrew twin), so including it would
-- count Aramaic tokens twice. The union view is also not used: it is a
-- positional union that can report a Hebrew backfill row as an Aramaic token.
--
-- Tokens whose form is a bound morpheme and whose `hebrew_word_id` is NULL
-- (5,951 rows: 5,854 H-coded fused preposition/suffix forms and 97 A-coded
-- bound morphemes with no numbered entry) are not attributed to any Strong's
-- number. Attributing a fused form to one of its parts would double-count the
-- token and invent a lexeme alignment the source does not make.
--
-- Greek rows carry `text_base`: 'na' when the verse is carried by the critical
-- text, 'tr' when the critical text omits the verse and the row is Textus
-- Receptus only. `null` in this view means "not a Greek row"; Greek rows are
-- never null.
create or replace view public.lexicon_corpus_tokens
with (security_invoker = true)
as
select
  hw.strongs_number,
  case
    when upper(left(trim(coalesce(ho.morphological_code, '')), 1)) = 'A' then 'aramaic'
    else 'hebrew'
  end as language,
  ho.book,
  ho.chapter,
  ho.verse,
  ho.word_index as position,
  ho.form,
  ho.morphological_code,
  null::text as text_base,
  ho.id as occurrence_id
from public.hebrew_occurrences ho
join public.hebrew_words hw on hw.id = ho.hebrew_word_id
where upper(left(trim(coalesce(ho.morphological_code, '')), 1)) in ('H', 'A')

union all

select
  gw.strongs_number,
  'greek'::text as language,
  go.book,
  go.chapter,
  go.verse,
  go.position,
  go.form,
  go.morphological_code,
  go.text_base,
  go.id as occurrence_id
from public.greek_occurrences go
join public.greek_words gw on gw.id = go.greek_word_id
where go.greek_word_id is not null;

comment on view public.lexicon_corpus_tokens is
  'One row per stored token that resolves to a Strong''s number. Language comes from the morphology prefix (H/A) for Hebrew corpora and is greek for the Greek corpora. Bound tokens with no lexeme link are absent by design. This is the audit surface for every computed lexicon statistic.';

-- Aggregate summary used by the lexicon page. Kept in SQL so the numbers the
-- page shows are the numbers this query returns; the UI performs no arithmetic
-- beyond turning the result into sentences.
create or replace function public.lexicon_corpus_summary(p_strongs text)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with t as (
    select language, text_base, book, chapter, verse
    from public.lexicon_corpus_tokens
    where strongs_number = p_strongs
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
    )
  );
$$;

comment on function public.lexicon_corpus_summary(text) is
  'Aggregate of lexicon_corpus_tokens for one Strong''s number. null/na text_base counts as critical (Hebrew and Aramaic rows carry no text_base); tr counts as Textus-Receptus-only Greek.';

revoke all on function public.lexicon_corpus_summary(text) from public, anon, authenticated;
grant execute on function public.lexicon_corpus_summary(text) to service_role;
