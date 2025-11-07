-- Add grammatical_analysis column to occurrence tables
-- This enables deep linguistic analysis with morphological data

-- Add to Greek occurrences
alter table greek_occurrences 
add column if not exists grammatical_analysis jsonb,
add column if not exists position integer;

-- Add to Hebrew occurrences  
alter table hebrew_occurrences
add column if not exists grammatical_analysis jsonb,
add column if not exists position integer;

-- Create index for JSONB queries
create index if not exists idx_greek_occurrences_grammatical 
on greek_occurrences using gin(grammatical_analysis);

create index if not exists idx_hebrew_occurrences_grammatical
on hebrew_occurrences using gin(grammatical_analysis);

-- Update import functions to handle grammatical_analysis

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
        greek_word_id, passage, book, chapter, verse, form, 
        position, syntax_role, context_window, grammatical_analysis
      )
      values (
        word_id,
        (item->>'passage')::text,
        (item->>'book')::text,
        (item->>'chapter')::integer,
        (item->>'verse')::integer,
        (item->>'form')::text,
        (item->>'position')::integer,
        (item->>'syntax_role')::text,
        (item->>'context_window')::text,
        item->'grammatical_analysis'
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

-- Update Hebrew occurrences import function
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
        hebrew_word_id, passage, book, chapter, verse, form,
        position, syntax_role, context_window, grammatical_analysis
      )
      values (
        word_id,
        (item->>'passage')::text,
        (item->>'book')::text,
        (item->>'chapter')::integer,
        (item->>'verse')::integer,
        (item->>'form')::text,
        (item->>'position')::integer,
        (item->>'syntax_role')::text,
        (item->>'context_window')::text,
        item->'grammatical_analysis'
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

