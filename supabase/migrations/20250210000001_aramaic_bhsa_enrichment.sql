alter table aramaic_occurrences
  add column if not exists word_index integer,
  add column if not exists bhsa_slot integer,
  add column if not exists bhsa_lexeme text,
  add column if not exists bhsa_lexeme_cons text,
  add column if not exists bhsa_sp text,
  add column if not exists bhsa_pdp text,
  add column if not exists bhsa_frequency integer,
  add column if not exists bhsa_clause_domains text[] default array[]::text[],
  add column if not exists bhsa_clause_relations text[] default array[]::text[],
  add column if not exists bhsa_phrase_functions text[] default array[]::text[];

create unique index if not exists idx_aramaic_occurrences_unique_bhsa_word
  on aramaic_occurrences (aramaic_word_id, book, chapter, verse, word_index);

