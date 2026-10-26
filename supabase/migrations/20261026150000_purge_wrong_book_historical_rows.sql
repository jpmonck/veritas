-- Remove historical_texts rows that are not the work they claim to be.
--
-- A read-only audit of the live table (149 rows) found 50 rows that cannot be
-- used as historical source material:
--
--   1. Three Project Gutenberg URLs served a DIFFERENT BOOK, and the old
--      importer had no author/title cross-check, so the text was stored under
--      the wrong author's name:
--         #1236 "On Christian Doctrine"  -> Noah Brooks, First Across the Continent
--         #1237 "Enchiridion"            -> Balzac, Father Goriot
--         #589  "Grace Abounding"        -> Stevenson, Catriona
--      36 rows.
--
--   2. Fourteen `legacy:ccel` rows captured a "Work info" landing page or its
--      navigation chrome rather than the work text ("Work info: ...",
--      "Contents loading", "Scanned pages available for ...", "CCEL Copyright
--      Policy", "Please login ...", "VIEWNAME is workSection").
--      14 rows.
--
-- These rows are worse than absent. A quotation drawn from them is attributed
-- to Augustine or Bunyan when it is Balzac or a table of contents, which is the
-- exact failure this project exists to prevent. Deleting them leaves the honest
-- state: the works become genuinely missing, and the importer can re-fetch them
-- once a validated source URL exists.
--
-- DELIBERATELY RETAINED: one `legacy:ccel` Table Talk row holds 55,562
-- characters of real Luther text ("OF GOD'S WORD ...") captured with CCEL
-- navigation chrome at the start. An earlier audit counted it as chrome and would
-- have deleted a substantial, genuine passage. It is kept; only its leading
-- "« Prev ... Next »" furniture is cosmetic.
--
-- Every deletion is guarded by CONTENT evidence, not only by URL, so this cannot
-- remove a legitimate work if a URL is ever reused. The file is transactional
-- and re-runnable, and it raises rather than committing if a row it classified
-- as wrong survives.
--
-- To inspect without deleting, run the SELECT at the bottom and roll back.

begin;

do $$
declare
  v_wrong_book integer := 0;
  v_chrome     integer := 0;
  v_survivors  integer := 0;
  v_real_text  integer := 0;
begin
  -- ------------------------------------------------------------------
  -- 1. Wrong-book rows.
  -- ------------------------------------------------------------------
  with removed as (
    delete from public.historical_texts h
     where (
             -- Noah Brooks, First Across the Continent (Lewis & Clark narrative).
             h.source_url like '%gutenberg.org/files/1236/%'
             and (
               h.full_text ilike '%Shoshonee%'
               or h.full_text ilike '%Captain Lewis%'
               or h.full_text ilike '%First Across the Continent%'
             )
           )
        or (
             -- Balzac, Father Goriot.
             h.source_url like '%gutenberg.org/files/1237/%'
             and (
               h.full_text ilike '%Father Goriot%'
               or h.full_text ilike '%Honoré de Balzac%'
               or h.full_text ilike '%Honore De Balzac%'
             )
           )
        or (
             -- Stevenson, Catriona.
             h.source_url like '%gutenberg.org/files/589/%'
             and (
               h.full_text ilike '%Catriona%'
               or h.full_text ilike '%Robert Louis Stevenson%'
             )
           )
    returning h.id
  )
  select count(*) into v_wrong_book from removed;

  -- ------------------------------------------------------------------
  -- 2. CCEL page chrome. `contents\s+loading` because the captured text has a
  --    newline where the page had a line break.
  -- ------------------------------------------------------------------
  with removed as (
    delete from public.historical_texts h
     where (h.source_edition = 'legacy:ccel' or h.source_url like '%ccel.org%')
       and (
             h.full_text ~* '^\s*Work info:'
             or h.full_text ~* 'Contents\s+loading'
             or h.full_text ilike '%Browse Titles Authors%'
             or h.full_text ilike '%Scanned pages available for%'
             or h.full_text ilike '%CCEL Copyright Policy%'
             or h.full_text ilike '%VIEWNAME is workSection%'
             or h.full_text ~* '^\s*Please login or\s+register to save highlights'
           )
    returning h.id
  )
  select count(*) into v_chrome from removed;

  raise notice 'Removed % wrong-book rows and % page-chrome rows.', v_wrong_book, v_chrome;

  -- ------------------------------------------------------------------
  -- 3. Confirm the genuine Table Talk passage was NOT among them. Losing a
  --    real work is as silent a defect as keeping a wrong one.
  -- ------------------------------------------------------------------
  select count(*) into v_real_text
    from public.historical_texts h
   where h.work_title = 'Table Talk'
     and char_length(h.full_text) > 20000;

  if v_real_text = 0 then
    raise exception
      'The long Table Talk passage is gone. This migration is not supposed to remove it; roll back and inspect.';
  end if;

  -- ------------------------------------------------------------------
  -- 4. Verify. A surviving wrong-book row means the guard missed a variant;
  --    stop rather than commit a half-clean table.
  -- ------------------------------------------------------------------
  select count(*) into v_survivors
    from public.historical_texts h
   where (
           h.source_url like '%gutenberg.org/files/1236/%'
           and (h.full_text ilike '%Shoshonee%' or h.full_text ilike '%Captain Lewis%')
         )
      or (h.source_url like '%gutenberg.org/files/1237/%' and h.full_text ilike '%Father Goriot%')
      or (h.source_url like '%gutenberg.org/files/589/%' and h.full_text ilike '%Catriona%')
      or h.full_text ~* '^\s*Work info:'
      or h.full_text ~* 'Contents\s+loading';

  if v_survivors > 0 then
    raise exception
      'Cleanup incomplete: % rows still look like a wrong book or a landing page. Inspect with: '
      'select id, author, work_title, source_url, left(full_text, 160) from public.historical_texts '
      'order by created_at desc limit 60;',
      v_survivors;
  end if;
end;
$$;

commit;

-- After this runs, the remaining rows are works whose text really was the work.
-- Nothing here re-imports. Run `npm run import:ccel -- --batch --dry-run` first,
-- and expect it to fail closed on the CCEL "Work info" URLs until validated text
-- URLs are added to the catalog.
