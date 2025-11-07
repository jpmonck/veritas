alter table if exists hebrew_occurrences
  add column if not exists bhsa_clause_domains text[] default array[]::text[],
  add column if not exists bhsa_clause_relations text[] default array[]::text[],
  add column if not exists bhsa_phrase_functions text[] default array[]::text[];

