-- Fill in translators the stored editions actually print, for works whose
-- historical_texts.translator was NULL or the 'not stated in source' sentinel.
--
-- Every value below was read from the work's own title page or front matter
-- (evidence recorded in docs/audits/2026-11-23-translator-provenance.md).
-- Works whose source names nobody (On Christian Doctrine, On the Incarnation,
-- On Loving God) are deliberately absent and keep the honest sentinel.
declare
  touched bigint;
begin
  update public.historical_texts
     set translator = 'Rev. Marcus Dods, M.A.'
   where author like 'Augustine%'
     and work_title = 'City of God'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'City of God: % rows', touched;

  update public.historical_texts
     set translator = 'Albert C. Outler'
   where author like 'Augustine%'
     and work_title = 'Enchiridion'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'Enchiridion: % rows', touched;

  update public.historical_texts
     set translator = 'Rev. John Owen'
   where author like 'John Calvin%'
     and work_title = 'Commentary on Romans'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'Commentary on Romans: % rows', touched;

  update public.historical_texts
     set translator = 'John Allen'
   where author like 'John Calvin%'
     and work_title = 'Institutes of the Christian Religion'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'Institutes: % rows', touched;

  update public.historical_texts
     set translator = 'William Hazlitt'
   where author like 'Martin Luther%'
     and work_title = 'Table Talk'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'Table Talk: % rows', touched;

  update public.historical_texts
     set translator = 'Joseph Rickaby, S.J.'
   where author like 'Thomas Aquinas%'
     and work_title = 'Summa Contra Gentiles'
     and (translator is null or btrim(translator) = '' or translator = 'not stated in source');
  get diagnostics touched = row_count;
  raise notice 'Summa Contra Gentiles: % rows', touched;
end;
