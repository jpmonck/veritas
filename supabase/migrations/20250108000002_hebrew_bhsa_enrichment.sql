alter table if exists hebrew_occurrences
  add column if not exists word_index integer,
  add column if not exists bhsa_slot integer,
  add column if not exists bhsa_lexeme text,
  add column if not exists bhsa_lexeme_cons text,
  add column if not exists bhsa_sp text,
  add column if not exists bhsa_pdp text,
  add column if not exists bhsa_frequency integer;

create index if not exists idx_hebrew_occurrences_ref
  on hebrew_occurrences (book, chapter, verse, word_index);

