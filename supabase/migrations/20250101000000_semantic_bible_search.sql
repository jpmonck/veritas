-- =======================
-- NUCLEAR-LEVEL BIBLICAL SEMANTIC SEARCH
-- Veritas ex omnia - Atomic-Level Theological Database
-- =======================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "vector";

-- =======================
-- ATOMIC-LEVEL GREEK DATABASE
-- =======================

create table if not exists greek_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique not null,
  lemma text not null,
  transliteration text,
  phonetic text,
  definition text not null,
  part_of_speech text, -- noun, verb, adjective, adverb, preposition, conjunction, etc.
  gender text, -- masculine, feminine, neuter
  grammatical_case text, -- nominative, genitive, dative, accusative, vocative
  grammatical_number text, -- singular, plural
  tense text, -- present, imperfect, future, aorist, perfect, pluperfect
  voice text, -- active, middle, passive
  mood text, -- indicative, subjunctive, imperative, optative, infinitive, participle
  person text, -- first, second, third
  semantic_domain text[], -- theology, anthropology, soteriology, christology, etc.
  frequency integer default 0, -- how many times it appears in NT
  cognates text[], -- related words
  lxx_usage jsonb, -- usage in Septuagint
  nt_usage jsonb, -- usage in New Testament
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_greek_words_strongs on greek_words(strongs_number);
create index idx_greek_words_lemma on greek_words(lemma);
create index idx_greek_words_semantic on greek_words using gin(semantic_domain);
create index idx_greek_words_frequency on greek_words(frequency desc);

-- Greek word occurrences in context
create table if not exists greek_occurrences (
  id uuid default gen_random_uuid() primary key,
  greek_word_id uuid references greek_words(id) on delete cascade,
  passage text not null, -- 'John 1:1'
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null, -- actual word form as it appears
  manuscript_variants text[], -- different manuscript readings
  syntax_role text, -- subject, object, predicate, modifier, etc.
  discourse_function text, -- theme, focus, background, etc.
  semantic_tags text[], -- thematic tags
  context_window text, -- surrounding text for context
  created_at timestamptz default now()
);

create index idx_greek_occurrences_passage on greek_occurrences(passage);
create index idx_greek_occurrences_word on greek_occurrences(greek_word_id);
create index idx_greek_occurrences_book_chapter on greek_occurrences(book, chapter, verse);
create index idx_greek_occurrences_semantic on greek_occurrences using gin(semantic_tags);

-- =======================
-- HEBREW DATABASE ON STEROIDS
-- =======================

create table if not exists hebrew_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique not null,
  lemma text not null,
  transliteration text,
  phonetic text,
  definition text not null,
  part_of_speech text,
  gender text,
  grammatical_number text, -- singular, plural
  state text, -- absolute, construct
  stem text, -- qal, niphal, piel, pual, hiphil, hophal, hithpael
  conjugation text, -- perfect, imperfect, imperative, infinitive, participle
  semantic_domain text[],
  frequency integer default 0,
  cognates text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_hebrew_words_strongs on hebrew_words(strongs_number);
create index idx_hebrew_words_lemma on hebrew_words(lemma);
create index idx_hebrew_words_semantic on hebrew_words using gin(semantic_domain);
create index idx_hebrew_words_frequency on hebrew_words(frequency desc);

-- Hebrew word occurrences
create table if not exists hebrew_occurrences (
  id uuid default gen_random_uuid() primary key,
  hebrew_word_id uuid references hebrew_words(id) on delete cascade,
  passage text not null,
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null,
  manuscript_variants text[],
  syntax_role text,
  discourse_function text,
  semantic_tags text[],
  context_window text,
  created_at timestamptz default now()
);

create index idx_hebrew_occurrences_passage on hebrew_occurrences(passage);
create index idx_hebrew_occurrences_word on hebrew_occurrences(hebrew_word_id);
create index idx_hebrew_occurrences_book_chapter on hebrew_occurrences(book, chapter, verse);

-- =======================
-- ARAMAIC DATABASE (BECAUSE WHY NOT?)
-- =======================

create table if not exists aramaic_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique not null,
  lemma text not null,
  transliteration text,
  definition text not null,
  part_of_speech text,
  usage_context text[], -- Daniel, Ezra, etc.
  frequency integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_aramaic_words_strongs on aramaic_words(strongs_number);
create index idx_aramaic_words_lemma on aramaic_words(lemma);

-- Aramaic occurrences
create table if not exists aramaic_occurrences (
  id uuid default gen_random_uuid() primary key,
  aramaic_word_id uuid references aramaic_words(id) on delete cascade,
  passage text not null,
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null,
  context_window text,
  created_at timestamptz default now()
);

-- =======================
-- SEMANTIC SEARCH & AI EMBEDDINGS
-- =======================

-- Vector embeddings for semantic search
create table if not exists word_embeddings (
  id uuid default gen_random_uuid() primary key,
  word_id uuid not null,
  language text not null check (language in ('greek', 'hebrew', 'aramaic')),
  embedding vector(1024), -- Mistral embedding dimension
  semantic_cluster text, -- which semantic cluster this word belongs to
  created_at timestamptz default now()
);

-- Vector index for fast similarity search
create index idx_word_embeddings_vector on word_embeddings 
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create index idx_word_embeddings_language on word_embeddings(language);
create index idx_word_embeddings_word on word_embeddings(word_id, language);

-- Passage-level embeddings
create table if not exists passage_embeddings (
  id uuid default gen_random_uuid() primary key,
  passage text not null,
  translation text, -- which translation (ESV, NIV, etc.)
  embedding vector(1024),
  thematic_tags text[],
  book text,
  chapter integer,
  verse_start integer,
  verse_end integer,
  created_at timestamptz default now()
);

-- Vector index for passage search
create index idx_passage_embeddings_vector on passage_embeddings 
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create index idx_passage_embeddings_passage on passage_embeddings(passage);
create index idx_passage_embeddings_tags on passage_embeddings using gin(thematic_tags);
create index idx_passage_embeddings_book_chapter on passage_embeddings(book, chapter);

-- =======================
-- USER SEMANTIC SEARCH QUERIES
-- =======================

create table if not exists semantic_searches (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete set null,
  query_text text not null,
  query_embedding vector(1024),
  results jsonb,
  search_type text, -- 'thematic', 'linguistic', 'doctrinal', 'cross-linguistic'
  result_count integer default 0,
  created_at timestamptz default now()
);

create index idx_semantic_searches_user on semantic_searches(user_id);
create index idx_semantic_searches_type on semantic_searches(search_type);
create index idx_semantic_searches_created on semantic_searches(created_at desc);

-- =======================
-- VECTOR SEARCH FUNCTIONS
-- =======================

-- Search similar passages by semantic meaning
create or replace function search_similar_passages(
  query_embedding vector(1024),
  match_threshold float default 0.7,
  match_count int default 10
)
returns table (
  passage text,
  translation text,
  similarity float,
  thematic_tags text[],
  book text,
  chapter integer
)
language sql
stable
as $$
  select 
    pe.passage,
    pe.translation,
    1 - (pe.embedding <=> query_embedding) as similarity,
    pe.thematic_tags,
    pe.book,
    pe.chapter
  from passage_embeddings pe
  where 1 - (pe.embedding <=> query_embedding) > match_threshold
  order by pe.embedding <=> query_embedding
  limit match_count;
$$;

-- Search Greek words by semantic similarity
create or replace function search_similar_greek_words(
  query_embedding vector(1024),
  match_threshold float default 0.8,
  match_count int default 5
)
returns table (
  lemma text,
  strongs_number text,
  definition text,
  similarity float,
  semantic_domain text[]
)
language sql
stable
as $$
  select 
    gw.lemma,
    gw.strongs_number,
    gw.definition,
    1 - (we.embedding <=> query_embedding) as similarity,
    gw.semantic_domain
  from word_embeddings we
  join greek_words gw on we.word_id = gw.id
  where we.language = 'greek'
    and 1 - (we.embedding <=> query_embedding) > match_threshold
  order by we.embedding <=> query_embedding
  limit match_count;
$$;

-- Search Hebrew words by semantic similarity
create or replace function search_similar_hebrew_words(
  query_embedding vector(1024),
  match_threshold float default 0.8,
  match_count int default 5
)
returns table (
  lemma text,
  strongs_number text,
  definition text,
  similarity float,
  semantic_domain text[]
)
language sql
stable
as $$
  select 
    hw.lemma,
    hw.strongs_number,
    hw.definition,
    1 - (we.embedding <=> query_embedding) as similarity,
    hw.semantic_domain
  from word_embeddings we
  join hebrew_words hw on we.word_id = hw.id
  where we.language = 'hebrew'
    and 1 - (we.embedding <=> query_embedding) > match_threshold
  order by we.embedding <=> query_embedding
  limit match_count;
$$;

-- CROSS-LINGUISTIC SEMANTIC SEARCH - THE HOLY GRAIL!
create or replace function cross_linguistic_semantic_search(
  query_embedding vector(1024),
  target_language text,
  match_threshold float default 0.7,
  match_count int default 10
)
returns table (
  word text,
  language text,
  strongs_number text,
  definition text,
  similarity float,
  cross_linguistic_matches jsonb
)
language plpgsql
stable
as $$
declare
  target_word_record record;
begin
  return query
  with target_words as (
    select 
      we.word_id,
      we.embedding,
      we.language,
      case 
        when we.language = 'greek' then gw.lemma
        when we.language = 'hebrew' then hw.lemma
        when we.language = 'aramaic' then aw.lemma
      end as word,
      case 
        when we.language = 'greek' then gw.strongs_number
        when we.language = 'hebrew' then hw.strongs_number
        when we.language = 'aramaic' then aw.strongs_number
      end as strongs_number,
      case 
        when we.language = 'greek' then gw.definition
        when we.language = 'hebrew' then hw.definition
        when we.language = 'aramaic' then aw.definition
      end as definition
    from word_embeddings we
    left join greek_words gw on we.word_id = gw.id and we.language = 'greek'
    left join hebrew_words hw on we.word_id = hw.id and we.language = 'hebrew' 
    left join aramaic_words aw on we.word_id = aw.id and we.language = 'aramaic'
    where we.language = target_language
  )
  select 
    tw.word,
    tw.language,
    tw.strongs_number,
    tw.definition,
    1 - (tw.embedding <=> query_embedding)::float as similarity,
    (
      select jsonb_agg(
        jsonb_build_object(
          'language', we2.language,
          'word', case 
            when we2.language = 'greek' then gw2.lemma
            when we2.language = 'hebrew' then hw2.lemma
            when we2.language = 'aramaic' then aw2.lemma
          end,
          'strongs_number', case 
            when we2.language = 'greek' then gw2.strongs_number
            when we2.language = 'hebrew' then hw2.strongs_number
            when we2.language = 'aramaic' then aw2.strongs_number
          end,
          'similarity', (1 - (we2.embedding <=> tw.embedding))::float
        )
      )
      from word_embeddings we2
      left join greek_words gw2 on we2.word_id = gw2.id and we2.language = 'greek'
      left join hebrew_words hw2 on we2.word_id = hw2.id and we2.language = 'hebrew'
      left join aramaic_words aw2 on we2.word_id = aw2.id and we2.language = 'aramaic'
      where we2.language != target_language
        and (1 - (we2.embedding <=> tw.embedding))::float > 0.7
      limit 5
    ) as cross_linguistic_matches
  from target_words tw
  where (1 - (tw.embedding <=> query_embedding))::float > match_threshold
  order by tw.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Find similar themes
create or replace function find_similar_themes(
  query_embedding vector(1024),
  match_threshold float default 0.75
)
returns table (
  theme text,
  passages text[],
  similarity float
)
language sql
stable
as $$
  select 
    unnest(pe.thematic_tags) as theme,
    array_agg(distinct pe.passage) as passages,
    avg(1 - (pe.embedding <=> query_embedding)) as similarity
  from passage_embeddings pe
  where 1 - (pe.embedding <=> query_embedding) > match_threshold
  group by theme
  order by similarity desc;
$$;

-- Analyze thematic trajectory
create or replace function analyze_thematic_trajectory(
  theme_embedding vector(1024),
  scope text default 'testament'
)
returns table (
  period text,
  passages text[],
  key_themes text[],
  development_notes text
)
language sql
stable
as $$
  with periodized_passages as (
    select 
      pe.*,
      case 
        when pe.book in ('Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy') then 'Pentateuch'
        when pe.book in ('Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', 
                         '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther') then 'Historical Books'
        when pe.book like 'Psalm%' or pe.book in ('Job', 'Proverbs', 'Ecclesiastes', 'Song of Songs') then 'Wisdom Literature'
        when pe.book in ('Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 
                         'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 
                         'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi') then 'Prophetic Books'
        when pe.book in ('Matthew', 'Mark', 'Luke', 'John') then 'Gospels'
        when pe.book = 'Acts' then 'Acts'
        when pe.book in ('Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 
                         'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', 
                         '1 Timothy', '2 Timothy', 'Titus', 'Philemon') then 'Pauline Epistles'
        when pe.book in ('Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude') then 'General Epistles'
        when pe.book = 'Revelation' then 'Revelation'
        else 'Other'
      end as period
    from passage_embeddings pe
    where 1 - (pe.embedding <=> theme_embedding) > 0.7
      and (
        case scope
          when 'testament' then true
          when 'corpus' then true
          else true
        end
      )
  )
  select 
    pp.period,
    array_agg(distinct pp.passage order by pp.passage) as passages,
    (
      select coalesce(array_agg(distinct tag order by tag), array[]::text[])
      from periodized_passages pp2,
      lateral unnest(coalesce(pp2.thematic_tags, array[]::text[])) as tag
      where pp2.period = pp.period
    ) as key_themes,
    'Thematic development analysis' as development_notes
  from periodized_passages pp
  group by pp.period
  order by 
    case pp.period
      when 'Pentateuch' then 1
      when 'Historical Books' then 2
      when 'Wisdom Literature' then 3
      when 'Prophetic Books' then 4
      when 'Gospels' then 5
      when 'Acts' then 6
      when 'Pauline Epistles' then 7
      when 'General Epistles' then 8
      when 'Revelation' then 9
      else 10
    end;
$$;

-- =======================
-- TRIGGERS FOR UPDATED_AT
-- =======================

create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_greek_words_updated_at before update on greek_words
  for each row execute function update_updated_at_column();

create trigger update_hebrew_words_updated_at before update on hebrew_words
  for each row execute function update_updated_at_column();

create trigger update_aramaic_words_updated_at before update on aramaic_words
  for each row execute function update_updated_at_column();

-- =======================
-- ROW LEVEL SECURITY
-- =======================

alter table semantic_searches enable row level security;

create policy "Users can view their own searches"
  on semantic_searches for select
  using (auth.uid() = user_id or user_id is null);

create policy "Users can insert their own searches"
  on semantic_searches for insert
  with check (auth.uid() = user_id or user_id is null);

-- =======================
-- USER LEARNING PROFILES
-- =======================

create table if not exists user_profiles (
  user_id uuid references auth.users(id) on delete cascade primary key,
  search_patterns jsonb default '{}', -- { "query": frequency }
  preferred_languages text[] default array['greek', 'hebrew'],
  theological_interests text[] default array[]::text[],
  expertise_level text check (expertise_level in ('beginner', 'intermediate', 'scholar')) default 'intermediate',
  denomination_background text,
  clicked_results jsonb default '[]',
  completed_lessons text[] default array[]::text[],
  last_active timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_user_profiles_interests on user_profiles using gin(theological_interests);
create index idx_user_profiles_last_active on user_profiles(last_active desc);

-- =======================
-- COMMUNITY ANNOTATIONS
-- =======================

create table if not exists community_annotations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  passage text not null,
  annotation text not null,
  tags text[] default array[]::text[],
  upvotes integer default 0,
  downvotes integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_community_annotations_passage on community_annotations(passage);
create index idx_community_annotations_votes on community_annotations((upvotes - downvotes) desc);
create index idx_community_annotations_tags on community_annotations using gin(tags);

-- =======================
-- PERFORMANCE METRICS
-- =======================

create table if not exists performance_metrics (
  id uuid default gen_random_uuid() primary key,
  query text,
  duration float,
  result_count integer,
  success boolean,
  error text,
  timestamp timestamptz default now()
);

create index idx_performance_metrics_timestamp on performance_metrics(timestamp desc);
create index idx_performance_metrics_query on performance_metrics(query);

-- RLS for user profiles
alter table user_profiles enable row level security;

create policy "Users can view their own profile"
  on user_profiles for select
  using (auth.uid() = user_id);

create policy "Users can update their own profile"
  on user_profiles for update
  using (auth.uid() = user_id);

create policy "Users can insert their own profile"
  on user_profiles for insert
  with check (auth.uid() = user_id);

-- RLS for community annotations
alter table community_annotations enable row level security;

create policy "Public read access to annotations"
  on community_annotations for select
  using (true);

create policy "Users can insert annotations"
  on community_annotations for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own annotations"
  on community_annotations for update
  using (auth.uid() = user_id);

-- Performance metrics are publicly readable for analytics
alter table performance_metrics enable row level security;

create policy "Public read access to performance metrics"
  on performance_metrics for select
  using (true);

-- All word and passage tables are publicly readable
alter table greek_words enable row level security;
alter table hebrew_words enable row level security;
alter table aramaic_words enable row level security;
alter table passage_embeddings enable row level security;
alter table word_embeddings enable row level security;

create policy "Public read access to greek_words"
  on greek_words for select using (true);

create policy "Public read access to hebrew_words"
  on hebrew_words for select using (true);

create policy "Public read access to aramaic_words"
  on aramaic_words for select using (true);

create policy "Public read access to passage_embeddings"
  on passage_embeddings for select using (true);

create policy "Public read access to word_embeddings"
  on word_embeddings for select using (true);