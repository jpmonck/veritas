-- Clementine Vulgate lexicon.
-- Latin has no Strong's numbers. strongs_number here is a Veritas lemma id (L0001, L10001, …).
-- cognates stores the Greek or Hebrew Strong's numbers that lemma usually translates.

create table if not exists latin_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique not null,
  lemma text not null,
  transliteration text,
  phonetic text,
  definition text not null,
  part_of_speech text,
  frequency integer default 0,
  cognates text[],
  semantic_domain text[],
  curated boolean default false,
  edition text default 'clementine',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_latin_words_lemma on latin_words(lemma);
create index if not exists idx_latin_words_frequency on latin_words(frequency desc);

create table if not exists latin_occurrences (
  id uuid default gen_random_uuid() primary key,
  latin_word_id uuid references latin_words(id) on delete cascade,
  passage text not null,
  book text,
  chapter integer,
  verse integer,
  form text not null,
  context_window text,
  created_at timestamptz default now()
);

create index if not exists idx_latin_occurrences_word on latin_occurrences(latin_word_id);
create index if not exists idx_latin_occurrences_passage on latin_occurrences(passage);
