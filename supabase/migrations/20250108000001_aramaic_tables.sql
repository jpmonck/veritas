create table if not exists aramaic_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique not null,
  lemma text not null,
  transliteration text,
  phonetic text,
  definition text not null,
  part_of_speech text,
  gender text,
  grammatical_number text,
  state text,
  stem text,
  conjugation text,
  semantic_domain text[] default array[]::text[],
  frequency integer default 0,
  cognates text[] default array[]::text[],
  is_aramaic boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table aramaic_words
  add column if not exists transliteration text,
  add column if not exists phonetic text,
  add column if not exists part_of_speech text,
  add column if not exists gender text,
  add column if not exists grammatical_number text,
  add column if not exists state text,
  add column if not exists stem text,
  add column if not exists conjugation text,
  add column if not exists semantic_domain text[] default array[]::text[],
  add column if not exists frequency integer default 0,
  add column if not exists cognates text[] default array[]::text[],
  add column if not exists is_aramaic boolean default true,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

create index if not exists idx_aramaic_words_strongs on aramaic_words(strongs_number);

create table if not exists aramaic_occurrences (
  id uuid default gen_random_uuid() primary key,
  aramaic_word_id uuid references aramaic_words(id) on delete cascade,
  strongs_number text,
  passage text not null,
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null,
  verse_text text,
  morphological_code text,
  context_window text,
  syntax_role text,
  semantic_tags text[] default array[]::text[],
  significance_score numeric default 0.5,
  wlc_id text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (aramaic_word_id, book, chapter, verse, wlc_id)
);

alter table aramaic_occurrences
  add column if not exists aramaic_word_id uuid references aramaic_words(id) on delete cascade,
  add column if not exists strongs_number text,
  add column if not exists passage text,
  add column if not exists book text,
  add column if not exists chapter integer,
  add column if not exists verse integer,
  add column if not exists form text,
  add column if not exists verse_text text,
  add column if not exists morphological_code text,
  add column if not exists context_window text,
  add column if not exists syntax_role text,
  add column if not exists semantic_tags text[] default array[]::text[],
  add column if not exists significance_score numeric default 0.5,
  add column if not exists wlc_id text,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'aramaic_occurrences_unique'
      and conrelid = 'aramaic_occurrences'::regclass
  ) then
    alter table aramaic_occurrences
      add constraint aramaic_occurrences_unique unique (aramaic_word_id, book, chapter, verse, wlc_id);
  end if;
end $$;

create index if not exists idx_aramaic_occurrences_strongs on aramaic_occurrences(strongs_number);
create index if not exists idx_aramaic_occurrences_book_chapter_verse on aramaic_occurrences(book, chapter, verse);

