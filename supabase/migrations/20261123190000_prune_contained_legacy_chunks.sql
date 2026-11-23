-- Prune the 48 legacy:* rows whose prose is contained verbatim in the modern
-- re-sliced rows for the same work. Character accounting was verified before
-- this migration; every legacy character appears inside the modern rows, so
-- removing them loses no prose.
--
-- These were the last legacy:* rows in the table (48 rows across 3 works:
-- Pilgrim's Progress 7, Institutes 40, Table Talk 1). After this migration no
-- row is left with a legacy source edition.
do $$
declare
  removed bigint;
begin
  delete from public.historical_texts
  where source_edition = 'legacy:gutenberg'
    and import_key is null
    and (
      (author like 'John Bunyan%' and work_title = 'The Pilgrim''s Progress')
      or (author like 'John Calvin%' and work_title = 'Institutes of the Christian Religion')
    );
  get diagnostics removed = row_count;
  raise notice 'pruned % legacy:gutenberg rows', removed;

  delete from public.historical_texts
  where source_edition = 'legacy:ccel'
    and import_key is null
    and author like 'Martin Luther%'
    and work_title = 'Table Talk';
  get diagnostics removed = row_count;
  raise notice 'pruned % legacy:ccel rows', removed;
end;
$$;
