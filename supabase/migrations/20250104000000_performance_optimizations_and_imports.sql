-- =======================
-- PERFORMANCE OPTIMIZATIONS & DATA IMPORT FUNCTIONS
-- Veritas ex omnia - Lightning Fast Theological Search
-- =======================

-- =======================
-- 1. LIGHTNING SEARCH MATERIALIZED VIEW
-- =======================

-- Ultra-fast search engine combining all searchable content
create materialized view if not exists lightning_search as
select 
  bt.id,
  bt.passage as reference,
  bt.text_content as text,
  bt.book as book_name,
  bt.chapter,
  bt.verse,
  bt.testament,
  bt.translation as version_name,
  'ESV' as language_code,
  
  -- Get thematic tags from enhanced_biblical_texts
  coalesce(ebt.thematic_tags, array[]::text[]) as thematic_tags,
  
  -- Pre-computed search vectors for every possible angle
  to_tsvector('english', bt.text_content) as text_search,
  to_tsvector('english', coalesce(array_to_string(ebt.thematic_tags, ' '), '')) as tag_search,
  to_tsvector('english', bt.passage || ' ' || bt.book) as reference_search,
  
  -- Additional searchable content
  to_tsvector('english', 
    coalesce(ebt.linguistic_features::text, '') || ' ' ||
    coalesce(ebt.theological_concepts::text, '')
  ) as feature_search

from biblical_texts bt
left join enhanced_biblical_texts ebt on bt.passage = ebt.passage;

-- Blazing fast composite GIN index
create index if not exists idx_lightning_all_searches on lightning_search 
using gin(text_search, tag_search, reference_search, feature_search);

-- Unique index required for CONCURRENT refresh
do $$
begin
  if exists (select 1 from pg_indexes where indexname = 'idx_lightning_search_unique') then
    drop index idx_lightning_search_unique;
  end if;
end $$;
create unique index idx_lightning_search_unique on lightning_search(reference);

create index if not exists idx_lightning_passage on lightning_search(reference);
create index if not exists idx_lightning_book_chapter_verse on lightning_search(book_name, chapter, verse);
create index if not exists idx_lightning_thematic_tags on lightning_search using gin(thematic_tags);

-- Refresh function for materialized view
drop function if exists refresh_lightning_search();

create or replace function refresh_lightning_search()
returns text
language plpgsql
as $$
declare
  row_count bigint;
begin
  refresh materialized view concurrently lightning_search;
  
  select count(*) into row_count from lightning_search;
  
  return format('Lightning search refreshed: %s rows indexed', row_count);
end;
$$;

-- =======================
-- 2. USER LEARNING PATTERNS
-- =======================

create table if not exists user_learning_patterns (
  user_id uuid primary key references auth.users(id) on delete cascade,
  search_patterns jsonb default '{}'::jsonb, -- What they keep searching for
  theological_interests text[] default array[]::text[], -- Their focus areas
  comprehension_level integer default 1 check (comprehension_level >= 1 and comprehension_level <= 10), -- How deep they go
  preferred_translations text[] default array['ESV']::text[],
  preferred_languages text[] default array[]::text[], -- greek, hebrew, aramaic
  last_active timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_user_learning_interests on user_learning_patterns using gin(theological_interests);
create index if not exists idx_user_learning_last_active on user_learning_patterns(last_active desc);

-- Auto-update updated_at
create or replace function update_user_learning_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trigger_update_user_learning_updated_at on user_learning_patterns;

create trigger trigger_update_user_learning_updated_at
  before update on user_learning_patterns
  for each row
  execute function update_user_learning_updated_at();

-- =======================
-- 3. CONTENT TEMPLATES
-- =======================

create table if not exists content_templates (
  id uuid primary key default gen_random_uuid(),
  template_type text not null check (template_type in ('sermon', 'devotional', 'study_guide', 'lesson_plan', 'article')),
  name text not null,
  structure jsonb not null, -- Pre-validated flow
  recommended_verses text[], -- Best verses for this template
  estimated_completion_time integer, -- in minutes
  complexity_level integer check (complexity_level >= 1 and complexity_level <= 5),
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_content_templates_type on content_templates(template_type);
create index if not exists idx_content_templates_complexity on content_templates(complexity_level);

-- Insert starter templates
insert into content_templates (template_type, name, structure, recommended_verses, estimated_completion_time, complexity_level, description) values
  (
    'sermon',
    '3-Point Expository Sermon',
    '{
      "introduction": {"duration": "5%", "elements": ["hook", "context", "thesis"]},
      "point1": {"duration": "30%", "elements": ["exegesis", "illustration", "application"]},
      "point2": {"duration": "30%", "elements": ["exegesis", "illustration", "application"]},
      "point3": {"duration": "30%", "elements": ["exegesis", "illustration", "application"]},
      "conclusion": {"duration": "5%", "elements": ["summary", "call_to_action", "benediction"]}
    }'::jsonb,
    array['John 3:16', 'Romans 12:1-2', 'Ephesians 2:8-10'],
    45,
    2,
    'Classic three-point expository sermon structure with exegesis, illustration, and application for each point'
  ),
  (
    'devotional',
    'Daily Devotional',
    '{
      "opening": {"elements": ["verse", "prayer_focus"]},
      "reflection": {"elements": ["exegesis", "personal_application"]},
      "action": {"elements": ["practical_step", "prayer"]},
      "closing": {"elements": ["verse", "benediction"]}
    }'::jsonb,
    array['Psalm 23:1', 'Matthew 6:33', 'Philippians 4:13'],
    10,
    1,
    'Short daily devotional format for personal spiritual growth'
  ),
  (
    'study_guide',
    'Small Group Bible Study',
    '{
      "opening": {"elements": ["icebreaker", "prayer"]},
      "observation": {"elements": ["read_passage", "identify_key_terms"]},
      "interpretation": {"elements": ["context", "cross_references", "word_study"]},
      "application": {"elements": ["personal_reflection", "group_discussion", "practical_steps"]},
      "closing": {"elements": ["summary", "prayer_requests", "next_steps"]}
    }'::jsonb,
    array['Romans 8:28', 'Ephesians 2:8-10', '1 John 4:8'],
    60,
    2,
    'Interactive small group study format with observation, interpretation, and application'
  )
on conflict do nothing;

-- =======================
-- 4. INSTANT ANSWERS CACHE
-- =======================

create table if not exists instant_answers (
  question_hash text primary key, -- hash of common questions
  question_text text not null,
  answer text not null,
  sources text[] not null, -- verses used
  answer_type text check (answer_type in ('verse', 'theological_concept', 'word_study', 'cross_reference')),
  generated_at timestamptz default now(),
  usage_count integer default 0,
  average_rating decimal(3,2) default 0.0 check (average_rating >= 0.0 and average_rating <= 5.0),
  last_used timestamptz default now()
);

create index if not exists idx_instant_answers_type on instant_answers(answer_type);
create index if not exists idx_instant_answers_usage on instant_answers(usage_count desc);
create index if not exists idx_instant_answers_rating on instant_answers(average_rating desc);

-- Function to hash question for lookup
create or replace function hash_question(question_text text)
returns text
language sql
immutable
as $$
  select encode(digest(lower(trim(question_text)), 'sha256'), 'hex');
$$;

-- =======================
-- 5. LIVE ENGAGEMENT TRACKING
-- =======================

create table if not exists live_engagement (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_focus text, -- What they're studying right now (passage reference or theme)
  recent_searches text[] default array[]::text[], -- Last 10 searches
  suggested_next_steps text[] default array[]::text[], -- AI-curated next explorations
  engagement_score integer default 0 check (engagement_score >= 0), -- How deep they're going
  session_start timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_live_engagement_score on live_engagement(engagement_score desc);
create index if not exists idx_live_engagement_updated on live_engagement(updated_at desc);

-- =======================
-- 6. USER BREAKTHROUGHS
-- =======================

create table if not exists user_breakthroughs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  breakthrough_text text not null, -- "Finally understood predestination!"
  related_verses text[] not null,
  related_themes text[],
  difficulty_before integer check (difficulty_before >= 1 and difficulty_before <= 10),
  clarity_after integer check (clarity_after >= 1 and clarity_after <= 10),
  notes text,
  occurred_at timestamptz default now(),
  created_at timestamptz default now()
);

create index if not exists idx_user_breakthroughs_user on user_breakthroughs(user_id, occurred_at desc);
create index if not exists idx_user_breakthroughs_themes on user_breakthroughs using gin(related_themes);

-- =======================
-- 7. COMMUNITY INSIGHTS
-- =======================

create table if not exists community_insights (
  id uuid primary key default gen_random_uuid(),
  verse_reference text not null,
  insight_text text not null,
  upvote_count integer default 0,
  downvote_count integer default 0,
  theological_soundness_score integer default 5 check (theological_soundness_score >= 1 and theological_soundness_score <= 10),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_community_insights_verse on community_insights(verse_reference);
create index if not exists idx_community_insights_upvotes on community_insights(upvote_count desc);
create index if not exists idx_community_insights_soundness on community_insights(theological_soundness_score desc);

-- =======================
-- 8. ULTRA-FAST LOOKUP FUNCTIONS
-- =======================

-- Blazing fast verse lookup
create or replace function get_verse(
  book_text text,
  chap integer,
  vers integer,
  preferred_translation text default 'ESV'
)
returns table(
  passage text,
  version text,
  verse_text text,
  themes text[],
  testament text
)
language sql
stable
as $$
  select 
    ls.reference as passage,
    ls.version_name as version,
    ls.text as verse_text,
    ls.thematic_tags as themes,
    ls.testament
  from lightning_search ls
  where ls.book_name ilike book_text
    and ls.chapter = chap
    and ls.verse = vers
  order by 
    case when ls.version_name = preferred_translation then 1
         when ls.version_name = 'ESV' then 2
         when ls.version_name = 'NIV' then 3
         else 4 end
  limit 10;
$$;

-- Instant thematic exploration
create or replace function explore_theme(theme_text text, max_results integer default 50)
returns table(
  reference text,
  verse_text text,
  relevance decimal,
  book text,
  chapter integer,
  verse integer
)
language sql
stable
as $$
  select 
    ls.reference,
    ls.text as verse_text,
    ts_rank(ls.tag_search, to_tsquery('english', theme_text)) +
    ts_rank(ls.text_search, to_tsquery('english', theme_text)) * 0.5 as relevance,
    ls.book_name as book,
    ls.chapter,
    ls.verse
  from lightning_search ls
  where ls.tag_search @@ to_tsquery('english', theme_text)
     or ls.text_search @@ to_tsquery('english', theme_text)
     or ls.thematic_tags && array[theme_text]
  order by relevance desc
  limit max_results;
$$;

-- =======================
-- 9. PREDICTIVE RECOMMENDATIONS
-- =======================

create or replace function get_recommended_content(user_id uuid, limit_count integer default 5)
returns table(
  content_type text,
  reference text,
  reason text,
  relevance_score decimal
)
language plpgsql
as $$
declare
  user_interests text[];
  user_level integer;
begin
  -- Get user interests and comprehension level
  select 
    theological_interests,
    comprehension_level
  into user_interests, user_level
  from user_learning_patterns
  where user_learning_patterns.user_id = get_recommended_content.user_id;

  -- If no user profile, return general recommendations
  if user_interests is null or array_length(user_interests, 1) = 0 then
    user_interests := array['grace', 'faith', 'love', 'salvation'];
    user_level := 3;
  end if;

  return query
  select 
    'verse'::text as content_type,
    ls.reference,
    'Matches your interest in ' || array_to_string(user_interests, ' and ') as reason,
    (
      -- Score based on matching themes
      (select count(*) from unnest(ls.thematic_tags) as tag 
       where tag = any(user_interests)) * 10.0 +
      -- Boost higher semantic weight for deeper learners
      (select coalesce(semantic_weight, 1) from enhanced_biblical_texts where passage = ls.reference) * 
      case when user_level >= 7 then 2.0 else 1.0 end
    ) as relevance_score
  from lightning_search ls
  left join enhanced_biblical_texts ebt on ls.reference = ebt.passage
  where ls.thematic_tags && user_interests
     or ls.text_search @@ to_tsquery('english', array_to_string(user_interests, ' | '))
  order by relevance_score desc
  limit limit_count;
end;
$$;

-- =======================
-- 10. DATA IMPORT FUNCTIONS
-- =======================

-- Import biblical texts from JSON
create or replace function import_biblical_texts(data jsonb)
returns table(imported_count integer, updated_count integer)
language plpgsql
as $$
declare
  item jsonb;
  inserted integer := 0;
  updated_count integer := 0;
begin
  for item in select * from jsonb_array_elements(data)
  loop
    insert into biblical_texts (
      passage, book, chapter, verse, testament, text_content, translation
    )
    values (
      (item->>'passage')::text,
      (item->>'book')::text,
      (item->>'chapter')::integer,
      (item->>'verse')::integer,
      (item->>'testament')::text,
      (item->>'text_content')::text,
      coalesce((item->>'translation')::text, 'ESV')
    )
    on conflict (passage) do update set
      text_content = excluded.text_content,
      testament = excluded.testament;
    
    if found then
      inserted := inserted + 1;
    else
      updated_count := updated_count + 1;
    end if;
  end loop;

  -- Refresh lightning search after import
  refresh materialized view lightning_search;

  return query select inserted, updated_count;
end;
$$;

-- Import Greek words from JSON
create or replace function import_greek_words(data jsonb)
returns table(imported_count integer, updated_count integer)
language plpgsql
as $$
declare
  item jsonb;
  inserted integer := 0;
  updated_count integer := 0;
begin
  for item in select * from jsonb_array_elements(data)
  loop
    insert into greek_words (
      strongs_number, lemma, transliteration, phonetic, definition, part_of_speech,
      gender, grammatical_case, grammatical_number, tense, voice, mood, person,
      semantic_domain, frequency, cognates, nt_usage, lxx_usage
    )
    values (
      (item->>'strongs_number')::text,
      (item->>'lemma')::text,
      (item->>'transliteration')::text,
      (item->>'phonetic')::text,
      (item->>'definition')::text,
      (item->>'part_of_speech')::text,
      (item->>'gender')::text,
      (item->>'grammatical_case')::text,
      (item->>'grammatical_number')::text,
      (item->>'tense')::text,
      (item->>'voice')::text,
      (item->>'mood')::text,
      (item->>'person')::text,
      case 
        when item->'semantic_domain' is not null 
        then array(select jsonb_array_elements_text(item->'semantic_domain'))
        else array[]::text[]
      end,
      coalesce((item->>'frequency')::integer, 0),
      case 
        when item->'cognates' is not null 
        then array(select jsonb_array_elements_text(item->'cognates'))
        else array[]::text[]
      end,
      item->'nt_usage',
      item->'lxx_usage'
    )
    on conflict (strongs_number) do update set
      lemma = excluded.lemma,
      definition = excluded.definition,
      frequency = excluded.frequency,
      semantic_domain = excluded.semantic_domain,
      updated_at = now();

    if found then
      inserted := inserted + 1;
    else
      updated_count := updated_count + 1;
    end if;
  end loop;

  return query select inserted, updated_count;
end;
$$;

-- Import Greek occurrences from JSON
drop function if exists import_greek_occurrences(jsonb);

create or replace function import_greek_occurrences(data jsonb)
returns integer
language plpgsql
as $$
declare
  item jsonb;
  word_id uuid;
  inserted integer := 0;
begin
  for item in select * from jsonb_array_elements(data)
  loop
    -- Look up greek_word_id from strongs_number
    select id into word_id
    from greek_words
    where strongs_number = (item->>'strongs_number')::text;
    
    -- Only insert if we found the word
    if word_id is not null then
      insert into greek_occurrences (
        greek_word_id, passage, book, chapter, verse, form, syntax_role, context_window
      )
      values (
        word_id,
        (item->>'passage')::text,
        (item->>'book')::text,
        (item->>'chapter')::integer,
        (item->>'verse')::integer,
        (item->>'form')::text,
        (item->>'syntax_role')::text,
        (item->>'context_window')::text
      )
      on conflict do nothing;
      
      if found then
        inserted := inserted + 1;
      end if;
    end if;
  end loop;

  return inserted;
end;
$$;

-- Import Hebrew words from JSON
create or replace function import_hebrew_words(data jsonb)
returns table(imported_count integer, updated_count integer)
language plpgsql
as $$
declare
  item jsonb;
  inserted integer := 0;
  updated_count integer := 0;
begin
  for item in select * from jsonb_array_elements(data)
  loop
    insert into hebrew_words (
      strongs_number, lemma, transliteration, phonetic, definition, part_of_speech,
      gender, grammatical_number, state, stem, conjugation,
      semantic_domain, frequency, cognates
    )
    values (
      (item->>'strongs_number')::text,
      (item->>'lemma')::text,
      (item->>'transliteration')::text,
      (item->>'phonetic')::text,
      (item->>'definition')::text,
      (item->>'part_of_speech')::text,
      (item->>'gender')::text,
      (item->>'grammatical_number')::text,
      (item->>'state')::text,
      (item->>'stem')::text,
      (item->>'conjugation')::text,
      case 
        when item->'semantic_domain' is not null 
        then array(select jsonb_array_elements_text(item->'semantic_domain'))
        else array[]::text[]
      end,
      coalesce((item->>'frequency')::integer, 0),
      case 
        when item->'cognates' is not null 
        then array(select jsonb_array_elements_text(item->'cognates'))
        else array[]::text[]
      end
    )
    on conflict (strongs_number) do update set
      lemma = excluded.lemma,
      definition = excluded.definition,
      frequency = excluded.frequency,
      semantic_domain = excluded.semantic_domain,
      updated_at = now();

    if found then
      inserted := inserted + 1;
    else
      updated_count := updated_count + 1;
    end if;
  end loop;

  return query select inserted, updated_count;
end;
$$;

-- Import Hebrew occurrences from JSON
drop function if exists import_hebrew_occurrences(jsonb);

create or replace function import_hebrew_occurrences(data jsonb)
returns integer
language plpgsql
as $$
declare
  item jsonb;
  word_id uuid;
  inserted integer := 0;
begin
  for item in select * from jsonb_array_elements(data)
  loop
    -- Look up hebrew_word_id from strongs_number
    select id into word_id
    from hebrew_words
    where strongs_number = (item->>'strongs_number')::text;
    
    -- Only insert if we found the word
    if word_id is not null then
      insert into hebrew_occurrences (
        hebrew_word_id, passage, book, chapter, verse, form, syntax_role, context_window
      )
      values (
        word_id,
        (item->>'passage')::text,
        (item->>'book')::text,
        (item->>'chapter')::integer,
        (item->>'verse')::integer,
        (item->>'form')::text,
        (item->>'syntax_role')::text,
        (item->>'context_window')::text
      )
      on conflict do nothing;
      
      if found then
        inserted := inserted + 1;
      end if;
    end if;
  end loop;

  return inserted;
end;
$$;

-- =======================
-- 11. INITIAL DATA SETUP
-- =======================

-- Note: Actual data import should be done via the import functions above
-- This migration creates the infrastructure only

-- Refresh lightning search on initial setup
select refresh_lightning_search();

