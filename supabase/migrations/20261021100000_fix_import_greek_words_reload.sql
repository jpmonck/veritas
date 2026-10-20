-- Make import_greek_words safe to re-run.
--
-- Two load-time defects let a reload corrupt or fail to repair the lexicon:
--
--   1. ON CONFLICT DO UPDATE never refreshed transliteration or part_of_speech.
--      Any row that had been filled from the wrong lemma therefore stayed wrong
--      no matter how often the authoritative source was re-imported.
--   2. It assigned frequency = excluded.frequency, while
--      scripts/populate-complete-greek-lexicon.ts sends frequency: 0 for every
--      entry. A single reload would therefore zero greek_words.frequency for
--      all 5,699 rows (the corpus total of 138,028 is load-bearing).
--
-- Also fixes the inserted/updated counters: `FOUND` is always true after an
-- INSERT ... ON CONFLICT, so imported_count previously counted every row and
-- updated_count was always zero.
--
-- Non-empty source values win; empty source values never erase existing data.
-- The function is idempotent: running it twice with the same payload produces
-- the same rows.

create or replace function import_greek_words(data jsonb)
returns table(imported_count integer, updated_count integer)
language plpgsql
as $$
declare
  item jsonb;
  inserted integer := 0;
  updated_count integer := 0;
  was_insert boolean;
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
      lemma = coalesce(nullif(btrim(excluded.lemma), ''), greek_words.lemma),
      -- the two columns this repair exists for: refresh them from the source
      transliteration = coalesce(nullif(btrim(excluded.transliteration), ''), greek_words.transliteration),
      part_of_speech = coalesce(nullif(btrim(excluded.part_of_speech), ''), greek_words.part_of_speech),
      definition = coalesce(nullif(btrim(excluded.definition), ''), greek_words.definition),
      -- never let a 0-frequency source row erase counted occurrences
      frequency = greatest(greek_words.frequency, coalesce(excluded.frequency, 0)),
      semantic_domain = case
        when cardinality(excluded.semantic_domain) > 0 then excluded.semantic_domain
        else greek_words.semantic_domain
      end,
      updated_at = now()
    returning (xmax = 0) into was_insert;

    if was_insert then
      inserted := inserted + 1;
    else
      updated_count := updated_count + 1;
    end if;
  end loop;

  return query select inserted, updated_count;
end;
$$;
